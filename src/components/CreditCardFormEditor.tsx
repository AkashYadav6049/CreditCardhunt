import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { Bold, ChevronDown, Italic, Link, List, ListOrdered, Maximize, Strikethrough, Underline, X } from 'lucide-react';
import { banks } from '../data/creditCards';

export type CreditCardFormValues = {
  name: string;
  descriptionHtml: string;
  bank: string;
  network: string;
  applyUrl: string;
  activeTieUp: 'active' | 'not-active';
  tieUpUrl: string;
  keyHighlightsHtml: string;
  prosConsHtml: string;
  annualFee: string;
  rewardRate: string;
  welcomeBonus: string;
  loungeAccess: string;
  feesChargesHtml: string;
  documentsRequiredHtml: string;
  eligibilityCriteriaHtml: string;
};

export interface CreditCardFormEditorHandle {
  validate: () => string | null;
  getPayload: (mergeWith?: Record<string, unknown>) => Record<string, unknown>;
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

const NETWORK_OPTIONS = ['Visa', 'RuPay', 'Mastercard', 'American Express', 'Diners'];

export function emptyCreditCardFormValues(): CreditCardFormValues {
  return {
    name: '',
    descriptionHtml: '',
    bank: '',
    network: '',
    applyUrl: '',
    activeTieUp: 'active',
    tieUpUrl: '',
    keyHighlightsHtml: '',
    prosConsHtml: '',
    annualFee: '',
    rewardRate: '',
    welcomeBonus: '',
    loungeAccess: '',
    feesChargesHtml: '',
    documentsRequiredHtml: '',
    eligibilityCriteriaHtml: '',
  };
}

export function creditCardFormValuesFromDoc(doc: Record<string, unknown>): CreditCardFormValues {
  const activeTieUp = doc.activeTieUp === 'not-active' ? 'not-active' : 'active';
  return {
    name: String(doc.name ?? ''),
    descriptionHtml: String(doc.descriptionHtml ?? doc.description ?? ''),
    bank: String(doc.bank ?? ''),
    network: String(doc.network ?? ''),
    applyUrl: String(doc.applyUrl ?? ''),
    activeTieUp,
    tieUpUrl: String(doc.tieUpUrl ?? ''),
    keyHighlightsHtml: String(doc.keyHighlightsHtml ?? ''),
    prosConsHtml: String(doc.prosConsHtml ?? ''),
    annualFee: String(doc.annualFee ?? ''),
    rewardRate: String(doc.rewardRate ?? ''),
    welcomeBonus: String(doc.welcomeBonus ?? ''),
    loungeAccess: String(doc.loungeAccess ?? ''),
    feesChargesHtml: String(doc.feesChargesHtml ?? ''),
    documentsRequiredHtml: String(doc.documentsRequiredHtml ?? ''),
    eligibilityCriteriaHtml: String(doc.eligibilityCriteriaHtml ?? ''),
  };
}

interface CreditCardFormEditorProps {
  idPrefix?: string;
  formKey: string;
  initialValues: CreditCardFormValues;
}

export const CreditCardFormEditor = forwardRef<CreditCardFormEditorHandle, CreditCardFormEditorProps>(
  function CreditCardFormEditor({ idPrefix = 'db-card', formKey, initialValues }, ref) {
    const [showBankCollection, setShowBankCollection] = useState(false);
    const [selectedBank, setSelectedBank] = useState(initialValues.bank);
    const [bankSearch, setBankSearch] = useState('');
    const [showNetworkCollection, setShowNetworkCollection] = useState(false);
    const [selectedNetwork, setSelectedNetwork] = useState(initialValues.network);
    const [networkSearch, setNetworkSearch] = useState('');
    const [activeTieUp, setActiveTieUp] = useState<'active' | 'not-active'>(initialValues.activeTieUp);

    useEffect(() => {
      setSelectedBank(initialValues.bank);
      setSelectedNetwork(initialValues.network);
      setActiveTieUp(initialValues.activeTieUp);
      setBankSearch('');
      setNetworkSearch('');
      setShowBankCollection(false);
      setShowNetworkCollection(false);
    }, [formKey, initialValues]);

    const bankOptions = Array.from(new Set([...banks.map((b) => b.name), ...EXTRA_BANK_OPTIONS])).sort((a, b) =>
      a.localeCompare(b, 'en', { sensitivity: 'base' })
    );
    const filteredBanks = bankOptions.filter((name) => name.toLowerCase().includes(bankSearch.toLowerCase()));
    const filteredNetworks = NETWORK_OPTIONS.filter((n) => n.toLowerCase().includes(networkSearch.toLowerCase()));

    const fid = (field: string) => `${idPrefix}-${field}`;

    const getInputValue = (field: string) => {
      const el = document.getElementById(fid(field)) as HTMLInputElement | null;
      return el?.value?.trim() || '';
    };

    const getEditorHtml = (field: string) => {
      const el = document.getElementById(fid(field));
      return el?.innerHTML?.trim() || '';
    };

    const readValues = (): CreditCardFormValues => ({
      name: getInputValue('name'),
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
    });

    const toPayload = (values: CreditCardFormValues): Record<string, unknown> => ({
      name: values.name,
      descriptionHtml: values.descriptionHtml,
      bank: values.bank,
      network: values.network,
      applyUrl: values.applyUrl,
      activeTieUp: values.activeTieUp,
      tieUpUrl: values.activeTieUp === 'not-active' ? '' : values.tieUpUrl,
      keyHighlightsHtml: values.keyHighlightsHtml,
      prosConsHtml: values.prosConsHtml,
      annualFee: values.annualFee,
      rewardRate: values.rewardRate,
      welcomeBonus: values.welcomeBonus,
      loungeAccess: values.loungeAccess,
      feesChargesHtml: values.feesChargesHtml,
      documentsRequiredHtml: values.documentsRequiredHtml,
      eligibilityCriteriaHtml: values.eligibilityCriteriaHtml,
    });

    useImperativeHandle(
      ref,
      () => ({
        validate: () => {
          const v = readValues();
          if (!v.name.trim()) return 'Card name is required';
          if (!v.bank.trim()) return 'Bank is required';
          if (!v.network.trim()) return 'Network is required';
          if (!v.applyUrl.trim()) return 'Apply URL is required';
          if (v.activeTieUp === 'active' && !v.tieUpUrl.trim()) return 'Tie-up URL is required when tie-up is active';
          return null;
        },
        getPayload: (mergeWith) => {
          const payload = toPayload(readValues());
          return mergeWith ? { ...mergeWith, ...payload } : payload;
        },
      }),
      [idPrefix, selectedBank, selectedNetwork, activeTieUp]
    );

    const openInputLink = (field: string) => {
      const raw = getInputValue(field);
      if (!raw) {
        globalThis.alert('Enter a URL first.');
        return;
      }
      const href = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      globalThis.open(href, '_blank', 'noopener,noreferrer');
    };

    return (
      <div key={formKey} className="space-y-6">
        <FormField label="Name" fieldId={fid('name')} value={initialValues.name} helper="Credit card name" />

        <div>
          <label htmlFor={fid('description')} className="mb-2 block text-sm font-medium text-gray-700">
            Description
          </label>
          <RichTextEditor
            id={fid('description')}
            initialHtml={initialValues.descriptionHtml}
            placeholder="Enter description..."
            minHeightClass="min-h-[160px]"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <span className="text-sm font-medium text-gray-700">Bank</span>
            <SelectChip
              value={selectedBank}
              short={selectedBank ? selectedBank.charAt(0).toUpperCase() : ''}
              onClear={() => setSelectedBank('')}
              onToggle={() => {
                setShowBankCollection((p) => !p);
                setShowNetworkCollection(false);
              }}
              searchValue={bankSearch}
              onSearchChange={(v) => {
                setBankSearch(v);
                setShowBankCollection(true);
              }}
              searchPlaceholder="Search bank..."
            />
            {showBankCollection && (
              <div className="max-h-52 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-sm">
                {filteredBanks.map((bankName) => (
                  <button
                    key={bankName}
                    type="button"
                    onClick={() => {
                      setSelectedBank(bankName);
                      setShowBankCollection(false);
                      setBankSearch('');
                    }}
                    className="flex w-full border-b border-gray-100 px-3 py-2.5 text-left text-sm text-gray-800 last:border-b-0 hover:bg-gray-50"
                  >
                    {bankName}
                  </button>
                ))}
                {!filteredBanks.length && <p className="px-3 py-3 text-sm text-gray-500">No bank found.</p>}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <span className="text-sm font-medium text-gray-700">Network</span>
            <SelectChip
              value={selectedNetwork}
              short={selectedNetwork ? selectedNetwork.charAt(0).toUpperCase() : ''}
              onClear={() => setSelectedNetwork('')}
              onToggle={() => {
                setShowNetworkCollection((p) => !p);
                setShowBankCollection(false);
              }}
              searchValue={networkSearch}
              onSearchChange={(v) => {
                setNetworkSearch(v);
                setShowNetworkCollection(true);
              }}
              searchPlaceholder="Search network..."
            />
            {showNetworkCollection && (
              <div className="max-h-52 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-sm">
                {filteredNetworks.map((network) => (
                  <button
                    key={network}
                    type="button"
                    onClick={() => {
                      setSelectedNetwork(network);
                      setShowNetworkCollection(false);
                      setNetworkSearch('');
                    }}
                    className="flex w-full border-b border-gray-100 px-3 py-2.5 text-left text-sm text-gray-800 last:border-b-0 hover:bg-gray-50"
                  >
                    {network}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor={fid('apply-url')} className="text-sm font-medium text-gray-700">
              Apply URL <span className="text-red-500">*</span>
            </label>
            <button type="button" onClick={() => openInputLink('apply-url')} className="text-sm text-primary-600 hover:underline">
              Open Link
            </button>
          </div>
          <input
            id={fid('apply-url')}
            defaultValue={initialValues.applyUrl}
            placeholder="https://..."
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          />
        </div>

        <div>
          <span className="mb-2 block text-sm font-medium text-gray-700">Active Tie-Up</span>
          <div className="flex flex-wrap gap-3">
            {(['active', 'not-active'] as const).map((value) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
                  activeTieUp === value
                    ? value === 'active'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 bg-white text-gray-700'
                }`}
              >
                <input
                  type="radio"
                  name={`${idPrefix}-tie-up`}
                  checked={activeTieUp === value}
                  onChange={() => setActiveTieUp(value)}
                  className="h-4 w-4"
                />
                {value === 'active' ? 'Active' : 'Not Active'}
              </label>
            ))}
          </div>
          {activeTieUp === 'active' && (
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor={fid('tie-up-url')} className="text-sm font-medium text-gray-700">
                  Tie-up URL <span className="text-red-500">*</span>
                </label>
                <button type="button" onClick={() => openInputLink('tie-up-url')} className="text-sm text-primary-600 hover:underline">
                  Open Link
                </button>
              </div>
              <input
                id={fid('tie-up-url')}
                type="url"
                defaultValue={initialValues.tieUpUrl}
                placeholder="https://example.com/tie-up"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          )}
        </div>

        <SectionTitle>More Details</SectionTitle>

        <RichField
          label="Key Highlights"
          id={fid('key-highlights')}
          initialHtml={initialValues.keyHighlightsHtml}
          placeholder="Enter key highlights..."
          minH="min-h-[140px]"
        />

        <div>
          <RichField
            label="Pros & Cons"
            id={fid('pros-cons')}
            initialHtml={initialValues.prosConsHtml}
            placeholder="Enter pros and cons..."
            minH="min-h-[200px]"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => insertIcon(fid('pros-cons'), '✅ ')}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
            >
              Add Pro ✅
            </button>
            <button
              type="button"
              onClick={() => insertIcon(fid('pros-cons'), '❌ ')}
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
            >
              Add Con ❌
            </button>
          </div>
        </div>

        <FormField label="Annual Fee" fieldId={fid('annual-fee')} value={initialValues.annualFee} helper="e.g. ₹12,500 + GST" />
        <FormField label="Reward Rate" fieldId={fid('reward-rate')} value={initialValues.rewardRate} helper="e.g. 5 RP per ₹150" />
        <FormField label="Welcome Bonus" fieldId={fid('welcome-bonus')} value={initialValues.welcomeBonus} helper="e.g. 12,500 points" />
        <FormField label="Lounge Access" fieldId={fid('lounge-access')} value={initialValues.loungeAccess} helper="e.g. Unlimited domestic" />

        <SectionTitle>Eligibility & Charges</SectionTitle>

        <RichField
          label="Fees & Charges"
          id={fid('fees-charges')}
          initialHtml={initialValues.feesChargesHtml}
          placeholder="Enter fees and charges..."
          minH="min-h-[160px]"
        />
        <RichField
          label="Documents Required"
          id={fid('documents-required')}
          initialHtml={initialValues.documentsRequiredHtml}
          placeholder="Enter documents required..."
          minH="min-h-[140px]"
        />
        <RichField
          label="Eligibility Criteria"
          id={fid('eligibility-criteria')}
          initialHtml={initialValues.eligibilityCriteriaHtml}
          placeholder="Enter eligibility criteria..."
          minH="min-h-[140px]"
        />
      </div>
    );
  }
);

function SectionTitle({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="border-t border-gray-100 pt-5">
      <h3 className="text-base font-semibold text-gray-900">{children}</h3>
    </div>
  );
}

function FormField({
  label,
  fieldId,
  value,
  helper,
}: Readonly<{ label: string; fieldId: string; value: string; helper: string }>) {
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

function RichField({
  label,
  id,
  initialHtml,
  placeholder,
  minH,
}: Readonly<{ label: string; id: string; initialHtml: string; placeholder: string; minH: string }>) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <RichTextEditor id={id} initialHtml={initialHtml} placeholder={placeholder} minHeightClass={minH} />
    </div>
  );
}

function RichTextEditor({
  id,
  initialHtml,
  placeholder,
  minHeightClass,
}: Readonly<{ id: string; initialHtml?: string; placeholder: string; minHeightClass: string }>) {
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

  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = initialHtml || '';
  }, [id, initialHtml]);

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

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200">
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-2">
        <ToolbarButton active={activeStates.bold} icon={<Bold className="h-4 w-4" />} onClick={() => runCommand('bold')} />
        <ToolbarButton active={activeStates.italic} icon={<Italic className="h-4 w-4" />} onClick={() => runCommand('italic')} />
        <ToolbarButton active={activeStates.underline} icon={<Underline className="h-4 w-4" />} onClick={() => runCommand('underline')} />
        <span className="mx-1 h-5 w-px bg-gray-200" />
        <ToolbarButton active={activeStates.paragraph} text="P" onClick={() => runCommand('formatBlock', 'p')} />
        <span className="mx-1 h-5 w-px bg-gray-200" />
        <ToolbarButton active={activeStates.unorderedList} icon={<List className="h-4 w-4" />} onClick={() => runCommand('insertUnorderedList')} />
        <ToolbarButton active={activeStates.orderedList} icon={<ListOrdered className="h-4 w-4" />} onClick={() => runCommand('insertOrderedList')} />
        <ToolbarButton icon={<Link className="h-4 w-4" />} onClick={() => {
          const link = globalThis.prompt('Enter URL');
          if (link) runCommand('createLink', link);
        }} />
        <div className="ml-auto flex gap-1">
          <ToolbarButton active={activeStates.strike} icon={<Strikethrough className="h-4 w-4" />} onClick={() => runCommand('strikeThrough')} />
          <ToolbarButton icon={<Maximize className="h-4 w-4" />} onClick={() => editorRef.current?.focus()} />
        </div>
      </div>
      <div
        id={id}
        ref={editorRef}
        contentEditable
        aria-label={placeholder}
        className={`w-full bg-white px-4 py-3 text-sm text-gray-800 focus:outline-none [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 ${minHeightClass}`}
        onFocus={syncActiveStates}
        onKeyUp={syncActiveStates}
        onMouseUp={syncActiveStates}
      />
    </div>
  );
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
      onMouseDown={(e) => {
        e.preventDefault();
        onClick?.();
      }}
      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-semibold ${
        active ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-200'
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
    <div className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2.5">
      <span className="flex flex-1 items-center gap-2">
        {short ? (
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-xs font-semibold text-white">
            {short}
          </span>
        ) : null}
        <input
          value={searchValue ?? ''}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder={searchPlaceholder || 'Search...'}
          className="min-w-0 flex-1 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
        />
      </span>
      <span className="flex items-center gap-2 text-gray-400">
        <button type="button" onClick={onClear} className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gray-100" aria-label="Clear">
          <X className="h-3 w-3" />
        </button>
        <button type="button" onClick={onToggle} className="inline-flex h-5 w-5 items-center justify-center" aria-label="Toggle list">
          <ChevronDown className="h-4 w-4" />
        </button>
      </span>
    </div>
  );
}

function insertIcon(editorId: string, iconText: string) {
  const editor = document.getElementById(editorId);
  if (!editor) return;
  editor.focus();
  document.execCommand('insertText', false, iconText);
}
