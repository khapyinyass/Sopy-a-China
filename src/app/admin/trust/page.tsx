// src/app/admin/trust/page.tsx
'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, Star, Trash2, Plus, X, Save, HardHat, Truck, FileText, Activity, Image as ImageIcon, Edit3, Upload, Globe, Check
} from 'lucide-react';
import { useToast } from '@/components/ui/toast';

interface TrustItem {
  id: string;
  type: string;
  title: string;
  description: string | null;
  mediaUrl: string | null;
  rating: number | null;
  authorName: string | null;
  authorRole: string | null;
  companyName: string | null;
  date: string;
  featured: boolean;
}

export default function AdminTrustPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState<TrustItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  
  // Media library sync state
  const [mediaLibrary, setMediaLibrary] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [formData, setFormData] = useState({
    type: 'DELIVERY_PROOF',
    title: '',
    description: '',
    mediaUrl: '',
    rating: '5',
    authorName: '',
    authorRole: '',
    companyName: '',
    featured: false,
  });

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/trust');
      const json = await res.json();
      if (json.success) {
        setItems(json.data);
      }
    } catch (err) {
      addToast({ type: 'error', title: 'Fetch Error', message: 'Failed to load Trust Center items.' });
    } finally {
      setLoading(false);
    }
  };

  const fetchMediaLibrary = async () => {
    try {
      const res = await fetch('/api/admin/site-images');
      const json = await res.json();
      if (json.success) {
        setMediaLibrary(json.data);
      }
    } catch (err) {
      console.error('Failed to load media library keys', err);
    }
  };

  useEffect(() => {
    fetchItems();
    fetchMediaLibrary();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'trust');
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Upload failed');
      setFormData(prev => ({ ...prev, mediaUrl: json.data.url }));
      addToast({ type: 'success', title: 'File Uploaded', message: `Successfully saved ${file.name}` });
    } catch (err) {
      addToast({ type: 'error', title: 'Upload Failed', message: err instanceof Error ? err.message : 'Unknown error' });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      addToast({ type: 'error', title: 'Validation Error', message: 'Title is required.' });
      return;
    }

    setSaving(true);
    try {
      const url = editId ? `/api/admin/trust/${editId}` : '/api/admin/trust';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      
      addToast({
        type: 'success',
        title: editId ? 'Updated' : 'Created',
        message: editId ? 'Trust item updated successfully.' : 'Trust item added successfully.'
      });

      setShowForm(false);
      setEditId(null);
      setFormData({
        type: 'DELIVERY_PROOF',
        title: '',
        description: '',
        mediaUrl: '',
        rating: '5',
        authorName: '',
        authorRole: '',
        companyName: '',
        featured: false,
      });
      fetchItems();
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: err instanceof Error ? err.message : 'Failed to save.' });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: TrustItem) => {
    setEditId(item.id);
    setFormData({
      type: item.type,
      title: item.title,
      description: item.description || '',
      mediaUrl: item.mediaUrl || '',
      rating: String(item.rating || 5),
      authorName: item.authorName || '',
      authorRole: item.authorRole || '',
      companyName: item.companyName || '',
      featured: item.featured,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setFormData({
      type: 'DELIVERY_PROOF',
      title: '',
      description: '',
      mediaUrl: '',
      rating: '5',
      authorName: '',
      authorRole: '',
      companyName: '',
      featured: false,
    });
    setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this trust item?')) return;
    try {
      const res = await fetch(`/api/admin/trust/${id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      addToast({ type: 'info', title: 'Deleted', message: 'Item removed from Trust Center.' });
      fetchItems();
    } catch (err) {
      addToast({ type: 'error', title: 'Delete Failed', message: err instanceof Error ? err.message : 'Failed' });
    }
  };

  const getReadableType = (type: string) => {
    switch (type) {
      case 'TESTIMONIAL': return 'Testimonial';
      case 'DELIVERY_PROOF': return 'Delivery Proof';
      case 'FACTORY_VISIT': return 'Factory Visit';
      case 'INSPECTION_EVIDENCE': return 'Inspection Evidence';
      case 'VERIFICATION_REPORT': return 'Audit Report';
      default: return type;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'TESTIMONIAL': return Star;
      case 'DELIVERY_PROOF': return Truck;
      case 'FACTORY_VISIT': return HardHat;
      case 'INSPECTION_EVIDENCE': return ShieldCheck;
      case 'VERIFICATION_REPORT': return FileText;
      default: return Activity;
    }
  };

  const handleLocationBadgeClick = (loc: string) => {
    setFormData(prev => ({ ...prev, companyName: loc }));
  };

  // Location suggestions based on selected item type
  const getLocationBadges = () => {
    if (formData.type === 'DELIVERY_PROOF') {
      return ['Lagos', 'Abuja', 'Port Harcourt', 'Kano'];
    }
    if (formData.type === 'FACTORY_VISIT' || formData.type === 'INSPECTION_EVIDENCE') {
      return ['Shenzhen', 'Guangzhou', 'Yiwu', 'Ningbo'];
    }
    return [];
  };

  const inp = "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all bg-white";
  const lbl = "block text-sm font-semibold text-text-body mb-1.5";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-manrope font-bold text-2xl text-text-heading">Trust Center Management</h1>
          <p className="text-sm text-text-secondary mt-0.5">Manage testimonials, delivery proofs, factory audits, and reports</p>
        </div>
        <button
          onClick={() => {
            if (showForm) {
              handleCancelEdit();
            } else {
              setShowForm(true);
            }
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-all shadow-sm focus:ring-2 focus:ring-blue-600/20"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? 'Cancel' : 'Add Trust Item'}
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-card p-6"
          >
            <h3 className="font-manrope font-bold text-lg text-text-heading mb-5">
              {editId ? 'Edit Trust Center Item' : 'New Trust Center Item'}
            </h3>
            <form onSubmit={handleCreateOrUpdate} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className={lbl}>Item Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData(p => ({ ...p, type: e.target.value }))}
                    className={inp}
                  >
                    <option value="DELIVERY_PROOF">🚚 Delivery Proof (Nigeria Logistics)</option>
                    <option value="FACTORY_VISIT">👷 Factory Visit Log</option>
                    <option value="INSPECTION_EVIDENCE">📸 Inspection Evidence (Photos/Videos)</option>
                    <option value="VERIFICATION_REPORT">📋 Supplier Audit Report (PDFs)</option>
                    <option value="TESTIMONIAL">⭐ Testimonial / Review</option>
                  </select>
                </div>
                <div>
                  <label className={lbl}>Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData(p => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Shenzhen Smart switches batch verified"
                    className={inp}
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={lbl}>Description / Testimonial Text</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
                    placeholder="Detail the audit findings or copy the client review here..."
                    rows={4}
                    className={inp + " resize-none"}
                  />
                </div>
                
                {/* Media Link & Upload Component */}
                <div className="sm:col-span-2 space-y-2">
                  <label className={lbl}>Media File (Image/Video/PDF URL)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.mediaUrl}
                      onChange={(e) => setFormData(p => ({ ...p, mediaUrl: e.target.value }))}
                      placeholder="Upload file, select from library, or paste URL here..."
                      className={inp}
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-3 rounded-xl border border-gray-250 bg-slate-50 text-text-secondary hover:bg-slate-100 font-semibold text-sm transition-all flex items-center gap-1.5 shrink-0"
                    >
                      {uploading ? (
                        <div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      Upload
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*,video/*,application/pdf"
                      onChange={handleFileUpload}
                    />
                  </div>
                  
                  {/* Media Library Selector */}
                  {mediaLibrary.length > 0 && (
                    <div className="pt-1">
                      <label className="text-[11px] font-bold text-text-secondary block mb-1">Select from existing Site Media Library:</label>
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            setFormData(prev => ({ ...prev, mediaUrl: e.target.value }));
                          }
                        }}
                        className="w-full text-xs rounded-lg border border-gray-200 px-3 py-2 bg-mist/50 text-text-secondary focus:outline-none"
                      >
                        <option value="">-- Click to pick a site image --</option>
                        {mediaLibrary.map((img) => (
                          <option key={img.key} value={img.currentUrl}>
                            {img.label} ({img.key})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Location / Hub Name Contextualized */}
                <div>
                  <label className={lbl}>Location / Hub / Company Name</label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData(p => ({ ...p, companyName: e.target.value }))}
                    placeholder="e.g. Shenzhen Hub or Lagos Cargo Yard"
                    className={inp}
                  />
                  {/* Location suggestions */}
                  {getLocationBadges().length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[11px] font-semibold text-text-muted">Suggestions:</span>
                      {getLocationBadges().map(loc => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => handleLocationBadgeClick(loc)}
                          className="text-[11px] font-bold bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 px-2 py-0.5 rounded border border-slate-200/60 transition-colors"
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {formData.type === 'TESTIMONIAL' && (
                  <>
                    <div>
                      <label className={lbl}>Customer Avatar URL <span className="text-text-muted font-normal">(optional)</span></label>
                      <input
                        type="text"
                        value={formData.mediaUrl}
                        onChange={(e) => setFormData(p => ({ ...p, mediaUrl: e.target.value }))}
                        placeholder="Avatar image URL (reused from Media File)"
                        className={inp}
                      />
                    </div>
                    <div>
                      <label className={lbl}>Customer Name *</label>
                      <input
                        type="text"
                        value={formData.authorName}
                        onChange={(e) => setFormData(p => ({ ...p, authorName: e.target.value }))}
                        placeholder="e.g. Ahmed Al-Rashid"
                        className={inp}
                        required
                      />
                    </div>
                    <div>
                      <label className={lbl}>Business Name / Country</label>
                      <input
                        type="text"
                        value={formData.authorRole}
                        onChange={(e) => setFormData(p => ({ ...p, authorRole: e.target.value }))}
                        placeholder="e.g. Al-Rashid Co., Nigeria"
                        className={inp}
                      />
                    </div>
                    <div>
                      <label className={lbl}>Star Rating *</label>
                      <select
                        value={formData.rating}
                        onChange={(e) => setFormData(p => ({ ...p, rating: e.target.value }))}
                        className={inp}
                      >
                        <option value="5">5 Stars ⭐⭐⭐⭐⭐</option>
                        <option value="4">4 Stars ⭐⭐⭐⭐</option>
                        <option value="3">3 Stars ⭐⭐⭐</option>
                        <option value="2">2 Stars ⭐⭐</option>
                        <option value="1">1 Star ⭐</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData(p => ({ ...p, featured: e.target.checked }))}
                    className="w-4 h-4 rounded border-gray-300 text-navy focus:ring-navy"
                  />
                  <span className="text-sm text-text-heading font-medium">Pin / Feature this item on Trust page</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                {editId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-5 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-text-secondary hover:bg-mist transition-all"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-all disabled:opacity-60 shadow-sm focus:ring-2 focus:ring-blue-600/20"
                >
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="h-4 w-4" />}
                  {editId ? 'Update Trust Item' : 'Save Trust Item'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid of existing Trust center items */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-navy border-t-transparent rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="p-16 text-center text-text-secondary text-sm">
            <ShieldCheck className="h-12 w-12 text-navy/20 mx-auto mb-4" />
            No trust items added yet. Click &ldquo;Add Trust Item&rdquo; above to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-mist/50">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-text-muted tracking-wide">Type</th>
                  <th className="text-left px-4 py-4 text-xs font-semibold text-text-muted tracking-wide">Title / Description</th>
                  <th className="text-left px-4 py-4 text-xs font-semibold text-text-muted tracking-wide">Location / Author</th>
                  <th className="text-left px-4 py-4 text-xs font-semibold text-text-muted tracking-wide">Featured</th>
                  <th className="px-4 py-4 text-right pr-6" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.map((item) => {
                  const Icon = getTypeIcon(item.type);
                  return (
                    <tr key={item.id} className="hover:bg-mist/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy bg-navy/8 px-2.5 py-1 rounded-lg">
                          <Icon className="h-3.5 w-3.5" />
                          {getReadableType(item.type)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm font-semibold text-text-heading mb-0.5">{item.title}</p>
                        {item.description && <p className="text-xs text-text-secondary line-clamp-2 max-w-lg leading-relaxed">{item.description}</p>}
                        {item.mediaUrl && <p className="text-[10px] text-text-muted flex items-center gap-1 mt-1"><ImageIcon className="h-3 w-3" /> Media: {item.mediaUrl}</p>}
                      </td>
                      <td className="px-4 py-4">
                        {item.type === 'TESTIMONIAL' ? (
                          <>
                            <p className="text-xs font-bold text-text-heading">{item.authorName || '—'}</p>
                            <p className="text-[11px] text-text-secondary">{item.authorRole || '—'} · <span className="font-semibold text-navy">{item.companyName || '—'}</span></p>
                            {item.rating && (
                              <div className="flex gap-0.5 mt-1">
                                {Array.from({ length: item.rating }).map((_, idx) => (
                                  <Star key={idx} className="h-3 w-3 fill-accent text-accent" />
                                ))}
                              </div>
                            )}
                          </>
                        ) : (
                          <p className="text-xs font-semibold text-text-body">{item.companyName || '—'}</p>
                        )}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {item.featured ? (
                          <span className="text-xs text-green-export font-semibold bg-green-light px-2.5 py-0.5 rounded-full border border-green-200">Featured</span>
                        ) : (
                          <span className="text-xs text-text-muted bg-gray-50 px-2.5 py-0.5 rounded-full border border-gray-200">Standard</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right pr-6 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 border border-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-all focus:ring-2 focus:ring-blue-600/20"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-all"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

