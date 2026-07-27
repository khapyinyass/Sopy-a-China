// src/app/admin/media/page.tsx
'use client';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Upload, Globe, RefreshCw, Eye, Info } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { SITE_IMAGE_KEYS } from '@/types';

interface SiteImageItem {
  key: string; label: string; description: string; fallback: string;
  currentUrl: string; isCustom: boolean;
}

function ImageCard({ item, onUpdated }: { item: SiteImageItem; onUpdated: () => void }) {
  const { addToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [showUrl, setShowUrl] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [imgError, setImgError] = useState(false);

  const saveUrl = async (url: string) => {
    setUploading(true);
    try {
      const res = await fetch('/api/admin/site-images', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: item.key, url }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      addToast({ type: 'success', title: 'Image updated', message: item.label });
      setImgError(false);
      onUpdated();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: err instanceof Error ? err.message : 'Unknown' });
    } finally { setUploading(false); }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file); fd.append('folder', 'site-images');
      const up = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const upj = await up.json();
      if (!up.ok) throw new Error(upj.error);
      await saveUrl(upj.data.url);
    } catch (err) {
      addToast({ type: 'error', title: 'Upload failed', message: err instanceof Error ? err.message : 'Unknown' });
      setUploading(false);
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleReset = () => saveUrl(item.fallback);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
      {/* Image preview with clean object-cover */}
      <div className="relative w-full bg-mist" style={{ aspectRatio: '16/7' }}>
        {!imgError ? (
          <Image
            src={item.currentUrl}
            alt={item.label}
            fill
            className="object-cover"
            unoptimized
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-xs text-text-muted">Image failed to load</p>
          </div>
        )}
        {item.isCustom && (
          <div className="absolute top-3 right-3 bg-green-export text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
            Custom
          </div>
        )}
      </div>

      <div className="p-5">
        <h3 className="font-manrope font-bold text-[15px] text-text-heading mb-0.5">{item.label}</h3>
        <p className="text-xs text-text-muted mb-4">{item.description}</p>

        {showUrl && (
          <div className="mb-4 space-y-2">
            <input value={urlInput} onChange={e=>setUrlInput(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all" />
            <div className="flex gap-2">
              <button onClick={()=>saveUrl(urlInput.trim())} disabled={uploading || !urlInput.trim()}
                className="flex-1 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-all disabled:opacity-50 focus:ring-2 focus:ring-blue-600/20">
                {uploading ? 'Saving...' : 'Save URL'}
              </button>
              <button onClick={()=>{setShowUrl(false);setUrlInput('');}} className="px-3 py-2 rounded-lg border border-gray-250 text-xs text-text-secondary hover:bg-mist transition-all">
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button onClick={()=>fileRef.current?.click()} disabled={uploading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-all disabled:opacity-60 shadow-sm focus:ring-2 focus:ring-blue-600/20">
            {uploading ? <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            Upload File
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

          <button onClick={()=>setShowUrl(!showUrl)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium text-text-secondary hover:bg-mist transition-all">
            <Globe className="h-3.5 w-3.5" /> Use URL
          </button>

          {item.isCustom && (
            <button onClick={handleReset} disabled={uploading}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium text-text-secondary hover:bg-mist transition-all disabled:opacity-50">
              <RefreshCw className="h-3.5 w-3.5" /> Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MediaPage() {
  const [images, setImages] = useState<SiteImageItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchImages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/site-images');
      const json = await res.json();
      if (json.success) setImages(json.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchImages(); }, [fetchImages]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="font-manrope font-bold text-2xl text-text-heading">Media Manager</h1>
        <p className="text-sm text-text-secondary mt-1">
          Update public-facing website images without touching code. Upload a file or paste an image URL.
        </p>
      </div>

      <div className="bg-gold/8 border border-gold/20 rounded-2xl p-5 mb-8 flex items-start gap-3">
        <Info className="h-5 w-5 text-gold-dark mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-text-heading mb-1">How this works</p>
          <p className="text-sm text-text-secondary leading-relaxed">
            Changes take effect immediately on the public website. Uploaded files are stored in <code className="bg-white px-1.5 py-0.5 rounded text-xs font-mono text-navy">public/uploads/site-images/</code>.
            For production, consider using external image URLs (Cloudinary, S3, etc.) for better performance.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 animate-pulse" style={{ height: 280 }} />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((img, i) => (
            <motion.div key={img.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <ImageCard item={img} onUpdated={fetchImages} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
