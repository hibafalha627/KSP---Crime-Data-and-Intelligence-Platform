import { create } from 'zustand';

interface AuthState {
  token: string | null;
  user: { id: string; username: string; fullName: string; role: string } | null;
  setAuth: (token: string, user: AuthState['user']) => void;
  clearAuth: () => void;
}

const storedToken = localStorage.getItem('prahari_token');
const storedUser = localStorage.getItem('prahari_user');

export const useAuthStore = create<AuthState>((set) => ({
  token: storedToken,
  user: storedUser ? JSON.parse(storedUser) : null,
  setAuth: (token, user) => {
    localStorage.setItem('prahari_token', token);
    localStorage.setItem('prahari_user', JSON.stringify(user));
    set({ token, user });
  },
  clearAuth: () => {
    localStorage.removeItem('prahari_token');
    localStorage.removeItem('prahari_user');
    set({ token: null, user: null });
  },
}));
