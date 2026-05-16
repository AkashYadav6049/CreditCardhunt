import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Loader2, Sparkles, X } from 'lucide-react';
import { API_BASE_URL } from '../services/api';
import { INDIAN_CITIES } from '../data/indianCities';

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

/** Indian states for campaign lead form (order as provided). */
const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function HomeCampaignPopup({ open, onClose }: Readonly<Props>) {
  const [campaign, setCampaign] = useState<CampaignPayload | null>(null);
  const [loading, setLoading] = useState(false);

  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadError, setLeadError] = useState('');

  const loadCampaign = useCallback(async () => {
    setCampaign(null);
    setLoading(true);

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
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/campaign-popup`);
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
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    void loadCampaign();
  }, [open, loadCampaign]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    globalThis.addEventListener('keydown', onKey);
    return () => globalThis.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleApplyNow = () => {
    if (!campaign || !campaign.campaignActive) return;
    const href = normalizeHref(campaign.applyUrl || campaign.tieUpUrl);
    if (href) {
      globalThis.open(href, '_blank', 'noopener,noreferrer');
    }
    onClose();
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError('');
    setLeadSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/campaign-popup/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          contactNumber,
          salaryRange,
          cityState: `${city.trim()}, ${stateName}`.trim(),
          source: 'apply-now-popup',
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
      setCity('');
      setStateName('');
      globalThis.alert(okText);
      onClose();
    } catch (err) {
      setLeadError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLeadSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="campaign-popup-title"
        className="pointer-events-auto relative z-10 w-full max-w-md max-h-[85vh] overflow-y-auto rounded-3xl border border-gray-100 bg-white shadow-2xl ring-2 ring-primary-500/30"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50 hover:text-gray-800"
          aria-label="Close"
          title="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {loading || !campaign ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 p-8 pt-14">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" aria-hidden />
            <p className="text-sm text-gray-600">Loading offer…</p>
          </div>
        ) : campaign.campaignActive ? (
          <div className="p-4 pt-14">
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
          <div className="p-4 pt-14">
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
                  City
                </label>
                <select
                  id="campaign-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  autoComplete="address-level2"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="">Select city</option>
                  {INDIAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="campaign-state" className="mb-1 block text-sm font-medium text-gray-700">
                  State
                </label>
                <select
                  id="campaign-state"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  required
                  autoComplete="address-level1"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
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
