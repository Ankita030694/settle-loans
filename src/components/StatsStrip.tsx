'use client';

import React, { useState, useEffect, useRef } from 'react';

// Animated Counter with Intersection Observer and smooth deceleration
function AnimatedCounter({
  end,
  duration = 2000,
  prefix = '',
  suffix = '',
  decimals = 0,
}: {
  end: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (counterRef.current) {
      observer.observe(counterRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      // Smooth ease-out cubic deceleration
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(easeOut * end);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [isVisible, end, duration]);

  return (
    <span ref={counterRef} className="font-black">
      {prefix}
      {decimals > 0 ? count.toFixed(decimals) : Math.floor(count).toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

interface StatsStripProps {
  className?: string;
}

export default function StatsStrip({ className = '' }: StatsStripProps) {
  // Verifiable facts only (2026-12-10 audit): no unaudited volume or client-count claims.
  const facts = [
    { title: 'In-house advocates', text: 'Your case is handled by our own legal team' },
    { title: 'Free first consultation', text: 'Know your options before you pay anything' },
    { title: 'Gurugram office', text: 'Platina Tower, DLF Phase 1, Haryana' },
  ];
  return (
    <section className={`w-full bg-white border-b border-slate-200 py-4 px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10 text-slate-900 ${className}`}>
      <div className="max-w-[1720px] mx-auto grid grid-cols-3 gap-4 md:gap-6 text-center">
        {facts.map((f, i) => (
          <div key={f.title} className={`p-2${i ? ' border-l border-slate-200' : ''}`}>
            <div className="text-sm md:text-lg font-black text-[#1F5EFF] mb-0.5">{f.title}</div>
            <p className="text-xs text-slate-600 font-medium">{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
