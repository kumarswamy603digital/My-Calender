import React, { useMemo, useState } from 'react';
import type { AuthUser, StoredUser } from './authTypes';
import { loadSession, loadUsers, saveSession, saveUsers } from './authStorage';
import { AuthContext, type AuthContextType } from './authContext';

function newId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function defaultAvatar(email: string) {
  const seed = encodeURIComponent(normalizeEmail(email));
  return `https://i.pravatar.cc/150?u=${seed}`;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => loadSession());

  const api = useMemo<AuthContextType>(() => {
    const signup: AuthContextType['signup'] = ({ email, password, name }) => {
      const e = normalizeEmail(email);
      if (!e || !e.includes('@')) return { ok: false, error: 'Please enter a valid email.' };
      if (!password || password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

      const users = loadUsers();
      if (users.some((u) => u.email === e)) return { ok: false, error: 'An account with this email already exists.' };

      const displayName = (name?.trim() || e.split('@')[0] || 'User').slice(0, 40);
      const created: StoredUser = {
        id: newId(),
        email: e,
        name: displayName,
        avatarUrl: defaultAvatar(e),
        password,
        createdAt: new Date().toISOString(),
      };

      saveUsers([...users, created]);
      const sessionUser: AuthUser = { id: created.id, email: created.email, name: created.name, avatarUrl: created.avatarUrl };
      saveSession(sessionUser);
      setUser(sessionUser);
      return { ok: true };
    };

    const login: AuthContextType['login'] = ({ email, password }) => {
      const e = normalizeEmail(email);
      const users = loadUsers();
      const found = users.find((u) => u.email === e);
      if (!found) return { ok: false, error: 'No account found for this email.' };
      if (found.password !== password) return { ok: false, error: 'Incorrect password.' };

      const sessionUser: AuthUser = { id: found.id, email: found.email, name: found.name, avatarUrl: found.avatarUrl };
      saveSession(sessionUser);
      setUser(sessionUser);
      return { ok: true };
    };

    const logout = () => {
      saveSession(null);
      setUser(null);
    };

    const updateProfile: AuthContextType['updateProfile'] = (patch) => {
      setUser((prev) => {
        if (!prev) return prev;
        const next: AuthUser = { ...prev, ...patch };
        saveSession(next);

        const users = loadUsers();
        const updated = users.map((u) => (u.id === next.id ? ({ ...u, ...patch } as StoredUser) : u));
        saveUsers(updated);
        return next;
      });
    };

    return { user, signup, login, logout, updateProfile };
  }, [user]);

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
};

