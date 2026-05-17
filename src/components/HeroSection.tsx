import { Search, TrendingUp, Shield, Zap, ChevronRight, Star } from 'lucide-react';
import { useState } from 'react';

interface HeroProps {
  onNavigate: (page: string, filter?: string) => void;
  onSearch: (query: string) => void;
}

export default function HeroSection({ onNavigate, onSearch }: HeroProps) {
  const [searchValue, setSearchValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      onSearch(searchValue.trim());
    }
  };

  const quickSearches = [
    'Best Travel Card', 'Lifetime Free', 'Cashback Cards', 'HDFC Cards', 'Lounge Access', 'Low Annual Fee'
  ];

  return (
    <section className="relative overflow-hidden" aria-label="Hero section - Find the best credit cards in India">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50" />
      <div className="absolute inset-0 opacity-30" style={{
        backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(168, 85, 247, 0.1) 0%, transparent 50%), radial-gradient(circle at 40% 80%, rgba(14, 165, 233, 0.1) 0%, transparent 50%)'
      }} />

      {/* Floating elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-primary-200/20 rounded-full blur-xl animate-pulse" />
      <div className="absolute bottom-20 right-10 w-32 h-32 bg-purple-200/20 rounded-full blur-xl animate-pulse" />

      <div className="relative max-w-7xl mx-auto px-4 pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="text-center max-w-4xl mx-auto">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-full px-4 py-1.5 mb-6 shadow-sm">
            <div className="flex -space-x-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              ))}
            </div>
            <span className="text-xs font-medium text-gray-600">Trusted by <strong>2,00,000+</strong> Indians</span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 mb-5 leading-[1.1] tracking-tight">
            Find The <span className="gradient-text">Best Credit Cards</span> For your Lifestyle
          </h1>

          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto mb-8 leading-relaxed">
            Compare <strong>200+ credit cards</strong> from India's top banks. Whether you need <em>cashback, travel rewards, or premium benefits</em> — we help you make the smartest choice.
          </p>

          {/* Search */}
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto mb-6 px-1 sm:px-0" role="search" aria-label="Search credit cards">
            <div className="flex flex-col gap-2 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl shadow-gray-200/50 transition-shadow focus-within:border-primary-200 focus-within:shadow-2xl focus-within:shadow-primary-200/30 sm:flex-row sm:items-stretch sm:gap-0 sm:p-1.5">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 sm:left-4" />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search by card name, bank, or category..."
                  className="w-full min-w-0 rounded-xl border-0 bg-transparent py-3 pl-11 pr-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none sm:py-3.5 sm:pl-12 sm:pr-4 md:text-base"
                  aria-label="Search credit cards"
                />
              </div>
              <button
                type="submit"
                className="w-full shrink-0 rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:from-primary-700 hover:to-primary-800 sm:w-auto sm:px-6 md:px-8"
              >
                Search Cards
              </button>
            </div>
          </form>

          {/* Quick Search Tags */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            <span className="text-xs text-gray-400">Popular:</span>
            {quickSearches.map(tag => (
              <button
                key={tag}
                onClick={() => onSearch(tag)}
                className="text-xs bg-white/70 hover:bg-white text-gray-600 hover:text-primary-600 px-3 py-1.5 rounded-full border border-gray-200 hover:border-primary-200 transition-all"
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { icon: <TrendingUp className="w-5 h-5 text-primary-500" />, value: '200+', label: 'Credit Cards Listed' },
              { icon: <Shield className="w-5 h-5 text-green-500" />, value: '30+', label: 'Bank Partners' },
              { icon: <Zap className="w-5 h-5 text-amber-500" />, value: '50K+', label: 'Monthly Comparisons' },
              { icon: <Star className="w-5 h-5 text-purple-500" />, value: '4.8/5', label: 'User Rating' },
            ].map((stat, i) => (
              <div key={i} className="bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100 p-4 hover:bg-white hover:shadow-md transition-all">
                <div className="flex items-center justify-center mb-2">{stat.icon}</div>
                <p className="text-2xl font-extrabold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap justify-center gap-3 mt-10">
            <button
              onClick={() => onNavigate('cards')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl"
            >
              Explore All Cards <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('compare')}
              className="inline-flex items-center gap-2 bg-white text-gray-700 px-6 py-3 rounded-xl text-sm font-semibold border border-gray-200 hover:border-primary-200 hover:text-primary-600 transition-all shadow-sm hover:shadow-md"
            >
              Compare Cards
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
