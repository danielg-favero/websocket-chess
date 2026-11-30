import { create } from "zustand";

interface ISocketConnectionStoreState {
  isConnected: boolean;
}

interface ISocketConnectionStoreActions {
  setIsConnected: (isConnected: boolean) => void;
}

export interface ISocketConnectionStore
  extends ISocketConnectionStoreState, ISocketConnectionStoreActions {}

export const useSocketConnectionStore = create<ISocketConnectionStore>(
  (set) => ({
    isConnected: false,
    setIsConnected: (isConnected: boolean) => set({ isConnected }),
  }),
);
