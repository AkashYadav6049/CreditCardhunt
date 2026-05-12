import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, ExternalLink, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';

const API_BASE =
  typeof globalThis.window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(globalThis.window.location.hostname)
    ? 'http://localhost:5000/api'
    : '/api';

const SESSION_HIDDEN_KEY = 'cch_home_campaign_popup_hidden';

interface CampaignActivePayload {
  campaignActive: true;
  tieUpUrl: string;
  applyUrl: string;
  cardName: string;
}

interface CampaignInactivePayload {
  campaignActive: false;
}

type CampaignPayload = CampaignActivePayload | CampaignInactivePayload;

function normalizeHref(url: string) {
  const t = url.trim();
  if (!t) return '';
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

interface Props {
  /** When true, this component may show the home campaign popup (once per session until dismissed or lead submitted). */
  show: boolean;
}

export default function HomeCampaignPopup({ show }: Readonly<Props>) {
  const [campaign, setCampaign] = useState<CampaignPayload | null>(null);
  const [hidden, setHiddenState] = useState<boolean>(() => {
    try {
      return globalThis.sessionStorage.getItem(SESSION_HIDDEN_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [cityState, setCityState] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadError, setLeadError] = useState('');

  const setHidden = useCallback((next: boolean) => {
    setHiddenState(next);
    try {
      if (next) {
        globalThis.sessionStorage.setItem(SESSION_HIDDEN_KEY, '1');
      } else {
        globalThis.sessionStorage.removeItem(SESSION_HIDDEN_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const loadCampaign = useCallback(async () => {
    setCampaign(null);

    let forceInactive = false;
    let forceActive = false;
    try {
      const params = new URLSearchParams(globalThis.window.location.search);
      const flag = (params.get('campaign') || '').toLowerCase();
      if (flag === 'inactive' || flag === 'not-active' || params.get('leadform') === '1') {
        forceInactive = true;
      } else if (flag === 'active') {
        forceActive = true;
      }
    } catch {
      // ignore URL parse issues
    }

    if (forceInactive) {
      setCampaign({ campaignActive: false });
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/campaign-popup`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to load campaign');
      }
      if (forceActive && !json.data?.campaignActive) {
        setCampaign({
          campaignActive: true,
          tieUpUrl: 'https://example.com/tie-up',
          applyUrl: 'https://example.com/apply',
          cardName: 'Preview Tie-up',
        });
        return;
      }
      setCampaign(json.data as CampaignPayload);
    } catch {
      setCampaign({ campaignActive: false });
    }
  }, []);

  useEffect(() => {
    if (!show) return;
    void loadCampaign();
  }, [show, loadCampaign]);

  useEffect(() => {
    if (!show || hidden) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHidden(true);
    };
    globalThis.addEventListener('keydown', onKey);
    return () => globalThis.removeEventListener('keydown', onKey);
  }, [show, hidden, setHidden]);

  const handleApplyNow = () => {
    if (!campaign || !campaign.campaignActive) return;
    const href = normalizeHref(campaign.applyUrl || campaign.tieUpUrl);
    if (href) {
      globalThis.open(href, '_blank', 'noopener,noreferrer');
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError('');
    setLeadSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/campaign-popup/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          contactNumber,
          salaryRange,
          cityState,
          source: 'home-campaign-popup',
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Submission failed');
      }
      const okText =
        json.message ||
        'Your detail successfully submitted. We will find best credit card for your range.';
      setFullName('');
      setContactNumber('');
      setSalaryRange('');
      setCityState('');
      globalThis.alert(okText);
      setHidden(true);
    } catch (err) {
      setLeadError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLeadSubmitting(false);
    }
  };

  if (!show || !campaign) return null;

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        title="Show offers"
        aria-label="Show offers"
        className="fixed left-0 top-1/2 z-[100] flex -translate-y-1/2 items-center gap-2 rounded-r-2xl bg-gradient-to-r from-primary-600 to-primary-700 py-3 pl-3 pr-4 text-sm font-bold text-white shadow-2xl ring-1 ring-primary-700/40 transition hover:from-primary-700 hover:to-primary-800"
      >
        <Eye className="h-4 w-4" />
        <span className="hidden sm:inline">Show</span>
        <ChevronRight className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div
      className="fixed inset-y-0 left-0 z-[100] flex items-center pl-4 md:pl-8"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby="campaign-popup-title"
        style={{
          width: '19%',
          minWidth: 280,
          minHeight: '10%',
          maxHeight: '85vh',
        }}
        className="pointer-events-auto relative overflow-y-auto rounded-3xl border border-gray-100 bg-white shadow-2xl ring-2 ring-primary-500/30"
      >
        <button
          type="button"
          onClick={() => setHidden(true)}
          className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-gray-800"
          aria-label="Hide"
          title="Hide"
        >
          <EyeOff className="h-3.5 w-3.5" />
          Hide
        </button>

        {campaign.campaignActive ? (
          <div className="p-4 pt-9">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50">
              <Sparkles className="h-6 w-6 text-emerald-600" />
            </div>
            <h2 id="campaign-popup-title" className="text-xl font-extrabold text-gray-900">
              Tie-up offer live
            </h2>
            {campaign.cardName ? (
              <p className="mt-1 text-sm text-gray-600">{campaign.cardName}</p>
            ) : (
              <p className="mt-1 text-sm text-gray-600">A partner tie-up is active right now.</p>
            )}

            <div className="mt-5 rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Tie-up URL</p>
              <a
                href={normalizeHref(campaign.tieUpUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 flex items-start gap-2 break-all text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                {campaign.tieUpUrl}
                <ExternalLink className="mt-0.5 h-4 w-4 flex-shrink-0" />
              </a>
            </div>

            <button
              type="button"
              onClick={handleApplyNow}
              className="mt-6 w-full rounded-2xl bg-gradient-to-r from-primary-600 to-primary-700 py-3.5 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800"
            >
              Apply Now
            </button>
          </div>
        ) : (
          <div className="p-4 pt-9">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50">
              <Sparkles className="h-6 w-6 text-amber-600" />
            </div>
            <h2 id="campaign-popup-title" className="text-xl font-extrabold text-gray-900">
              Find your best card
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Our tie-up campaign is not active right now. Share a few details and we will help you pick the right card.
            </p>

            <form onSubmit={handleLeadSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="campaign-full-name" className="mb-1 block text-sm font-medium text-gray-700">
                  Full name
                </label>
                <input
                  id="campaign-full-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  autoComplete="name"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <div>
                <label htmlFor="campaign-contact" className="mb-1 block text-sm font-medium text-gray-700">
                  Contact number
                </label>
                <input
                  id="campaign-contact"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <div>
                <label htmlFor="campaign-salary" className="mb-1 block text-sm font-medium text-gray-700">
                  Salary range
                </label>
                <select
                  id="campaign-salary"
                  value={salaryRange}
                  onChange={(e) => setSalaryRange(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="">Select range</option>
                  <option value="Below ₹3 Lakh">Below ₹3 Lakh</option>
                  <option value="₹3 Lakh – ₹6 Lakh">₹3 Lakh – ₹6 Lakh</option>
                  <option value="₹6 Lakh – ₹10 Lakh">₹6 Lakh – ₹10 Lakh</option>
                  <option value="₹10 Lakh – ₹20 Lakh">₹10 Lakh – ₹20 Lakh</option>
                  <option value="Above ₹20 Lakh">Above ₹20 Lakh</option>
                </select>
              </div>
              <div>
                <label htmlFor="campaign-city" className="mb-1 block text-sm font-medium text-gray-700">
                  City &amp; state
                </label>
                <input
                  id="campaign-city"
                  value={cityState}
                  onChange={(e) => setCityState(e.target.value)}
                  required
                  placeholder="e.g. Mumbai, Maharashtra"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>

              {leadError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{leadError}</div>
              )}

              <button
                type="submit"
                disabled={leadSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary-600 to-primary-700 py-3.5 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800 disabled:opacity-60"
              >
                {leadSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
