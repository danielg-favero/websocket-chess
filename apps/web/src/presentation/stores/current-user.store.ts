import type { User } from "@domain/models/user.model";

import { create } from "zustand";

interface ICurrentUserStoreState {
  user: User | null;
  isLoaded: boolean;
}

interface ICurrentUserStoreActions {
  setUser: (user: User | null) => void;
}

export interface ICurrentUserStore
  extends ICurrentUserStoreState, ICurrentUserStoreActions {}

export const useCurrentUser = create<ICurrentUserStore>((set) => ({
  user: null,
  isLoaded: false,
  setUser: (user: User | null) => set({ user, isLoaded: true }),
}));
