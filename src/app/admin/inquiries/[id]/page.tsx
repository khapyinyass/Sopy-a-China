// src/app/admin/inquiries/[id]/page.tsx
'use client';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft, Copy, CheckCircle2, Clock, FileText, CreditCard, TruckIcon,
  MapPin, Mail, Send, Plus, ExternalLink, ChevronDown, AlertCircle, Save,
  Users, History, ImageIcon, Upload, Trash2, Eye, EyeOff, Package, Plane, HardHat
} from 'lucide-react';
import type { InquiryWithRelations, EvidenceImage } from '@/types';
import { INQUIRY_STATUSES, CURRENCIES } from '@/types';
import { getStatusColor, getStatusLabel, getPaymentStatusColor, getPaymentStatusLabel, formatDate, formatDateTime, formatCurrency } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';

type Tab = 'overview' | 'status' | 'invoice' | 'shipment' | 'evidence' | 'emails';

interface DetailData extends InquiryWithRelations {
  customerHistory?: Array<{ id: string; trackingId: string; status: string; productRequired: string; createdAt: string }>;
  totalOrdersByCustomer?: number;
  isReturningCustomer?: boolean;
}

export default function InquiryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { addToast } = useToast();
  const [inquiry, setInquiry] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  // Status form
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [buyerNotes, setBuyerNotes] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [visibleToBuyer, setVisibleToBuyer] = useState(true);

  // Invoice form
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [invoiceData, setInvoiceData] = useState({
    buyerName: '', product: '', quantity: '',
    unitPrice: '', packagingCost: '', sourcingFee: '',
    inlandTransportCost: '', shippingCost: '', otherCharges: '',
    totalAmount: '', currency: 'NGN', dueDate: '',
    notes: '',
    shippingNotes: 'Shipping cost is estimated based on buyer-provided destination details and may be adjusted before dispatch if shipment weight, packaging, route, or carrier conditions change.',
    shippingEstimateStatus: 'estimated',
    sendEmail: false,
  });

  // Shipment form
  const [showShipmentForm, setShowShipmentForm] = useState(false);
  const [shipmentData, setShipmentData] = useState({ title: '', description: '', location: '', stage: '', visibleToBuyer: true });

  // Evidence
  const evidenceFileRef = useRef<HTMLInputElement>(null);
  const [uploadingEvidence, setUploadingEvidence] = useState(false);
  const [pendingEvidenceFile, setPendingEvidenceFile] = useState<File | null>(null);
  const [pendingEvidencePreview, setPendingEvidencePreview] = useState<string | null>(null);
  const [evidenceCaption, setEvidenceCaption] = useState('');
  const [evidenceStage, setEvidenceStage] = useState('');
  const [showEvidenceForm, setShowEvidenceForm] = useState(false);
  const [deletingEvidenceId, setDeletingEvidenceId] = useState<string | null>(null);

  // Email
  const [emailTemplate, setEmailTemplate] = useState('quotation_ready');
  const [customSubject, setCustomSubject] = useState('');
  const [customBody, setCustomBody] = useState('');
  const [emailAttachmentUrl, setEmailAttachmentUrl] = useState('');
  const [emailAttachmentName, setEmailAttachmentName] = useState('');
  const [uploadingEmailAttachment, setUploadingEmailAttachment] = useState(false);
  const emailAttachmentInputRef = useRef<HTMLInputElement>(null);

  // Auto-calculate subtotal + permanently fixed platform service fee (₦1,500)
  useEffect(() => {
    const p = parseFloat(invoiceData.unitPrice) || 0;
    const pack = parseFloat(invoiceData.packagingCost) || 0;
    const src = parseFloat(invoiceData.sourcingFee) || 0;
    const inland = parseFloat(invoiceData.inlandTransportCost) || 0;
    const ship = parseFloat(invoiceData.shippingCost) || 0;
    const other = parseFloat(invoiceData.otherCharges) || 0;
    const subtotal = p + pack + src + inland + ship + other;
    
    const fee = 1500;
    const calculatedTotal = subtotal + fee;
    
    if (subtotal > 0) {
      setInvoiceData(prev => ({
        ...prev,
        totalAmount: calculatedTotal.toFixed(2)
      }));
    }
  }, [
    invoiceData.unitPrice,
    invoiceData.packagingCost,
    invoiceData.sourcingFee,
    invoiceData.inlandTransportCost,
    invoiceData.shippingCost,
    invoiceData.otherCharges
  ]);

  const fetchInquiry = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`);
      const json = await res.json();
      if (json.success) {
        setInquiry(json.data);
        setNewStatus(json.data.status);
        setAdminNotes(json.data.adminNotes || '');
        setBuyerNotes(json.data.buyerNotes || '');
        if (!json.data.invoice) {
          setInvoiceData(prev => ({
            ...prev,
            buyerName: json.data.fullName,
            product: json.data.type === 'TRAVEL'
              ? `Travel Assistance to ${json.data.travelDestinationCities || 'China'}`
              : json.data.type === 'INSPECTION'
              ? `Factory Inspection - ${json.data.factoryName || 'Factory'}`
              : json.data.productRequired || '',
            quantity: json.data.type === 'TRAVEL'
              ? '1 Passenger'
              : json.data.type === 'INSPECTION'
              ? `1 Factory (${json.data.inspectionScope || 'BASIC'} Audit)`
              : json.data.quantity || '',
          }));
        }
      } else { router.replace('/admin/inquiries'); }
    } finally { setLoading(false); }
  }, [id, router]);

  useEffect(() => { fetchInquiry(); }, [fetchInquiry]);

  const handleStatusUpdate = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, statusNote, buyerNotes, adminNotes, visibleToBuyer }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setInquiry(json.data); setStatusNote('');
      addToast({ type: 'success', title: 'Updated', message: 'Status and notes saved.' });
    } catch (err) { addToast({ type: 'error', title: 'Error', message: err instanceof Error ? err.message : 'Failed' }); }
    finally { setSaving(false); }
  };

  const handleCreateInvoice = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/invoices', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...invoiceData, inquiryId: id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      addToast({ type: 'success', title: 'Invoice created' });
      setShowInvoiceForm(false); fetchInquiry();
    } catch (err) { addToast({ type: 'error', title: 'Error', message: err instanceof Error ? err.message : 'Failed' }); }
    finally { setSaving(false); }
  };

  const handleUpdatePaymentStatus = async (status: string, sendEmailFlag?: boolean) => {
    if (!inquiry?.invoice) return;
    setSaving(true);
    try {
      const body: Record<string, unknown> = { paymentStatus: status };
      if (sendEmailFlag) { if (status === 'PAID') body.sendPaymentEmail = true; else body.sendInvoiceEmail = true; }
      const res = await fetch(`/api/admin/invoices/${inquiry.invoice.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      addToast({ type: 'success', title: 'Payment status updated' }); fetchInquiry();
    } catch (err) { addToast({ type: 'error', title: 'Error', message: err instanceof Error ? err.message : 'Failed' }); }
    finally { setSaving(false); }
  };

  const handleResendInvoice = async () => {
    if (!inquiry?.invoice) return;
    setSaving(true);
    try {
      await fetch(`/api/admin/invoices/${inquiry.invoice.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: inquiry.invoice.paymentStatus, sendInvoiceEmail: true }),
      });
      addToast({ type: 'success', title: 'Invoice email sent' }); fetchInquiry();
    } catch (err) { addToast({ type: 'error', title: 'Error' }); }
    finally { setSaving(false); }
  };

  const handleAddShipmentUpdate = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/shipments', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...shipmentData, inquiryId: id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      addToast({ type: 'success', title: 'Shipment update added' });
      setShipmentData({ title: '', description: '', location: '', stage: '', visibleToBuyer: true });
      setShowShipmentForm(false); fetchInquiry();
    } catch (err) { addToast({ type: 'error', title: 'Error', message: err instanceof Error ? err.message : 'Failed' }); }
    finally { setSaving(false); }
  };

  // Evidence handlers
  const handleEvidenceFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingEvidenceFile(file);
    setPendingEvidencePreview(URL.createObjectURL(file));
    setShowEvidenceForm(true);
  };

  const handleEvidenceUpload = async () => {
    if (!pendingEvidenceFile) return;
    setUploadingEvidence(true);
    try {
      const fd = new FormData();
      fd.append('file', pendingEvidenceFile);
      fd.append('folder', 'evidence');
      const uploadRes = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadJson.error);

      const saveRes = await fetch('/api/admin/evidence', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inquiryId: id, url: uploadJson.data.url, filename: uploadJson.data.filename, caption: evidenceCaption || null, stage: evidenceStage || null, visibleToBuyer: true }),
      });
      const saveJson = await saveRes.json();
      if (!saveRes.ok) throw new Error(saveJson.error);

      addToast({ type: 'success', title: 'Evidence image uploaded' });
      setShowEvidenceForm(false);
      setEvidenceCaption(''); setEvidenceStage('');
      setPendingEvidenceFile(null); setPendingEvidencePreview(null);
      if (evidenceFileRef.current) evidenceFileRef.current.value = '';
      fetchInquiry();
    } catch (err) { addToast({ type: 'error', title: 'Upload failed', message: err instanceof Error ? err.message : 'Unknown' }); }
    finally { setUploadingEvidence(false); }
  };

  const handleToggleEvidenceVisibility = async (img: EvidenceImage) => {
    try {
      await fetch(`/api/admin/evidence/${img.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visibleToBuyer: !img.visibleToBuyer }) });
      fetchInquiry();
    } catch { addToast({ type: 'error', title: 'Failed to update' }); }
  };

  const handleDeleteEvidence = async (imgId: string) => {
    setDeletingEvidenceId(imgId);
    try {
      await fetch(`/api/admin/evidence/${imgId}`, { method: 'DELETE' });
      addToast({ type: 'info', title: 'Image deleted' }); fetchInquiry();
    } catch { addToast({ type: 'error', title: 'Delete failed' }); }
    finally { setDeletingEvidenceId(null); }
  };

  const handleSendEmail = async () => {
    setSendingEmail(true);
    try {
      const body: Record<string, unknown> = { inquiryId: id, templateName: emailTemplate };
      if (emailTemplate === 'custom') {
        if (!customSubject.trim() || !customBody.trim()) {
          addToast({ type: 'error', title: 'Missing fields', message: 'Subject and message are required for custom email.' });
          setSendingEmail(false); return;
        }
        body.customSubject = customSubject; body.customBody = customBody;
      } else if (emailTemplate === 'shipment_update' && customSubject.trim()) {
        body.updateTitle = customSubject.trim();
      }
      if (emailAttachmentUrl && emailAttachmentName) {
        body.attachmentUrl = emailAttachmentUrl;
        body.attachmentName = emailAttachmentName;
      }
      const res = await fetch('/api/admin/email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      addToast({ type: 'success', title: 'Email sent', message: json.message });
      setEmailAttachmentUrl('');
      setEmailAttachmentName('');
      if (emailAttachmentInputRef.current) emailAttachmentInputRef.current.value = '';
      fetchInquiry();
    } catch (err) { addToast({ type: 'error', title: 'Email failed', message: err instanceof Error ? err.message : 'Error' }); }
    finally { setSendingEmail(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-8 h-8 border-2 border-navy border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!inquiry) return null;

  const inp = "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all";
  const lbl = "block text-sm font-semibold text-text-body mb-1.5";

  const showShipmentTab = inquiry.type === 'SOURCING';

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'status', label: 'Status', icon: Clock },
    { id: 'invoice', label: 'Invoice', icon: CreditCard },
    ...(showShipmentTab ? [{ id: 'shipment' as Tab, label: 'Shipment', icon: TruckIcon }] : []),
    { 
      id: 'evidence', 
      label: inquiry.type === 'TRAVEL' 
        ? 'Travel Vault' 
        : inquiry.type === 'INSPECTION' 
        ? 'Reports & Media' 
        : 'Evidence', 
      icon: ImageIcon 
    },
    { id: 'emails', label: 'Emails', icon: Mail },
  ];

  const evidenceImages = (inquiry.evidenceImages || []) as EvidenceImage[];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div className="flex items-center gap-3">
          <Link href="/admin/inquiries" className="p-2 rounded-xl border border-gray-200 text-text-secondary hover:bg-mist transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-bold text-navy bg-navy/10 px-3 py-1 rounded-lg">{inquiry.trackingId}</span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusColor(inquiry.status)}`}>{getStatusLabel(inquiry.status)}</span>
              {inquiry.isReturningCustomer && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold border bg-purple-50 text-purple-700 border-purple-200 flex items-center gap-1">
                  <History className="h-3 w-3" /> Returning Customer
                </span>
              )}
            </div>
            <p className="text-sm text-text-secondary mt-1">{inquiry.fullName}{inquiry.companyName ? ` · ${inquiry.companyName}` : ''} · {inquiry.country}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/tracking?id=${inquiry.trackingId}`} target="_blank" className="flex items-center gap-1.5 text-xs font-medium text-text-secondary border border-gray-200 px-3 py-2 rounded-xl hover:bg-mist transition-colors">
            <ExternalLink className="h-3.5 w-3.5" /> Buyer View
          </Link>
          <button onClick={() => { navigator.clipboard.writeText(inquiry.trackingId); addToast({ type: 'info', title: 'Copied' }); }}
            className="flex items-center gap-1.5 text-xs font-medium text-text-secondary border border-gray-200 px-3 py-2 rounded-xl hover:bg-mist transition-colors">
            <Copy className="h-3.5 w-3.5" /> Copy ID
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-100 mb-6 overflow-x-auto">
        {tabs.map(({ id: tabId, label, icon: Icon }) => (
          <button key={tabId} onClick={() => setActiveTab(tabId)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg whitespace-nowrap transition-colors border-b-2 -mb-px ${
              activeTab === tabId ? 'text-navy border-navy bg-navy/5' : 'text-text-secondary border-transparent hover:text-text-body hover:bg-mist'
            }`}>
            <Icon className="h-4 w-4" />
            {label}
            {tabId === 'invoice' && inquiry.invoice && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full border ${getPaymentStatusColor(inquiry.invoice.paymentStatus)}`}>
                {getPaymentStatusLabel(inquiry.invoice.paymentStatus)}
              </span>
            )}
            {tabId === 'evidence' && evidenceImages.length > 0 && (
              <span className="text-xs bg-navy text-white px-1.5 py-0.5 rounded-full">{evidenceImages.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Buyer Info */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted">Buyer Information</h3>
              {inquiry.isReturningCustomer && (
                <span className="text-xs text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Users className="h-3 w-3" />{inquiry.totalOrdersByCustomer} total orders
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[['Full Name',inquiry.fullName],['Company',inquiry.companyName||'—'],['Email',inquiry.email],['WhatsApp',inquiry.whatsapp||'—'],['Country',inquiry.country],['Submitted',formatDateTime(inquiry.createdAt)]].map(([l,v])=>(
                <div key={l as string}><p className="text-xs text-text-muted mb-0.5">{l}</p><p className="text-sm font-medium text-text-body break-words">{v}</p></div>
              ))}
            </div>
            {inquiry.termsAccepted && (
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-export shrink-0" />
                <p className="text-xs text-text-muted">Terms acknowledged{inquiry.termsAcceptedAt ? ` on ${formatDate(inquiry.termsAcceptedAt as any)}` : ''}</p>
              </div>
            )}
          </div>

          {/* Request Type Specific Details Card */}
          {((inquiry as any).type || 'SOURCING') === 'TRAVEL' ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
              <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted mb-4">Travel Assistance Requirements</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  ['Travel Departure Date', (inquiry as any).travelStartDate || '—'],
                  ['Travel Return Date', (inquiry as any).travelEndDate || '—'],
                  ['Passport Number', (inquiry as any).travelPassportNumber || '—'],
                  ['Destination Cities in China', (inquiry as any).travelDestinationCities || '—'],
                  ['Chinese Visa PU Invite', (inquiry as any).travelVisaRequired ? 'Yes (PU Letter Required)' : 'No (Visitor Visa)'],
                  ['Admission Assistance Support', (inquiry as any).travelAdmissionAssistance ? 'Yes (Requested)' : 'No (Not Sourced)'],
                  ['Service Focus', 'Travel & Visa Assistance'],
                ].map(([l,v])=>(
                  <div key={l as string}><p className="text-xs text-text-muted mb-0.5">{l}</p><p className="text-sm font-medium text-text-body break-words">{v}</p></div>
                ))}
              </div>
              {inquiry.additionalNotes && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs text-text-muted mb-1">Additional Trip Notes</p>
                  <p className="text-sm text-text-secondary leading-relaxed">{inquiry.additionalNotes}</p>
                </div>
              )}
            </div>
          ) : ((inquiry as any).type || 'SOURCING') === 'INSPECTION' ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
              <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted mb-4">Factory Inspection Requirements</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  ['Factory / Supplier Name', (inquiry as any).factoryName || '—'],
                  ['Factory Address', (inquiry as any).factoryAddress || '—'],
                  ['Factory Contact Person', (inquiry as any).factoryContactPerson || '—'],
                  ['Factory Contact Phone', (inquiry as any).factoryContactPhone || '—'],
                  ['Inspection Scope', (inquiry as any).inspectionScope === 'BASIC' ? 'Basic Supplier Verification' : (inquiry as any).inspectionScope === 'FULL' ? 'Full Factory Audit' : 'Custom Inspection'],
                  ['Service Focus', 'On-Site Factory Audit'],
                ].map(([l,v])=>(
                  <div key={l as string}><p className="text-xs text-text-muted mb-0.5">{l}</p><p className="text-sm font-medium text-text-body break-words">{v}</p></div>
                ))}
              </div>
              {inquiry.additionalNotes && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs text-text-muted mb-1">Required Checks & Instructions</p>
                  <p className="text-sm text-text-secondary leading-relaxed">{inquiry.additionalNotes}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
              <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted mb-4">Product Sourcing Requirements</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  ['Product', inquiry.productRequired],
                  ['Quantity', inquiry.quantity],
                  ['Quality/Grade', inquiry.qualityGrade || '—'],
                  ['Packaging', inquiry.packagingPreference || '—'],
                  ['Timeline', inquiry.targetTimeline || '—'],
                ].map(([l,v])=>(
                  <div key={l as string}><p className="text-xs text-text-muted mb-0.5">{l}</p><p className="text-sm font-medium text-text-body break-words">{v}</p></div>
                ))}
              </div>
              {inquiry.additionalNotes && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs text-text-muted mb-1">Additional Notes</p>
                  <p className="text-sm text-text-secondary leading-relaxed">{inquiry.additionalNotes}</p>
                </div>
              )}
            </div>
          )}

          {/* Sourcing Destination details OR Travel/Inspection checklists */}
          {((inquiry as any).type || 'SOURCING') === 'SOURCING' ? (
            <>
              {/* Destination & Shipping Details */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted mb-4 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-navy" /> Destination &amp; Delivery
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ['Destination Country', (inquiry as any).destinationCountry || '—'],
                    ['Destination City', (inquiry as any).destinationCity || '—'],
                    ['State/Region', (inquiry as any).destinationState || '—'],
                    ['Destination Port', (inquiry as any).destinationPort || '—'],
                    ['Preferred Shipping', (inquiry as any).preferredShipping || '—'],
                    ['Delivery Type', (inquiry as any).deliveryType || '—'],
                    ['Order Urgency', (inquiry as any).orderUrgency || '—'],
                    ['Order Purpose', (inquiry as any).orderPurpose || '—'],
                  ].map(([l,v])=>(
                    <div key={l as string}><p className="text-xs text-text-muted mb-0.5">{l}</p><p className="text-sm font-medium text-text-body">{v}</p></div>
                  ))}
                </div>
                {(inquiry as any).destinationAddress && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-xs text-text-muted mb-1">Delivery Address</p>
                    <p className="text-sm text-text-secondary">{(inquiry as any).destinationAddress}</p>
                  </div>
                )}
                {(inquiry as any).logisticsNotes && (
                  <div className="mt-3">
                    <p className="text-xs text-text-muted mb-1">Logistics Notes</p>
                    <p className="text-sm text-text-secondary">{(inquiry as any).logisticsNotes}</p>
                  </div>
                )}
              </div>

              {/* Shipping Estimate Checklist */}
              <div className="bg-navy/5 border border-navy/15 rounded-2xl p-6">
                <h3 className="text-xs font-bold tracking-widest uppercase text-navy mb-4 flex items-center gap-2">
                  <Package className="h-4 w-4" /> Shipping Estimate Checklist
                </h3>
                <div className="flex flex-col gap-2.5">
                  {[
                    { label: 'Product type', value: inquiry.productRequired, ok: !!inquiry.productRequired },
                    { label: 'Quantity', value: inquiry.quantity, ok: !!inquiry.quantity },
                    { label: 'Packaging', value: inquiry.packagingPreference, ok: !!inquiry.packagingPreference },
                    { label: 'Destination country', value: (inquiry as any).destinationCountry, ok: !!(inquiry as any).destinationCountry },
                    { label: 'Destination city/port', value: ((inquiry as any).destinationCity || (inquiry as any).destinationPort), ok: !!(inquiry as any).destinationCity || !!(inquiry as any).destinationPort },
                    { label: 'Delivery type', value: (inquiry as any).deliveryType, ok: !!(inquiry as any).deliveryType },
                    { label: 'Shipping method', value: (inquiry as any).preferredShipping, ok: !!(inquiry as any).preferredShipping },
                  ].map(({ label, value, ok }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${ok ? 'bg-green-light' : 'bg-amber-100'}`}>
                        {ok ? <CheckCircle2 className="h-3 w-3 text-green-export" /> : <AlertCircle className="h-3 w-3 text-amber-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-medium text-text-body">{label}</span>
                        {value && <span className="text-xs text-text-muted ml-2">— {value}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : ((inquiry as any).type || 'SOURCING') === 'TRAVEL' ? (
            <>
              {/* Travel Status Card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted mb-4">Travel Logistics Status</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ['Invite Letter PU Issued', (inquiry as any).travelVisaRequired ? (inquiry.status === 'GOODS_PURCHASED' || inquiry.status === 'SHIPMENT_IN_PROGRESS' || inquiry.status === 'DELIVERED' ? '✓ PU Letter Issued' : '⌛ Processing') : '— (Not requested)'],
                    ['Interpreter Assigned', inquiry.status === 'SHIPMENT_IN_PROGRESS' || inquiry.status === 'DELIVERED' ? '✓ Assigned' : '⌛ Pending Confirmation'],
                    ['Hotel Booking Status', inquiry.status === 'SHIPMENT_IN_PROGRESS' || inquiry.status === 'DELIVERED' ? '✓ Booked' : '⌛ Pending'],
                    ['Itinerary Setup', inquiry.status === 'PAYMENT_RECEIVED' || inquiry.status === 'SOURCING_IN_PROGRESS' || inquiry.status === 'GOODS_PURCHASED' || inquiry.status === 'SHIPMENT_IN_PROGRESS' ? '✓ In Progress' : inquiry.status === 'DELIVERED' ? '✓ Completed' : '⌛ Waiting Details'],
                  ].map(([l,v])=>(
                    <div key={l as string}><p className="text-xs text-text-muted mb-0.5">{l}</p><p className="text-sm font-semibold text-text-body">{v}</p></div>
                  ))}
                </div>
              </div>

              {/* Travel Checklist */}
              <div className="bg-navy/5 border border-navy/15 rounded-2xl p-6">
                <h3 className="text-xs font-bold tracking-widest uppercase text-navy mb-4 flex items-center gap-2">
                  <Plane className="h-4 w-4" /> Travel Assistance Checklist
                </h3>
                <div className="flex flex-col gap-2.5">
                  {[
                    { label: 'Passenger name verified', value: inquiry.fullName, ok: !!inquiry.fullName },
                    { label: 'Passport number specified', value: (inquiry as any).travelPassportNumber, ok: !!(inquiry as any).travelPassportNumber },
                    { label: 'Dates and timeline logged', value: `${(inquiry as any).travelStartDate} to ${(inquiry as any).travelEndDate}`, ok: !!(inquiry as any).travelStartDate },
                    { label: 'Destination hubs confirmed', value: (inquiry as any).travelDestinationCities, ok: !!(inquiry as any).travelDestinationCities },
                    { label: 'Visa invitation checked', value: (inquiry as any).travelVisaRequired ? 'InvitePU required' : 'Standard Visitor', ok: true },
                  ].map(({ label, value, ok }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${ok ? 'bg-green-light' : 'bg-amber-100'}`}>
                        {ok ? <CheckCircle2 className="h-3 w-3 text-green-export" /> : <AlertCircle className="h-3 w-3 text-amber-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-medium text-text-body">{label}</span>
                        {value && <span className="text-xs text-text-muted ml-2">— {value}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Inspection Status Card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted mb-4">Inspection Status</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ['Auditor Scheduled', inquiry.status === 'SOURCING_IN_PROGRESS' || inquiry.status === 'GOODS_PURCHASED' || inquiry.status === 'SHIPMENT_IN_PROGRESS' || inquiry.status === 'DELIVERED' ? '✓ Inspector Assigned' : '⌛ Pending'],
                    ['Audit Date Scheduled', inquiry.status === 'GOODS_PURCHASED' || inquiry.status === 'SHIPMENT_IN_PROGRESS' || inquiry.status === 'DELIVERED' ? '✓ Scheduled' : '⌛ Coordinating with Factory'],
                    ['Report Status', inquiry.status === 'DELIVERED' ? '✓ Signed PDF Report Released' : inquiry.status === 'SHIPMENT_IN_PROGRESS' ? '⌛ Writing Audit Report' : '⌛ Awaiting Visit'],
                    ['WeChat Contact Verified', (inquiry as any).factoryContactPhone ? '✓ Available' : '⌛ No details provided'],
                  ].map(([l,v])=>(
                    <div key={l as string}><p className="text-xs text-text-muted mb-0.5">{l}</p><p className="text-sm font-semibold text-text-body">{v}</p></div>
                  ))}
                </div>
              </div>

              {/* Inspection Checklist */}
              <div className="bg-navy/5 border border-navy/15 rounded-2xl p-6">
                <h3 className="text-xs font-bold tracking-widest uppercase text-navy mb-4 flex items-center gap-2">
                  <HardHat className="h-4 w-4" /> Inspection Audit Checklist
                </h3>
                <div className="flex flex-col gap-2.5">
                  {[
                    { label: 'Factory name logged', value: (inquiry as any).factoryName, ok: !!(inquiry as any).factoryName },
                    { label: 'Factory address provided', value: (inquiry as any).factoryAddress, ok: !!(inquiry as any).factoryAddress },
                    { label: 'Factory contact name', value: (inquiry as any).factoryContactPerson || 'None', ok: !!(inquiry as any).factoryContactPerson },
                    { label: 'Audit scope confirmed', value: (inquiry as any).inspectionScope, ok: !!(inquiry as any).inspectionScope },
                  ].map(({ label, value, ok }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${ok ? 'bg-green-light' : 'bg-amber-100'}`}>
                        {ok ? <CheckCircle2 className="h-3 w-3 text-green-export" /> : <AlertCircle className="h-3 w-3 text-amber-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-medium text-text-body">{label}</span>
                        {value && <span className="text-xs text-text-muted ml-2">— {value}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Customer order history */}
          {inquiry.isReturningCustomer && inquiry.customerHistory && inquiry.customerHistory.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6 lg:col-span-2">
              <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted mb-4 flex items-center gap-2">
                <History className="h-4 w-4 text-purple-500" /> Previous Orders from {inquiry.fullName}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr className="border-b border-gray-50">
                    {['Tracking ID','Product','Status','Date',''].map(h=><th key={h} className="text-left py-2 text-xs font-semibold text-text-muted uppercase tracking-wider">{h}</th>)}
                  </tr></thead>
                  <tbody className="divide-y divide-gray-50">
                    {inquiry.customerHistory.map(prev=>(
                      <tr key={prev.id} className="hover:bg-mist/50 transition-colors">
                        <td className="py-2.5"><span className="font-mono text-xs font-semibold text-navy bg-navy/8 px-2 py-1 rounded">{prev.trackingId}</span></td>
                        <td className="py-2.5 text-sm text-text-secondary max-w-[200px] truncate pr-4">{prev.productRequired}</td>
                        <td className="py-2.5"><span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getStatusColor(prev.status as never)}`}>{getStatusLabel(prev.status as never)}</span></td>
                        <td className="py-2.5 text-xs text-text-muted">{formatDate(prev.createdAt)}</td>
                        <td className="py-2.5 text-right"><Link href={`/admin/inquiries/${prev.id}`} className="text-xs font-semibold text-navy hover:text-navy-600 transition-colors">View →</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Status History */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6 lg:col-span-2">
            <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted mb-5">Status History</h3>
            {inquiry.statusHistory.length === 0 ? <p className="text-sm text-text-muted">No status history yet.</p> : (
              <div className="relative">
                {inquiry.statusHistory.map((h, i) => (
                  <div key={h.id} className="tracking-step">
                    {i < inquiry.statusHistory.length - 1 && <div className="absolute left-[19px] top-10 bottom-0 w-0.5 bg-gray-100" />}
                    <div className={`absolute left-0 top-0 w-10 h-10 rounded-full flex items-center justify-center border-2 ${i === 0 ? 'bg-navy border-navy' : 'bg-white border-gray-200'}`}>
                      <CheckCircle2 className={`h-4 w-4 ${i === 0 ? 'text-white' : 'text-gray-300'}`} />
                    </div>
                    <div className="pt-1">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getStatusColor(h.status)}`}>{getStatusLabel(h.status)}</span>
                        {!h.visibleToBuyer && <span className="text-xs text-text-muted bg-gray-100 px-2 py-0.5 rounded-full">Internal</span>}
                      </div>
                      {h.note && <p className="text-sm text-text-secondary mt-0.5">{h.note}</p>}
                      <p className="text-xs text-text-muted mt-0.5">{formatDateTime(h.createdAt)}{h.createdBy ? ` · ${h.createdBy}` : ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── STATUS ── */}
      {activeTab === 'status' && (
        <div className="grid md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
            <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted mb-5">Update Status</h3>
            <div className="space-y-4">
              <div>
                <label className={lbl}>Status *</label>
                <div className="relative">
                  <select value={newStatus} onChange={e=>setNewStatus(e.target.value)} className={inp+" appearance-none pr-10"}>
                    {INQUIRY_STATUSES.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted pointer-events-none" />
                </div>
              </div>
              <div>
                <label className={lbl}>Status Note <span className="text-text-muted font-normal text-xs">(shown in timeline)</span></label>
                <input value={statusNote} onChange={e=>setStatusNote(e.target.value)} placeholder="e.g. Pricing verified with supplier" className={inp} />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={visibleToBuyer} onChange={e=>setVisibleToBuyer(e.target.checked)} className="w-4 h-4 rounded" />
                <span className="text-sm text-text-body">Show this update to buyer</span>
              </label>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
            <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted mb-5">Notes</h3>
            <div className="space-y-4">
              <div>
                <label className={lbl}>Admin Notes <span className="text-text-muted font-normal text-xs">(internal)</span></label>
                <textarea value={adminNotes} onChange={e=>setAdminNotes(e.target.value)} rows={3} className={inp+" resize-none"} />
              </div>
              <div>
                <label className={lbl}>Buyer-Visible Notes</label>
                <textarea value={buyerNotes} onChange={e=>setBuyerNotes(e.target.value)} rows={3} placeholder="Message shown on tracking portal..." className={inp+" resize-none"} />
              </div>
            </div>
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button onClick={handleStatusUpdate} disabled={saving}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-all disabled:opacity-60 shadow-sm focus:ring-2 focus:ring-blue-600/20">
              {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* ── INVOICE ── */}
      {activeTab === 'invoice' && (
        <div className="space-y-5">
          {inquiry.invoice ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-manrope font-bold text-base text-text-heading">{inquiry.invoice.invoiceNumber}</h3>
                  <p className="text-xs text-text-muted mt-0.5">Created {formatDate(inquiry.invoice.issueDate)}{inquiry.invoice.sentAt ? ` · Sent ${formatDate(inquiry.invoice.sentAt)}` : ''}</p>
                </div>
                <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${getPaymentStatusColor(inquiry.invoice.paymentStatus)}`}>
                  {getPaymentStatusLabel(inquiry.invoice.paymentStatus)}
                </span>
              </div>

              {/* Cost breakdown */}
              <div className="bg-mist rounded-xl p-5 mb-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-4">Cost Breakdown</h4>
                <div className="flex flex-col gap-2">
                  {(() => {
                    const invoice = inquiry.invoice;
                    if (!invoice) return null;
                    const isTravel = inquiry.type === 'TRAVEL';
                    const isInspection = inquiry.type === 'INSPECTION';
                    const getCostLabel = (key: string) => {
                      if (isTravel) {
                        switch (key) {
                          case 'unitPrice': return 'Visa & Invitation PU Letter Fee';
                          case 'packagingCost': return 'Admission / Consultation Assistance Fee';
                          case 'sourcingFee': return 'Hotel Booking & Accommodation Fee';
                          case 'inlandTransportCost': return 'Flight Booking & Transport Expense';
                          case 'shippingCost': return 'Local Tour Guide & Logistics Fee';
                          case 'otherCharges': return 'Other Relocation Expenses';
                          default: return key;
                        }
                      } else if (isInspection) {
                        switch (key) {
                          case 'unitPrice': return 'Base Factory Inspection Fee';
                          case 'packagingCost': return 'Sample Gathering & Testing Fee';
                          case 'sourcingFee': return 'Audit Report Customization Fee';
                          case 'inlandTransportCost': return 'On-site Auditor Travel Expense';
                          case 'shippingCost': return 'Administrative & Processing Fee';
                          case 'otherCharges': return 'Other Audit Outflows';
                          default: return key;
                        }
                      } else {
                        switch (key) {
                          case 'unitPrice': return 'Product Sourcing / Unit Cost';
                          case 'packagingCost': return 'Packaging / Customization Cost';
                          case 'sourcingFee': return 'SOPY a CHINA Sourcing Commission';
                          case 'inlandTransportCost': return 'Inland Chinese Transport Expense';
                          case 'shippingCost': return 'Est. Sea/Air Shipping & Freight';
                          case 'otherCharges': return 'Other Customs Clearance Charges';
                          default: return key;
                        }
                      }
                    };

                    return [
                      ['unitPrice', invoice.unitPrice],
                      ...(invoice as Record<string,unknown>).packagingCost != null ? [['packagingCost', (invoice as Record<string,unknown>).packagingCost as number]] : [],
                      ...(invoice as Record<string,unknown>).sourcingFee != null ? [['sourcingFee', (invoice as Record<string,unknown>).sourcingFee as number]] : [],
                      ...(invoice as Record<string,unknown>).inlandTransportCost != null ? [['inlandTransportCost', (invoice as Record<string,unknown>).inlandTransportCost as number]] : [],
                      ...(invoice as Record<string,unknown>).shippingCost != null ? [['shippingCost', (invoice as Record<string,unknown>).shippingCost as number]] : [],
                      ...(invoice as Record<string,unknown>).otherCharges != null ? [['otherCharges', (invoice as Record<string,unknown>).otherCharges as number]] : [],
                    ].map(([key, value]) => (
                      <div key={key as string} className="flex justify-between text-sm">
                        <span className="text-text-secondary">{getCostLabel(key as string)}</span>
                        <span className="font-medium text-text-body">{formatCurrency(value as number, invoice.currency)}</span>
                      </div>
                    ));
                  })()}
                  <div className="border-t border-gray-250 pt-2 mt-2 space-y-1">
                    <div className="flex justify-between text-sm font-semibold">
                      <span className="text-text-secondary">Subtotal</span>
                      <span className="text-text-body">{formatCurrency(inquiry.invoice.totalAmount - 1500, inquiry.invoice.currency)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-semibold text-navy">
                      <span>Platform Fee (System-generated)</span>
                      <span>{formatCurrency(1500, inquiry.invoice.currency)}</span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-navy pt-1.5 border-t border-gray-150">
                      <span>Total Amount Payable</span>
                      <span>{formatCurrency(inquiry.invoice.totalAmount, inquiry.invoice.currency)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {inquiry.invoice.shippingNotes && (
                <div className="bg-gold/8 border border-gold/20 rounded-xl p-4 mb-4">
                  <p className="text-xs font-semibold text-text-muted mb-1">Shipping Note</p>
                  <p className="text-sm text-text-secondary">{inquiry.invoice.shippingNotes}</p>
                </div>
              )}
              {inquiry.invoice.notes && (
                <div className="bg-mist rounded-xl p-4 mb-4">
                  <p className="text-xs text-text-muted mb-1">Notes</p>
                  <p className="text-sm text-text-secondary">{inquiry.invoice.notes}</p>
                </div>
              )}


              <div className="border-t border-gray-100 pt-5">
                <p className="text-sm font-semibold text-text-body mb-3">Update Payment Status</p>
                <div className="flex flex-wrap gap-2">
                  {['PENDING','PARTIALLY_PAID','PAID','OVERDUE','CANCELLED'].map(status=>(
                    <button key={status} disabled={saving || inquiry.invoice!.paymentStatus===status}
                      onClick={()=>handleUpdatePaymentStatus(status, status==='PAID')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all disabled:opacity-40 cursor-pointer ${inquiry.invoice!.paymentStatus===status ? getPaymentStatusColor(status) : 'border-gray-200 text-text-secondary hover:bg-mist'}`}>
                      {getPaymentStatusLabel(status)}{status==='PAID'?' + Email':''}
                    </button>
                  ))}
                </div>
              </div>
              <div className="border-t border-gray-100 pt-4 mt-4">
                <button onClick={handleResendInvoice} disabled={saving}
                  className="flex items-center gap-2 text-sm font-semibold text-blue-600 border border-blue-600 px-4 py-2.5 rounded-xl hover:bg-blue-50/50 transition-all focus:ring-2 focus:ring-blue-600/20">
                  <Send className="h-4 w-4" /> Resend Invoice Email
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-8">
              {!showInvoiceForm ? (
                <div className="text-center">
                  <div className="w-14 h-14 rounded-2xl bg-navy/8 flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-6 w-6 text-navy/40" />
                  </div>
                  <h3 className="font-manrope font-bold text-lg text-text-heading mb-2">No Invoice Yet</h3>
                  <p className="text-sm text-text-secondary mb-6">Create an invoice with a full cost breakdown including estimated shipping.</p>
                  <button onClick={()=>setShowInvoiceForm(true)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-all shadow-sm focus:ring-2 focus:ring-blue-600/20">
                    <Plus className="h-4 w-4" /> Create Invoice
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-manrope font-bold text-lg text-text-heading">Create Invoice</h3>
                    <button onClick={()=>setShowInvoiceForm(false)} className="text-sm text-text-muted hover:text-text-body">Cancel</button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4 mb-4">
                    <div><label className={lbl}>Buyer Name</label><input value={invoiceData.buyerName} onChange={e=>setInvoiceData(p=>({...p,buyerName:e.target.value}))} className={inp} /></div>
                    <div><label className={lbl}>Product</label><input value={invoiceData.product} onChange={e=>setInvoiceData(p=>({...p,product:e.target.value}))} className={inp} /></div>
                    <div className="sm:col-span-2"><label className={lbl}>Quantity</label><input value={invoiceData.quantity} onChange={e=>setInvoiceData(p=>({...p,quantity:e.target.value}))} className={inp} /></div>
                  </div>

                  {/* Cost breakdown inputs */}
                  <p className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">Cost Breakdown</p>
                  <div className="grid sm:grid-cols-2 gap-4 mb-4">
                    {(() => {
                      const isTravel = inquiry.type === 'TRAVEL';
                      const isInspection = inquiry.type === 'INSPECTION';
                      const costFields: Array<{label: string, key: string, readOnly?: boolean}> = isTravel ? [
                        {label:'Visa & Invitation PU Letter Fee *',key:'unitPrice'},
                        {label:'Admission / Consultation Assistance Fee',key:'packagingCost'},
                        {label:'Hotel Booking & Accommodation Fee',key:'sourcingFee'},
                        {label:'Flight Booking & Transport Expense',key:'inlandTransportCost'},
                        {label:'Local Tour Guide & Logistics Fee',key:'shippingCost'},
                        {label:'Other Relocation Expenses',key:'otherCharges'},
                      ] : isInspection ? [
                        {label:'Base Factory Inspection Fee *',key:'unitPrice'},
                        {label:'Sample Gathering & Testing Fee',key:'packagingCost'},
                        {label:'Audit Report Customization Fee',key:'sourcingFee'},
                        {label:'On-site Auditor Travel Expense',key:'inlandTransportCost'},
                        {label:'Administrative & Processing Fee',key:'shippingCost'},
                        {label:'Other Audit Outflows',key:'otherCharges'},
                      ] : [
                        {label:'Product Sourcing / Unit Cost *',key:'unitPrice'},
                        {label:'Packaging / Customization Cost',key:'packagingCost'},
                        {label:'SOPY a CHINA Sourcing Commission',key:'sourcingFee'},
                        {label:'Inland Chinese Transport Expense',key:'inlandTransportCost'},
                        {label:'Est. Sea/Air Shipping & Freight',key:'shippingCost'},
                        {label:'Other Customs Clearance Charges',key:'otherCharges'},
                      ];
                      
                      return [
                        ...costFields,
                        {label:'Total Amount (Subtotal + Service Fee) *',key:'totalAmount',readOnly:true},
                      ].map(({label,key,readOnly})=> (
                        <div key={key}>
                          <label className={lbl}>{label}</label>
                          <input type="number" step="0.01" value={(invoiceData as Record<string,unknown>)[key] as string}
                            readOnly={readOnly}
                            onChange={e=>!readOnly && setInvoiceData(p=>({...p,[key]:e.target.value}))} 
                            className={inp + (readOnly ? " bg-mist/60 text-navy font-semibold cursor-not-allowed" : "")} />
                        </div>
                      ));
                    })()}
                    <div>
                      <label className={lbl}>Due Date</label>
                      <input type="date" value={invoiceData.dueDate} onChange={e=>setInvoiceData(p=>({...p,dueDate:e.target.value}))} className={inp} />
                    </div>
                    <div>
                      <label className={lbl}>Shipping Estimate Status</label>
                      <select value={invoiceData.shippingEstimateStatus} onChange={e=>setInvoiceData(p=>({...p,shippingEstimateStatus:e.target.value}))} className={inp+" appearance-none"}>
                        <option value="estimated">Estimated (subject to change)</option>
                        <option value="confirmed">Confirmed</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className={lbl}>Shipping Notes</label>
                    <textarea value={invoiceData.shippingNotes} onChange={e=>setInvoiceData(p=>({...p,shippingNotes:e.target.value}))} rows={2} className={inp+" resize-none"} />
                  </div>
                  <div className="mb-4">
                    <label className={lbl}>Invoice Notes</label>
                    <textarea value={invoiceData.notes} onChange={e=>setInvoiceData(p=>({...p,notes:e.target.value}))} rows={2} className={inp+" resize-none"} />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer mb-5">
                    <input type="checkbox" checked={invoiceData.sendEmail} onChange={e=>setInvoiceData(p=>({...p,sendEmail:e.target.checked}))} className="w-4 h-4 rounded" />
                    <span className="text-sm text-text-body">Send invoice email to buyer immediately</span>
                  </label>
                  <div className="flex justify-end">
                    <button onClick={handleCreateInvoice} disabled={saving}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-all disabled:opacity-60 shadow-sm focus:ring-2 focus:ring-blue-600/20">
                      {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="h-4 w-4" />}
                      Create Invoice
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── SHIPMENT ── */}
      {activeTab === 'shipment' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <h3 className="font-manrope font-bold text-base text-text-heading">Shipment Updates</h3>
            <button onClick={()=>setShowShipmentForm(!showShipmentForm)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-all shadow-sm focus:ring-2 focus:ring-blue-600/20">
              <Plus className="h-4 w-4" /> Add Update
            </button>
          </div>
          {showShipmentForm && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div className="sm:col-span-2"><label className={lbl}>Title *</label><input value={shipmentData.title} onChange={e=>setShipmentData(p=>({...p,title:e.target.value}))} className={inp} /></div>
                <div className="sm:col-span-2"><label className={lbl}>Description</label><textarea value={shipmentData.description} onChange={e=>setShipmentData(p=>({...p,description:e.target.value}))} rows={2} className={inp+" resize-none"} /></div>
                <div><label className={lbl}>Location</label><input value={shipmentData.location} onChange={e=>setShipmentData(p=>({...p,location:e.target.value}))} className={inp} /></div>
                <div><label className={lbl}>Stage</label><input value={shipmentData.stage} onChange={e=>setShipmentData(p=>({...p,stage:e.target.value}))} className={inp} /></div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer mb-4">
                <input type="checkbox" checked={shipmentData.visibleToBuyer} onChange={e=>setShipmentData(p=>({...p,visibleToBuyer:e.target.checked}))} className="w-4 h-4 rounded" />
                <span className="text-sm text-text-body">Visible to buyer</span>
              </label>
              <div className="flex justify-end">
                <button onClick={handleAddShipmentUpdate} disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-all disabled:opacity-60 shadow-sm focus:ring-2 focus:ring-blue-600/20">
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Plus className="h-4 w-4" />}
                  Add Update
                </button>
              </div>
            </div>
          )}
          {inquiry.shipmentUpdates.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-8 text-center">
              <TruckIcon className="h-10 w-10 text-text-muted mx-auto mb-3 opacity-40" />
              <p className="text-sm text-text-secondary">No shipment updates yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden divide-y divide-gray-100">
              {inquiry.shipmentUpdates.map(update=>(
                <div key={update.id} className="p-5 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-navy/8 flex items-center justify-center shrink-0"><MapPin className="h-4 w-4 text-navy" /></div>
                  <div>
                    <p className="text-sm font-semibold text-text-heading mb-0.5">{update.title}</p>
                    {update.description && <p className="text-sm text-text-secondary">{update.description}</p>}
                    {update.location && <p className="text-xs text-text-muted mt-0.5">📍 {update.location}</p>}
                    <p className="text-xs text-text-muted mt-1">{formatDateTime(update.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── EVIDENCE ── */}
      {activeTab === 'evidence' && (
        <div className="space-y-5">
          {inquiry.type === 'INSPECTION' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6 mb-6">
              <h3 className="font-manrope font-bold text-base text-text-heading mb-4 flex items-center gap-2">
                <HardHat className="h-5 w-5 text-navy" /> Professional Audit Report Builder
              </h3>
              <p className="text-xs text-text-secondary mb-4">
                Fill in the verified audit data. Submitting will compile a print-optimized, branded HTML/PDF report visible to the client.
              </p>
              
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-text-body mb-1.5">Factory Name *</label>
                  <input type="text" id="report_factory_name" defaultValue={inquiry.factoryName || ''} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-body mb-1.5">Factory Address *</label>
                  <input type="text" id="report_factory_address" defaultValue={inquiry.factoryAddress || ''} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-text-body mb-1.5">Verification & Legitimacy Details</label>
                  <textarea id="report_verification" placeholder="e.g. Business license verified, registration check completed..." rows={3} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-text-body mb-1.5">Quality & Capacity Assessment</label>
                  <textarea id="report_quality" placeholder="e.g. Production line capacity verified at 5,000 units/day..." rows={3} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-text-body mb-1.5">Key Audit Findings</label>
                  <textarea id="report_findings" placeholder="e.g. Factory meets international CE standards..." rows={3} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-text-body mb-1.5">Recommendations</label>
                  <textarea id="report_recommendations" placeholder="e.g. Highly recommended for bulk batch production..." rows={3} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-text-body mb-1.5">Inspector Notes</label>
                  <textarea id="report_notes" placeholder="e.g. Sourcing coordinates verified successfully..." rows={2} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-text-body placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all" />
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    setSaving(true);
                    try {
                      const res = await fetch(`/api/admin/inquiries/${id}/report`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          factoryName: (document.getElementById('report_factory_name') as HTMLInputElement)?.value,
                          factoryAddress: (document.getElementById('report_factory_address') as HTMLInputElement)?.value,
                          verificationDetails: (document.getElementById('report_verification') as HTMLTextAreaElement)?.value,
                          qualityAssessments: (document.getElementById('report_quality') as HTMLTextAreaElement)?.value,
                          findings: (document.getElementById('report_findings') as HTMLTextAreaElement)?.value,
                          recommendations: (document.getElementById('report_recommendations') as HTMLTextAreaElement)?.value,
                          inspectorNotes: (document.getElementById('report_notes') as HTMLTextAreaElement)?.value,
                        })
                      });
                      const json = await res.json();
                      if (!res.ok) throw new Error(json.error);
                      addToast({ type: 'success', title: 'Report Generated', message: 'Branded factory report compiled and logged.' });
                      fetchInquiry();
                    } catch (err) {
                      addToast({ type: 'error', title: 'Compilation failed', message: err instanceof Error ? err.message : 'Error' });
                    } finally {
                      setSaving(false);
                    }
                  }}
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-all disabled:opacity-60 shadow-sm focus:ring-2 focus:ring-blue-600/20"
                >
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="h-4 w-4" />}
                  Generate Branded Report
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-manrope font-bold text-base text-text-heading">Evidence Files &amp; Reports</h3>
              <p className="text-xs text-text-secondary mt-0.5">Upload product photos, verification reports (PDF), or audit videos visible to the buyer.</p>
            </div>
            <button onClick={()=>evidenceFileRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-all shadow-sm focus:ring-2 focus:ring-blue-600/20">
              <Plus className="h-4 w-4" /> Add File
            </button>
            <input ref={evidenceFileRef} type="file" accept=".pdf,.doc,.docx,image/*,video/*" className="hidden" onChange={handleEvidenceFileSelect} />
          </div>

          {showEvidenceForm && pendingEvidencePreview && (
            <div className="bg-mist rounded-2xl border border-gray-200 p-5 space-y-4">
              <h4 className="font-manrope font-semibold text-sm text-text-heading">New Evidence File</h4>
              <div className="flex gap-5 items-start">
                <div className="relative rounded-xl overflow-hidden shrink-0 shadow-soft bg-white border border-gray-100 flex items-center justify-center" style={{width:140,height:100}}>
                  {pendingEvidenceFile?.type === 'application/pdf' || pendingEvidenceFile?.name.toLowerCase().endsWith('.pdf') ? (
                    <FileText className="h-10 w-10 text-navy" />
                  ) : pendingEvidenceFile?.type.startsWith('video/') || pendingEvidenceFile?.name.toLowerCase().endsWith('.mp4') || pendingEvidenceFile?.name.toLowerCase().endsWith('.webm') || pendingEvidenceFile?.name.toLowerCase().endsWith('.mov') ? (
                    <video src={pendingEvidencePreview} className="w-full h-full object-cover" />
                  ) : (
                    <Image src={pendingEvidencePreview} alt="Preview" fill className="object-cover" unoptimized />
                  )}
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <label className={lbl}>Caption <span className="text-text-muted font-normal">(optional)</span></label>
                    <input value={evidenceCaption} onChange={e=>setEvidenceCaption(e.target.value)} placeholder="e.g. Sourced Smart Home CE certificate PDF" className={inp} />
                  </div>
                  <div>
                    <label className={lbl}>Order Stage <span className="text-text-muted font-normal">(optional)</span></label>
                    <select value={evidenceStage} onChange={e=>setEvidenceStage(e.target.value)} className={inp+" appearance-none"}>
                      <option value="">No specific stage</option>
                      {INQUIRY_STATUSES.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={handleEvidenceUpload} disabled={uploadingEvidence}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-all disabled:opacity-60 shadow-sm focus:ring-2 focus:ring-blue-600/20">
                  {uploadingEvidence ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Upload className="h-4 w-4" />}
                  Upload File
                </button>
                <button onClick={()=>{setShowEvidenceForm(false);setPendingEvidenceFile(null);setPendingEvidencePreview(null);setEvidenceCaption('');setEvidenceStage('');}}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-text-secondary hover:bg-white transition-all">
                  Cancel
                </button>
              </div>
            </div>
          )}

          {evidenceImages.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-8 text-center">
              <ImageIcon className="h-10 w-10 text-text-muted mx-auto mb-3 opacity-40" />
              <p className="text-sm text-text-secondary">No evidence files yet.</p>
              <p className="text-xs text-text-muted mt-1">Upload product photos, verification PDFs, or shipping videos.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {evidenceImages.map(img=>{
                const isPdf = img.url.toLowerCase().endsWith('.pdf');
                const isVideo = img.url.toLowerCase().endsWith('.mp4') || img.url.toLowerCase().endsWith('.webm') || img.url.toLowerCase().endsWith('.mov');
                return (
                  <div key={img.id} className={`bg-white rounded-2xl border shadow-card overflow-hidden flex flex-col justify-between ${img.visibleToBuyer ? 'border-gray-100' : 'border-gray-100 opacity-70'}`}>
                    <div className="relative w-full border-b border-gray-50 flex items-center justify-center bg-gray-50" style={{aspectRatio:'4/3'}}>
                      {isPdf ? (
                        <div className="flex flex-col items-center justify-center p-4">
                          <FileText className="h-14 w-14 text-navy mb-2" />
                          <span className="text-xs font-semibold text-text-heading text-center truncate max-w-[160px]">{img.filename}</span>
                        </div>
                      ) : isVideo ? (
                        <video src={img.url} controls className="w-full h-full object-cover" />
                      ) : (
                        <Image src={img.url} alt={img.caption||'Evidence'} fill className="object-cover" unoptimized />
                      )}
                      {!img.visibleToBuyer && (
                        <div className="absolute inset-0 bg-gray-900/40 flex items-center justify-center">
                          <span className="bg-white/90 text-text-body text-xs font-semibold px-3 py-1.5 rounded-full">Hidden from buyer</span>
                        </div>
                      )}
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        {img.caption && <p className="text-sm font-medium text-text-body mb-1 leading-snug">{img.caption}</p>}
                        {img.stage && <p className="text-xs text-text-muted mb-1">Stage: <span className="text-navy font-medium">{INQUIRY_STATUSES.find(s=>s.value===img.stage)?.label||img.stage}</span></p>}
                        {isPdf && (
                          <div className="my-2">
                            <a href={img.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-600 text-white px-2.5 py-1 rounded hover:bg-blue-700 transition-colors">
                              <ExternalLink className="h-3 w-3" /> View PDF Report
                            </a>
                          </div>
                        )}
                        <p className="text-xs text-text-muted mb-3">{formatDateTime(img.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={()=>handleToggleEvidenceVisibility(img)}
                          className="flex items-center gap-1.5 text-xs font-medium text-text-secondary border border-gray-200 px-2.5 py-1.5 rounded-lg hover:bg-mist transition-all">
                          {img.visibleToBuyer ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          {img.visibleToBuyer ? 'Hide' : 'Show'}
                        </button>
                        <button onClick={()=>handleDeleteEvidence(img.id)} disabled={deletingEvidenceId===img.id}
                          className="flex items-center gap-1.5 text-xs font-medium text-red-600 border border-red-200 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-all disabled:opacity-50">
                          {deletingEvidenceId===img.id ? <div className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── EMAILS ── */}
      {activeTab === 'emails' && (
        <div className="grid md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
            <h3 className="font-manrope font-bold text-base text-text-heading mb-5">Send Email to Buyer</h3>
            <div className="space-y-4">
              <div>
                <label className={lbl}>Email Template</label>
                <select value={emailTemplate} onChange={e=>{setEmailTemplate(e.target.value);setCustomSubject('');setCustomBody('');}} className={inp+" appearance-none"}>
                  <option value="quotation_ready">📄 Quotation Ready</option>
                  <option value="invoice_sent">🧾 Invoice Sent</option>
                  <option value="payment_confirmed">✅ Payment Confirmed</option>
                  <option value="shipment_update">🚚 Shipment Update</option>
                  <option value="delivery_completed">📦 Delivery Completed</option>
                  <option value="custom">✏️ Custom Email</option>
                </select>
              </div>
              {emailTemplate !== 'custom' && (
                <div className="bg-navy/5 border border-navy/15 rounded-xl p-3.5">
                  <p className="text-xs font-semibold text-navy mb-1">
                    {emailTemplate === 'quotation_ready' && 'Quotation Ready'}
                    {emailTemplate === 'invoice_sent' && 'Invoice Sent'}
                    {emailTemplate === 'payment_confirmed' && 'Payment Confirmed'}
                    {emailTemplate === 'shipment_update' && 'Shipment Update'}
                    {emailTemplate === 'delivery_completed' && 'Delivery Completed'}
                  </p>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {emailTemplate === 'quotation_ready' && 'Notifies buyer that quotation is ready on the tracking portal.'}
                    {emailTemplate === 'invoice_sent' && (!inquiry.invoice ? '⚠️ No invoice found — create an invoice first.' : `Invoice: ${inquiry.invoice.invoiceNumber}`)}
                    {emailTemplate === 'payment_confirmed' && (!inquiry.invoice ? '⚠️ No invoice found.' : `Invoice: ${inquiry.invoice.invoiceNumber}`)}
                    {emailTemplate === 'shipment_update' && 'Sends a shipment progress update to the buyer.'}
                    {emailTemplate === 'delivery_completed' && 'Notifies buyer that delivery is complete.'}
                  </p>
                </div>
              )}
              {emailTemplate === 'shipment_update' && (
                <div>
                  <label className={lbl}>Update Title <span className="text-text-muted font-normal text-xs">(optional)</span></label>
                  <input value={customSubject} onChange={e=>setCustomSubject(e.target.value)} placeholder="e.g. Your shipment has departed Lagos" className={inp} />
                </div>
              )}
              {emailTemplate === 'custom' && (
                <>
                  <div><label className={lbl}>Subject *</label><input value={customSubject} onChange={e=>setCustomSubject(e.target.value)} placeholder="Email subject line" className={inp} /></div>
                  <div><label className={lbl}>Message *</label><textarea value={customBody} onChange={e=>setCustomBody(e.target.value)} rows={6} placeholder="Write your message..." className={inp+" resize-none"} /></div>
                </>
              )}
              <div>
                <label className={lbl}>Attach File <span className="text-text-muted font-normal">(optional - e.g. PU Letter, Admission Letter, Report PDF)</span></label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    placeholder={emailAttachmentName || "No file attached"}
                    className={inp + " flex-1 bg-mist/50"}
                  />
                  <input
                    ref={emailAttachmentInputRef}
                    type="file"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingEmailAttachment(true);
                      try {
                        const fd = new FormData();
                        fd.append('file', file);
                        fd.append('folder', 'email-attachments');
                        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
                        const json = await res.json();
                        if (!res.ok) throw new Error(json.error);
                        setEmailAttachmentUrl(json.data.url);
                        setEmailAttachmentName(file.name);
                        addToast({ type: 'success', title: 'File attached', message: `${file.name} uploaded.` });
                      } catch (err) {
                        addToast({ type: 'error', title: 'Attachment failed', message: err instanceof Error ? err.message : 'Error' });
                      } finally {
                        setUploadingEmailAttachment(false);
                      }
                    }}
                  />
                  {emailAttachmentUrl ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEmailAttachmentUrl('');
                        setEmailAttachmentName('');
                        if (emailAttachmentInputRef.current) emailAttachmentInputRef.current.value = '';
                      }}
                      className="px-3 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={uploadingEmailAttachment}
                      onClick={() => emailAttachmentInputRef.current?.click()}
                      className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold hover:bg-mist transition-colors text-text-secondary disabled:opacity-50"
                    >
                      {uploadingEmailAttachment ? <div className="w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin" /> : "Browse"}
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-mist rounded-xl p-3">
                <p className="text-xs text-text-muted">Sending to: <strong className="text-text-body">{inquiry.email}</strong> · {inquiry.fullName}</p>
              </div>
              <button onClick={handleSendEmail} disabled={sendingEmail}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-all disabled:opacity-60 shadow-sm focus:ring-2 focus:ring-blue-600/20">
                {sendingEmail ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send className="h-4 w-4" />}
                Send Email
              </button>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
            <h3 className="font-manrope font-bold text-base text-text-heading mb-5">Email History</h3>
            {inquiry.emailLogs.length === 0 ? (
              <div className="text-center py-8">
                <Mail className="h-8 w-8 text-text-muted mx-auto mb-2 opacity-40" />
                <p className="text-sm text-text-secondary">No emails sent yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {inquiry.emailLogs.map(log=>(
                  <div key={log.id} className="flex items-start gap-3 p-3 rounded-xl bg-mist">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${log.status==='sent'?'bg-green-light':'bg-red-50'}`}>
                      {log.status==='sent'?<CheckCircle2 className="h-3.5 w-3.5 text-green-export"/>:<AlertCircle className="h-3.5 w-3.5 text-red-500"/>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-text-body truncate">{log.subject}</p>
                      <p className="text-xs text-text-muted mt-0.5">{log.template} · {formatDateTime(log.createdAt)}</p>
                      {log.error && <p className="text-xs text-red-600 mt-0.5">{log.error}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
