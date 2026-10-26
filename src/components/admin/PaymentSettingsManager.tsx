import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Smartphone,
  ShieldCheck,
  Zap,
  Save,
  CheckCircle,
  ExternalLink,
  HelpCircle,
  AlertCircle,
  Banknote,
  RotateCcw,
  Check,
  Building,
} from 'lucide-react';
import { paymentConfigService, DEFAULT_PAYMENT_CONFIG } from '../../services/paymentConfig';
import { PaymentConfig } from '../../types';

export const PaymentSettingsManager: React.FC = () => {
  const [config, setConfig] = useState<PaymentConfig>(() => paymentConfigService.getPaymentConfig());
  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    paymentConfigService.syncFromFirestore().then((c) => setConfig(c));
    const handleSync = () => setConfig(paymentConfigService.getPaymentConfig());
    window.addEventListener('sportech_payment_config_updated', handleSync);
    return () => window.removeEventListener('sportech_payment_config_updated', handleSync);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveNotice(null);
    setErrorMessage(null);

    try {
      await paymentConfigService.savePaymentConfig(config);
      setSaveNotice('Electronic payment & merchant settlement settings saved successfully to Firestore!');
      setTimeout(() => setSaveNotice(null), 4000);
    } catch (err: unknown) {
      console.error('Failed to save payment settings:', err);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save payment settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setConfig(DEFAULT_PAYMENT_CONFIG);
  };

  return (
    <div className="p-6 space-y-8 max-w-4xl mx-auto text-left">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50/50 to-white border border-blue-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#245BFF] text-white">
              <CreditCard className="w-5 h-5" />
            </span>
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              Electronic Payments &amp; Merchant Settlement
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-1 max-w-xl">
            Configure how customers transfer real funds from their MTN MoMo, Airtel Money, or bank cards directly into your merchant balance and Ugandan bank account.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {saveNotice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2 animate-in fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800 flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. FLUTTERWAVE GATEWAY SETTINGS */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#245BFF]/10 text-[#245BFF] flex items-center justify-center font-black text-base border border-blue-200">
                FW
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">Flutterwave Automated Gateway</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#245BFF] border border-blue-200">
                    MTN MoMo · Airtel · Visa · Mastercard
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sends instant USSD prompts to Ugandan phones and auto-deposits funds to your Ugandan bank account.
                </p>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.flutterwave.enabled}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    flutterwave: { ...config.flutterwave, enabled: e.target.checked },
                  })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#245BFF]" />
            </label>
          </div>

          {config.flutterwave.enabled && (
            <div className="space-y-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Environment Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          flutterwave: { ...config.flutterwave, isLive: false },
                        })
                      }
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        !config.flutterwave.isLive
                          ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      🧪 Sandbox (Test Mode)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          flutterwave: { ...config.flutterwave, isLive: true },
                        })
                      }
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        config.flutterwave.isLive
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-300 shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      🚀 Live (Real Money UGX)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Flutterwave Public Key ({config.flutterwave.isLive ? 'Live Key' : 'Test Key'})
                  </label>
                  <input
                    type="text"
                    value={config.flutterwave.publicKey}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        flutterwave: { ...config.flutterwave, publicKey: e.target.value },
                      })
                    }
                    placeholder={
                      config.flutterwave.isLive ? 'FLWPUBK-xxxxxxxxxxxxxxxxxxxxxxxx-X' : 'FLWPUBK_TEST-xxxxxxxxxxxxxxxx-X'
                    }
                    className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl p-2.5 text-xs font-mono text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Find this on your Flutterwave Dashboard under <strong>Settings &gt; API Keys</strong>.
                  </p>
                </div>
              </div>

              {/* Step-by-Step Payout Connection Box */}
              <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-200/80 text-xs text-slate-700 space-y-2">
                <div className="font-bold text-[#245BFF] flex items-center gap-1.5">
                  <Building className="w-4 h-4" />
                  <span>How funds settle into your Ugandan Bank or MoMo Account:</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  When customers pay using Flutterwave, UGX funds are collected into your Flutterwave merchant balance. On your{' '}
                  <a
                    href="https://flutterwave.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#245BFF] font-bold underline inline-flex items-center gap-0.5"
                  >
                    flutterwave.com
                    <ExternalLink className="w-3 h-3" />
                  </a>{' '}
                  account under <strong>Payouts &gt; Settlement Accounts</strong>, add your Stanbic, Centenary, Absa, DFCU, or MTN MoMo Business line. Flutterwave automatically settles your sales directly to your account.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 2. DIRECT MTN MOMOPAY & AIRTEL PAY TILL */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center font-black text-base border border-amber-200">
                <Smartphone className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">Direct MTN &amp; Airtel Merchant Tills</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    *165*3# &amp; *185*9#
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Allows customers to dial your official MTN MoMoPay or Airtel Money till number directly.
                </p>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.directMoMo.enabled}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    directMoMo: { ...config.directMoMo, enabled: e.target.checked },
                  })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
            </label>
          </div>

          {config.directMoMo.enabled && (
            <div className="space-y-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* MTN MoMoPay */}
                <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200 space-y-3">
                  <div className="font-bold text-xs text-amber-950 flex items-center justify-between">
                    <span>MTN MoMoPay Till (*165*3#)</span>
                    <span className="text-[10px] bg-amber-200/80 px-2 py-0.5 rounded text-amber-950">Yellow MoMo</span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      MTN Merchant Till Code
                    </label>
                    <input
                      type="text"
                      value={config.directMoMo.mtnMerchantCode}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          directMoMo: { ...config.directMoMo, mtnMerchantCode: e.target.value },
                        })
                      }
                      placeholder="e.g. 129841"
                      className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Registered Store Name on Till
                    </label>
                    <input
                      type="text"
                      value={config.directMoMo.mtnAccountName}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          directMoMo: { ...config.directMoMo, mtnAccountName: e.target.value },
                        })
                      }
                      placeholder="SPORTECH ATHLETE SHOP"
                      className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Airtel Money Pay */}
                <div className="p-4 rounded-xl bg-red-50/30 border border-red-200 space-y-3">
                  <div className="font-bold text-xs text-red-950 flex items-center justify-between">
                    <span>Airtel Money Pay (*185*9#)</span>
                    <span className="text-[10px] bg-red-100 px-2 py-0.5 rounded text-red-900">Airtel Red</span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Airtel Merchant Code
                    </label>
                    <input
                      type="text"
                      value={config.directMoMo.airtelMerchantCode}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          directMoMo: { ...config.directMoMo, airtelMerchantCode: e.target.value },
                        })
                      }
                      placeholder="e.g. 592819"
                      className="w-full bg-white border border-red-300 rounded-lg p-2 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Registered Store Name on Till
                    </label>
                    <input
                      type="text"
                      value={config.directMoMo.airtelAccountName}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          directMoMo: { ...config.directMoMo, airtelAccountName: e.target.value },
                        })
                      }
                      placeholder="SPORTECH ATHLETE SHOP"
                      className="w-full bg-white border border-red-300 rounded-lg p-2 text-xs text-slate-900 focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. CASH ON DELIVERY TOGGLE */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-black border border-emerald-200">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Cash on Delivery (Kampala Central)</h3>
              <p className="text-xs text-slate-500">
                Allow local Kampala athletes to pay cash directly to the Lugogo courier upon delivery.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={config.codEnabled}
              onChange={(e) => setConfig({ ...config, codEnabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
          </label>
        </div>

        {/* Save Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-blue-500/25 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving to Firestore...' : 'Save Payment & Settlement Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
