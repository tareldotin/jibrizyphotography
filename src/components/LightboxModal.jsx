import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Share2, ChevronLeft, ChevronRight, Smartphone, Layers } from 'lucide-react';
import { sharePhoto, downloadPhoto } from '../utils/shareAndDownload';

export default function LightboxModal({ photo, photos, collectionName, onClose, onNavigate, onNotify }) {
  useEffect(() => {
    if (!photo) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate(1);
      if (e.key === 'ArrowLeft') onNavigate(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [photo, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-white/60 backdrop-blur-2xl flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl ios-glass-strong rounded-[32px] overflow-hidden flex flex-col max-h-[92vh]"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-900/10">
              <div className="flex items-center gap-2.5 min-w-0">
                {collectionName && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-900/8 text-sky-700 shrink-0">
                    <Layers className="w-3 h-3" />
                    {collectionName}
                  </span>
                )}
                <h3 className="font-display font-semibold text-sm sm:text-base text-slate-950 truncate">
                  {photo.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => sharePhoto(photo, onNotify)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full ios-glass-pill text-xs font-medium text-slate-950 hover:bg-white transition-all cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </button>
                <button
                  onClick={() => downloadPhoto(photo, onNotify)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full ios-glass-pill flex items-center justify-center text-slate-700 hover:text-slate-950 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Image Stage */}
            <div className="relative flex-1 min-h-0 flex items-center justify-center bg-black/40 p-2 sm:p-4 overflow-hidden">
              <img
                src={photo.imageUrl}
                alt={photo.title}
                className="max-h-[65vh] sm:max-h-[70vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl"
              />

              {photos.length > 1 && (
                <>
                  <button
                    onClick={() => onNavigate(-1)}
                    aria-label="Previous"
                    className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full ios-glass-pill flex items-center justify-center text-slate-950 hover:bg-white transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => onNavigate(1)}
                    aria-label="Next"
                    className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full ios-glass-pill flex items-center justify-center text-slate-950 hover:bg-white transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Footer Info */}
            <div className="px-4 sm:px-6 py-3.5 border-t border-slate-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
              <p className="truncate">{photo.caption || 'Captured in Ultra High Resolution.'}</p>
              <div className="flex items-center gap-3 shrink-0">
                <span className="inline-flex items-center gap-1.5 text-sky-700 font-medium">
                  <Smartphone className="w-3.5 h-3.5" />
                  {photo.device || 'Samsung S25 Ultra'}
                </span>
                {photo.width && photo.height && (
                  <span className="text-slate-500">
                    {photo.width} × {photo.height}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
