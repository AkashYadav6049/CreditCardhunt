import { Star, ChevronRight, Check, X, ArrowLeft, Shield, Award, AlertCircle, Plane, FileText, Users } from 'lucide-react';
import { CreditCard } from '../data/creditCards';

interface Props {
  card: CreditCard;
  onBack: () => void;
  onNavigate: (page: string, filter?: string) => void;
  onApplyNow: () => void;
}

export default function CardDetailPage({ card, onBack, onNavigate, onApplyNow }: Props) {
  return (
    <article className="max-w-6xl mx-auto px-4 py-8" itemScope itemType="https://schema.org/Product">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-gray-500" itemScope itemType="https://schema.org/BreadcrumbList">
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <button onClick={() => onNavigate('home')} className="hover:text-primary-600" itemProp="name">Home</button>
            <meta itemProp="position" content="1" />
          </li>
          <ChevronRight className="w-3.5 h-3.5" />
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <button onClick={() => onNavigate('cards')} className="hover:text-primary-600" itemProp="name">Credit Cards</button>
            <meta itemProp="position" content="2" />
          </li>
          <ChevronRight className="w-3.5 h-3.5" />
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <span className="text-gray-800 font-medium" itemProp="name">{card.name}</span>
            <meta itemProp="position" content="3" />
          </li>
        </ol>
      </nav>

      <button onClick={onBack} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to all cards
      </button>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
        <div className="bg-gradient-to-r from-gray-800 via-gray-900 to-black p-8 md:p-10 text-white">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-600 to-gray-700 rounded-2xl flex items-center justify-center text-5xl shadow-2xl flex-shrink-0">
              {card.image}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                {card.featured && (
                  <span className="bg-amber-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase">⭐ Editor's Pick</span>
                )}
                {card.trending && (
                  <span className="bg-pink-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase">🔥 Trending</span>
                )}
                <span className="bg-white/20 text-white text-[10px] font-bold px-3 py-1 rounded-full">{card.tier}</span>
              </div>
              <h1 itemProp="name" className="text-2xl md:text-3xl font-extrabold mb-1">{card.name}</h1>
              <p className="text-gray-300 text-sm mb-3">{card.bank} • {card.network} Network</p>
              <div className="flex items-center gap-3" itemProp="aggregateRating" itemScope itemType="https://schema.org/AggregateRating">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(card.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}`} />
                  ))}
                </div>
                <span className="text-lg font-bold" itemProp="ratingValue">{card.rating}</span>
                <span className="text-gray-400 text-sm">(<span itemProp="reviewCount">{card.reviewCount.toLocaleString()}</span> reviews)</span>
                <meta itemProp="bestRating" content="5" />
              </div>
            </div>
            <div className="flex flex-col gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={onApplyNow}
                className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-8 py-3 rounded-xl font-bold hover:from-primary-600 hover:to-primary-700 transition-all shadow-lg text-sm"
              >
                Apply Now →
              </button>
              <button onClick={() => onNavigate('compare')} className="bg-white/10 text-white px-8 py-2.5 rounded-xl font-medium hover:bg-white/20 transition-all text-sm border border-white/20">
                Compare Card
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 border-t border-gray-100">
          {[
            { label: 'Annual Fee', value: card.annualFee, icon: '💰' },
            { label: 'Reward Rate', value: card.rewardRate, icon: '🎁' },
            { label: 'Welcome Bonus', value: card.welcomeBonus, icon: '🎉' },
            { label: 'Lounge Access', value: card.loungeAccess, icon: '🏢' },
          ].map((stat, i) => (
            <div key={i} className={`p-5 ${i < 3 ? 'border-r border-gray-100' : ''}`}>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{stat.icon} {stat.label}</p>
              <p className="text-sm font-bold text-gray-800">{stat.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-500" /> Overview
            </h2>
            <p itemProp="description" className="text-gray-600 leading-relaxed text-sm">{card.description}</p>
            <p className="text-sm text-gray-600 mt-4">
              <strong>Best For:</strong> {card.bestFor}
            </p>
          </section>

          {/* Key Highlights */}
          <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" /> Key Highlights
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {card.highlights.map((h, i) => (
                <div key={i} className="flex items-start gap-3 bg-green-50/50 rounded-lg p-3">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-700">{h}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Pros & Cons */}
          <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary-500" /> Pros & Cons
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-bold text-green-700 mb-3 uppercase tracking-wider">✅ Advantages</h3>
                <ul className="space-y-2">
                  {card.pros.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-bold text-red-600 mb-3 uppercase tracking-wider">❌ Disadvantages</h3>
                <ul className="space-y-2">
                  {card.cons.map((c, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <X className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Fees & Charges */}
          <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              💰 Fees & Charges
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="table">
                <tbody>
                  {[
                    { label: 'Joining Fee', value: card.joiningFee },
                    { label: 'Annual Fee', value: card.annualFee },
                    { label: 'Interest Rate (APR)', value: card.interestRate },
                    { label: 'Fuel Surcharge Waiver', value: card.fuelSurcharge },
                    { label: 'Foreign Transaction Markup', value: card.foreignMarkup },
                    { label: 'Minimum Income Required', value: card.incomeRequired },
                  ].map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="py-3 px-4 font-medium text-gray-700">{row.label}</td>
                      <td className="py-3 px-4 text-gray-600 text-right">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Eligibility */}
          <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-500" /> Eligibility & Documents
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Eligibility Criteria</h3>
                <ul className="space-y-2">
                  {card.eligibility.map((e, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <AlertCircle className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Documents Required</h3>
                <ul className="space-y-2">
                  {card.documentsRequired.map((d, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <FileText className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Apply CTA */}
          <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-6 text-white shadow-xl">
            <h3 className="text-lg font-bold mb-2">Ready to Apply?</h3>
            <p className="text-primary-100 text-sm mb-4">Get instant approval and start earning rewards from day one.</p>
            <button
              type="button"
              onClick={onApplyNow}
              className="w-full bg-white text-primary-700 py-3 rounded-xl font-bold text-sm hover:bg-gray-100 transition-colors shadow-md"
            >
              Apply Now →
            </button>
            <p className="text-[10px] text-primary-200 mt-2 text-center">You will be redirected to the bank's website</p>
          </div>

          {/* Card Info */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="text-sm font-bold text-gray-800 mb-4">Quick Info</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Network</span>
                <span className="font-medium text-gray-800">{card.network}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tier</span>
                <span className="font-medium text-gray-800">{card.tier}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Bank</span>
                <span className="font-medium text-gray-800">{card.bank}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Categories</span>
                <span className="font-medium text-gray-800 text-right">{card.category.join(', ')}</span>
              </div>
            </div>
          </div>

          {/* Travel Benefits */}
          {card.loungeAccess !== 'None' && (
            <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
              <h3 className="text-sm font-bold text-blue-800 mb-3 flex items-center gap-2">
                <Plane className="w-4 h-4" /> Travel Benefits
              </h3>
              <ul className="space-y-2 text-sm text-blue-700">
                <li>✈️ {card.loungeAccess} lounge access</li>
                <li>⛽ {card.fuelSurcharge}</li>
                <li>🌍 Foreign markup: {card.foreignMarkup}</li>
              </ul>
            </div>
          )}

          {/* Similar Cards CTA */}
          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
            <h3 className="text-sm font-bold text-gray-800 mb-3">Looking for alternatives?</h3>
            <p className="text-xs text-gray-500 mb-4">Compare similar cards to find the best fit for your needs.</p>
            <button
              onClick={() => onNavigate('cards', card.category[0])}
              className="w-full bg-white text-gray-700 py-2.5 rounded-xl font-medium text-sm border border-gray-200 hover:border-primary-200 hover:text-primary-600 transition-all"
            >
              View Similar {card.category[0]} Cards →
            </button>
          </div>
        </aside>
      </div>

      {/* JSON-LD for this card */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          "name": card.name,
          "description": card.description,
          "brand": { "@type": "Brand", "name": card.bank },
          "category": "Credit Card",
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": card.rating,
            "reviewCount": card.reviewCount,
            "bestRating": "5",
            "worstRating": "1"
          },
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "INR",
            "description": `Annual Fee: ${card.annualFee}`
          },
          "review": {
            "@type": "Review",
            "reviewRating": { "@type": "Rating", "ratingValue": card.rating, "bestRating": "5" },
            "author": { "@type": "Organization", "name": "CreditCardHunt.in" },
            "reviewBody": card.description
          }
        })
      }} />
    </article>
  );
}
