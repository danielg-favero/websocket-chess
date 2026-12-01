export type OfferDrawPayload = {
  gameRoomId: string;
};

export interface IOfferDrawService {
  execute: (payload: OfferDrawPayload) => Promise<void>;
}
