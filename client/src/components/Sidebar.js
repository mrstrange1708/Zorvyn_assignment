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
      className={`flex md:flex-col shrink-0 h-16 md:h-screen w-full border-t md:border-r md:border-t-0 border-border bg-surface relative z-40 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'md:w-[260px]' : 'md:w-[80px]'}`}
    >
      <div className="hidden md:flex p-6 items-center space-x-3">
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

      <nav className="flex-1 flex flex-row md:flex-col px-2 md:px-4 py-2 md:py-8 space-x-2 md:space-x-0 md:space-y-2 justify-around md:justify-start overflow-hidden">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.id} href={item.href}>
              <div
                className={`flex items-center justify-center md:justify-start px-3 py-3 rounded-xl transition-all duration-200 cursor-pointer group flex-1 md:flex-none ${
                  isActive 
                    ? 'bg-neon-green/10 text-neon-green shadow-[inset_0_0_0_1px_rgba(0,255,136,0.2)]' 
                    : 'text-muted hover:bg-surface-hover hover:text-foreground'
                }`}
              >
                <item.icon className="w-5 h-5 md:w-5 md:h-5 flex-shrink-0" strokeWidth={isActive ? 2.5 : 2} />
                <span className={`hidden md:block ml-3 font-medium whitespace-nowrap ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'} transition-opacity`}>
                    {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="hidden md:block p-4 border-t border-border">
        <div 
          onClick={logout}
          className="flex items-center px-3 py-3 rounded-xl text-muted hover:bg-surface-hover hover:text-danger hover:shadow-[inset_0_0_0_1px_rgba(255,51,102,0.2)] transition-all cursor-pointer group"
        >
          <LogOut className="w-5 h-5 flex-shrink-0 group-hover:text-danger" />
          <span className={`ml-3 font-medium whitespace-nowrap group-hover:text-danger ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
              Log out
          </span>
        </div>
      </div>
      
      {/* Mobile logout button inside nav */}
      <div className="md:hidden flex px-2 py-2">
        <div 
          onClick={logout}
          className="flex items-center justify-center px-3 py-3 rounded-xl text-muted hover:bg-surface-hover hover:text-danger transition-all cursor-pointer w-full"
        >
          <LogOut className="w-5 h-5" />
        </div>
      </div>
    </motion.aside>
  );
}
