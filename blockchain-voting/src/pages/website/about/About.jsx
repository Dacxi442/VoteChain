// eslint-disable-next-line no-unused-vars
import React from 'react';
import PropTypes from 'prop-types';
import './About.css';

const HeroSection = () => (
  <section className="hero">
    <div className="hero-content">
      <h1>Empowering Digital Democracy</h1>
      <p>
        Building secure, transparent, and accessible blockchain-based voting systems.
      </p>
      <a href="#join-us" className="cta-btn">Join the Revolution</a>
    </div>
  </section>
);

const ContentSection = ({ id, title, children }) => (
  <section id={id} className="content-section">
    <h2 className="section-heading">{title}</h2>
    <div className="section-content">
      {children}
    </div>
    <hr className="section-divider" />
  </section>
);

ContentSection.propTypes = {
  id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
};

// const Footer = () => (
//   <footer className="footer">
//     <p>&copy; 2025 Your Project Name. All rights reserved.</p>
//     <div className="social-links">
//       <a href="https://twitter.com/">Twitter</a>
//       <a href="https://facebook.com/">Facebook</a>
//       <a href="https://linkedin.com/">LinkedIn</a>
//     </div>
//   </footer>
// );

const About = () => (
  <div className="about-page">
    <HeroSection />
    <main className="main-content">
      <ContentSection id="who-we-are" title="Who We Are">
        <p>
          We are a team of innovators dedicated to reshaping the future of voting using blockchain technology.
        </p>
      </ContentSection>
      <ContentSection id="mission" title="Our Mission">
        <p>
          To empower trust in digital democracy by creating a tamper-proof, transparent, and accessible voting platform.
        </p>
      </ContentSection>
      <ContentSection id="vision" title="Our Vision">
        <p>
          A future where every vote is secure, verifiable, and every citizen’s voice is heard.
        </p>
      </ContentSection>
      <ContentSection id="why-it-matters" title="Why It Matters">
        <ul>
          <li><strong>Immutable Records:</strong> Every vote is permanently recorded.</li>
          <li><strong>Transparency:</strong> Easily verifiable results without compromising privacy.</li>
          <li><strong>Accessibility:</strong> Secure voting from anywhere.</li>
        </ul>
      </ContentSection>
      <ContentSection id="what-we-do" title="What We Do">
        <p>
          We develop secure, decentralized voting solutions, design user-friendly platforms, and continuously innovate to support robust democratic processes.
        </p>
      </ContentSection>
      <ContentSection id="join-us" title="Join Our Movement">
        <p>
          Become a part of the revolution. <a href="#">Sign up</a> and help us create a better future for democracy.
        </p>
      </ContentSection>
    </main>
  </div>
);

export default About;
