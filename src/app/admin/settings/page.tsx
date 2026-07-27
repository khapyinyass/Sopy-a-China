// src/app/admin/settings/page.tsx
'use client';
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Save, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface SettingItem {
  key: string;
  value: string;
  label: string;
  hint?: string;
}

const defaultSettings: SettingItem[] = [
  { key: 'company_name', value: 'SOPY a CHINA', label: 'Company Name' },
  { key: 'company_email', value: 'hello.sopyachina@gmail.com', label: 'Company Email', hint: 'Public contact email' },
  { key: 'company_whatsapp', value: '+86 139 5795 8888', label: 'WhatsApp Business Number', hint: 'e.g. +86 139 5795 8888' },
  { key: 'company_address', value: 'Shenzhen, China', label: 'Company Address' },
  { key: 'payment_gateway', value: 'paystack', label: 'Active Payment Gateway', hint: 'Configure which gateway coordinates automated client checkouts' },
  { key: 'partner_profit_percentage', value: '15', label: 'Partner Profit Share (%)', hint: 'Percentage of sourcing commissions allocated to local partners' },
  { key: 'company_profit_percentage', value: '85', label: 'Company Profit Share (%)', hint: 'Percentage of sourcing commissions allocated to SOPY a CHINA' },
];

export default function SettingsPage() {
  const { addToast } = useToast();
  const [settings, setSettings] = useState<SettingItem[]>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [adminInfo, setAdminInfo] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    // Fetch current admin profile
    fetch('/api/admin/me')
      .then(r => r.json())
      .then(json => {
        if (json.success) setAdminInfo(json.data);
      });

    // Fetch persisted settings from the database
    async function loadSettings() {
      try {
        const res = await fetch('/api/admin/settings');
        const json = await res.json();
        if (json.success && json.data) {
          const dbMap = json.data;
          setSettings(prev =>
              prev.map(item => ({
                ...item,
                value: dbMap[item.key] !== undefined ? dbMap[item.key] : item.value,
              }))
          );
        }
      } catch (err) {
        addToast({ type: 'error', title: 'Load Failed', message: 'Could not load platform settings.' });
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [addToast]);

  const updateSetting = (key: string, value: string) => {
    setSettings(prev => prev.map(s => s.key === key ? { ...s, value } : s));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        settings: settings.map(s => ({ key: s.key, value: s.value })),
      };
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save settings');

      setSaved(true);
      addToast({ type: 'success', title: 'Settings Saved', message: 'Platform config updated successfully.' });
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      addToast({ type: 'error', title: 'Save Failed', message: err instanceof Error ? err.message : 'Failed to save.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="font-manrope font-bold text-2xl text-text-heading flex items-center gap-2">
          <Settings className="h-6 w-6 text-navy" />
          Settings
        </h1>
        <p className="text-sm text-text-secondary mt-1">Manage platform settings and company information.</p>
      </div>

      {/* Admin info */}
      {adminInfo && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-card p-6"
        >
          <h2 className="font-manrope font-bold text-base text-text-heading mb-4">Account</h2>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-navy flex items-center justify-center">
              <span className="font-manrope font-bold text-white text-lg">
                {adminInfo.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-semibold text-text-heading">{adminInfo.name}</p>
              <p className="text-sm text-text-secondary">{adminInfo.email}</p>
              <span className="inline-block mt-1 text-xs font-medium bg-navy/10 text-navy px-2.5 py-0.5 rounded-full">
                Administrator
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Company settings */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl border border-gray-100 shadow-card p-6"
      >
        <h2 className="font-manrope font-bold text-base text-text-heading mb-5">Company Information</h2>
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <div className="w-6 h-6 border-2 border-navy border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {settings.map((setting) => (
              <div key={setting.key}>
                <label className="block text-xs font-semibold text-text-body mb-1.5">{setting.label}</label>
                {setting.key === 'payment_gateway' ? (
                  <select
                    value={setting.value}
                    onChange={(e) => updateSetting(setting.key, e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-text-body focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all bg-white appearance-none"
                  >
                    <option value="paystack">Paystack</option>
                    <option value="flutterwave">Flutterwave</option>
                  </select>
                ) : (
                  <input
                    value={setting.value}
                    onChange={(e) => updateSetting(setting.key, e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-text-body focus:outline-none focus:ring-2 focus:ring-navy/15 focus:border-navy/40 transition-all bg-white"
                  />
                )}
                {setting.hint && (
                  <p className="mt-1 text-xs text-text-muted">{setting.hint}</p>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <Info className="h-3.5 w-3.5 shrink-0 text-navy" />
            Settings are used dynamically in email templates and invoices.
          </div>
          <Button onClick={handleSave} loading={saving} disabled={loading} variant="primary" size="sm" className="h-10 px-5">
            {saved ? (
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" /> Saved</span>
            ) : (
              <span className="flex items-center gap-1.5"><Save className="h-4 w-4" /> Save Settings</span>
            )}
          </Button>
        </div>
      </motion.div>

      {/* Platform info */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-navy rounded-2xl p-6"
      >
        <h2 className="font-manrope font-bold text-base text-white mb-4">Platform</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: 'Platform', value: 'SOPY a CHINA' },
            { label: 'Version', value: '1.0.0' },
            { label: 'Environment', value: process.env.NODE_ENV || 'development' },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-white/50 mb-0.5">{label}</p>
              <p className="text-sm font-semibold text-white">{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-white/10">
          <p className="text-xs text-white/40">
            Admin panel for internal use only. For technical support, contact your system administrator.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
