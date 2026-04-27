import React from "react";
import { Link } from "react-router-dom";
import brandLogo from "../assets/brand-logo.png";
import image4 from "../assets/image4.png";
import image5 from "../assets/image5.png";
import uploadImg from "../assets/upload.png";
import refineImg from "../assets/refine.png";

const partnerBadges = ["Oxford", "Stanford", "MIT", "ETH Zurich", "Sorbonne"];
const metrics = [
  { value: "120+", label: "local modules" },
  { value: "94%", label: "mapping Generated" },
  { value: "1M+", label: "model lines read" },
];

export default function Landing() {
  return (
    <div className="landing-site">
      <header className="landing-nav">
        <div className="landing-branding">
          <img className="landing-logo" src={brandLogo} alt="MatrixHub logo" />
          <span>MatrixHub</span>
        </div>
        <nav className="landing-nav-links" aria-label="primary navigation">
          <a href="#features">Features</a>
          <a href="#methodology">Methodology</a>
          <Link to="/about">Team</Link>
        </nav>
        <div className="landing-nav-actions">
          <Link className="landing-link-btn" to="/login">
            Login
          </Link>
          <Link className="landing-primary-btn" to="/signup">
            Sign Up
          </Link>
        </div>
      </header>

      <main>
        <section className="landing-hero-wrap" id="home">
          <div className="landing-vision-pill">Our Vision</div>
          <div className="landing-hero-grid">
            <div>
              <h1>
                The Future of
                <br />
                <span>Academic Alignment</span>
              </h1>
              <p>
                MatrixHub gives universities and accreditation teams an AI-assisted engine to map
                outcomes, justify every decision, and accelerate curriculum review.
              </p>
              <div className="landing-hero-ctas">
                <Link className="landing-primary-btn landing-hero-btn" to="/signup">
                  Explore the Matrix
                </Link>
                <Link className="landing-link-btn landing-hero-btn" to="/matrix-builder">
                  View Documentation
                </Link>
              </div>
            </div>
            <div className="landing-hero-art" aria-hidden="true">
              <img src={image4} alt="AI Intelligence" className="hero-floating-image" />
            </div>
          </div>
        </section>

        {/* <section className="landing-partners">
          {partnerBadges.map((partner) => (
            <span key={partner}>{partner}</span>
          ))}
        </section> */}

        <section className="landing-section" id="features">
          <h2>Intelligent Infrastructure</h2>
          <p>
            Built for modern accreditation teams that need speed, consistency, and transparent
            evidence.
          </p>
          <div className="landing-feature-grid">
            <article className="landing-card">
              <div className="landing-card-icon">✦</div>
              <h3>Advanced CO-PO Mapping</h3>
              <p>
                Transform raw learning outcomes into a complete matrix using AI-backed scoring and
                confidence signals.
              </p>
              <div className="landing-card-media">
                <img src={image5} alt="Matrix Mapping" className="card-inline-image" />
              </div>
            </article>
            {/* 
            <article className="landing-card">
              <div className="landing-card-icon">⟠</div>
              <h3>Multilingual Support</h3>
              <p>
                Produce natural language explanations in faculty-friendly language and globally
                adaptable formats.
              </p>
            </article> */}

            <article className="landing-card">
              <div className="landing-card-icon">◎</div>
              <h3>AI Justification Engine</h3>
              <p>
                Every mapping is accompanied by rationale text that can be reviewed and improved.
              </p>
            </article>

            <article className="landing-card">
              <div className="landing-card-icon">▣</div>
              <h3>Export Ready Reports</h3>
              <p>
                Export files tailored for Academics, and internal quality audits in a single click.
              </p>
            </article>
          </div>
        </section>

        <section className="landing-stats">
          {metrics.map((item) => (
            <div key={item.value} className="landing-stat-item">
              <div className="landing-stat-value">{item.value}</div>
              <div className="landing-stat-label">{item.label}</div>
            </div>
          ))}
        </section>

        <section className="landing-section" id="methodology">
          <h2 className="landing-center">The Academic Flow</h2>
          <div className="landing-flow-grid">
            <article className="landing-flow-card">
              <span>01</span>
              <h3>Upcoming Upload Artifacts</h3>
              <p>
                Bring course files and outcome statements. Our parser builds semantic context for
                each outcome automatically.
              </p>
              <img src={uploadImg} alt="Upload" className="landing-flow-image" />
            </article>
            <article className="landing-flow-card">
              <span>02</span>
              <h3>Map & Refine</h3>
              <p>
                Review and tune generated mappings, then lock final values with explainable notes
                for review boards.
              </p>
              <img src={refineImg} alt="Refine" className="landing-flow-image" />
            </article>
          </div>
        </section>

        <section className="landing-cta-strip">
          <h2>Transform your accreditation process today.</h2>
          <p>Join institutions using MatrixHub to simplify evidence preparation and curriculum alignment.</p>
          <div className="landing-hero-ctas">
            <Link className="landing-primary-btn landing-hero-btn" to="/signup">
              Get Started Now
            </Link>
            <Link className="landing-link-btn landing-hero-btn" to="/about">
              Schedule a Demo
            </Link>
          </div>
        </section>
      </main>
        <hr style={{ margin: "40px 0", borderColor: "var(--border)" }} />
      <footer className="landing-footer">
        <div className="landing-branding">
          <img className="landing-logo" src={brandLogo} alt="MatrixHub logo" />
          <span>MatrixHub</span>
        </div>
        <small>© 2026 MatrixHub Ecosystem. Built for the cognitive frontier.</small>
      </footer>
    </div>
  );
}

