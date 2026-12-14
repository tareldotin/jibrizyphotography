import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import PhotoCard from './PhotoCard';

export default function NewArrivalsSection({ photos, collectionsMap, onSelectPhoto, onNotify }) {
  const newArrivals = photos.filter((p) => p.newArrival);
  const displayList = newArrivals.length ? newArrivals : photos.slice(0, 4);
  if (!displayList.length) return null;

  return (
    <section id="new-arrivals" className="py-10 sm:py-14 px-4 sm:px-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10"
      >
        <div>
          <div className="inline-flex items-center gap-2 ios-glass-pill px-3.5 py-1 rounded-full text-xs font-medium text-sky-700 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            <span>Fresh From The Lens</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            New Arrivals
          </h2>
        </div>
        <p className="text-sm text-slate-600 max-w-md">
          Latest high-resolution captures uploaded directly from Samsung S25 Ultra.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {displayList.slice(0, 8).map((photo, idx) => (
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
    </section>
  );
}
