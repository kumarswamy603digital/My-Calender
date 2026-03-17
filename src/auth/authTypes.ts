export type AuthUser = {
  id: string;
  email: string;
  name: string;
  avatarUrl: string;
};

export type StoredUser = AuthUser & {
  password: string;
  createdAt: string;
};

