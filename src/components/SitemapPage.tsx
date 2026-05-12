import { ChevronRight, Map, ExternalLink, CreditCard, Building2, BookOpen, FileText, BarChart2, Home, Users, Shield, AlertTriangle, Mail } from 'lucide-react';
import { creditCards, categories, banks } from '../data/creditCards';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
}

export default function SitemapPage({ onNavigate }: Props) {
  const currentYear = new Date().getFullYear();
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-gray-500" itemScope itemType="https://schema.org/BreadcrumbList">
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <button onClick={() => onNavigate('home')} className="hover:text-primary-600" itemProp="name">Home</button>
            <meta itemProp="position" content="1" />
          </li>
          <ChevronRight className="w-3.5 h-3.5" />
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <span className="text-gray-800 font-medium" itemProp="name">Sitemap</span>
            <meta itemProp="position" content="2" />
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="text-center mb-12">
        <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-4">
          <Map className="w-7 h-7 text-primary-600" />
        </div>
        <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 mb-3">
          Sitemap
        </h1>
        <p className="text-gray-600 text-sm md:text-base max-w-xl mx-auto">
          A complete overview of all pages and resources available on CreditCardHunt.in. 
          Use this page to quickly navigate to any section of our website.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Main Pages */}
        <section className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-sm">
            <Home className="w-4 h-4 text-primary-500" /> Main Pages
          </h2>
          <ul className="space-y-2.5">
            {[
              { label: 'Home', page: 'home', desc: 'Main landing page' },
              { label: 'All Credit Cards', page: 'cards', desc: 'Browse all 200+ credit cards' },
              { label: 'Compare Cards', page: 'compare', desc: 'Side-by-side comparison tool' },
              { label: 'Banks', page: 'banks', desc: 'Browse cards by bank' },
              { label: 'Guides & Tips', page: 'guides', desc: 'Expert guides and FAQ' },
              { label: 'Admin Panel', page: 'admin', desc: 'Manage credit cards (Admin only)' },
            ].map((item) => (
              <li key={item.page}>
                <button
                  onClick={() => onNavigate(item.page)}
                  className="w-full text-left flex items-center justify-between group py-1.5"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800 group-hover:text-primary-600 transition-colors">{item.label}</p>
                    <p className="text-xs text-gray-400">{item.desc}</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-primary-400 transition-colors" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Credit Cards by Category */}
        <section className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-sm">
            <CreditCard className="w-4 h-4 text-primary-500" /> Cards by Category
          </h2>
          <ul className="space-y-2.5">
            {categories.map((cat) => (
              <li key={cat.slug}>
                <button
                  onClick={() => onNavigate('cards', cat.name)}
                  className="w-full text-left flex items-center justify-between group py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">{cat.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-800 group-hover:text-primary-600 transition-colors">{cat.name} Credit Cards</p>
                      <p className="text-xs text-gray-400">{cat.count} cards</p>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-primary-400 transition-colors" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Credit Cards by Bank */}
        <section className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-sm">
            <Building2 className="w-4 h-4 text-primary-500" /> Cards by Bank
          </h2>
          <ul className="space-y-2.5">
            {banks.map((bank) => (
              <li key={bank.slug}>
                <button
                  onClick={() => onNavigate('cards', bank.name)}
                  className="w-full text-left flex items-center justify-between group py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">{bank.logo}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-800 group-hover:text-primary-600 transition-colors">{bank.name}</p>
                      <p className="text-xs text-gray-400">{bank.cardCount} cards listed</p>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-primary-400 transition-colors" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Individual Card Pages */}
        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:col-span-2 lg:col-span-2">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-sm">
            <BarChart2 className="w-4 h-4 text-primary-500" /> Individual Card Reviews ({creditCards.length} Cards)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
            {creditCards.map((card) => (
              <div key={card.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-lg flex-shrink-0">{card.image}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{card.name}</p>
                    <p className="text-xs text-gray-400">{card.bank} • {card.tier} • {card.network}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                  <span className="text-xs font-bold text-gray-600">{card.rating}</span>
                  <span className="text-amber-400 text-xs">★</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Resources & Guides */}
        <section className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-sm">
            <BookOpen className="w-4 h-4 text-primary-500" /> Resources & Guides
          </h2>
          <ul className="space-y-2.5">
            {[
              { label: 'How to Choose the Right Credit Card', page: 'guides' },
              { label: 'Building & Improving Your CIBIL Score', page: 'guides' },
              { label: 'Maximizing Credit Card Rewards', page: 'guides' },
              { label: 'Credit Card Safety & Fraud Prevention', page: 'guides' },
              { label: 'Frequently Asked Questions (FAQ)', page: 'guides' },
              { label: 'Credit Card Comparison Tool', page: 'compare' },
              { label: 'Credit Card Eligibility Guide', page: 'guides' },
            ].map((item, i) => (
              <li key={i}>
                <button
                  onClick={() => onNavigate(item.page)}
                  className="w-full text-left flex items-center justify-between group py-1.5"
                >
                  <p className="text-sm font-medium text-gray-800 group-hover:text-primary-600 transition-colors">{item.label}</p>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-primary-400 transition-colors" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Company / Legal */}
        <section className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-sm">
            <Users className="w-4 h-4 text-primary-500" /> Company
          </h2>
          <ul className="space-y-2.5">
            {[
              { label: 'About Us', page: 'about', icon: <Users className="w-3.5 h-3.5 text-gray-400" />, desc: 'Our mission, values & team' },
              { label: 'Contact Us', page: 'contact', icon: <Mail className="w-3.5 h-3.5 text-gray-400" />, desc: 'Get in touch with us' },
            ].map((item) => (
              <li key={item.page}>
                <button
                  onClick={() => onNavigate(item.page)}
                  className="w-full text-left flex items-center justify-between group py-1.5"
                >
                  <div className="flex items-center gap-2">
                    {item.icon}
                    <div>
                      <p className="text-sm font-medium text-gray-800 group-hover:text-primary-600 transition-colors">{item.label}</p>
                      <p className="text-xs text-gray-400">{item.desc}</p>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-primary-400 transition-colors" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Legal Pages */}
        <section className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-sm">
            <FileText className="w-4 h-4 text-primary-500" /> Legal
          </h2>
          <ul className="space-y-2.5">
            {[
              { label: 'Privacy Policy', page: 'privacy', icon: <Shield className="w-3.5 h-3.5 text-gray-400" />, desc: 'How we handle your data' },
              { label: 'Terms of Service', page: 'terms', icon: <FileText className="w-3.5 h-3.5 text-gray-400" />, desc: 'Rules for using our platform' },
              { label: 'Disclaimer', page: 'disclaimer', icon: <AlertTriangle className="w-3.5 h-3.5 text-gray-400" />, desc: 'Important legal disclaimers' },
              { label: 'Sitemap', page: 'sitemap', icon: <Map className="w-3.5 h-3.5 text-gray-400" />, desc: 'This page' },
            ].map((item) => (
              <li key={item.page}>
                <button
                  onClick={() => onNavigate(item.page)}
                  className="w-full text-left flex items-center justify-between group py-1.5"
                >
                  <div className="flex items-center gap-2">
                    {item.icon}
                    <div>
                      <p className="text-sm font-medium text-gray-800 group-hover:text-primary-600 transition-colors">{item.label}</p>
                      <p className="text-xs text-gray-400">{item.desc}</p>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-primary-400 transition-colors" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* XML Sitemap Note */}
      <div className="mt-10 bg-gray-50 rounded-2xl border border-gray-100 p-6 text-center">
        <p className="text-sm text-gray-500">
          🤖 For search engines: An XML sitemap is also available at{' '}
          <span className="font-mono text-primary-600">https://creditcardhunt.in/sitemap.xml</span>
        </p>
        <p className="text-xs text-gray-400 mt-2">
          This HTML sitemap was last updated on January 15, {currentYear} and contains {creditCards.length} credit card listings, 
          {categories.length} categories, {banks.length} banks, and {6 + 5 + categories.length + banks.length + creditCards.length} total links.
        </p>
      </div>

      {/* Schema */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Sitemap - CreditCardHunt.in",
          "description": "Complete sitemap of CreditCardHunt.in with links to all credit card reviews, categories, bank pages, guides, and legal documents.",
          "url": "https://creditcardhunt.in/sitemap",
          "dateModified": `${currentYear}-01-15`,
          "inLanguage": "en-IN"
        })
      }} />
    </div>
  );
}
