import { Mail, MapPin, Clock, MessageSquare, ChevronRight, HelpCircle } from 'lucide-react';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
}

export default function ContactPage({ onNavigate }: Props) {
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
            <span className="text-gray-800 font-medium" itemProp="name">Contact Us</span>
            <meta itemProp="position" content="2" />
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="text-center mb-12">
        <span className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 text-xs font-bold px-4 py-1.5 rounded-full mb-4 uppercase tracking-wider">
          <MessageSquare className="w-3.5 h-3.5" /> Get in Touch
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
          We'd Love to <span className="gradient-text">Hear From You</span>
        </h1>
        <p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          Have a question, feedback, or partnership inquiry? Our team is here to help.
          We typically respond within 24 business hours.
        </p>
      </header>

      {/* Contact Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center hover:shadow-lg transition-all card-hover">
          <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Mail className="w-6 h-6 text-primary-600" />
          </div>
          <h3 className="font-bold text-gray-900 mb-1">Email Us</h3>
          <p className="text-sm text-gray-500 mb-3">Advertisement, partnership & general inquiries</p>
          <a href="mailto:hey@creditcardhunt.in" className="text-primary-600 font-semibold text-sm hover:text-primary-700 transition-colors">
            hey@creditcardhunt.in
          </a>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center hover:shadow-lg transition-all card-hover">
          <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Clock className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="font-bold text-gray-900 mb-1">Response Time</h3>
          <p className="text-sm text-gray-500 mb-3">We aim to reply quickly</p>
          <p className="text-green-600 font-semibold text-sm">Within 24 business hours</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center hover:shadow-lg transition-all card-hover">
          <div className="w-14 h-14 bg-amber-50 rounded-xl flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-6 h-6 text-amber-600" />
          </div>
          <h3 className="font-bold text-gray-900 mb-1">Our Location</h3>
          <p className="text-sm text-gray-500 mb-3">We operate from India</p>
          <p className="text-amber-600 font-semibold text-sm">Lucknow, Uttar Pradesh, India</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto space-y-6 mb-16">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <p className="text-sm text-gray-600 leading-relaxed text-center">
            For advertisement, partnership, and general questions, please reach out to us at:{' '}
            <a href="mailto:hey@creditcardhunt.in" className="text-primary-600 font-semibold hover:text-primary-700">
              hey@creditcardhunt.in
            </a>
          </p>
        </div>

        <div className="bg-primary-50 rounded-2xl border border-primary-100 p-6">
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-primary-500" /> Before You Contact Us
          </h3>
          <p className="text-sm text-gray-600 mb-4">Check if your question is already answered in our resources:</p>
          <div className="space-y-2">
            <button onClick={() => onNavigate('guides')} className="w-full text-left text-sm text-primary-700 hover:text-primary-800 bg-white rounded-lg px-4 py-2.5 border border-primary-100 hover:border-primary-200 transition-colors flex items-center gap-2">
              Credit Card Guides & FAQ
            </button>
            <button onClick={() => onNavigate('compare')} className="w-full text-left text-sm text-primary-700 hover:text-primary-800 bg-white rounded-lg px-4 py-2.5 border border-primary-100 hover:border-primary-200 transition-colors flex items-center gap-2">
              Compare Credit Cards
            </button>
            <button onClick={() => onNavigate('cards')} className="w-full text-left text-sm text-primary-700 hover:text-primary-800 bg-white rounded-lg px-4 py-2.5 border border-primary-100 hover:border-primary-200 transition-colors flex items-center gap-2">
              Browse All Cards
            </button>
          </div>
        </div>
      </div>

      {/* Schema */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ContactPage",
          "name": "Contact CreditCardHunt.in",
          "description": "Get in touch with the CreditCardHunt.in team for inquiries, feedback, partnerships, or credit card information corrections.",
          "url": "https://creditcardhunt.in/contact",
          "mainEntity": {
            "@type": "Organization",
            "name": "CreditCardHunt.in",
            "email": "hey@creditcardhunt.in",
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "Lucknow, Uttar Pradesh",
              "addressLocality": "Lucknow",
              "addressRegion": "Uttar Pradesh",
              "postalCode": "226001",
              "addressCountry": "IN"
            }
          }
        })
      }} />
    </div>
  );
}
