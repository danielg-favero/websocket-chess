export type AcceptDrawPayload = {
  gameRoomId: string;
};

export interface IAcceptDrawService {
  execute: (payload: AcceptDrawPayload) => Promise<void>;
}
