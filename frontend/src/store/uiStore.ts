import { create } from 'zustand';
import { getItem, setItem, STORAGE_KEYS } from '@/services/storage';

interface UIState {
  darkMode: boolean;
  showModal: string | null;
  toasts: Toast[];

  // Actions
  toggleDarkMode: () => void;
  setDarkMode: (enabled: boolean) => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

export const useUIStore = create<UIState>((set, get) => ({
  darkMode: getItem(STORAGE_KEYS.DARK_MODE, false),
  showModal: null,
  toasts: [],

  toggleDarkMode: () => {
    const newMode = !get().darkMode;
    set({ darkMode: newMode });
    setItem(STORAGE_KEYS.DARK_MODE, newMode);
    
    // Update document class
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  setDarkMode: (enabled: boolean) => {
    set({ darkMode: enabled });
    setItem(STORAGE_KEYS.DARK_MODE, enabled);
    
    if (enabled) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  openModal: (modalId: string) => {
    set({ showModal: modalId });
  },

  closeModal: () => {
    set({ showModal: null });
  },

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: Toast = { ...toast, id };
    
    set(state => ({
      toasts: [...state.toasts, newToast],
    }));

    // Auto-remove after duration
    const duration = toast.duration || 4000;
    setTimeout(() => {
      get().removeToast(id);
    }, duration);
  },

  removeToast: (id: string) => {
    set(state => ({
      toasts: state.toasts.filter(t => t.id !== id),
    }));
  },
}));
