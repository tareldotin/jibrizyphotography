import { motion } from 'framer-motion';
import { Download, Share2, Flame, Sparkles, Maximize2, Star } from 'lucide-react';
import { sharePhoto, downloadPhoto } from '../utils/shareAndDownload';

export default function PhotoCard({ photo, index = 0, onSelect, onNotify, collectionName }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -6, scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onSelect(photo)}
      className="group relative ios-glass-card rounded-[26px] overflow-hidden cursor-pointer select-none"
    >
      {/* Image */}
      <div className="relative aspect-[4/5] sm:aspect-[4/4.4] overflow-hidden bg-white/5">
        <img
          src={photo.thumbUrl || photo.imageUrl}
          alt={photo.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />

        {/* Gradient vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap items-center gap-1.5">
            {photo.trending && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-amber-500/25 border border-amber-400/40 text-amber-200 backdrop-blur-md">
                <Flame className="w-3 h-3 text-amber-300" />
                Trending
              </span>
            )}
            {photo.newArrival && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-sky-500/25 border border-sky-400/40 text-sky-200 backdrop-blur-md">
                <Sparkles className="w-3 h-3 text-sky-300" />
                New
              </span>
            )}
            {photo.featured && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-violet-500/25 border border-violet-400/40 text-violet-200 backdrop-blur-md">
                <Star className="w-3 h-3 text-violet-300" />
                Featured
              </span>
            )}
          </div>

          <div className="w-8 h-8 rounded-full ios-glass-pill flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Maximize2 className="w-3.5 h-3.5 text-white" />
          </div>
        </div>

        {/* Bottom Info & Quick Actions */}
        <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            {collectionName && (
              <span className="text-[10px] uppercase tracking-wider text-sky-300/90 font-semibold block mb-0.5">
                {collectionName}
              </span>
            )}
            <h3 className="font-display font-semibold text-sm sm:text-base text-white truncate">
              {photo.title}
            </h3>
            <p className="text-[11px] text-white/60 truncate mt-0.5">
              {photo.device || 'Samsung S25 Ultra'}
            </p>
          </div>

          <div
            className="flex items-center gap-1.5 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => sharePhoto(photo, onNotify)}
              title="Share Photo"
              className="w-9 h-9 rounded-full ios-glass-pill flex items-center justify-center text-white hover:bg-white/25 hover:scale-105 transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => downloadPhoto(photo, onNotify)}
              title="Download Photo"
              className="w-9 h-9 rounded-full bg-white text-slate-950 flex items-center justify-center hover:bg-sky-200 hover:scale-105 transition-all shadow-lg cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
