import type { Player } from "@domain/models/player.model";
import { create } from "zustand";

interface ICurrentPlayerStoreState {
  player: Player | null;
}

interface ICurrentPlayerStoreActions {
  setPlayer: (player: Player | null) => void;
}

export interface ICurrentPlayerStore
  extends ICurrentPlayerStoreState, ICurrentPlayerStoreActions {}

export const useCurrentPlayer = create<ICurrentPlayerStore>((set) => ({
  player: null,
  setPlayer: (player: Player | null) => set({ player }),
}));
