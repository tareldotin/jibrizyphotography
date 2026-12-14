import { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, Send, Sparkles, CheckCircle2 } from 'lucide-react';

const SHOOT_TYPES = [
  'Portrait / Editorial',
  'Wedding / Engagement',
  'Outdoor & Travel',
  'Product / Commercial',
  'Nightography / Street',
  'Event Coverage',
];

export default function EnquirySection({ whatsappNumber = '918848595792' }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    shootType: SHOOT_TYPES[0],
    date: '',
    location: '',
    message: '',
  });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanWa = String(whatsappNumber).replace(/[^0-9]/g, '') || '918848595792';

    const text = [
      `📸 *New Photoshoot Enquiry — Jibrizy Photography*`,
      ``,
      `*Name:* ${form.name}`,
      `*Phone:* ${form.phone}`,
      form.email ? `*Email:* ${form.email}` : null,
      `*Shoot Type:* ${form.shootType}`,
      form.date ? `*Preferred Date:* ${form.date}` : null,
      form.location ? `*Location:* ${form.location}` : null,
      form.message ? `*Details:* ${form.message}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const url = `https://wa.me/${cleanWa}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setSent(true);
    setTimeout(() => setSent(false), 5000);
  };

  return (
    <section id="enquiry" className="py-16 sm:py-24 px-4 sm:px-6 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65 }}
        className="ios-glass rounded-[36px] p-6 sm:p-10 lg:p-12 relative overflow-hidden"
      >
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-emerald-500/15 blur-[90px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-sky-500/15 blur-[90px] pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 ios-glass-pill px-3.5 py-1 rounded-full text-xs font-medium text-emerald-700 mb-3">
            <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Direct WhatsApp Booking</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            Enquire for a Photoshoot
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-xl">
            Fill in your shoot details below — submitting sends your enquiry directly to Jibrizy Photography on WhatsApp (+91 8848595792).
          </p>

          <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-800 mb-1.5">Your Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Arjun Menon"
                className="w-full px-4 py-3 rounded-2xl bg-white/65 border border-slate-900/12 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-800 mb-1.5">Phone / WhatsApp *</label>
              <input
                required
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 XXXXX XXXXX"
                className="w-full px-4 py-3 rounded-2xl bg-white/65 border border-slate-900/12 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-800 mb-1.5">Email (Optional)</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-2xl bg-white/65 border border-slate-900/12 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-800 mb-1.5">Photoshoot Type</label>
              <select
                value={form.shootType}
                onChange={(e) => setForm({ ...form, shootType: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl bg-white/75 border border-slate-900/12 text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              >
                {SHOOT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-800 mb-1.5">Preferred Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl bg-white/65 border border-slate-900/12 text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-800 mb-1.5">Location / City</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Kochi, Kerala"
                className="w-full px-4 py-3 rounded-2xl bg-white/65 border border-slate-900/12 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-800 mb-1.5">
                Vision / Special Notes
              </label>
              <textarea
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us about your concept, outfit, timing, or mood..."
                className="w-full px-4 py-3 rounded-2xl bg-white/65 border border-slate-900/12 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 resize-none"
              />
            </div>

            <div className="sm:col-span-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-slate-950 text-white font-semibold text-sm hover:bg-slate-800 transition-all shadow-lg cursor-pointer"
              >
                <Send className="w-4 h-4 text-emerald-400" />
                Send Enquiry on WhatsApp
              </button>

              {sent ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Opening WhatsApp (+91 8848595792)...
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                  Instant response on WhatsApp
                </span>
              )}
            </div>
          </form>
        </div>
      </motion.div>
    </section>
  );
}
