'use client';

import { useEffect, useRef, useState } from 'react';
import { getSocket } from '@/lib/socket';
import { createPeerConnection } from '@/lib/webrtc';
import {
  sendAnswer,
  sendIceCandidate,
} from '@/lib/webrtc-signaling';

type Session = {
  id: string;
  code: string;
  status: string;
  createdAt: string;
};

export default function AgentDashboardPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSession, setSelectedSession] =
    useState<string | null>(null);

  const [connectionStatus, setConnectionStatus] =
    useState('Waiting');

  const peerRef =
    useRef<RTCPeerConnection | null>(null);

  const videoRef =
    useRef<HTMLVideoElement>(null);

  function getJoinLink(code: string) {
    if (typeof window === 'undefined') {
      return '';
    }

    return `${window.location.origin}/join/${code}`;
  }

  async function copyLink(code: string) {
    try {
      await navigator.clipboard.writeText(
        getJoinLink(code)
      );

      alert('Link copied successfully');
    } catch (error) {
      console.error(error);
    }
  }

  function shareWhatsApp(code: string) {
    const link = getJoinLink(code);

    window.open(
      `https://wa.me/?text=${encodeURIComponent(
        'Open this support session: ' + link
      )}`,
      '_blank'
    );
  }

  function joinSession(sessionCode: string) {
    const socket = getSocket();

    if (!socket) {
      return;
    }

    socket.emit(
      'join-session',
      sessionCode
    );

    setSelectedSession(sessionCode);

    console.log(
      'Joined session:',
      sessionCode
    );
  }

  async function loadSessions() {
    const res = await fetch('/api/sessions');
    const data = await res.json();

    setSessions(data);
  }

  async function createSession() {
    setLoading(true);

    await fetch('/api/sessions/create', {
      method: 'POST',
    });

    await loadSessions();

    setLoading(false);
  }

  useEffect(() => {
    loadSessions();

    const socket = getSocket();

    if (!socket) {
      return;
    }

    socket.on('offer', async (payload) => {
      const pc = createPeerConnection();

      peerRef.current = pc;

      setConnectionStatus(
        'Connecting'
      );

      pc.onconnectionstatechange =
        () => {
          setConnectionStatus(
            pc.connectionState
          );
        };

      pc.oniceconnectionstatechange =
        () => {
          console.log(
            'ICE:',
            pc.iceConnectionState
          );
        };

      pc.ontrack = (event) => {
        if (videoRef.current) {
          videoRef.current.srcObject =
            event.streams[0];
        }
      };

      pc.onicecandidate = (event) => {
        if (!event.candidate) {
          return;
        }

        sendIceCandidate(
          payload.sessionCode,
          event.candidate.toJSON()
        );
      };

      await pc.setRemoteDescription(
        new RTCSessionDescription(
          payload.offer
        )
      );

      const answer =
        await pc.createAnswer();

      await pc.setLocalDescription(
        answer
      );

      sendAnswer(
        payload.sessionCode,
        answer
      );
    });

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
      socket.off('offer');
      socket.off('ice-candidate');
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl p-8">

        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">
              DeepLevel Support Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Create a session and send it to the customer.
            </p>
          </div>

          <button
            onClick={createSession}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-3"
          >
            {loading
              ? 'Creating...'
              : '+ New Session'}
          </button>
        </div>

        <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-4">
          <h2 className="mb-4 text-xl font-bold">
            Live Customer Screen
          </h2>

          <p className="mb-2 text-sm text-slate-400">
            Customer screen will appear here after screen sharing starts.
          </p>

          <div className="mb-4">
            <span className="rounded-full bg-slate-800 px-3 py-1 text-sm">
              {connectionStatus}
            </span>
          </div>

          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full rounded-xl border border-slate-700"
          />
        </div>

        <div className="space-y-4">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={`rounded-lg border p-4 ${
                selectedSession === session.code
                  ? 'border-green-500 bg-green-950'
                  : 'border-slate-800 bg-slate-900'
              }`}
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

                <div>
                  <div className="font-bold text-lg">
                    {session.code}
                  </div>

                  <div className="mt-1 text-sm text-slate-400 break-all">
                    {getJoinLink(session.code)}
                  </div>

                  {selectedSession ===
                    session.code && (
                    <div className="mt-2 text-sm text-green-400">
                      Connected
                    </div>
                  )}
                </div>

                <div className="flex gap-2">

                  <button
                    onClick={() =>
                      joinSession(
                        session.code
                      )
                    }
                    className="rounded bg-green-600 px-4 py-2"
                  >
                    View
                  </button>

                  <button
                    onClick={() =>
                      copyLink(
                        session.code
                      )
                    }
                    className="rounded bg-blue-600 px-4 py-2"
                  >
                    Copy Link
                  </button>

                  <button
                    onClick={() =>
                      shareWhatsApp(
                        session.code
                      )
                    }
                    className="rounded bg-emerald-600 px-4 py-2"
                  >
                    WhatsApp
                  </button>

                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}
