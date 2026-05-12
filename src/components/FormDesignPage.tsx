import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, Bold, ChevronDown, Eye, EyeOff, Italic, Link, List, ListOrdered, Loader2, Maximize, Shield, Strikethrough, Underline, X } from 'lucide-react';
import { banks } from '../data/creditCards';
import {
  authAPI,
  clearStoredAdminToken,
  getStoredAdminToken,
  setStoredAdminToken,
} from '../services/api';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
}

interface AdminUserShape {
  name: string;
  email: string;
  role: 'super-admin' | 'team-member';
}
const EXTRA_BANK_OPTIONS = [
  'CSB Bank',
  'Capital Small Finance Bank',
  'Bank of Baroda',
  'Punjab National Bank (PNB)',
  'HSBC Bank',
  'City Union Bank',
  'Yes Bank',
  'Tamilnad Mercantile Bank',
  'Equitas Small Finance Bank',
  'American Express (Amex)',
  'IndusInd Bank',
  'IDBI Bank',
  'Bank of India',
  'Indian Bank',
  'Standard Chartered Bank',
  'RBL Bank',
  'Bank of Maharashtra',
  'J&K Bank (Jammu & Kashmir Bank)',
  'State Bank of India (SBI)',
  'SBM Bank India',
  'Dhanalaxmi Bank',
  'Citibank',
  'South Indian Bank',
  'Union Bank of India',
  'Axis Bank',
  'HDFC Bank',
  'Kotak Mahindra Bank',
  'AU Small Finance Bank',
  'Indian Overseas Bank',
  'Federal Bank',
  'Utkarsh Small Finance Bank',
  'ICICI Bank',
  'Karur Vysya Bank',
  'DBS Bank India',
  'Canara Bank',
  'IDFC First Bank',
] as const;
const FORM_API_BASE =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:5000/api'
    : '/api';

export default function FormDesignPage({ onNavigate }: Readonly<Props>) {
  const [authStatus, setAuthStatus] = useState<'loading' | 'unauthenticated' | 'authenticated'>('loading');
  const [currentUser, setCurrentUser] = useState<AdminUserShape | null>(null);
  const [loginError, setLoginError] = useState('');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const [showBankCollection, setShowBankCollection] = useState(false);
  const [selectedBank, setSelectedBank] = useState('');
  const [bankSearch, setBankSearch] = useState('');
  const [showNetworkCollection, setShowNetworkCollection] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState('');
  const [networkSearch, setNetworkSearch] = useState('');
  const [activeTieUp, setActiveTieUp] = useState<'active' | 'not-active'>('active');

  const networkOptions = ['Visa', 'RuPay', 'Mastercard', 'American Express', 'Diners'];

  const handleBankSelect = (bankName: string) => {
    setSelectedBank(bankName);
    setShowBankCollection(false);
    setBankSearch('');
  };

  const handleNetworkSelect = (networkName: string) => {
    setSelectedNetwork(networkName);
    setShowNetworkCollection(false);
    setNetworkSearch('');
  };

  const toggleBankCollection = () => {
    setShowBankCollection((prev) => !prev);
    setShowNetworkCollection(false);
  };

  const toggleNetworkCollection = () => {
    setShowNetworkCollection((prev) => !prev);
    setShowBankCollection(false);
  };

  const bankOptions = Array.from(new Set([...banks.map((bank) => bank.name), ...EXTRA_BANK_OPTIONS])).sort((a, b) =>
    a.localeCompare(b, 'en', { sensitivity: 'base' })
  );
  const networkOptionsSorted = [...networkOptions].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
  const filteredBanks = bankOptions.filter((bankName) => bankName.toLowerCase().includes(bankSearch.toLowerCase()));
  const filteredNetworks = networkOptionsSorted.filter((network) => network.toLowerCase().includes(networkSearch.toLowerCase()));

  useEffect(() => {
    const bootstrap = async () => {
      const token = getStoredAdminToken();
      if (!token) {
        setAuthStatus('unauthenticated');
        return;
      }
      try {
        const me = await authAPI.me();
        if (me.success && me.data) {
          setCurrentUser({ name: me.data.name, email: me.data.email, role: me.data.role });
          setAuthStatus('authenticated');
        } else {
          clearStoredAdminToken();
          setAuthStatus('unauthenticated');
        }
      } catch {
        clearStoredAdminToken();
        setAuthStatus('unauthenticated');
      }
    };
    void bootstrap();
  }, []);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError('');
    setLoginSubmitting(true);
    try {
      const res = await authAPI.login(loginForm.email.trim(), loginForm.password);
      if (!res.success || !res.data) {
        setLoginError(res.error || 'Login failed');
        return;
      }
      setStoredAdminToken(res.data.token);
      setCurrentUser({ name: res.data.user.name, email: res.data.user.email, role: res.data.user.role });
      setAuthStatus('authenticated');
      setLoginForm({ email: '', password: '' });
    } catch (e) {
      setLoginError(e instanceof Error ? e.message : 'Unable to log in');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // ignore
    }
    clearStoredAdminToken();
    setCurrentUser(null);
    setAuthStatus('unauthenticated');
  };

  const getEditorHtml = (id: string) => {
    const element = document.getElementById(id);
    return element?.innerHTML?.trim() || '';
  };

  const getInputValue = (id: string) => {
    const element = document.getElementById(id) as HTMLInputElement | null;
    return element?.value?.trim() || '';
  };

  const openInputLink = (inputId: string) => {
    const raw = getInputValue(inputId);
    if (!raw) {
      globalThis.alert('Enter a URL first.');
      return;
    }
    const href = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    globalThis.open(href, '_blank', 'noopener,noreferrer');
  };

  const handleSubmitForm = async () => {
    setSubmitStatus('saving');
    setSubmitMessage('');

    const payload = {
      name: getInputValue('card-name'),
      descriptionHtml: getEditorHtml('description'),
      bank: selectedBank,
      network: selectedNetwork,
      applyUrl: getInputValue('apply-url'),
      activeTieUp,
      tieUpUrl: activeTieUp === 'active' ? getInputValue('tie-up-url') : '',
      keyHighlightsHtml: getEditorHtml('key-highlights'),
      prosConsHtml: getEditorHtml('pros-cons'),
      annualFee: getInputValue('annual-fee'),
      rewardRate: getInputValue('reward-rate'),
      welcomeBonus: getInputValue('welcome-bonus'),
      loungeAccess: getInputValue('lounge-access'),
      feesChargesHtml: getEditorHtml('fees-charges'),
      documentsRequiredHtml: getEditorHtml('documents-required'),
      eligibilityCriteriaHtml: getEditorHtml('eligibility-criteria'),
    };

    try {
      const token = getStoredAdminToken();
      const response = await fetch(`${FORM_API_BASE}/form-design-submissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (response.status === 401) {
        clearStoredAdminToken();
        setAuthStatus('unauthenticated');
        throw new Error('Your admin session expired. Please sign in again.');
      }

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to save form data');
      }

      setSubmitStatus('success');
      setSubmitMessage('Form data saved to MongoDB successfully.');
      globalThis.alert('Data successfully stored.');
    } catch (error) {
      setSubmitStatus('error');
      setSubmitMessage(error instanceof Error ? error.message : 'Failed to save form data.');
      globalThis.alert("Data can't store.");
    }
  };

  if (authStatus === 'loading') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary-600" />
        <p className="text-sm text-gray-600">Checking admin session...</p>
      </div>
    );
  }

  if (authStatus === 'unauthenticated') {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-xl">
          <div className="mb-5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              ← Back to Admin
            </button>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50">
              <Shield className="h-6 w-6 text-primary-600" />
            </div>
          </div>

          <h1 className="mb-2 text-2xl font-extrabold text-gray-900">Card Form — Admin Sign In</h1>
          <p className="mb-6 text-sm text-gray-500">
            This page is restricted to admins. Sign in with your CreditCardHunt admin credentials.
          </p>

          {loginError && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="form-login-email" className="mb-1 block text-sm font-medium text-gray-700">Email</label>
              <input
                id="form-login-email"
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="admin@creditcardhunt.in"
                autoComplete="email"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label htmlFor="form-login-password" className="mb-1 block text-sm font-medium text-gray-700">Password</label>
              <div className="relative">
                <input
                  id="form-login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 pr-12 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800 disabled:opacity-60"
            >
              {loginSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {loginSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          onClick={() => onNavigate('admin')}
          className="text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          ← Back to Admin
        </button>
        <button
          type="button"
          onClick={() => onNavigate('blog-design')}
          className="rounded-xl border border-primary-200 bg-primary-50 px-4 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-100"
        >
          Go to Blog Form →
        </button>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-gray-900">Card Details Form</h1>
          <div className="flex items-center gap-3">
            {currentUser && (
              <div className="text-right text-xs text-gray-500">
                <p className="font-semibold text-gray-700">{currentUser.name}</p>
                <p>{currentUser.email}</p>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="space-y-7">
          <FormField
            label="Name"
            fieldId="card-name"
            value=""
            helper="Credit Card Name"
          />

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <RichTextEditor id="description" placeholder="Enter description..." minHeightClass="min-h-[180px]" />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Bank</span>
                <button
                  type="button"
                  onClick={toggleBankCollection}
                  className="text-sm text-primary-600 underline-offset-2 hover:underline"
                >
                  Open Banks Collection
                </button>
              </div>
              <SelectChip
                value={selectedBank}
                short={selectedBank ? selectedBank.charAt(0).toUpperCase() : ''}
                onClear={() => setSelectedBank('')}
                onToggle={toggleBankCollection}
                searchValue={bankSearch}
                onSearchChange={(value) => {
                  setBankSearch(value);
                  setShowBankCollection(true);
                }}
                searchPlaceholder="Search bank..."
              />
              {showBankCollection && (
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                  <div className="max-h-52 overflow-y-auto">
                    {filteredBanks.map((bankName) => (
                      <button
                        key={bankName}
                        type="button"
                        onClick={() => handleBankSelect(bankName)}
                        className="flex w-full items-center justify-between border-b border-gray-100 px-3 py-2.5 text-left last:border-b-0 hover:bg-gray-50"
                      >
                        <span className="text-sm text-gray-800">{bankName}</span>
                      </button>
                    ))}
                    {!filteredBanks.length && (
                      <p className="px-3 py-3 text-sm text-gray-500">No bank found.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Network</span>
                <button
                  type="button"
                  onClick={toggleNetworkCollection}
                  className="text-sm text-primary-600 underline-offset-2 hover:underline"
                >
                  Open Networks Collection
                </button>
              </div>
              <SelectChip
                value={selectedNetwork}
                short={selectedNetwork ? selectedNetwork.charAt(0).toUpperCase() : ''}
                onClear={() => setSelectedNetwork('')}
                onToggle={toggleNetworkCollection}
                searchValue={networkSearch}
                onSearchChange={(value) => {
                  setNetworkSearch(value);
                  setShowNetworkCollection(true);
                }}
                searchPlaceholder="Search network..."
              />
              {showNetworkCollection && (
                <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                  <div className="max-h-52 overflow-y-auto">
                    {filteredNetworks.map((network) => (
                      <button
                        key={network}
                        type="button"
                        onClick={() => handleNetworkSelect(network)}
                        className="flex w-full items-center justify-between border-b border-gray-100 px-3 py-2.5 text-left last:border-b-0 hover:bg-gray-50"
                      >
                        <span className="text-sm text-gray-800">{network}</span>
                      </button>
                    ))}
                    {!filteredNetworks.length && (
                      <p className="px-3 py-3 text-sm text-gray-500">No network found.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="apply-url" className="text-sm font-medium text-gray-700">Apply URL <span className="text-red-500">*</span></label>
              <button
                type="button"
                onClick={() => openInputLink('apply-url')}
                className="text-sm text-primary-600 underline-offset-2 hover:underline"
              >
                Open Link
              </button>
            </div>
            <input
              id="apply-url"
              defaultValue=""
              placeholder="Enter apply URL"
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-gray-700">Active Tie-Up</span>
            <div role="radiogroup" aria-label="Active Tie-Up" className="flex flex-wrap gap-3">
              <label
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                  activeTieUp === 'active'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="active-tie-up"
                  value="active"
                  checked={activeTieUp === 'active'}
                  onChange={() => setActiveTieUp('active')}
                  className="h-4 w-4 cursor-pointer accent-emerald-600"
                />
                <span>Active</span>
              </label>
              <label
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                  activeTieUp === 'not-active'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="active-tie-up"
                  value="not-active"
                  checked={activeTieUp === 'not-active'}
                  onChange={() => setActiveTieUp('not-active')}
                  className="h-4 w-4 cursor-pointer accent-red-600"
                />
                <span>Not Active</span>
              </label>
            </div>
            {activeTieUp === 'active' && (
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="tie-up-url" className="text-sm font-medium text-gray-700">
                    Tie-up URL link <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => openInputLink('tie-up-url')}
                    className="text-sm text-primary-600 underline-offset-2 hover:underline"
                  >
                    Open Link
                  </button>
                </div>
                <input
                  id="tie-up-url"
                  type="url"
                  inputMode="url"
                  placeholder="https://example.com/tie-up"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
                <p className="mt-1.5 text-xs text-gray-500">Shown only when tie-up is active. Enter the partner tie-up landing page URL.</p>
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 pt-7">
            <h2 className="mb-4 text-base font-semibold text-gray-900">More Details</h2>
          </div>

          <div>
            <label htmlFor="key-highlights" className="block text-sm font-medium text-gray-700 mb-2">Key Highlights</label>
            <RichTextEditor id="key-highlights" placeholder="Enter key highlights..." minHeightClass="min-h-[180px]" />
          </div>

          <div>
            <label htmlFor="pros-cons" className="block text-sm font-medium text-gray-700 mb-2">Pros & Cons</label>
            <RichTextEditor id="pros-cons" placeholder="Enter pros and cons..." minHeightClass="min-h-[260px]" />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => insertIconToEditor('pros-cons', '✅ ')}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                Add Pro ✅
              </button>
              <button
                type="button"
                onClick={() => insertIconToEditor('pros-cons', '❌ ')}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Add Con ❌
              </button>
            </div>
            <p className="mt-1.5 text-xs text-gray-500">Separated by emoji&apos;s Pro - ✅ | Cons - ❌</p>
          </div>

          <FormField
            label="Annual Fee"
            fieldId="annual-fee"
            value=""
            helper="e.g. ₹12,500 + GST"
          />

          <FormField
            label="Reward Rate"
            fieldId="reward-rate"
            value=""
            helper="e.g. 5 Reward Points per ₹150"
          />

          <FormField
            label="Welcome Bonus"
            fieldId="welcome-bonus"
            value=""
            helper="e.g. 12,500 Reward Points"
          />

          <FormField
            label="Lounge Access"
            fieldId="lounge-access"
            value=""
            helper="e.g. Unlimited domestic & international"
          />

          <div className="border-t border-gray-100 pt-7">
            <h2 className="mb-4 text-base font-semibold text-gray-900">Eligibility & Charges</h2>
          </div>

          <div>
            <label htmlFor="fees-charges" className="block text-sm font-medium text-gray-700 mb-2">Fees & Charges</label>
            <RichTextEditor id="fees-charges" placeholder="Enter fees and charges..." minHeightClass="min-h-[200px]" />
          </div>

          <div>
            <label htmlFor="documents-required" className="block text-sm font-medium text-gray-700 mb-2">Documents Required</label>
            <RichTextEditor id="documents-required" placeholder="Enter documents required..." minHeightClass="min-h-[170px]" />
          </div>

          <div>
            <label htmlFor="eligibility-criteria" className="block text-sm font-medium text-gray-700 mb-2">Eligibility Criteria</label>
            <RichTextEditor id="eligibility-criteria" placeholder="Enter eligibility criteria..." minHeightClass="min-h-[170px]" />
          </div>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={handleSubmitForm}
              disabled={submitStatus === 'saving'}
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800"
            >
              {submitStatus === 'saving' ? 'Saving...' : 'Submit'}
            </button>
          </div>
          {submitStatus !== 'idle' && (
            <p className={`text-center text-sm ${submitStatus === 'success' ? 'text-emerald-600' : submitStatus === 'error' ? 'text-red-600' : 'text-gray-600'}`}>
              {submitMessage || (submitStatus === 'saving' ? 'Saving form data...' : '')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function FormField({ label, fieldId, value, helper }: Readonly<{ label: string; fieldId: string; value: string; helper: string }>) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-gray-700">{label}</span>
      <input
        id={fieldId}
        defaultValue={value}
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
      />
      <span className="mt-1.5 block text-xs text-gray-500">{helper}</span>
    </label>
  );
}

function RichTextEditor({
  id,
  placeholder,
  minHeightClass,
}: Readonly<{ id: string; placeholder: string; minHeightClass: string }>) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [activeStates, setActiveStates] = useState({
    bold: false,
    italic: false,
    underline: false,
    paragraph: true,
    unorderedList: false,
    orderedList: false,
    strike: false,
  });

  const syncActiveStates = () => {
    const selection = globalThis.getSelection();
    if (!selection || !editorRef.current?.contains(selection.anchorNode)) return;

    const formatValue = String(document.queryCommandValue('formatBlock') || '').toLowerCase();
    setActiveStates({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      paragraph: formatValue.includes('p'),
      unorderedList: document.queryCommandState('insertUnorderedList'),
      orderedList: document.queryCommandState('insertOrderedList'),
      strike: document.queryCommandState('strikeThrough'),
    });
  };

  const runCommand = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    syncActiveStates();
  };

  const applyParagraph = () => {
    editorRef.current?.focus();
    document.execCommand('formatBlock', false, 'p');
    syncActiveStates();
  };

  const addLink = () => {
    const link = globalThis.prompt('Enter URL');
    if (link) {
      runCommand('createLink', link);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-2">
        <ToolbarButton active={activeStates.bold} icon={<Bold className="h-4 w-4" />} onClick={() => runCommand('bold')} />
        <ToolbarButton active={activeStates.italic} icon={<Italic className="h-4 w-4" />} onClick={() => runCommand('italic')} />
        <ToolbarButton active={activeStates.underline} icon={<Underline className="h-4 w-4" />} onClick={() => runCommand('underline')} />
        <span className="mx-1 h-5 w-px bg-gray-200" />
        <ToolbarButton active={activeStates.paragraph} text="P2" onClick={applyParagraph} />
        <span className="mx-1 h-5 w-px bg-gray-200" />
        <ToolbarButton active={activeStates.unorderedList} icon={<List className="h-4 w-4" />} onClick={() => runCommand('insertUnorderedList')} />
        <ToolbarButton active={activeStates.orderedList} icon={<ListOrdered className="h-4 w-4" />} onClick={() => runCommand('insertOrderedList')} />
        <ToolbarButton icon={<Link className="h-4 w-4" />} onClick={addLink} />
        <div className="ml-auto flex items-center gap-1">
          <ToolbarButton active={activeStates.strike} icon={<Strikethrough className="h-4 w-4" />} onClick={() => runCommand('strikeThrough')} />
          <ToolbarButton icon={<Maximize className="h-4 w-4" />} onClick={() => editorRef.current?.focus()} />
        </div>
      </div>
      <div
        id={id}
        ref={editorRef}
        contentEditable
        aria-label={placeholder}
        data-placeholder={placeholder}
        className={`editor-content w-full bg-white px-4 py-3 text-sm text-gray-800 focus:outline-none [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 ${minHeightClass}`}
        onFocus={syncActiveStates}
        onKeyUp={syncActiveStates}
        onMouseUp={syncActiveStates}
      />
    </div>
  );
}

function insertIconToEditor(editorId: string, iconText: string) {
  const editor = document.getElementById(editorId);
  if (!editor) return;

  editor.focus();
  document.execCommand('insertText', false, iconText);
}

function ToolbarButton({
  icon,
  text,
  active,
  onClick,
}: Readonly<{ icon?: ReactNode; text?: string; active?: boolean; onClick?: () => void }>) {
  return (
    <button
      type="button"
      onMouseDown={(event) => {
        event.preventDefault();
        onClick?.();
      }}
      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-semibold transition ${
        active ? 'bg-gray-900 text-white hover:bg-black' : 'text-gray-700 hover:bg-gray-200'
      }`}
    >
      {icon || text}
    </button>
  );
}

function SelectChip({
  value,
  short,
  onClear,
  onToggle,
  searchValue,
  onSearchChange,
  searchPlaceholder,
}: Readonly<{
  value: string;
  short: string;
  onClear?: () => void;
  onToggle?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
}>) {
  return (
    <div className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-left">
      <span className="flex items-center gap-2">
        {short ? (
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-xs font-semibold text-white">
            {short}
          </span>
        ) : null}
        {onSearchChange ? (
          <input
            value={searchValue ?? ''}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder || 'Search...'}
            className="w-full min-w-0 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
          />
        ) : (
          <span className="text-sm text-gray-800">{value || 'Select option'}</span>
        )}
      </span>
      <span className="flex items-center gap-2 text-gray-400">
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gray-100"
          aria-label="Clear selection"
        >
          <X className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={onToggle}
          className="inline-flex h-5 w-5 items-center justify-center"
          aria-label="Toggle collection"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </span>
    </div>
  );
}
