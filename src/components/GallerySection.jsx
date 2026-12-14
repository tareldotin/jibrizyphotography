import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Grid, LayoutGrid, Image as ImageIcon } from 'lucide-react';
import PhotoCard from './PhotoCard';

export default function GallerySection({
  photos,
  collections,
  collectionsMap,
  activeCollection,
  onSelectCollection,
  onSelectPhoto,
  onNotify,
}) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // all | trending | featured | new
  const [compactGrid, setCompactGrid] = useState(false);

  const filtered = useMemo(() => {
    return photos.filter((p) => {
      if (activeCollection !== 'all' && p.collectionId !== activeCollection) return false;
      if (filterMode === 'trending' && !p.trending) return false;
      if (filterMode === 'featured' && !p.featured) return false;
      if (filterMode === 'new' && !p.newArrival) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const colName = collectionsMap[p.collectionId]?.name?.toLowerCase() || '';
        return (
          p.title?.toLowerCase().includes(q) ||
          p.caption?.toLowerCase().includes(q) ||
          colName.includes(q)
        );
      }
      return true;
    });
  }, [photos, activeCollection, filterMode, search, collectionsMap]);

  return (
    <section id="gallery" className="py-10 sm:py-14 px-4 sm:px-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <div className="inline-flex items-center gap-2 ios-glass-pill px-3.5 py-1 rounded-full text-xs font-medium text-emerald-700 mb-3">
          <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
          <span>Full Gallery Model</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              The Complete Archive
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Tap any frame to view in full resolution, share, or download.
            </p>
          </div>

          {/* Search & Layout Toggle */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search captures..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full ios-glass-pill text-sm text-slate-950 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <button
              type="button"
              onClick={() => setCompactGrid((v) => !v)}
              title="Toggle Grid Density"
              className="w-10 h-10 rounded-full ios-glass-pill flex items-center justify-center text-slate-800 hover:text-slate-950 shrink-0 cursor-pointer"
            >
              {compactGrid ? <LayoutGrid className="w-4 h-4" /> : <Grid className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Collection & Mode Filter Pills */}
      <div className="flex flex-col gap-3 mb-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => onSelectCollection('all')}
            className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer ${
              activeCollection === 'all'
                ? 'bg-slate-950 text-white shadow-md'
                : 'ios-glass-pill text-slate-800 hover:text-slate-950'
            }`}
          >
            All Collections ({photos.length})
          </button>
          {collections.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => onSelectCollection(col.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                activeCollection === col.id
                  ? 'bg-slate-950 text-white shadow-md'
                  : 'ios-glass-pill text-slate-800 hover:text-slate-950'
              }`}
            >
              {col.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'All Shots' },
            { id: 'trending', label: 'Trending' },
            { id: 'featured', label: 'Featured' },
            { id: 'new', label: 'New Arrivals' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setFilterMode(m.id)}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium shrink-0 transition-all cursor-pointer ${
                filterMode === m.id
                  ? 'bg-sky-500/15 border border-sky-600/40 text-sky-900 font-semibold'
                  : 'bg-white/50 border border-slate-900/10 text-slate-700 hover:text-slate-950'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Photo Grid */}
      {filtered.length === 0 ? (
        <div className="ios-glass rounded-3xl p-12 text-center text-slate-600">
          No photos match this filter yet.
        </div>
      ) : (
        <motion.div
          layout
          className={`grid gap-4 sm:gap-5 ${
            compactGrid
              ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((photo, idx) => (
              <PhotoCard
                key={photo.id}
                photo={photo}
                index={idx}
                collectionName={collectionsMap[photo.collectionId]?.name}
                onSelect={onSelectPhoto}
                onNotify={onNotify}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
