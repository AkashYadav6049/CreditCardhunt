import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, HelpCircle, Lightbulb, Target, ShieldCheck, TrendingUp } from 'lucide-react';
import { faqs } from '../data/creditCards';

interface Props {
  onNavigate: (page: string) => void;
}

export default function GuidesPage({ onNavigate }: Props) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const guides = [
    {
      icon: <Target className="w-6 h-6 text-primary-500" />,
      title: 'How to Choose the Right Credit Card',
      description: 'A step-by-step guide to finding the perfect credit card based on your spending habits, income, and financial goals.',
      content: `Choosing the right credit card requires understanding your spending patterns. Start by tracking your expenses for 2-3 months. Categorize them into travel, dining, groceries, online shopping, fuel, and utilities.

If you spend primarily on travel (flights + hotels > ₹1 lakh/year): Consider HDFC Infinia, Axis Magnus, or SBI Card ELITE. These offer the best reward rates on travel bookings and complimentary lounge access.

If you're an online shopper: ICICI Amazon Pay (5% on Amazon), HDFC Millennia (5% on top e-commerce), or Axis Flipkart (5% on Flipkart/Myntra) are your best bets.

If you want simplicity: HSBC Cashback offers flat 1.5% on everything. No categories to track, no points to redeem.

For beginners: Start with secured cards like Kotak 811 or lifetime free cards like AU LIT to build your credit score first.

Always calculate your annual benefit vs annual fee. A good rule of thumb: your annual rewards should be at least 2-3x the annual fee.`
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-green-500" />,
      title: 'Building & Improving Your CIBIL Score',
      description: 'Everything you need to know about credit scores — what affects them, how to improve them, and why they matter for credit cards.',
      content: `Your CIBIL score (300-900) is the single most important factor in credit card approvals. Here's how to build and improve it:

What affects your score:
• Payment history (35%): Always pay at least the minimum due on time
• Credit utilization (30%): Keep usage below 30% of your credit limit
• Credit age (15%): Don't close old cards; they improve average credit age
• Credit mix (10%): Having different types of credit (card + loan) helps
• Hard inquiries (10%): Each application creates a hard inquiry; avoid multiple applications in short periods

How to improve your score:
1. Set up auto-pay for at least minimum due
2. Pay full outstanding balance each month if possible
3. Don't use more than 30% of your credit limit
4. Request credit limit increases (improves utilization ratio)
5. Keep old credit cards active with small purchases
6. Check your credit report regularly for errors

Score ranges and what they mean:
• 300-549: Poor — Only secured cards
• 550-649: Fair — Basic cards with limited benefits
• 650-749: Good — Most mid-range cards available
• 750-799: Very Good — Premium cards accessible
• 800-900: Excellent — Super premium and invite-only cards`
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-amber-500" />,
      title: 'Maximizing Credit Card Rewards',
      description: 'Expert strategies to extract maximum value from your credit card rewards, points, and cashback programs.',
      content: `Smart cardholders can save ₹50,000-₹2,00,000+ annually by optimizing their credit card strategy:

Strategy 1: The Multi-Card Approach
Use different cards for different categories:
• ICICI Amazon Pay for Amazon/Bill payments (5%/2%)
• HDFC Millennia for other online shopping (2.5%)
• IDFC FIRST Select for dining (10X rewards)
• IndianOil Axis for fuel (6% savings)

Strategy 2: Maximize Welcome & Milestone Bonuses
Many cards offer bonuses for hitting spending milestones. Plan major purchases (electronics, appliances) around these thresholds.

Strategy 3: Points Transfer to Partners
Cards like HDFC Infinia and Axis Magnus allow 1:1 transfer to airline and hotel partners. 10,000 reward points = 10,000 air miles. This often gives 2-5x more value than direct redemption.

Strategy 4: Leverage Lounge Access
Premium cards offer free airport lounge access worth ₹2,000+ per visit. A card with 12 annual visits saves ₹24,000 in lounge fees alone.

Strategy 5: Stack Offers
Combine credit card rewards with:
• Bank portal offers (SmartBuy, iMobile)
• E-commerce sales (Big Billion Days, Great Indian Festival)
• Card network offers (Visa/Mastercard promotions)

Never do:
• Don't revolve credit (pay interest) — it kills all rewards
• Don't chase sign-up bonuses on cards you won't use
• Don't ignore annual fee waivers — call the bank before renewal`
    },
    {
      icon: <Lightbulb className="w-6 h-6 text-purple-500" />,
      title: 'Credit Card Safety & Fraud Prevention',
      description: 'Protect yourself from credit card fraud, phishing, and unauthorized transactions with these essential security practices.',
      content: `Credit card fraud is on the rise in India. Here's how to protect yourself:

Essential Security Practices:
1. Never share OTP, CVV, or PIN with anyone — banks never ask for these
2. Enable transaction alerts via SMS and email
3. Set transaction limits for online and international use
4. Use virtual card numbers for online shopping when available
5. Enable two-factor authentication on banking apps

If Your Card is Compromised:
1. Block the card immediately via app or helpline
2. Report to the bank within 3 days (RBI mandates zero liability for reported fraud)
3. File an FIR at the nearest police station
4. Register complaint on RBI's complaint portal if bank doesn't respond

RBI Consumer Protection Rules:
• Zero liability for fraud reported within 3 days
• Limited liability (up to ₹10,000-₹25,000) for reports between 4-7 days
• Full liability if reported after 7 days
• Banks must credit the disputed amount within 10 days of complaint

Safe Online Shopping Tips:
• Only shop on HTTPS websites with padlock icon
• Use trusted payment gateways (Razorpay, PayU, CCAvenue)
• Avoid saving card details on multiple websites
• Use one dedicated card for online transactions
• Regularly check your statement for unauthorized charges`
    }
  ];

  const [expandedGuide, setExpandedGuide] = useState<number | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-gray-500">
          <li><button onClick={() => onNavigate('home')} className="hover:text-primary-600">Home</button></li>
          <span>›</span>
          <li className="text-gray-800 font-medium">Guides & Tips</li>
        </ol>
      </nav>

      <header className="text-center mb-12">
        <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 mb-3">
          Credit Card <span className="gradient-text">Guides & Tips</span>
        </h1>
        <p className="text-gray-600 text-sm md:text-base max-w-2xl mx-auto">
          Expert guides to help you choose, use, and maximize your credit cards. From beginners to advanced reward optimizers.
        </p>
      </header>

      {/* Guides */}
      <section className="mb-16">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary-500" /> Expert Guides
        </h2>
        <div className="space-y-4">
          {guides.map((guide, idx) => (
            <article key={idx} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <button
                onClick={() => setExpandedGuide(expandedGuide === idx ? null : idx)}
                className="w-full text-left p-6 flex items-start gap-4 hover:bg-gray-50/50 transition-colors"
              >
                <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  {guide.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{guide.title}</h3>
                  <p className="text-sm text-gray-500">{guide.description}</p>
                </div>
                <div className="flex-shrink-0 mt-1">
                  {expandedGuide === idx ?
                    <ChevronUp className="w-5 h-5 text-gray-400" /> :
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  }
                </div>
              </button>
              {expandedGuide === idx && (
                <div className="px-6 pb-6 pt-0">
                  <div className="bg-gray-50 rounded-xl p-6 text-sm text-gray-600 leading-relaxed whitespace-pre-line border border-gray-100">
                    {guide.content}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mb-12" itemScope itemType="https://schema.org/FAQPage">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-primary-500" /> Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
              itemScope
              itemProp="mainEntity"
              itemType="https://schema.org/Question"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors"
              >
                <h3 itemProp="name" className="text-sm font-semibold text-gray-800 flex-1">{faq.question}</h3>
                {openFaq === idx ?
                  <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" /> :
                  <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                }
              </button>
              {openFaq === idx && (
                <div
                  className="px-5 pb-5 pt-0"
                  itemScope
                  itemProp="acceptedAnswer"
                  itemType="https://schema.org/Answer"
                >
                  <p itemProp="text" className="text-sm text-gray-600 leading-relaxed bg-primary-50/30 rounded-lg p-4 border border-primary-100/50">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-8 md:p-12 text-center text-white">
        <h2 className="text-2xl md:text-3xl font-bold mb-3">Ready to Find Your Best Card?</h2>
        <p className="text-primary-100 mb-6 max-w-xl mx-auto">Use our comparison tool and detailed reviews to make the best choice for your financial goals.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => onNavigate('cards')}
            className="bg-white text-primary-700 px-8 py-3 rounded-xl font-bold text-sm hover:bg-gray-100 transition-colors shadow-lg"
          >
            Browse All Cards →
          </button>
          <button
            onClick={() => onNavigate('compare')}
            className="bg-white/10 text-white px-8 py-3 rounded-xl font-bold text-sm hover:bg-white/20 transition-colors border border-white/20"
          >
            Compare Cards
          </button>
        </div>
      </div>

      {/* Schema */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": faqs.map(faq => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": faq.answer
            }
          }))
        })
      }} />
    </div>
  );
}
