import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Form, Button, Card, Container, Col, Row } from "react-bootstrap";
import { FaUser, FaLock, FaWallet, FaTimes } from "react-icons/fa";
import "./Sign_up.css";

export default function SignUp() {
  const navigate = useNavigate();

  // Registration fields
  const [name, setName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [contact, setContact] = useState("");
  const [department, setDepartment] = useState("");
  const [email, setEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [message, setMessage] = useState("");

  const handleConnectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        setWalletAddress(accounts[0]);
        console.log("Connected wallet:", accounts[0]);
      } catch (error) {
        console.error("Error connecting MetaMask:", error);
        setMessage("Error connecting MetaMask.");
      }
    } else {
      alert("MetaMask is not installed. Please install it to connect your wallet.");
    }
  };

  const handleDisconnectWallet = () => {
    setWalletAddress("");
    setMessage("Wallet partially disconnected. Please disconnect manually in your MetaMask wallet to disconnect completely.");
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        if (accounts.length === 0) {
          setWalletAddress("");
          setMessage("Wallet disconnected.");
        } else {
          setWalletAddress(accounts[0]);
          console.log("Account changed:", accounts[0]);
        }
      });

      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener("accountsChanged", () => {});
        }
      };
    }
  }, []);

  const handleSignUp = async (e) => {
    e.preventDefault();

    if (email !== confirmEmail) {
      setMessage("Emails do not match.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (!termsAccepted) {
      setMessage("You must accept the terms and conditions.");
      return;
    }

    const payload = {
      name,
      registrationNumber,
      contact,
      department,
      email,
      password,
      walletAddress,
    };

    try {
      const response = await axios.post("http://localhost:5000/api/voters/register", payload);
      console.log("Registration successful:", response.data);
      setMessage("Registration successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/Sign_In");
      }, 1500);
    } catch (error) {
      console.error("Error during registration:", error);

      const errorMsg =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.message ||
        "Registration failed.";

      setMessage(errorMsg);
    }
  };

  // Disable button if any required field is empty or terms not accepted
  const isFormValid = () =>
    name &&
    registrationNumber &&
    contact &&
    department &&
    email &&
    confirmEmail &&
    password &&
    confirmPassword &&
    walletAddress &&
    termsAccepted;

  return (
    <Container fluid className="d-flex justify-content-center align-items-center sign-up-container">
      <Card className="p-4 shadow-lg sign-up-card bg-dark">
        <h3 className="text-center mb-4">Sign Up</h3>
        {message && <p className="text-center text-danger">{message}</p>}

        <Form onSubmit={handleSignUp}>
  {/* Message */}
  {message && <p className="text-center text-danger">{message}</p>}

  <Form.Group className="mb-3">
    <Row>
      <Col md={6}>
        <div className="input-group">
          <span className="input-group-text"><FaUser /></span>
          <Form.Control
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
      </Col>
      <Col md={6}>
        <div className="input-group">
          <span className="input-group-text"><FaUser /></span>
          <Form.Control
            type="text"
            placeholder="Registration Number"
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value)}
            required
          />
        </div>
      </Col>
    </Row>
  </Form.Group>

  <Form.Group className="mb-3">
    <Row>
      <Col md={6}>
        <div className="input-group">
          <span className="input-group-text"><FaUser /></span>
          <Form.Control
            type="tel"
            placeholder="Contact Number"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            required
          />
        </div>
      </Col>
      <Col md={6}>
        <div className="input-group">
          <span className="input-group-text"><FaUser /></span>
          <Form.Control
            as="select"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
          >
            <option value="">click to select department</option>
            <option value="Engineering">Engineering</option>
            <option value="Science">Science</option>
            <option value="Business">Business</option>
            <option value="Arts">Arts</option>
            <option value="Law">Law</option>
          </Form.Control>
        </div>
      </Col>
    </Row>
  </Form.Group>

  <Form.Group className="mb-3">
    <Row>
      <Col md={6}>
        <div className="input-group">
          <span className="input-group-text">@</span>
          <Form.Control
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
      </Col>
      <Col md={6}>
        <div className="input-group">
          <span className="input-group-text">@</span>
          <Form.Control
            type="email"
            placeholder="Confirm Email"
            value={confirmEmail}
            onChange={(e) => setConfirmEmail(e.target.value)}
            required
          />
        </div>
      </Col>
    </Row>
  </Form.Group>

  <Form.Group className="mb-3">
    <Row>
      <Col md={6}>
        <div className="input-group">
          <span className="input-group-text"><FaLock /></span>
          <Form.Control
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
      </Col>
      <Col md={6}>
        <div className="input-group">
          <span className="input-group-text"><FaLock /></span>
          <Form.Control
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
      </Col>
    </Row>
  </Form.Group>

  {/* Wallet Connect */}
  <Form.Group className="mb-4">
  <Form.Label>MetaMask Wallet</Form.Label>
  <div className="d-flex flex-row align-items-center flex-wrap gap-2">
    <Button variant="" onClick={handleConnectWallet}>
      <FaWallet className="me-2 connect" /> Connect
    </Button>

    {walletAddress && (
      <>
        <span className="text-success fw-semibold">
          {walletAddress.slice(0, 4)}...{walletAddress.slice(-4)}
        </span>

        <Button
          variant="outline-light"
          onClick={handleDisconnectWallet}
        >
          <FaTimes className="me-2" /> Disconnect
        </Button>
      </>
    )}
  </div>
</Form.Group>
 {/* Terms and Conditions */}
 <Form.Group className="mb-3">
  <div className="terms-checkbox">
    <Form.Check
      type="checkbox"
      id="termsCheckbox"
      checked={termsAccepted}
      onChange={(e) => setTermsAccepted(e.target.checked)}
      required
      className="form-check-input"
    />
    <span className="terms-label">
      I agree to the{" "}
      <a
        href="/terms"
        target="_blank"
        rel="noopener noreferrer"
        className="text-decoration-none"
      >
        terms and conditions
      </a>
    </span>
  </div>
</Form.Group>


  <Button
            variant="primary"
            type="submit"
            className="btn btn-sm btn-hover w-50"
            disabled={!isFormValid()}
          >
            Sign Up
          </Button>

  {/* Sign In Option */}
  <div className="signin-option mt-3 text-center">
    <span>Already have an account? </span>
    <a href="/Sign_In" className="text-decoration-none">Sign In</a>
  </div>
</Form>

      </Card>
    </Container>
  );
}
