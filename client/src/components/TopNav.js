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
        <div className="hidden md:flex items-center ml-6 bg-surface border border-border rounded-full px-4 py-2 w-64 focus-within:border-neon-green/50 focus-within:shadow-[0_0_10px_rgba(0,255,136,0.1)] transition-all">
          <Search className="w-4 h-4 text-muted" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="bg-transparent border-none outline-none ml-2 text-sm text-foreground w-full placeholder:text-muted"
          />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button className="relative p-2 text-muted hover:text-foreground transition-colors rounded-full hover:bg-surface">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full border-2 border-background"></span>
        </button>
        <div className="flex items-center gap-3 border-l border-border pl-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-foreground">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-muted capitalize">{user?.role || 'User'}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-green to-neon-green flex items-center justify-center text-background font-bold uppercase ring-2 ring-background shadow-md">
            {user?.firstName?.charAt(0) || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
}
