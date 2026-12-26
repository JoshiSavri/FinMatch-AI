
import {
  Wallet,
  ArrowRight,
  FileCheck,
  AlertTriangle,
  Bot,
  BarChart3,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
  Activity,
  Layers3,
  Zap,
} from "lucide-react";

import "./Landing.css";

const features = [
  {
    icon: FileCheck,
    title: "Smart Reconciliation",
    description:
      "Automatically compare bank statements, Razorpay transactions and ledger records.",
    color: "purple",
  },
  {
    icon: AlertTriangle,
    title: "Exception Detection",
    description:
      "Identify missing transactions, amount mismatches and discrepancies instantly.",
    color: "pink",
  },
  {
    icon: Bot,
    title: "AI Financial Assistant",
    description:
      "Ask questions about your financial data and get intelligent, contextual answers.",
    color: "blue",
  },
  {
    icon: BarChart3,
    title: "Insightful Reports",
    description:
      "Understand reconciliation performance through clear financial summaries.",
    color: "cyan",
  },
];

const steps = [
  {
    number: "01",
    title: "Upload your data",
    description:
      "Upload bank statements, Razorpay reports and accounting ledger files.",
  },
  {
    number: "02",
    title: "Reconcile automatically",
    description:
      "FinMatch AI compares transaction records and identifies differences.",
  },
  {
    number: "03",
    title: "Discover insights",
    description:
      "Review exceptions, explore reports and ask your AI assistant questions.",
  },
];

export default function Landing({ onLogin, onSignup }) {
  return (
    <div className="fm-landing">
      {/* Navigation */}
      <nav className="fm-nav">
        <a className="fm-brand" href="#home">
          <span className="fm-logo">
            <Wallet size={23} />
          </span>
          <span>
            FinMatch<span className="fm-brand-ai"> AI</span>
          </span>
        </a>

        <div className="fm-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About</a>
        </div>

        <div className="fm-actions">
          <button className="fm-login" onClick={onLogin}>
            Log in
          </button>
          <button className="fm-primary fm-nav-cta" onClick={onSignup}>
            Get started <ArrowRight size={16} />
          </button>
        </div>
      </nav>

      <main>
        {/* Hero */}
        <section className="fm-hero" id="home">
          <div className="fm-hero-glow fm-glow-one" />
          <div className="fm-hero-glow fm-glow-two" />

          <div className="fm-hero-content">
            <div className="fm-eyebrow">
              <Sparkles size={15} />
              <span>SMARTER FINANCIAL OPERATIONS</span>
            </div>

            <h1>
              Your finances,
              <br />
              <span>perfectly in sync.</span>
            </h1>

            <p className="fm-hero-description">
              Reconcile smarter, detect discrepancies faster and
              understand your financial data better with AI-powered
              financial reconciliation.
            </p>

            <div className="fm-hero-buttons">
              <button className="fm-primary fm-hero-cta" onClick={onSignup}>
                Get started for free
                <ArrowRight size={18} />
              </button>

              <button className="fm-secondary" onClick={onLogin}>
                Explore your workspace
                <ArrowUpRight size={17} />
              </button>
            </div>

            <div className="fm-trust-line">
              <ShieldCheck size={17} />
              <span>Secure access</span>
              <span className="fm-trust-dot">•</span>
              <span>AI-powered insights</span>
              <span className="fm-trust-dot">•</span>
              <span>One unified workspace</span>
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="fm-dashboard-wrap">
            <div className="fm-dashboard-glow" />

            <div className="fm-dashboard">
              <div className="fm-dashboard-top">
                <div className="fm-dashboard-brand">
                  <span className="fm-mini-logo">
                    <Wallet size={15} />
                  </span>
                  <span>FinMatch AI</span>
                </div>

                <div className="fm-dashboard-user">
                  <span className="fm-online-dot" />
                  Workspace preview
                </div>
              </div>

              <div className="fm-dashboard-body">
                <div className="fm-dashboard-heading">
                  <div>
                    <span className="fm-preview-label">OVERVIEW</span>
                    <h3>Financial Dashboard</h3>
                    <p>Your reconciliation at a glance</p>
                  </div>
                  <span className="fm-preview-date">Sample preview</span>
                </div>

                <div className="fm-stat-grid">
                  <div className="fm-stat-card">
                    <span>Total transactions</span>
                    <strong>1,250</strong>
                    <small><Activity size={12} /> Reconciliation overview</small>
                  </div>

                  <div className="fm-stat-card">
                    <span>Matched records</span>
                    <strong className="fm-green-text">1,180</strong>
                    <small><CheckCircle2 size={12} /> Successfully matched</small>
                  </div>

                  <div className="fm-stat-card">
                    <span>Exceptions</span>
                    <strong className="fm-orange-text">70</strong>
                    <small><AlertTriangle size={12} /> Need attention</small>
                  </div>
                </div>

                <div className="fm-preview-bottom">
                  <div className="fm-preview-chart">
                    <div className="fm-chart-heading">
                      <div>
                        <span>Reconciliation activity</span>
                        <strong>Transaction overview</strong>
                      </div>
                      <BarChart3 size={19} />
                    </div>

                    <div className="fm-bars">
                      {[38, 55, 44, 72, 58, 88, 66, 96, 73, 84, 60, 92].map(
                        (height, index) => (
                          <div className="fm-bar-track" key={index}>
                            <div
                              className="fm-bar"
                              style={{ height: `${height}%` }}
                            />
                          </div>
                        )
                      )}
                    </div>
                    <div className="fm-chart-labels">
                      <span>Jan</span>
                      <span>Feb</span>
                      <span>Mar</span>
                      <span>Apr</span>
                      <span>May</span>
                      <span>Jun</span>
                    </div>
                  </div>

                  <div className="fm-ai-card">
                    <span className="fm-ai-icon">
                      <Sparkles size={19} />
                    </span>
                    <span className="fm-ai-label">AI INSIGHTS</span>
                    <strong>Financial intelligence, simplified.</strong>
                    <p>Explore transaction mismatches with your AI assistant.</p>
                    <span className="fm-ai-arrow">
                      <ArrowRight size={15} />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="fm-floating-card fm-float-left">
              <span className="fm-floating-icon">
                <CheckCircle2 size={19} />
              </span>
              <span>
                <strong>Transactions matched</strong>
                <small>Automated reconciliation</small>
              </span>
            </div>

            <div className="fm-floating-card fm-float-right">
              <span className="fm-floating-icon fm-floating-ai">
                <Bot size={19} />
              </span>
              <span>
                <strong>AI Assistant</strong>
                <small>Insights at your fingertips</small>
              </span>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="fm-section fm-features-section" id="features">
          <div className="fm-section-heading">
            <span className="fm-section-tag">POWERFUL CAPABILITIES</span>
            <h2>
              Everything you need.
              <br />
              <span>All in one place.</span>
            </h2>
            <p>
              Simplify financial reconciliation with intelligent
              automation and AI-powered assistance.
            </p>
          </div>

          <div className="fm-grid">
            {features.map(({ icon: Icon, title, description, color }) => (
              <article className="fm-feature" key={title}>
                <span className={`fm-feature-icon ${color}`}>
                  <Icon size={24} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="fm-feature-arrow">
                  <ArrowUpRight size={19} />
                </span>
              </article>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="fm-how-section" id="how-it-works">
          <div className="fm-section-heading">
            <span className="fm-section-tag">SIMPLE WORKFLOW</span>
            <h2>
              From spreadsheets
              <br />
              <span>to smarter decisions.</span>
            </h2>
            <p>
              Three simple steps to bring your financial records
              together.
            </p>
          </div>

          <div className="fm-steps">
            {steps.map((step) => (
              <article className="fm-step" key={step.number}>
                <span className="fm-step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* About / AI section */}
        <section className="fm-ai-section" id="about">
          <div className="fm-ai-decoration">
            <div className="fm-ai-orbit orbit-one" />
            <div className="fm-ai-orbit orbit-two" />
            <div className="fm-ai-center">
              <Bot size={52} />
              <Sparkles className="fm-ai-spark" size={20} />
            </div>
          </div>

          <div className="fm-ai-copy">
            <span className="fm-section-tag">INTELLIGENCE THAT WORKS FOR YOU</span>
            <h2>
              More than matching.
              <br />
              <span>It's understanding.</span>
            </h2>
            <p>
              FinMatch AI helps you go beyond traditional reconciliation.
              Investigate discrepancies, explore financial records and
              ask questions in natural language.
            </p>

            <div className="fm-ai-points">
              <div><CheckCircle2 size={18} /> Context-aware financial answers</div>
              <div><CheckCircle2 size={18} /> Faster exception investigation</div>
              <div><CheckCircle2 size={18} /> Intelligent data retrieval</div>
            </div>

            <button className="fm-primary" onClick={onSignup}>
              Experience FinMatch AI <ArrowRight size={17} />
            </button>
          </div>
        </section>

        {/* Final CTA */}
        <section className="fm-final-cta">
          <div className="fm-cta-glow" />
          <span className="fm-section-tag">YOUR FINANCIAL WORKSPACE AWAITS</span>
          <h2>Make every transaction count.</h2>
          <p>
            Bring clarity, speed and intelligence to your reconciliation process.
          </p>
          <button className="fm-primary fm-cta-button" onClick={onSignup}>
            Get started now <ArrowRight size={18} />
          </button>
        </section>
      </main>

      {/* Footer */}
      <footer className="fm-footer">
        <a className="fm-brand" href="#home">
          <span className="fm-logo"><Wallet size={21} /></span>
          <span>FinMatch<span className="fm-brand-ai"> AI</span></span>
        </a>

        <p>Intelligent financial reconciliation, simplified.</p>

        <span className="fm-copyright">
          © {new Date().getFullYear()} FinMatch AI. All rights reserved.
        </span>
      </footer>
    </div>
  );
}
