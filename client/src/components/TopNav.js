'use client';

import { Menu, Bell, Search } from 'lucide-react';
import { useUIStore } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';

export default function TopNav() {
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const user = useAuthStore((state) => state.user);

  return (
    <header className="h-20 border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-30 px-6 flex items-center justify-between">
      <div className="flex items-center">
        <button 
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-muted hover:text-foreground hover:bg-surface transition-colors focus:outline-none"
        >
          <Menu className="w-6 h-6" />
        </button>

      </div>

      <div className="flex items-center space-x-4">
        <button className="relative p-2 text-muted hover:text-foreground transition-colors rounded-full hover:bg-surface">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full border-2 border-background"></span>
        </button>
        <div className="flex items-center gap-3 border-l border-border pl-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-foreground">{user?.name}</p>
            <p className="text-xs text-muted capitalize">{user?.role || 'User'}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-green to-neon-green flex items-center justify-center text-background font-bold uppercase ring-2 ring-background shadow-md">
            {user?.name?.charAt(0) || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
}
