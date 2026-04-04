'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import Sidebar from '../components/Sidebar';
import TopNav from '../components/TopNav';

export default function DashboardLayout({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  // Don't render until hydration to prevent mismatch and wait for auth check
  if (!mounted || !isAuthenticated) return null;

  return (
    <div className="flex flex-col-reverse md:flex-row bg-background h-screen text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col h-full max-w-full relative overflow-hidden">
        <TopNav />
        <AnimatePresence mode="wait">
          <motion.main 
            key={typeof window !== 'undefined' ? window.location.pathname : 'main'}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 p-6 md:p-8 overflow-y-auto no-scrollbar"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}
