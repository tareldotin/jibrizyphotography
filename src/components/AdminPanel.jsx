import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Upload,
  Image as ImageIcon,
  Layers,
  Settings,
  Lock,
  Flame,
  Star,
  Sparkles,
  Trash2,
  Plus,
  Wifi,
  Copy,
  CheckCircle2,
  LogOut,
  Sliders,
} from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

export default function AdminPanel({
  open,
  onClose,
  data,
  onRefresh,
  onNotify,
}) {
  const [token, setToken] = useState(() => localStorage.getItem('jibrizy_admin_token') || '');
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState('upload'); // upload | manage | banner | settings

  // Upload state
  const fileInputRef = useRef(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadMeta, setUploadMeta] = useState({
    collectionId: data.collections[0]?.id || 'portraits',
    device: 'Samsung S25 Ultra',
    caption: '',
    customTitle: '',
    trending: false,
    featured: false,
    newArrival: true,
  });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [lastResults, setLastResults] = useState([]);

  // Banner state
  const [bannerForm, setBannerForm] = useState({
    title: data.banner?.title || '',
    subtitle: data.banner?.subtitle || '',
    badge: data.banner?.badge || '',
    description: data.banner?.description || '',
  });
  const [bannerFile, setBannerFile] = useState(null);
  const [savingBanner, setSavingBanner] = useState(false);

  // Collections state
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');

  // Network & Settings state
  const [networkInfo, setNetworkInfo] = useState({ urls: [], adminUrls: [], port: 3000 });
  const [settingsForm, setSettingsForm] = useState({
    siteName: data.settings?.siteName || '',
    tagline: data.settings?.tagline || '',
    email: data.settings?.email || '',
    phone: data.settings?.phone || '',
    whatsapp: data.settings?.whatsapp || '',
    adminPin: '',
  });

  useEffect(() => {
    setBannerForm({
      title: data.banner?.title || '',
      subtitle: data.banner?.subtitle || '',
      badge: data.banner?.badge || '',
      description: data.banner?.description || '',
    });
    setSettingsForm({
      siteName: data.settings?.siteName || '',
      tagline: data.settings?.tagline || '',
      email: data.settings?.email || '',
      phone: data.settings?.phone || '',
      whatsapp: data.settings?.whatsapp || '',
      adminPin: '',
    });
  }, [data]);

  useEffect(() => {
    if (!open || !token) return;
    fetch('/api/auth/verify', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error('expired');
        return fetch('/api/network-info', {
          headers: { Authorization: `Bearer ${token}` },
        });
      })
      .then((r) => r.json())
      .then((info) => setNetworkInfo(info))
      .catch(() => {
        localStorage.removeItem('jibrizy_admin_token');
        setToken('');
      });
  }, [open, token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Invalid PIN');
        return;
      }
      localStorage.setItem('jibrizy_admin_token', json.token);
      setToken(json.token);
      setPinInput('');
      onNotify?.('Admin unlocked');
    } catch {
      setAuthError('Connection error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('jibrizy_admin_token');
    setToken('');
  };

  const handleUpload = () => {
    if (!selectedFiles.length || uploading) return;
    setUploading(true);
    setUploadProgress(0);
    setLastResults([]);

    const fd = new FormData();
    for (const file of selectedFiles) {
      fd.append('photos', file);
    }
    fd.append('collectionId', uploadMeta.collectionId);
    fd.append('device', uploadMeta.device);
    fd.append('caption', uploadMeta.caption);
    fd.append('customTitle', uploadMeta.customTitle);
    fd.append('trending', String(uploadMeta.trending));
    fd.append('featured', String(uploadMeta.featured));
    fd.append('newArrival', String(uploadMeta.newArrival));

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/photos/upload');
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setUploadProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        const res = JSON.parse(xhr.responseText);
        setLastResults(res.photos || []);
        setSelectedFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
        onRefresh?.();
        onNotify?.(`Published ${res.photos?.length || 0} photo(s) with lossless compression!`);
      } else {
        onNotify?.('Upload failed. Please check file types or login.');
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      onNotify?.('Network error during upload');
    };

    xhr.send(fd);
  };

  const toggleFlag = async (photo, field) => {
    const res = await fetch(`/api/photos/${photo.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ [field]: !photo[field] }),
    });
    if (res.ok) onRefresh?.();
  };

  const changeCollection = async (photo, collectionId) => {
    const res = await fetch(`/api/photos/${photo.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ collectionId }),
    });
    if (res.ok) onRefresh?.();
  };

  const deletePhoto = async (id) => {
    const res = await fetch(`/api/photos/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      onRefresh?.();
      onNotify?.('Photo removed');
    }
  };

  const saveBanner = async (e) => {
    e.preventDefault();
    setSavingBanner(true);
    try {
      const fd = new FormData();
      if (bannerFile) fd.append('bannerImage', bannerFile);
      fd.append('title', bannerForm.title);
      fd.append('subtitle', bannerForm.subtitle);
      fd.append('badge', bannerForm.badge);
      fd.append('description', bannerForm.description);

      const res = await fetch('/api/banner', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (res.ok) {
        setBannerFile(null);
        onRefresh?.();
        onNotify?.('Hero banner updated!');
      }
    } finally {
      setSavingBanner(false);
    }
  };

  const createCollection = async (e) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    const res = await fetch('/api/collections', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: newColName, description: newColDesc }),
    });
    if (res.ok) {
      setNewColName('');
      setNewColDesc('');
      onRefresh?.();
      onNotify?.('Collection added!');
    }
  };

  const deleteCollection = async (id) => {
    const res = await fetch(`/api/collections/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      onRefresh?.();
      onNotify?.('Collection removed');
    } else {
      const err = await res.json();
      onNotify?.(err.error || 'Cannot delete collection');
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.token) {
        localStorage.setItem('jibrizy_admin_token', json.token);
        setToken(json.token);
      }
      setSettingsForm((s) => ({ ...s, adminPin: '' }));
      onRefresh?.();
      onNotify?.('Settings saved!');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-xl flex items-center justify-center p-2 sm:p-6"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-5xl max-h-[92vh] ios-glass-strong rounded-[32px] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-sky-500/20 border border-sky-400/35 flex items-center justify-center">
                  <Lock className="w-4 h-4 text-sky-300" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg">
                    Jibrizy Admin Studio
                  </h2>
                  <p className="text-[11px] text-white/55">
                    Unlimited Uploads • Lossless Auto-Compress • Multi-Device Publish
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {token && (
                  <button
                    onClick={handleLogout}
                    title="Lock Admin"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ios-glass-pill text-xs text-white/80 hover:text-white cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Lock</span>
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="w-9 h-9 rounded-full ios-glass-pill flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            {!token ? (
              <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full ios-glass flex items-center justify-center mb-5">
                  <Lock className="w-7 h-7 text-sky-300" />
                </div>
                <h3 className="font-display text-2xl font-bold">Unlock Admin Panel</h3>
                <p className="text-xs sm:text-sm text-white/60 mt-1.5 max-w-sm">
                  Enter your Admin PIN to upload unlimited photos, change the banner, and manage collections. (Default PIN: <code className="text-sky-300">2525</code>)
                </p>
                <form onSubmit={handleLogin} className="mt-6 w-full max-w-xs space-y-3">
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter Admin PIN"
                    autoFocus
                    className="w-full px-4 py-3 rounded-2xl bg-white/8 border border-white/15 text-center text-base tracking-widest text-white focus:outline-none focus:ring-2 focus:ring-sky-400/50"
                  />
                  {authError && <p className="text-xs text-rose-400">{authError}</p>}
                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-white text-slate-950 font-semibold text-sm hover:bg-sky-100 transition-all cursor-pointer"
                  >
                    Unlock Studio
                  </button>
                </form>
              </div>
            ) : (
              <>
                {/* Navigation Tabs */}
                <div className="px-4 sm:px-7 py-3 border-b border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'upload', label: 'Upload Photos', icon: Upload },
                    { id: 'manage', label: `Gallery (${data.photos.length})`, icon: ImageIcon },
                    { id: 'banner', label: 'Banner & Collections', icon: Layers },
                    { id: 'settings', label: 'Devices & Settings', icon: Settings },
                  ].map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                          tab === t.id
                            ? 'bg-white text-slate-950 shadow-md'
                            : 'ios-glass-pill text-white/75 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-6">
                  {tab === 'upload' && (
                    <div className="space-y-6">
                      {/* Dropzone */}
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const dropped = Array.from(e.dataTransfer.files || []).filter((f) =>
                            f.type.startsWith('image/')
                          );
                          if (dropped.length) setSelectedFiles((prev) => [...prev, ...dropped]);
                        }}
                        className="border-2 border-dashed border-sky-400/40 hover:border-sky-300 rounded-[28px] p-8 sm:p-10 text-center bg-sky-500/5 hover:bg-sky-500/10 transition-all cursor-pointer"
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            setSelectedFiles(Array.from(e.target.files || []))
                          }
                        />
                        <div className="w-14 h-14 mx-auto rounded-full ios-glass flex items-center justify-center mb-3">
                          <Upload className="w-6 h-6 text-sky-300" />
                        </div>
                        <h3 className="font-display font-semibold text-lg">
                          Tap or Drop Unlimited Photos Here
                        </h3>
                        <p className="text-xs sm:text-sm text-white/60 mt-1">
                          Any size supported (5MB, 50MB, 200MB+ RAW/JPEG/PNG). Automatically compressed to ultra-crisp 4K WebP without losing visual quality.
                        </p>
                        {selectedFiles.length > 0 && (
                          <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-400/20 border border-sky-400/40 text-xs font-semibold text-sky-200">
                            {selectedFiles.length} file(s) ready (
                            {formatBytes(selectedFiles.reduce((a, b) => a + b.size, 0))})
                          </div>
                        )}
                      </div>

                      {/* Upload Metadata */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs text-white/65 mb-1.5">Collection</label>
                          <select
                            value={uploadMeta.collectionId}
                            onChange={(e) =>
                              setUploadMeta({ ...uploadMeta, collectionId: e.target.value })
                            }
                            className="w-full px-4 py-2.5 rounded-2xl bg-[#101522] border border-white/15 text-sm text-white"
                          >
                            {data.collections.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-white/65 mb-1.5">Device / Camera</label>
                          <input
                            type="text"
                            value={uploadMeta.device}
                            onChange={(e) =>
                              setUploadMeta({ ...uploadMeta, device: e.target.value })
                            }
                            className="w-full px-4 py-2.5 rounded-2xl bg-white/6 border border-white/15 text-sm text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-white/65 mb-1.5">
                            Caption (Optional)
                          </label>
                          <input
                            type="text"
                            value={uploadMeta.caption}
                            onChange={(e) =>
                              setUploadMeta({ ...uploadMeta, caption: e.target.value })
                            }
                            placeholder="Shot at golden hour..."
                            className="w-full px-4 py-2.5 rounded-2xl bg-white/6 border border-white/15 text-sm text-white"
                          />
                        </div>
                      </div>

                      {/* Flags */}
                      <div className="flex flex-wrap items-center gap-3">
                        {[
                          { key: 'newArrival', label: 'Mark as New Arrival', icon: Sparkles },
                          { key: 'trending', label: 'Mark as Trending', icon: Flame },
                          { key: 'featured', label: 'Mark as Featured', icon: Star },
                        ].map((f) => {
                          const Icon = f.icon;
                          const active = uploadMeta[f.key];
                          return (
                            <button
                              key={f.key}
                              type="button"
                              onClick={() =>
                                setUploadMeta({ ...uploadMeta, [f.key]: !active })
                              }
                              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                                active
                                  ? 'bg-sky-400/25 border border-sky-400/50 text-sky-200'
                                  : 'ios-glass-pill text-white/65'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              {f.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Progress & Publish Button */}
                      {uploading && (
                        <div className="space-y-2">
                          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                          <p className="text-xs text-sky-300">
                            Uploading & auto-compressing without quality loss... {uploadProgress}%
                          </p>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={!selectedFiles.length || uploading}
                        onClick={handleUpload}
                        className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white text-slate-950 font-semibold text-sm disabled:opacity-40 hover:bg-sky-100 transition-all cursor-pointer"
                      >
                        {uploading ? 'Publishing...' : 'Compress & Publish to Website'}
                      </button>

                      {/* Compression Results */}
                      {lastResults.length > 0 && (
                        <div className="ios-glass-card rounded-2xl p-4 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                            <CheckCircle2 className="w-4 h-4" />
                            Auto-Compression Report (Quality Preserved)
                          </div>
                          {lastResults.map((p) => {
                            const saved = Math.max(
                              0,
                              Math.round((1 - p.compressedSize / p.originalSize) * 100)
                            );
                            return (
                              <div
                                key={p.id}
                                className="flex items-center justify-between text-xs text-white/75 border-t border-white/10 pt-2"
                              >
                                <span className="truncate max-w-[45%]">{p.title}</span>
                                <span>
                                  {formatBytes(p.originalSize)} →{' '}
                                  <strong className="text-emerald-300">
                                    {formatBytes(p.compressedSize)}
                                  </strong>{' '}
                                  ({saved}% smaller)
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {tab === 'manage' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {data.photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="ios-glass-card rounded-2xl overflow-hidden flex flex-col"
                        >
                          <div className="aspect-[16/10] bg-black/40 relative">
                            <img
                              src={photo.thumbUrl || photo.imageUrl}
                              alt={photo.title}
                              className="w-full h-full object-cover"
                            />
                            <button
                              onClick={() => deletePhoto(photo.id)}
                              title="Delete Photo"
                              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-rose-500/80 hover:bg-rose-500 text-white flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="p-3.5 space-y-2.5">
                            <div className="font-medium text-sm truncate">{photo.title}</div>
                            <select
                              value={photo.collectionId}
                              onChange={(e) => changeCollection(photo, e.target.value)}
                              className="w-full px-3 py-1.5 rounded-xl bg-[#101522] border border-white/15 text-xs text-white"
                            >
                              {data.collections.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <button
                                onClick={() => toggleFlag(photo, 'trending')}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer ${
                                  photo.trending
                                    ? 'bg-amber-400/25 text-amber-200 border border-amber-400/40'
                                    : 'bg-white/6 text-white/55'
                                }`}
                              >
                                Trending
                              </button>
                              <button
                                onClick={() => toggleFlag(photo, 'featured')}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer ${
                                  photo.featured
                                    ? 'bg-violet-400/25 text-violet-200 border border-violet-400/40'
                                    : 'bg-white/6 text-white/55'
                                }`}
                              >
                                Featured
                              </button>
                              <button
                                onClick={() => toggleFlag(photo, 'newArrival')}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer ${
                                  photo.newArrival
                                    ? 'bg-sky-400/25 text-sky-200 border border-sky-400/40'
                                    : 'bg-white/6 text-white/55'
                                }`}
                              >
                                New
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {tab === 'banner' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Change Banner */}
                      <form onSubmit={saveBanner} className="ios-glass-card rounded-3xl p-5 space-y-4">
                        <h3 className="font-display font-bold text-lg flex items-center gap-2">
                          <Sliders className="w-4 h-4 text-sky-300" />
                          Hero Banner Manager
                        </h3>
                        <div>
                          <label className="block text-xs text-white/65 mb-1.5">
                            Upload New Banner Image (Any Size)
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
                            className="w-full text-xs text-white/75 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-white file:text-slate-950 file:font-semibold cursor-pointer"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-white/65 mb-1">Banner Title</label>
                          <input
                            type="text"
                            value={bannerForm.title}
                            onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/6 border border-white/15 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-white/65 mb-1">Tagline / Subtitle</label>
                          <input
                            type="text"
                            value={bannerForm.subtitle}
                            onChange={(e) =>
                              setBannerForm({ ...bannerForm, subtitle: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/6 border border-white/15 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-white/65 mb-1">Top Pill Badge</label>
                          <input
                            type="text"
                            value={bannerForm.badge}
                            onChange={(e) => setBannerForm({ ...bannerForm, badge: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/6 border border-white/15 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-white/65 mb-1">Description</label>
                          <textarea
                            rows={2}
                            value={bannerForm.description}
                            onChange={(e) =>
                              setBannerForm({ ...bannerForm, description: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/6 border border-white/15 text-sm resize-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={savingBanner}
                          className="px-6 py-2.5 rounded-full bg-white text-slate-950 font-semibold text-xs hover:bg-sky-100 cursor-pointer"
                        >
                          {savingBanner ? 'Updating...' : 'Save Banner'}
                        </button>
                      </form>

                      {/* Collections Manager */}
                      <div className="ios-glass-card rounded-3xl p-5 space-y-4">
                        <h3 className="font-display font-bold text-lg flex items-center gap-2">
                          <Layers className="w-4 h-4 text-violet-300" />
                          Collections Manager
                        </h3>

                        <form onSubmit={createCollection} className="space-y-2.5">
                          <input
                            type="text"
                            value={newColName}
                            onChange={(e) => setNewColName(e.target.value)}
                            placeholder="New Collection Name (e.g. Wedding)"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white/6 border border-white/15 text-sm"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newColDesc}
                              onChange={(e) => setNewColDesc(e.target.value)}
                              placeholder="Short description..."
                              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/6 border border-white/15 text-sm"
                            />
                            <button
                              type="submit"
                              className="px-4 py-2.5 rounded-xl bg-white text-slate-950 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                              Add
                            </button>
                          </div>
                        </form>

                        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                          {data.collections.map((c) => (
                            <div
                              key={c.id}
                              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10"
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-medium truncate">{c.name}</div>
                                <div className="text-[11px] text-white/50 truncate">
                                  {c.description}
                                </div>
                              </div>
                              <button
                                onClick={() => deleteCollection(c.id)}
                                className="text-rose-400 hover:text-rose-300 p-1.5 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === 'settings' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Local & Multi-Device Access */}
                      <div className="ios-glass-card rounded-3xl p-5 space-y-4">
                        <h3 className="font-display font-bold text-lg flex items-center gap-2">
                          <Wifi className="w-4 h-4 text-emerald-300" />
                          Publish From Any Device
                        </h3>
                        <p className="text-xs text-white/65 leading-relaxed">
                          Open any of the links below on your <strong>Samsung S25 Ultra</strong>, tablet, or laptop on the same Wi-Fi to upload photos directly to the live website:
                        </p>
                        <div className="space-y-2">
                          {networkInfo.urls?.length ? (
                            networkInfo.urls.map((url) => (
                              <div
                                key={url}
                                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/6 border border-white/15 text-xs"
                              >
                                <span className="text-sky-300 font-mono truncate">{url}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(url);
                                    onNotify?.('URL copied!');
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
                                >
                                  <Copy className="w-3 h-3" />
                                  Copy
                                </button>
                              </div>
                            ))
                          ) : (
                            <div className="text-xs text-white/50">
                              Running on port {networkInfo.port}
                            </div>
                          )}
                        </div>
                        <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-400/25 text-xs text-sky-100/85 leading-relaxed">
                          <strong>Publish from anywhere in the world:</strong> Deploy this app to Render, Railway, or a VPS — or run <code className="text-sky-300">cloudflared tunnel --url http://localhost:3000</code> to get an instant public HTTPS link accessible from any device anywhere!
                        </div>
                      </div>

                      {/* Site Settings */}
                      <form onSubmit={saveSettings} className="ios-glass-card rounded-3xl p-5 space-y-3.5">
                        <h3 className="font-display font-bold text-lg">Site & Contact Settings</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-white/65 mb-1">Website Name</label>
                            <input
                              type="text"
                              value={settingsForm.siteName}
                              onChange={(e) =>
                                setSettingsForm({ ...settingsForm, siteName: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-white/6 border border-white/15 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-white/65 mb-1">Tagline</label>
                            <input
                              type="text"
                              value={settingsForm.tagline}
                              onChange={(e) =>
                                setSettingsForm({ ...settingsForm, tagline: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-white/6 border border-white/15 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-white/65 mb-1">Email</label>
                            <input
                              type="email"
                              value={settingsForm.email}
                              onChange={(e) =>
                                setSettingsForm({ ...settingsForm, email: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-white/6 border border-white/15 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-white/65 mb-1">Phone</label>
                            <input
                              type="text"
                              value={settingsForm.phone}
                              onChange={(e) =>
                                setSettingsForm({ ...settingsForm, phone: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-white/6 border border-white/15 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-white/65 mb-1">
                              WhatsApp Number (digits)
                            </label>
                            <input
                              type="text"
                              value={settingsForm.whatsapp}
                              onChange={(e) =>
                                setSettingsForm({ ...settingsForm, whatsapp: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-white/6 border border-white/15 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-white/65 mb-1">
                              New Admin PIN (Optional)
                            </label>
                            <input
                              type="password"
                              value={settingsForm.adminPin}
                              onChange={(e) =>
                                setSettingsForm({ ...settingsForm, adminPin: e.target.value })
                              }
                              placeholder="Leave blank to keep"
                              className="w-full px-3.5 py-2 rounded-xl bg-white/6 border border-white/15 text-sm"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="px-6 py-2.5 rounded-full bg-white text-slate-950 font-semibold text-xs hover:bg-sky-100 cursor-pointer"
                        >
                          Save Settings
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
