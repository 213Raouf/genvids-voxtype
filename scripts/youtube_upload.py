"""Publish a rendered Short on YouTube with the channel owner's own Google account (Data API v3).

Google gives no API login by e-mail + password: you sign in ONCE in a browser (OAuth), and the
refresh token that comes back lets every later upload run alone, on your account, until you revoke it.
Full setup: .claude/skills/vox-map-shorts/references/publishing.md

Usage (only when the user explicitly asks to publish)
  python3 scripts/youtube_upload.py --whoami               # check the token, print the channel name
  python3 scripts/youtube_upload.py <slug> [--privacy private|unlisted|public] [--publish-at 2026-12-24T15:00:00Z]
  python3 scripts/youtube_upload.py <slug> --slot       # next free slot of publishing/calendar.json (= schedule.py upload)
  Before any upload, publish_check.py runs (title, hashtags, synthetic content, voice at 0.0 s, silent tail); --skip-check to bypass.

Credentials, first found wins:
  1. .secrets/youtube_token.json            (PC: written by the first sign-in, needs .secrets/client_secret.json)
  2. YOUTUBE_TOKEN_JSON                     (that file on one line)
  3. YOUTUBE_CLIENT_ID + YOUTUBE_CLIENT_SECRET + YOUTUBE_REFRESH_TOKEN
     (cloud: environment variables of the user's own Claude environment, never in GitHub)

Metadata: episodes/<slug>/publish.json
  {"title": "...", "description": "...", "tags": ["..."], "categoryId": "27", "privacy": "private",
   "synthetic_media": true}
Result: episodes/<slug>/out/youtube.json  {"id", "url", "privacy", "channel"}
"""
from __future__ import annotations

import argparse
import json
import os
import sys

from common import ROOT, ep_dir, load_env, read_json, write_json

SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"]
TOKEN_URI = "https://oauth2.googleapis.com/token"
SECRETS = ROOT / ".secrets"
TOKEN_FILE = SECRETS / "youtube_token.json"
CLIENT_FILE = SECRETS / "client_secret.json"


# ---------------------------------------------------------------- credentials
def token_info() -> dict | None:
    if TOKEN_FILE.exists():
        return json.loads(TOKEN_FILE.read_text(encoding="utf-8"))
    if os.environ.get("YOUTUBE_TOKEN_JSON"):
        return json.loads(os.environ["YOUTUBE_TOKEN_JSON"])
    trio = [os.environ.get(k, "").strip() for k in ("YOUTUBE_CLIENT_ID", "YOUTUBE_CLIENT_SECRET", "YOUTUBE_REFRESH_TOKEN")]
    if all(trio):
        return {"client_id": trio[0], "client_secret": trio[1], "refresh_token": trio[2], "token_uri": TOKEN_URI}
    return None


def credentials():
    from google.auth.exceptions import RefreshError
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials

    info = token_info()
    creds = Credentials.from_authorized_user_info(info, SCOPES) if info else None
    if creds and not creds.valid:
        try:
            creds.refresh(Request())
        except RefreshError as e:
            sys.exit(f"[x] Google refused the saved token ({e}).\n"
                     "    Usual causes: the OAuth app is still in 'Testing' (tokens die after 7 days: publish it "
                     "'In production'), or access was revoked. Create a new refresh token (OAuth Playground) and replace YOUTUBE_REFRESH_TOKEN.")
    if not creds:
        if os.environ.get("CLAUDE_CODE_REMOTE_SESSION_ID"):
            sys.exit("[x] No YouTube token here: set YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN "
                     "in the Claude environment variables, then start a new session (references/youtube-publish.md).")
        if not CLIENT_FILE.exists():
            sys.exit(f"[x] Put your OAuth client file at {CLIENT_FILE} (references/youtube-publish.md, step 1)")
        from google_auth_oauthlib.flow import InstalledAppFlow
        # prompt=consent guarantees a refresh token even if you had already authorised the app
        creds = InstalledAppFlow.from_client_secrets_file(str(CLIENT_FILE), SCOPES).run_local_server(
            port=0, prompt="consent", access_type="offline")
    if info is None or TOKEN_FILE.exists():
        SECRETS.mkdir(exist_ok=True)
        TOKEN_FILE.write_text(creds.to_json(), encoding="utf-8")
    return creds


def service():
    from googleapiclient.discovery import build
    return build("youtube", "v3", credentials=credentials(), cache_discovery=False)


def channel_name(yt) -> str:
    items = yt.channels().list(part="snippet", mine=True).execute().get("items", [])
    if not items:
        sys.exit("[x] This Google account has no YouTube channel: sign in again with the channel's account.")
    return items[0]["snippet"]["title"]


# ---------------------------------------------------------------- upload
def upload(slug: str, privacy: str | None, publish_at: str | None, force: bool = False, check: bool = True) -> None:
    from googleapiclient.http import MediaFileUpload
    import publish_check

    ed = ep_dir(slug)
    out = ed / "out"
    video = out / f"{slug}.mp4"
    if not video.exists():
        sys.exit(f"[x] {video} not rendered")
    done = out / "youtube.json"
    if done.exists() and not force:
        print(f"[=] already published: {read_json(done).get('url')} (--force uploads a second copy)")
        return
    if check and publish_check.run(slug) != 0:
        sys.exit("[x] publish_check failed: fix the errors above (publish_check.py <slug> --trim cuts a silent tail).")
    pub = read_json(ed / "publish.json")
    privacy = privacy or pub.get("privacy", "private")

    yt = service()
    me = channel_name(yt)
    print(f"[i] Channel: {me}")
    status = {
        "privacyStatus": "private" if publish_at else privacy,
        "selfDeclaredMadeForKids": False,
        "containsSyntheticMedia": bool(pub.get("synthetic_media", True)),
    }
    if publish_at:
        status["publishAt"] = publish_at
    body = {
        "snippet": {
            "title": pub["title"][:100],
            "description": pub["description"][:5000],
            "tags": pub.get("tags", []),
            "categoryId": str(pub.get("categoryId") or pub.get("category_id") or "27"),
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": status,
    }
    insert = yt.videos().insert(part="snippet,status", body=body,
                                media_body=MediaFileUpload(str(video), chunksize=8 * 1024 * 1024, resumable=True))
    resp = None
    while resp is None:
        st, resp = insert.next_chunk()
        if st:
            print(f"[>] {int(st.progress() * 100)}%")
    vid = resp["id"]
    got = resp["status"]["privacyStatus"]
    info = {"id": vid, "url": f"https://youtube.com/shorts/{vid}", "privacy": got, "channel": me,
            "publish_at": publish_at}
    write_json(done, info)
    if publish_at:
        import schedule
        schedule.mark_uploaded(slug, info)
    print(f"[ok] {info['url']} ({got}{', goes public ' + publish_at if publish_at else ''})")
    if got != status["privacyStatus"]:
        print("[!] YouTube forced the video to private: the Google Cloud project has not passed the YouTube API "
              "audit yet. Switch it to public in YouTube Studio (references/youtube-publish.md, 'Audit').")


def main() -> None:
    load_env()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug", nargs="?", default="")
    ap.add_argument("--privacy", choices=["private", "unlisted", "public"])
    ap.add_argument("--publish-at", help="RFC3339 UTC time (2026-12-24T15:00:00Z): uploaded private, goes public then")
    ap.add_argument("--slot", action="store_true", help="publish_at = next free slot of the calendar (publishing/config.json)")
    ap.add_argument("--skip-check", action="store_true", help="skip publish_check.py (not recommended)")
    ap.add_argument("--whoami", action="store_true", help="sign in if needed, print the channel name")
    ap.add_argument("--export-token", action="store_true", help="print the token on one line (YOUTUBE_TOKEN_JSON)")
    ap.add_argument("--force", action="store_true", help="upload again even if already published")
    a = ap.parse_args()

    if a.export_token:
        credentials()
        print(TOKEN_FILE.read_text(encoding="utf-8").replace("\n", ""))
        print("[i] Single line for YOUTUBE_TOKEN_JSON. Keep it private.", file=sys.stderr)
        return
    if a.whoami:
        print(f"[i] Channel: {channel_name(service())}")
        return
    if not a.slug:
        ap.error("slug required")
    publish_at = a.publish_at
    if a.slot:
        import schedule
        publish_at = schedule.reserve(a.slug)["publish_at"]
    upload(a.slug, a.privacy, publish_at, force=a.force, check=not a.skip_check)


if __name__ == "__main__":
    main()
