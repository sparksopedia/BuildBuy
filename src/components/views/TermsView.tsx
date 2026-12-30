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

export default function TermsView({ onNavigate }: { onNavigate: (view: string) => void }) {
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
          <span style={{ fontSize: 13, color: "var(--text-dim)", fontWeight: 500 }}>Terms of Service</span>
        </div>

        <Card>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: "var(--text-primary)", margin: "0 0 6px", fontFamily: "var(--font-heading)" }}>
            Terms of Service
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 24px" }}>
            Effective Date: January 1, 2027 &middot; Last Updated: January 1, 2027
          </p>

          <div style={prose}>
            <p>
              These Terms of Service (&quot;Terms&quot;) govern your use of Build or Buy at buildorbuy.app (the &quot;Service&quot;),
              operated by Sparksopedia (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;). By accessing or using the Service, you agree
              to be bound by these Terms. If you do not agree, do not use the Service.
            </p>

            <h2 style={h2}>1. Acceptance of Terms</h2>
            <p>By creating an account or using the Service, you confirm that you are at least 13 years of age and agree to comply with these Terms. If you are using the Service on behalf of an organization, you represent that you have authority to bind that organization to these Terms.</p>

            <h2 style={h2}>2. Account Responsibility</h2>
            <p>You are responsible for maintaining the confidentiality of your account credentials, including your password. Your password must meet our minimum security requirements (at least 12 characters, including uppercase and lowercase letters, a number, and a special character). You are responsible for all activity that occurs under your account. Notify us immediately at <a href="mailto:info@buildorbuy.app" style={{ color: "var(--brand-accent)" }}>info@buildorbuy.app</a> if you believe your account has been compromised.</p>

            <h2 style={h2}>3. Permitted Use</h2>
            <p>The Service is provided for creating, sharing, managing, and collecting feedback on decision-making rubrics and prioritization frameworks. You agree to use the Service only for lawful purposes and in accordance with these Terms. You may not:</p>
            <ul style={{ paddingLeft: 20, margin: "8px 0" }}>
              <li>Use the Service for any illegal or unauthorized purpose</li>
              <li>Attempt to gain unauthorized access to the Service or its systems</li>
              <li>Interfere with or disrupt the integrity or performance of the Service</li>
              <li>Upload malicious content, spam, or abusive material</li>
              <li>Scrape, crawl, or use automated tools to extract data from the Service without permission</li>
            </ul>

            <h2 style={h2}>4. Content Ownership</h2>
            <p>You retain ownership of all rubrics, frameworks, evaluation responses, and other content you create or submit through the Service (&quot;Your Content&quot;). By using the Service, you grant us a limited, non-exclusive license to store, display, and process Your Content solely for the purpose of providing and improving the Service. We will not use Your Content for unrelated purposes or share it with third parties except as described in our <button onClick={() => onNavigate("privacy")} style={{ color: "var(--brand-accent)", background: "none", border: "none", padding: 0, fontSize: 14, cursor: "pointer", textDecoration: "underline", fontFamily: "var(--font-body)" }}>Privacy Policy</button>.</p>

            <h2 style={h2}>5. Shared Content</h2>
            <p>When you share a rubric or framework via its share code, anyone with that code can view the rubric or framework and submit responses. You are responsible for controlling distribution of share codes. Responses submitted by others to your rubrics and frameworks are associated with your content and are viewable by you through the Service.</p>

            <h2 style={h2}>6. Disclaimer of Warranties</h2>
            <p>THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE, OR THAT ANY DEFECTS WILL BE CORRECTED.</p>

            <h2 style={h2}>7. Limitation of Liability</h2>
            <p>TO THE MAXIMUM EXTENT PERMITTED BY LAW, SPARKSOPEDIA AND ITS OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, DATA, USE, OR GOODWILL, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF THE SERVICE, WHETHER BASED ON WARRANTY, CONTRACT, TORT (INCLUDING NEGLIGENCE), OR ANY OTHER LEGAL THEORY, EVEN IF WE HAVE BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. OUR TOTAL LIABILITY FOR ALL CLAIMS ARISING FROM OR RELATED TO THE SERVICE SHALL NOT EXCEED THE AMOUNT YOU PAID TO US, IF ANY, IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM.</p>

            <h2 style={h2}>8. Termination</h2>
            <p>We may suspend or terminate your account at our discretion if we believe you have violated these Terms, engaged in abusive behavior, or otherwise acted in a manner harmful to other users or the Service. Upon termination, your right to use the Service ceases immediately. Provisions that by their nature should survive termination (including ownership, disclaimers, and limitation of liability) will survive.</p>

            <h2 style={h2}>9. Governing Law</h2>
            <p>These Terms shall be governed by and construed in accordance with the laws of the United States, without regard to its conflict of law provisions. Any disputes arising from these Terms or the Service shall be resolved in the state or federal courts located in the United States.</p>

            <h2 style={h2}>10. Changes to These Terms</h2>
            <p>We may update these Terms from time to time. When we do, we will revise the &quot;Last Updated&quot; date at the top of this page. Your continued use of the Service after any changes constitutes acceptance of the updated Terms. We encourage you to review these Terms periodically.</p>

            <h2 style={h2}>11. Contact Us</h2>
            <p>
              If you have questions about these Terms, contact us at:{" "}
              <a href="mailto:info@buildorbuy.app" style={{ color: "var(--brand-accent)" }}>info@buildorbuy.app</a>
            </p>

            <div style={{ borderTop: "1px solid var(--border-light)", marginTop: 28, paddingTop: 16 }}>
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                See also our{" "}
                <button
                  onClick={() => onNavigate("privacy")}
                  style={{ color: "var(--brand-accent)", background: "none", border: "none", padding: 0, fontSize: 13, cursor: "pointer", textDecoration: "underline", fontFamily: "var(--font-body)" }}
                >
                  Privacy Policy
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
