import { ChevronRight, Shield, Calendar } from 'lucide-react';

interface Props {
  onNavigate: (page: string, filter?: string) => void;
}

export default function PrivacyPolicyPage({ onNavigate }: Props) {
  const currentYear = new Date().getFullYear();
  const lastUpdated = `January 15, ${currentYear}`;

  const sections = [
    {
      id: 'information-we-collect',
      title: '1. Information We Collect',
      content: `We collect different types of information to provide and improve our services:

**a) Information You Provide Directly:**
• **Contact Information:** Name, email address, and phone number when you submit a contact form, subscribe to our newsletter, or create an account.
• **Communication Data:** Messages, feedback, or inquiries you send us through our contact form or email.
• **Survey Responses:** If you participate in surveys or feedback forms, we collect the responses you provide.

**b) Information Collected Automatically:**
• **Usage Data:** Pages visited, time spent on pages, click patterns, search queries used on our site, cards compared, and cards viewed.
• **Device Information:** Browser type and version, operating system, device type (mobile/desktop/tablet), screen resolution, and language preferences.
• **Log Data:** IP address (anonymized), referral URLs, date/time of visits, and pages viewed.
• **Cookies & Tracking Technologies:** We use cookies, local storage, and similar technologies to enhance your experience and analyze usage patterns. See Section 5 for details.

**c) Information from Third Parties:**
• **Analytics Providers:** We receive aggregated and anonymized usage data from analytics services like Google Analytics.
• **Advertising Partners:** If you click on an affiliate link, we may receive confirmation of application status (approved/rejected) from partner banks. We do NOT receive your bank application details.`
    },
    {
      id: 'how-we-use',
      title: '2. How We Use Your Information',
      content: `We use the collected information for the following purposes:

• **Service Delivery:** To provide credit card comparisons, reviews, recommendations, and educational content tailored to Indian consumers.
• **Personalization:** To remember your preferences, comparison history, and provide relevant card recommendations based on your browsing patterns.
• **Communication:** To respond to your inquiries, send newsletters (only with your consent), and notify you about important service updates.
• **Analytics & Improvement:** To understand how users interact with our platform, identify popular content, optimize user experience, and improve our comparison tools.
• **Security:** To detect, prevent, and address fraud, abuse, security risks, and technical issues.
• **Legal Compliance:** To comply with applicable Indian laws including the Information Technology Act, 2000, and the Digital Personal Data Protection Act, 2023 (DPDP Act).
• **Affiliate Tracking:** To track referrals to partner banks for commission purposes. This tracking is limited to click data and does not include your personal banking information.

**We do NOT:**
• Sell your personal information to any third party.
• Share your email address with banks or card issuers without your explicit consent.
• Use your data for purposes other than those described in this policy.
• Make automated decisions that significantly affect you without human oversight.`
    },
    {
      id: 'data-sharing',
      title: '3. How We Share Your Information',
      content: `We may share your information only in the following limited circumstances:

**a) Service Providers:**
We work with trusted third-party service providers who assist us in operating our platform:
• **Hosting & Infrastructure:** Cloud hosting providers (servers located in India where possible)
• **Analytics:** Google Analytics (with IP anonymization enabled)
• **Email Services:** For sending newsletters and transactional emails
• **Content Delivery:** CDN providers for faster page loading

All service providers are bound by data processing agreements and are prohibited from using your data for their own purposes.

**b) Affiliate & Advertising Partners:**
When you click "Apply Now" or similar links, you are redirected to the bank's or partner's website. At this point:
• We share a referral identifier (not your personal data) with the partner
• The partner's own privacy policy governs data collection on their website
• We may receive anonymized conversion data (e.g., "application completed") but NOT your personal banking details

**c) Legal Requirements:**
We may disclose your information if required by:
• Indian law, regulation, or legal process
• Government authorities or regulatory bodies with lawful jurisdiction
• Court orders or subpoenas

**d) Business Transfers:**
In the event of a merger, acquisition, or sale of assets, user data may be transferred to the new entity, subject to the same privacy protections.

**We never sell, rent, or trade your personal information to third parties for marketing purposes.**`
    },
    {
      id: 'data-security',
      title: '4. Data Security',
      content: `We implement robust security measures to protect your information:

• **Encryption:** All data transmitted between your browser and our servers is encrypted using TLS 1.3 (HTTPS). Sensitive data at rest is encrypted using AES-256 encryption.
• **Access Controls:** Access to personal data is restricted to authorized team members on a need-to-know basis, with multi-factor authentication required.
• **Regular Audits:** We conduct regular security assessments and vulnerability testing of our platform.
• **Data Minimization:** We only collect data that is necessary for the stated purposes and delete it when no longer needed.
• **Incident Response:** We have a documented incident response plan. In the event of a data breach, we will notify affected users and relevant authorities within 72 hours as required by Indian law.
• **Server Security:** Our servers are hosted in secure, SOC 2 compliant data centers with physical security controls.

While we strive to protect your information, no method of transmission over the Internet or electronic storage is 100% secure. We cannot guarantee absolute security but are committed to using commercially reasonable measures to protect your data.`
    },
    {
      id: 'cookies',
      title: '5. Cookies & Tracking Technologies',
      content: `We use the following types of cookies and tracking technologies:

**a) Essential Cookies (Always Active):**
These cookies are necessary for the website to function properly. They enable core functionality like page navigation, security, and accessibility. You cannot opt out of these cookies.
• Session management cookies
• Security cookies (CSRF protection)
• Accessibility preference cookies

**b) Analytics Cookies (Optional):**
These cookies help us understand how visitors interact with our website by collecting information about pages visited, time spent, and interactions.
• Google Analytics cookies (_ga, _gid, _gat)
• Internal analytics cookies for usage patterns

**c) Functional Cookies (Optional):**
These cookies enable enhanced functionality and personalization:
• Comparison history cookies (remembering cards you've compared)
• Theme/display preference cookies
• Newsletter subscription status

**d) Advertising/Affiliate Cookies (Optional):**
These cookies are used to track referrals to partner websites:
• Affiliate tracking cookies (partner identification)
• Click attribution cookies

**Managing Cookies:**
You can manage cookies through your browser settings:
• **Chrome:** Settings → Privacy and Security → Cookies
• **Firefox:** Settings → Privacy & Security → Cookies
• **Safari:** Preferences → Privacy → Cookies
• **Edge:** Settings → Privacy → Cookies

Please note that disabling certain cookies may affect website functionality.`
    },
    {
      id: 'your-rights',
      title: '6. Your Rights Under Indian Law',
      content: `Under the Digital Personal Data Protection Act, 2023 (DPDP Act) and other applicable Indian laws, you have the following rights:

• **Right to Access:** You can request a summary of your personal data that we process, along with information about how it's being used.
• **Right to Correction:** You can request correction of inaccurate or incomplete personal data.
• **Right to Erasure:** You can request deletion of your personal data. We will comply unless we have a legal obligation to retain it.
• **Right to Withdraw Consent:** Where we process data based on your consent, you can withdraw consent at any time. This will not affect the lawfulness of processing before withdrawal.
• **Right to Grievance Redressal:** You have the right to file a complaint with our Grievance Officer or with the Data Protection Board of India.
• **Right to Nominate:** You can nominate another person to exercise your data rights in case of your death or incapacity.

**How to Exercise Your Rights:**
Send an email to privacy@creditcardhunt.in with the subject line "Data Rights Request" and specify which right you wish to exercise. We will respond within 30 days.

**Grievance Officer:**
Name: Data Protection Officer, CreditCardHunt.in
Email: grievance@creditcardhunt.in
Response Time: Within 30 days of receiving your complaint`
    },
    {
      id: 'children',
      title: '7. Children\'s Privacy',
      content: `CreditCardHunt.in is not intended for individuals under the age of 18. We do not knowingly collect personal data from children under 18 years of age.

If you are a parent or guardian and believe your child has provided us with personal information, please contact us at privacy@creditcardhunt.in. We will take steps to delete such information from our systems within 72 hours of verification.

In accordance with the DPDP Act, 2023, we do not process personal data of children without verifiable consent from a parent or legal guardian.`
    },
    {
      id: 'third-party-links',
      title: '8. Third-Party Links & Websites',
      content: `Our platform contains links to third-party websites, including:
• Bank and credit card issuer websites (when you click "Apply Now")
• Payment network websites (Visa, Mastercard, RuPay, etc.)
• Financial news and educational resources

**Important:** When you click on these links, you leave CreditCardHunt.in and are subject to the privacy policies and terms of those third-party websites. We have no control over and assume no responsibility for the content, privacy policies, or practices of any third-party sites.

We strongly recommend reading the privacy policy of every website you visit, especially banking and financial service websites where you may share sensitive financial information.`
    },
    {
      id: 'data-retention',
      title: '9. Data Retention',
      content: `We retain your data only for as long as necessary to fulfill the purposes described in this policy:

• **Contact Form Submissions:** Retained for 2 years from the date of submission, then permanently deleted.
• **Newsletter Subscriptions:** Retained until you unsubscribe. Unsubscription data retained for 6 months for compliance.
• **Analytics Data:** Aggregated analytics data retained for 26 months (Google Analytics default). Individual user data anonymized after 14 months.
• **Cookies:** Session cookies deleted when you close your browser. Persistent cookies retained for a maximum of 13 months.
• **Affiliate Tracking Data:** Click and conversion data retained for 12 months for commission reconciliation purposes.
• **Legal/Compliance Data:** Retained as required by applicable Indian law (typically 8 years for financial records).

After the retention period, data is permanently deleted or anonymized so it can no longer be associated with you.`
    },
    {
      id: 'international-users',
      title: '10. International Users',
      content: `CreditCardHunt.in is operated from India and is primarily intended for Indian residents. Our credit card information, reviews, and recommendations are specific to cards issued by Indian banks and financial institutions.

If you access our website from outside India:
• Your data may be transferred to and processed in India
• Indian data protection laws (including the DPDP Act, 2023) will apply to the processing of your data
• By using our website, you consent to the transfer of your data to India

We do not specifically target users in the European Union, United Kingdom, or other jurisdictions with specific data protection regulations. If you are from these regions, please be aware that Indian data protection standards may differ from those in your jurisdiction.`
    },
    {
      id: 'changes',
      title: '11. Changes to This Privacy Policy',
      content: `We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal requirements, or for other operational reasons.

**How we notify you of changes:**
• **Material Changes:** We will post a prominent notice on our website and, if you have subscribed to our newsletter, send an email notification at least 30 days before the changes take effect.
• **Minor Changes:** Updated policy will be posted on this page with a revised "Last Updated" date.

We encourage you to review this Privacy Policy periodically to stay informed about how we are protecting your data. Your continued use of CreditCardHunt.in after changes are posted constitutes your acceptance of the modified policy.`
    },
    {
      id: 'contact-privacy',
      title: '12. Contact Us About Privacy',
      content: `If you have any questions, concerns, or complaints about this Privacy Policy or our data practices, you can reach us at:

**Data Protection Officer:**
CreditCardHunt Technologies Pvt. Ltd.
Email: privacy@creditcardhunt.in

**Grievance Officer (as per IT Act, 2000):**
Email: grievance@creditcardhunt.in
Response Time: Within 30 days

**Registered Address:**
CreditCardHunt Technologies Pvt. Ltd.
Level 5, One BKC Centre Point
Bandra Kurla Complex
Mumbai, Maharashtra 400051, India

If you are not satisfied with our response, you may file a complaint with the Data Protection Board of India as established under the Digital Personal Data Protection Act, 2023.`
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
            <span className="text-gray-800 font-medium" itemProp="name">Privacy Policy</span>
            <meta itemProp="position" content="2" />
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900">Privacy Policy</h1>
            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Last Updated: {lastUpdated}</span>
            </div>
          </div>
        </div>

        <div className="bg-primary-50 border border-primary-100 rounded-xl p-5 text-sm text-gray-700 leading-relaxed">
          <p>
            At <strong>CreditCardHunt.in</strong> ("we," "our," or "us"), operated by CreditCardHunt Technologies Pvt. Ltd., we take your privacy 
            seriously. This Privacy Policy explains how we collect, use, store, share, and protect your personal information when you 
            use our website <strong>creditcardhunt.in</strong> and related services. This policy is designed to comply with the 
            <strong> Information Technology Act, 2000</strong>, the <strong>Information Technology (Reasonable Security Practices and 
            Procedures and Sensitive Personal Data or Information) Rules, 2011</strong>, and the <strong>Digital Personal Data Protection 
            Act, 2023 (DPDP Act)</strong>.
          </p>
        </div>
      </header>

      {/* Table of Contents */}
      <nav className="bg-white rounded-2xl border border-gray-100 p-6 mb-8" aria-label="Table of contents">
        <h2 className="font-bold text-gray-900 mb-3 text-sm">📑 Table of Contents</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-sm text-primary-600 hover:text-primary-700 hover:underline">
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
                if (line.startsWith('**') && line.endsWith('**')) {
                  return <p key={i} className="font-bold text-gray-800 mt-3 mb-1">{line.replace(/\*\*/g, '')}</p>;
                }
                if (line.startsWith('• **')) {
                  const parts = line.replace('• **', '').split(':**');
                  return <p key={i} className="ml-4 mb-1">• <strong>{parts[0]}:</strong>{parts[1] || ''}</p>;
                }
                if (line.startsWith('• ')) {
                  return <p key={i} className="ml-4 mb-1">{line}</p>;
                }
                if (line.trim() === '') return <br key={i} />;
                return <p key={i} className="mb-2">{line.replace(/\*\*/g, '').replace(/\*/g, '')}</p>;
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
          "name": "Privacy Policy - CreditCardHunt.in",
          "description": "CreditCardHunt.in Privacy Policy - Learn how we collect, use, and protect your personal information in compliance with Indian data protection laws.",
          "url": "https://creditcardhunt.in/privacy-policy",
          "dateModified": `${currentYear}-01-15`,
          "inLanguage": "en-IN"
        })
      }} />
    </div>
  );
}
