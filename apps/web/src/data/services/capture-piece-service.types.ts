import type { Coordinates } from "@websocket-chess/shared";

import type { PromotionType } from "@domain/models/promotion.model";

export type CapturePiecePayload = {
  gameRoomId: string;
  from: Coordinates;
  to: Coordinates;
  promotion: PromotionType | null;
};

export interface ICapturePieceService {
  execute: (payload: CapturePiecePayload) => Promise<void>;
}
