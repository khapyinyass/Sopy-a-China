// src/app/admin/inquiries/page.tsx
'use client';
import React, { useEffect, useState, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, Filter, Eye, ChevronLeft, ChevronRight, X, Plane, HardHat, Package } from 'lucide-react';
import { INQUIRY_STATUSES } from '@/types';
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils';
import type { InquiryListItem } from '@/types';

function InquiriesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [inquiries, setInquiries] = useState<InquiryListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const type = searchParams.get('type') || '';
  const page = parseInt(searchParams.get('page') || '1');

  const [searchInput, setSearchInput] = useState(search);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      if (type) params.set('type', type);
      params.set('page', String(page));
      const res = await fetch(`/api/admin/inquiries?${params}`);
      const json = await res.json();
      if (json.success) {
        setInquiries(json.data.inquiries);
        setTotal(json.data.total);
        setTotalPages(json.data.totalPages);
      }
    } finally {
      setLoading(false);
    }
  }, [search, status, type, page]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const updateQuery = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    params.delete('page');
    router.push(`/admin/inquiries?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateQuery({ search: searchInput });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-manrope font-bold text-2xl text-text-heading">Inquiries</h1>
          <p className="text-sm text-text-secondary mt-0.5">
            {total} total {total === 1 ? 'inquiry' : 'inquiries'}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, tracking ID, email, product..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-all shadow-sm focus:ring-2 focus:ring-blue-600/20"
            >
              Search
            </button>
            {search && (
              <button
                type="button"
                onClick={() => { setSearchInput(''); updateQuery({ search: '' }); }}
                className="px-3 py-2.5 rounded-xl border border-gray-200 text-text-muted hover:bg-mist transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>

          {/* Type filter */}
          <div className="relative sm:w-48">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
            <select
              value={type}
              onChange={(e) => updateQuery({ type: e.target.value })}
              className="w-full appearance-none pl-9 pr-8 py-2.5 rounded-xl border border-gray-200 text-sm text-text-body focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all bg-white"
            >
              <option value="">All Request Types</option>
              <option value="SOURCING">Sourcing</option>
              <option value="TRAVEL">Travel Visa</option>
              <option value="INSPECTION">Inspection</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="relative sm:w-48">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
            <select
              value={status}
              onChange={(e) => updateQuery({ status: e.target.value })}
              className="w-full appearance-none pl-9 pr-8 py-2.5 rounded-xl border border-gray-200 text-sm text-text-body focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all bg-white"
            >
              <option value="">All Statuses</option>
              {INQUIRY_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Active filters */}
        {(search || status || type) && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
            {search && (
              <span className="inline-flex items-center gap-1.5 bg-navy/8 text-navy text-xs font-medium px-3 py-1.5 rounded-full">
                Search: &ldquo;{search}&rdquo;
                <button onClick={() => { setSearchInput(''); updateQuery({ search: '' }); }}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {type && (
              <span className="inline-flex items-center gap-1.5 bg-navy/8 text-navy text-xs font-medium px-3 py-1.5 rounded-full">
                Type: {type === 'TRAVEL' ? 'Travel Visa' : type === 'INSPECTION' ? 'Inspection' : 'Sourcing'}
                <button onClick={() => updateQuery({ type: '' })}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {status && (
              <span className="inline-flex items-center gap-1.5 bg-navy/8 text-navy text-xs font-medium px-3 py-1.5 rounded-full">
                Status: {getStatusLabel(status as never)}
                <button onClick={() => updateQuery({ status: '' })}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-mist/50">
                <th className="text-left px-6 py-4 text-xs font-semibold text-text-muted tracking-wide">Tracking ID / Type</th>
                <th className="text-left px-4 py-4 text-xs font-semibold text-text-muted tracking-wide">Buyer</th>
                <th className="text-left px-4 py-4 text-xs font-semibold text-text-muted tracking-wide hidden lg:table-cell">Product / Request Details</th>
                <th className="text-left px-4 py-4 text-xs font-semibold text-text-muted tracking-wide hidden md:table-cell">Country</th>
                <th className="text-left px-4 py-4 text-xs font-semibold text-text-muted tracking-wide">Status</th>
                <th className="text-left px-4 py-4 text-xs font-semibold text-text-muted tracking-wide hidden sm:table-cell">Date</th>
                <th className="px-4 py-4" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="px-4 py-4">
                        <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : inquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-text-secondary text-sm">
                    No inquiries found.
                  </td>
                </tr>
              ) : (
                inquiries.map((inquiry) => {
                  const inqType = (inquiry as any).type || 'SOURCING';
                  return (
                    <tr key={inquiry.id} className="border-b border-gray-50 hover:bg-mist/40 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-semibold text-navy block">
                          {inquiry.trackingId}
                        </span>
                        {/* Type badge */}
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase mt-1 px-1.5 py-0.5 rounded ${
                          inqType === 'TRAVEL' ? 'bg-purple-50 text-purple-600 border border-purple-100' :
                          inqType === 'INSPECTION' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                          'bg-blue-50 text-blue-600 border border-blue-100'
                        }`}>
                          {inqType === 'TRAVEL' && <Plane className="h-2.5 w-2.5" />}
                          {inqType === 'INSPECTION' && <HardHat className="h-2.5 w-2.5" />}
                          {inqType === 'SOURCING' && <Package className="h-2.5 w-2.5" />}
                          {inqType === 'TRAVEL' ? 'Travel Visa' : inqType === 'INSPECTION' ? 'Inspection' : 'Sourcing'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm font-medium text-text-body leading-tight">{inquiry.fullName}</p>
                        <p className="text-xs text-text-muted truncate max-w-[150px]">{inquiry.email}</p>
                      </td>
                      <td className="px-4 py-4 hidden lg:table-cell">
                        {inqType === 'TRAVEL' ? (
                          <>
                            <p className="text-sm font-medium text-text-secondary max-w-[220px] truncate">
                              Visa Invite to {(inquiry as any).travelDestinationCities || 'China'}
                            </p>
                            <p className="text-xs text-text-muted">
                              Dates: {(inquiry as any).travelStartDate} to {(inquiry as any).travelEndDate}
                            </p>
                          </>
                        ) : inqType === 'INSPECTION' ? (
                          <>
                            <p className="text-sm font-medium text-text-secondary max-w-[220px] truncate">
                              Audit: {(inquiry as any).factoryName || 'Factory'}
                            </p>
                            <p className="text-xs text-text-muted">
                              Scope: {(inquiry as any).inspectionScope || 'BASIC'} Audit
                            </p>
                          </>
                        ) : (
                          <>
                            <p className="text-sm text-text-secondary max-w-[220px] truncate">{inquiry.productRequired}</p>
                            <p className="text-xs text-text-muted">{inquiry.quantity}</p>
                          </>
                        )}
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <span className="text-sm text-text-secondary">{inquiry.country}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusColor(inquiry.status)}`}>
                          {getStatusLabel(inquiry.status)}
                        </span>
                      </td>
                      <td className="px-4 py-4 hidden sm:table-cell">
                        <span className="text-xs text-text-muted">{formatDate(inquiry.createdAt)}</span>
                      </td>
                      <td className="px-4 py-4">
                        <Link
                          href={`/admin/inquiries/${inquiry.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white px-3 py-1.5 rounded-lg transition-all"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-text-muted">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuery({ page: String(page - 1) })}
                disabled={page <= 1}
                className="p-2 rounded-lg border border-gray-200 text-text-secondary hover:bg-mist disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => updateQuery({ page: String(page + 1) })}
                disabled={page >= totalPages}
                className="p-2 rounded-lg border border-gray-200 text-text-secondary hover:bg-mist disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function InquiriesPage() {
  return (
    <Suspense>
      <InquiriesContent />
    </Suspense>
  );
}
