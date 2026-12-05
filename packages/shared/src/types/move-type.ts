export const MoveType = {
  MOVE: "MOVE",
  CAPTURE: "CAPTURE",
  CASTLE: "CASTLE",
  PROMOTION: "PROMOTION",
} as const;

export type TMoveType = (typeof MoveType)[keyof typeof MoveType];
