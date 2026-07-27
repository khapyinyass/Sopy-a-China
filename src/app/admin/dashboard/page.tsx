// src/app/admin/dashboard/page.tsx
'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ClipboardList,
  FileText,
  CreditCard,
  TruckIcon,
  CheckCircle2,
  Clock,
  BarChart3,
  Eye,
  ArrowRight,
} from 'lucide-react';
import type { DashboardStats } from '@/types';
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils';

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  href,
  delay,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  href?: string;
  delay: number;
}) {
  const content = (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-card p-5 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="h-4.5 w-4.5" />
        </div>
        {href && <ArrowRight className="h-4 w-4 text-text-muted" />}
      </div>
      <p className="font-manrope font-bold text-[28px] text-text-heading leading-tight">{value}</p>
      <p className="text-[13px] text-text-secondary mt-1">{label}</p>
    </motion.div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}

interface ExtendedStats extends DashboardStats {
  finance?: {
    revenue: number;
    expenses: number;
    profit: number;
    platformFees: number;
    partnerShare: number;
    companyShare: number;
    monthlySettlements?: Array<{
      month: string;
      revenue: number;
      expenses: number;
      profit: number;
      platformFees: number;
      partnerShare: number;
      companyShare: number;
    }>;
    config: {
      websiteServiceFee: number;
      partnerPct: number;
      companyPct: number;
    };
  };
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<ExtendedStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'operational' | 'financial'>('operational');
  const [period, setPeriod] = useState<string>('all');

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/dashboard?period=${period}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setStats(json.data);
      })
      .finally(() => setLoading(false));
  }, [period]);

  if (loading && !stats) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 h-28 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-20">
        <p className="text-text-secondary">Failed to load dashboard data.</p>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Inquiries', value: stats.totalInquiries, icon: ClipboardList, color: 'bg-blue-50 text-blue-600', href: '/admin/inquiries' },
    { label: 'Under Review', value: stats.underReview, icon: Clock, color: 'bg-amber-50 text-amber-600', href: '/admin/inquiries?status=UNDER_REVIEW' },
    { label: 'Quotations Pending', value: stats.quotationsPending, icon: FileText, color: 'bg-violet-50 text-violet-600', href: '/admin/inquiries?status=QUOTATION_READY' },
    { label: 'Invoices Sent', value: stats.invoicesSent, icon: BarChart3, color: 'bg-blue-50 text-blue-600', href: '/admin/inquiries?status=INVOICE_SENT' },
    { label: 'Payments Received', value: stats.paymentsReceived, icon: CreditCard, color: 'bg-teal-50 text-teal-600', href: '/admin/inquiries?status=PAYMENT_RECEIVED' },
    { label: 'Orders In Progress', value: stats.ordersInProgress, icon: TruckIcon, color: 'bg-orange-50 text-orange-600', href: '/admin/inquiries?status=SOURCING_IN_PROGRESS' },
    { label: 'Delivered', value: stats.delivered, icon: CheckCircle2, color: 'bg-green-50 text-green-600', href: '/admin/inquiries?status=DELIVERED' },
  ];

  const finance = stats.finance || {
    revenue: 0, expenses: 0, profit: 0, platformFees: 0, partnerShare: 0, companyShare: 0,
    monthlySettlements: [],
    config: { websiteServiceFee: 1500, partnerPct: 15, companyPct: 85 }
  };

  return (
    <div className="space-y-8">
      {/* Page header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-manrope font-bold text-2xl text-text-heading"
          >
            SOPY a CHINA Dashboard
          </motion.h1>
          <p className="text-sm text-text-secondary mt-1">
            {activeTab === 'operational' ? 'Overview of all sourcing inquiries and orders.' : 'Real-time financial performance and commission allocations.'}
          </p>
        </div>

        {/* Tab & Period Switcher */}
        <div className="flex items-center gap-3 shrink-0">
          {activeTab === 'financial' && (
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-white border border-gray-200 shadow-soft text-navy outline-none cursor-pointer hover:border-navy transition-colors"
            >
              <option value="all">All Time</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
              <option value="thisYear">This Year</option>
            </select>
          )}
          <div className="inline-flex rounded-xl bg-gray-100 p-1 border border-gray-200 shadow-soft shrink-0">
            <button
              onClick={() => setActiveTab('operational')}
              className={`px-4.5 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === 'operational' ? 'bg-white text-blue-600 shadow-soft' : 'text-text-muted hover:text-text-body'}`}
            >
              Operational Feed
            </button>
            <button
              onClick={() => setActiveTab('financial')}
              className={`px-4.5 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === 'financial' ? 'bg-white text-blue-600 shadow-soft' : 'text-text-muted hover:text-text-body'}`}
            >
              Financial Dashboard
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'operational' ? (
        <>
          {/* Stats grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {statCards.map((card, i) => (
              <StatCard key={card.label} {...card} delay={i * 0.05} />
            ))}
          </div>

          {/* Recent inquiries */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-manrope font-bold text-base text-text-heading">Recent Inquiries</h2>
              <Link
                href="/admin/inquiries"
                className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-mist/50">
                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-text-muted tracking-wide">Tracking ID</th>
                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-text-muted tracking-wide">Buyer</th>
                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-text-muted tracking-wide hidden md:table-cell">Product / Request</th>
                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-text-muted tracking-wide">Status</th>
                    <th className="text-left px-4 py-3.5 text-xs font-semibold text-text-muted tracking-wide hidden sm:table-cell">Date</th>
                    <th className="px-4 py-3.5" />
                  </tr>
                </thead>
                <tbody>
                  {stats.recentInquiries.map((inquiry) => (
                    <tr key={inquiry.id} className="border-b border-gray-50 hover:bg-mist/40 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-semibold text-navy">
                          {inquiry.trackingId}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm font-medium text-text-body leading-tight">{inquiry.fullName}</p>
                        <p className="text-xs text-text-muted">{inquiry.country}</p>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <p className="text-sm text-text-secondary max-w-[180px] truncate">
                          {inquiry.type === 'TRAVEL' ? '✈ Travel Assistance' : inquiry.type === 'INSPECTION' ? '🛠 Factory Inspection' : inquiry.productRequired}
                        </p>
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
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {stats.recentInquiries.length === 0 && (
              <div className="py-12 text-center text-text-secondary text-sm">
                No inquiries yet.
              </div>
            )}
          </motion.div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Active Splits & Pricing banner */}
          <div className="bg-navy/5 border border-navy/15 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-soft">
            <div>
              <h3 className="font-manrope font-bold text-sm text-text-heading mb-1">Active Financial Configurations</h3>
              <p className="text-xs text-text-secondary">Configurable variables pulled in real-time from active Platform Settings.</p>
            </div>
            <div className="flex gap-4.5">
              <div className="bg-white border border-gray-150 rounded-xl px-4 py-2 text-center shadow-soft">
                <span className="text-[10px] uppercase font-bold text-text-muted">Website Fee</span>
                <p className="text-sm font-bold text-navy">₦{finance.config.websiteServiceFee.toLocaleString()}</p>
              </div>
              <div className="bg-white border border-gray-150 rounded-xl px-4 py-2 text-center shadow-soft">
                <span className="text-[10px] uppercase font-bold text-text-muted">Profit Splits</span>
                <p className="text-sm font-bold text-navy">{finance.config.partnerPct}% Partner / {finance.config.companyPct}% SOPY</p>
              </div>
            </div>
          </div>

          {/* Finance Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { label: 'Realized Gross Revenue', value: finance.revenue, color: 'bg-emerald-50 text-emerald-700 border-emerald-250', desc: 'Realized paid subtotal invoices + system platform fees.' },
              { label: 'Direct Operational Expenses', value: finance.expenses, color: 'bg-rose-50 text-rose-700 border-rose-250', desc: 'Sourcing, inland transport, packaging, guides, and carrier outflows.' },
              { label: 'Realized Net Profit', value: finance.profit, color: 'bg-blue-50 text-blue-700 border-blue-250', desc: 'Commissions profit realized (Commission + Platform Fees).' },
              { label: 'Platform Service Fees (System)', value: finance.platformFees, color: 'bg-amber-50 text-amber-700 border-amber-250', desc: 'Total realized ₦1,500 ($1.00 USD) website service fees collected.' },
              { label: 'Partner Profit Share (15%)', value: finance.partnerShare, color: 'bg-violet-50 text-violet-700 border-violet-250', desc: 'Allocated logistical commission share to regional operations.' },
              { label: 'Company Net Share (85%)', value: finance.companyShare, color: 'bg-teal-50 text-teal-700 border-teal-250', desc: 'Internal corporate commission share + 100% of website service fees.' },
            ].map((card, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-150 p-6 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className={`inline-flex px-3 py-1 rounded-full text-[11px] font-bold border mb-4.5 ${card.color}`}>
                    {card.label}
                  </div>
                  <p className="font-mono font-bold text-2xl text-text-heading leading-none">
                    ₦{(card.value * 1500).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </p>
                  <p className="text-[11px] font-mono text-text-muted mt-1.5">
                    ${card.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD equivalent
                  </p>
                </div>
                <p className="text-xs text-text-secondary mt-4 pt-3.5 border-t border-gray-100 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Monthly Settlement Panel */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100">
              <h3 className="font-manrope font-bold text-base text-text-heading">📊 Monthly Settlements & Allocations</h3>
              <p className="text-xs text-text-secondary mt-1">Realized payments broken down by month and payout shares (1 USD = 1,500 NGN exchange peg).</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-mist/50">
                    <th className="px-6 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider">Settlement Period</th>
                    <th className="px-4 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider">Revenue (₦)</th>
                    <th className="px-4 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider">Expenses (₦)</th>
                    <th className="px-4 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider">Net Profit (₦)</th>
                    <th className="px-4 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider">Partner Share (15%)</th>
                    <th className="px-4 py-3.5 text-xs font-semibold text-text-muted uppercase tracking-wider">Company Share (85%+)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-sm">
                  {finance.monthlySettlements && finance.monthlySettlements.length > 0 ? (
                    finance.monthlySettlements.map((m: any) => (
                      <tr key={m.month} className="hover:bg-mist/40 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-navy">{m.month}</td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-text-body">₦{(m.revenue * 1500).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                          <p className="text-[11px] text-text-muted font-mono">${m.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-text-secondary">₦{(m.expenses * 1500).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                          <p className="text-[11px] text-text-muted font-mono">${m.expenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-emerald-600">₦{(m.profit * 1500).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                          <p className="text-[11px] text-emerald-500 font-mono">${m.profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-violet-600">₦{(m.partnerShare * 1500).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                          <p className="text-[11px] text-violet-500 font-mono">${m.partnerShare.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-teal-600">₦{(m.companyShare * 1500).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                          <p className="text-[11px] text-teal-500 font-mono">${m.companyShare.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-text-secondary text-sm">
                        No monthly realized transactions found in this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Finance Information Panel */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
            <h3 className="font-manrope font-bold text-sm text-text-heading mb-3">🧮 Sourced realized calculations formula</h3>
            <div className="text-xs text-text-secondary leading-relaxed space-y-2.5">
              <p>
                * Realized Revenue reflects payments from inquiries marked <span className="font-semibold text-text-heading">PAYMENT_RECEIVED</span> or <span className="font-semibold text-text-heading">DELIVERED</span>.
              </p>
              <p>
                * Unified standard conversion rate is pegged at 1 USD = 1,500 NGN. Standard USD invoices do not suffer exchange conversions.
              </p>
              <p>
                * The system-generated Website Service Fee (₦1,500 / $1.00 USD) is dynamically added at customer checkout. Outflow Sourcing commission is split exactly 15% to Local Partners and 85% to SOPY a CHINA Company, which can be custom-reconfigured in Settings at any time.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
