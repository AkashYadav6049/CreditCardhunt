import { ChevronRight, AlertTriangle, Calendar } from 'lucide-react';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
}

export default function DisclaimerPage({ onNavigate }: Props) {
  const currentYear = new Date().getFullYear();
  const lastUpdated = `January 15, ${currentYear}`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-gray-500" itemScope itemType="https://schema.org/BreadcrumbList">
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <button onClick={() => onNavigate('home')} className="hover:text-primary-600" itemProp="name">Home</button>
            <meta itemProp="position" content="1" />
          </li>
          <ChevronRight className="w-3.5 h-3.5" />
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <span className="text-gray-800 font-medium" itemProp="name">Disclaimer</span>
            <meta itemProp="position" content="2" />
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900">Disclaimer</h1>
            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Last Updated: {lastUpdated}</span>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-gray-700 leading-relaxed">
          <p>
            <strong>Important:</strong> The information provided on CreditCardHunt.in is for general informational and educational 
            purposes only. It should not be considered as financial advice. Please read this disclaimer carefully before using 
            our website or making any financial decisions based on the content provided here.
          </p>
        </div>
      </header>

      {/* Sections */}
      <div className="space-y-6">
        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">1. General Information Disclaimer</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              CreditCardHunt.in ("the Website") is owned and operated by CreditCardHunt Technologies Pvt. Ltd. The Website provides a credit card 
              comparison and information platform designed to help Indian consumers make informed decisions about credit card products.
            </p>
            <p>
              All information on this Website — including credit card features, fees, benefits, reward rates, eligibility criteria, 
              and reviews — is compiled from publicly available sources, official bank websites, product brochures, and our own research. 
              While we make every effort to ensure the accuracy of this information, <strong>we cannot guarantee that all information is 
              current, complete, or error-free at all times</strong>.
            </p>
            <p>
              Credit card terms and conditions are set by the respective banks and financial institutions and may change at any time 
              without prior notice to us. We recommend always verifying the latest terms directly with the card issuer before making 
              any application decisions.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">2. Not Financial Advice</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p className="bg-red-50 border border-red-100 rounded-lg p-4 text-red-800">
              <strong>⚠️ The content on CreditCardHunt.in does NOT constitute financial advice, investment advice, tax advice, legal advice, 
              or any other form of professional advice.</strong>
            </p>
            <p>
              Our credit card reviews, comparisons, ratings, and recommendations are based on our editorial analysis of publicly 
              available product information. They reflect our opinions and assessments and should be considered as one of many inputs 
              in your decision-making process.
            </p>
            <p>
              Every individual's financial situation is unique. Factors such as income, expenses, existing debt, credit score, 
              financial goals, risk tolerance, and personal preferences all play a role in determining which credit card (if any) is 
              appropriate for you.
            </p>
            <p>
              <strong>We strongly recommend consulting with a qualified financial advisor, chartered accountant, or certified financial 
              planner</strong> before making significant financial decisions, including applying for credit cards, especially premium 
              cards with high annual fees.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">3. Credit Card Application Disclaimer</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              CreditCardHunt.in is <strong>NOT a bank, financial institution, or non-banking financial company (NBFC)</strong>. We do not:
            </p>
            <ul className="list-disc ml-6 space-y-2">
              <li>Issue credit cards or any other financial products</li>
              <li>Process credit card applications</li>
              <li>Make lending, credit, or approval decisions</li>
              <li>Guarantee approval of any credit card application</li>
              <li>Access your credit reports, CIBIL scores, or banking information</li>
              <li>Hold, manage, or have access to your bank accounts or credit card accounts</li>
              <li>Collect or process any payment on behalf of banks</li>
            </ul>
            <p>
              When you click "Apply Now" or similar call-to-action buttons on our Website, you are redirected to the respective bank's 
              or financial institution's website. Any credit card application you submit is directly to the bank, governed by their terms 
              and conditions, and processed entirely by them.
            </p>
            <p>
              Credit card approval is at the sole discretion of the issuing bank and depends on factors including your credit score, income, 
              existing obligations, and the bank's internal policies. Meeting the minimum eligibility criteria listed on our Website does 
              NOT guarantee approval.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">4. Affiliate & Advertising Disclosure</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              CreditCardHunt.in earns revenue through <strong>affiliate partnerships</strong> with banks and financial institutions. When you 
              click on certain links on our Website and subsequently apply for a credit card, we may receive a commission from the card issuer.
            </p>
            <p>
              <strong>Key points about our affiliate relationships:</strong>
            </p>
            <ul className="list-disc ml-6 space-y-2">
              <li>Affiliate commissions <strong>do NOT increase the cost</strong> of the credit card for you. The fees, charges, and terms remain identical whether you apply through us or directly through the bank.</li>
              <li>Our editorial ratings, rankings, and recommendations are <strong>NOT influenced</strong> by affiliate commissions. Our editorial and business teams operate independently.</li>
              <li>We include both affiliate and non-affiliate cards in our comparisons. Not all cards listed on our Website have affiliate relationships with us.</li>
              <li>Some content on our Website may be sponsored or promoted. Such content is clearly labeled as "Sponsored," "Promoted," or "Ad."</li>
              <li>The presence of "Apply Now" buttons does not necessarily indicate an affiliate relationship.</li>
            </ul>
            <p>
              We believe in full transparency and disclose our affiliate relationships to maintain your trust. For more details, 
              please see our <button onClick={() => onNavigate('about')} className="text-primary-600 hover:underline font-medium">About Us</button> page.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">5. Accuracy of Ratings & Reviews</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              Our credit card ratings and reviews are based on our editorial team's assessment using the following criteria:
            </p>
            <ul className="list-disc ml-6 space-y-2">
              <li><strong>Reward Value:</strong> Effective reward rate, redemption value, and earning potential</li>
              <li><strong>Fee Structure:</strong> Annual fee, joining fee, and fee waiver conditions</li>
              <li><strong>Benefits Package:</strong> Lounge access, insurance, concierge services, and other perks</li>
              <li><strong>Eligibility:</strong> Accessibility based on income requirements and credit score thresholds</li>
              <li><strong>User Experience:</strong> App quality, customer service, and overall cardholder satisfaction</li>
              <li><strong>Value Proposition:</strong> Overall benefits compared to the cost of ownership</li>
            </ul>
            <p>
              These ratings are <strong>subjective opinions</strong> of our editorial team and may differ from your personal experience 
              or other review platforms. User review counts and ratings displayed on our Website are aggregated from multiple sources 
              and may not reflect real-time figures.
            </p>
            <p>
              We update our reviews periodically, but given the dynamic nature of credit card products, some information may become 
              outdated between updates.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">6. CIBIL Score & Credit Information</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              Any references to CIBIL scores, credit scores, or credit information on our Website are for educational and informational 
              purposes only. We do not:
            </p>
            <ul className="list-disc ml-6 space-y-2">
              <li>Access, check, or pull your credit report or CIBIL score</li>
              <li>Guarantee that any specific CIBIL score will result in credit card approval</li>
              <li>Provide credit repair or credit score improvement services</li>
              <li>Report any information to credit bureaus</li>
            </ul>
            <p>
              CIBIL score requirements mentioned on our Website are approximate and based on general industry knowledge. Actual 
              requirements may vary by bank and may change without notice. For your actual credit score, please check with 
              TransUnion CIBIL, Experian, Equifax, or CRIF High Mark directly.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">7. Third-Party Content & Links</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              Our Website contains links to third-party websites, including banks, financial institutions, payment networks, and other 
              external resources. These links are provided for your convenience and do not signify our endorsement of those websites 
              or their content.
            </p>
            <p>
              We are <strong>NOT responsible</strong> for:
            </p>
            <ul className="list-disc ml-6 space-y-2">
              <li>The content, accuracy, or opinions expressed on third-party websites</li>
              <li>The privacy practices or security measures of third-party websites</li>
              <li>Any products, services, or offers available on third-party websites</li>
              <li>Any loss or damage resulting from your interactions with third-party websites</li>
              <li>The availability or functionality of third-party websites</li>
            </ul>
            <p>
              We strongly recommend reading the terms of service, privacy policy, and disclaimer of any third-party website before 
              sharing personal or financial information.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">8. Limitation of Liability</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              To the fullest extent permitted by applicable Indian law, CreditCardHunt Technologies Pvt. Ltd. and its directors, officers, 
              employees, affiliates, and agents shall NOT be liable for:
            </p>
            <ul className="list-disc ml-6 space-y-2">
              <li>Any loss, damage, or expense arising from your reliance on information provided on this Website</li>
              <li>Any credit card application rejections, account closures, or adverse credit decisions</li>
              <li>Any financial losses resulting from credit card usage, interest charges, fees, or penalties</li>
              <li>Any errors, omissions, or inaccuracies in the credit card information displayed</li>
              <li>Any interruptions, downtime, or technical issues with the Website</li>
              <li>Any unauthorized access to or alteration of your transmissions or data</li>
              <li>Any damages arising from third-party websites accessed through our links</li>
            </ul>
            <p>
              Your use of this Website and reliance on any information provided is entirely at your own risk. 
              You are solely responsible for your financial decisions and their consequences.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">9. RBI & Regulatory Compliance</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              All credit cards listed on CreditCardHunt.in are issued by banks and financial institutions regulated by the 
              <strong> Reserve Bank of India (RBI)</strong>. Credit card products are governed by:
            </p>
            <ul className="list-disc ml-6 space-y-2">
              <li>RBI Master Direction on Credit Card and Debit Card Operations</li>
              <li>RBI Fair Practices Code for Lenders</li>
              <li>Banking Regulation Act, 1949</li>
              <li>Information Technology Act, 2000</li>
              <li>Consumer Protection Act, 2019</li>
            </ul>
            <p>
              CreditCardHunt.in is an information platform and is not regulated by the RBI as a financial entity. We operate as a technology 
              and media company providing comparison and educational services. If you have a complaint against any bank regarding their 
              credit card services, you may approach the RBI's Banking Ombudsman.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">10. Changes to This Disclaimer</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              We may update this Disclaimer from time to time to reflect changes in our practices, services, or legal requirements. 
              Any changes will be posted on this page with an updated "Last Updated" date.
            </p>
            <p>
              Your continued use of the Website after changes are posted constitutes your acceptance of the modified Disclaimer. We 
              encourage you to review this page periodically.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">11. Contact Us</h2>
          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              If you have any questions or concerns about this Disclaimer, please contact us:
            </p>
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
              <p className="font-medium text-gray-800">CreditCardHunt Technologies Pvt. Ltd.</p>
              <p>Email: <a href="mailto:legal@creditcardhunt.in" className="text-primary-600 hover:underline">legal@creditcardhunt.in</a></p>
              <p>General Inquiries: <a href="mailto:hello@creditcardhunt.in" className="text-primary-600 hover:underline">hello@creditcardhunt.in</a></p>
              <p className="mt-2">Level 5, One BKC Centre Point</p>
              <p>Bandra Kurla Complex</p>
              <p>Mumbai, Maharashtra 400051, India</p>
            </div>
          </div>
        </section>
      </div>

      {/* Related Pages */}
      <div className="mt-10 bg-gray-50 rounded-2xl border border-gray-100 p-6">
        <h3 className="font-bold text-gray-900 mb-4 text-sm">📄 Related Legal Documents</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button onClick={() => onNavigate('privacy')} className="text-left bg-white rounded-xl p-4 border border-gray-100 hover:border-primary-200 hover:shadow-sm transition-all">
            <p className="font-semibold text-gray-800 text-sm">🔒 Privacy Policy</p>
            <p className="text-xs text-gray-500 mt-1">How we handle your data</p>
          </button>
          <button onClick={() => onNavigate('terms')} className="text-left bg-white rounded-xl p-4 border border-gray-100 hover:border-primary-200 hover:shadow-sm transition-all">
            <p className="font-semibold text-gray-800 text-sm">📋 Terms of Service</p>
            <p className="text-xs text-gray-500 mt-1">Rules governing Website use</p>
          </button>
          <button onClick={() => onNavigate('about')} className="text-left bg-white rounded-xl p-4 border border-gray-100 hover:border-primary-200 hover:shadow-sm transition-all">
            <p className="font-semibold text-gray-800 text-sm">ℹ️ About Us</p>
            <p className="text-xs text-gray-500 mt-1">Learn about CreditCardHunt.in</p>
          </button>
        </div>
      </div>

      {/* Schema */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Disclaimer - CreditCardHunt.in",
          "description": "Important disclaimers about CreditCardHunt.in credit card comparison platform. Not financial advice. Read before using our services.",
          "url": "https://creditcardhunt.in/disclaimer",
          "dateModified": `${currentYear}-01-15`,
          "inLanguage": "en-IN"
        })
      }} />
    </div>
  );
}
