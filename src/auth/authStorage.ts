import type { StoredUser, AuthUser } from './authTypes';

const USERS_KEY = 'calendar.auth.users.v1';
const SESSION_KEY = 'calendar.auth.session.v1';

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadUsers(): StoredUser[] {
  const parsed = safeParse<StoredUser[]>(localStorage.getItem(USERS_KEY));
  return Array.isArray(parsed) ? parsed : [];
}

export function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function loadSession(): AuthUser | null {
  return safeParse<AuthUser>(localStorage.getItem(SESSION_KEY));
}

export function saveSession(user: AuthUser | null) {
  if (!user) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

