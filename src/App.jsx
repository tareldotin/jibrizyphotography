import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Flame, Sparkles, Layers, Image as ImageIcon } from 'lucide-react';
import LoadingScreen from './components/LoadingScreen';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import TrendingSection from './components/TrendingSection';
import NewArrivalsSection from './components/NewArrivalsSection';
import CollectionsSection from './components/CollectionsSection';
import GallerySection from './components/GallerySection';
import EnquirySection from './components/EnquirySection';
import ContactFooter from './components/ContactFooter';
import LightboxModal from './components/LightboxModal';
import WhatsAppPopup from './components/WhatsAppPopup';

export default function App() {
  const [loadingDone, setLoadingDone] = useState(false);
  const [data, setData] = useState({
    settings: {
      siteName: 'Jibrizy Photography',
      tagline: 'Shoot on Samsung S25 Ultra',
      email: 'jibinyesudasan1@gmail.com',
      phone: '+91 8848595795',
      whatsapp: '918848595792',
    },
    banner: {
      imageUrl: '',
      title: 'Jibrizy Photography',
      subtitle: 'Shoot on Samsung S25 Ultra',
      description:
        'Capturing raw emotion, golden light, and ultra-sharp details through mobile & pro-grade optics.',
      badge: 'Pro Visuals • Samsung S25 Ultra',
    },
    collections: [],
    photos: [],
  });

  const [activeSection, setActiveSection] = useState('trending');
  const [activeCollection, setActiveCollection] = useState('all');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const fetchGallery = useCallback(async () => {
    try {
      const res = await fetch('/api/gallery');
      if (res.ok) {
        const json = await res.json();
        setData(json);
        return json;
      }
    } catch {
      // fallback to static /data/db.json on Vercel
    }
    try {
      const staticRes = await fetch('/data/db.json');
      if (staticRes.ok) {
        const json = await staticRes.json();
        setData(json);
        return json;
      }
    } catch {
      // ignore offline error
    }
    return null;
  }, []);

  useEffect(() => {
    fetchGallery().then((json) => {
      if (!json) return;
      const params = new URLSearchParams(window.location.search);
      const sharedId = params.get('photo');
      if (sharedId) {
        const found = json.photos?.find((p) => p.id === sharedId);
        if (found) setSelectedPhoto(found);
      }
      const hash = window.location.hash.replace('#', '');
      if (['trending', 'new-arrivals', 'collections', 'gallery'].includes(hash)) {
        setActiveSection(hash);
      }
    });
  }, [fetchGallery]);

  const collectionsMap = useMemo(() => {
    const map = {};
    for (const c of data.collections) map[c.id] = c;
    return map;
  }, [data.collections]);

  const navigateLightbox = useCallback(
    (dir) => {
      if (!selectedPhoto || !data.photos.length) return;
      const idx = data.photos.findIndex((p) => p.id === selectedPhoto.id);
      if (idx === -1) return;
      const nextIdx = (idx + dir + data.photos.length) % data.photos.length;
      setSelectedPhoto(data.photos[nextIdx]);
    },
    [selectedPhoto, data.photos]
  );

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  return (
    <div className="min-h-screen relative text-white selection:bg-amber-400/30">
      {/* Top Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-amber-400 via-white to-amber-300 origin-left z-[95] pointer-events-none"
      />
      <div className="ambient-mesh" />
      {/* Animated Sculptural Light Ribbons */}
      <motion.div
        animate={{ rotate: [0, 8, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed -top-40 -right-40 w-[680px] h-[680px] rounded-full border border-white/8 bg-gradient-to-br from-white/6 via-amber-500/8 to-transparent blur-[90px] pointer-events-none -z-10"
      />

      {!loadingDone && (
        <LoadingScreen
          siteName={data.settings?.siteName}
          tagline={data.settings?.tagline}
          onComplete={() => setLoadingDone(true)}
        />
      )}

      <Navbar
        siteName={data.settings?.siteName}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />

      <main>
        <HeroBanner
          banner={data.banner}
          photos={data.photos}
          stats={{
            totalPhotos: data.photos.length,
            totalCollections: data.collections.length,
          }}
          onExplore={() => {
            setActiveSection('gallery');
            document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Separate In-Page Section Switcher */}
        <section id="showcase" className="pt-10 sm:pt-14 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="ios-glass rounded-full p-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-2xl mx-auto">
            {[
              { id: 'trending', label: 'Trending', icon: Flame },
              { id: 'new-arrivals', label: 'New Arrivals', icon: Sparkles },
              { id: 'collections', label: 'Collections', icon: Layers },
              { id: 'gallery', label: 'Gallery', icon: ImageIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSection(tab.id)}
                  className={`flex-1 min-w-max inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-black shadow-lg'
                      : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Section View (One at a time, same page) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeSection === 'trending' && (
              <TrendingSection
                photos={data.photos}
                collectionsMap={collectionsMap}
                onSelectPhoto={setSelectedPhoto}
                onNotify={notify}
              />
            )}

            {activeSection === 'new-arrivals' && (
              <NewArrivalsSection
                photos={data.photos}
                collectionsMap={collectionsMap}
                onSelectPhoto={setSelectedPhoto}
                onNotify={notify}
              />
            )}

            {activeSection === 'collections' && (
              <CollectionsSection
                collections={data.collections}
                photos={data.photos}
                activeCollection={activeCollection}
                onSelectCollection={(colId) => {
                  setActiveCollection(colId);
                  setActiveSection('gallery');
                }}
              />
            )}

            {activeSection === 'gallery' && (
              <GallerySection
                photos={data.photos}
                collections={data.collections}
                collectionsMap={collectionsMap}
                activeCollection={activeCollection}
                onSelectCollection={setActiveCollection}
                onSelectPhoto={setSelectedPhoto}
                onNotify={notify}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {activeSection !== 'new-arrivals' && (
          <NewArrivalsSection
            photos={data.photos}
            collectionsMap={collectionsMap}
            onSelectPhoto={setSelectedPhoto}
            onNotify={notify}
          />
        )}

        <EnquirySection whatsappNumber={data.settings?.whatsapp} />
      </main>

      <ContactFooter settings={data.settings} />

      <WhatsAppPopup
        whatsappNumber={data.settings?.whatsapp}
        siteName={data.settings?.siteName}
      />

      <LightboxModal
        photo={selectedPhoto}
        photos={data.photos}
        collectionName={selectedPhoto ? collectionsMap[selectedPhoto.collectionId]?.name : ''}
        onClose={() => setSelectedPhoto(null)}
        onNavigate={navigateLightbox}
        onNotify={notify}
      />

      {/* iOS Glass Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            className="fixed bottom-20 sm:bottom-8 left-1/2 -translate-x-1/2 z-[110] ios-glass-strong px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium text-white shadow-2xl whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
