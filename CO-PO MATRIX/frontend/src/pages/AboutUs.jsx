import React from "react";
import { Link } from "react-router-dom";
import brandLogo from "../assets/brand-logo.png";

import teamsImg from "../assets/teams.png";

const team = [
  {
    name: "Zubiya Ansari ",
    role: "UI/UX Designer",
    bio: "Focuses on creating an intuitive, clean, and user-friendly interface for a seamless user experience.",
  },
  {
    name: "Ayesha Ansari ",
    role: "Full Stack Developer",
    bio: "Handles both frontend and backend integration to ensure smooth functionality across the system.",
  },
  {
    name: "Simra Khan",
    role: "Backend Developer",
    bio: "Develops the core logic, APIs, and AI/NLP processing to generate accurate CO–PO mappings.",
  },
];

export default function AboutUs() {
  return (
    <div className="landing-site">
      <header className="landing-nav">
        <div className="landing-branding">
          <img className="landing-logo" src={brandLogo} alt="MatrixHub logo" />
          <span>MatrixHub</span>
        </div>
        <nav className="landing-nav-links" aria-label="secondary navigation">
          <Link to="/">Home</Link>
          <a href="#team">Team</a>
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
        <section className="about-hero">
          <div className="landing-vision-pill">Our Vision</div>
          <div className="landing-hero-grid">
            <div>
              <h1>
                Bridging the gap between educational goals and
                <span> technological precision.</span>
              </h1>
              <p>
                MatrixHub is not just a tool, it is a cognitive partner. We are redefining the
                academic workflow by weaving high-fidelity AI directly into the fabric of scholarly
                research and accreditation.
              </p>
              <div className="landing-hero-ctas">
                <a className="about-chip" href="#team">
                  Academic Rigor
                </a>
                <a className="about-chip" href="#team">
                  Neural Precision
                </a>
              </div>
            </div>
            <div className="about-hero-photo" aria-hidden="true">
              <img src={teamsImg} alt="Visionary Intelligence" className="about-hero-image" />
            </div>
          </div>
        </section>

        <section className="landing-section" id="team">
          <h2>The Minds Behind the Matrix</h2>
          <p>
            Our diverse team of engineers, researchers, and designers is united by one mission:
            human-centric intelligence.
          </p>
          <div className="about-team-grid">
            {team.map((member, index) => (
              <article className="about-card" key={member.name}>
                <div className={`about-avatar about-avatar--${index + 1}`} />
                <h3>{member.name}</h3>
                <h4>{member.role}</h4>
                <p>{member.bio}</p>
                <div className="about-socials">
                  <span link="https://www.linkedin.com/in/member.name">in</span>
                  <span link="https://twitter.com/member.name">✕</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="about-contact-grid">
          <article className="about-contact-card">
            <h3>Join the Research</h3>
            <p>
              We are currently accepting academic partners for our beta phase. Elevate your
              institution's cognitive capabilities.
            </p>
            <button type="button">Inquire for Partnership</button>
          </article>
          <article className="about-contact-card about-contact-card--small">
            <h3>Direct Contact</h3>
            <p>Talk to our solutions team today.</p>
            <a href="mailto:hello@scholarai.edu">hello@MatrixHub.edu</a>
          </article>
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

