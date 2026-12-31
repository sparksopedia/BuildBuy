"use client";

import { Card } from "@/components/Primitives";
import Footer from "@/components/Footer";

const prose: React.CSSProperties = {
  fontSize: 14,
  lineHeight: 1.75,
  color: "var(--text-body)",
};

const h2: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 600,
  color: "var(--text-primary)",
  margin: "28px 0 10px",
  fontFamily: "var(--font-heading)",
};

const h3: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 600,
  color: "var(--text-secondary)",
  margin: "20px 0 8px",
};

export default function PrivacyView({ onNavigate }: { onNavigate: (view: string) => void }) {
  return (
    <div style={{ minHeight: "100vh", fontFamily: "var(--font-body)" }}>
      <div style={{ maxWidth: 740, margin: "0 auto", padding: "32px 16px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
          <span
            onClick={() => onNavigate("home")}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              background: "var(--brand-navy)",
              color: "var(--bg-card)",
              padding: "3px 8px",
              borderRadius: 4,
              letterSpacing: 1,
              cursor: "pointer",
            }}
          >
            B/B
          </span>
          <span style={{ fontSize: 13, color: "var(--text-dim)", fontWeight: 500 }}>Privacy Policy</span>
        </div>

        <Card>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: "var(--text-primary)", margin: "0 0 6px", fontFamily: "var(--font-heading)" }}>
            Privacy Policy
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 24px" }}>
            Effective Date: January 1, 2027 &middot; Last Updated: January 1, 2027
          </p>

          <div style={prose}>
            <p>
              Build or Buy (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) is operated by Sparksopedia. This Privacy Policy explains how we collect,
              use, store, and protect your information when you use our website at buildorbuy.app (the &quot;Service&quot;).
            </p>

            <h2 style={h2}>1. Information We Collect</h2>

            <h3 style={h3}>Account Information</h3>
            <p>When you create an account, we collect your name and email address. Your password is never stored in plain text; we store only a cryptographic hash using PBKDF2 with 100,000 iterations of SHA-512.</p>

            <h3 style={h3}>Rubric and Framework Data</h3>
            <p>We store the rubrics and prioritization frameworks you create, including titles, descriptions, dimensions, items, and organizational affiliations. This data is necessary to provide the Service.</p>

            <h3 style={h3}>Evaluation Responses</h3>
            <p>When users submit evaluations or scores for rubrics and frameworks, we collect the respondent name they provide, their scores, and any comments. This data is associated with the relevant rubric or framework.</p>

            <h3 style={h3}>Account Activity</h3>
            <p>For signed-in accounts, we record the approximate location (city, region and country) derived from your IP address by our hosting provider, your device and browser type, when you last visited and how often, and use of features such as exports and copying share links. We do not store your IP address for this. We use this information, together with the content you create and the organization names you enter, to operate and improve the Service. It is visible to the Service&apos;s administrator.</p>

            <h3 style={h3}>Usage Analytics</h3>
            <p>With your consent, we use Google Analytics to collect anonymized usage data such as page views, session duration, and general geographic region. This data is aggregated and cannot identify you personally. Analytics cookies are only set after you provide consent.</p>

            <h2 style={h2}>2. How We Use Your Information</h2>
            <ul style={{ paddingLeft: 20, margin: "8px 0" }}>
              <li>Provide, maintain, and improve the Service</li>
              <li>Authenticate your identity and manage your account</li>
              <li>Send transactional emails (password resets, welcome messages)</li>
              <li>Generate aggregate, anonymized analytics to improve user experience</li>
              <li>Enforce our Terms of Service and prevent abuse</li>
            </ul>
            <p>We do not sell your personal information to third parties.</p>

            <h2 style={h2}>3. Data Storage and Security</h2>
            <p>Your data is stored in a Neon Postgres cloud database. We use industry-standard security measures including:</p>
            <ul style={{ paddingLeft: 20, margin: "8px 0" }}>
              <li>PBKDF2 password hashing (100,000 iterations, SHA-512) with timing-safe comparison</li>
              <li>HMAC-SHA256 signed session tokens with a 7-day time-to-live</li>
              <li>Password reset tokens that expire after 1 hour and are single-use, stored as HMAC hashes</li>
              <li>HTTPS encryption for all data in transit</li>
            </ul>

            <h2 style={h2}>4. Cookies</h2>

            <h3 style={h3}>Essential Cookies</h3>
            <p>We use a session cookie (<code style={{ background: "var(--bg-card-alt)", padding: "1px 5px", borderRadius: 4, fontSize: 13 }}>user_session</code>) to keep you signed in. This cookie is essential for the Service to function and does not require consent. It contains a signed token and expires after 7 days.</p>

            <h3 style={h3}>Analytics Cookies</h3>
            <p>Google Analytics cookies are only set after you explicitly consent via our cookie banner. You may change or withdraw consent at any time using the &quot;Cookie preferences&quot; link at the bottom of the page. When declined, no analytics cookies are set and no usage data is collected by Google Analytics.</p>

            <h2 style={h2}>5. Third-Party Services</h2>
            <p>We use the following third-party services to operate the platform:</p>
            <ul style={{ paddingLeft: 20, margin: "8px 0" }}>
              <li><strong>Vercel</strong> &mdash; hosting and content delivery</li>
              <li><strong>Neon</strong> &mdash; serverless PostgreSQL database</li>
              <li><strong>Resend</strong> &mdash; transactional email delivery (password resets, welcome emails)</li>
              <li><strong>Google Analytics</strong> &mdash; anonymized usage analytics (consent required)</li>
            </ul>
            <p>Each service has its own privacy policy governing how it processes data. We share only the minimum information necessary for each service to function.</p>

            <h2 style={h2}>6. Your Rights</h2>
            <p>You have the right to:</p>
            <ul style={{ paddingLeft: 20, margin: "8px 0" }}>
              <li><strong>Access</strong> your personal data &mdash; view your account information and rubrics from your dashboard</li>
              <li><strong>Correct</strong> your personal data &mdash; update your name and password from account settings</li>
              <li><strong>Delete</strong> your account and associated data &mdash; contact us at the address below</li>
              <li><strong>Export</strong> your data &mdash; contact us to request a data export</li>
              <li><strong>Withdraw consent</strong> for analytics cookies at any time</li>
            </ul>

            <h2 style={h2}>7. Data Retention</h2>
            <p>We retain your account data for as long as your account is active. Rubric and framework data is retained for the lifetime of the rubric or framework. If you delete your account, your personal information is removed; rubrics and frameworks you created may be retained in an anonymized form. Password reset tokens are automatically invalidated after 1 hour or upon use.</p>

            <h2 style={h2}>8. Children&apos;s Privacy</h2>
            <p>The Service is not directed at children under 13 years of age. We do not knowingly collect personal information from children under 13. If we learn that we have collected such information, we will delete it promptly.</p>

            <h2 style={h2}>9. Changes to This Policy</h2>
            <p>We may update this Privacy Policy from time to time. When we do, we will revise the &quot;Last Updated&quot; date at the top of this page. We encourage you to review this policy periodically.</p>

            <h2 style={h2}>10. Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy or wish to exercise your rights, contact us at:{" "}
              <a href="mailto:info@buildorbuy.app" style={{ color: "var(--brand-accent)" }}>info@buildorbuy.app</a>
            </p>

            <div style={{ borderTop: "1px solid var(--border-light)", marginTop: 28, paddingTop: 16 }}>
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                See also our{" "}
                <button
                  onClick={() => onNavigate("terms")}
                  style={{ color: "var(--brand-accent)", background: "none", border: "none", padding: 0, fontSize: 13, cursor: "pointer", textDecoration: "underline", fontFamily: "var(--font-body)" }}
                >
                  Terms of Service
                </button>
              </p>
            </div>
          </div>
        </Card>

        <Footer onContact={() => onNavigate("contact")} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
