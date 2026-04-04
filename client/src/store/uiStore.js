import { create } from 'zustand';

export const useUIStore = create((set) => ({
  isPreloading: true,
  isSidebarOpen: true,
  
  setPreloading: (val) => set({ isPreloading: val }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (val) => set({ isSidebarOpen: val })
}));
