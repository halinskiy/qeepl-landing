import React from "react";
import { Composition, registerRoot } from "remotion";
import { Hero } from "./Hero";
import { DURATION_FRAMES, FPS, H, W } from "./timeline";

const Root: React.FC = () =>
  React.createElement(Composition, {
    id: "Hero",
    component: Hero,
    durationInFrames: DURATION_FRAMES,
    fps: FPS,
    width: W,
    height: H,
  });

registerRoot(Root);
