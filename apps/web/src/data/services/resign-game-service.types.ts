export type ResignGamePayload = {
  gameRoomId: string;
};

export interface IResignGameService {
  execute: (payload: ResignGamePayload) => Promise<void>;
}
