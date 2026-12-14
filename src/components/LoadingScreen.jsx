import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera } from 'lucide-react';

export default function LoadingScreen({ siteName, tagline, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const duration = 1650;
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
          setTimeout(() => onComplete?.(), 500);
        }, 180);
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
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(12px)' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05070c] overflow-hidden px-6"
        >
          {/* Ambient glass orbs */}
          <motion.div
            animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.6, 0.35] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-[340px] h-[340px] rounded-full bg-sky-500/20 blur-[110px]"
          />
          <motion.div
            animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.25, 0.5, 0.25] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-[300px] h-[300px] rounded-full bg-violet-500/20 blur-[110px] translate-x-20 translate-y-12"
          />

          {/* Camera Aperture Glass Ring */}
          <motion.div
            initial={{ scale: 0.75, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            <div className="relative w-28 h-28 flex items-center justify-center mb-7">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-dashed border-sky-400/45"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-2 rounded-full border border-white/20"
              />
              <div className="ios-glass w-20 h-20 rounded-full flex items-center justify-center shadow-2xl">
                <Camera className="w-8 h-8 text-white drop-shadow-[0_0_12px_rgba(56,189,248,0.65)]" />
              </div>
            </div>

            <motion.h1
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.55 }}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-sky-100 to-white/75 bg-clip-text text-transparent"
            >
              {siteName || 'Jibrizy Photography'}
            </motion.h1>

            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.28, duration: 0.55 }}
              className="mt-2.5 ios-glass-pill px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium tracking-wide text-sky-200/95"
            >
              {tagline || 'Shoot on Samsung S25 Ultra'}
            </motion.div>

            {/* Smooth iOS Glass Progress Bar */}
            <div className="mt-8 w-56 sm:w-64">
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden p-[1px] backdrop-blur-md">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-violet-400"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-white/45 font-medium">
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
