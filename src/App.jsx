import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
import AdminPanel from './components/AdminPanel';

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

  const [activeCollection, setActiveCollection] = useState('all');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);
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
      // ignore initial offline error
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
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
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

  return (
    <div className="min-h-screen relative text-white selection:bg-sky-400/30">
      <div className="ambient-mesh" />

      {!loadingDone && (
        <LoadingScreen
          siteName={data.settings?.siteName}
          tagline={data.settings?.tagline}
          onComplete={() => setLoadingDone(true)}
        />
      )}

      <Navbar
        siteName={data.settings?.siteName}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main>
        <HeroBanner
          banner={data.banner}
          stats={{
            totalPhotos: data.photos.length,
            totalCollections: data.collections.length,
          }}
        />

        <TrendingSection
          photos={data.photos}
          collectionsMap={collectionsMap}
          onSelectPhoto={setSelectedPhoto}
          onNotify={notify}
        />

        <NewArrivalsSection
          photos={data.photos}
          collectionsMap={collectionsMap}
          onSelectPhoto={setSelectedPhoto}
          onNotify={notify}
        />

        <CollectionsSection
          collections={data.collections}
          photos={data.photos}
          activeCollection={activeCollection}
          onSelectCollection={setActiveCollection}
        />

        <GallerySection
          photos={data.photos}
          collections={data.collections}
          collectionsMap={collectionsMap}
          activeCollection={activeCollection}
          onSelectCollection={setActiveCollection}
          onSelectPhoto={setSelectedPhoto}
          onNotify={notify}
        />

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

      <AdminPanel
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        data={data}
        onRefresh={fetchGallery}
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
