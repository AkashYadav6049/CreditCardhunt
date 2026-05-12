import { ChevronRight, FileText, Calendar } from 'lucide-react';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
}

export default function TermsPage({ onNavigate }: Props) {
  const currentYear = new Date().getFullYear();
  const lastUpdated = `January 15, ${currentYear}`;

  const sections = [
    {
      id: 'acceptance',
      title: '1. Acceptance of Terms',
      content: `By accessing and using CreditCardHunt.in ("the Website"), you acknowledge that you have read, understood, and agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, please do not use the Website.

These Terms constitute a legally binding agreement between you ("User," "you," or "your") and CreditCardHunt Technologies Pvt. Ltd. ("CreditCardHunt," "we," "our," or "us"), a company registered under the Companies Act, 2013, with its registered office in Mumbai, Maharashtra, India.

We reserve the right to update or modify these Terms at any time without prior notice. Changes will be effective immediately upon posting on this page. Your continued use of the Website after any changes constitutes your acceptance of the revised Terms. We recommend reviewing these Terms periodically.`
    },
    {
      id: 'services',
      title: '2. Description of Services',
      content: `CreditCardHunt.in provides the following services:

• Credit card information directory and database covering cards issued by Indian banks and financial institutions
• Side-by-side credit card comparison tools
• Expert reviews, ratings, and analysis of credit card products
• Educational content including guides, articles, and tips about credit cards and personal finance
• Newsletter and email communications with credit card updates and offers
• Referral links to banks and financial institutions for credit card applications

Important Clarifications:
• CreditCardHunt.in is an information and comparison platform ONLY. We are NOT a bank, financial institution, non-banking financial company (NBFC), or credit card issuer.
• We do NOT process credit card applications, make lending decisions, guarantee credit card approvals, or access your credit reports.
• We do NOT hold, manage, or have access to your bank accounts, credit card accounts, or any financial instruments.
• The "Apply Now" buttons on our Website redirect you to third-party bank websites where their own terms and conditions apply.`
    },
    {
      id: 'eligibility',
      title: '3. User Eligibility',
      content: `To use CreditCardHunt.in, you must:

• Be at least 18 years of age (the legal age for entering into contracts in India)
• Be a resident of India or accessing the Website for information about Indian credit cards
• Have the legal capacity to enter into a binding agreement
• Not be barred from using the Website under any applicable Indian law

If you are using the Website on behalf of an organization, you represent that you have the authority to bind that organization to these Terms.

By using our Website, you represent and warrant that you meet all eligibility requirements. We reserve the right to refuse service or terminate access for users who do not meet these requirements.`
    },
    {
      id: 'user-conduct',
      title: '4. User Conduct & Responsibilities',
      content: `When using CreditCardHunt.in, you agree to:

• Use the Website only for lawful purposes and in compliance with all applicable Indian laws
• Provide accurate and truthful information when submitting any forms (contact forms, newsletter subscriptions, etc.)
• Not attempt to gain unauthorized access to our servers, databases, or any part of the Website
• Not use automated tools, bots, scrapers, or crawlers to extract data from the Website without our written permission
• Not reproduce, duplicate, copy, sell, resell, or exploit any portion of the Website for commercial purposes without our express written consent
• Not post or transmit any defamatory, obscene, threatening, or unlawful content through our contact forms or communication channels
• Not impersonate any person or entity or falsely represent your affiliation with any person or entity
• Not interfere with or disrupt the Website's functionality, servers, or networks
• Not attempt to reverse engineer, decompile, or disassemble any software or technology used on the Website
• Not use the Website to distribute malware, viruses, or any harmful code

We reserve the right to terminate access for users who violate these conduct guidelines without prior notice.`
    },
    {
      id: 'intellectual-property',
      title: '5. Intellectual Property Rights',
      content: `All content on CreditCardHunt.in is protected by intellectual property laws:

Owned by CreditCardHunt:
• Website design, layout, and user interface
• Original written content including reviews, guides, articles, and analysis
• Comparison tools, algorithms, and software
• CreditCardHunt brand name, logo, and associated trademarks
• Databases and data compilations (though individual data points may be factual)
• Graphics, icons, and visual elements created by CreditCardHunt

Owned by Third Parties:
• Bank and credit card issuer names, logos, and trademarks are the property of their respective owners
• Card network logos (Visa, Mastercard, RuPay, American Express, Diners) belong to their respective organizations
• Product names and descriptions may be trademarked by their respective issuers

Permitted Uses:
• You may view, download, and print Website pages for personal, non-commercial use
• You may share links to our content on social media with proper attribution
• You may quote brief excerpts from our content with proper attribution and a link back to the source

Prohibited Uses:
• Reproducing, republishing, or redistributing our content without written permission
• Using our content for commercial purposes without a license agreement
• Removing copyright notices, watermarks, or attribution from our content
• Creating derivative works based on our content without permission`
    },
    {
      id: 'accuracy',
      title: '6. Accuracy of Information',
      content: `We strive to ensure all information on CreditCardHunt.in is accurate, up-to-date, and comprehensive. However:

• Credit card terms, fees, benefits, and eligibility criteria are set by the respective banks and may change at any time without notice to us
• We update our database regularly but cannot guarantee real-time accuracy for all 200+ cards listed
• Reward rates, annual fees, welcome bonuses, and other card features are subject to change by the issuing banks
• Interest rates, late payment fees, and other charges are governed by RBI guidelines and bank policies
• Lounge access benefits may be modified, reduced, or discontinued by card issuers

We recommend:
• Always verifying the latest terms directly with the bank before applying for any credit card
• Reading the card's Most Important Terms and Conditions (MITC) document carefully
• Checking the bank's official website for the most current information
• Contacting the bank's customer service for any clarifications

CreditCardHunt.in shall not be held responsible for any decisions made based on information that may have become outdated between our last update and your reading of the content.`
    },
    {
      id: 'affiliate',
      title: '7. Affiliate Relationships & Disclosures',
      content: `CreditCardHunt.in participates in affiliate programs with various banks and financial institutions:

How Affiliate Relationships Work:
• When you click on "Apply Now," "Check Eligibility," or similar buttons, you may be redirected to a partner bank's website
• If you successfully apply for and receive a credit card through our referral, we may earn a commission from the bank
• This commission is paid by the bank and does NOT increase the cost of the card for you

Our Commitment:
• Affiliate relationships do NOT influence our editorial ratings, rankings, or recommendations
• Our editorial team operates independently from our business development team
• We include both affiliate and non-affiliate cards in our comparisons
• Cards are ranked based on objective criteria: reward value, fees, benefits, user reviews, and expert analysis
• We clearly disclose when content is sponsored or when we have affiliate relationships

Your Protection:
• You never pay extra fees for using our referral links
• Card terms remain identical whether you apply through us or directly through the bank
• You are under no obligation to apply for any card through our links
• We encourage you to compare our information with the bank's official website before applying`
    },
    {
      id: 'third-party',
      title: '8. Third-Party Websites & Services',
      content: `CreditCardHunt.in contains links to third-party websites, including banks, financial institutions, and other services:

• We are NOT responsible for the content, accuracy, privacy practices, or availability of third-party websites
• When you leave CreditCardHunt.in by clicking an external link, you are subject to the terms and privacy policies of that third-party website
• We do NOT endorse, guarantee, or assume liability for any products or services offered by third parties
• Any transactions or interactions you have with third parties (including credit card applications) are solely between you and the third party
• We recommend reading the terms of service and privacy policy of any third-party website before sharing personal or financial information

Banks and financial institutions linked from our Website are regulated by the Reserve Bank of India (RBI). Their products and services are governed by RBI guidelines, the Banking Regulation Act, 1949, and other applicable Indian financial regulations.`
    },
    {
      id: 'limitation-liability',
      title: '9. Limitation of Liability',
      content: `To the maximum extent permitted by Indian law:

• CreditCardHunt.in and its directors, employees, affiliates, and agents shall NOT be liable for any direct, indirect, incidental, special, consequential, or punitive damages arising from your use of the Website
• We are NOT liable for any loss or damage resulting from credit card applications, approvals, rejections, or usage decisions made based on information on our Website
• We are NOT liable for any errors, omissions, or inaccuracies in the credit card information displayed on our Website
• We are NOT liable for any interruptions, delays, or failures in the Website's operation
• We are NOT liable for any actions taken by banks or financial institutions regarding your credit card applications
• Our total liability for any claim related to the Website shall not exceed ₹10,000 (Indian Rupees Ten Thousand)

This limitation of liability applies regardless of the theory of liability (contract, tort, strict liability, or otherwise) and even if we have been advised of the possibility of such damages.

Nothing in these Terms limits liability for fraud, willful misconduct, or any liability that cannot be excluded under Indian law.`
    },
    {
      id: 'indemnification',
      title: '10. Indemnification',
      content: `You agree to indemnify, defend, and hold harmless CreditCardHunt Technologies Pvt. Ltd., its directors, officers, employees, affiliates, agents, licensors, and suppliers from and against any and all claims, liabilities, damages, judgments, costs, and expenses (including reasonable attorney fees) arising from:

• Your use of the Website or any services provided through the Website
• Your violation of these Terms of Service
• Your violation of any applicable Indian law or regulation
• Your violation of any third party's rights, including intellectual property rights
• Any content you submit or transmit through the Website
• Any misrepresentation made by you
• Your credit card applications, usage, or financial decisions influenced by information on our Website

This indemnification obligation will survive the termination of these Terms and your use of the Website.`
    },
    {
      id: 'disclaimer-warranties',
      title: '11. Disclaimer of Warranties',
      content: `THE WEBSITE IS PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED.

We specifically disclaim all warranties including but not limited to:
• Warranties of merchantability, fitness for a particular purpose, and non-infringement
• Warranties that the Website will be uninterrupted, error-free, secure, or virus-free
• Warranties regarding the accuracy, reliability, or completeness of any credit card information
• Warranties that any defects or errors will be corrected
• Warranties regarding the results that may be obtained from using the Website

The credit card information on our Website is for informational purposes only and should not be construed as financial advice. We recommend consulting with a qualified financial advisor before making significant financial decisions.

No advice or information obtained from CreditCardHunt.in shall create any warranty not expressly stated in these Terms.`
    },
    {
      id: 'termination',
      title: '12. Termination',
      content: `We reserve the right to:

• Suspend or terminate your access to the Website at any time, for any reason, without prior notice
• Remove or modify any content on the Website without prior notice
• Discontinue the Website or any feature temporarily or permanently
• Block users who violate these Terms or engage in abusive behavior

Upon termination:
• Your right to access and use the Website ceases immediately
• Sections of these Terms that by their nature should survive termination will continue to apply (including Limitation of Liability, Indemnification, and Governing Law)
• We are not liable to you or any third party for any termination of your access to the Website`
    },
    {
      id: 'governing-law',
      title: '13. Governing Law & Dispute Resolution',
      content: `These Terms shall be governed by and construed in accordance with the laws of India, without regard to conflict of law principles.

Dispute Resolution Process:
1. Informal Resolution: If you have a dispute with us, please first contact us at legal@creditcardhunt.in. We will attempt to resolve the dispute informally within 30 days.

2. Mediation: If informal resolution fails, both parties agree to attempt mediation through a mutually agreed-upon mediator in Mumbai, Maharashtra.

3. Arbitration: If mediation fails, disputes shall be resolved through binding arbitration under the Arbitration and Conciliation Act, 1996. The arbitration shall be conducted in Mumbai, Maharashtra, by a sole arbitrator appointed by mutual consent. The language of arbitration shall be English.

4. Jurisdiction: For matters not subject to arbitration, the courts of Mumbai, Maharashtra shall have exclusive jurisdiction.

Class Action Waiver: You agree that any dispute resolution proceedings will be conducted only on an individual basis and not in a class, consolidated, or representative action.`
    },
    {
      id: 'miscellaneous',
      title: '14. Miscellaneous Provisions',
      content: `Severability: If any provision of these Terms is found to be invalid or unenforceable by a court of competent jurisdiction, the remaining provisions will continue in full force and effect.

Entire Agreement: These Terms, together with our Privacy Policy and Disclaimer, constitute the entire agreement between you and CreditCardHunt regarding the use of the Website.

Waiver: Our failure to enforce any right or provision of these Terms shall not be deemed a waiver of that right or provision.

Assignment: You may not assign or transfer your rights under these Terms without our prior written consent. We may assign our rights and obligations without your consent.

Force Majeure: We shall not be liable for any failure or delay in performing our obligations due to circumstances beyond our reasonable control, including natural disasters, pandemics, government actions, internet disruptions, or power failures.

Notices: Any notices to CreditCardHunt should be sent to legal@creditcardhunt.in. We may provide notices to you through the Website, email, or any other contact information you have provided.

Language: These Terms are drafted in English. In case of any conflict between English and any translated version, the English version shall prevail.`
    },
    {
      id: 'contact-terms',
      title: '15. Contact Information',
      content: `For questions about these Terms of Service, please contact us:

CreditCardHunt Technologies Pvt. Ltd.
Email: legal@creditcardhunt.in
General Inquiries: hello@creditcardhunt.in

Registered Address:
Level 5, One BKC Centre Point
Bandra Kurla Complex
Mumbai, Maharashtra 400051
India`
    }
  ];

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
            <span className="text-gray-800 font-medium" itemProp="name">Terms of Service</span>
            <meta itemProp="position" content="2" />
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900">Terms of Service</h1>
            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Last Updated: {lastUpdated}</span>
            </div>
          </div>
        </div>

        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 text-sm text-gray-700 leading-relaxed">
          <p>
            Please read these Terms of Service carefully before using <strong>CreditCardHunt.in</strong>. By accessing or using our website, 
            you agree to be bound by these Terms. These Terms govern your use of our credit card comparison and information platform. 
            If you have any questions, contact us at <strong>legal@creditcardhunt.in</strong>.
          </p>
        </div>
      </header>

      {/* Table of Contents */}
      <nav className="bg-white rounded-2xl border border-gray-100 p-6 mb-8" aria-label="Table of contents">
        <h2 className="font-bold text-gray-900 mb-3 text-sm">📑 Table of Contents</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-sm text-indigo-600 hover:text-indigo-700 hover:underline">
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* Sections */}
      <div className="space-y-8">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 scroll-mt-24">
            <h2 className="text-lg font-bold text-gray-900 mb-4">{section.title}</h2>
            <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {section.content.split('\n').map((line, i) => {
                if (line.startsWith('• ')) {
                  return <p key={i} className="ml-4 mb-1">{line}</p>;
                }
                if (line.trim() === '') return <br key={i} />;
                return <p key={i} className="mb-2">{line}</p>;
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Schema */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Terms of Service - CreditCardHunt.in",
          "description": "Terms of Service for CreditCardHunt.in - India's #1 Credit Card Directory. Read our terms governing the use of our credit card comparison platform.",
          "url": "https://creditcardhunt.in/terms",
          "dateModified": `${currentYear}-01-15`,
          "inLanguage": "en-IN"
        })
      }} />
    </div>
  );
}
