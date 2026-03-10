import { useState } from "react";
// import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Form, Button, Card, Container, Col, Row } from "react-bootstrap";
import { FaUser, FaIdCard, FaPhone, FaUniversity, FaEnvelope } from "react-icons/fa";
import "./VoterRegistration.css";

export default function SignUp() {
  // const navigate = useNavigate();
  // Registration fields
  const [name, setName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [contact, setContact] = useState("");
  const [department, setDepartment] = useState("");
  const [email, setEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSignUp = async (e) => {
    e.preventDefault();

    if (email !== confirmEmail) {
      setMessage("Emails do not match.");
      return;
    }

    const payload = {
      name,
      registrationNumber,
      contact,
      department,
      email
    };

    try {
      const response = await axios.post("http://localhost:5001/api/voterReg/register", payload);
      console.log("Registration successful:", response.data);
      setMessage("Registration successful! Redirecting to login...");

      // setTimeout(() => {
      //   navigate("/Sign_In");
      // }, 1500);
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

  const isFormValid = () =>
    name &&
    registrationNumber &&
    contact &&
    department &&
    email &&
    confirmEmail;

  return (
    <Container fluid className="voter-registration-container">
      <Card className="registration-card">
        <div className="card-header">
          <h2 className="bold-title">VOTER REGISTRATION</h2>
          <p className="bold-subtitle">REGISTER TO PARTICIPATE IN THE VOTING SYSTEM</p>
        </div>
        
        <Card.Body className="p-4">
          {message && (
            <div className={`alert ${message.includes("success") ? "alert-success" : "alert-danger"} bold-message`}>
              {message}
            </div>
          )}

          <Form onSubmit={handleSignUp}>
            <Row className="mb-4">
              <Col md={6} className="mb-3 mb-md-0 pe-md-3">
                <Form.Group controlId="formName" className="bold-form-group">
                  <Form.Label className="bold-label"><FaUser className="input-icon" /> FULL NAME</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="bold-input"
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="ps-md-3">
                <Form.Group controlId="formRegNumber" className="bold-form-group">
                  <Form.Label className="bold-label"><FaIdCard className="input-icon" /> REGISTRATION NUMBER</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter registration number"
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    required
                    className="bold-input"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-4">
              <Col md={6} className="mb-3 mb-md-0 pe-md-3">
                <Form.Group controlId="formContact" className="bold-form-group">
                  <Form.Label className="bold-label"><FaPhone className="input-icon" /> CONTACT NUMBER</Form.Label>
                  <Form.Control
                    type="tel"
                    placeholder="Enter phone number"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    required
                    className="bold-input"
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="ps-md-3">

                <Form.Group controlId="formDepartment" className="bold-form-group">
                  <Form.Label className="bold-label"><FaUniversity className="input-icon" /> DEPARTMENT</Form.Label>
                  <Form.Control
                    as="select"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                    className="bold-input"
                  >

                    <option value="">SELECT YOUR DEPARTMENT</option>
                    <option value="Engineering">ENGINEERING</option>
                    <option value="Science">SCIENCE</option>
                    <option value="Business">BUSINESS</option>
                    <option value="Arts">ARTS</option>
                    <option value="Law">LAW</option>
                  
                 

                    
                  </Form.Control>
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-4">
              <Col md={6} className="mb-3 mb-md-0 pe-md-3">
                <Form.Group controlId="formEmail" className="bold-form-group">
                  <Form.Label className="bold-label"><FaEnvelope className="input-icon" /> EMAIL</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bold-input"
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="ps-md-3">
                <Form.Group controlId="formConfirmEmail" className="bold-form-group">
                  <Form.Label className="bold-label"><FaEnvelope className="input-icon" /> CONFIRM EMAIL</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Confirm email address"
                    value={confirmEmail}
                    onChange={(e) => setConfirmEmail(e.target.value)}
                    required
                    className="bold-input"
                  />
                </Form.Group>
              </Col>
            </Row>

            <div className="d-grid mt-4">
              <Button
                variant="primary"
                type="submit"
                className="submit-btn bold-button"
                disabled={!isFormValid()}
              >
                REGISTER VOTER
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}