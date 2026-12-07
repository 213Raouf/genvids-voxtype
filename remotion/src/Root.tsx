import React from "react";
import { Composition } from "remotion";
import { Episode, calculateEpisodeMetadata } from "./Episode";
import type { EpisodeProps } from "./types";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Episode"
      component={Episode}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ slug: "000-demo-boston-tea" } as EpisodeProps}
      calculateMetadata={calculateEpisodeMetadata}
    />
  );
};
