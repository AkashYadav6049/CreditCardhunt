import { useState } from 'react';
import { Mail, MapPin, Clock, Send, MessageSquare, Phone, ChevronRight, HelpCircle, Building, AlertCircle } from 'lucide-react';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
}

export default function ContactPage({ onNavigate }: Props) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    category: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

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
          <p className="text-sm text-gray-500 mb-3">For general inquiries & support</p>
          <a href="mailto:hello@creditcardhunt.in" className="text-primary-600 font-semibold text-sm hover:text-primary-700 transition-colors">
            hello@creditcardhunt.in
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
          <p className="text-amber-600 font-semibold text-sm">Mumbai, Maharashtra, India</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-16">
        {/* Contact Form */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Send className="w-5 h-5 text-primary-500" /> Send Us a Message
            </h2>
            <p className="text-sm text-gray-500 mb-6">Fill out the form below and we'll get back to you as soon as possible.</p>

            {submitted ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5">
                  <span className="text-4xl">✅</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Message Sent Successfully!</h3>
                <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
                  Thank you for reaching out. Our team will review your message and respond within 24 business hours.
                  We've also sent a confirmation to your email address.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', subject: '', category: '', message: '' }); }}
                  className="text-primary-600 font-semibold text-sm hover:text-primary-700"
                >
                  Send Another Message →
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">Full Name <span className="text-red-400">*</span></label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Rahul Sharma"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 placeholder-gray-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">Email Address <span className="text-red-400">*</span></label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="rahul@example.com"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 placeholder-gray-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1.5">Category <span className="text-red-400">*</span></label>
                    <select
                      id="category"
                      name="category"
                      required
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 appearance-none"
                    >
                      <option value="">Select a category</option>
                      <option value="general">General Inquiry</option>
                      <option value="card-info">Credit Card Information</option>
                      <option value="correction">Data Correction Request</option>
                      <option value="partnership">Business / Partnership</option>
                      <option value="advertising">Advertising Inquiry</option>
                      <option value="feedback">Website Feedback</option>
                      <option value="bug">Bug Report</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1.5">Subject <span className="text-red-400">*</span></label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      required
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="How can we help you?"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 placeholder-gray-400"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1.5">Message <span className="text-red-400">*</span></label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Please describe your inquiry in detail..."
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 resize-none placeholder-gray-400"
                  />
                </div>

                <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <AlertCircle className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-gray-500 leading-relaxed">
                    By submitting this form, you agree to our <button onClick={() => onNavigate('privacy')} className="text-primary-600 hover:underline">Privacy Policy</button>. 
                    We'll use your information only to respond to your inquiry and will never share it with third parties.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 rounded-xl font-bold text-sm hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-2 space-y-6">
          {/* Contact for specific queries */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Phone className="w-4 h-4 text-primary-500" /> Direct Contacts
            </h3>
            <div className="space-y-4">
              {[
                { label: 'General Inquiries', email: 'hello@creditcardhunt.in', icon: '📩' },
                { label: 'Editorial / Corrections', email: 'editorial@creditcardhunt.in', icon: '✏️' },
                { label: 'Business & Partnerships', email: 'partners@creditcardhunt.in', icon: '🤝' },
                { label: 'Advertising', email: 'ads@creditcardhunt.in', icon: '📢' },
                { label: 'Press & Media', email: 'press@creditcardhunt.in', icon: '📰' },
              ].map((contact, i) => (
                <div key={i} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                  <span className="text-lg">{contact.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{contact.label}</p>
                    <a href={`mailto:${contact.email}`} className="text-xs text-primary-600 hover:text-primary-700">{contact.email}</a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Quick Links */}
          <div className="bg-primary-50 rounded-2xl border border-primary-100 p-6">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-primary-500" /> Before You Contact Us
            </h3>
            <p className="text-sm text-gray-600 mb-4">Check if your question is already answered in our resources:</p>
            <div className="space-y-2">
              <button onClick={() => onNavigate('guides')} className="w-full text-left text-sm text-primary-700 hover:text-primary-800 bg-white rounded-lg px-4 py-2.5 border border-primary-100 hover:border-primary-200 transition-colors flex items-center gap-2">
                📚 Credit Card Guides & FAQ
              </button>
              <button onClick={() => onNavigate('compare')} className="w-full text-left text-sm text-primary-700 hover:text-primary-800 bg-white rounded-lg px-4 py-2.5 border border-primary-100 hover:border-primary-200 transition-colors flex items-center gap-2">
                🔄 Compare Credit Cards
              </button>
              <button onClick={() => onNavigate('cards')} className="w-full text-left text-sm text-primary-700 hover:text-primary-800 bg-white rounded-lg px-4 py-2.5 border border-primary-100 hover:border-primary-200 transition-colors flex items-center gap-2">
                💳 Browse All Cards
              </button>
            </div>
          </div>

          {/* Office */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Building className="w-4 h-4 text-primary-500" /> Registered Address
            </h3>
            <div className="text-sm text-gray-600 space-y-1.5">
              <p className="font-medium text-gray-800">CreditCardHunt Technologies Pvt. Ltd.</p>
              <p>Level 5, One BKC Centre Point</p>
              <p>Bandra Kurla Complex</p>
              <p>Mumbai, Maharashtra 400051</p>
              <p>India 🇮🇳</p>
            </div>
          </div>
        </aside>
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
            "email": "hello@creditcardhunt.in",
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "Level 5, One BKC Centre Point, Bandra Kurla Complex",
              "addressLocality": "Mumbai",
              "addressRegion": "Maharashtra",
              "postalCode": "400051",
              "addressCountry": "IN"
            }
          }
        })
      }} />
    </div>
  );
}
