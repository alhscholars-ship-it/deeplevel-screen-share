import { getSocket } from './socket';

export function sendOffer(
  sessionCode: string,
  offer: RTCSessionDescriptionInit
) {
  getSocket()?.emit('offer', {
    sessionCode,
    offer,
  });
}

export function sendAnswer(
  sessionCode: string,
  answer: RTCSessionDescriptionInit
) {
  getSocket()?.emit('answer', {
    sessionCode,
    answer,
  });
}

export function sendIceCandidate(
  sessionCode: string,
  candidate: RTCIceCandidateInit
) {
  getSocket()?.emit('ice-candidate', {
    sessionCode,
    candidate,
  });
}
