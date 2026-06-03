'use client';

import { useEffect, useRef, useState } from 'react';
import { getSocket } from '@/lib/socket';
import { createPeerConnection } from '@/lib/webrtc';
import {
  sendOffer,
  sendIceCandidate,
} from '@/lib/webrtc-signaling';

export default function JoinPage({
  params,
}: {
  params: Promise<{ sessionCode: string }>;
}) {
  const [sessionCode, setSessionCode] =
    useState('');

  const [sharing, setSharing] =
    useState(false);

  const [status, setStatus] =
    useState('Ready to Share');

  const [errorMessage, setErrorMessage] =
    useState('');

  const videoRef =
    useRef<HTMLVideoElement>(null);

  const peerRef =
    useRef<RTCPeerConnection | null>(null);

  useEffect(() => {
    params.then((data) => {
      setSessionCode(data.sessionCode);

      getSocket()?.emit(
        'join-session',
        data.sessionCode
      );
    });

    const socket = getSocket();

    if (!socket) {
      return;
    }

    socket.on(
      'answer',
      async (payload) => {
        if (!peerRef.current) {
          return;
        }

        await peerRef.current.setRemoteDescription(
          new RTCSessionDescription(
            payload.answer
          )
        );
      }
    );

    socket.on(
      'ice-candidate',
      async (payload) => {
        if (!peerRef.current) {
          return;
        }

        try {
          await peerRef.current.addIceCandidate(
            payload.candidate
          );
        } catch (error) {
          console.error(error);
        }
      }
    );

    return () => {
      socket.off('answer');
      socket.off('ice-candidate');
    };
  }, [params]);

  async function shareScreen() {
    setErrorMessage('');
    setStatus('Requesting Permission...');

    try {
      const stream =
        await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false,
        });

      if (videoRef.current) {
        videoRef.current.srcObject =
          stream;
      }

      setStatus('Connecting...');

      stream
        .getVideoTracks()
        .forEach((track) => {
          track.onended = () => {
            setSharing(false);
            setStatus(
              'Screen Sharing Stopped'
            );
          };
        });

      const pc =
        createPeerConnection();

      peerRef.current = pc;

      stream
        .getTracks()
        .forEach((track) => {
          pc.addTrack(
            track,
            stream
          );
        });

      pc.onicecandidate = (
        event
      ) => {
        if (!event.candidate) {
          return;
        }

        sendIceCandidate(
          sessionCode,
          event.candidate.toJSON()
        );
      };

      const offer =
        await pc.createOffer();

      await pc.setLocalDescription(
        offer
      );

      sendOffer(
        sessionCode,
        offer
      );

      setSharing(true);

      setStatus(
        'Screen Sharing Active'
      );
    } catch (error) {
      console.error(error);

      let message =
        error instanceof Error
          ? error.message
          : String(error);

      if (
        error instanceof DOMException
      ) {
        if (
          error.name ===
          'NotAllowedError'
        ) {
          message =
            'Permission denied';
        }
      }

      setErrorMessage(message);
      setStatus('Error Occurred');
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white px-5 py-8">
      <div className="mx-auto max-w-md">

        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl">

          <h1 className="text-center text-3xl font-bold">
            DeepLevel Support
          </h1>

          <p className="mt-4 text-center text-sm text-slate-400">
            Our support agent will guide you by phone.
            Tap the button below and allow screen sharing.
          </p>

          <div className="mt-6 rounded-xl bg-slate-800 p-3 text-center text-xs text-slate-400">
            Session: {sessionCode}
          </div>

          <button
            onClick={shareScreen}
            disabled={sharing}
            className="mt-6 w-full rounded-2xl bg-green-600 py-4 text-lg font-semibold transition hover:bg-green-500 disabled:opacity-60"
          >
            {sharing
              ? 'Screen Sharing Active'
              : 'Share Screen'}
          </button>

          <div className="mt-4 text-center">
            <span
              className={`inline-flex rounded-full px-4 py-2 text-sm ${
                sharing
                  ? 'bg-green-600/20 text-green-400'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              {status}
            </span>

            {errorMessage && (
              <div className="mt-3 text-sm text-red-400">
                {errorMessage}
              </div>
            )}
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full"
            />
          </div>

        </div>
      </div>
    </main>
  );
}
