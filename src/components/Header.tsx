import { useState } from 'react';
import { ChevronDown, Database, FileText, LayoutDashboard, Menu, NotebookPen, Search, Shield, X } from 'lucide-react';
import cchLogo from '../assets/cch-logo.png';

interface HeaderProps {
  onNavigate: (page: string, filter?: string) => void;
  currentPage: string;
}

export default function Header({ onNavigate, currentPage }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const adminPages = new Set(['admin', 'form-design', 'blog-design', 'database']);
  const isOnAdmin = adminPages.has(currentPage);

  const categories = [
    { label: 'Travel Cards', slug: 'Travel' },
    { label: 'Cashback Cards', slug: 'Cashback' },
    { label: 'Rewards Cards', slug: 'Rewards' },
    { label: 'Shopping Cards', slug: 'Shopping' },
    { label: 'Fuel Cards', slug: 'Fuel' },
    { label: 'Premium Cards', slug: 'Premium' },
    { label: 'Lifetime Free', slug: 'Entry Level' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate('cards', searchQuery.trim());
      setShowSearch(false);
      setSearchQuery('');
    }
  };

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      {/* Top Bar */}
      <div className="bg-gradient-to-r from-primary-700 via-primary-600 to-primary-800 text-white text-xs py-1.5">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <span>🇮🇳 India's Most Trusted Credit Card Directory — Compare 200+ Cards</span>
          <span className="hidden md:block">📞 Need help? Read our <button onClick={() => onNavigate('guides')} className="underline hover:text-primary-200">Guides</button></span>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <button onClick={() => onNavigate('home')} className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg group-hover:shadow-xl transition-shadow bg-white">
              <img src={cchLogo} alt="CreditCardHunt logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-gray-900 leading-tight font-[var(--font-heading)]">
                Credit<span className="text-primary-600">Card</span><span className="text-gray-900">Hunt</span><span className="text-gray-400 text-sm">.in</span>
              </h1>
              <p className="text-[10px] text-gray-400 -mt-1 leading-tight">We Hunt Best Credit cards For You</p>
            </div>
          </button>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => onNavigate('home')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 'home' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              Home
            </button>

            <div className="relative"
              onMouseEnter={() => setShowCategories(true)}
              onMouseLeave={() => setShowCategories(false)}
            >
              <button
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${currentPage === 'cards' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
              >
                Credit Cards <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {showCategories && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 animate-fade-in-up z-50">
                  <button
                    onClick={() => { onNavigate('cards'); setShowCategories(false); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 font-medium"
                  >
                    🔍 All Credit Cards
                  </button>
                  <div className="border-t border-gray-100 my-1" />
                  {categories.map(cat => (
                    <button
                      key={cat.slug}
                      onClick={() => { onNavigate('cards', cat.slug); setShowCategories(false); }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => onNavigate('banks')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 'banks' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              Banks
            </button>

            <button
              onClick={() => onNavigate('compare')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 'compare' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              Compare
            </button>

            <button
              onClick={() => onNavigate('guides')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 'guides' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              Guides
            </button>

            <button
              onClick={() => onNavigate('about')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 'about' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              About
            </button>

            <button
              onClick={() => onNavigate('contact')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 'contact' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              Contact
            </button>

            <button
              onClick={() => onNavigate('blog')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 'blog' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              Blog
            </button>

            <div
              className="relative"
              onMouseEnter={() => setShowAdmin(true)}
              onMouseLeave={() => setShowAdmin(false)}
            >
              <button
                type="button"
                className={`flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  isOnAdmin ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
                onClick={() => setShowAdmin((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={showAdmin}
              >
                <Shield className="h-3.5 w-3.5" />
                Admin <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {showAdmin && (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
                  <button
                    type="button"
                    onClick={() => { onNavigate('admin'); setShowAdmin(false); }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <LayoutDashboard className="h-4 w-4 text-gray-400" /> Admin Panel
                  </button>
                  <button
                    type="button"
                    onClick={() => { onNavigate('form-design'); setShowAdmin(false); }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <FileText className="h-4 w-4 text-gray-400" /> Card Form
                  </button>
                  <button
                    type="button"
                    onClick={() => { onNavigate('blog-design'); setShowAdmin(false); }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <NotebookPen className="h-4 w-4 text-gray-400" /> Blog Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => { onNavigate('database'); setShowAdmin(false); }}
                    className="flex w-full items-center gap-2 border-t border-gray-100 bg-gray-50 px-4 py-2.5 text-left text-sm font-semibold text-gray-800 hover:bg-gray-100"
                  >
                    <Database className="h-4 w-4 text-primary-600" /> Database
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSearch(!showSearch)}
              className="p-2.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
              aria-label="Search credit cards"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={() => onNavigate('cards')}
              className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-md hover:shadow-lg"
            >
              Explore Cards
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {showSearch && (
          <form onSubmit={handleSearch} className="mt-3 animate-fade-in-up">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search credit cards by name, bank, category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50"
                autoFocus
              />
            </div>
          </form>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden mt-4 pb-4 border-t border-gray-100 pt-4 animate-fade-in-up">
            <div className="flex flex-col gap-1">
              <button onClick={() => { onNavigate('home'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Home</button>
              <button onClick={() => { onNavigate('cards'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">All Credit Cards</button>
              <div className="pl-4">
                {categories.map(cat => (
                  <button
                    key={cat.slug}
                    onClick={() => { onNavigate('cards', cat.slug); setMobileOpen(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-500 hover:text-primary-600"
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <button onClick={() => { onNavigate('banks'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Banks</button>
              <button onClick={() => { onNavigate('compare'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Compare Cards</button>
              <button onClick={() => { onNavigate('guides'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Guides & Tips</button>
              <div className="border-t border-gray-100 my-2" />
              <button onClick={() => { onNavigate('about'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">About Us</button>
              <button onClick={() => { onNavigate('blog'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Blog</button>
              <button onClick={() => { onNavigate('contact'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Contact Us</button>
              <div className="my-2 border-t border-gray-100" />
              <p className="px-4 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Admin</p>
              <button onClick={() => { onNavigate('admin'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Admin Panel</button>
              <button onClick={() => { onNavigate('form-design'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Card Form</button>
              <button onClick={() => { onNavigate('blog-design'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Blog Editor</button>
              <button onClick={() => { onNavigate('database'); setMobileOpen(false); }} className="text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Database</button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
