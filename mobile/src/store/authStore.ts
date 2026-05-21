import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

interface Profile {
  uid: string;
  name: string;
  phone: string;
  role: 'customer' | 'worker';
  photo_url?: string;
  language_preference?: string;
  is_verified?: boolean;
  [key: string]: any;
}

interface AuthStore {
  user: Profile | null;
  role: 'customer' | 'worker' | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: Profile) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<Profile>) => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  role: null,
  token: null,
  isLoading: true,

  login: async (token, user) => {
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('user', JSON.stringify(user));
    set({ token, user, role: user.role, isLoading: false });
  },

  logout: async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    set({ token: null, user: null, role: null, isLoading: false });
  },

  updateProfile: async (data) => {
    const { user, token } = get();
    if (!user || !token) return;

    const updatedUser = { ...user, ...data };
    await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    set({ user: updatedUser });
  },

  checkAuth: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      if (token && userStr) {
        const user = JSON.parse(userStr);
        set({ token, user, role: user.role, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  },
}));
