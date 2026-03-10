// Removed the unused React import if using the new JSX transform
import { useEffect } from 'react';
import './Solutions.css';


const Solutions = () => {
  // Fade-in animation using Intersection Observer
  useEffect(() => {
    const elements = document.querySelectorAll('.fade-in');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="solutions">
      {/* What is Blockchain Section */}
      <hr className="hr-divider" />

      <section className="blockchain-info fade-in">
        <h2>What is Blockchain?</h2>
        <p>
          Blockchain is a revolutionary technology designed to securely and transparently record information. Instead of storing data in a single location, it distributes it across multiple computers, ensuring decentralization and tamper-proof integrity. Each set of records, called a block, is linked to the next, forming an unchangeable chain. This guarantees that once data is added, it cannot be easily altered or deleted. By providing every participant in the network with a copy of the data, blockchain fosters trust and transparency, allowing individuals to verify transactions without relying on intermediaries.
        </p>
        <h2>How its intergrated in Voting.</h2>
        <p>
        Blockchain can greatly improve the voting process by making it more secure, transparent, and trustworthy. In a blockchain-based voting system, each vote is treated like a digital transaction and recorded on a secure, tamper-proof digital ledger. Once a vote is added, it cannot be changed or deleted, which helps prevent fraud or manipulation. Because the data is stored across many computers instead of one central server, no single person or organization can control the results. This decentralization adds an extra layer of security. Voters can also track their own votes to make sure they were recorded correctly, all while keeping their identity private. With blockchain, elections become more open and reliable, helping to build trust in the process and making it easier for people to vote safely from anywhere.
        </p>
      </section>

      <hr className="hr-divider" />

        <section className="use-cases fade-in">
          <h2>Who Can Use It?</h2>
          <div className="cards-container">
            <div className="card">
              <div className="card-icon">🎓</div>
              <h3>Colleges & Universities</h3>
              <p>Secure student elections.</p>
            </div>
            <div className="card">
              <div className="card-icon">🏛</div>
              <h3>Organizations</h3>
              <p>Transparent leadership voting.</p>
            </div>
            <div className="card">
              <div className="card-icon">🏢</div>
              <h3>Companies</h3>
              <p>Board member elections.</p>
            </div>
            <div className="card">
              <div className="card-icon">🏡</div>
              <h3>Communities</h3>
              <p>Secure online polling.</p>
            </div>
          </div>
      </section>
      <hr className="hr-divider" />


      {/* Key Features Section */}
      <section className="key-features fade-in">
        <h2>Key Features</h2>
        <div className="features-grid">
          <div className="feature">
            <h3>Transparency</h3>
            <p>Blockchain ensures verifiable votes.</p>
          </div>
          <div className="feature">
            {/* <div className="feature-icon"></div> */}
            <h3>Secure Voting</h3>
            <p>Give your communities confidence and trust in your election process</p>
          </div>
          <div className="feature">
            <h3>Accessibility </h3>
            <p>Vote from any device, anywhere. </p>
          </div>
          <div className="feature">
            <h3>Fairness</h3>
            <p>One vote per person.</p>
          </div>
        </div>
      </section>
      <hr className="hr-divider" />

      {/* How It Works Section */}
      <section className="how-it-works fade-in">
        <h2>How It Works</h2>
        <div className="steps-container">
          <div className="step-card">
            <div className="step-icon">1️⃣</div>
            <h3>Voter Authentication</h3>
            <p>Users registers & verify their identity securely through Know Your Customer(KYC) technology.</p>
          </div>
          <div className="step-card">
            <div className="step-icon">2️⃣</div>
            <h3>Casting a Vote</h3>
            <p>Each vote is securely submitted and recorded on the blockchain.</p>
          </div>
          <div className="step-card">
            <div className="step-icon">3️⃣</div>
            <h3>Blockchain Validation</h3>
            <p>The vote is first validated and then stored on the blockchain.</p>
          </div>
          <div className="step-card">
            <div className="step-icon">4️⃣</div>
            <h3>Results Transparency</h3>
            <p>Anyone can verify election results since they are decentralised.</p>
          </div>
        </div>
        <hr className="hr-divider" />

        <div className="cta-section">
          <h2>Join the movement in changing the future in voting</h2>
            <p>
            Create an account with us today and be part of the revolution in secure and transparent voting.
            </p>
          <button className="cta-button"><a href="/Sign_up">Register</a></button>
        </div>

      </section>
      <hr className="hr-divider" />

       {/* Floating Chat Button */}
      <button className="chat-button">💬</button>
    </div>
  );
};

export default Solutions;
