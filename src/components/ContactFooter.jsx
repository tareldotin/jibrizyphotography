import { Mail, Phone, MessageCircle } from 'lucide-react';

export default function ContactFooter({ settings }) {
  const email = settings?.email || 'jibinyesudasan1@gmail.com';
  const phone = settings?.phone || '+91 8848595795';
  const wa = settings?.whatsapp || '918848595792';

  return (
    <footer id="contact" className="pt-12 pb-24 sm:pb-16 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="ios-glass rounded-[32px] p-6 sm:p-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl bg-black border border-white/20 flex items-center justify-center shadow-sm">
                <span className="font-display font-black italic text-sm tracking-tighter text-white leading-none">
                  JP
                </span>
              </div>
              <span className="font-display font-bold text-lg text-white">
                {settings?.siteName || 'Jibrizy Photography'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-amber-300 font-medium">
              {settings?.tagline || 'Shoot on Samsung S25 Ultra'}
            </p>
            <p className="mt-2 text-xs text-white/55">
              High-end mobile & professional photography portfolio.
            </p>
          </div>

          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href={`mailto:${email}`}
              className="ios-glass-card rounded-2xl p-4 hover:border-amber-400/40 transition-all flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-white/8 border border-white/15 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-amber-300" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-white/50">Email</div>
                <div className="text-xs font-medium text-white truncate">{email}</div>
              </div>
            </a>

            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              className="ios-glass-card rounded-2xl p-4 hover:border-white/35 transition-all flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-white/8 border border-white/15 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-white/50">Call</div>
                <div className="text-xs font-medium text-white truncate">{phone}</div>
              </div>
            </a>

            <a
              href={`https://wa.me/${String(wa).replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ios-glass-card rounded-2xl p-4 hover:border-emerald-400/40 transition-all flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-white/50">WhatsApp</div>
                <div className="text-xs font-medium text-white truncate">+91 8848595792</div>
              </div>
            </a>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-2 text-[11px] text-white/45">
          <span>© {new Date().getFullYear()} Jibrizy Photography. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
