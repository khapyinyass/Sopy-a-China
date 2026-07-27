// src/app/admin/invoice/page.tsx
'use client';
import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FileText,
  ExternalLink,
  TrendingUp,
  CreditCard,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
} from 'lucide-react';
import {
  getPaymentStatusColor,
  getPaymentStatusLabel,
  formatDate,
  formatCurrency,
} from '@/lib/utils';

interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  buyerName: string;
  product: string;
  totalAmount: number;
  currency: string;
  paymentStatus: string;
  issueDate: string;
  dueDate: string | null;
  sentAt: string | null;
  inquiry: {
    id: string;
    trackingId: string;
    email: string;
    country: string;
  };
}

interface InvoiceStats {
  totalInvoices: number;
  totalPaid: number;
  totalPending: number;
  totalOverdue: number;
  totalRevenue: number;
}

export default function InvoicePage() {
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [stats, setStats] = useState<InvoiceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('paymentStatus', statusFilter);
      const res = await fetch(`/api/admin/invoices?${params}`);
      const json = await res.json();
      if (json.success) {
        setInvoices(json.data.invoices || []);
        setStats(json.data.stats || null);
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const statusIcons: Record<string, React.ElementType> = {
    PAID: CheckCircle2,
    PENDING: Clock,
    OVERDUE: AlertCircle,
    PARTIALLY_PAID: CreditCard,
    CANCELLED: AlertCircle,
  };

  const statCards = stats
    ? [
        { label: 'Total Invoices', value: stats.totalInvoices, icon: FileText, color: 'text-navy', bg: 'bg-navy/10' },
        { label: 'Paid', value: stats.totalPaid, icon: CheckCircle2, color: 'text-green-export', bg: 'bg-green-light' },
        { label: 'Pending', value: stats.totalPending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
        { label: 'Overdue', value: stats.totalOverdue, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
      ]
    : [];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-manrope font-bold text-2xl text-text-heading">Invoices</h1>
        <p className="text-sm text-text-secondary mt-1">
          Manage all invoices and payment statuses.
        </p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {statCards.map(({ label, value, icon: Icon, color, bg }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-card p-5"
            >
              <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                <Icon className={`h-4.5 w-4.5 ${color}`} />
              </div>
              <p className="font-manrope font-bold text-2xl text-text-heading">{value}</p>
              <p className="text-xs text-text-secondary mt-1">{label}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by invoice number or buyer..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all bg-white"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="PAID">Paid</option>
            <option value="OVERDUE">Overdue</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 bg-mist rounded-xl animate-pulse" />
            ))}
          </div>
        ) : invoices.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="h-10 w-10 text-text-muted mx-auto mb-3 opacity-40" />
            <p className="text-sm text-text-secondary">No invoices found.</p>
            <p className="text-xs text-text-muted mt-1">
              Create invoices from the inquiry detail page.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-50">
                  {['Invoice #', 'Buyer', 'Product', 'Amount', 'Payment Status', 'Due Date', 'Sent', ''].map((h) => (
                    <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {invoices.map((inv) => {
                  const StatusIcon = statusIcons[inv.paymentStatus] || CreditCard;
                  return (
                    <tr key={inv.id} className="hover:bg-mist/40 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-semibold text-navy">
                          {inv.invoiceNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-text-body">{inv.buyerName}</p>
                        <p className="text-xs text-text-muted">{inv.inquiry.country}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-text-secondary max-w-[160px] truncate">{inv.product}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-text-body">
                          {formatCurrency(inv.totalAmount, inv.currency)}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${getPaymentStatusColor(inv.paymentStatus)}`}>
                          <StatusIcon className="h-3 w-3" />
                          {getPaymentStatusLabel(inv.paymentStatus)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-text-muted">
                          {inv.dueDate ? formatDate(inv.dueDate) : '—'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {inv.sentAt ? (
                          <span className="text-xs text-green-export flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            {formatDate(inv.sentAt)}
                          </span>
                        ) : (
                          <span className="text-xs text-text-muted">Not sent</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/inquiries/${inv.inquiry.id}?tab=invoice`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                        >
                          Manage
                          <ExternalLink className="h-3 w-3" />
                        </Link>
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
