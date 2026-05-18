import { useState, useMemo, useEffect } from 'react';
import { Filter, SlidersHorizontal, X, ChevronDown, Search, Loader2 } from 'lucide-react';
import { creditCards as staticCreditCards, CreditCard } from '../data/creditCards';
import { cardsAPI } from '../services/api';
import { normalizeApiCard } from '../utils/normalizeCard';
import CreditCardCard from './CreditCardCard';

interface Props {
  initialFilter?: string;
  onViewDetails: (card: CreditCard) => void;
  onNavigate: (page: string) => void;
}

export default function CardsListPage({ initialFilter, onViewDetails, onNavigate }: Props) {
  const currentYear = new Date().getFullYear();
  const [allCards, setAllCards] = useState<CreditCard[]>([]);
  const [totalInDb, setTotalInDb] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState(initialFilter || '');
  const [selectedBank, setSelectedBank] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [selectedNetwork, setSelectedNetwork] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const response = await cardsAPI.getAll({ limit: 500 });
        if (cancelled) return;
        if (response.success && response.data) {
          setAllCards(response.data.map((c) => normalizeApiCard(c as Record<string, unknown>)));
          const total = (response as { total?: number }).total;
          setTotalInDb(typeof total === 'number' ? total : response.data.length);
        } else {
          setAllCards(staticCreditCards);
          setTotalInDb(staticCreditCards.length);
          setLoadError(response.error || 'Could not load cards from database');
        }
      } catch (err) {
        if (!cancelled) {
          setAllCards(staticCreditCards);
          setTotalInDb(staticCreditCards.length);
          setLoadError(err instanceof Error ? err.message : 'Failed to load cards');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (initialFilter) {
      setSearchQuery(initialFilter);
    } else {
      setSearchQuery('');
      setSelectedBank('all');
      setSelectedCategory('all');
      setSelectedTier('all');
      setSelectedNetwork('all');
    }
  }, [initialFilter]);

  const banks = [...new Set(allCards.map((c) => c.bank))].sort();
  const categories = [...new Set(allCards.flatMap((c) => c.category))].sort();
  const tiers = ['Entry', 'Mid-Range', 'Premium', 'Super Premium', 'Ultra Premium'];
  const networks = ['Visa', 'Mastercard', 'RuPay', 'Amex', 'Diners'];

  const filteredCards = useMemo(() => {
    let cards = [...allCards];

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      cards = cards.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.bank.toLowerCase().includes(q) ||
        c.category.some(cat => cat.toLowerCase().includes(q)) ||
        c.bestFor.toLowerCase().includes(q) ||
        c.tier.toLowerCase().includes(q) ||
        c.network.toLowerCase().includes(q) ||
        c.highlights.some(h => h.toLowerCase().includes(q)) ||
        c.description.toLowerCase().includes(q)
      );
    }

    // Filters
    if (selectedBank !== 'all') cards = cards.filter(c => c.bank === selectedBank);
    if (selectedCategory !== 'all') cards = cards.filter(c => c.category.includes(selectedCategory));
    if (selectedTier !== 'all') cards = cards.filter(c => c.tier === selectedTier);
    if (selectedNetwork !== 'all') cards = cards.filter(c => c.network === selectedNetwork);

    // Sort
    switch (sortBy) {
      case 'rating': cards.sort((a, b) => b.rating - a.rating); break;
      case 'reviews': cards.sort((a, b) => b.reviewCount - a.reviewCount); break;
      case 'fee-low': cards.sort((a, b) => {
        const feeA = a.annualFee.includes('Nil') ? 0 : parseInt(a.annualFee.replace(/[^\d]/g, '')) || 0;
        const feeB = b.annualFee.includes('Nil') ? 0 : parseInt(b.annualFee.replace(/[^\d]/g, '')) || 0;
        return feeA - feeB;
      }); break;
      case 'fee-high': cards.sort((a, b) => {
        const feeA = a.annualFee.includes('Nil') ? 0 : parseInt(a.annualFee.replace(/[^\d]/g, '')) || 0;
        const feeB = b.annualFee.includes('Nil') ? 0 : parseInt(b.annualFee.replace(/[^\d]/g, '')) || 0;
        return feeB - feeA;
      }); break;
      default: cards.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating);
    }

    return cards;
  }, [allCards, searchQuery, selectedBank, selectedCategory, selectedTier, selectedNetwork, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedBank('all');
    setSelectedCategory('all');
    setSelectedTier('all');
    setSelectedNetwork('all');
    setSortBy('featured');
  };

  const activeFilterCount = [selectedBank, selectedCategory, selectedTier, selectedNetwork].filter(v => v !== 'all').length + (searchQuery ? 1 : 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* SEO Header */}
      <header className="mb-8">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-2 text-sm text-gray-500">
            <li><button onClick={() => onNavigate('home')} className="hover:text-primary-600">Home</button></li>
            <span>›</span>
            <li className="text-gray-800 font-medium">
              {searchQuery ? `Search: "${searchQuery}"` : 'All Credit Cards'}
            </li>
          </ol>
        </nav>
        <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
          {searchQuery
            ? `${searchQuery} Credit Cards in India`
            : `All Credit Cards in India ${currentYear}`}
        </h1>
        <p className="text-gray-600 text-sm md:text-base max-w-3xl">
          {searchQuery
            ? 'Compare and find the best credit cards across all major Indian banks.'
            : `Browse our full directory of ${totalInDb ?? allCards.length}+ credit cards from Indian banks. Filter by category, bank, tier, and more.`}
        </p>
      </header>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6 sticky top-[120px] z-30">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search credit cards..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 pr-10 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 w-full md:w-auto"
            >
              <option value="featured">Sort: Featured</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="reviews">Sort: Most Reviews</option>
              <option value="fee-low">Sort: Fee Low → High</option>
              <option value="fee-high">Sort: Fee High → Low</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${showFilters ? 'bg-primary-50 border-primary-200 text-primary-700' : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-primary-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-3 animate-fade-in-up">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Bank</label>
              <select value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)} className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="all">All Banks</option>
                {banks.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Category</label>
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="all">All Categories</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Tier</label>
              <select value={selectedTier} onChange={(e) => setSelectedTier(e.target.value)} className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="all">All Tiers</option>
                {tiers.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Network</label>
              <select value={selectedNetwork} onChange={(e) => setSelectedNetwork(e.target.value)} className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="all">All Networks</option>
                {networks.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="col-span-2 md:col-span-4 text-sm text-red-500 hover:text-red-600 flex items-center gap-1 justify-center mt-1">
                <X className="w-3.5 h-3.5" /> Clear all filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">
          {loading ? (
            'Loading credit cards…'
          ) : (
            <>
              Showing <strong className="text-gray-800">{filteredCards.length}</strong>
              {totalInDb != null && filteredCards.length !== totalInDb && (
                <> of <strong className="text-gray-800">{totalInDb}</strong></>
              )}{' '}
              credit cards
              {searchQuery && (
                <span>
                  {' '}
                  for "<strong className="text-primary-600">{searchQuery}</strong>"
                </span>
              )}
            </>
          )}
        </p>
        {activeFilterCount > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {selectedBank !== 'all' && (
              <span className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-xs px-2.5 py-1 rounded-full">
                {selectedBank}
                <button onClick={() => setSelectedBank('all')}><X className="w-3 h-3" /></button>
              </span>
            )}
            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1 bg-primary-50 text-primary-700 text-xs px-2.5 py-1 rounded-full">
                {selectedCategory}
                <button onClick={() => setSelectedCategory('all')}><X className="w-3 h-3" /></button>
              </span>
            )}
          </div>
        )}
      </div>

      {loadError && !loading && (
        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-6" role="status">
          {loadError} — showing cached listings. Start the API server for live database data.
        </p>
      )}

      {/* Cards Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
          <Loader2 className="w-10 h-10 animate-spin text-primary-600 mb-3" />
          <p className="text-sm">Loading all credit cards from database…</p>
        </div>
      ) : filteredCards.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCards.map(card => (
            <CreditCardCard key={card.id} card={card} onViewDetails={onViewDetails} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800 mb-2">No cards found</h3>
          <p className="text-gray-500 text-sm mb-4">Try adjusting your search or filters</p>
          <button onClick={clearFilters} className="text-primary-600 font-medium text-sm hover:text-primary-700">
            Clear all filters →
          </button>
        </div>
      )}

      {/* SEO Content */}
      <section className="mt-16 bg-white rounded-2xl border border-gray-100 p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">How to Choose the Best Credit Card in India</h2>
        <div className="prose prose-sm text-gray-600 max-w-none">
          <p>Choosing the right credit card can save you thousands of rupees annually and unlock premium experiences. Here's what to consider:</p>
          <h3 className="text-base font-bold text-gray-800 mt-4">1. Identify Your Spending Pattern</h3>
          <p>Look at where you spend the most — online shopping, dining, travel, fuel, or groceries. Match your primary spending category with the card that offers the highest rewards in that area.</p>
          <h3 className="text-base font-bold text-gray-800 mt-4">2. Annual Fee vs Benefits</h3>
          <p>Don't just look at the annual fee. Calculate the total value of rewards, lounge access, insurance, and other perks. A ₹5,000 annual fee card that gives ₹20,000 in benefits is better than a free card with minimal rewards.</p>
          <h3 className="text-base font-bold text-gray-800 mt-4">3. Check Eligibility</h3>
          <p>Each card has minimum income and CIBIL score requirements. Premium cards like HDFC Infinia need ₹30 lakh+ income, while entry cards like Kotak 811 just need an FD.</p>
          <h3 className="text-base font-bold text-gray-800 mt-4">4. Consider the Card Network</h3>
          <p>Visa and Mastercard are accepted almost everywhere globally. RuPay works great domestically and supports UPI. American Express and Diners have limited acceptance but premium benefits.</p>
        </div>
      </section>
    </div>
  );
}
