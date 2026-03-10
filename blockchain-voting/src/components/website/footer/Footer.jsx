// eslint-disable-next-line no-unused-vars
import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { FaMapMarkerAlt, FaPhone, FaEnvelope } from "react-icons/fa";
import { BsFacebook, BsTwitter, BsInstagram, BsDiscord, BsLinkedin } from "react-icons/bs";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer-section bg-dark text-white pt-5">
      <Container>
        <Row className="mb-4 About_us">
          {/* About Us */}
          <Col md={3}>
            <h4 className="mb-3">About Us</h4>
            <p>
              We are dedicated to providing free and fair elections for all. .
              Contact us today to learn more about our services and how we can help you.
            </p>
          </Col>
          <Col md={3}>
          <h4 className="mb-3">Create an Account</h4>
          <ul className="list-unstyled">
            <li><a href="/Sign_up">Sign up</a></li>
            <li><a href="/Sign_in">Sign in</a></li>
          </ul>
          </Col>

          {/* Social Media */}
          <Col md={3}>
            <h4 className="mb-3">Connect With Us</h4>
            <ul className="list-inline footer-social-icons">
              <li className="list-inline-item"><a href="#"><BsTwitter /></a></li>
              <li className="list-inline-item"><a href="#"><BsFacebook /></a></li>
              <li className="list-inline-item"><a href="#"><BsInstagram /></a></li>
              <li className="list-inline-item"><a href="#"><BsDiscord /></a></li>
              <li className="list-inline-item"><a href="#"><BsLinkedin /></a></li>
            </ul>
          </Col>

          {/* Contact Info */}
          <Col md={3}>
            <h4 className="mb-3">Contact Information</h4>
            <ul className="list-unstyled">
              <li><FaMapMarkerAlt className="me-2" /> Karen, Gataka, Nairobi Kenya</li>
              <li><FaPhone className="me-2" /> +(254) 1142-7775</li>
              <li><FaEnvelope className="me-2" /> <a href="mailto:info@example.com" className="text-white">info@example.com</a></li>
            </ul>
          </Col>
        </Row>

        <hr className="hr-divider" />

        <Row>
          <Col className="text-center">
          <p>© {new Date().getFullYear()} VoteChain. All rights reserved.</p>          
          </Col>
        </Row>
        <Row>
          <Col className="text-center powered">
          <p> <strong>powered by Blockchain</strong> </p>
          </Col>
        </Row>

      </Container>
    </footer>
  );
};

export default Footer;
