import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import CardsListPage from './components/CardsListPage';
import CardDetailPage from './components/CardDetailPage';
import ComparePage from './components/ComparePage';
import BanksPage from './components/BanksPage';
import GuidesPage from './components/GuidesPage';
import AboutPage from './components/AboutPage';
import ContactPage from './components/ContactPage';
import PrivacyPolicyPage from './components/PrivacyPolicyPage';
import TermsPage from './components/TermsPage';
import DisclaimerPage from './components/DisclaimerPage';
import SitemapPage from './components/SitemapPage';
import AdminPanel from './components/AdminPanel';
import FormDesignPage from './components/FormDesignPage';
import BlogPage, { BlogDesignPage } from './components/BlogPage';
import DatabasePage from './components/DatabasePage';
import HomeCampaignPopup from './components/HomeCampaignPopup';
import {
  FeaturedCards,
  TrendingCards,
  CategoriesSection,
  BanksSection,
  WhyChooseUs,
  QuickTips
} from './components/HomeSections';
import { CreditCard } from './data/creditCards';
import {
  INTERNAL_ADMIN_PATH,
  canAccessInternalAdmin,
  isAdminPage,
  isInternalAdminPath,
} from './utils/internalAdmin';

type Page = 'home' | 'cards' | 'detail' | 'compare' | 'banks' | 'guides' | 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer' | 'sitemap' | 'admin' | 'form-design' | 'blog-design' | 'blog' | 'database';

const LEGACY_ADMIN_PATHS = new Set(['/admin', '/form-design', '/blog-design', '/database']);

function getPathForPage(page: Page, filterValue?: string) {
  switch (page) {
    case 'home': return '/';
    case 'cards': return filterValue ? `/cards?filter=${encodeURIComponent(filterValue)}` : '/cards';
    case 'compare': return '/compare';
    case 'banks': return '/banks';
    case 'guides': return '/guides';
    case 'about': return '/about';
    case 'contact': return '/contact';
    case 'privacy': return '/privacy-policy';
    case 'terms': return '/terms-of-service';
    case 'disclaimer': return '/disclaimer';
    case 'sitemap': return '/sitemap';
    case 'admin': return INTERNAL_ADMIN_PATH;
    case 'form-design': return `${INTERNAL_ADMIN_PATH}/form-design`;
    case 'blog-design': return `${INTERNAL_ADMIN_PATH}/blog-design`;
    case 'database': return `${INTERNAL_ADMIN_PATH}/database`;
    case 'blog':
      return filterValue ? `/blog/${encodeURIComponent(filterValue)}` : '/blog';
    default: return '/';
  }
}

function getPageFromLocation() {
  const { pathname, search } = window.location;
  const path = pathname.replace(/\/$/, '') || '/';
  const params = new URLSearchParams(search);

  if (path.startsWith('/blog/')) {
    const slug = decodeURIComponent(path.slice(6)).replace(/\/$/, '');
    if (slug) {
      return { page: 'blog' as Page, filter: slug };
    }
  }
  if (path === '/blog') {
    return { page: 'blog' as Page, filter: '' };
  }

  if (isInternalAdminPath(path)) {
    if (!canAccessInternalAdmin()) {
      return { page: 'home' as Page, filter: '' };
    }
    if (path === INTERNAL_ADMIN_PATH) {
      return { page: 'admin' as Page, filter: '' };
    }
    if (path === `${INTERNAL_ADMIN_PATH}/form-design`) {
      return { page: 'form-design' as Page, filter: '' };
    }
    if (path === `${INTERNAL_ADMIN_PATH}/blog-design`) {
      return { page: 'blog-design' as Page, filter: '' };
    }
    if (path === `${INTERNAL_ADMIN_PATH}/database`) {
      return { page: 'database' as Page, filter: '' };
    }
    return { page: 'home' as Page, filter: '' };
  }

  if (LEGACY_ADMIN_PATHS.has(path)) {
    return { page: 'home' as Page, filter: '' };
  }

  switch (path) {
    case '/cards':
      return { page: 'cards' as Page, filter: params.get('filter') || '' };
    case '/compare': return { page: 'compare' as Page, filter: '' };
    case '/banks': return { page: 'banks' as Page, filter: '' };
    case '/guides': return { page: 'guides' as Page, filter: '' };
    case '/about': return { page: 'about' as Page, filter: '' };
    case '/contact': return { page: 'contact' as Page, filter: '' };
    case '/privacy-policy': return { page: 'privacy' as Page, filter: '' };
    case '/terms-of-service': return { page: 'terms' as Page, filter: '' };
    case '/disclaimer': return { page: 'disclaimer' as Page, filter: '' };
    case '/sitemap': return { page: 'sitemap' as Page, filter: '' };
    default: return { page: 'home' as Page, filter: '' };
  }
}

export default function App() {
  const currentYear = new Date().getFullYear();
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [filter, setFilter] = useState<string>('');
  const [selectedCard, setSelectedCard] = useState<CreditCard | null>(null);
  const [campaignPopupOpen, setCampaignPopupOpen] = useState(false);

  const handleNavigate = useCallback((page: string, filterValue?: string) => {
    const nextPage = page as Page;
    if (isAdminPage(nextPage) && !canAccessInternalAdmin()) {
      window.history.pushState({}, '', '/');
      setCurrentPage('home');
      setFilter('');
      setSelectedCard(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const nextPath = getPathForPage(nextPage, filterValue);
    window.history.pushState({}, '', nextPath);
    setCurrentPage(nextPage);
    setFilter(filterValue || '');
    setSelectedCard(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleViewDetails = useCallback((card: CreditCard) => {
    setSelectedCard(card);
    setCurrentPage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSearch = useCallback((query: string) => {
    setCurrentPage('cards');
    setFilter(query);
    window.history.pushState({}, '', getPathForPage('cards', query));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBackFromDetail = useCallback(() => {
    setCurrentPage('cards');
    window.history.pushState({}, '', getPathForPage('cards', filter));
    setSelectedCard(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [filter]);

  useEffect(() => {
    const syncRoute = () => {
      const { pathname } = window.location;
      if (LEGACY_ADMIN_PATHS.has(pathname.replace(/\/$/, '') || '/')) {
        window.history.replaceState({}, '', '/');
      }
      const next = getPageFromLocation();
      setCurrentPage(next.page);
      setFilter(next.filter);
    };

    syncRoute();
    window.addEventListener('popstate', syncRoute);

    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  useEffect(() => {
    if (currentPage !== 'detail') {
      setCampaignPopupOpen(false);
    }
  }, [currentPage]);

  // Update page title based on current page
  useEffect(() => {
    const titles: Record<string, string> = {
      home: `CreditCardHunt.in - India's #1 Credit Card Directory | Compare & Find Best Credit Cards ${currentYear}`,
      cards: filter ? `${filter} Credit Cards in India | CreditCardHunt.in` : `All Credit Cards in India ${currentYear} | Compare & Apply | CreditCardHunt.in`,
      detail: selectedCard ? `${selectedCard.name} Review ${currentYear} - Features, Benefits, Fees | CreditCardHunt.in` : 'Credit Card Details | CreditCardHunt.in',
      compare: 'Compare Credit Cards Side by Side | CreditCardHunt.in',
      banks: 'Credit Cards by Bank - HDFC, SBI, ICICI, Axis & More | CreditCardHunt.in',
      guides: 'Credit Card Guides, Tips & FAQ | CreditCardHunt.in',
      about: 'About CreditCardHunt.in - India\'s Most Trusted Credit Card Directory',
      contact: 'Contact Us - CreditCardHunt.in | Get in Touch',
      privacy: 'Privacy Policy - CreditCardHunt.in | How We Protect Your Data',
      terms: 'Terms of Service - CreditCardHunt.in | Usage Agreement',
      disclaimer: 'Disclaimer - CreditCardHunt.in | Important Legal Information',
      sitemap: 'Sitemap - CreditCardHunt.in | Complete Site Navigation',
      admin: 'Admin Panel - CreditCardHunt.in | Manage Credit Cards',
      'form-design': 'Form Design Preview - CreditCardHunt.in',
      'blog-design': 'Blog Post Editor - CreditCardHunt.in',
      blog: filter ? `${filter} | CreditCardHunt.in Blog` : `Blog | Credit Card Guides & Articles ${currentYear} | CreditCardHunt.in`,
      database: 'CCH Listing - Admin Only | CreditCardHunt.in',
    };
    document.title = titles[currentPage] || titles.home;

    const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtag === 'function') {
      gtag('config', 'G-3LYRV45P2C', {
        page_path: window.location.pathname + window.location.search,
        page_title: document.title,
      });
    }
  }, [currentPage, filter, selectedCard, currentYear]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {!isAdminPage(currentPage) && (
        <Header onNavigate={handleNavigate} currentPage={currentPage} />
      )}

      <main className="flex-1" role="main">
        {currentPage === 'home' && (
          <>
            <HeroSection onNavigate={handleNavigate} onSearch={handleSearch} />
            <FeaturedCards onNavigate={handleNavigate} onViewDetails={handleViewDetails} />
            <CategoriesSection onNavigate={handleNavigate} />
            <TrendingCards onNavigate={handleNavigate} onViewDetails={handleViewDetails} />
            <BanksSection onNavigate={handleNavigate} />
            <WhyChooseUs />
            <QuickTips />

            {/* SEO Rich Content for Home Page */}
            <section className="py-16 bg-white" aria-label="About Indian Credit Cards">
              <div className="max-w-4xl mx-auto px-4">
                <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-6 text-center">
                  Complete Guide to Credit Cards in India ({currentYear})
                </h2>
                <div className="prose prose-sm text-gray-600 max-w-none space-y-4 leading-relaxed">
                  <p>
                    India's credit card market has seen tremendous growth, with over <strong>100 million credit cards</strong> in circulation as of {currentYear}.
                    Major banks like <strong>HDFC Bank, SBI Card, ICICI Bank, Axis Bank, Kotak Mahindra Bank, and American Express</strong> offer
                    a wide range of credit cards catering to different needs — from <em>travel rewards and cashback</em> to
                    <em> premium lifestyle benefits and fuel savings</em>.
                  </p>

                  <h3 className="text-lg font-bold text-gray-800 mt-6">Types of Credit Cards Available in India</h3>
                  <p>
                    <strong>Travel Credit Cards</strong> like HDFC Infinia, Axis Magnus, and SBI Card ELITE offer airport lounge access,
                    air miles accumulation, and hotel stay benefits. These cards are ideal for frequent flyers who spend ₹5 lakh+ annually on travel.
                  </p>
                  <p>
                    <strong>Cashback Credit Cards</strong> like ICICI Amazon Pay, Axis Flipkart, and HSBC Cashback provide direct money-back
                    on purchases. The ICICI Amazon Pay card is India's most popular card with 5% cashback on Amazon for Prime members.
                  </p>
                  <p>
                    <strong>Rewards Credit Cards</strong> like HDFC Millennia and IDFC FIRST Select earn reward points that can be redeemed for
                    products, vouchers, or transferred to airline/hotel loyalty programs for enhanced value.
                  </p>
                  <p>
                    <strong>Lifetime Free Credit Cards</strong> have gained massive popularity with no annual or joining fee ever.
                    Cards like ICICI Amazon Pay, AU LIT, OneCard, and Kotak 811 offer zero cost of ownership with decent benefits.
                  </p>

                  <h3 className="text-lg font-bold text-gray-800 mt-6">How to Choose the Best Credit Card</h3>
                  <p>
                    The best credit card for you depends on your <strong>spending pattern, income level, and financial goals</strong>.
                    Consider these factors: annual fee vs rewards value, reward rate on your top spending categories,
                    lounge access needs, foreign transaction markup, and minimum income eligibility.
                  </p>

                  <h3 className="text-lg font-bold text-gray-800 mt-6">Credit Card Eligibility in India</h3>
                  <p>
                    Most credit cards require a <strong>minimum CIBIL score of 700-750</strong> and annual income of ₹2.5-5 lakh for entry-level cards.
                    Premium cards like HDFC Infinia require ₹30 lakh+ income and 800+ CIBIL score.
                    Secured credit cards like Kotak 811 are available for those with lower scores, backed by a fixed deposit.
                  </p>

                  <h3 className="text-lg font-bold text-gray-800 mt-6">Popular Card Networks in India</h3>
                  <p>
                    <strong>Visa and Mastercard</strong> dominate with near-universal acceptance globally.
                    <strong> RuPay</strong>, India's indigenous network, offers zero transaction fees domestically and UPI linking support.
                    <strong> American Express</strong> provides premium benefits but has limited merchant acceptance in tier-2/3 cities.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}

        {currentPage === 'cards' && (
          <CardsListPage
            initialFilter={filter}
            onViewDetails={handleViewDetails}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'detail' && selectedCard && (
          <CardDetailPage
            card={selectedCard}
            onBack={handleBackFromDetail}
            onNavigate={handleNavigate}
            onApplyNow={() => setCampaignPopupOpen(true)}
          />
        )}

        {currentPage === 'compare' && (
          <ComparePage onNavigate={handleNavigate} />
        )}

        {currentPage === 'banks' && (
          <BanksPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'guides' && (
          <GuidesPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'about' && (
          <AboutPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'contact' && (
          <ContactPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'blog' && (
          <BlogPage onNavigate={handleNavigate} slug={filter} />
        )}

        {currentPage === 'privacy' && (
          <PrivacyPolicyPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'terms' && (
          <TermsPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'disclaimer' && (
          <DisclaimerPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'sitemap' && (
          <SitemapPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'admin' && (
          <AdminPanel onNavigate={handleNavigate} />
        )}

        {currentPage === 'form-design' && (
          <FormDesignPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'blog-design' && (
          <BlogDesignPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'database' && (
          <DatabasePage onNavigate={handleNavigate} />
        )}
      </main>

      <HomeCampaignPopup open={campaignPopupOpen} onClose={() => setCampaignPopupOpen(false)} />

      {!isAdminPage(currentPage) && <Footer onNavigate={handleNavigate} />}

      {/* Scroll to Top Button */}
      <ScrollToTop />
    </div>
  );
}

function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 right-6 w-12 h-12 bg-primary-600 text-white rounded-full shadow-xl hover:bg-primary-700 transition-all flex items-center justify-center z-50 animate-fade-in-up"
      aria-label="Scroll to top"
    >
      ↑
    </button>
  );
}
