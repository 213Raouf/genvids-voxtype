"""Publishing calendar: picks the next free slot, keeps the queue, uploads with YouTube's own scheduler.

YouTube publishes the video itself at `publishAt`: upload it as private with a date, any time before
(at least `lead_hours` ahead, so the rights check and HD processing are done).

Settings: publishing/config.json (days, hours, time zone). State: publishing/calendar.json (commit it).

Usage
  python3 scripts/schedule.py slots [--n 8]            # next free slots (local time + UTC)
  python3 scripts/schedule.py plan <slug> [--at "2026-12-07 12:00"]   # reserve the next free slot (or this local time)
  python3 scripts/schedule.py unplan <slug>            # free the slot (not uploaded yet)
  python3 scripts/schedule.py list                     # the calendar
  python3 scripts/schedule.py status                   # runway (days of content already scheduled), episodes to plan
  python3 scripts/schedule.py upload <slug>            # preflight + upload private + publishAt (plans a slot if none)
  python3 scripts/schedule.py sync                     # asks YouTube which uploaded videos are now public
"""
from __future__ import annotations

import argparse
import datetime as dt
import sys
from zoneinfo import ZoneInfo

from common import EPISODES, ROOT, read_json, write_json

CONFIG = ROOT / "publishing" / "config.json"
CALENDAR = ROOT / "publishing" / "calendar.json"
DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
UTC = dt.timezone.utc


def config() -> dict:
    return read_json(CONFIG)


def calendar() -> dict:
    return read_json(CALENDAR) if CALENDAR.exists() else {"entries": []}


def save(cal: dict) -> None:
    cal["entries"].sort(key=lambda e: e["publish_at"])
    write_json(CALENDAR, cal)


def parse_utc(s: str) -> dt.datetime:
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00")).astimezone(UTC)


def fmt_utc(d: dt.datetime) -> str:
    return d.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def local(d: dt.datetime, cfg: dict) -> str:
    return d.astimezone(ZoneInfo(cfg["timezone"])).strftime("%a %Y-%m-%d %H:%M %Z")


def all_slots(cfg: dict, start: dt.datetime, days: int):
    """Every slot of the cadence between `start` and `start + days`, in UTC order."""
    tz = ZoneInfo(cfg["timezone"])
    day0 = start.astimezone(tz).date()
    for i in range(days + 1):
        day = day0 + dt.timedelta(days=i)
        name = DAYS[day.weekday()]
        if name not in cfg["publish_days"]:
            continue
        h, m = (int(x) for x in cfg["slots"][name].split(":"))
        slot = dt.datetime(day.year, day.month, day.day, h, m, tzinfo=tz).astimezone(UTC)
        if slot > start:
            yield slot


def free_slots(n: int, now: dt.datetime | None = None) -> list[dt.datetime]:
    cfg, cal = config(), calendar()
    now = now or dt.datetime.now(UTC)
    earliest = now + dt.timedelta(hours=cfg["lead_hours"], minutes=5)
    taken = {parse_utc(e["publish_at"]) for e in cal["entries"]}
    out = []
    for s in all_slots(cfg, earliest, cfg["horizon_days"]):
        if s not in taken:
            out.append(s)
            if len(out) == n:
                break
    return out


def entry(cal: dict, slug: str) -> dict | None:
    return next((e for e in cal["entries"] if e["slug"] == slug), None)


# ---------------------------------------------------------------- operations
def reserve(slug: str, at: str | None = None) -> dict:
    """Return the calendar entry of `slug`, creating it on the next free slot (or on `at`, local time)."""
    cfg, cal = config(), calendar()
    e = entry(cal, slug)
    if e:
        return e
    if at:
        d = dt.datetime.strptime(at, "%Y-%m-%d %H:%M").replace(tzinfo=ZoneInfo(cfg["timezone"])).astimezone(UTC)
        if d < dt.datetime.now(UTC) + dt.timedelta(hours=cfg["lead_hours"]):
            sys.exit(f"[x] {at} is less than {cfg['lead_hours']} h from now: YouTube needs time to finish the checks.")
        if any(parse_utc(x["publish_at"]) == d for x in cal["entries"]):
            sys.exit(f"[x] {at} is already taken.")
    else:
        d = free_slots(1)[0] if free_slots(1) else sys.exit("[x] No free slot in the horizon: raise horizon_days.")
    e = {"slug": slug, "publish_at": fmt_utc(d), "local": local(d, cfg), "status": "planned"}
    cal["entries"].append(e)
    save(cal)
    return e


def cmd_slots(n: int) -> None:
    cfg = config()
    for s in free_slots(n):
        print(f"  {local(s, cfg)}   {fmt_utc(s)}")


def cmd_plan(slug: str, at: str | None) -> None:
    if not (EPISODES / slug).exists():
        sys.exit(f"[x] no episode {slug}")
    e = reserve(slug, at)
    print(f"[ok] {slug}: {e['local']} ({e['publish_at']}) [{e['status']}]")


def cmd_unplan(slug: str) -> None:
    cal = calendar()
    e = entry(cal, slug)
    if not e:
        sys.exit(f"[x] {slug} is not in the calendar")
    if e["status"] != "planned":
        sys.exit(f"[x] {slug} is already {e['status']} on YouTube: change its date in YouTube Studio.")
    cal["entries"].remove(e)
    save(cal)
    print(f"[ok] {slug}: slot freed")


def cmd_list() -> None:
    cfg, cal = config(), calendar()
    if not cal["entries"]:
        print("(empty calendar)")
    for e in cal["entries"]:
        print(f"  {local(parse_utc(e['publish_at']), cfg):<26} {e['slug']:<34} {e['status']:<9} {e.get('url', '')}")


def cmd_status() -> None:
    cfg, cal = config(), calendar()
    now = dt.datetime.now(UTC)
    future = [e for e in cal["entries"] if parse_utc(e["publish_at"]) > now]
    last = max((parse_utc(e["publish_at"]) for e in future), default=None)
    runway = (last - now).days if last else 0
    print(f"Cadence: {', '.join(cfg['publish_days'])} ({len(cfg['publish_days'])}/week), {cfg['timezone']}")
    print(f"Scheduled ahead: {len(future)} video(s), runway {runway} day(s) "
          f"(alert under {cfg['runway_alert_days']} days)")
    planned = {e["slug"] for e in cal["entries"]}
    todo = sorted(d.name for d in EPISODES.iterdir()
                  if d.is_dir() and (d / "publish.json").exists() and d.name not in planned and not d.name.startswith(("lab", "zz")))
    if todo:
        print("Episodes with a publish.json and no slot: " + ", ".join(todo))
    if runway < cfg["runway_alert_days"]:
        print("RUNWAY LOW: produce or plan a new episode.")
    print("Next free slots:")
    cmd_slots(4)


def cmd_upload(slug: str) -> None:
    import youtube_upload
    e = reserve(slug)
    youtube_upload.upload(slug, None, e["publish_at"], force=False)


def mark_uploaded(slug: str, info: dict) -> None:
    cal = calendar()
    e = entry(cal, slug)
    if e:
        e.update(status="uploaded", youtube_id=info["id"], url=info["url"])
        save(cal)


def cmd_sync() -> None:
    import youtube_upload
    cal = calendar()
    ids = [e["youtube_id"] for e in cal["entries"] if e.get("youtube_id")]
    if not ids:
        print("(nothing uploaded)")
        return
    yt = youtube_upload.service()
    items = yt.videos().list(part="status", id=",".join(ids[:50])).execute().get("items", [])
    state = {i["id"]: i["status"]["privacyStatus"] for i in items}
    for e in cal["entries"]:
        s = state.get(e.get("youtube_id"))
        if s == "public":
            e["status"] = "published"
        elif s is None and e.get("youtube_id"):
            e["status"] = "missing"  # deleted on YouTube's side: never delete from here
        print(f"  {e['slug']:<34} {e['status']}")
    save(cal)


def main() -> None:
    from common import load_env
    load_env()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("slots"); p.add_argument("--n", type=int, default=8)
    p = sub.add_parser("plan"); p.add_argument("slug"); p.add_argument("--at")
    p = sub.add_parser("unplan"); p.add_argument("slug")
    sub.add_parser("list")
    sub.add_parser("status")
    p = sub.add_parser("upload"); p.add_argument("slug")
    sub.add_parser("sync")
    a = ap.parse_args()
    {"slots": lambda: cmd_slots(a.n), "plan": lambda: cmd_plan(a.slug, a.at), "unplan": lambda: cmd_unplan(a.slug),
     "list": cmd_list, "status": cmd_status, "upload": lambda: cmd_upload(a.slug), "sync": cmd_sync}[a.cmd]()


if __name__ == "__main__":
    main()
