export type WebRTCOffer = {
  sessionCode: string;
  offer: RTCSessionDescriptionInit;
};

export type WebRTCAnswer = {
  sessionCode: string;
  answer: RTCSessionDescriptionInit;
};

export type IceCandidatePayload = {
  sessionCode: string;
  candidate: RTCIceCandidateInit;
};
