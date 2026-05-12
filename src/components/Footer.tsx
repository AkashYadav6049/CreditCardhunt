import { useState } from 'react';
import { Phone, Shield, Award } from 'lucide-react';
import cchLogo from '../assets/cch-logo.png';
import { creditCards } from '../data/creditCards';

interface FooterProps {
  onNavigate: (page: string, filter?: string) => void;
}

const API_BASE =
  typeof globalThis.window !== 'undefined' && ['localhost', '127.0.0.1'].includes(globalThis.window.location.hostname)
    ? 'http://localhost:5000/api'
    : '/api';

const WHATSAPP_SUCCESS_MESSAGE = 'we can update you whatsapp and help you find best credit card for you';

export default function Footer({ onNavigate }: Readonly<FooterProps>) {
  const currentYear = new Date().getFullYear();
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [subscribeStatus, setSubscribeStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [subscribeMessage, setSubscribeMessage] = useState('');

  const handleWhatsappSubscribe = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubscribeStatus('saving');
    setSubscribeMessage('');

    try {
      const response = await fetch(`${API_BASE}/whatsapp-subscribers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number: whatsappNumber, source: 'footer-newsletter' }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to subscribe. Please try again.');
      }

      setSubscribeStatus('success');
      setSubscribeMessage(result.message || WHATSAPP_SUCCESS_MESSAGE);
      setWhatsappNumber('');
      globalThis.alert(WHATSAPP_SUCCESS_MESSAGE);
    } catch (e) {
      setSubscribeStatus('error');
      setSubscribeMessage(e instanceof Error ? e.message : 'Failed to subscribe.');
    }
  };

  const popularBanks = Object.values(
    creditCards.reduce<Record<string, { bank: string; cardCount: number; totalVisits: number }>>((acc, card) => {
      if (!acc[card.bank]) {
        acc[card.bank] = { bank: card.bank, cardCount: 0, totalVisits: 0 };
      }
      acc[card.bank].cardCount += 1;
      acc[card.bank].totalVisits += card.reviewCount;
      return acc;
    }, {})
  )
    .sort((a, b) => b.totalVisits - a.totalVisits || b.cardCount - a.cardCount)
    .slice(0, 6);

  return (
    <footer className="bg-gray-900 text-gray-300" role="contentinfo">
      {/* Newsletter */}
      <div className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="bg-gradient-to-r from-primary-700 to-primary-900 rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-white text-xl md:text-2xl font-bold mb-2">Get Weekly Credit Card Tips & Offers</h3>
              <p className="text-primary-200 text-sm">Join 50,000+ smart Indians who save more with the right credit card</p>
            </div>
            <form onSubmit={handleWhatsappSubscribe} className="flex w-full md:w-auto flex-col gap-2 md:items-end">
              <div className="flex w-full md:w-auto gap-2">
                <div className="relative flex-1 md:w-72">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9+\- ]*"
                    placeholder="Enter Your Whatsapp Number"
                    aria-label="WhatsApp number"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-300"
                  />
                </div>
                <button
                  type="submit"
                  disabled={subscribeStatus === 'saving'}
                  className="bg-white text-primary-700 px-6 py-3 rounded-xl text-sm font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap disabled:opacity-60"
                >
                  {subscribeStatus === 'saving' ? 'Saving...' : 'Subscribe'}
                </button>
              </div>
              {subscribeStatus !== 'idle' && subscribeMessage && (
                <p
                  className={`text-xs md:text-right ${
                    subscribeStatus === 'success' ? 'text-emerald-200' : 'text-red-200'
                  }`}
                  role="status"
                >
                  {subscribeMessage}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <button onClick={() => onNavigate('home')} className="flex items-center gap-2 mb-4 group">
              <div className="w-9 h-9 rounded-xl overflow-hidden bg-white flex items-center justify-center">
                <img src={cchLogo} alt="CreditCardHunt logo" className="w-full h-full object-cover" />
              </div>
              <span className="text-lg font-bold text-white group-hover:text-primary-300 transition-colors">Credit<span className="text-primary-300">Card</span>Hunt<span className="text-gray-500 text-sm">.in</span></span>
            </button>
            <p className="text-sm text-gray-400 mb-4 leading-relaxed">
              India's most trusted credit card directory. Compare 200+ cards from 30+ banks. Make smarter financial decisions.
            </p>
            <div className="flex gap-3">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Shield className="w-3.5 h-3.5 text-green-500" /> Secure
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Award className="w-3.5 h-3.5 text-yellow-500" /> Trusted
              </div>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Card Categories</h4>
            <nav aria-label="Card categories">
              <ul className="space-y-2.5">
                {['Travel', 'Cashback', 'Rewards', 'Shopping', 'Fuel', 'Premium'].map(cat => (
                  <li key={cat}>
                    <button onClick={() => onNavigate('cards', cat)} className="text-sm text-gray-400 hover:text-white transition-colors">
                      {cat} Credit Cards
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Banks */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Popular Banks</h4>
            <nav aria-label="Popular banks">
              <ul className="space-y-2.5">
                {popularBanks.map((item) => (
                  <li key={item.bank}>
                    <button onClick={() => onNavigate('cards', item.bank)} className="text-sm text-gray-400 hover:text-white transition-colors">
                      {item.bank} ({item.cardCount})
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Resources</h4>
            <nav aria-label="Resources">
              <ul className="space-y-2.5">
                <li><button onClick={() => onNavigate('guides')} className="text-sm text-gray-400 hover:text-white transition-colors">Credit Card Guides</button></li>
                <li><button onClick={() => onNavigate('compare')} className="text-sm text-gray-400 hover:text-white transition-colors">Compare Cards</button></li>
                <li><button onClick={() => onNavigate('cards')} className="text-sm text-gray-400 hover:text-white transition-colors">All Credit Cards</button></li>
                <li><button onClick={() => onNavigate('banks')} className="text-sm text-gray-400 hover:text-white transition-colors">Browse by Bank</button></li>
                <li><button onClick={() => onNavigate('guides')} className="text-sm text-gray-400 hover:text-white transition-colors">CIBIL Score Guide</button></li>
                <li><button onClick={() => onNavigate('guides')} className="text-sm text-gray-400 hover:text-white transition-colors">FAQ</button></li>
              </ul>
            </nav>
          </div>

          {/* Company & Legal */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Company</h4>
            <nav aria-label="Company links">
              <ul className="space-y-2.5">
                <li><button onClick={() => onNavigate('about')} className="text-sm text-gray-400 hover:text-white transition-colors">About Us</button></li>
                <li><button onClick={() => onNavigate('contact')} className="text-sm text-gray-400 hover:text-white transition-colors">Contact Us</button></li>
                <li><button onClick={() => onNavigate('privacy')} className="text-sm text-gray-400 hover:text-white transition-colors">Privacy Policy</button></li>
                <li><button onClick={() => onNavigate('terms')} className="text-sm text-gray-400 hover:text-white transition-colors">Terms of Service</button></li>
                <li><button onClick={() => onNavigate('disclaimer')} className="text-sm text-gray-400 hover:text-white transition-colors">Disclaimer</button></li>
                <li><button onClick={() => onNavigate('sitemap')} className="text-sm text-gray-400 hover:text-white transition-colors">Sitemap</button></li>
              </ul>
            </nav>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-gray-500 text-center md:text-left">
              © {currentYear} CreditCardHunt.in — All rights reserved. CreditCardHunt is a credit card comparison and information platform. We do not issue credit cards or make lending decisions.
            </p>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span>Visa</span>
              <span>Mastercard</span>
              <span>RuPay</span>
              <span>Amex</span>
              <span>Diners</span>
            </div>
          </div>
        </div>
      </div>

      {/* SEO Article Schema for AI */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ItemList",
          "name": `Best Credit Cards in India ${currentYear}`,
          "description": "Comprehensive directory of Indian credit cards with reviews, comparisons, and expert recommendations",
          "numberOfItems": 16,
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "HDFC Infinia Credit Card", "url": "https://creditcardhunt.in/card/hdfc-infinia-credit-card" },
            { "@type": "ListItem", "position": 2, "name": "ICICI Amazon Pay Credit Card", "url": "https://creditcardhunt.in/card/icici-amazon-pay-credit-card" },
            { "@type": "ListItem", "position": 3, "name": "SBI Card ELITE", "url": "https://creditcardhunt.in/card/sbi-card-elite" },
            { "@type": "ListItem", "position": 4, "name": "Axis Magnus Credit Card", "url": "https://creditcardhunt.in/card/axis-magnus-credit-card" },
            { "@type": "ListItem", "position": 5, "name": "HDFC Millennia Credit Card", "url": "https://creditcardhunt.in/card/hdfc-millennia-credit-card" }
          ]
        })
      }} />
    </footer>
  );
}
