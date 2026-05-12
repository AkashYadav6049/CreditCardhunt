import { Star, ArrowRight, Plane, Banknote, Gift, ShoppingBag, Fuel, Crown, Sparkles, Zap } from 'lucide-react';
import { CreditCard } from '../data/creditCards';

const categoryIcons: Record<string, React.ReactNode> = {
  Travel: <Plane className="w-3.5 h-3.5" />,
  Cashback: <Banknote className="w-3.5 h-3.5" />,
  Rewards: <Gift className="w-3.5 h-3.5" />,
  Shopping: <ShoppingBag className="w-3.5 h-3.5" />,
  Fuel: <Fuel className="w-3.5 h-3.5" />,
  Premium: <Crown className="w-3.5 h-3.5" />,
  Lifestyle: <Sparkles className="w-3.5 h-3.5" />,
  'Super Premium': <Crown className="w-3.5 h-3.5" />,
  'Entry Level': <Zap className="w-3.5 h-3.5" />,
  Entertainment: <Sparkles className="w-3.5 h-3.5" />,
  Metal: <Sparkles className="w-3.5 h-3.5" />,
  Customizable: <Sparkles className="w-3.5 h-3.5" />,
  Secured: <Sparkles className="w-3.5 h-3.5" />,
};

const tierColors: Record<string, string> = {
  'Entry': 'bg-gray-100 text-gray-700',
  'Mid-Range': 'bg-blue-50 text-blue-700',
  'Premium': 'bg-purple-50 text-purple-700',
  'Super Premium': 'bg-amber-50 text-amber-700',
  'Ultra Premium': 'bg-gradient-to-r from-yellow-100 to-amber-100 text-amber-800',
};

const networkColors: Record<string, string> = {
  'Visa': 'bg-blue-600',
  'Mastercard': 'bg-red-500',
  'RuPay': 'bg-green-600',
  'Amex': 'bg-indigo-600',
  'Diners': 'bg-gray-700',
};

interface Props {
  card: CreditCard;
  onViewDetails: (card: CreditCard) => void;
}

export default function CreditCardCard({ card, onViewDetails }: Props) {
  return (
    <article
      className="bg-white rounded-2xl border border-gray-100 shadow-sm card-hover overflow-hidden group cursor-pointer"
      onClick={() => onViewDetails(card)}
      itemScope
      itemType="https://schema.org/Product"
    >
      {/* Badges */}
      <div className="flex items-center gap-2 px-5 pt-4">
        {card.featured && (
          <span className="bg-gradient-to-r from-amber-400 to-amber-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
            ⭐ Editor's Pick
          </span>
        )}
        {card.trending && (
          <span className="bg-gradient-to-r from-rose-400 to-pink-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
            🔥 Trending
          </span>
        )}
        {card.annualFee.includes('Nil') && (
          <span className="bg-gradient-to-r from-green-400 to-emerald-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
            ✅ Free
          </span>
        )}
      </div>

      <div className="p-5">
        {/* Card Header */}
        <div className="flex items-start gap-4 mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl flex items-center justify-center text-2xl shadow-lg flex-shrink-0">
            {card.image}
          </div>
          <div className="flex-1 min-w-0">
            <h3 itemProp="name" className="font-bold text-gray-900 text-base leading-tight mb-1 group-hover:text-primary-600 transition-colors">
              {card.name}
            </h3>
            <p className="text-xs text-gray-500 mb-2">{card.bank}</p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tierColors[card.tier] || 'bg-gray-100 text-gray-700'}`}>
                {card.tier}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full text-white ${networkColors[card.network] || 'bg-gray-600'}`}>
                {card.network}
              </span>
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-4" itemProp="aggregateRating" itemScope itemType="https://schema.org/AggregateRating">
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${i < Math.floor(card.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`}
              />
            ))}
          </div>
          <span className="text-sm font-bold text-gray-800" itemProp="ratingValue">{card.rating}</span>
          <span className="text-xs text-gray-400">(<span itemProp="reviewCount">{card.reviewCount.toLocaleString()}</span> reviews)</span>
          <meta itemProp="bestRating" content="5" />
        </div>

        {/* Key Features Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gray-50 rounded-lg p-2.5">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Annual Fee</p>
            <p className="text-sm font-bold text-gray-800 mt-0.5" itemProp="offers" itemScope itemType="https://schema.org/Offer">
              <span itemProp="price">{card.annualFee}</span>
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2.5">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Reward Rate</p>
            <p className="text-sm font-bold text-primary-700 mt-0.5">{card.rewardRate}</p>
          </div>
        </div>

        {/* Highlights */}
        <div className="mb-4">
          <ul className="space-y-1.5">
            {card.highlights.slice(0, 3).map((h, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {card.category.slice(0, 3).map(cat => (
            <span key={cat} className="inline-flex items-center gap-1 bg-gray-50 text-gray-600 text-[11px] px-2.5 py-1 rounded-full border border-gray-100">
              {categoryIcons[cat]} {cat}
            </span>
          ))}
        </div>

        {/* Best For */}
        <p className="text-xs text-gray-500 mb-4">
          <span className="font-semibold text-gray-700">Best for:</span> {card.bestFor}
        </p>
      </div>

      {/* CTA */}
      <div className="border-t border-gray-50 px-5 py-3.5 bg-gray-50/50 flex items-center justify-between">
        <span className="text-xs text-gray-500 font-medium">{card.loungeAccess !== 'None' ? `🏢 ${card.loungeAccess}` : '💡 Great value card'}</span>
        <button className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700 group-hover:gap-2.5 transition-all">
          Details <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}
