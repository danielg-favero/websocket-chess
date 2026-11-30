import { useCurrentPlayer } from "./current-player.store";
import { useCurrentUser } from "./current-user.store";
import { useGameRoom } from "./game-room-store";
import { useGame } from "./game-store";

export const clearSession = () => {
  useCurrentUser.getState().setUser(null);
  useCurrentPlayer.getState().setPlayer(null);
  useGame.getState().clearGame();
  useGameRoom.getState().clearGameRoom();
};
