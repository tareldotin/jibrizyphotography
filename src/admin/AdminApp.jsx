import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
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
  Link2,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

function getDefaultWebsiteUrl() {
  const host = window.location.hostname || 'localhost';
  const isRemoteHost = host !== 'localhost' && host !== '127.0.0.1';
  const saved = localStorage.getItem('jibrizy_website_url');
  if (saved && !(isRemoteHost && saved.includes('localhost'))) {
    return saved;
  }
  if (window.location.port === '4000') {
    return `http://${host}:3000`;
  }
  return window.location.origin;
}

export default function AdminApp() {
  const [websiteUrl, setWebsiteUrl] = useState(getDefaultWebsiteUrl);
  const [urlInput, setUrlInput] = useState(getDefaultWebsiteUrl);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [syncingLive, setSyncingLive] = useState(false);

  const [token, setToken] = useState(() => localStorage.getItem('jibrizy_admin_token') || '');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState('upload');
  const [toast, setToast] = useState(null);

  const [data, setData] = useState({
    settings: {
      siteName: 'Jibrizy Photography',
      tagline: 'Shoot on Samsung S25 Ultra',
      email: 'jibinyesudasan1@gmail.com',
      phone: '+91 8848595795',
      whatsapp: '918848595792',
    },
    banner: {},
    collections: [],
    photos: [],
  });

  // Upload state
  const fileInputRef = useRef(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadMeta, setUploadMeta] = useState({
    collectionId: 'portraits',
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
    title: '',
    subtitle: '',
    badge: '',
    description: '',
  });
  const [bannerFile, setBannerFile] = useState(null);
  const [savingBanner, setSavingBanner] = useState(false);

  // Collections state
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');

  // Network & Settings state
  const [networkInfo, setNetworkInfo] = useState({ urls: [], port: 3000 });
  const [settingsForm, setSettingsForm] = useState({
    siteName: '',
    tagline: '',
    email: '',
    phone: '',
    whatsapp: '',
    adminPassword: '',
  });

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const apiBase = websiteUrl.replace(/\/+$/, '');

  const resolveImg = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${apiBase}${url}`;
  };

  const fetchGallery = useCallback(
    async (targetBase = apiBase) => {
      setConnecting(true);
      try {
        const res = await fetch(`${targetBase}/api/gallery`);
        if (!res.ok) throw new Error('Failed');
        const json = await res.json();
        setData(json);
        setConnected(true);
        if (json.collections?.length) {
          setUploadMeta((prev) => ({
            ...prev,
            collectionId: json.collections.some((c) => c.id === prev.collectionId)
              ? prev.collectionId
              : json.collections[0].id,
          }));
        }
        return json;
      } catch {
        setConnected(false);
        return null;
      } finally {
        setConnecting(false);
      }
    },
    [apiBase]
  );

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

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
      adminPassword: '',
    });
  }, [data]);

  useEffect(() => {
    if (!token || !connected) return;
    fetch(`${apiBase}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error('expired');
        return fetch(`${apiBase}/api/network-info`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      })
      .then((r) => r.json())
      .then((info) => setNetworkInfo(info))
      .catch(() => {
        localStorage.removeItem('jibrizy_admin_token');
        setToken('');
      });
  }, [token, connected, apiBase]);

  const handleSyncLive = async () => {
    if (!token || syncingLive) return;
    setSyncingLive(true);
    try {
      const res = await fetch(`${apiBase}/api/publish`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      notify(json.message || 'Synced to live website!');
    } catch {
      notify('Could not trigger live sync');
    } finally {
      setSyncingLive(false);
    }
  };

  const handleConnectUrl = async (e) => {
    e.preventDefault();
    const cleaned = urlInput.trim().replace(/\/+$/, '');
    if (!cleaned) return;
    localStorage.setItem('jibrizy_website_url', cleaned);
    setWebsiteUrl(cleaned);
    const ok = await fetchGallery(cleaned);
    if (ok) {
      notify(`Connected to ${ok.settings?.siteName || cleaned}`);
    } else {
      notify('Could not reach local server. Run "npm start" on your PC.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch(`${apiBase}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Invalid email or password');
        return;
      }
      localStorage.setItem('jibrizy_admin_token', json.token);
      setToken(json.token);
      setLoginPassword('');
      notify('Admin Studio unlocked');
    } catch {
      setAuthError('Server unreachable. Make sure the server is running and you are on the same network.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('jibrizy_admin_token');
    setToken('');
  };

  const resolveWriteBase = async () => {
    if (!apiBase.includes('vercel.app')) return apiBase;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1500);
      const res = await fetch('http://localhost:3000/api/gallery', { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) return 'http://localhost:3000';
    } catch {
      // localhost not running
    }
    return null;
  };

  const handleUpload = async () => {
    if (!selectedFiles.length || uploading) return;
    const targetBase = await resolveWriteBase();
    if (!targetBase) {
      notify('Start your local server (npm start) on your PC to upload & publish photos.');
      return;
    }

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
    xhr.open('POST', `${targetBase}/api/photos/upload`);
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
        fetchGallery(targetBase);
        notify(`Published ${res.photos?.length || 0} photo(s) to live website!`);
      } else {
        try {
          const err = JSON.parse(xhr.responseText);
          notify(err.error || 'Upload failed. Check connection or login.');
        } catch {
          notify('Upload failed. Check connection or login.');
        }
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      notify('Network error during upload');
    };

    xhr.send(fd);
  };

  const toggleFlag = async (photo, field) => {
    const target = await resolveWriteBase();
    if (!target) return notify('Start local server (npm start) to edit photos.');
    const res = await fetch(`${target}/api/photos/${photo.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ [field]: !photo[field] }),
    });
    if (res.ok) fetchGallery(target);
  };

  const changeCollection = async (photo, collectionId) => {
    const target = await resolveWriteBase();
    if (!target) return notify('Start local server (npm start) to edit photos.');
    const res = await fetch(`${target}/api/photos/${photo.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ collectionId }),
    });
    if (res.ok) fetchGallery(target);
  };

  const deletePhoto = async (id) => {
    const target = await resolveWriteBase();
    if (!target) return notify('Start local server (npm start) to delete photos.');
    const res = await fetch(`${target}/api/photos/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      fetchGallery(target);
      notify('Photo removed from website');
    }
  };

  const saveBanner = async (e) => {
    e.preventDefault();
    const target = await resolveWriteBase();
    if (!target) return notify('Start local server (npm start) to update banner.');
    setSavingBanner(true);
    try {
      const fd = new FormData();
      if (bannerFile) fd.append('bannerImage', bannerFile);
      fd.append('title', bannerForm.title);
      fd.append('subtitle', bannerForm.subtitle);
      fd.append('badge', bannerForm.badge);
      fd.append('description', bannerForm.description);

      const res = await fetch(`${target}/api/banner`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (res.ok) {
        setBannerFile(null);
        fetchGallery(target);
        notify('Live website banner updated!');
      }
    } finally {
      setSavingBanner(false);
    }
  };

  const createCollection = async (e) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    const target = await resolveWriteBase();
    if (!target) return notify('Start local server (npm start) to manage collections.');
    const res = await fetch(`${target}/api/collections`, {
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
      fetchGallery(target);
      notify('Collection added!');
    }
  };

  const deleteCollection = async (id) => {
    const target = await resolveWriteBase();
    if (!target) return notify('Start local server (npm start) to manage collections.');
    const res = await fetch(`${target}/api/collections/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      fetchGallery(target);
      notify('Collection removed');
    } else {
      const err = await res.json();
      notify(err.error || 'Cannot delete collection');
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    const target = await resolveWriteBase();
    if (!target) return notify('Start local server (npm start) to save settings.');
    const res = await fetch(`${target}/api/settings`, {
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
      setSettingsForm((s) => ({ ...s, adminPassword: '' }));
      fetchGallery();
      notify('Website settings saved!');
    }
  };

  return (
    <div className="min-h-screen relative text-slate-950 pb-16">
      <div className="ambient-mesh" />

      <div className="max-w-6xl mx-auto px-3 sm:px-6 pt-5 sm:pt-8 space-y-5">
        {/* Top Standalone Header + Website Connection Bar */}
        <div className="ios-glass-strong rounded-[28px] p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-sky-500/20 border border-sky-400/35 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4 text-sky-700" />
              </div>
              <div>
                <h1 className="font-display font-bold text-lg sm:text-xl">
                  Jibrizy Standalone Admin Studio
                </h1>
                <p className="text-xs text-slate-600">
                  Separate Local Control Panel • Connects & Publishes Directly to Your Website
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {token && connected && (
                <button
                  onClick={handleSyncLive}
                  disabled={syncingLive}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-400/20 border border-emerald-400/40 text-xs font-semibold text-emerald-800 hover:bg-emerald-400/30 transition-all cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingLive ? 'animate-spin' : ''}`} />
                  {syncingLive ? 'Syncing Live...' : 'Sync Live to Vercel'}
                </button>
              )}
              <a
                href={apiBase}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full ios-glass-pill text-xs font-medium text-sky-800 hover:bg-white/15"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Website
              </a>
              {token && (
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full ios-glass-pill text-xs text-slate-800 hover:text-slate-950 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Lock
                </button>
              )}
            </div>
          </div>

          {/* Website Connection Bar */}
          <form
            onSubmit={handleConnectUrl}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-3 border-t border-slate-900/10"
          >
            <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/55 border border-slate-900/10 text-xs shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  connected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                }`}
              />
              <span className={connected ? 'text-emerald-700 font-medium' : 'text-rose-300 font-medium'}>
                {connecting ? 'Connecting...' : connected ? 'Connected to Website' : 'Disconnected'}
              </span>
            </div>

            <div className="relative flex-1">
              <Link2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="http://localhost:3000 or https://your-website.com"
                className="w-full pl-10 pr-4 py-2 rounded-full bg-white/65 border border-slate-900/15 text-xs sm:text-sm text-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full bg-slate-950 text-white font-semibold text-xs hover:bg-sky-100 transition-all cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Connect
            </button>
          </form>
        </div>

        {/* Main Studio Body */}
        <div className="ios-glass-strong rounded-[32px] overflow-hidden">
          {!token ? (
            <div className="p-8 sm:p-14 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full ios-glass flex items-center justify-center mb-5">
                <Lock className="w-7 h-7 text-sky-700" />
              </div>
              <h2 className="font-display text-2xl font-bold">Admin Studio Login</h2>
              <form onSubmit={handleLogin} className="mt-6 w-full max-w-xs space-y-3">
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Admin Email"
                  autoFocus
                  className="w-full px-4 py-3 rounded-2xl bg-white/70 border border-slate-900/15 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
                />
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full px-4 py-3 rounded-2xl bg-white/70 border border-slate-900/15 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
                />
                {authError && <p className="text-xs text-rose-400">{authError}</p>}
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-slate-950 text-white font-semibold text-sm hover:bg-sky-100 transition-all cursor-pointer"
                >
                  Sign In
                </button>
              </form>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="px-4 sm:px-7 py-3.5 border-b border-slate-900/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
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
                          ? 'bg-slate-950 text-white shadow-md'
                          : 'ios-glass-pill text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 sm:p-7 space-y-6">
                {tab === 'upload' && (
                  <div className="space-y-6">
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
                        onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                      />
                      <div className="w-14 h-14 mx-auto rounded-full ios-glass flex items-center justify-center mb-3">
                        <Upload className="w-6 h-6 text-sky-700" />
                      </div>
                      <h3 className="font-display font-semibold text-lg">
                        Tap or Drop Unlimited Photos Here
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1">
                        Any size supported. Auto-compressed to ultra-crisp 4K WebP without losing visual quality and published straight to your connected website.
                      </p>
                      {selectedFiles.length > 0 && (
                        <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-400/20 border border-sky-400/40 text-xs font-semibold text-sky-800">
                          {selectedFiles.length} file(s) ready (
                          {formatBytes(selectedFiles.reduce((a, b) => a + b.size, 0))})
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-slate-700 mb-1.5">Collection</label>
                        <select
                          value={uploadMeta.collectionId}
                          onChange={(e) =>
                            setUploadMeta({ ...uploadMeta, collectionId: e.target.value })
                          }
                          className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-slate-900/15 text-sm text-slate-950"
                        >
                          {data.collections.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-700 mb-1.5">Device / Camera</label>
                        <input
                          type="text"
                          value={uploadMeta.device}
                          onChange={(e) =>
                            setUploadMeta({ ...uploadMeta, device: e.target.value })
                          }
                          className="w-full px-4 py-2.5 rounded-2xl bg-white/65 border border-slate-900/15 text-sm text-slate-950"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-700 mb-1.5">
                          Caption (Optional)
                        </label>
                        <input
                          type="text"
                          value={uploadMeta.caption}
                          onChange={(e) =>
                            setUploadMeta({ ...uploadMeta, caption: e.target.value })
                          }
                          placeholder="Shot at golden hour..."
                          className="w-full px-4 py-2.5 rounded-2xl bg-white/65 border border-slate-900/15 text-sm text-slate-950"
                        />
                      </div>
                    </div>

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
                            onClick={() => setUploadMeta({ ...uploadMeta, [f.key]: !active })}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                              active
                                ? 'bg-sky-400/25 border border-sky-400/50 text-sky-800'
                                : 'ios-glass-pill text-slate-700'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {f.label}
                          </button>
                        );
                      })}
                    </div>

                    {uploading && (
                      <div className="space-y-2">
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                        <p className="text-xs text-sky-700">
                          Uploading & auto-compressing without quality loss... {uploadProgress}%
                        </p>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!selectedFiles.length || uploading || !connected}
                      onClick={handleUpload}
                      className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-slate-950 text-white font-semibold text-sm disabled:opacity-40 hover:bg-sky-100 transition-all cursor-pointer"
                    >
                      {uploading ? 'Publishing...' : 'Compress & Publish to Website'}
                    </button>

                    {lastResults.length > 0 && (
                      <div className="ios-glass-card rounded-2xl p-4 space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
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
                              className="flex items-center justify-between text-xs text-slate-700 border-t border-slate-900/10 pt-2"
                            >
                              <span className="truncate max-w-[45%]">{p.title}</span>
                              <span>
                                {formatBytes(p.originalSize)} →{' '}
                                <strong className="text-emerald-700">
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
                            src={resolveImg(photo.thumbUrl || photo.imageUrl)}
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
                            className="w-full px-3 py-1.5 rounded-xl bg-white/80 border border-slate-900/15 text-xs text-slate-950"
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
                                  ? 'bg-amber-400/25 text-amber-900 border border-amber-400/40'
                                  : 'bg-white/65 text-slate-600'
                              }`}
                            >
                              Trending
                            </button>
                            <button
                              onClick={() => toggleFlag(photo, 'featured')}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer ${
                                photo.featured
                                  ? 'bg-violet-400/25 text-violet-900 border border-violet-400/40'
                                  : 'bg-white/65 text-slate-600'
                              }`}
                            >
                              Featured
                            </button>
                            <button
                              onClick={() => toggleFlag(photo, 'newArrival')}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer ${
                                photo.newArrival
                                  ? 'bg-sky-400/25 text-sky-800 border border-sky-400/40'
                                  : 'bg-white/65 text-slate-600'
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
                    <form onSubmit={saveBanner} className="ios-glass-card rounded-3xl p-5 space-y-4">
                      <h3 className="font-display font-bold text-lg flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-sky-700" />
                        Hero Banner Manager
                      </h3>
                      <div>
                        <label className="block text-xs text-slate-700 mb-1.5">
                          Upload New Banner Image (Any Size)
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
                          className="w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-white file:text-slate-950 file:font-semibold cursor-pointer"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-700 mb-1">Banner Title</label>
                        <input
                          type="text"
                          value={bannerForm.title}
                          onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-700 mb-1">Tagline / Subtitle</label>
                        <input
                          type="text"
                          value={bannerForm.subtitle}
                          onChange={(e) =>
                            setBannerForm({ ...bannerForm, subtitle: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-700 mb-1">Top Pill Badge</label>
                        <input
                          type="text"
                          value={bannerForm.badge}
                          onChange={(e) => setBannerForm({ ...bannerForm, badge: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-700 mb-1">Description</label>
                        <textarea
                          rows={2}
                          value={bannerForm.description}
                          onChange={(e) =>
                            setBannerForm({ ...bannerForm, description: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/65 border border-slate-900/15 text-sm resize-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={savingBanner}
                        className="px-6 py-2.5 rounded-full bg-slate-950 text-white font-semibold text-xs hover:bg-sky-100 cursor-pointer"
                      >
                        {savingBanner ? 'Updating...' : 'Save Banner'}
                      </button>
                    </form>

                    <div className="ios-glass-card rounded-3xl p-5 space-y-4">
                      <h3 className="font-display font-bold text-lg flex items-center gap-2">
                        <Layers className="w-4 h-4 text-violet-700" />
                        Collections Manager
                      </h3>

                      <form onSubmit={createCollection} className="space-y-2.5">
                        <input
                          type="text"
                          value={newColName}
                          onChange={(e) => setNewColName(e.target.value)}
                          placeholder="New Collection Name (e.g. Wedding)"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newColDesc}
                            onChange={(e) => setNewColDesc(e.target.value)}
                            placeholder="Short description..."
                            className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2.5 rounded-xl bg-slate-950 text-white font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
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
                            className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/55 border border-slate-900/10"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium truncate">{c.name}</div>
                              <div className="text-[11px] text-slate-500 truncate">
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
                    <div className="ios-glass-card rounded-3xl p-5 space-y-4">
                      <h3 className="font-display font-bold text-lg flex items-center gap-2">
                        <Wifi className="w-4 h-4 text-emerald-700" />
                        Multi-Device Local Admin Access
                      </h3>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        Open this standalone Admin Studio on your <strong>Samsung S25 Ultra</strong>, tablet, or any device on Wi-Fi using port <strong>4000</strong>, and it will connect to your website automatically:
                      </p>
                      <div className="space-y-2">
                        {networkInfo.urls?.length ? (
                          networkInfo.urls.map((url) => {
                            const adminUrl = url.replace(`:${networkInfo.port}`, ':4000');
                            return (
                              <div
                                key={adminUrl}
                                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/65 border border-slate-900/15 text-xs"
                              >
                                <span className="text-sky-700 font-mono truncate">{adminUrl}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(adminUrl);
                                    notify('Admin URL copied!');
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-950 cursor-pointer shrink-0"
                                >
                                  <Copy className="w-3 h-3" />
                                  Copy
                                </button>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-xs text-slate-500">
                            Admin running locally on port 4000
                          </div>
                        )}
                      </div>
                      <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-400/25 text-xs text-sky-100/85 leading-relaxed">
                        <strong>Remote Publishing:</strong> Paste your live public website URL in the <strong>Website Connection Bar</strong> at the top to publish photos from your local computer/phone straight to your live hosted website!
                      </div>
                    </div>

                    <form onSubmit={saveSettings} className="ios-glass-card rounded-3xl p-5 space-y-3.5">
                      <h3 className="font-display font-bold text-lg">Site & Contact Settings</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-slate-700 mb-1">Website Name</label>
                          <input
                            type="text"
                            value={settingsForm.siteName}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, siteName: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-700 mb-1">Tagline</label>
                          <input
                            type="text"
                            value={settingsForm.tagline}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, tagline: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-700 mb-1">Email</label>
                          <input
                            type="email"
                            value={settingsForm.email}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, email: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-700 mb-1">Phone</label>
                          <input
                            type="text"
                            value={settingsForm.phone}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, phone: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-700 mb-1">
                            WhatsApp Number (digits)
                          </label>
                          <input
                            type="text"
                            value={settingsForm.whatsapp}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, whatsapp: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-700 mb-1">
                            New Admin Password (Optional)
                          </label>
                          <input
                            type="password"
                            value={settingsForm.adminPassword}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, adminPassword: e.target.value })
                            }
                            placeholder="Leave blank to keep"
                            className="w-full px-3.5 py-2 rounded-xl bg-white/65 border border-slate-900/15 text-sm"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-full bg-slate-950 text-white font-semibold text-xs hover:bg-sky-100 cursor-pointer"
                      >
                        Save Settings
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[110] ios-glass-strong px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium text-slate-950 shadow-2xl whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
