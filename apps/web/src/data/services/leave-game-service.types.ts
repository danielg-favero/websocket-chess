export type LeaveGamePayload = {
  gameRoomId: string;
};

export interface ILeaveGameService {
  execute: (payload: LeaveGamePayload) => Promise<void>;
}
