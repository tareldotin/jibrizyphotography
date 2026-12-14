import { motion } from 'framer-motion';
import { Flame, Star } from 'lucide-react';
import PhotoCard from './PhotoCard';

export default function TrendingSection({ photos, collectionsMap, onSelectPhoto, onNotify }) {
  const trending = photos.filter((p) => p.trending || p.featured);
  const displayList = trending.length ? trending : photos;

  return (
    <section id="trending" className="py-10 sm:py-14 px-4 sm:px-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10"
      >
        <div>
          <div className="inline-flex items-center gap-2 ios-glass-pill px-3.5 py-1 rounded-full text-xs font-medium text-amber-700 mb-3">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Trending & Featured Captures</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            Most Loved Frames
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-slate-700 ios-glass-pill px-3.5 py-2 rounded-full self-start sm:self-auto">
          <Star className="w-3.5 h-3.5 text-violet-600" />
          <span>Curated Spotlight ({displayList.length})</span>
        </div>
      </motion.div>

      {displayList.length === 0 ? (
        <div className="ios-glass rounded-3xl p-12 text-center text-slate-600">
          No trending captures yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {displayList.slice(0, 9).map((photo, idx) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              index={idx}
              collectionName={collectionsMap[photo.collectionId]?.name}
              onSelect={onSelectPhoto}
              onNotify={onNotify}
            />
          ))}
        </div>
      )}
    </section>
  );
}
