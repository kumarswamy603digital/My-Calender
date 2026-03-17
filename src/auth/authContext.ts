import { createContext } from 'react';
import type { AuthUser } from './authTypes';

export type AuthContextType = {
  user: AuthUser | null;
  signup: (args: { email: string; password: string; name?: string }) => { ok: true } | { ok: false; error: string };
  login: (args: { email: string; password: string }) => { ok: true } | { ok: false; error: string };
  logout: () => void;
  updateProfile: (patch: Partial<Pick<AuthUser, 'name' | 'avatarUrl'>>) => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

