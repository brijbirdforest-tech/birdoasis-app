'use client';

import { useEffect, useState } from 'react';

export default function NatureBackground() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="absolute inset-0 w-full h-full -z-10 overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 animate-gradient"></div>

      {/* Floating leaves */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="leaf absolute text-4xl opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `-10%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${8 + Math.random() * 4}s`,
            }}
          >
            {i % 4 === 0 ? '🍃' : i % 4 === 1 ? '🌿' : i % 4 === 2 ? '🍂' : '🌱'}
          </div>
        ))}
      </div>

      {/* Floating birds */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={`bird-${i}`}
            className="bird absolute text-3xl opacity-40"
            style={{
              left: `-10%`,
              top: `${10 + Math.random() * 60}%`,
              animationDelay: `${Math.random() * 6}s`,
              animationDuration: `${12 + Math.random() * 6}s`,
            }}
          >
            🦅
          </div>
        ))}
      </div>

      {/* Pulsing glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-200 rounded-full blur-3xl opacity-20 animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-200 rounded-full blur-3xl opacity-20 animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      <div className="absolute top-1/2 right-1/3 w-72 h-72 bg-teal-200 rounded-full blur-3xl opacity-15 animate-pulse-slow" style={{ animationDelay: '4s' }}></div>

      <style jsx>{`
        @keyframes float-leaf {
          0% {
            transform: translateY(0) translateX(0) rotate(0deg);
          }
          25% {
            transform: translateY(25vh) translateX(-20px) rotate(90deg);
          }
          50% {
            transform: translateY(50vh) translateX(20px) rotate(180deg);
          }
          75% {
            transform: translateY(75vh) translateX(-30px) rotate(270deg);
          }
          100% {
            transform: translateY(110vh) translateX(0) rotate(360deg);
          }
        }

        @keyframes fly-bird {
          0% {
            transform: translateX(0) translateY(0);
          }
          25% {
            transform: translateX(30vw) translateY(-20px);
          }
          50% {
            transform: translateX(60vw) translateY(10px);
          }
          75% {
            transform: translateX(90vw) translateY(-15px);
          }
          100% {
            transform: translateX(110vw) translateY(0);
          }
        }

        @keyframes gradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.15;
            transform: scale(1);
          }
          50% {
            opacity: 0.25;
            transform: scale(1.1);
          }
        }

        .leaf {
          animation: float-leaf linear infinite;
        }

        .bird {
          animation: fly-bird linear infinite;
        }

        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 15s ease infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
