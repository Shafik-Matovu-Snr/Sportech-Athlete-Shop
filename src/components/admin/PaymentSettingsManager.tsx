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
  RotateCcw,
  Check,
  Building,
  RefreshCw,
  Lock,
  Globe,
  Key,
  Eye,
  EyeOff,
  Sparkles,
  ListFilter,
  CheckCircle2,
  Copy,
} from 'lucide-react';
import { paymentConfigService, DEFAULT_PAYMENT_CONFIG } from '../../services/paymentConfig';
import { PaymentConfig } from '../../types';
import { pesapalService, PesaPalServerConfig } from '../../services/pesapal';

export const PaymentSettingsManager: React.FC = () => {
  const [config, setConfig] = useState<PaymentConfig>(() => paymentConfigService.getPaymentConfig());
  const [pesapalServerConfig, setPesapalServerConfig] = useState<PesaPalServerConfig | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // IPN Registration Assistant State
  const [ipnConsumerKey, setIpnConsumerKey] = useState('');
  const [ipnConsumerSecret, setIpnConsumerSecret] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [isRegisteringIpn, setIsRegisteringIpn] = useState(false);
  const [isFetchingIpns, setIsFetchingIpns] = useState(false);
  const [ipnNotice, setIpnNotice] = useState<string | null>(null);
  const [ipnError, setIpnError] = useState<string | null>(null);
  const [discoveredIpns, setDiscoveredIpns] = useState<Array<{ url: string; ipn_id: string; created_date?: string }>>([]);
  const [copiedId, setCopiedId] = useState(false);
  const [isTestingCredentials, setIsTestingCredentials] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; environment?: string } | null>(null);

  // Status check tool state
  const [testTrackingId, setTestTrackingId] = useState('');
  const [statusCheckResult, setStatusCheckResult] = useState<any>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const loadServerConfig = () => {
    pesapalService.getConfig().then((cfg) => {
      setPesapalServerConfig(cfg);
    });
  };

  useEffect(() => {
    paymentConfigService.syncFromFirestore().then((c) => setConfig(c));
    loadServerConfig();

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
      setSaveNotice('Payment gateway & merchant code configurations saved successfully!');
      setTimeout(() => setSaveNotice(null), 4000);
    } catch (err: unknown) {
      console.error('Failed to save payment settings:', err);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save payment settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Test and verify credentials without registering an IPN URL
  const handleTestCredentials = async () => {
    setIsTestingCredentials(true);
    setIpnNotice(null);
    setIpnError(null);
    setTestResult(null);

    const keyToUse = ipnConsumerKey.trim() || undefined;
    const secretToUse = ipnConsumerSecret.trim() || undefined;

    if (!keyToUse || !secretToUse) {
      setIpnError('Please enter both your Consumer Key and Consumer Secret above first to test.');
      setIsTestingCredentials(false);
      return;
    }

    try {
      const res = await pesapalService.verifyCredentials(keyToUse, secretToUse, config.pesapal.environment);
      if (res.success) {
        setTestResult({
          success: true,
          environment: res.environment,
          message: res.message || 'Credentials verified successfully! Ready to register IPN.',
        });
      } else {
        setIpnError(res.error || 'PesaPal rejected the supplied credentials.');
      }
    } catch (err: unknown) {
      setIpnError(err instanceof Error ? err.message : 'Failed to reach verification endpoint');
    } finally {
      setIsTestingCredentials(false);
    }
  };

  // Perform IPN registration directly with PesaPal API 3.0
  const handleRegisterIpn = async () => {
    setIsRegisteringIpn(true);
    setIpnNotice(null);
    setIpnError(null);

    try {
      const keyToUse = ipnConsumerKey.trim() || undefined;
      const secretToUse = ipnConsumerSecret.trim() || undefined;

      const res = await pesapalService.registerIpn(
        keyToUse,
        secretToUse,
        undefined,
        config.pesapal.environment
      );

      if (res.success && res.ipn_id) {
        const envNote =
          res.environment && res.environment !== config.pesapal.environment
            ? ` (Auto-detected & switched to ${res.environment.toUpperCase()}!)`
            : '';
        setIpnNotice(`IPN successfully registered with PesaPal${envNote}! Notification ID: ${res.ipn_id}`);
        const updatedConfig = {
          ...config,
          pesapal: {
            ...config.pesapal,
            ipnId: res.ipn_id,
            environment: (res.environment as any) || config.pesapal.environment,
            isLive: (res.environment || config.pesapal.environment) === 'production',
          },
        };
        setConfig(updatedConfig);
        await paymentConfigService.savePaymentConfig(updatedConfig);
        loadServerConfig();
      } else {
        setIpnError(
          res.error ||
            'Failed to register IPN. Please ensure your Consumer Key and Consumer Secret are correct from your PesaPal dashboard.'
        );
      }
    } catch (err: unknown) {
      setIpnError(err instanceof Error ? err.message : 'Failed to connect to PesaPal IPN registration service');
    } finally {
      setIsRegisteringIpn(false);
    }
  };

  // Fetch already existing registered IPNs from PesaPal account
  const handleFetchExistingIpns = async () => {
    setIsFetchingIpns(true);
    setIpnNotice(null);
    setIpnError(null);
    setDiscoveredIpns([]);

    try {
      const keyToUse = ipnConsumerKey.trim() || undefined;
      const secretToUse = ipnConsumerSecret.trim() || undefined;

      const res = await pesapalService.listIpns(keyToUse, secretToUse, config.pesapal.environment);
      if (res.success && res.ipns && res.ipns.length > 0) {
        setDiscoveredIpns(res.ipns);
        setIpnNotice(`Discovered ${res.ipns.length} registered IPN(s) on your PesaPal account. Click any below to apply it.`);
      } else if (res.success && (!res.ipns || res.ipns.length === 0)) {
        setIpnNotice('No existing IPNs found on your PesaPal account yet. Click "Register for IPN_ID Now" to create one!');
      } else {
        setIpnError(res.error || 'Could not query IPNs. Please verify your Consumer Key and Secret.');
      }
    } catch (err: unknown) {
      setIpnError(err instanceof Error ? err.message : 'Error fetching IPN list from PesaPal');
    } finally {
      setIsFetchingIpns(false);
    }
  };

  const handleSelectDiscoveredIpn = async (ipnId: string) => {
    const updatedConfig = {
      ...config,
      pesapal: {
        ...config.pesapal,
        ipnId,
      },
    };
    setConfig(updatedConfig);
    await paymentConfigService.savePaymentConfig(updatedConfig);
    setIpnNotice(`Selected IPN Notification ID ${ipnId} saved and active for orders!`);
    loadServerConfig();
  };

  const handleCopyIpnId = () => {
    if (!config.pesapal.ipnId) return;
    navigator.clipboard.writeText(config.pesapal.ipnId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleTestStatusQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTrackingId.trim()) return;

    setIsCheckingStatus(true);
    setStatusCheckResult(null);

    try {
      const res = await pesapalService.checkStatus(testTrackingId.trim());
      setStatusCheckResult(res);
    } catch (err: unknown) {
      setStatusCheckResult({ error: err instanceof Error ? err.message : 'Status query failed' });
    } finally {
      setIsCheckingStatus(false);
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
              Payment Gateway &amp; Merchant Code Management
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-1 max-w-xl">
            Configure PesaPal API 3.0 online checkout and manage official MTN MoMoPay and Airtel Pay merchant till codes for Sportech Innovations Ltd.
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
        {/* 1. PESAPAL API 3.0 CONFIGURATION */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#245BFF]/10 text-[#245BFF] flex items-center justify-center font-black text-base border border-blue-200">
                PP
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">PesaPal API 3.0 (Uganda · UGX)</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#245BFF] border border-blue-200">
                    MTN MoMo &amp; Airtel Money
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Official hosted payment gateway supporting automated order registration, IPN webhooks, and status verification.
                </p>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.pesapal.enabled}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    pesapal: { ...config.pesapal, enabled: e.target.checked },
                  })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#245BFF]"></div>
            </label>
          </div>

          {/* ACTIVE STATUS BANNER */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Backend Secret &amp; Credential Status</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Credentials are kept secure on the server side and never sent to browser visitors.
              </p>
            </div>
            <span
              className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 self-start sm:self-auto ${
                pesapalServerConfig?.credentialsConfigured
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}
            >
              {pesapalServerConfig?.credentialsConfigured
                ? '✓ Credentials Active on Server'
                : '⚠️ Pending Sandbox Credentials'}
            </span>
          </div>

          {/* IPN_ID REGISTRATION ASSISTANT BOX */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50/80 via-white to-indigo-50/40 border-2 border-blue-200 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#245BFF] text-white">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">
                    PesaPal IPN_ID Registration Assistant
                  </h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Register your official Instant Payment Notification URL directly with PesaPal API 3.0 to receive automated payment alerts.
                  </p>
                </div>
              </div>
              <a
                href={
                  config.pesapal.environment === 'production'
                    ? 'https://pay.pesapal.com/'
                    : 'https://cybqa.pesapal.com/'
                }
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-[#245BFF] hover:underline font-bold flex items-center gap-1 shrink-0"
              >
                <span>PesaPal Dashboard</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Environment Selector for Keys */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-blue-100">
              <span className="text-[11px] font-bold text-slate-800">Key Environment:</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      pesapal: { ...config.pesapal, environment: 'sandbox', isLive: false },
                    })
                  }
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    config.pesapal.environment === 'sandbox'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  🧪 Sandbox (cybqa.pesapal.com)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      pesapal: { ...config.pesapal, environment: 'production', isLive: true },
                    })
                  }
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    config.pesapal.environment === 'production'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  🚀 Live Production (pay.pesapal.com)
                </button>
              </div>
            </div>

            {/* Credential Inputs for Registration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1 mb-1">
                  <Key className="w-3 h-3 text-[#245BFF]" />
                  <span>PesaPal Consumer Key *</span>
                </label>
                <input
                  type="text"
                  value={ipnConsumerKey}
                  onChange={(e) => setIpnConsumerKey(e.target.value)}
                  placeholder="Paste Consumer Key from PesaPal"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-[#245BFF] bg-white font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1">
                    <Lock className="w-3 h-3 text-[#245BFF]" />
                    <span>PesaPal Consumer Secret *</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSecret(!showSecret)}
                    className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-0.5 cursor-pointer"
                  >
                    {showSecret ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    <span>{showSecret ? 'Hide' : 'Show'}</span>
                  </button>
                </label>
                <input
                  type={showSecret ? 'text' : 'password'}
                  value={ipnConsumerSecret}
                  onChange={(e) => setIpnConsumerSecret(e.target.value)}
                  placeholder="Paste Consumer Secret from PesaPal"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-[#245BFF] bg-white font-mono"
                />
              </div>
            </div>

            {/* Verified Public Webhook URL */}
            <div className="p-3 rounded-xl bg-white/90 border border-blue-100 text-[11px] space-y-1">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#245BFF]" />
                <span>Your Public IPN Webhook Endpoint (PesaPal will call this on payment completion):</span>
              </div>
              <div className="font-mono text-slate-700 break-all bg-slate-50 p-2 rounded border border-slate-200">
                {pesapalServerConfig?.ipnUrl || `${window.location.origin}/api/pesapal/ipn`}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleTestCredentials}
                disabled={isTestingCredentials || isRegisteringIpn}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50 transition-all"
              >
                {isTestingCredentials ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    <span>Testing Credentials...</span>
                  </>
                ) : (
                  <>
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    <span>Test Credentials</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRegisterIpn}
                disabled={isRegisteringIpn || isTestingCredentials}
                className="px-4 py-2.5 rounded-xl bg-[#245BFF] hover:bg-[#1d4ed8] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
              >
                {isRegisteringIpn ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Registering with PesaPal...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Register for IPN_ID Now</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleFetchExistingIpns}
                disabled={isFetchingIpns || isTestingCredentials}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
              >
                {isFetchingIpns ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#245BFF]" />
                    <span>Checking PesaPal...</span>
                  </>
                ) : (
                  <>
                    <ListFilter className="w-3.5 h-3.5 text-[#245BFF]" />
                    <span>Fetch Existing IPN IDs</span>
                  </>
                )}
              </button>
            </div>

            {/* Test Credentials Success Result */}
            {testResult && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-900 flex items-start gap-2 shadow-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-bold text-emerald-800">{testResult.message}</div>
                  <div className="text-[11px] font-normal text-emerald-700">
                    Your Consumer Key and Secret are authentic and accepted by PesaPal. You can now click <strong>"Register for IPN_ID Now"</strong> to activate automated notifications.
                  </div>
                </div>
              </div>
            )}

            {/* Feedback Notifications */}
            {ipnNotice && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span>{ipnNotice}</span>
                  {config.pesapal.ipnId && (
                    <div className="font-mono text-[11px] text-emerald-950 bg-white/70 p-1.5 rounded border border-emerald-200 flex items-center justify-between">
                      <span>Active IPN ID: <strong>{config.pesapal.ipnId}</strong></span>
                      <button
                        type="button"
                        onClick={handleCopyIpnId}
                        className="text-[10px] text-[#245BFF] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        {copiedId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {ipnError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-2">
                <div className="flex items-start gap-2 font-bold text-rose-800">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{ipnError}</span>
                </div>

                {(ipnError.includes('invalid_consumer_key_or_secret') || ipnError.includes('rejected')) && (
                  <div className="p-3 rounded-lg bg-white/80 border border-rose-200 space-y-1.5 text-[11px] text-slate-700">
                    <div className="font-bold text-slate-900 flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Troubleshooting Checklist:</span>
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                      <li>
                        <strong>Sandbox vs Production mismatch:</strong> If your PesaPal account was created on <span className="font-mono text-slate-800">cybqa.pesapal.com</span>, toggle <strong>Sandbox</strong> above. If created on <span className="font-mono text-slate-800">pay.pesapal.com</span>, toggle <strong>Live Production</strong>.
                      </li>
                      <li>
                        <strong>API Consumer Key vs Login Password:</strong> In your PesaPal merchant portal, go to <strong>Settings / Integrations $\rightarrow$ API Credentials</strong> and copy the generated <strong>Consumer Key</strong> and <strong>Consumer Secret</strong>. Do not use your personal portal login password.
                      </li>
                      <li>
                        <strong>Key completeness:</strong> Make sure no extra characters or labels (such as "Key:" or spaces) are included when pasting.
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Discovered IPNs Selection */}
            {discoveredIpns.length > 0 && (
              <div className="p-3 rounded-xl bg-white border border-blue-200 space-y-2">
                <div className="text-xs font-bold text-slate-800">Select an existing IPN from your account:</div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {discoveredIpns.map((ipn) => (
                    <div
                      key={ipn.ipn_id}
                      onClick={() => handleSelectDiscoveredIpn(ipn.ipn_id)}
                      className={`p-2.5 rounded-lg border text-xs cursor-pointer flex items-center justify-between transition-colors ${
                        config.pesapal.ipnId === ipn.ipn_id
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="space-y-0.5 truncate pr-2">
                        <div className="font-mono text-[11px]">{ipn.ipn_id}</div>
                        <div className="text-[10px] text-slate-500 truncate">{ipn.url}</div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-[#245BFF] font-bold shrink-0">
                        {config.pesapal.ipnId === ipn.ipn_id ? '✓ Selected' : 'Use this IPN'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ENVIRONMENT TOGGLE & MANUAL IPN ID FIELD */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                PesaPal Environment
              </label>
              <select
                value={config.pesapal.environment || 'sandbox'}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    pesapal: {
                      ...config.pesapal,
                      environment: e.target.value as 'sandbox' | 'production',
                      isLive: e.target.value === 'production',
                    },
                  })
                }
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#245BFF] bg-white font-semibold"
              >
                <option value="sandbox">Sandbox (https://cybqa.pesapal.com/pesapalv3)</option>
                <option value="production">Production (https://pay.pesapal.com/v3)</option>
              </select>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Sandbox is the default test environment for development.
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Active IPN Notification ID
              </label>
              <input
                type="text"
                value={config.pesapal.ipnId || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    pesapal: { ...config.pesapal, ipnId: e.target.value },
                  })
                }
                placeholder="e.g. e44630da-e075-4560-a292-..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#245BFF] bg-white font-mono"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Automatically filled when registered above, or paste an existing ID.
              </span>
            </div>
          </div>
        </div>

        {/* 2. DIRECT MERCHANT CODE SETTINGS (MTN MOMOPAY & AIRTEL PAY) */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-black text-base border border-amber-200">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Option 1: Direct Merchant Code (Till Payments)
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    MTN &amp; Airtel Verified
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Allows customers to dial USSD codes on their phone, transfer directly to your merchant code, and submit their transaction reference.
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
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-amber-950">MTN MoMoPay Till (*165*3#)</span>
                <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded">MTN Uganda</span>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">MTN Merchant Code *</label>
                <input
                  type="text"
                  required
                  value={config.directMoMo.mtnMerchantCode}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      directMoMo: { ...config.directMoMo, mtnMerchantCode: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-amber-300 focus:outline-hidden focus:border-amber-500 bg-white font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Account Display Name</label>
                <input
                  type="text"
                  value={config.directMoMo.mtnAccountName}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      directMoMo: { ...config.directMoMo, mtnAccountName: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-amber-300 focus:outline-hidden focus:border-amber-500 bg-white"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-red-50/50 border border-red-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-red-950">Airtel Pay Till (*185*9#)</span>
                <span className="text-[10px] font-bold bg-red-200 text-red-900 px-1.5 py-0.5 rounded">Airtel Uganda</span>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Airtel Merchant Code *</label>
                <input
                  type="text"
                  required
                  value={config.directMoMo.airtelMerchantCode}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      directMoMo: { ...config.directMoMo, airtelMerchantCode: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-red-300 focus:outline-hidden focus:border-red-500 bg-white font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Account Display Name</label>
                <input
                  type="text"
                  value={config.directMoMo.airtelAccountName}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      directMoMo: { ...config.directMoMo, airtelAccountName: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-red-300 focus:outline-hidden focus:border-red-500 bg-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Instructions for Customers</label>
            <textarea
              rows={2}
              value={config.directMoMo.instructions}
              onChange={(e) =>
                setConfig({
                  ...config,
                  directMoMo: { ...config.directMoMo, instructions: e.target.value },
                })
              }
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#245BFF] bg-white"
            />
          </div>
        </div>

        {/* 3. TRANSACTION STATUS INSPECTOR */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#245BFF]" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              PesaPal Live Transaction Verification Tool
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Authoritatively query PesaPal API 3.0 to inspect any order tracking ID and verify payment completion.
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              value={testTrackingId}
              onChange={(e) => setTestTrackingId(e.target.value)}
              placeholder="Enter PesaPal Order Tracking ID (e.g. 5d5a7b8e-...)"
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 font-mono"
            />
            <button
              type="button"
              onClick={handleTestStatusQuery}
              disabled={isCheckingStatus}
              className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {isCheckingStatus ? 'Querying...' : 'Query Status'}
            </button>
          </div>

          {statusCheckResult && (
            <pre className="p-3 bg-slate-900 text-slate-100 rounded-xl text-[11px] overflow-x-auto font-mono">
              {JSON.stringify(statusCheckResult, null, 2)}
            </pre>
          )}
        </div>

        {/* SAVE BUTTON */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-[#245BFF] hover:bg-[#1d4ed8] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Saving to Database...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save Payment Settings</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
