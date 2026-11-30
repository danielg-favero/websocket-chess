export type JoinGameRoomPayload = {
  gameRoomId: string;
};

export interface IJoinGameRoomService {
  execute: (payload: JoinGameRoomPayload) => Promise<void>;
}
