import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Lock, Menu, X, Sparkles } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Trending', href: '#trending' },
  { label: 'New Arrivals', href: '#new-arrivals' },
  { label: 'Collections', href: '#collections' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Enquiry', href: '#enquiry' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ siteName, onOpenAdmin }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-3 sm:top-4 left-0 right-0 z-50 px-3 sm:px-6 pointer-events-none"
      >
        <div
          className={`mx-auto max-w-6xl pointer-events-auto rounded-full transition-all duration-500 ${
            scrolled ? 'ios-glass-strong shadow-2xl' : 'ios-glass'
          } px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-3`}
        >
          {/* Brand */}
          <a href="#top" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400/30 to-violet-500/30 border border-white/20 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Camera className="w-4 h-4 text-sky-300" />
            </div>
            <div className="leading-tight">
              <span className="font-display font-semibold text-sm sm:text-base tracking-tight text-white block">
                {siteName || 'Jibrizy Photography'}
              </span>
              <span className="text-[10px] text-sky-300/80 font-medium hidden sm:block">
                Samsung S25 Ultra
              </span>
            </div>
          </a>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-white/75 hover:text-white hover:bg-white/10 transition-all"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <a
              href="#enquiry"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white text-slate-950 hover:bg-sky-100 transition-all shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              Book Shoot
            </a>

            <button
              onClick={onOpenAdmin}
              title="Admin Panel"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ios-glass-pill text-white/85 hover:text-white hover:bg-white/15 transition-all cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-sky-300" />
              <span className="hidden sm:inline">Admin</span>
            </button>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden w-9 h-9 rounded-full ios-glass-pill flex items-center justify-center text-white cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile & Tablet iOS Glass Menu Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-20 left-3 right-3 z-40 lg:hidden ios-glass-strong rounded-3xl p-4 shadow-2xl"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/12 border border-white/10 text-sm font-medium text-white/90 text-center transition-all"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <a
              href="#enquiry"
              onClick={() => setMobileOpen(false)}
              className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-white text-slate-950 font-semibold text-sm"
            >
              <Sparkles className="w-4 h-4 text-sky-600" />
              Enquire for Photoshoot
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
