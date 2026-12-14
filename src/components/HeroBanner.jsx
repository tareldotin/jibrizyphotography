import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, CalendarCheck, Smartphone, Images, Layers } from 'lucide-react';

export default function HeroBanner({ banner, photos = [], stats, onExplore }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 100]);
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = useMemo(() => {
    const list = [];
    if (Array.isArray(banner?.slides)) {
      for (const s of banner.slides) {
        if (s?.imageUrl) list.push(s);
      }
    }
    if (banner?.imageUrl && !list.some((s) => s.imageUrl === banner.imageUrl)) {
      list.unshift({
        imageUrl: banner.imageUrl,
        title: banner.title,
        subtitle: banner.subtitle,
      });
    }
    const pool = [...photos.filter((p) => p.trending || p.featured), ...photos];
    for (const p of pool) {
      if (list.length >= 4) break;
      if (p?.imageUrl && !list.some((s) => s.imageUrl === p.imageUrl)) {
        list.push({
          imageUrl: p.imageUrl,
          title: p.title,
          subtitle: p.device || 'Shoot on Samsung S25 Ultra',
        });
      }
    }
    while (list.length < 4) {
      list.push({
        imageUrl: '',
        title: banner?.title || 'Jibrizy Photography',
        subtitle: banner?.subtitle || 'Shoot on Samsung S25 Ultra',
      });
    }
    return list.slice(0, 4);
  }, [banner, photos]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const current = slides[activeSlide] || slides[0];

  return (
    <section
      id="top"
      className="relative min-h-[88vh] sm:min-h-[94vh] flex items-end sm:items-center justify-center overflow-hidden pt-24 pb-12 sm:py-28 px-4 sm:px-6"
    >
      {/* 4 Live Auto-Rotating Parallax Background Banners (Every 4 Seconds) */}
      <motion.div style={{ y }} className="absolute inset-0 z-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={`${activeSlide}-${current?.imageUrl}`}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1.01 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {current?.imageUrl ? (
              <img
                src={current.imageUrl}
                alt={current.title || 'Jibrizy Photography Banner'}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-br ${
                  activeSlide === 0
                    ? 'from-white via-sky-100 to-slate-100'
                    : activeSlide === 1
                    ? 'from-white via-indigo-100 to-slate-100'
                    : activeSlide === 2
                    ? 'from-white via-emerald-100 to-slate-100'
                    : 'from-white via-violet-100 to-slate-100'
                }`}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-[#f6f8fc] via-[#f6f8fc]/35 to-white/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f6f8fc]/60 via-transparent to-transparent" />
      </motion.div>

      {/* Main iOS Glass Hero Container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="ios-glass rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 lg:p-12 max-w-3xl"
        >
          {/* Badge + Live Slide Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="inline-flex items-center gap-2 ios-glass-pill px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-900">
              <Smartphone className="w-3.5 h-3.5 text-sky-600" />
              <span>{banner?.badge || 'Pro Visuals • Samsung S25 Ultra'}</span>
            </div>

            <div className="inline-flex items-center gap-1.5 ios-glass-pill px-2.5 py-1.5 rounded-full">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Banner ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    activeSlide === idx
                      ? 'w-6 bg-slate-950'
                      : 'w-1.5 bg-slate-900/25 hover:bg-slate-900/50'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Title */}
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.04] text-slate-950">
            {banner?.title || 'Jibrizy Photography'}
          </h1>

          {/* Tagline */}
          <p className="mt-3 text-lg sm:text-2xl font-display font-medium text-sky-700 tracking-tight">
            {banner?.subtitle || 'Shoot on Samsung S25 Ultra'}
          </p>

          {/* Description */}
          <p className="mt-3 text-sm sm:text-base text-slate-700 max-w-xl leading-relaxed">
            {banner?.description ||
              'Capturing raw emotion, golden light, and ultra-sharp details through mobile & pro-grade optics.'}
          </p>

          {/* CTA Buttons */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExplore}
              className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-slate-950 text-white font-semibold text-sm hover:bg-slate-800 transition-all shadow-lg cursor-pointer"
            >
              Explore Gallery
              <ArrowDownRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform" />
            </button>

            <a
              href="#enquiry"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full ios-glass-pill text-slate-950 font-semibold text-sm hover:bg-white/85 transition-all"
            >
              <CalendarCheck className="w-4 h-4 text-sky-600" />
              Enquire for Photoshoot
            </a>
          </div>

          {/* Mini Glass Stats */}
          <div className="mt-8 pt-6 border-t border-slate-900/10 grid grid-cols-3 gap-3 sm:gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/70 border border-slate-900/10 flex items-center justify-center shrink-0">
                <Images className="w-4 h-4 text-sky-600" />
              </div>
              <div>
                <div className="font-display font-bold text-base sm:text-xl text-slate-950">
                  {stats.totalPhotos}
                </div>
                <div className="text-[11px] text-slate-600">Captures</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/70 border border-slate-900/10 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4 text-violet-600" />
              </div>
              <div>
                <div className="font-display font-bold text-base sm:text-xl text-slate-950">
                  {stats.totalCollections}
                </div>
                <div className="text-[11px] text-slate-600">Collections</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/70 border border-slate-900/10 flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <div className="font-display font-bold text-base sm:text-xl text-slate-950">200MP</div>
                <div className="text-[11px] text-slate-600">Ultra Clarity</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
