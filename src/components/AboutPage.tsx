import { Shield, Users, Target, Award, Heart, TrendingUp, BookOpen, Zap, ChevronRight } from 'lucide-react';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
}

export default function AboutPage({ onNavigate }: Props) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-gray-500" itemScope itemType="https://schema.org/BreadcrumbList">
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <button onClick={() => onNavigate('home')} className="hover:text-primary-600" itemProp="name">Home</button>
            <meta itemProp="position" content="1" />
          </li>
          <ChevronRight className="w-3.5 h-3.5" />
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <span className="text-gray-800 font-medium" itemProp="name">About Us</span>
            <meta itemProp="position" content="2" />
          </li>
        </ol>
      </nav>

      {/* Hero */}
      <header className="text-center mb-16">
        <span className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 text-xs font-bold px-4 py-1.5 rounded-full mb-4 uppercase tracking-wider">
          <Heart className="w-3.5 h-3.5" /> Our Story
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
          Helping Indians Make <span className="gradient-text">Smarter Card Choices</span>
        </h1>
        <p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          CreditCardHunt.in is India's most comprehensive credit card directory and comparison platform, 
          built to help you find the perfect credit card for your lifestyle, spending habits, and financial goals.
        </p>
      </header>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-8 md:p-10 text-white">
          <div className="w-14 h-14 bg-white/10 rounded-xl flex items-center justify-center mb-5">
            <Target className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-3">Our Mission</h2>
          <p className="text-primary-100 leading-relaxed">
            To democratize credit card information in India. We believe every Indian deserves access to unbiased, 
            comprehensive, and easy-to-understand credit card comparisons — so they can make financial decisions 
            that truly benefit them, not just the card issuers.
          </p>
        </div>
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 md:p-10 text-white">
          <div className="w-14 h-14 bg-white/10 rounded-xl flex items-center justify-center mb-5">
            <TrendingUp className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-3">Our Vision</h2>
          <p className="text-gray-300 leading-relaxed">
            To become India's #1 trusted financial product comparison platform, empowering 100 million+ Indians 
            to optimize their personal finances through smarter credit card usage, better rewards, and improved 
            financial literacy.
          </p>
        </div>
      </section>

      {/* What We Do */}
      <section className="mb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">What We Do</h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            We research, analyze, and present credit card information so you don't have to spend hours reading fine print.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: <BookOpen className="w-6 h-6 text-primary-500" />,
              title: 'In-Depth Reviews',
              description: 'Every card on our platform is reviewed by our finance experts covering fees, rewards, benefits, pros & cons, eligibility, and real-world value analysis.'
            },
            {
              icon: <Zap className="w-6 h-6 text-amber-500" />,
              title: 'Side-by-Side Comparisons',
              description: 'Our comparison tool lets you evaluate up to 3 credit cards simultaneously across 15+ parameters — from annual fees to lounge access to foreign markup charges.'
            },
            {
              icon: <Target className="w-6 h-6 text-green-500" />,
              title: 'Smart Recommendations',
              description: 'Based on your spending pattern, income, and preferences, we help you find the cards that deliver the highest value specifically for your lifestyle.'
            },
            {
              icon: <TrendingUp className="w-6 h-6 text-purple-500" />,
              title: 'Market Intelligence',
              description: 'We track card benefit changes, new launches, offer updates, and policy modifications across 30+ banks in real-time so our data is always current.'
            },
            {
              icon: <Shield className="w-6 h-6 text-red-500" />,
              title: 'Financial Education',
              description: 'Our comprehensive guides cover everything from building credit scores to maximizing rewards to fraud prevention — empowering you with knowledge.'
            },
            {
              icon: <Users className="w-6 h-6 text-cyan-500" />,
              title: 'Community Insights',
              description: 'Real user reviews and ratings help you understand the actual cardholder experience beyond what the glossy brochures promise.'
            }
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-all card-hover">
              <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-4">
                {item.icon}
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-8 md:p-12 mb-16">
        <h2 className="text-2xl font-bold text-white text-center mb-8">CreditCardHunt by the Numbers</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: '200+', label: 'Credit Cards Listed', emoji: '💳' },
            { value: '30+', label: 'Banks Covered', emoji: '🏦' },
            { value: '2,00,000+', label: 'Monthly Visitors', emoji: '👥' },
            { value: '50,000+', label: 'Comparisons/Month', emoji: '🔄' },
          ].map((stat, i) => (
            <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-5">
              <span className="text-2xl block mb-2">{stat.emoji}</span>
              <p className="text-2xl md:text-3xl font-extrabold text-white">{stat.value}</p>
              <p className="text-primary-200 text-xs mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Our Values */}
      <section className="mb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">Our Core Values</h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">The principles that guide everything we do at CreditCardHunt.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              icon: '🎯',
              title: 'Unbiased & Transparent',
              description: 'We never let affiliate partnerships influence our rankings or recommendations. Our reviews are based on actual card value, and we clearly disclose any affiliate relationships. Your trust is our most valuable asset.'
            },
            {
              icon: '📊',
              title: 'Data-Driven Accuracy',
              description: 'Every card listing is verified against official bank documents. We update our database regularly to reflect the latest fee changes, benefit modifications, and new card launches. If something changes, we update it within 48 hours.'
            },
            {
              icon: '🤝',
              title: 'User-First Approach',
              description: 'We design every feature with you in mind. From our intuitive comparison tool to our detailed review format, everything is built to help you make the best decision in the least amount of time.'
            },
            {
              icon: '📚',
              title: 'Financial Empowerment',
              description: 'Beyond comparisons, we invest heavily in educational content. Our guides, tips, and FAQ sections are designed to improve your overall financial literacy — not just help you pick a credit card.'
            },
          ].map((value, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 flex gap-5 hover:shadow-md transition-all">
              <span className="text-3xl flex-shrink-0">{value.icon}</span>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{value.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How We Make Money */}
      <section className="bg-amber-50 border border-amber-200 rounded-2xl p-8 md:p-10 mb-16">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-600" /> How We Make Money (Full Transparency)
        </h2>
        <div className="text-sm text-gray-600 space-y-3 leading-relaxed">
          <p>
            We believe in full transparency about our business model. CreditCardHunt.in earns revenue through 
            <strong> affiliate partnerships</strong> with banks and financial institutions. When you click "Apply Now" 
            on our website and successfully apply for a credit card, we may receive a referral commission from the card issuer.
          </p>
          <p>
            <strong>Important:</strong> This compensation <em>never</em> influences our card rankings, ratings, or recommendations. 
            Our editorial team operates independently from our business team. Cards are ranked based on their actual value 
            proposition — reward rates, fees, benefits, and user feedback.
          </p>
          <p>
            You <strong>never pay extra</strong> for using our platform. The card terms, fees, and benefits remain identical 
            whether you apply through us or directly through the bank. In many cases, we negotiate exclusive welcome bonuses 
            for our users.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center bg-gray-50 rounded-2xl p-8 md:p-12 border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Ready to Find Your Best Card?</h2>
        <p className="text-gray-500 text-sm max-w-lg mx-auto mb-6">
          Explore our comprehensive directory of 200+ credit cards and find the one that's right for you.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => onNavigate('cards')}
            className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-8 py-3 rounded-xl font-bold text-sm hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg"
          >
            Browse All Cards →
          </button>
          <button
            onClick={() => onNavigate('contact')}
            className="bg-white text-gray-700 px-8 py-3 rounded-xl font-bold text-sm border border-gray-200 hover:border-primary-200 hover:text-primary-600 transition-all"
          >
            Contact Us
          </button>
        </div>
      </section>

      {/* Schema */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "name": "About CreditCardHunt.in",
          "description": "CreditCardHunt.in is India's most comprehensive credit card directory and comparison platform helping millions find the best credit cards.",
          "url": "https://creditcardhunt.in/about",
          "mainEntity": {
            "@type": "Organization",
            "name": "CreditCardHunt.in",
            "description": "India's #1 Credit Card Directory & Comparison Platform",
            "url": "https://creditcardhunt.in",
            "foundingDate": "2023",
            "foundingLocation": "India",
            "numberOfEmployees": {
              "@type": "QuantitativeValue",
              "value": "15+"
            }
          }
        })
      }} />
    </div>
  );
}
