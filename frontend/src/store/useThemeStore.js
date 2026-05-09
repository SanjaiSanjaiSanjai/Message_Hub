import {create} from 'zustand';

export const useThemeStore = create((set) => ({
  theme: localStorage.getItem("MessageHub-theme") || "coffee",
  setTheme: (theme) => {
    localStorage.setItem("MessageHub-theme", theme);
    set({ theme });
  },
}));