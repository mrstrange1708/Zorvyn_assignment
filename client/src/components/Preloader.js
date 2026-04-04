'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useUIStore } from '../store/uiStore';

export default function Preloader() {
  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const textRef = useRef(null);
  const isPreloading = useUIStore((state) => state.isPreloading);
  const setPreloading = useUIStore((state) => state.setPreloading);

  useEffect(() => {
    if (!isPreloading) return;

    const tl = gsap.timeline({
      onComplete: () => {
        setPreloading(false);
      }
    });

    tl.fromTo(logoRef.current, 
      { scale: 0.8, opacity: 0, rotate: -15 }, 
      { scale: 1, opacity: 1, rotate: 0, duration: 1, ease: "elastic.out(1, 0.5)" }
    )
    .fromTo(textRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
      "-=0.5"
    )
    .to([logoRef.current, textRef.current], {
      y: -50,
      opacity: 0,
      duration: 0.5,
      ease: "power2.in",
      delay: 0.5
    })
    .to(containerRef.current, {
      top: "-100vh",
      duration: 0.8,
      ease: "power3.inOut"
    });

  }, [isPreloading, setPreloading]);

  if (!isPreloading && typeof window !== 'undefined') return null;

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background"
    >
      <div 
        ref={logoRef}
        className="w-20 h-20 rounded-2xl bg-neon-green/10 border border-neon-green/30 flex items-center justify-center mb-6 neon-glow"
      >
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          width="40" height="40" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="var(--color-neon-green)" 
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        >
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
        </svg>
      </div>
      <h1 ref={textRef} className="text-3xl font-bold tracking-tight text-foreground neon-text-glow">
        Zorvyn Finance
      </h1>
    </div>
  );
}
