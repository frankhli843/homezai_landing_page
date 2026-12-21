import { openCookiePreferences } from '../../privacy/consentStore.js'

export default function PrivacyPage() {
  return (
    <main id="main-content" tabIndex="-1">
      <div className="pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy – Homezai.com</h1>
          <p className="text-gray-600 mb-8">Last Updated: December 20, 2026</p>
          <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border p-4 shadow-xl border-blue-100 bg-white/85 shadow-blue-950/5 mb-10 max-w-xs">
            <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-blue-200/40 blur-2xl" aria-hidden="true" />
            <svg viewBox="0 0 390 250" className="relative h-auto w-full" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A community of real estate professionals">
              <path d="M244 45c55-3 99 33 97 82-2 45-44 83-97 84-54 1-91-32-88-77 3-47 38-87 88-89Z" fill="#E7F1FF" />
              <path d="M169 90c0 24-17 43-39 43S90 114 90 90s17-43 40-43 39 19 39 43Zm65-15c0 28-18 50-42 50s-43-22-43-50 19-50 43-50 42 22 42 50Zm73 17c0 23-16 41-37 41s-37-18-37-41 16-42 37-42 37 19 37 42Z" fill="white" stroke="#0F172A" strokeWidth="4" />
              <path d="M90 89c-6-23 10-45 36-47 23-2 41 13 44 35-19 1-36-7-45-22-7 18-18 29-35 34Zm59-23c1-27 18-45 43-45 26 0 42 19 42 47-18-3-31-12-39-28-12 14-27 23-46 26Zm84 17c3-22 18-37 38-37 24 0 39 18 37 42-18-1-31-9-39-23-9 11-21 17-36 18Z" fill="#111827" />
              <path d="M55 220c5-49 30-78 75-78 31 0 53 15 65 43 12-28 37-43 75-43 42 0 66 29 70 78M195 185c-5-39-5-55-3-60" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
              <path d="m292 34 2-19m15 25 12-15m0 33 18-6" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>
          <div className="prose prose-gray max-w-none">
            <p className="text-lg text-gray-700 leading-relaxed mb-12">
              {"This Privacy Policy explains how Homezai, Inc. (\"Homezai,\" \"we,\" \"our,\" or \"us\") collects, uses, stores, and protects information when you use Homezai.com or our related services (the \"Services\")."}
            </p>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Information We Collect</h2>
              <h3 className="text-xl font-semibold text-gray-900 mb-3 mt-6">1.1 Information You Provide</h3>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Name, email, phone number, and contact details</li>
                <li>Property preferences or location interests</li>
                <li>Messages you send via the platform</li>
                <li>Account credentials (hashed and encrypted)</li>
              </ul>
              <h3 className="text-xl font-semibold text-gray-900 mb-3 mt-6">1.2 Automatically Collected Information</h3>
              <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-4">
                <li>IP address and device identifiers</li>
                <li>Browser type and operating system</li>
                <li>Usage data and interaction logs</li>
                <li>Cookies and similar tracking technologies</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">{"See \"Cookies\" section below."}</p>
              <h3 className="text-xl font-semibold text-gray-900 mb-3 mt-6">1.3 Information From Third Parties</h3>
              <p className="text-gray-700 leading-relaxed mb-4">We may receive data from:</p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>real estate listing services,</li>
                <li>licensed real estate agents and brokerages,</li>
                <li>analytics services,</li>
                <li>communication platforms (SMS, email).</li>
              </ul>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. How We Use Your Information</h2>
              <p className="text-gray-700 leading-relaxed mb-4">We process data to:</p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>match consumers with appropriate listing agents,</li>
                <li>send and receive messages,</li>
                <li>schedule showings,</li>
                <li>personalize AI recommendations,</li>
                <li>provide, maintain, and improve the Services,</li>
                <li>comply with legal obligations.</li>
              </ul>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Legal Bases for Processing (GDPR-style transparency)</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Although we operate in the U.S., we align with global privacy best practices. We may process data under:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>consent,</li>
                <li>contract performance,</li>
                <li>legitimate interests (platform optimization, fraud prevention),</li>
                <li>legal compliance.</li>
              </ul>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Sharing Your Information</h2>
              <p className="text-gray-700 leading-relaxed mb-4">We may share limited information with:</p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-4">
                <li>Agents and brokerages you choose to communicate with</li>
                <li>Service providers (hosting, messaging, analytics, scheduling tools)</li>
                <li>Legal authorities if required by law</li>
                <li>Subcontractors bound by confidentiality and security obligations</li>
              </ul>
              <p className="text-gray-700 leading-relaxed font-semibold">We never sell personal information.</p>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Data Retention</h2>
              <p className="text-gray-700 leading-relaxed mb-4">We retain information only as long as needed for:</p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-4">
                <li>providing the Services,</li>
                <li>complying with legal obligations,</li>
                <li>resolving disputes.</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">{"You may request deletion at any time (see \"Your Rights\")."}</p>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Your Rights</h2>
              <p className="text-gray-700 leading-relaxed mb-4">Depending on your state, you may have rights to:</p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-4">
                <li>access your data,</li>
                <li>correct inaccurate information,</li>
                <li>delete your data,</li>
                <li>opt out of data sharing for advertising,</li>
                <li>request a copy (data portability).</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                {"Requests: "}
                <a href="mailto:privacy@homezai.com" className="text-blue-600 hover:text-blue-700 underline">privacy@homezai.com</a>
              </p>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{"7. Cookies & Tracking Technologies"}</h2>
              <p className="text-gray-700 leading-relaxed mb-4">Homezai uses cookies to:</p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-4">
                <li>improve website functionality,</li>
                <li>remember preferences,</li>
                <li>analyze usage patterns,</li>
                <li>support personalized experiences.</li>
              </ul>
              <p className="text-gray-700 leading-relaxed mb-4">Essential cookies support security, sign-in and your privacy choices. Optional analytics and advertising cookies stay off until you accept the relevant category. Your choice is remembered for up to 180 days across homezai.com and app.homezai.com. Declining optional cookies does not prevent access to the Services.</p>
              <p className="text-gray-700 leading-relaxed mb-4">With analytics consent, Google Analytics 4 measures visits, page views, device and browser information, and interactions on our marketing website. Google may process online identifiers and device data. See <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Google’s Privacy Policy</a> and its <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Analytics Opt-out Browser Add-on</a>.</p>
              <p className="text-gray-700 leading-relaxed mb-4">With advertising consent, Meta Pixel measures activity on our marketing website and registration and subscription conversion screens in the app. Events can include page and feature views, sign-up or demo interest, successful contact requests, account creation, and initial paid subscription value and currency. Meta may receive cookie identifiers, IP address, browser information and event data, and associate activity with your Meta account to measure campaigns and retarget visitors with ads on Facebook and Instagram. We do not send names, email addresses, passwords or form answers as Pixel event parameters. Public agent booking pages and other authenticated app activity are excluded. See <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Meta’s Privacy Policy</a>.</p>
              <p className="text-gray-700 leading-relaxed mb-4">Use <button type="button" onClick={openCookiePreferences} className="privacy-footer-button text-blue-600">Cookie preferences</button> here or in the footer to accept, decline or change either category independently. Withdrawing consent stops future optional tracking. It cannot remove data already transmitted. You can also clear cookies in your browser or manage advertising preferences in your Google and Meta accounts. Browser restrictions and declined consent limit conversion measurement, and registration-abandonment signals are best-effort.</p>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Data Security</h2>
              <p className="text-gray-700 leading-relaxed mb-4">We use industry-standard protections:</p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2 mb-4">
                <li>encryption in transit and at rest,</li>
                <li>multi-factor authentication for critical systems,</li>
                <li>monitoring and logging,</li>
                <li>periodic security tests.</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">No system is 100% secure, but we take reasonable measures to protect your data.</p>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{"9. Children's Privacy"}</h2>
              <p className="text-gray-700 leading-relaxed">The Services are not intended for children under 16. We do not knowingly collect data from minors.</p>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. International Visitors</h2>
              <p className="text-gray-700 leading-relaxed">
                Homezai is based in the United States (Florida). If you access our Services from outside the U.S., your information may be transferred to and processed in the U.S.
              </p>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Changes to This Privacy Policy</h2>
              <p className="text-gray-700 leading-relaxed">
                {"We may update this Policy periodically. We will post changes on this page with a new \"Last Updated\" date."}
              </p>
            </section>
            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Contact Us</h2>
              <p className="text-gray-700 leading-relaxed mb-2">
                <a href="mailto:contact@homezai.com" className="text-blue-600 hover:text-blue-700 underline">contact@homezai.com</a>
              </p>
              <p className="text-gray-700 leading-relaxed mt-4">
                Homezai.com (HomeEZY, LLC.)
                <br />
                255 Alhambra Circle, Suite 700
                <br />
                Coral Gables, Florida 33135 USA
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
