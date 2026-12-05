export const GAME_SOUNDS = {
  MOVE: "move",
  CAPTURE: "capture",
  CASTLE: "castle",
  CHECK: "check",
  PROMOTE: "promote",
  GAME_END: "game-end",
} as const;

export type TGameSound = (typeof GAME_SOUNDS)[keyof typeof GAME_SOUNDS];
