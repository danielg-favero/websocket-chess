import type { Coordinates } from "@websocket-chess/shared";

import type { PromotionType } from "@domain/models/promotion.model";

export type MovePiecePayload = {
  gameRoomId: string;
  from: Coordinates;
  to: Coordinates;
  promotion: PromotionType | null;
};

export interface IMovePieceService {
  execute: (payload: MovePiecePayload) => Promise<void>;
}
