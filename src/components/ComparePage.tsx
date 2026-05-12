import { useState } from 'react';
import { ArrowLeftRight, ChevronDown, Check, X, Star } from 'lucide-react';
import { creditCards, CreditCard } from '../data/creditCards';

interface Props {
  onNavigate: (page: string) => void;
}

export default function ComparePage({ onNavigate }: Props) {
  const [card1Id, setCard1Id] = useState<string>(creditCards[0].id);
  const [card2Id, setCard2Id] = useState<string>(creditCards[2].id);
  const [card3Id, setCard3Id] = useState<string>('');

  const card1 = creditCards.find(c => c.id === card1Id);
  const card2 = creditCards.find(c => c.id === card2Id);
  const card3 = card3Id ? creditCards.find(c => c.id === card3Id) : null;

  const compareCards = [card1, card2, card3].filter(Boolean) as CreditCard[];

  const comparisonFields = [
    { label: 'Bank', key: 'bank' as const },
    { label: 'Network', key: 'network' as const },
    { label: 'Tier', key: 'tier' as const },
    { label: 'Annual Fee', key: 'annualFee' as const },
    { label: 'Joining Fee', key: 'joiningFee' as const },
    { label: 'Interest Rate', key: 'interestRate' as const },
    { label: 'Reward Rate', key: 'rewardRate' as const },
    { label: 'Welcome Bonus', key: 'welcomeBonus' as const },
    { label: 'Lounge Access', key: 'loungeAccess' as const },
    { label: 'Fuel Surcharge', key: 'fuelSurcharge' as const },
    { label: 'Foreign Markup', key: 'foreignMarkup' as const },
    { label: 'Income Required', key: 'incomeRequired' as const },
    { label: 'Best For', key: 'bestFor' as const },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-gray-500">
          <li><button onClick={() => onNavigate('home')} className="hover:text-primary-600">Home</button></li>
          <span>›</span>
          <li className="text-gray-800 font-medium">Compare Credit Cards</li>
        </ol>
      </nav>

      <header className="text-center mb-10">
        <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 mb-3">
          Compare Credit Cards <span className="gradient-text">Side by Side</span>
        </h1>
        <p className="text-gray-600 text-sm md:text-base max-w-2xl mx-auto">
          Select up to 3 credit cards to compare their features, fees, rewards, and benefits in detail. Make an informed decision.
        </p>
      </header>

      {/* Card Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { id: card1Id, setter: setCard1Id, label: 'Card 1' },
          { id: card2Id, setter: setCard2Id, label: 'Card 2' },
          { id: card3Id, setter: setCard3Id, label: 'Card 3 (Optional)' },
        ].map((slot, i) => (
          <div key={i} className="relative">
            <label className="text-xs font-medium text-gray-500 mb-1 block">{slot.label}</label>
            <div className="relative">
              <select
                value={slot.id}
                onChange={(e) => slot.setter(e.target.value)}
                className="w-full appearance-none bg-white border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
              >
                {i === 2 && <option value="">— Select a card —</option>}
                {creditCards.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.bank})</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
        {/* Card Headers */}
        <div className="grid border-b border-gray-100 min-w-[600px]" style={{ gridTemplateColumns: `200px repeat(${compareCards.length}, 1fr)` }}>
          <div className="p-4 bg-gray-50 flex items-center">
            <ArrowLeftRight className="w-5 h-5 text-gray-400" />
          </div>
          {compareCards.map(card => (
            <div key={card.id} className="p-5 text-center border-l border-gray-100">
              <div className="w-14 h-14 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl flex items-center justify-center text-2xl mx-auto mb-3 shadow-lg">
                {card.image}
              </div>
              <h3 className="font-bold text-gray-900 text-sm mb-1">{card.name}</h3>
              <p className="text-xs text-gray-500 mb-2">{card.bank}</p>
              <div className="flex items-center justify-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-3 h-3 ${i < Math.floor(card.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
                ))}
                <span className="text-xs font-bold text-gray-700 ml-1">{card.rating}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Rows */}
        {comparisonFields.map((field, idx) => (
          <div
            key={field.key}
            className={`grid min-w-[600px] ${idx % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}`}
            style={{ gridTemplateColumns: `200px repeat(${compareCards.length}, 1fr)` }}
          >
            <div className="p-4 font-medium text-gray-700 text-sm flex items-center">
              {field.label}
            </div>
            {compareCards.map(card => (
              <div key={card.id} className="p-4 border-l border-gray-100 text-sm text-gray-600 flex items-center justify-center text-center">
                {card[field.key]}
              </div>
            ))}
          </div>
        ))}

        {/* Rating Row */}
        <div className="grid bg-gray-50/50 min-w-[600px]" style={{ gridTemplateColumns: `200px repeat(${compareCards.length}, 1fr)` }}>
          <div className="p-4 font-medium text-gray-700 text-sm flex items-center">Rating</div>
          {compareCards.map(card => (
            <div key={card.id} className="p-4 border-l border-gray-100 text-center">
              <span className="text-lg font-bold text-gray-900">{card.rating}</span>
              <span className="text-xs text-gray-400 block">({card.reviewCount.toLocaleString()} reviews)</span>
            </div>
          ))}
        </div>

        {/* Pros */}
        <div className="grid min-w-[600px]" style={{ gridTemplateColumns: `200px repeat(${compareCards.length}, 1fr)` }}>
          <div className="p-4 font-medium text-gray-700 text-sm flex items-start pt-5">Pros</div>
          {compareCards.map(card => (
            <div key={card.id} className="p-4 border-l border-gray-100">
              <ul className="space-y-1.5">
                {card.pros.slice(0, 4).map((p, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <Check className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Cons */}
        <div className="grid bg-gray-50/50 min-w-[600px]" style={{ gridTemplateColumns: `200px repeat(${compareCards.length}, 1fr)` }}>
          <div className="p-4 font-medium text-gray-700 text-sm flex items-start pt-5">Cons</div>
          {compareCards.map(card => (
            <div key={card.id} className="p-4 border-l border-gray-100">
              <ul className="space-y-1.5">
                {card.cons.slice(0, 3).map((c, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <X className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Responsive Version */}
      <div className="md:hidden mt-6">
        <p className="text-xs text-gray-400 text-center italic">💡 Scroll horizontally on the table above to compare all fields</p>
      </div>

      {/* SEO Content */}
      <section className="mt-12 bg-white rounded-2xl border border-gray-100 p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Why Compare Credit Cards Before Applying?</h2>
        <div className="text-sm text-gray-600 space-y-3 leading-relaxed">
          <p>Comparing credit cards is essential because each card is designed for different spending patterns and lifestyles. A card that's perfect for a frequent traveler may not be ideal for someone who primarily shops online.</p>
          <p>When comparing, focus on these key factors: annual fee value proposition, reward rate on your top spending categories, lounge access frequency, foreign transaction markup (important for international travelers), and the minimum income/eligibility requirements.</p>
          <p>Use our side-by-side comparison tool above to evaluate up to 3 cards simultaneously. This helps you see exactly how each card stacks up in terms of fees, rewards, and benefits.</p>
        </div>
      </section>

      {/* Schema for comparison page */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Compare Credit Cards in India - Side by Side Comparison",
          "description": "Compare the best credit cards in India side by side. Evaluate fees, rewards, lounge access, and benefits to find your perfect card.",
          "url": "https://creditcardhunt.in/compare"
        })
      }} />
    </div>
  );
}
