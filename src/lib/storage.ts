import { Session } from '@/types/session';

const STORAGE_KEY = 'deeplevel_sessions';

export function getSessions(): Session[] {
  if (typeof window === 'undefined') {
    return [];
  }

  const data = localStorage.getItem(
    STORAGE_KEY
  );

  if (!data) {
    return [];
  }

  return JSON.parse(data);
}

export function saveSessions(
  sessions: Session[]
) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(sessions)
  );
}
