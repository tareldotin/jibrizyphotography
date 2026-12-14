import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera } from 'lucide-react';

export default function LoadingScreen({ siteName, tagline, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  const brandText = siteName || 'Jibrizy Photography';
  const letters = Array.from(brandText);

  useEffect(() => {
    const start = performance.now();
    const duration = 2100;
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
        }, 220);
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
          exit={{ opacity: 0, scale: 1.03, filter: 'blur(12px)' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white/75 backdrop-blur-2xl overflow-hidden px-6"
        >
          {/* Live Running Low-Opacity Gradient Orbs */}
          <motion.div
            animate={{
              x: ['-12%', '14%', '-8%', '-12%'],
              y: ['-8%', '12%', '-10%', '-8%'],
              scale: [1, 1.22, 0.95, 1],
            }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-[420px] h-[420px] rounded-full bg-gradient-to-tr from-sky-300/25 via-cyan-200/20 to-transparent blur-[95px] pointer-events-none"
          />
          <motion.div
            animate={{
              x: ['15%', '-14%', '10%', '15%'],
              y: ['10%', '-12%', '8%', '10%'],
              scale: [1.1, 0.92, 1.18, 1.1],
            }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-[380px] h-[380px] rounded-full bg-gradient-to-bl from-violet-300/25 via-emerald-200/20 to-transparent blur-[100px] pointer-events-none"
          />

          {/* Camera Aperture Glass Ring */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            <div className="relative w-28 h-28 flex items-center justify-center mb-7">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-dashed border-sky-600/45"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-2 rounded-full border border-slate-900/15"
              />
              <div className="w-20 h-20 rounded-2xl bg-black flex items-center justify-center shadow-2xl">
                <span className="font-display font-black italic text-3xl tracking-tighter text-white leading-none">
                  JP
                </span>
              </div>
            </div>

            {/* Letter-by-Letter Animated Title */}
            <h1
              aria-label={brandText}
              className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 flex flex-wrap justify-center"
            >
              {letters.map((char, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    delay: 0.1 + idx * 0.04,
                    duration: 0.45,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block"
                >
                  {char === ' ' ? '\u00A0' : char}
                </motion.span>
              ))}
            </h1>

            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.65, duration: 0.5 }}
              className="mt-3 ios-glass-pill px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium tracking-wide text-slate-800"
            >
              {tagline || 'Shoot on Samsung S25 Ultra'}
            </motion.div>

            {/* Smooth iOS Glass Progress Bar */}
            <div className="mt-8 w-56 sm:w-64">
              <div className="h-1.5 w-full rounded-full bg-slate-900/10 overflow-hidden p-[1px] backdrop-blur-md">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-slate-900 via-sky-600 to-slate-900"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-slate-600 font-medium">
                <span>Initializing Optics</span>
                <span>{progress}%</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
