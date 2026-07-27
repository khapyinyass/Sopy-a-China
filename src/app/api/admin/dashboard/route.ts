// src/app/api/admin/dashboard/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession } from '@/lib/session';
import { InquiryStatus } from '@prisma/client';

export async function GET(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all';

    const [
      totalInquiries,
      underReview,
      quotationsPending,
      invoicesSent,
      paymentsReceived,
      ordersInProgress,
      delivered,
      recentInquiries,
    ] = await Promise.all([
      prisma.inquiry.count(),
      prisma.inquiry.count({ where: { status: InquiryStatus.UNDER_REVIEW } }),
      prisma.inquiry.count({
        where: {
          status: {
            in: [InquiryStatus.PRICE_VERIFICATION, InquiryStatus.QUOTATION_READY, InquiryStatus.AWAITING_CONFIRMATION],
          },
        },
      }),
      prisma.inquiry.count({ where: { status: InquiryStatus.INVOICE_SENT } }),
      prisma.inquiry.count({ where: { status: InquiryStatus.PAYMENT_RECEIVED } }),
      prisma.inquiry.count({
        where: {
          status: {
            in: [InquiryStatus.SOURCING_IN_PROGRESS, InquiryStatus.GOODS_PURCHASED, InquiryStatus.SHIPMENT_IN_PROGRESS],
          },
        },
      }),
      prisma.inquiry.count({ where: { status: InquiryStatus.DELIVERED } }),
      prisma.inquiry.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          invoice: {
            select: { paymentStatus: true, totalAmount: true, currency: true },
          },
          _count: {
            select: { statusHistory: true, emailLogs: true },
          },
        },
      }),
    ]);

    // Load profit sharing and website service fee configuration settings
    const settingsList = await prisma.settings.findMany();
    const settingsMap = Object.fromEntries(settingsList.map(s => [s.key, s.value]));
    
    const websiteServiceFeeRaw = parseFloat(settingsMap.website_service_fee || '1500');
    const partnerPct = parseFloat(settingsMap.partner_profit_percentage || '15') / 100;
    const companyPct = parseFloat(settingsMap.company_profit_percentage || '85') / 100;

    // Date filtering logic based on period parameter
    const now = new Date();
    let dateFilter: any = {};
    if (period === '30days') {
      dateFilter = { gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
    } else if (period === '90days') {
      dateFilter = { gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) };
    } else if (period === 'thisYear') {
      dateFilter = { gte: new Date(now.getFullYear(), 0, 1) };
    }

    // Fetch paid invoices
    const paidInvoices = await prisma.invoice.findMany({
      where: {
        paymentStatus: 'PAID',
        ...(period !== 'all' ? {
          OR: [
            { paidAt: dateFilter },
            { createdAt: dateFilter }
          ]
        } : {})
      }
    });

    let revenueUSD = 0;
    let expensesUSD = 0;
    let profitUSD = 0;
    let platformFeesUSD = 0;
    let partnerShareUSD = 0;
    let companyShareUSD = 0;

    const monthlyData: Record<string, {
      month: string;
      revenue: number;
      expenses: number;
      profit: number;
      platformFees: number;
      partnerShare: number;
      companyShare: number;
    }> = {};

    paidInvoices.forEach(inv => {
      const totalAmount = inv.totalAmount;
      const sourcingFee = inv.sourcingFee || 0;
      const isNgn = inv.currency === 'NGN';
      
      // Convert everything to USD base for a unified finance dashboard display
      const rate = 1500; // 1500 NGN = 1 USD conversion standard
      
      const subtotal = isNgn ? (totalAmount / rate) : totalAmount;
      const commission = isNgn ? (sourcingFee / rate) : sourcingFee;
      
      // Platform fee in USD (pegged at 1,500 NGN = $1.00 USD)
      const platformFee = websiteServiceFeeRaw / rate;

      const totalPaid = subtotal + platformFee;
      const expenses = subtotal - commission;
      const netProfit = commission + platformFee;
      
      const partnerShare = commission * partnerPct;
      const companyShare = (commission * companyPct) + platformFee; // Platform fee goes to Platform/Company

      revenueUSD += totalPaid;
      expensesUSD += expenses;
      profitUSD += netProfit;
      platformFeesUSD += platformFee;
      partnerShareUSD += partnerShare;
      companyShareUSD += companyShare;

      // Grouping by Month
      const dateObj = inv.paidAt || inv.createdAt;
      const monthKey = dateObj ? `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}` : 'Unknown';
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthKey,
          revenue: 0,
          expenses: 0,
          profit: 0,
          platformFees: 0,
          partnerShare: 0,
          companyShare: 0
        };
      }
      monthlyData[monthKey].revenue += totalPaid;
      monthlyData[monthKey].expenses += expenses;
      monthlyData[monthKey].profit += netProfit;
      monthlyData[monthKey].platformFees += platformFee;
      monthlyData[monthKey].partnerShare += partnerShare;
      monthlyData[monthKey].companyShare += companyShare;
    });

    const monthlySettlements = Object.values(monthlyData).sort((a, b) => b.month.localeCompare(a.month));

    return NextResponse.json({
      success: true,
      data: {
        totalInquiries,
        underReview,
        quotationsPending,
        invoicesSent,
        paymentsReceived,
        ordersInProgress,
        delivered,
        recentInquiries,
        finance: {
          revenue: revenueUSD,
          expenses: expensesUSD,
          profit: profitUSD,
          platformFees: platformFeesUSD,
          partnerShare: partnerShareUSD,
          companyShare: companyShareUSD,
          monthlySettlements,
          config: {
            websiteServiceFee: websiteServiceFeeRaw,
            partnerPct: partnerPct * 100,
            companyPct: companyPct * 100
          }
        }
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load dashboard' }, { status: 500 });
  }
}
