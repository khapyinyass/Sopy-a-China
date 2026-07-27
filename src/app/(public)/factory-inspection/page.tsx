// src/app/(public)/factory-inspection/page.tsx
'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inspectionInquirySchema, type InspectionInquiryData } from '@/lib/validators';
import { COUNTRIES } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import {
  CheckCircle2, Copy, ArrowRight, MessageCircle, Mail, Globe,
  Search, ClipboardCheck, AlertCircle, ShieldCheck, Factory, Clipboard, HardHat,
  Upload, FileText, Trash2
} from 'lucide-react';

function SectionHeading({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      <div className="w-7 h-7 rounded-lg bg-navy/8 flex items-center justify-center shrink-0">
        <Icon className="h-3.5 w-3.5 text-navy" />
      </div>
      <h3 className="text-xs font-bold tracking-widest uppercase text-text-muted">{title}</h3>
    </div>
  );
}

export default function FactoryInspectionPage() {
  const [submitted, setSubmitted] = useState(false);
  const [trackingId, setTrackingId] = useState('');
  const [copied, setCopied] = useState(false);
  const [serverError, setServerError] = useState('');

  // Public Uploader State
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{ url: string; originalName: string; type: string }[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting }, reset } = useForm<InspectionInquiryData>({
    resolver: zodResolver(inspectionInquirySchema),
    defaultValues: {
      termsAccepted: false,
      inspectionScope: 'BASIC',
      country: 'Nigeria',
      inspectionUploadedDocs: []
    },
  });
  const termsAccepted = watch('termsAccepted');

  useEffect(() => {
    if (submitted) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [submitted]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setUploading(true);
    setServerError('');
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      fd.append('folder', 'inspection-specs');

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Upload failed');

      const newFile = {
        url: json.data.url,
        originalName: json.data.originalName,
        type: selectedFile.type
      };

      const updatedList = [...uploadedFiles, newFile];
      setUploadedFiles(updatedList);
      setValue('inspectionUploadedDocs', updatedList.map(f => f.url));
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'File upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeUploadedFile = (index: number) => {
    const updatedList = uploadedFiles.filter((_, i) => i !== index);
    setUploadedFiles(updatedList);
    setValue('inspectionUploadedDocs', updatedList.map(f => f.url));
  };

  const onSubmit = async (data: InspectionInquiryData) => {
    setServerError('');
    try {
      const payload = {
        ...data,
        type: 'INSPECTION',
      };
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Submission failed');
      setTrackingId(json.data.trackingId);
      setSubmitted(true);
      setUploadedFiles([]);
      reset();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'An error occurred. Please try again.');
    }
  };

  const copyTrackingId = () => {
    navigator.clipboard.writeText(trackingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scopeOptions = [
    { value: 'BASIC', label: 'Basic Supplier Verification (Legitimacy & License check)' },
    { value: 'FULL', label: 'Full Factory Audit (Quality, Machinery, & Capacity assessment)' },
    { value: 'CUSTOM', label: 'Custom Production Line Audit & Container Loading Inspection' },
  ];

  if (submitted) {
    return (
      <div className="min-h-screen bg-mist flex items-center justify-center pt-24 pb-16 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-lg w-full"
        >
          <div className="bg-white rounded-3xl shadow-large border border-gray-100 overflow-hidden">
            <div className="bg-green-export px-8 py-6 text-center">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="h-9 w-9 text-white" />
              </div>
              <h1 className="font-manrope font-bold text-[26px] text-white leading-tight">Inspection Requested</h1>
              <p className="text-white/80 text-[15px] mt-1">Our on-site inspection team will coordinate the audit details.</p>
            </div>
            <div className="p-8 text-center">
              <div className="bg-mist rounded-2xl border border-gray-200 p-7 mb-6">
                <p className="text-xs font-semibold tracking-widest uppercase text-text-muted mb-3">Your Tracking ID</p>
                <p className="font-manrope font-bold text-[32px] text-navy tracking-[0.12em] mb-4">{trackingId}</p>
                <button onClick={copyTrackingId} className="inline-flex items-center gap-2 text-[14px] font-medium text-navy border border-navy/20 px-4 py-2 rounded-lg hover:bg-navy/5 transition-colors">
                  <Copy className="h-4 w-4" />
                  {copied ? '✓ Copied!' : 'Copy Tracking ID'}
                </button>
              </div>
              <div className="bg-gold/8 border border-gold/20 rounded-xl p-4 mb-7 text-left">
                <p className="text-[14px] font-semibold text-text-heading mb-1 flex items-center gap-1.5">
                  <span className="text-gold">⚠</span> Save your Tracking ID
                </p>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  Use it any time on our Tracking page to check audit progress and download PDF inspection reports & media logs.
                  A confirmation email has also been sent to your inbox.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href={`/tracking?id=${trackingId}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-navy text-white font-semibold text-[15px] hover:bg-navy-600 transition-all">
                  <Search className="h-4 w-4" /> Track Inspection
                </Link>
                <Link href="/"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-gray-100 text-text-body font-medium text-[15px] hover:bg-mist transition-all">
                  Return to Home
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <section className="bg-navy pt-28 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy/95 to-[#1A3A6B]" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-4">Supplier Verification</p>
            <h1 className="font-manrope font-bold text-white leading-tight mb-4" style={{ fontSize: 'clamp(32px, 5vw, 52px)' }}>
              Factory Inspections & Audits
            </h1>
            <p className="text-white/65 text-[17px] leading-relaxed">
              Verify Chinese manufacturers before sending payments. Our localized quality control teams perform comprehensive,
              on-site factory audits and send complete digital checklists, photos, and high-definition videos.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="bg-mist py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-28 space-y-5">
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-card">
                  <h3 className="font-manrope font-bold text-[16px] text-text-heading mb-4">Quality & Trust</h3>
                  <div className="flex flex-col gap-4">
                    {[
                      { icon: ShieldCheck, text: 'Validate factory business license, certificates, and direct registration.' },
                      { icon: HardHat, text: 'Inspect production lines, warehouse capacity, and machinery.' },
                      { icon: Clipboard, text: 'Deliver detailed PDF report with verified AQL sample metrics.' },
                      { icon: CheckCircle2, text: 'Release verified photos and videos of physical facility and packaging.' },
                    ].map(({ icon: Icon, text }, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-7 h-7 rounded-lg bg-navy/8 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="h-3.5 w-3.5 text-navy" />
                        </div>
                        <p className="text-[14px] text-text-secondary leading-relaxed">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-navy/5 rounded-xl p-4 border border-navy/10">
                  <p className="text-xs font-semibold text-navy mb-1.5 uppercase tracking-wider">Localized Auditing</p>
                  <p className="text-[13px] text-text-secondary leading-relaxed">
                    By employing local professional auditors in main hubs like Guangdong, Zhejiang, and Jiangsu,
                    we guarantee fast 48-hour turnarounds with zero travel surcharges.
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-card">
                  <h3 className="font-manrope font-bold text-[16px] text-text-heading mb-4">Direct Support</h3>
                  <div className="flex flex-col gap-3">
                    <a href="mailto:hello.sopyachina@gmail.com" className="flex items-center gap-2.5 text-[14px] text-text-secondary hover:text-navy transition-colors">
                      <Mail className="h-4 w-4 text-gold" />hello.sopyachina@gmail.com
                    </a>
                    <a href="https://wa.me/8613957958888" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-[14px] text-text-secondary hover:text-navy transition-colors">
                      <MessageCircle className="h-4 w-4 text-gold" />WhatsApp: +86 139 5795 8888
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-3xl border border-gray-100 shadow-card overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-100">
                  <h2 className="font-manrope font-bold text-[22px] text-text-heading">Factory Inspection Request Form</h2>
                  <p className="text-[14px] text-text-secondary mt-1">
                    Fill in the factory details. Fields marked <span className="text-gold font-medium">*</span> are required.
                  </p>
                </div>

                <div className="p-8 space-y-10">
                  {/* Contact Info */}
                  <div>
                    <SectionHeading icon={Mail} title="Your Contact Details" />
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Input label="Full Name" placeholder="Your full name" required error={errors.fullName?.message} {...register('fullName')} />
                      <Input label="Company Name" placeholder="Your registered company name" {...register('companyName')} />
                      <Input label="Email Address" type="email" placeholder="your@email.com" required error={errors.email?.message} {...register('email')} />
                      <Input label="WhatsApp Number" type="tel" placeholder="+234 80 0000 0000" hint="Include country code (e.g. +234)" required error={errors.whatsapp?.message} {...register('whatsapp')} />
                    </div>
                  </div>

                  <div className="border-t border-gray-100" />

                  {/* Factory Details */}
                  <div>
                    <SectionHeading icon={Factory} title="Factory Details to Inspect" />
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="sm:col-span-2">
                        <Input label="Factory / Supplier Name" placeholder="e.g. Shenzhen Smart-Tech Electronics Co., Ltd." required error={errors.factoryName?.message} {...register('factoryName')} />
                      </div>
                      <div className="sm:col-span-2">
                        <Input label="Factory Address" placeholder="Detailed street address and province in China" required error={errors.factoryAddress?.message} {...register('factoryAddress')} />
                      </div>
                      <Input label="Factory Contact Person" placeholder="Name of contact (optional)" {...register('factoryContactPerson')} />
                      <Input label="Factory Contact Phone" placeholder="WeChat/Phone number (optional)" {...register('factoryContactPhone')} />
                      
                      <div className="sm:col-span-2">
                        <Select label="Inspection Scope" placeholder="Select inspection type" options={scopeOptions} required error={errors.inspectionScope?.message} {...register('inspectionScope')} />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100" />

                  {/* File Upload Section */}
                  <div>
                    <SectionHeading icon={Upload} title="Audit Specifications / Checklist Upload" />
                    <p className="text-[13px] text-text-secondary mb-4 leading-relaxed">
                      If you have specific product checklists, technical specification documents, testing guides, or reference drawings, please upload them here.
                    </p>

                    <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center bg-mist hover:bg-mist/80 transition-colors cursor-pointer"
                      onClick={() => !uploading && fileInputRef.current?.click()}
                    >
                      <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf,.doc,.docx,image/*,video/*" />
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-navy/5 flex items-center justify-center text-navy mb-1">
                          <Upload className="h-5 w-5" />
                        </div>
                        {uploading ? (
                          <p className="text-[14px] font-medium text-navy animate-pulse">Uploading file...</p>
                        ) : (
                          <>
                            <p className="text-[14px] font-semibold text-text-heading">Click to upload specifications</p>
                            <p className="text-[12px] text-text-muted">PDF, Word, Images, or Videos (Max 25MB)</p>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Uploaded Files List */}
                    {uploadedFiles.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {uploadedFiles.map((file, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-white border border-gray-150 rounded-xl">
                            <div className="flex items-center gap-2.5 truncate">
                              <div className="w-8 h-8 rounded-lg bg-navy/5 flex items-center justify-center shrink-0">
                                <FileText className="h-4 w-4 text-navy" />
                              </div>
                              <span className="text-[13px] font-medium text-text-body truncate">{file.originalName}</span>
                            </div>
                            <button type="button" onClick={() => removeUploadedFile(idx)} className="text-text-muted hover:text-red-600 transition-colors p-1">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-100" />

                  {/* Notes & Terms */}
                  <div>
                    <SectionHeading icon={ClipboardCheck} title="Inspection Checklist & Details" />
                    <div className="space-y-6">
                      <Textarea label="Required checks or product specs to verify" placeholder="e.g. Verify product dimensions, check weight, inspect electrical safety marks, confirm raw material stock, or test battery functionality." rows={4} error={errors.additionalNotes?.message} {...register('additionalNotes')} />
                      
                      <div className="bg-mist border border-gray-100 rounded-xl p-5">
                        <label className="flex items-start gap-3.5 cursor-pointer">
                          <input type="checkbox" required className="h-5 w-5 rounded border-gray-300 text-navy focus:ring-navy mt-0.5" {...register('termsAccepted')} />
                          <span className="text-[14px] text-text-secondary leading-relaxed">
                            I understand that factory inspections require direct authorization or communication with the manufacturer to organize on-site visits, and the finalized report is for quality reference purposes.
                            <span className="text-gold font-bold ml-1">*</span>
                          </span>
                        </label>
                        {errors.termsAccepted && <p className="text-xs text-red-600 mt-1">{errors.termsAccepted.message}</p>}
                      </div>
                    </div>
                  </div>

                  {serverError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 flex items-center gap-3">
                      <AlertCircle className="h-5 w-5 shrink-0" />
                      <span className="text-sm font-medium">{serverError}</span>
                    </div>
                  )}

                  <div className="pt-2">
                    <Button type="submit" disabled={isSubmitting || !termsAccepted || uploading} className="w-full sm:w-auto h-12 px-8 text-[15px] font-semibold flex items-center justify-center gap-2">
                      {isSubmitting ? (
                        <>Submitting...</>
                      ) : (
                        <>
                          Request Factory Inspection <ArrowRight className="h-4.5 w-4.5" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
