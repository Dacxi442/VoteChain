import { useState, useEffect, useCallback } from "react";
import { Container, Row, Col, Button, Card, Badge } from "react-bootstrap";
// eslint-disable-next-line no-unused-vars
import { Download, Clock, Wallet2, CheckCircle } from "react-bootstrap-icons";
import { useAuth } from "../../../context/AuthContext"; // Shared auth context
import "./DashBoard.css";

const Dashboard = () => {
  const { user } = useAuth();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(!user);

  const apiUrl = import.meta.env.VITE_API_URL;

  const [timeLeft, setTimeLeft] = useState(9000); 

  const fetchDashboardData = useCallback(async () => {
    try {
      setError(null);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication required");
      
      const res = await fetch(`${apiUrl}/api/voters/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to load dashboard data");
      }
      
      // eslint-disable-next-line no-unused-vars
      const data = await res.json();

      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, [apiUrl]);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 60000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format time (seconds -> h m s)
  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}h ${mins}m ${secs}s`;
  };

  const displayedWallet = user.walletAddress
    ? `${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}`
    : "Not Connected";

  if (loading) {
    return (
      <Container fluid className="dashboard-container text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading dashboard...</span>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="dashboard-container">
      {/* Error Display */}
      {error && (
        <Row className="mb-3">
          <Col>
            <div className="alert alert-danger alert-dismissible fade show">
              {error}
              <button type="button" className="btn-close" onClick={() => setError(null)} />
            </div>
          </Col>
        </Row>
      )}

      {/* Overview Card: Shared user info */}
      <Row className="g-4 mb-4">
        <Col xs={12}>
          <Card className="overview-card bg-info">
            <Card.Body>
              <Row className="align-items-center">
                <Col md={6}>
                  <h1 className="election-title">Welcome, {user.name}</h1>
                  <Badge bg={user.isVerified ? "success" : "secondary"} className="status-badge">
                    {user.isVerified ? "Verified Voter" : "Unverified"}
                  </Badge>
                </Col>
                <Col md={6} className="text-md-end">
                  <div>
                    <span className="fw-bold">Voting Status:</span>{" "}
                    {user.votingStatus || "Not Voted"}
                  </div>
                  <div className="countdown-timer mt-2">
                    <Clock className="me-2" />
                    {formatTime(timeLeft)}
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Voting Status Card */}
      <Row className="g-4">
        <Col md={6}>
          <Card className="status-card bg">
            <Card.Body>
              {user.votingStatus === "Voted" ? (
                <>
                  <div className="d-flex align-items-center mb-3">
                    <CheckCircle className="success-icon me-2" />
                    <h5 className="mb-0">Vote Submitted Successfully</h5>
                  </div>
                  <a href="/receipt">
                    <Button variant="outline-primary" className="w-100 receipt-button">
                      View Receipt
                    </Button>
                  </a>
                </>
              ) : (
                <>
                  <h5 className="text-danger mb-3">You have not voted yet</h5>
                  <a href="/Voting">
                    {/* <Button variant="primary" className="w-100 pulse-button">
                      Vote Now
                    </Button> */}
                  </a>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Wallet Information Card */}
        <Col md={6} className="WalletCard">
          <Card className="wallet-card">
            <Card.Body>
              <div className="d-flex align-items-center mb-3">
                <span className="connected-badge me-2">Wallet Connected ✅ </span>
                <span className="wallet-address">{displayedWallet}</span>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Quick Actions */}
        <Col xs={12} className="d-flex justify-content-center">
          <Card id="actions_card" className="actions-card" style={{ maxWidth: "800px", width: "100%" }}>
            <Card.Body>
              <div className="d-flex flex-column flex-md-row gap-3 justify-content-center">
                <a href="http://localhost:5000/api/procedures/download-procedures" download>
                    <Button variant="secondary" className="flex-grow-1">
                    <Download className="me-2" />
                    Download Voting Procedures
                    </Button>
                </a>
                {/* <a href="/Voting">
                  <Button variant="primary" className="flex-grow-2">
                    View Candidates
                  </Button>
                </a> */}
              {/* <Link to="./Voting">
                  <Button variant="primary" className="flex-grow-2">
                  View Candidates
                  </Button>
              </Link> */}

              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Blockchain Footer */}
      <Row className="mt-5">
        <Col xs={12}>
          <div className="blockchain-footer">
            <span className="glowing-text">Powered by Blockchain</span>
            <span className="ms-2">⛓️</span>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
