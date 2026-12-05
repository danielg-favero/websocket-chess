import type { Move } from "@domain/models/game-model";

export const isSameMove = (a: Move | null, b: Move | null) => {
  if (a === null || b === null) return a === b;

  return (
    a.from.x === b.from.x &&
    a.from.y === b.from.y &&
    a.to.x === b.to.x &&
    a.to.y === b.to.y
  );
};
