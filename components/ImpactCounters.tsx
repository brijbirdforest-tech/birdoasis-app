'use client';

import { useEffect, useState } from 'react';

interface CounterProps {
  value: number;
  label: string;
  icon: string;
}

function Counter({ value, label, icon }: CounterProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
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
  }, [value]);

  return (
    <div className="text-center">
      <div className="text-4xl mb-2">{icon}</div>
      <div className="text-4xl font-bold text-[#2E7D32] mb-2">
        {count.toLocaleString('en-IN')}
      </div>
      <div className="text-gray-600 text-sm">{label}</div>
    </div>
  );
}

export default function ImpactCounters() {
  return (
    <section className="py-16 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Counter value={12} label="Proposed Sites" icon="🌱" />
          <Counter value={54700} label="Area Under Development (sq m)" icon="🌳" />
          <Counter value={86} label="Caretakers Registered" icon="👥" />
        </div>
      </div>
    </section>
  );
}
