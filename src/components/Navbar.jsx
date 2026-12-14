import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Menu, X, Sparkles } from 'lucide-react';

const SECTION_TABS = [
  { id: 'trending', label: 'Trending' },
  { id: 'new-arrivals', label: 'New Arrivals' },
  { id: 'collections', label: 'Collections' },
  { id: 'gallery', label: 'Gallery' },
];

const ANCHOR_LINKS = [
  { label: 'Enquiry', href: '#enquiry' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ siteName, activeSection, onSelectSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSectionClick = (sectionId) => {
    onSelectSection?.(sectionId);
    setMobileOpen(false);
    document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' });
  };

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
            scrolled ? 'ios-glass-strong shadow-xl' : 'ios-glass'
          } px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-3`}
        >
          {/* Brand */}
          <a href="#top" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center group-hover:scale-105 transition-transform shadow-sm">
              <span className="font-display font-black italic text-sm tracking-tighter text-white leading-none">
                JP
              </span>
            </div>
            <div className="leading-tight">
              <span className="font-display font-semibold text-sm sm:text-base tracking-tight text-slate-950 block">
                {siteName || 'Jibrizy Photography'}
              </span>
              <span className="text-[10px] text-slate-600 font-medium hidden sm:block">
                Samsung S25 Ultra
              </span>
            </div>
          </a>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {SECTION_TABS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSectionClick(item.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-slate-950 text-white font-semibold shadow-sm'
                      : 'text-slate-800 hover:text-slate-950 hover:bg-slate-900/8'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {ANCHOR_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-800 hover:text-slate-950 hover:bg-slate-900/8 transition-all"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <a
              href="#enquiry"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-slate-950 text-white hover:bg-slate-800 transition-all shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-300" />
              Book Shoot
            </a>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden w-9 h-9 rounded-full ios-glass-pill flex items-center justify-center text-slate-950 cursor-pointer"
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
              {SECTION_TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSectionClick(item.id)}
                  className={`px-4 py-3 rounded-2xl border text-sm font-medium text-center transition-all cursor-pointer ${
                    activeSection === item.id
                      ? 'bg-slate-950 text-white border-slate-950 font-semibold'
                      : 'bg-white/60 hover:bg-white/85 border-slate-900/10 text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {ANCHOR_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-2xl bg-white/60 hover:bg-white/85 border border-slate-900/10 text-sm font-medium text-slate-900 text-center transition-all"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <a
              href="#enquiry"
              onClick={() => setMobileOpen(false)}
              className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-950 text-white font-semibold text-sm"
            >
              <Sparkles className="w-4 h-4 text-sky-300" />
              Enquire for Photoshoot
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
