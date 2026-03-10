// eslint-disable-next-line no-unused-vars
import React from "react";
import { Container, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import "./Hero.css";

const HomeSection = () => {
  return (
    <div className="hero-section d-flex align-items-center justify-content-center text-center text-white">
      <Container>
        <div className="hero-content">
          <h1 className="hero-title">Welcome to VoteChain</h1>
          <small>
            <i>A Secure, Transparent, and Decentralized Voting Platform</i>
          </small>
          <p className="hero-subtitle mt-4">
            Your vote is recorded securely on the blockchain, ensuring trust and fairness.
          </p>
          <div className="hero-buttons">
            <Button
              variant="primary"
              className="hero-button me-3"
              as={Link}
              to="/About"
            >
              Get Started
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default HomeSection;
