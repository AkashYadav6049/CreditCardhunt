import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  AlertTriangle,
  Building2,
  Crown,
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
  Users,
  X,
  FileText,
} from 'lucide-react';
import { authAPI, cardsAPI, clearStoredAdminToken, getStoredAdminToken, setStoredAdminToken, teamAPI } from '../services/api';
import { CreditCard as CreditCardType } from '../data/creditCards';
import {
  ASSIGNABLE_COLLECTIONS,
  type CollectionAccessLevel,
  type CollectionPermission,
  canManageCards,
  canWriteBlog,
  emptyPermissionMap,
  formatPermissionSummary,
  hasDatabaseAccess,
  permissionsArrayToMap,
  permissionsMapToArray,
} from '../utils/collectionPermissions';

type AdminRole = 'super-admin' | 'team-member';

interface AdminUser {
  _id: string;
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  lastLogin?: string;
  collectionPermissions?: CollectionPermission[];
  databaseAccess?: boolean;
  canManageCards?: boolean;
}

type AdminCard = CreditCardType & {
  id: string;
  _id?: string;
  active?: boolean;
};

interface CardFormState {
  name: string;
  bank: string;
  bankSlug: string;
  category: string;
  image: string;
  annualFee: string;
  joiningFee: string;
  interestRate: string;
  rewardRate: string;
  welcomeBonus: string;
  rating: string;
  reviewCount: string;
  highlights: string;
  bestFor: string;
  network: CreditCardType['network'];
  tier: CreditCardType['tier'];
  incomeRequired: string;
  loungeAccess: string;
  fuelSurcharge: string;
  foreignMarkup: string;
  slug: string;
  description: string;
  pros: string;
  cons: string;
  eligibility: string;
  documentsRequired: string;
  featured: boolean;
  trending: boolean;
  active: boolean;
}

interface TeamFormState {
  name: string;
  email: string;
  password: string;
  role: AdminRole;
  active: boolean;
  collectionAccess: Record<string, CollectionAccessLevel>;
}

const emptyCardForm: CardFormState = {
  name: '',
  bank: '',
  bankSlug: '',
  category: '',
  image: '💳',
  annualFee: '',
  joiningFee: '',
  interestRate: '',
  rewardRate: '',
  welcomeBonus: '',
  rating: '4.0',
  reviewCount: '0',
  highlights: '',
  bestFor: '',
  network: 'Visa',
  tier: 'Entry',
  incomeRequired: '',
  loungeAccess: '',
  fuelSurcharge: '',
  foreignMarkup: '',
  slug: '',
  description: '',
  pros: '',
  cons: '',
  eligibility: '',
  documentsRequired: '',
  featured: false,
  trending: false,
  active: true,
};

const emptyTeamForm: TeamFormState = {
  name: '',
  email: '',
  password: '',
  role: 'team-member',
  active: true,
  collectionAccess: emptyPermissionMap(),
};

function normalizeCard(card: any): AdminCard {
  return {
    ...card,
    id: card._id || card.id,
    _id: card._id,
  };
}

function normalizeUser(user: any): AdminUser {
  return {
    _id: user._id || user.id,
    id: user._id || user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    active: user.active,
    lastLogin: user.lastLogin,
    collectionPermissions: user.collectionPermissions,
    databaseAccess: user.databaseAccess,
    canManageCards: user.canManageCards,
  };
}

function splitList(value: string) {
  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function joinList(value: string[] | undefined) {
  return Array.isArray(value) ? value.join('\n') : '';
}

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getBankSlug(bank: string) {
  return toSlug(bank);
}

interface AdminPanelProps {
  onNavigate?: (page: string, filter?: string) => void;
}

export default function AdminPanel({ onNavigate }: AdminPanelProps = {}) {
  const [authStatus, setAuthStatus] = useState<'loading' | 'unauthenticated' | 'authenticated'>('loading');
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [loginError, setLoginError] = useState('');
  const [loginForm, setLoginForm] = useState({ email: 'admin@creditcardhunt.in', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<'cards' | 'team'>('cards');
  const [cards, setCards] = useState<AdminCard[]>([]);
  const [cardLoading, setCardLoading] = useState(true);
  const [cardError, setCardError] = useState('');
  const [cardSearch, setCardSearch] = useState('');
  const [showCardForm, setShowCardForm] = useState(false);
  const [editingCard, setEditingCard] = useState<AdminCard | null>(null);
  const [cardForm, setCardForm] = useState<CardFormState>(emptyCardForm);

  const [teamMembers, setTeamMembers] = useState<AdminUser[]>([]);
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamError, setTeamError] = useState('');
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [editingTeamMember, setEditingTeamMember] = useState<AdminUser | null>(null);
  const [teamForm, setTeamForm] = useState<TeamFormState>(emptyTeamForm);

  const isSuperAdmin = currentUser?.role === 'super-admin';
  const userCanManageCards = currentUser ? canManageCards(currentUser) : false;
  const userCanWriteBlog = currentUser ? canWriteBlog(currentUser) : false;
  const userHasDatabaseAccess = currentUser ? hasDatabaseAccess(currentUser) : false;

  useEffect(() => {
    const bootstrapAuth = async () => {
      const token = getStoredAdminToken();

      if (!token) {
        setAuthStatus('unauthenticated');
        return;
      }

      try {
        const response = await authAPI.me();

        if (response.success && response.data) {
          setCurrentUser(normalizeUser(response.data));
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

    bootstrapAuth();
  }, []);

  useEffect(() => {
    if (authStatus !== 'authenticated') return;

    void loadCards();

    if (currentUser?.role === 'super-admin') {
      void loadTeamMembers();
    }
  }, [authStatus, currentUser]);

  const loadCards = async () => {
    try {
      setCardLoading(true);
      setCardError('');
      const response = await cardsAPI.getAll({ limit: 500, sortBy: 'featured' });

      if (response.success && response.data) {
        setCards(response.data.map(normalizeCard));
      } else {
        setCardError(response.error || 'Failed to load cards');
      }
    } catch (error) {
      setCardError(error instanceof Error ? error.message : 'Failed to load cards');
    } finally {
      setCardLoading(false);
    }
  };

  const loadTeamMembers = async () => {
    try {
      setTeamLoading(true);
      setTeamError('');
      const response = await teamAPI.list();

      if (response.success && response.data) {
        setTeamMembers(response.data.map(normalizeUser));
      } else {
        setTeamError(response.error || 'Failed to load team members');
      }
    } catch (error) {
      setTeamError(error instanceof Error ? error.message : 'Failed to load team members');
    } finally {
      setTeamLoading(false);
    }
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoginError('');

    try {
      const response = await authAPI.login(loginForm.email.trim(), loginForm.password);

      if (!response.success || !response.data) {
        const msg = response.error || 'Login failed';
        if (/database not connected|connection failed/i.test(msg)) {
          setLoginError(
            'Database not connected. Open https://creditcardhunt.in/api/health (use creditcardhunt.in without www). If mongo is disconnected, redeploy from GitHub or set MONGODB_URI in Hostinger hPanel and allow 0.0.0.0/0 in Atlas Network Access.',
          );
        } else if (msg === 'Invalid credentials') {
          setLoginError(
            'Invalid email or password. Use admin@creditcardhunt.in and the exact SUPER_ADMIN_PASSWORD from server/.env. If you changed .env, run: cd server && npm run sync-admin, then restart the API.',
          );
        } else if ((response as { networkFailure?: boolean }).networkFailure) {
          setLoginError(`${msg} Start the API with: npm run server (or npm run dev).`);
        } else {
          setLoginError(msg);
        }
        return;
      }

      setStoredAdminToken(response.data.token);
      setCurrentUser(normalizeUser(response.data.user));
      setAuthStatus('authenticated');
      setLoginForm({ email: '', password: '' });
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Unable to log in');
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // ignore logout errors
    }

    clearStoredAdminToken();
    setCurrentUser(null);
    setAuthStatus('unauthenticated');
  };

  const resetCardForm = () => {
    setEditingCard(null);
    setCardForm(emptyCardForm);
    setShowCardForm(false);
  };

  const resetTeamForm = () => {
    setEditingTeamMember(null);
    setTeamForm(emptyTeamForm);
    setShowTeamForm(false);
  };

  const openCardForm = (card?: AdminCard) => {
    if (card) {
      setEditingCard(card);
      setCardForm({
        name: card.name,
        bank: card.bank,
        bankSlug: card.bankSlug || getBankSlug(card.bank),
        category: card.category.join(', '),
        image: card.image,
        annualFee: card.annualFee,
        joiningFee: card.joiningFee,
        interestRate: card.interestRate,
        rewardRate: card.rewardRate,
        welcomeBonus: card.welcomeBonus,
        rating: String(card.rating),
        reviewCount: String(card.reviewCount),
        highlights: joinList(card.highlights),
        bestFor: card.bestFor,
        network: card.network,
        tier: card.tier,
        incomeRequired: card.incomeRequired,
        loungeAccess: card.loungeAccess,
        fuelSurcharge: card.fuelSurcharge,
        foreignMarkup: card.foreignMarkup,
        slug: card.slug,
        description: card.description,
        pros: joinList(card.pros),
        cons: joinList(card.cons),
        eligibility: joinList(card.eligibility),
        documentsRequired: joinList(card.documentsRequired),
        featured: Boolean(card.featured),
        trending: Boolean(card.trending),
        active: card.active !== false,
      });
    } else {
      setEditingCard(null);
      setCardForm(emptyCardForm);
    }

    setShowCardForm(true);
  };

  const openTeamForm = (member?: AdminUser) => {
    if (member) {
      setEditingTeamMember(member);
      setTeamForm({
        name: member.name,
        email: member.email,
        password: '',
        role: member.role,
        active: member.active,
        collectionAccess: permissionsArrayToMap(member.collectionPermissions),
      });
    } else {
      setEditingTeamMember(null);
      setTeamForm(emptyTeamForm);
    }

    setShowTeamForm(true);
  };

  const handleCardFieldChange = (field: keyof CardFormState, value: string | boolean) => {
    setCardForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleTeamFieldChange = (field: keyof TeamFormState, value: string | boolean) => {
    setTeamForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCollectionAccessChange = (collection: string, access: CollectionAccessLevel) => {
    setTeamForm((prev) => ({
      ...prev,
      collectionAccess: { ...prev.collectionAccess, [collection]: access },
    }));
  };

  const submitCard = async (event: FormEvent) => {
    event.preventDefault();

    const payload = {
      name: cardForm.name.trim(),
      bank: cardForm.bank.trim(),
      bankSlug: cardForm.bankSlug.trim() || getBankSlug(cardForm.bank),
      category: splitList(cardForm.category),
      image: cardForm.image.trim() || '💳',
      annualFee: cardForm.annualFee.trim(),
      joiningFee: cardForm.joiningFee.trim(),
      interestRate: cardForm.interestRate.trim(),
      rewardRate: cardForm.rewardRate.trim(),
      welcomeBonus: cardForm.welcomeBonus.trim(),
      rating: Number(cardForm.rating),
      reviewCount: Number(cardForm.reviewCount),
      highlights: splitList(cardForm.highlights),
      bestFor: cardForm.bestFor.trim(),
      network: cardForm.network,
      tier: cardForm.tier,
      incomeRequired: cardForm.incomeRequired.trim(),
      loungeAccess: cardForm.loungeAccess.trim(),
      fuelSurcharge: cardForm.fuelSurcharge.trim(),
      foreignMarkup: cardForm.foreignMarkup.trim(),
      slug: cardForm.slug.trim() || toSlug(cardForm.name),
      description: cardForm.description.trim(),
      pros: splitList(cardForm.pros),
      cons: splitList(cardForm.cons),
      eligibility: splitList(cardForm.eligibility),
      documentsRequired: splitList(cardForm.documentsRequired),
      featured: cardForm.featured,
      trending: cardForm.trending,
      active: cardForm.active,
    };

    const requiredFields: Array<[keyof typeof payload, string]> = [
      ['name', 'Card name'],
      ['bank', 'Bank'],
      ['annualFee', 'Annual fee'],
      ['joiningFee', 'Joining fee'],
      ['interestRate', 'Interest rate'],
      ['rewardRate', 'Reward rate'],
      ['welcomeBonus', 'Welcome bonus'],
      ['bestFor', 'Best for'],
      ['incomeRequired', 'Income required'],
      ['loungeAccess', 'Lounge access'],
      ['fuelSurcharge', 'Fuel surcharge'],
      ['foreignMarkup', 'Foreign markup'],
      ['description', 'Description'],
    ];

    const missing = requiredFields.find(([field]) => !String(payload[field]).trim());
    if (missing) {
      alert(`${missing[1]} is required.`);
      return;
    }

    if (!payload.category.length) {
      alert('At least one category is required.');
      return;
    }

    if (!payload.highlights.length || !payload.pros.length || !payload.cons.length) {
      alert('Please add at least one highlight, pro, and con.');
      return;
    }

    try {
      const response = editingCard ? await cardsAPI.update(editingCard.id, payload) : await cardsAPI.create(payload);

      if (!response.success) {
        alert(response.error || 'Unable to save card');
        return;
      }

      await loadCards();
      resetCardForm();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to save card');
    }
  };

  const submitTeamMember = async (event: FormEvent) => {
    event.preventDefault();

    const payload = {
      name: teamForm.name.trim(),
      email: teamForm.email.trim(),
      password: teamForm.password,
      role: teamForm.role,
      active: teamForm.active,
      collectionPermissions:
        teamForm.role === 'super-admin' ? [] : permissionsMapToArray(teamForm.collectionAccess),
    };

    if (!payload.name || !payload.email || (!editingTeamMember && !payload.password)) {
      alert('Name, email, and password are required.');
      return;
    }

    try {
      const response = editingTeamMember ? await teamAPI.update(editingTeamMember.id, payload) : await teamAPI.create(payload);

      if (!response.success) {
        alert(response.error || 'Unable to save team member');
        return;
      }

      await loadTeamMembers();
      resetTeamForm();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to save team member');
    }
  };

  const deactivateTeamMember = async (member: AdminUser) => {
    if (!confirm(`Deactivate ${member.name}?`)) return;

    try {
      const response = await teamAPI.remove(member.id);
      if (!response.success) {
        alert(response.error || 'Unable to deactivate team member');
        return;
      }

      await loadTeamMembers();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to deactivate team member');
    }
  };

  const filteredCards = useMemo(() => {
    const query = cardSearch.trim().toLowerCase();
    if (!query) return cards;

    return cards.filter((card) => {
      const haystack = [card.name, card.bank, card.bankSlug, card.slug, card.bestFor, card.description, card.category.join(' '), card.rewardRate, card.annualFee]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [cards, cardSearch]);

  if (authStatus === 'loading') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary-600" />
        <p className="text-gray-600">Checking admin session...</p>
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
          <h1 className="mb-2 text-2xl font-extrabold text-gray-900">Admin Sign In</h1>
          <p className="mb-6 text-sm text-gray-500">Sign in to manage the directory, update card details, and manage team members.</p>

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
                className={inputClass}
                placeholder="admin@creditcardhunt.in"
                autoComplete="email"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                  className={`${inputClass} pr-12`}
                  placeholder="Enter password"
                  autoComplete="current-password"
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
              <Crown className="h-3.5 w-3.5" /> Admin Workspace
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900 md:text-4xl">Directory Control Panel</h1>
            <p className="mt-2 max-w-2xl text-sm text-gray-600">
              {currentUser?.role === 'super-admin'
                ? 'Super admin access. You can manage credit cards and create or edit team members.'
                : 'Team member access. You can update the directory and publish changes from this panel.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-gray-200 px-4 py-3 text-sm">
              <p className="text-xs uppercase tracking-wide text-gray-400">Signed in as</p>
              <p className="font-semibold text-gray-900">{currentUser?.name}</p>
              <p className="text-xs text-gray-500">{currentUser?.email}</p>
            </div>
            <div className="rounded-2xl border border-gray-200 px-4 py-3 text-sm">
              <p className="text-xs uppercase tracking-wide text-gray-400">Role</p>
              <p className="font-semibold capitalize text-gray-900">{currentUser?.role.replace('-', ' ')}</p>
            </div>
            {onNavigate && userCanWriteBlog && (
              <button
                onClick={() => onNavigate('blog-design')}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow transition hover:bg-primary-700"
              >
                <FileText className="h-4 w-4" /> Blog Form
              </button>
            )}
            {onNavigate && userHasDatabaseAccess && (
              <button
                onClick={() => onNavigate('database')}
                className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white shadow transition hover:bg-black"
              >
                Database
              </button>
            )}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {(isSuperAdmin || userCanManageCards) && (
            <button
              onClick={() => setActiveTab('cards')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${activeTab === 'cards' ? 'bg-primary-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              <Building2 className="h-4 w-4" /> Cards
            </button>
          )}
          <button
            onClick={() => setActiveTab('team')}
            disabled={!isSuperAdmin}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${activeTab === 'team' ? 'bg-primary-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} ${!isSuperAdmin ? 'cursor-not-allowed opacity-50' : ''}`}
          >
            <Users className="h-4 w-4" /> Team
          </button>
        </div>
      </header>

      {activeTab === 'cards' && !userCanManageCards && !isSuperAdmin && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          You do not have permission to manage credit cards. Open <strong>Database</strong> for collections assigned to
          your account.
        </div>
      )}

      {activeTab === 'cards' && (userCanManageCards || isSuperAdmin) && (
        <section className="space-y-6">
          <div className="flex flex-col gap-3 rounded-3xl border border-gray-100 bg-white p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Credit Card Listings</h2>
              <p className="text-sm text-gray-500">Update cards, fees, benefits, and SEO details from one place.</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  value={cardSearch}
                  onChange={(event) => setCardSearch(event.target.value)}
                  placeholder="Search cards"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 sm:w-64"
                />
              </div>
              <button
                onClick={() => openCardForm()}
                disabled={!userCanManageCards}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus className="h-4 w-4" /> Add Card
              </button>
              <button
                onClick={loadCards}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                <RefreshCcw className="h-4 w-4" /> Refresh
              </button>
            </div>
          </div>

          {cardError && (
            <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{cardError}</span>
            </div>
          )}

          {showCardForm && (
            <form onSubmit={submitCard} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{editingCard ? 'Edit Card' : 'Add New Card'}</h3>
                  <p className="text-sm text-gray-500">Complete all required fields before saving.</p>
                </div>
                <button type="button" onClick={resetCardForm} className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-5">
                  <Field label="Card Name" required>
                    <input value={cardForm.name} onChange={(e) => handleCardFieldChange('name', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Bank" required>
                    <input value={cardForm.bank} onChange={(e) => handleCardFieldChange('bank', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Bank Slug" hint="Auto-generated from bank if left blank">
                    <input value={cardForm.bankSlug} onChange={(e) => handleCardFieldChange('bankSlug', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Card Slug" required hint="URL-friendly slug">
                    <input value={cardForm.slug} onChange={(e) => handleCardFieldChange('slug', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Image / Emoji">
                    <input value={cardForm.image} onChange={(e) => handleCardFieldChange('image', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Categories" required hint="Comma separated">
                    <input value={cardForm.category} onChange={(e) => handleCardFieldChange('category', e.target.value)} className={inputClass} placeholder="Travel, Premium, Rewards" />
                  </Field>
                  <Field label="Best For" required>
                    <input value={cardForm.bestFor} onChange={(e) => handleCardFieldChange('bestFor', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Network" required>
                    <select value={cardForm.network} onChange={(e) => handleCardFieldChange('network', e.target.value as CreditCardType['network'])} className={inputClass}>
                      <option value="Visa">Visa</option>
                      <option value="Mastercard">Mastercard</option>
                      <option value="RuPay">RuPay</option>
                      <option value="Amex">Amex</option>
                      <option value="Diners">Diners</option>
                    </select>
                  </Field>
                  <Field label="Tier" required>
                    <select value={cardForm.tier} onChange={(e) => handleCardFieldChange('tier', e.target.value as CreditCardType['tier'])} className={inputClass}>
                      <option value="Entry">Entry</option>
                      <option value="Mid-Range">Mid-Range</option>
                      <option value="Premium">Premium</option>
                      <option value="Super Premium">Super Premium</option>
                      <option value="Ultra Premium">Ultra Premium</option>
                    </select>
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Annual Fee" required>
                      <input value={cardForm.annualFee} onChange={(e) => handleCardFieldChange('annualFee', e.target.value)} className={inputClass} />
                    </Field>
                    <Field label="Joining Fee" required>
                      <input value={cardForm.joiningFee} onChange={(e) => handleCardFieldChange('joiningFee', e.target.value)} className={inputClass} />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Interest Rate" required>
                      <input value={cardForm.interestRate} onChange={(e) => handleCardFieldChange('interestRate', e.target.value)} className={inputClass} />
                    </Field>
                    <Field label="Reward Rate" required>
                      <input value={cardForm.rewardRate} onChange={(e) => handleCardFieldChange('rewardRate', e.target.value)} className={inputClass} />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Welcome Bonus" required>
                      <input value={cardForm.welcomeBonus} onChange={(e) => handleCardFieldChange('welcomeBonus', e.target.value)} className={inputClass} />
                    </Field>
                    <Field label="Rating" required>
                      <input type="number" step="0.1" min="0" max="5" value={cardForm.rating} onChange={(e) => handleCardFieldChange('rating', e.target.value)} className={inputClass} />
                    </Field>
                  </div>
                  <Field label="Review Count" required>
                    <input type="number" min="0" value={cardForm.reviewCount} onChange={(e) => handleCardFieldChange('reviewCount', e.target.value)} className={inputClass} />
                  </Field>
                </div>

                <div className="space-y-5">
                  <Field label="Highlights" required hint="One per line">
                    <textarea rows={4} value={cardForm.highlights} onChange={(e) => handleCardFieldChange('highlights', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Description" required>
                    <textarea rows={5} value={cardForm.description} onChange={(e) => handleCardFieldChange('description', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Pros" required hint="One per line">
                    <textarea rows={4} value={cardForm.pros} onChange={(e) => handleCardFieldChange('pros', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Cons" required hint="One per line">
                    <textarea rows={4} value={cardForm.cons} onChange={(e) => handleCardFieldChange('cons', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Eligibility" required hint="One per line">
                    <textarea rows={4} value={cardForm.eligibility} onChange={(e) => handleCardFieldChange('eligibility', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Documents Required" required hint="One per line">
                    <textarea rows={4} value={cardForm.documentsRequired} onChange={(e) => handleCardFieldChange('documentsRequired', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Income Required" required>
                    <input value={cardForm.incomeRequired} onChange={(e) => handleCardFieldChange('incomeRequired', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Lounge Access" required>
                    <input value={cardForm.loungeAccess} onChange={(e) => handleCardFieldChange('loungeAccess', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Fuel Surcharge" required>
                    <input value={cardForm.fuelSurcharge} onChange={(e) => handleCardFieldChange('fuelSurcharge', e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Foreign Markup" required>
                    <input value={cardForm.foreignMarkup} onChange={(e) => handleCardFieldChange('foreignMarkup', e.target.value)} className={inputClass} />
                  </Field>
                  <div className="grid grid-cols-3 gap-4">
                    <ToggleField label="Featured" checked={cardForm.featured} onChange={(value) => handleCardFieldChange('featured', value)} />
                    <ToggleField label="Trending" checked={cardForm.trending} onChange={(value) => handleCardFieldChange('trending', value)} />
                    <ToggleField label="Active" checked={cardForm.active} onChange={(value) => handleCardFieldChange('active', value)} />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800">
                  <Save className="h-4 w-4" /> {editingCard ? 'Update Card' : 'Save Card'}
                </button>
                <button type="button" onClick={resetCardForm} className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {cardLoading ? (
            <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center">
              <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary-600" />
              <p className="text-sm text-gray-500">Loading cards...</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <Th>Card</Th>
                      <Th>Bank</Th>
                      <Th>Fee</Th>
                      <Th>Rating</Th>
                      <Th>Status</Th>
                      <Th className="text-right">Actions</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCards.map((card) => (
                      <tr key={card.id} className="border-t border-gray-100 hover:bg-gray-50/60">
                        <Td>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-lg">{card.image}</div>
                            <div>
                              <p className="font-semibold text-gray-900">{card.name}</p>
                              <p className="text-xs text-gray-500">{card.tier} • {card.network}</p>
                            </div>
                          </div>
                        </Td>
                        <Td>{card.bank}</Td>
                        <Td>{card.annualFee}</Td>
                        <Td>
                          <span className="inline-flex items-center gap-1 font-semibold text-gray-900">
                            {card.rating} <span className="text-amber-400">★</span>
                          </span>
                        </Td>
                        <Td>
                          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${card.active === false ? 'bg-gray-100 text-gray-700' : card.featured ? 'bg-amber-100 text-amber-800' : card.trending ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                            {card.active === false ? 'Inactive' : card.featured ? 'Featured' : card.trending ? 'Trending' : 'Active'}
                          </span>
                        </Td>
                        <Td className="text-right">
                          <div className="flex justify-end gap-2">
                            <IconButton onClick={() => openCardForm(card)} title="Edit">
                              <PencilLine className="h-4 w-4" />
                            </IconButton>
                            <IconButton
                              onClick={async () => {
                                if (!confirm(`Delete ${card.name}?`)) return;
                                const response = await cardsAPI.delete(card.id);
                                if (!response.success) {
                                  alert(response.error || 'Unable to delete card');
                                  return;
                                }
                                await loadCards();
                              }}
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </IconButton>
                          </div>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!filteredCards.length && (
                <div className="border-t border-gray-100 p-10 text-center text-sm text-gray-500">No cards match your search.</div>
              )}
            </div>
          )}
        </section>
      )}

      {activeTab === 'team' && (
        <section className="space-y-6">
          {!isSuperAdmin && (
            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">Team management is available only for the super admin.</div>
          )}

          {isSuperAdmin && (
            <>
              <div className="flex flex-col gap-3 rounded-3xl border border-gray-100 bg-white p-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Team Members</h2>
                  <p className="text-sm text-gray-500">Create and manage multiple editors for the directory.</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={loadTeamMembers} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
                    <RefreshCcw className="h-4 w-4" /> Refresh
                  </button>
                  <button onClick={() => openTeamForm()} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800">
                    <Plus className="h-4 w-4" /> Add Member
                  </button>
                </div>
              </div>

              {teamError && (
                <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  <span>{teamError}</span>
                </div>
              )}

              {showTeamForm && (
                <form onSubmit={submitTeamMember} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{editingTeamMember ? 'Edit Team Member' : 'Create Team Member'}</h3>
                      <p className="text-sm text-gray-500">Only the super admin can create, edit, or deactivate users.</p>
                    </div>
                    <button type="button" onClick={resetTeamForm} className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600">
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Field label="Name" required>
                      <input value={teamForm.name} onChange={(e) => handleTeamFieldChange('name', e.target.value)} className={inputClass} />
                    </Field>
                    <Field label="Email" required>
                      <input type="email" value={teamForm.email} onChange={(e) => handleTeamFieldChange('email', e.target.value)} className={inputClass} />
                    </Field>
                    <Field label="Password" required={!editingTeamMember} hint={editingTeamMember ? 'Leave blank to keep current password' : undefined}>
                      <input type="password" value={teamForm.password} onChange={(e) => handleTeamFieldChange('password', e.target.value)} className={inputClass} />
                    </Field>
                    <Field label="Role" required>
                      <select value={teamForm.role} onChange={(e) => handleTeamFieldChange('role', e.target.value as AdminRole)} className={inputClass}>
                        <option value="team-member">Team Member</option>
                        <option value="super-admin">Super Admin</option>
                      </select>
                    </Field>
                    <ToggleField label="Active" checked={teamForm.active} onChange={(value) => handleTeamFieldChange('active', value)} />
                  </div>

                  {teamForm.role === 'team-member' && (
                    <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-4 md:col-span-2">
                      <p className="mb-1 text-sm font-semibold text-gray-900">MongoDB collection access</p>
                      <p className="mb-4 text-xs text-gray-500">
                        Choose which collections this member can open in Database, and whether they can only view or
                        also edit documents.
                      </p>
                      <div className="space-y-3">
                        {ASSIGNABLE_COLLECTIONS.map((collection) => (
                          <div
                            key={collection}
                            className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <span className="text-sm font-medium text-gray-800">{collection}</span>
                            <div className="flex flex-wrap gap-2">
                              {(
                                [
                                  ['none', 'No access'],
                                  ['read', 'Read only'],
                                  ['write', 'Read & write'],
                                ] as const
                              ).map(([level, label]) => (
                                <label
                                  key={level}
                                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                                    teamForm.collectionAccess[collection] === level
                                      ? 'border-primary-500 bg-primary-50 text-primary-800'
                                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`perm-${collection}`}
                                    className="sr-only"
                                    checked={teamForm.collectionAccess[collection] === level}
                                    onChange={() => handleCollectionAccessChange(collection, level)}
                                  />
                                  {label}
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-3 md:col-span-2">
                    <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800">
                      <Save className="h-4 w-4" /> {editingTeamMember ? 'Update Member' : 'Create Member'}
                    </button>
                    <button type="button" onClick={resetTeamForm} className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {teamLoading ? (
                <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center">
                  <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary-600" />
                  <p className="text-sm text-gray-500">Loading team members...</p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead className="bg-gray-50 text-gray-600">
                        <tr>
                          <Th>Member</Th>
                          <Th>Email</Th>
                          <Th>Role</Th>
                          <Th>Database access</Th>
                          <Th>Status</Th>
                          <Th>Last Login</Th>
                          <Th className="text-right">Actions</Th>
                        </tr>
                      </thead>
                      <tbody>
                        {teamMembers.map((member) => (
                          <tr key={member.id} className="border-t border-gray-100 hover:bg-gray-50/60">
                            <Td>
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 font-bold text-primary-700">
                                  {member.name.slice(0, 1).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-900">{member.name}</p>
                                  <p className="text-xs text-gray-500">ID: {member.id}</p>
                                </div>
                              </div>
                            </Td>
                            <Td>{member.email}</Td>
                            <Td>
                              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 capitalize">
                                {member.role.replace('-', ' ')}
                              </span>
                            </Td>
                            <Td className="max-w-xs text-xs text-gray-600">
                              {member.role === 'super-admin'
                                ? 'All collections'
                                : formatPermissionSummary(member.collectionPermissions)}
                            </Td>
                            <Td>
                              <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${member.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'}`}>
                                {member.active ? 'Active' : 'Inactive'}
                              </span>
                            </Td>
                            <Td>{member.lastLogin ? new Date(member.lastLogin).toLocaleString() : 'Never'}</Td>
                            <Td className="text-right">
                              <div className="flex justify-end gap-2">
                                <IconButton onClick={() => openTeamForm(member)} title="Edit">
                                  <PencilLine className="h-4 w-4" />
                                </IconButton>
                                <IconButton onClick={() => deactivateTeamMember(member)} title="Deactivate">
                                  <Trash2 className="h-4 w-4" />
                                </IconButton>
                              </div>
                            </Td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

    </div>
  );
}

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-gray-700">
        {label} {required ? <span className="text-red-500">*</span> : null}
      </span>
      {hint ? <span className="block text-xs text-gray-400">{hint}</span> : null}
      {children}
    </label>
  );
}

function ToggleField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition ${checked ? 'border-primary-200 bg-primary-50 text-primary-700' : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}`}
    >
      <span>{label}</span>
      <span className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition ${checked ? 'bg-primary-600' : 'bg-gray-300'}`}>
        <span className={`h-4 w-4 rounded-full bg-white transition ${checked ? 'translate-x-4' : 'translate-x-0'}`} />
      </span>
    </button>
  );
}

function Th({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <th className={`px-5 py-4 text-xs font-semibold uppercase tracking-wider ${className}`}>{children}</th>;
}

function Td({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <td className={`px-5 py-4 align-top text-sm text-gray-600 ${className}`}>{children}</td>;
}

function IconButton({ children, onClick, title }: { children: ReactNode; onClick: () => void; title: string }) {
  return (
    <button onClick={onClick} title={title} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700">
      {children}
    </button>
  );
}

const inputClass = 'w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20';