import type React from "react";
import { audience1827 } from "./Audience1827";

export type Box = [number, number, number, number]; // x0, y0, x1, y1 in world units

export type TableauScene = {
  world: [number, number]; // drawing size
  ground: string; // colour behind the drawing
  camera: (f: number, cues: Record<string, number>, aspect: number) => Box; // what must be in frame at local frame f
  shake?: (f: number, cues: Record<string, number>) => [number, number];
  tags?: (f: number, cues: Record<string, number>) => { name: string; role: string; t: number }[]; // name plates
  Art: React.FC<{ f: number; cues: Record<string, number> }>;
  Fore?: React.FC<{ f: number; box: Box; w: number; h: number }>; // screen-space foreground (amorce), over the art
};

export const SCENES: Record<string, TableauScene> = {
  audience1827,
};
