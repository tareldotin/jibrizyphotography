import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send } from 'lucide-react';

export default function WhatsAppPopup({ whatsappNumber = '918848595792', siteName }) {
  const [open, setOpen] = useState(false);
  const [quickMsg, setQuickMsg] = useState(
    'Hi Jibrizy Photography! I would like to enquire about a photoshoot.'
  );

  const cleanWa = String(whatsappNumber).replace(/[^0-9]/g, '') || '918848595792';

  const openWhatsApp = () => {
    const url = `https://wa.me/${cleanWa}?text=${encodeURIComponent(quickMsg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[60] flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.92 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-[300px] sm:w-[330px] ios-glass-strong rounded-[28px] p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-900/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-emerald-700" />
                </div>
                <div>
                  <div className="font-display font-semibold text-sm text-slate-950">
                    {siteName || 'Jibrizy Photography'}
                  </div>
                  <div className="text-[11px] text-emerald-700 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    WhatsApp +91 8848595792
                  </div>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-900/8 flex items-center justify-center text-slate-700 hover:text-slate-950 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3">
              <textarea
                rows={3}
                value={quickMsg}
                onChange={(e) => setQuickMsg(e.target.value)}
                className="w-full p-3 rounded-2xl bg-white/70 border border-slate-900/12 text-xs text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 resize-none"
              />
              <button
                onClick={openWhatsApp}
                className="mt-2.5 w-full py-2.5 rounded-full bg-slate-950 text-white font-semibold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-emerald-400" />
                Chat on WhatsApp Now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Trigger */}
      <motion.button
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        aria-label="WhatsApp Chat"
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-[0_12px_35px_rgba(16,185,129,0.45)] flex items-center justify-center cursor-pointer border border-white/30"
      >
        <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-25 pointer-events-none" />
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </motion.button>
    </div>
  );
}
