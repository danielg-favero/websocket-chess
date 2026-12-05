import { useEffect, useRef } from "react";

import type { Game } from "@domain/models/game-model";

import { getGameSound } from "@helpers/game-sound";
import { isSameMove } from "@helpers/is-same-move";

import type { ISoundPlayer } from "@lib/sound-player";

const hasChanged = (previous: Game, current: Game) =>
  previous.status !== current.status ||
  !isSameMove(previous.lastMove, current.lastMove);

export const useGameSounds = (game: Game | null, soundPlayer: ISoundPlayer) => {
  const previousGame = useRef<Game | null>(null);

  useEffect(() => {
    soundPlayer.preload();
  }, [soundPlayer]);

  useEffect(() => {
    const previous = previousGame.current;
    previousGame.current = game;

    if (!game || !previous || !hasChanged(previous, game)) return;

    const sound = getGameSound(game);

    if (sound) soundPlayer.play(sound);
  }, [game, soundPlayer]);
};
