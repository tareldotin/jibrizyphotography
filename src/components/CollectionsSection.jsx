import { motion } from 'framer-motion';
import { Layers, ArrowUpRight } from 'lucide-react';

export default function CollectionsSection({
  collections,
  photos,
  activeCollection,
  onSelectCollection,
}) {
  return (
    <section id="collections" className="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="mb-8 sm:mb-10"
      >
        <div className="inline-flex items-center gap-2 ios-glass-pill px-3.5 py-1 rounded-full text-xs font-medium text-violet-200 mb-3">
          <Layers className="w-3.5 h-3.5 text-violet-400" />
          <span>Collections Method</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
          Explore by Collection
        </h2>
        <p className="mt-2 text-sm text-white/60 max-w-xl">
          Tap any collection to filter the full gallery model below.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {collections.map((col, idx) => {
          const colPhotos = photos.filter((p) => p.collectionId === col.id);
          const cover = colPhotos[0]?.thumbUrl || colPhotos[0]?.imageUrl;
          const isSelected = activeCollection === col.id;

          return (
            <motion.button
              key={col.id}
              type="button"
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              onClick={() => {
                onSelectCollection(col.id);
                document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`group relative text-left rounded-[28px] overflow-hidden p-5 sm:p-6 transition-all cursor-pointer ${
                isSelected
                  ? 'ios-glass ring-2 ring-sky-400/70'
                  : 'ios-glass-card hover:border-white/30'
              }`}
            >
              {/* Subtle cover background */}
              {cover && (
                <div className="absolute inset-0 z-0 opacity-25 group-hover:opacity-40 transition-opacity duration-500">
                  <img
                    src={cover}
                    alt={col.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05070c] via-[#05070c]/80 to-[#05070c]/50" />
                </div>
              )}

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/10 text-sky-200 mb-3">
                    {colPhotos.length} {colPhotos.length === 1 ? 'Photo' : 'Photos'}
                  </span>
                  <h3 className="font-display text-xl font-bold text-white">{col.name}</h3>
                  {col.description && (
                    <p className="mt-1 text-xs sm:text-sm text-white/65 line-clamp-2">
                      {col.description}
                    </p>
                  )}
                </div>

                <div className="w-10 h-10 rounded-full ios-glass-pill flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-slate-950 transition-all">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
