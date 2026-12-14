import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoadingScreen({ siteName, tagline, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  const brandText = (siteName || 'Jibrizy Photography').toUpperCase();
  const letters = Array.from(brandText);

  useEffect(() => {
    const start = performance.now();
    const duration = 2200;
    let raf;

    const tick = (now) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          setTimeout(() => onComplete?.(), 550);
        }, 240);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="pro-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(14px)' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden px-4 select-none"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, #240b6b 0%, #0e0638 48%, #040114 100%)',
          }}
        >
          {/* Top & Bottom Glowing Violet Aura Domes */}
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.55, 0.8, 0.55] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-44 left-1/2 -translate-x-1/2 w-[520px] h-[340px] rounded-full bg-gradient-to-b from-fuchsia-500/45 via-violet-600/25 to-transparent blur-[70px] pointer-events-none"
          />
          <motion.div
            animate={{ scale: [1.05, 0.96, 1.05], opacity: [0.35, 0.6, 0.35] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-48 left-1/2 -translate-x-1/2 w-[500px] h-[320px] rounded-full bg-gradient-to-t from-violet-600/40 via-indigo-700/20 to-transparent blur-[75px] pointer-events-none"
          />

          {/* Center Composition */}
          <div className="relative flex flex-col items-center text-center max-w-4xl w-full">
            {/* Subtle Rotating Concentric Ring + Curved Wave Frame */}
            <div className="relative flex items-center justify-center py-10 sm:py-14 px-4 sm:px-10 w-full">
              {/* Thin Outer Circle */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full border border-violet-300/20 pointer-events-none"
              />

              {/* Curved Hourglass / Wave Outline SVG */}
              <svg
                viewBox="0 0 600 180"
                fill="none"
                className="absolute inset-0 m-auto w-[92%] max-w-[540px] h-auto pointer-events-none drop-shadow-[0_0_16px_rgba(192,132,252,0.55)]"
              >
                <defs>
                  <linearGradient id="waveStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.4" />
                    <stop offset="50%" stopColor="#f5f3ff" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.4" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M 70 28 C 160 28, 220 56, 300 56 C 380 56, 440 28, 530 28 C 562 28, 574 58, 574 90 C 574 122, 562 152, 530 152 C 440 152, 380 124, 300 124 C 220 124, 160 152, 70 152 C 38 152, 26 122, 26 90 C 26 58, 38 28, 70 28 Z"
                  stroke="url(#waveStroke)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>

              {/* Bold Letter-by-Letter Title */}
              <h1
                aria-label={brandText}
                className="relative z-10 font-display text-2xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_6px_24px_rgba(168,85,247,0.55)] flex flex-wrap justify-center"
              >
                {letters.map((char, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, y: 22, scale: 0.85, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                    transition={{
                      delay: 0.12 + idx * 0.035,
                      duration: 0.48,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="inline-block"
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </motion.span>
                ))}
              </h1>
            </div>

            {/* Reference-Style 4-Column Counters + Violet Pills */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.55 }}
              className="mt-2 grid grid-cols-4 gap-3 sm:gap-6"
            >
              {[
                { val: '200', label: 'MEGAPIXEL' },
                { val: 'S25', label: 'ULTRA' },
                { val: '4K', label: 'OPTICS' },
                { val: `${String(progress).padStart(2, '0')}%`, label: 'LOADING' },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center">
                  <span className="font-display font-extrabold text-xl sm:text-3xl text-white tracking-tight">
                    {item.val}
                  </span>
                  <span className="mt-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-[9px] sm:text-[10px] font-bold tracking-wider text-white shadow-md">
                    {item.label}
                  </span>
                </div>
              ))}
            </motion.div>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.78 }}
              transition={{ delay: 0.65, duration: 0.6 }}
              className="mt-5 text-[11px] sm:text-xs uppercase tracking-[0.26em] text-violet-200 font-medium"
            >
              {tagline || 'Shoot on Samsung S25 Ultra'}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
