'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../api/auth.api';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });
  
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleQuickLogin = async (role) => {
    setIsLogin(true);
    const email = `${role.toLowerCase()}@finance.com`;
    const password = 'password123';
    
    setFormData({ ...formData, email, password });
    
    setLoading(true);
    setError(null);
    try {
      const data = await authApi.login({ email, password });
      login(data.data.user, data.data.accessToken, data.data.refreshToken);
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isLogin) {
        const data = await authApi.login({ email: formData.email, password: formData.password });
        login(data.data.user, data.data.accessToken, data.data.refreshToken);
      } else {
        const data = await authApi.register({ email: formData.email, password: formData.password, name: formData.name });
        login(data.data.user, data.data.accessToken, data.data.refreshToken);
      }
      // Effect handles redirection
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) return null; // Let the effect redirect

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-neon-green/20 blur-[120px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[150px] pointer-events-none mix-blend-screen" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md glass-card p-10 relative z-10"
      >
        <div className="text-center mb-10">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="w-14 h-14 mx-auto rounded-2xl bg-neon-green/10 border border-neon-green/30 flex items-center justify-center mb-4 neon-glow"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-neon-green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
          </motion.div>
          <motion.h2 
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-bold text-foreground tracking-tight"
          >
            {isLogin ? 'Welcome back' : 'Create an account'}
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-muted mt-2"
          >
            {isLogin ? 'Sign in to access your dashboard' : 'Join us to manage your finances'}
          </motion.p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 p-4 rounded-xl bg-danger/10 border border-danger/30 text-danger text-sm text-center"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <AnimatePresence mode="wait">
            {!isLogin && (
              <motion.div 
                key="register-fields"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-5 overflow-hidden"
              >
                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted group-focus-within:text-neon-green transition-colors" />
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    required={!isLogin}
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full bg-surface border border-border rounded-xl px-11 py-3 text-foreground focus:outline-none focus:border-neon-green/50 focus:shadow-[0_0_10px_rgba(0,255,136,0.1)] transition-all placeholder:text-muted/70"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative group">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted group-focus-within:text-neon-green transition-colors" />
            <input
              type="email"
              name="email"
              placeholder="Email address"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full bg-surface border border-border rounded-xl px-11 py-3 text-foreground focus:outline-none focus:border-neon-green/50 focus:shadow-[0_0_10px_rgba(0,255,136,0.1)] transition-all placeholder:text-muted/70"
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted group-focus-within:text-neon-green transition-colors" />
            <input
              type="password"
              name="password"
              placeholder="Password"
              required
              value={formData.password}
              onChange={handleChange}
              className="w-full bg-surface border border-border rounded-xl px-11 py-3 text-foreground focus:outline-none focus:border-neon-green/50 focus:shadow-[0_0_10px_rgba(0,255,136,0.1)] transition-all placeholder:text-muted/70"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-neon-green text-[#0B0D17] font-bold rounded-xl py-3.5 flex items-center justify-center hover:bg-[#10B981] transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-[0_4px_14px_0_rgba(0,255,136,0.39)]"
          >
            {loading ? (
              <span className="w-6 h-6 border-2 border-current border-r-transparent rounded-full animate-spin" />
            ) : (
              <>
                {isLogin ? 'Sign In' : 'Create Account'}
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </motion.button>
        </form>

        <div className="mt-6 border-t border-border/50 pt-5">
          <p className="text-xs text-center text-muted mb-3 uppercase tracking-wider font-semibold">Quick Login Demo</p>
          <div className="flex gap-2 justify-center">
            <button type="button" onClick={() => handleQuickLogin('Admin')} disabled={loading} className="px-3 py-1.5 text-xs bg-surface border border-border rounded-lg hover:border-emerald-green hover:text-emerald-green transition-colors disabled:opacity-50">Admin</button>
            <button type="button" onClick={() => handleQuickLogin('Analyst')} disabled={loading} className="px-3 py-1.5 text-xs bg-surface border border-border rounded-lg hover:border-blue-500 hover:text-blue-500 transition-colors disabled:opacity-50">Analyst</button>
            <button type="button" onClick={() => handleQuickLogin('Viewer')} disabled={loading} className="px-3 py-1.5 text-xs bg-surface border border-border rounded-lg hover:border-purple-500 hover:text-purple-500 transition-colors disabled:opacity-50">Viewer</button>
          </div>
        </div>

        <div className="mt-8 text-center text-muted">
          <p className="text-sm">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-neon-green hover:text-emerald-green font-medium transition-colors focus:outline-none"
            >
              {isLogin ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
