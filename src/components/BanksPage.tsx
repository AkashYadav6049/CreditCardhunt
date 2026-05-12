import { ArrowRight, CreditCard } from 'lucide-react';
import { banks, creditCards } from '../data/creditCards';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
}

export default function BanksPage({ onNavigate }: Props) {
  const bankDetails = banks.map(bank => ({
    ...bank,
    cards: creditCards.filter(c => c.bankSlug === bank.slug),
    totalCards: creditCards.filter(c => c.bankSlug === bank.slug).length,
  }));

  const bankColors = [
    'from-blue-500 to-blue-700',
    'from-indigo-500 to-indigo-700',
    'from-orange-500 to-red-600',
    'from-purple-500 to-purple-700',
    'from-red-500 to-red-700',
    'from-cyan-500 to-blue-600',
    'from-emerald-500 to-emerald-700',
    'from-rose-500 to-rose-700',
    'from-amber-500 to-orange-600',
    'from-gray-600 to-gray-800',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-gray-500">
          <li><button onClick={() => onNavigate('home')} className="hover:text-primary-600">Home</button></li>
          <span>›</span>
          <li className="text-gray-800 font-medium">Banks</li>
        </ol>
      </nav>

      <header className="text-center mb-12">
        <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 mb-3">
          Credit Cards by <span className="gradient-text">Bank</span>
        </h1>
        <p className="text-gray-600 text-sm md:text-base max-w-2xl mx-auto">
          Browse credit cards from India's leading banks. Each bank offers unique benefits, reward programs, and card tiers for different needs.
        </p>
      </header>

      {/* Banks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {bankDetails.map((bank, idx) => (
          <article
            key={bank.slug}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm card-hover overflow-hidden cursor-pointer group"
            onClick={() => onNavigate('cards', bank.name)}
          >
            <div className={`bg-gradient-to-r ${bankColors[idx % bankColors.length]} p-6 text-white`}>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-4xl mb-3 block">{bank.logo}</span>
                  <h2 className="text-xl font-bold">{bank.name}</h2>
                </div>
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 text-center">
                  <CreditCard className="w-6 h-6 mx-auto mb-1" />
                  <p className="text-xs font-bold">{bank.totalCards} Cards</p>
                </div>
              </div>
            </div>

            <div className="p-5">
              {/* Card List */}
              <div className="space-y-2 mb-4">
                {bank.cards.slice(0, 3).map(card => (
                  <div key={card.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{card.image}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{card.name}</p>
                        <p className="text-xs text-gray-400">{card.tier} • {card.network}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-gray-700">{card.rating}</span>
                      <span className="text-amber-400 text-xs">★</span>
                    </div>
                  </div>
                ))}
                {bank.cards.length > 3 && (
                  <p className="text-xs text-gray-400 text-center pt-1">+{bank.cards.length - 3} more cards</p>
                )}
              </div>

              <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-primary-600 bg-primary-50 group-hover:bg-primary-100 transition-colors">
                View All Cards <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* SEO Content */}
      <section className="bg-white rounded-2xl border border-gray-100 p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Top Credit Card Issuing Banks in India</h2>
        <div className="text-sm text-gray-600 space-y-4 leading-relaxed">
          <p><strong>HDFC Bank</strong> is India's largest credit card issuer with 20 million+ cards in circulation. Known for premium cards like Infinia and Regalia, HDFC offers the widest range from entry-level MoneyBack to ultra-premium Infinia.</p>
          <p><strong>SBI Card</strong>, a subsidiary of State Bank of India, is the second largest issuer. The SBI Card ELITE and SimplyCLICK are among the most popular choices for entertainment and online shopping rewards.</p>
          <p><strong>ICICI Bank</strong> offers strong co-branded cards like the Amazon Pay Credit Card (India's most popular lifetime free card) and the premium Sapphiro for high spenders.</p>
          <p><strong>Axis Bank</strong> has built a strong portfolio with the Magnus (super premium), Flipkart (co-branded), and Ace cards, offering competitive rewards across all tiers.</p>
          <p>Newer entrants like <strong>AU Small Finance Bank</strong> (LIT Card), <strong>IDFC FIRST Bank</strong> (Select Card), and fintech players like <strong>OneCard</strong> are disrupting the market with innovative, fee-free products.</p>
        </div>
      </section>

      {/* Schema */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ItemList",
          "name": "Credit Card Issuing Banks in India",
          "description": "Complete list of banks that issue credit cards in India",
          "itemListElement": banks.map((bank, i) => ({
            "@type": "ListItem",
            "position": i + 1,
            "name": bank.name,
            "description": `${bank.name} credit cards - ${bank.cardCount} cards available`
          }))
        })
      }} />
    </div>
  );
}
