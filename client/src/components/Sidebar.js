'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Receipt, LogOut } from 'lucide-react';
import { useUIStore } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { id: 'records', label: 'Transactions', icon: Receipt, href: '/records' },
];

export default function Sidebar() {
  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);
  const logout = useAuthStore((state) => state.logout);
  const pathname = usePathname();

  return (
    <motion.aside
      initial={false}
      animate={{ width: isSidebarOpen ? 260 : 80 }}
      className="hidden md:flex flex-col h-screen border-r border-border bg-surface relative z-40 transition-all duration-300 ease-in-out"
    >
      <div className="p-6 flex items-center space-x-3">
        <div className="w-8 h-8 rounded-lg bg-neon-green/10 border border-neon-green/30 flex-shrink-0 flex items-center justify-center neon-glow">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-neon-green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        {isSidebarOpen && (
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-bold text-lg whitespace-nowrap text-foreground"
          >
            Zorvyn
          </motion.span>
        )}
      </div>

      <nav className="flex-1 px-4 py-8 space-y-2 overflow-hidden">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.id} href={item.href}>
              <div
                className={`flex items-center px-3 py-3 rounded-xl transition-all duration-200 cursor-pointer group ${
                  isActive 
                    ? 'bg-neon-green/10 text-neon-green shadow-[inset_0_0_0_1px_rgba(0,255,136,0.2)]' 
                    : 'text-muted hover:bg-surface-hover hover:text-foreground'
                }`}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" strokeWidth={isActive ? 2.5 : 2} />
                {isSidebarOpen && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="ml-3 font-medium whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div 
          onClick={logout}
          className="flex items-center px-3 py-3 rounded-xl text-muted hover:bg-surface-hover hover:text-danger hover:shadow-[inset_0_0_0_1px_rgba(255,51,102,0.2)] transition-all cursor-pointer group"
        >
          <LogOut className="w-5 h-5 flex-shrink-0 group-hover:text-danger" />
          {isSidebarOpen && (
            <span className="ml-3 font-medium whitespace-nowrap group-hover:text-danger">
              Log out
            </span>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
