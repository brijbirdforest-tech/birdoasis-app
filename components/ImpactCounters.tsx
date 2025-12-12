'use client';

import { useEffect, useRef, useState } from 'react';

interface CounterProps {
  value: number;
  label: string;
  icon: string;
}

function Counter({ value, label, icon }: CounterProps) {
  const [count, setCount] = useState(0);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const end = value;
    const duration = 2000;
    const increment = end / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value, inView]);

  return (
    <div ref={ref} className="text-center space-y-3">
      <div className="text-4xl">{icon}</div>
      <div className="text-4xl font-bold text-[#1B5E20]">
        {count.toLocaleString('en-IN')}
      </div>
      <div className="text-slate-600 text-sm">{label}</div>
    </div>
  );
}

export default function ImpactCounters({ totalSqFt }: { totalSqFt?: number }) {
  return (
    <section className="py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="section-shell bg-white/85">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            <Counter value={12} label="Verified proposals" icon="🌱" />
            <Counter value={Math.max(0, totalSqFt || 0)} label="Sq ft regenerating" icon="🌳" />
            <Counter value={86} label="Active guardians" icon="👥" />
          </div>
        </div>
      </div>
    </section>
  );
}
