export type DeclineDrawPayload = {
  gameRoomId: string;
};

export interface IDeclineDrawService {
  execute: (payload: DeclineDrawPayload) => Promise<void>;
}
