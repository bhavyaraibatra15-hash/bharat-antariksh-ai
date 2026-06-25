import React, { useMemo } from 'react';

export default function Starfield() {
  // Generate stable stars parameters once
  const stars = useMemo(() => {
    return Array.from({ length: 120 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 0.5,
      duration: Math.random() * 4 + 2, // 2s to 6s
    }));
  }, []);

  // Generate slow moving floating dust particles
  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 12 + 8, // 8s to 20s
      delay: Math.random() * -10, // negative delay so they start floating immediately
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#050505] select-none">
      {/* 1. Slow moving golden nebula and cosmic energy bursts */}
      <div 
        className="absolute w-[600px] h-[600px] rounded-full blur-[180px] opacity-[0.06] nebula-glow bg-gradient-to-r from-amber-500 via-yellow-600 to-indigo-900" 
        style={{ top: '10%', left: '-10%' }} 
      />
      <div 
        className="absolute w-[500px] h-[500px] rounded-full blur-[150px] opacity-[0.04] nebula-glow bg-gradient-to-r from-blue-700 via-amber-600 to-emerald-800"
        style={{ bottom: '15%', right: '-10%', animationDelay: '-15s' }} 
      />

      {/* 2. Twinkling Background Stars */}
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full bg-white opacity-45 star-twinkle"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            '--duration': `${star.duration}s`,
          } as React.CSSProperties}
        />
      ))}

      {/* 3. Floating Gold Particles resembling telemetry dust */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full bg-amber-400 particle"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            '--duration': `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          } as React.CSSProperties}
        />
      ))}

      {/* 4. Fine Mission Control Grid overlay lines */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(212,175,55,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(212,175,55,0.01)_1px,transparent_1px)] bg-[size:50px_50px]" />
    </div>
  );
}
