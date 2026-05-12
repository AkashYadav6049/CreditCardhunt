import { ArrowRight, TrendingUp, Star, Zap, Shield, Award, ChevronRight } from 'lucide-react';
import { creditCards, categories, banks, CreditCard } from '../data/creditCards';
import CreditCardCard from './CreditCardCard';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
  onViewDetails: (card: CreditCard) => void;
}

export function FeaturedCards({ onNavigate, onViewDetails }: Props) {
  const featured = creditCards.filter(c => c.featured);

  return (
    <section className="py-16 bg-white" aria-label="Featured credit cards">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-2 block">⭐ Editor's Picks</span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900">
              Featured Credit Cards
            </h2>
            <p className="text-gray-500 text-sm mt-1">Hand-picked by our experts based on value, rewards, and user ratings</p>
          </div>
          <button
            onClick={() => onNavigate('cards')}
            className="hidden md:flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            View All <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map(card => (
            <CreditCardCard key={card.id} card={card} onViewDetails={onViewDetails} />
          ))}
        </div>

        <div className="text-center mt-8 md:hidden">
          <button onClick={() => onNavigate('cards')} className="text-primary-600 font-semibold text-sm">
            View All Cards →
          </button>
        </div>
      </div>
    </section>
  );
}

export function TrendingCards({ onNavigate, onViewDetails }: Props) {
  const trending = creditCards.filter(c => c.trending);

  return (
    <section className="py-16 bg-gradient-to-b from-gray-50 to-white" aria-label="Trending credit cards">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-rose-500 uppercase tracking-wider mb-2 block flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Trending Now
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900">
              Most Popular Right Now
            </h2>
            <p className="text-gray-500 text-sm mt-1">Cards that Indians are applying for the most this month</p>
          </div>
          <button
            onClick={() => onNavigate('cards')}
            className="hidden md:flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            Explore All <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trending.map(card => (
            <CreditCardCard key={card.id} card={card} onViewDetails={onViewDetails} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CategoriesSection({ onNavigate }: { onNavigate: (page: string, filter?: string) => void }) {
  return (
    <section className="py-16 bg-white" aria-label="Credit card categories">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-2 block">Browse by Type</span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
            Find Cards by Category
          </h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            Whether you want cashback on shopping, miles for travel, or premium lounge access — we have the right category for you.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map(cat => (
            <button
              key={cat.slug}
              onClick={() => onNavigate('cards', cat.name)}
              className="bg-white rounded-2xl border border-gray-100 p-5 text-left hover:border-primary-200 hover:shadow-lg transition-all group card-hover"
            >
              <span className="text-3xl mb-3 block">{cat.icon}</span>
              <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-primary-600 transition-colors">
                {cat.name} Cards
              </h3>
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">{cat.description}</p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-600">
                {cat.count} cards <ChevronRight className="w-3 h-3" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BanksSection({ onNavigate }: { onNavigate: (page: string, filter?: string) => void }) {
  return (
    <section className="py-16 bg-gradient-to-b from-white to-gray-50" aria-label="Browse by bank">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-2 block">🏦 Browse by Bank</span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
            Top Credit Card Issuing Banks
          </h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            India's leading banks offering the best credit cards with exclusive benefits and reward programs.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {banks.slice(0, 8).map(bank => (
            <button
              key={bank.slug}
              onClick={() => onNavigate('cards', bank.name)}
              className="inline-flex items-center gap-2 bg-white rounded-full border border-gray-200 px-5 py-3 hover:border-primary-200 hover:shadow-md transition-all group"
            >
              <span className="text-xl">{bank.logo}</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-600">{bank.name}</span>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{bank.cardCount}</span>
            </button>
          ))}
        </div>

        <div className="text-center">
          <button onClick={() => onNavigate('banks')} className="text-primary-600 font-semibold text-sm hover:text-primary-700">
            View All Banks →
          </button>
        </div>
      </div>
    </section>
  );
}

export function WhyChooseUs() {
  const features = [
    {
      icon: <Shield className="w-7 h-7 text-primary-500" />,
      title: 'Unbiased Reviews',
      description: 'We provide honest, data-driven reviews without any hidden agenda. Our recommendations are based on actual card value.'
    },
    {
      icon: <Zap className="w-7 h-7 text-amber-500" />,
      title: 'Real-Time Updates',
      description: 'Card benefits change frequently. We keep our database updated with the latest offers, fees, and reward rates.'
    },
    {
      icon: <Star className="w-7 h-7 text-purple-500" />,
      title: 'Expert Analysis',
      description: 'Our team of finance experts analyzes each card\'s true value considering hidden fees, reward caps, and redemption value.'
    },
    {
      icon: <Award className="w-7 h-7 text-green-500" />,
      title: 'Comprehensive Database',
      description: '200+ credit cards from 30+ banks, all in one place. Compare side-by-side with detailed specifications.'
    }
  ];

  return (
    <section className="py-16 bg-white" aria-label="Why choose CreditCardHunt">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
            Why <span className="gradient-text">CreditCardHunt</span>?
          </h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            India's most trusted platform for credit card comparisons and recommendations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div key={i} className="bg-gray-50 rounded-2xl p-6 text-center hover:bg-white hover:shadow-lg hover:border-gray-100 border border-transparent transition-all">
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                {f.icon}
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function QuickTips() {
  const tips = [
    {
      emoji: '💡',
      title: 'Always Pay Full Balance',
      tip: 'Credit card interest rates are 36-42% p.a. Never carry forward a balance. Set up auto-pay for full amount.'
    },
    {
      emoji: '📊',
      title: 'Keep Utilization Under 30%',
      tip: 'Using more than 30% of your credit limit hurts your CIBIL score. Request limit increases if needed.'
    },
    {
      emoji: '🔄',
      title: 'Use the Right Card',
      tip: 'Use different cards for different spend categories to maximize rewards. Each card excels in specific areas.'
    },
    {
      emoji: '📱',
      title: 'Enable All Alerts',
      tip: 'Turn on SMS and email alerts for all transactions. Report unauthorized transactions within 3 days for zero liability.'
    },
    {
      emoji: '🎯',
      title: 'Track Milestone Bonuses',
      tip: 'Many cards offer bonus rewards at spending milestones (₹2L, ₹5L, ₹8L). Plan big purchases around these targets.'
    },
    {
      emoji: '✈️',
      title: 'Transfer Points to Partners',
      tip: 'Transferring points to airline/hotel partners gives 2-5x more value than catalogue redemption. Always transfer.'
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-b from-gray-50 to-white" aria-label="Credit card tips">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-2 block">💡 Quick Tips</span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
            Smart Credit Card Usage Tips
          </h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            Follow these expert tips to save more and avoid common credit card mistakes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tips.map((t, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-all">
              <span className="text-2xl mb-3 block">{t.emoji}</span>
              <h3 className="font-bold text-gray-900 text-sm mb-2">{t.title}</h3>
              <p className="text-xs text-gray-500 leading-relaxed">{t.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
