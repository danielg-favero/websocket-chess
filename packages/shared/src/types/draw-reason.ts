export const DrawReason = {
  AGREEMENT: "AGREEMENT",
  STALEMATE: "STALEMATE",
  INSUFFICIENT_MATERIAL: "INSUFFICIENT_MATERIAL",
  FIFTY_MOVES: "FIFTY_MOVES",
  THREEFOLD_REPETITION: "THREEFOLD_REPETITION",
} as const;

export type TDrawReason = (typeof DrawReason)[keyof typeof DrawReason];
