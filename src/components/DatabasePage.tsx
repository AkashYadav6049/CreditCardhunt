import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Database,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  PencilLine,
  Plus,
  RefreshCcw,
  Save,
  Search,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import {
  API_BASE_URL,
  authAPI,
  clearStoredAdminToken,
  explainNetworkError,
  getStoredAdminToken,
  setStoredAdminToken,
} from '../services/api';
import { canWriteCollection, type CollectionPermission } from '../utils/collectionPermissions';
import {
  BlogFormEditor,
  blogFormToPayload,
  blogFormValuesFromDoc,
  emptyBlogFormValues,
  readBlogFormValues,
  type BlogFormValues,
} from './BlogFormEditor';
import {
  CreditCardFormEditor,
  creditCardFormValuesFromDoc,
  emptyCreditCardFormValues,
  type CreditCardFormEditorHandle,
  type CreditCardFormValues,
} from './CreditCardFormEditor';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
}

interface CollectionInfo {
  name: string;
  count: number;
}

interface OverviewData {
  database: string;
  host: string;
  collections: CollectionInfo[];
}

interface DocsResponse {
  collection: string;
  total: number;
  page: number;
  limit: number;
  pages: number;
  docs: Array<Record<string, unknown>>;
}

interface AdminUserShape {
  name: string;
  email: string;
  role: 'super-admin' | 'team-member';
  collectionPermissions?: CollectionPermission[];
}

function authHeaders(): HeadersInit {
  const token = getStoredAdminToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchOverview(): Promise<OverviewData> {
  const res = await fetch(`${API_BASE_URL}/database/overview`, { headers: authHeaders() });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load database overview');
  return json.data;
}

async function fetchCollection(name: string, page: number, limit: number, search: string): Promise<DocsResponse> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.set('search', search);
  const res = await fetch(`${API_BASE_URL}/database/collection/${encodeURIComponent(name)}?${params.toString()}`, {
    headers: authHeaders(),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load collection');
  return json.data;
}

async function fetchDocument(name: string, id: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${API_BASE_URL}/database/collection/${encodeURIComponent(name)}/${encodeURIComponent(id)}`, {
    headers: authHeaders(),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load document');
  return json.data;
}

async function createDocument(name: string, payload: Record<string, unknown>): Promise<Record<string, unknown>> {
  const res = await fetch(`${API_BASE_URL}/database/collection/${encodeURIComponent(name)}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Failed to create document');
  return json.data;
}

async function updateDocument(name: string, id: string, payload: Record<string, unknown>): Promise<Record<string, unknown>> {
  const res = await fetch(`${API_BASE_URL}/database/collection/${encodeURIComponent(name)}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Failed to update document');
  return json.data;
}

async function deleteDocument(name: string, id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/database/collection/${encodeURIComponent(name)}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error || 'Failed to delete document');
}

function formatCellValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string') {
    const trimmed = value.length > 80 ? `${value.slice(0, 80)}…` : value;
    return trimmed;
  }
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return `[${value.length}] ${value.slice(0, 3).map((v) => (typeof v === 'string' ? v : JSON.stringify(v))).join(', ')}${value.length > 3 ? '…' : ''}`;
  }
  if (typeof value === 'object') {
    if (value instanceof Date) return new Date(value).toLocaleString();
    try {
      const str = JSON.stringify(value);
      return str.length > 80 ? `${str.slice(0, 80)}…` : str;
    } catch {
      return '[object]';
    }
  }
  return String(value);
}

const PREFERRED_FIELDS_BY_COLLECTION: Record<string, string[]> = {
  CreditCardListing: ['name', 'bank', 'tier', 'annualFee', 'rating', 'slug'],
  Blog: ['title', 'subtitle', 'slug', 'createdAt'],
  'whatsapp.No': ['number', 'source', 'createdAt'],
  adminusers: ['name', 'email', 'role', 'active', 'lastLogin'],
};

function pickColumns(collection: string, docs: Array<Record<string, unknown>>) {
  const preferred = PREFERRED_FIELDS_BY_COLLECTION[collection];
  if (preferred && preferred.length > 0) {
    return preferred;
  }
  const set = new Set<string>();
  for (const doc of docs) {
    for (const key of Object.keys(doc)) {
      if (key === '_id' || key === '__v') continue;
      set.add(key);
      if (set.size >= 6) break;
    }
    if (set.size >= 6) break;
  }
  return Array.from(set);
}

export default function DatabasePage({ onNavigate }: Readonly<Props>) {
  const [authStatus, setAuthStatus] = useState<'loading' | 'unauthenticated' | 'forbidden' | 'authenticated'>(
    'loading'
  );
  const [currentUser, setCurrentUser] = useState<AdminUserShape | null>(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forbiddenMeta, setForbiddenMeta] = useState<{ envConfigured: boolean } | null>(null);
  const [apiHint, setApiHint] = useState('');
  const [sessionPermissions, setSessionPermissions] = useState<CollectionPermission[]>([]);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [overviewError, setOverviewError] = useState('');
  const [overviewLoading, setOverviewLoading] = useState(false);

  const [selectedCollection, setSelectedCollection] = useState<string>('');
  const [docsData, setDocsData] = useState<DocsResponse | null>(null);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsError, setDocsError] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const [editorMode, setEditorMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [editorId, setEditorId] = useState<string>('');
  const [editorJson, setEditorJson] = useState<string>('');
  const [blogFormKey, setBlogFormKey] = useState('');
  const [blogFormInitial, setBlogFormInitial] = useState<BlogFormValues>(emptyBlogFormValues);
  const [cardFormKey, setCardFormKey] = useState('');
  const [cardFormInitial, setCardFormInitial] = useState<CreditCardFormValues>(emptyCreditCardFormValues);
  const [cardFormBaseDoc, setCardFormBaseDoc] = useState<Record<string, unknown> | null>(null);
  const cardFormRef = useRef<CreditCardFormEditorHandle>(null);
  const [editorError, setEditorError] = useState<string>('');
  const [editorSaving, setEditorSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    const safetyTimer = globalThis.setTimeout(() => {
      if (!cancelled) {
        clearStoredAdminToken();
        setAuthStatus((prev) => (prev === 'loading' ? 'unauthenticated' : prev));
      }
    }, 6000);

    const bootstrap = async () => {
      const token = getStoredAdminToken();
      if (!token) {
        if (!cancelled) setAuthStatus('unauthenticated');
        return;
      }
      try {
        const me = await authAPI.me();
        if (cancelled) return;
        if ('networkFailure' in me && me.networkFailure) {
          setApiHint(me.error || '');
          setAuthStatus('unauthenticated');
          return;
        }
        if (me.success && me.data) {
          const user = {
            name: me.data.name,
            email: me.data.email,
            role: me.data.role,
            collectionPermissions: me.data.collectionPermissions,
          };
          const acc = await authAPI.databaseBrowserAccess();
          if (cancelled) return;
          if ('networkFailure' in acc && acc.networkFailure) {
            setApiHint(acc.error || '');
            setAuthStatus('unauthenticated');
            return;
          }
          setCurrentUser(user);
          if (acc.success && acc.data?.allowed) {
            setForbiddenMeta(null);
            setApiHint('');
            setSessionPermissions(acc.data.collections || me.data.collectionPermissions || []);
            setAuthStatus('authenticated');
          } else if (acc.success) {
            setForbiddenMeta({ envConfigured: acc.data.envConfigured });
            setApiHint('');
            setAuthStatus('forbidden');
          } else {
            clearStoredAdminToken();
            setCurrentUser(null);
            setForbiddenMeta(null);
            setAuthStatus('unauthenticated');
          }
        } else {
          clearStoredAdminToken();
          setAuthStatus('unauthenticated');
        }
      } catch {
        if (cancelled) return;
        clearStoredAdminToken();
        setAuthStatus('unauthenticated');
      } finally {
        globalThis.clearTimeout(safetyTimer);
      }
    };
    void bootstrap();

    return () => {
      cancelled = true;
      globalThis.clearTimeout(safetyTimer);
    };
  }, []);

  const handleResetSession = () => {
    clearStoredAdminToken();
    setCurrentUser(null);
    setAuthStatus('unauthenticated');
    setForbiddenMeta(null);
    setApiHint('');
    setLoginError('');
    setLoginForm({ email: '', password: '' });
  };

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError('');
    try {
      const data = await fetchOverview();
      setOverview(data);
    } catch (e) {
      setOverviewError(explainNetworkError(e));
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authStatus === 'authenticated') {
      void loadOverview();
    }
  }, [authStatus, loadOverview]);

  const loadDocs = useCallback(async () => {
    if (!selectedCollection) return;
    setDocsLoading(true);
    setDocsError('');
    try {
      const data = await fetchCollection(selectedCollection, page, 25, search);
      setDocsData(data);
    } catch (e) {
      setDocsError(explainNetworkError(e));
      setDocsData(null);
    } finally {
      setDocsLoading(false);
    }
  }, [selectedCollection, page, search]);

  useEffect(() => {
    void loadDocs();
  }, [loadDocs]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoginError('');
    try {
      const res = await authAPI.login(loginForm.email.trim(), loginForm.password);
      if ('networkFailure' in res && res.networkFailure) {
        setLoginError(res.error || '');
        setApiHint(res.error || '');
        return;
      }
      if (!res.success || !res.data) {
        setLoginError(res.error || 'Login failed');
        return;
      }
      setStoredAdminToken(res.data.token);
      const user = {
        name: res.data.user.name,
        email: res.data.user.email,
        role: res.data.user.role,
        collectionPermissions: res.data.user.collectionPermissions,
      };
      setCurrentUser(user);
      const acc = await authAPI.databaseBrowserAccess();
      if ('networkFailure' in acc && acc.networkFailure) {
        clearStoredAdminToken();
        setCurrentUser(null);
        setLoginError(acc.error || '');
        setApiHint(acc.error || '');
        setAuthStatus('unauthenticated');
        return;
      }
      if (acc.success && acc.data?.allowed) {
        setForbiddenMeta(null);
        setApiHint('');
        setSessionPermissions(acc.data.collections || res.data.user.collectionPermissions || []);
        setAuthStatus('authenticated');
      } else if (acc.success) {
        setForbiddenMeta({ envConfigured: acc.data.envConfigured });
        setApiHint('');
        setAuthStatus('forbidden');
      } else {
        setForbiddenMeta({ envConfigured: true });
        setApiHint('');
        setAuthStatus('forbidden');
      }
      setLoginForm({ email: '', password: '' });
    } catch (e) {
      const msg = explainNetworkError(e);
      setLoginError(msg);
      setApiHint(msg);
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
    setForbiddenMeta(null);
    setApiHint('');
    setOverview(null);
    setSelectedCollection('');
    setDocsData(null);
  };

  const handleSelectCollection = (name: string) => {
    setSelectedCollection(name);
    setPage(1);
    setSearch('');
  };

  const buildSampleForCollection = (name: string): string => {
    const samples: Record<string, Record<string, unknown>> = {
      Blog: { title: '', subtitle: '', bodyHtml: '', faqHtml: '', slug: '' },
      'whatsapp.No': { number: '', source: 'admin' },
      CreditCardListing: {
        name: '',
        bank: '',
        bankSlug: '',
        category: [],
        image: '💳',
        annualFee: '',
        joiningFee: '',
        interestRate: '',
        rewardRate: '',
        welcomeBonus: '',
        rating: 4.0,
        reviewCount: 0,
        highlights: [],
        bestFor: '',
        network: 'Visa',
        tier: 'Entry',
        incomeRequired: '',
        loungeAccess: '',
        fuelSurcharge: '',
        foreignMarkup: '',
        featured: false,
        trending: false,
        slug: '',
        description: '',
        pros: [],
        cons: [],
        eligibility: [],
        documentsRequired: [],
        active: true,
      },
    };
    const sample = samples[name] || { field: 'value' };
    return JSON.stringify(sample, null, 2);
  };

  const openCreateEditor = () => {
    if (!selectedCollection) return;
    setEditorMode('create');
    setEditorId('');
    setEditorError('');
    if (selectedCollection === 'Blog') {
      setBlogFormInitial(emptyBlogFormValues());
      setBlogFormKey(`create-${Date.now()}`);
      setCardFormKey('');
      setCardFormBaseDoc(null);
      setEditorJson('');
    } else if (selectedCollection === 'CreditCardListing') {
      setBlogFormKey('');
      setCardFormInitial(emptyCreditCardFormValues());
      setCardFormBaseDoc(null);
      setCardFormKey(`create-${Date.now()}`);
      setEditorJson('');
    } else {
      setBlogFormKey('');
      setCardFormKey('');
      setCardFormBaseDoc(null);
      setEditorJson(buildSampleForCollection(selectedCollection));
    }
  };

  const openEditEditor = async (id: string) => {
    if (!selectedCollection || !id) return;
    setEditorMode('edit');
    setEditorId(id);
    setEditorError('');
    if (selectedCollection === 'Blog') {
      setBlogFormKey('');
      setCardFormKey('');
      setEditorJson('');
    } else if (selectedCollection === 'CreditCardListing') {
      setBlogFormKey('');
      setCardFormKey('');
      setEditorJson('');
    } else {
      setBlogFormKey('');
      setCardFormKey('');
      setEditorJson('Loading...');
    }
    try {
      const doc = await fetchDocument(selectedCollection, id);
      if (selectedCollection === 'Blog') {
        setBlogFormInitial(blogFormValuesFromDoc(doc));
        setBlogFormKey(`edit-${id}`);
      } else if (selectedCollection === 'CreditCardListing') {
        const clone = { ...doc } as Record<string, unknown>;
        delete clone._id;
        delete (clone as { __v?: unknown }).__v;
        setCardFormBaseDoc(clone);
        setCardFormInitial(creditCardFormValuesFromDoc(doc));
        setCardFormKey(`edit-${id}`);
      } else {
        const clone = { ...doc } as Record<string, unknown>;
        delete clone._id;
        delete (clone as { __v?: unknown }).__v;
        setEditorJson(JSON.stringify(clone, null, 2));
      }
    } catch (e) {
      if (selectedCollection === 'Blog') {
        setBlogFormInitial(emptyBlogFormValues());
        setBlogFormKey(`edit-error-${id}`);
      } else if (selectedCollection === 'CreditCardListing') {
        setCardFormInitial(emptyCreditCardFormValues());
        setCardFormBaseDoc(null);
        setCardFormKey(`edit-error-${id}`);
      } else {
        setEditorJson('{\n  \n}');
      }
      setEditorError(e instanceof Error ? e.message : 'Failed to load document');
    }
  };

  const closeEditor = () => {
    if (editorSaving) return;
    setEditorMode('closed');
    setEditorId('');
    setEditorJson('');
    setBlogFormKey('');
    setBlogFormInitial(emptyBlogFormValues());
    setCardFormKey('');
    setCardFormInitial(emptyCreditCardFormValues());
    setCardFormBaseDoc(null);
    setEditorError('');
  };

  const saveEditor = async () => {
    if (!selectedCollection || editorMode === 'closed') return;
    setEditorSaving(true);
    setEditorError('');
    try {
      let parsed: Record<string, unknown>;
      if (selectedCollection === 'Blog') {
        const values = readBlogFormValues('db-blog');
        if (!values.slug.trim()) {
          throw new Error('URL slug is required');
        }
        if (!values.title.trim()) {
          throw new Error('Title is required');
        }
        parsed = blogFormToPayload(values);
      } else if (selectedCollection === 'CreditCardListing') {
        const validationError = cardFormRef.current?.validate();
        if (validationError) {
          throw new Error(validationError);
        }
        parsed =
          cardFormRef.current?.getPayload(editorMode === 'edit' ? cardFormBaseDoc ?? undefined : undefined) ?? {};
      } else {
        try {
          const raw = JSON.parse(editorJson);
          if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
            throw new Error('JSON must be an object');
          }
          parsed = raw as Record<string, unknown>;
        } catch (jsonErr) {
          throw new Error(`Invalid JSON: ${jsonErr instanceof Error ? jsonErr.message : 'parse error'}`);
        }
      }
      delete (parsed as { _id?: unknown })._id;

      if (editorMode === 'create') {
        await createDocument(selectedCollection, parsed);
      } else {
        await updateDocument(selectedCollection, editorId, parsed);
      }

      await Promise.all([loadDocs(), loadOverview()]);
      setEditorMode('closed');
      setEditorId('');
      setEditorJson('');
      setBlogFormKey('');
      setBlogFormInitial(emptyBlogFormValues());
      setCardFormKey('');
      setCardFormInitial(emptyCreditCardFormValues());
      setCardFormBaseDoc(null);
    } catch (e) {
      setEditorError(e instanceof Error ? e.message : 'Failed to save document');
    } finally {
      setEditorSaving(false);
    }
  };

  const isBlogEditor = selectedCollection === 'Blog' && editorMode !== 'closed';
  const isCardEditor = selectedCollection === 'CreditCardListing' && editorMode !== 'closed';
  const handleDelete = async (id: string) => {
    if (!selectedCollection || !id) return;
    const ok = globalThis.confirm(`Delete this document from "${selectedCollection}"? This cannot be undone.`);
    if (!ok) return;
    setDeletingId(id);
    try {
      await deleteDocument(selectedCollection, id);
      await Promise.all([loadDocs(), loadOverview()]);
    } catch (e) {
      globalThis.alert(e instanceof Error ? e.message : 'Failed to delete document');
    } finally {
      setDeletingId('');
    }
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    void loadDocs();
  };

  const columns = useMemo(() => {
    if (!docsData) return [] as string[];
    return pickColumns(docsData.collection, docsData.docs);
  }, [docsData]);

  const selectedCollectionWrite = useMemo(
    () => canWriteCollection(sessionPermissions, selectedCollection, currentUser?.role),
    [sessionPermissions, selectedCollection, currentUser?.role]
  );

  if (authStatus === 'loading') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary-600" />
        <p className="text-gray-600">Checking admin session...</p>
        <button
          type="button"
          onClick={handleResetSession}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
        >
          Stuck? Reset session
        </button>
      </div>
    );
  }

  if (authStatus === 'forbidden') {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-amber-200 bg-amber-50/80 p-8 shadow-xl">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100">
            <Shield className="h-7 w-7 text-amber-800" />
          </div>
          <h1 className="mb-2 text-2xl font-extrabold text-gray-900">Database access denied</h1>
          {forbiddenMeta && !forbiddenMeta.envConfigured ? (
            <p className="mb-4 text-sm text-gray-700">
              The server must define <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">SUPER_ADMIN_EMAIL</code>{' '}
              in <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">server/.env</code> before the database
              browser can be used.
            </p>
          ) : (
            <p className="mb-4 text-sm text-gray-700">
              Your account does not have access to any MongoDB collections. Ask the super admin to assign collection
              permissions in Admin → Team when creating or editing your user.
            </p>
          )}
          {currentUser && (
            <p className="mb-6 rounded-xl border border-amber-200 bg-white/80 px-4 py-3 text-xs text-gray-600">
              Signed in as <span className="font-semibold text-gray-900">{currentUser.email}</span> ({currentUser.role}
              ).
            </p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white shadow transition hover:bg-primary-700"
            >
              Open admin panel
            </button>
            <button
              type="button"
              onClick={handleResetSession}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-800 transition hover:bg-gray-50"
            >
              Sign out
            </button>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="mt-5 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="h-4 w-4" /> Back to site
          </button>
        </div>
      </div>
    );
  }

  if (authStatus === 'unauthenticated') {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-xl">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50">
            <Shield className="h-7 w-7 text-primary-600" />
          </div>
          <h1 className="mb-2 text-2xl font-extrabold text-gray-900">Database — Super Admin Sign In</h1>
          <p className="mb-3 text-sm text-gray-600">
            Sign in with the email and password that match{' '}
            <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs">SUPER_ADMIN_EMAIL</code> and{' '}
            <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs">SUPER_ADMIN_PASSWORD</code> in{' '}
            <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs">server/.env</code>. No other admin account can
            open this page, even if it is a super admin in the panel.
          </p>
          <p className="mb-6 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-500">
            Keep <code className="text-gray-700">.env</code> secret: anyone with this email and password can browse and
            edit MongoDB data here. Start the server once with MongoDB connected so it can create this user from your
            env values if needed.
          </p>

          {apiHint && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{apiHint}</span>
            </div>
          )}

          {loginError && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="admin@creditcardhunt.in"
                autoComplete="email"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Password</label>
              <div className="relative">
                <input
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
              className="w-full rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800"
            >
              Sign In
            </button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="mt-5 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to site
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <header className="mb-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary-700">
              <Database className="h-3.5 w-3.5" /> Database Browser
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900 md:text-4xl">CCH Listing</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-gray-200 px-4 py-3 text-sm">
              <p className="text-xs uppercase tracking-wide text-gray-400">Signed in as</p>
              <p className="font-semibold text-gray-900">{currentUser?.name}</p>
              <p className="text-xs text-gray-500">{currentUser?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              <ArrowLeft className="h-4 w-4" /> Admin Panel
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      <section className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Collections</h2>
          <button
            type="button"
            onClick={loadOverview}
            disabled={overviewLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCcw className={`h-4 w-4 ${overviewLoading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {overviewError && (
          <div className="mb-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{overviewError}</span>
          </div>
        )}

        {overview && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {overview.collections.map((col) => {
              const isSelected = selectedCollection === col.name;
              const access =
                currentUser?.role === 'super-admin'
                  ? 'write'
                  : sessionPermissions.find((p) => p.collection === col.name)?.access;
              return (
                <button
                  key={col.name}
                  type="button"
                  onClick={() => handleSelectCollection(col.name)}
                  className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:border-primary-300 hover:shadow-md ${
                    isSelected ? 'border-primary-500 ring-2 ring-primary-200' : 'border-gray-100'
                  }`}
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Collection</p>
                  <p className="mt-1 truncate text-lg font-bold text-gray-900">{col.name}</p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-primary-700">
                    {access === 'write' ? 'Read & write' : 'Read only'}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">Documents</p>
                  <p className="text-2xl font-extrabold text-primary-700">{col.count.toLocaleString()}</p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {selectedCollection && (
        <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Collection: <span className="text-primary-700">{selectedCollection}</span>
              </h2>
              {docsData && (
                <p className="text-xs text-gray-500">
                  Showing page {docsData.page} of {docsData.pages} ({docsData.total.toLocaleString()} total documents)
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <form onSubmit={handleSearchSubmit} className="flex flex-wrap gap-2">
                <div className="relative flex-1 md:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search in this collection"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:from-primary-700 hover:to-primary-800"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setPage(1);
                    void loadDocs();
                  }}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Reset
                </button>
              </form>
              {selectedCollectionWrite && (
                <button
                  type="button"
                  onClick={openCreateEditor}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-emerald-700"
                >
                  <Plus className="h-4 w-4" /> Add document
                </button>
              )}
            </div>
          </div>

          {docsError && (
            <div className="mb-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{docsError}</span>
            </div>
          )}

          {docsLoading ? (
            <div className="py-10 text-center">
              <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-primary-600" />
              <p className="text-sm text-gray-500">Loading documents...</p>
            </div>
          ) : docsData && docsData.docs.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-gray-100">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">_id</th>
                      {columns.map((col) => (
                        <th key={col} className="px-4 py-3 text-xs font-semibold uppercase tracking-wider">
                          {col}
                        </th>
                      ))}
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docsData.docs.map((doc) => {
                      const id = String((doc as { _id?: unknown })._id ?? '');
                      const isDeleting = deletingId === id;
                      return (
                        <tr key={id} className="border-t border-gray-100 align-top">
                          <td className="px-4 py-3 font-mono text-xs text-gray-500" title={id}>
                            {id.length > 10 ? `${id.slice(0, 6)}…${id.slice(-4)}` : id}
                          </td>
                          {columns.map((col) => (
                            <td key={col} className="px-4 py-3 text-sm text-gray-700">
                              {formatCellValue((doc as Record<string, unknown>)[col])}
                            </td>
                          ))}
                          <td className="px-4 py-3 text-right">
                            {selectedCollectionWrite ? (
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditEditor(id)}
                                  title="Edit"
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
                                >
                                  <PencilLine className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(id)}
                                  disabled={isDeleting}
                                  title="Delete"
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                  {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">Read only</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {docsData.pages > 1 && (
                <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-4 py-3 text-sm">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    ← Prev
                  </button>
                  <span className="text-xs text-gray-500">
                    Page {docsData.page} of {docsData.pages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(docsData.pages, p + 1))}
                    disabled={page >= docsData.pages}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-gray-500">No documents found in this collection.</p>
          )}
        </section>
      )}

      {!selectedCollection && overview && overview.collections.length > 0 && (
        <p className="text-sm text-gray-500">Pick a collection above to browse its documents.</p>
      )}

      {editorMode !== 'closed' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex w-full max-w-3xl flex-col rounded-3xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {isBlogEditor
                    ? editorMode === 'create'
                      ? 'Blog form — Add post'
                      : 'Blog form — Edit post'
                    : isCardEditor
                      ? editorMode === 'create'
                        ? 'Card form — Add listing'
                        : 'Card form — Edit listing'
                      : editorMode === 'create'
                        ? 'Add document'
                        : 'Edit document'}
                </h3>
                <p className="text-xs text-gray-500">
                  Collection: <span className="font-semibold text-gray-700">{selectedCollection}</span>
                  {editorMode === 'edit' && editorId && (
                    <>
                      <span className="mx-2 text-gray-300">|</span>
                      <span className="font-mono">{editorId}</span>
                    </>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                disabled={editorSaving}
                className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[min(70vh,640px)] overflow-y-auto p-5">
              {isBlogEditor ? (
                blogFormKey ? (
                  <BlogFormEditor idPrefix="db-blog" formKey={blogFormKey} initialValues={blogFormInitial} />
                ) : (
                  <p className="text-sm text-gray-500">Loading blog form...</p>
                )
              ) : isCardEditor ? (
                cardFormKey ? (
                  <CreditCardFormEditor ref={cardFormRef} formKey={cardFormKey} initialValues={cardFormInitial} />
                ) : (
                  <p className="text-sm text-gray-500">Loading card form...</p>
                )
              ) : (
                <>
                  <label htmlFor="db-editor-json" className="mb-1 block text-sm font-medium text-gray-700">
                    Document JSON
                  </label>
                  <p className="mb-2 text-xs text-gray-500">
                    Edit the fields below. <code className="rounded bg-gray-100 px-1.5 py-0.5">_id</code>,
                    <code className="ml-1 rounded bg-gray-100 px-1.5 py-0.5">__v</code> and
                    <code className="ml-1 rounded bg-gray-100 px-1.5 py-0.5">passwordHash</code> are managed by the server.
                  </p>
                  <textarea
                    id="db-editor-json"
                    value={editorJson}
                    onChange={(e) => setEditorJson(e.target.value)}
                    spellCheck={false}
                    rows={18}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-xs text-gray-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  />
                </>
              )}
              {editorError && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  <span>{editorError}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-gray-100 p-4">
              <button
                type="button"
                onClick={closeEditor}
                disabled={editorSaving}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveEditor}
                disabled={editorSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:from-primary-700 hover:to-primary-800 disabled:opacity-60"
              >
                {editorSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {editorMode === 'create' ? 'Create' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
