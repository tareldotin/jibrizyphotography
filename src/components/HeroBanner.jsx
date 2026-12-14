import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, CalendarCheck, Smartphone, Images, Layers } from 'lucide-react';

export default function HeroBanner({ banner, stats }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 120]);
  const scale = useTransform(scrollY, [0, 600], [1, 1.08]);

  return (
    <section
      id="top"
      className="relative min-h-[92vh] sm:min-h-screen flex items-end sm:items-center justify-center overflow-hidden pt-24 pb-12 sm:py-28 px-4 sm:px-6"
    >
      {/* Parallax Background Banner */}
      <motion.div style={{ y, scale }} className="absolute inset-0 z-0">
        {banner?.imageUrl ? (
          <img
            src={banner.imageUrl}
            alt={banner.title || 'Jibrizy Photography Banner'}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-900 via-sky-950 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070c] via-[#05070c]/55 to-[#05070c]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#05070c]/75 via-transparent to-[#05070c]/40" />
      </motion.div>

      {/* Main iOS Glass Hero Container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="ios-glass rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 lg:p-12 max-w-3xl"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="inline-flex items-center gap-2 ios-glass-pill px-3.5 py-1.5 rounded-full text-xs font-medium text-sky-200 mb-5"
          >
            <Smartphone className="w-3.5 h-3.5 text-sky-400" />
            <span>{banner?.badge || 'Pro Visuals • Samsung S25 Ultra'}</span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.65 }}
            className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.04] bg-gradient-to-br from-white via-white to-white/65 bg-clip-text text-transparent"
          >
            {banner?.title || 'Jibrizy Photography'}
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.6 }}
            className="mt-3 text-lg sm:text-2xl font-display font-medium text-sky-300 tracking-tight"
          >
            {banner?.subtitle || 'Shoot on Samsung S25 Ultra'}
          </motion.p>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-3 text-sm sm:text-base text-white/75 max-w-xl leading-relaxed"
          >
            {banner?.description ||
              'Capturing raw emotion, golden light, and ultra-sharp details through mobile & pro-grade optics.'}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.48, duration: 0.6 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <a
              href="#gallery"
              className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-slate-950 font-semibold text-sm hover:bg-sky-100 transition-all shadow-[0_10px_30px_rgba(255,255,255,0.2)]"
            >
              Explore Gallery
              <ArrowDownRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform" />
            </a>

            <a
              href="#enquiry"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full ios-glass-pill text-white font-semibold text-sm hover:bg-white/18 transition-all"
            >
              <CalendarCheck className="w-4 h-4 text-sky-300" />
              Enquire for Photoshoot
            </a>
          </motion.div>

          {/* Mini Glass Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-8 pt-6 border-t border-white/10 grid grid-cols-3 gap-3 sm:gap-6"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/8 border border-white/10 flex items-center justify-center shrink-0">
                <Images className="w-4 h-4 text-sky-300" />
              </div>
              <div>
                <div className="font-display font-bold text-base sm:text-xl">{stats.totalPhotos}</div>
                <div className="text-[11px] text-white/55">Captures</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/8 border border-white/10 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4 text-violet-300" />
              </div>
              <div>
                <div className="font-display font-bold text-base sm:text-xl">{stats.totalCollections}</div>
                <div className="text-[11px] text-white/55">Collections</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/8 border border-white/10 flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4 text-emerald-300" />
              </div>
              <div>
                <div className="font-display font-bold text-base sm:text-xl">200MP</div>
                <div className="text-[11px] text-white/55">Ultra Clarity</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
