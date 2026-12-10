import type React from "react";
import { audience1827 } from "./Audience1827";
import { lineup } from "./nobel/Lineup";
import { street } from "./nobel/Street";
import { study } from "./nobel/Study";
import { cannes } from "./nobel/Cannes";
import { newsroom } from "./nobel/Newsroom";
import { quarry, heleneborg } from "./nobel/Blasts";
import { lab, empire } from "./nobel/Works";
import { salon } from "./nobel/Salon";
import { hall } from "./nobel/Hall";
import { office } from "./nobel/Office";
import { vault } from "./nobel/Vault";
import { sanremo } from "./nobel/Sanremo";
import { cab } from "./nobel/Cab";
import { station } from "./nobel/Station";
import { salon1911 } from "./mona/Salon";
import { louvre1911 } from "./mona/Louvre";
import { stair1911 } from "./mona/Stair";
import { street1911 } from "./mona/Street";
import { garret } from "./mona/Garret";
import { train1913 } from "./mona/Train";
import { leonardo1516 } from "./mona/Leonardo";
import { hotel1913 } from "./mona/Hotel";
import { court1914 } from "./mona/Court";
import { today, wallphoto } from "./mona/Today";

export type Box = [number, number, number, number]; // x0, y0, x1, y1 in world units

// f: local frame (smooth, for the camera); fs: the same frame on twos (12 fps), for the acting and the effects;
// v: the variant asked by the storyboard (the same set at another moment); box: the camera's view of the world this
// frame (for parallax: far layers move and zoom less than the plane in focus, near ones more).
export type ArtProps = { f: number; fs: number; cues: Record<string, number>; v: string; box: Box };
export type TableauScene = {
  world: [number, number]; // drawing size
  ground: string; // colour behind the drawing
  camera: (f: number, cues: Record<string, number>, aspect: number, v: string) => Box; // what must be in frame at local frame f
  shake?: (f: number, cues: Record<string, number>, v: string) => [number, number];
  tags?: (f: number, cues: Record<string, number>, v: string) => { name: string; role: string; t: number }[]; // name plates
  Art: React.FC<ArtProps>;
  Fore?: React.FC<{ f: number; fs: number; box: Box; w: number; h: number; v: string; cues: Record<string, number> }>; // screen-space foreground (amorce), over the art
  paper?: number; // opacity of the print's paper texture (default 0.55)
};

export const SCENES: Record<string, TableauScene> = {
  audience1827,
  lineup,
  street,
  study,
  cannes,
  newsroom,
  quarry,
  heleneborg,
  lab,
  empire,
  salon,
  hall,
  office,
  vault,
  sanremo,
  cab,
  station,
  salon1911,
  louvre1911,
  stair1911,
  street1911,
  garret,
  train1913,
  leonardo1516,
  hotel1913,
  court1914,
  today,
  wallphoto,
};
