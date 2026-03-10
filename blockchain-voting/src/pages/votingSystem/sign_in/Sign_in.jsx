import { useState, useEffect } from "react";
import { Form, Button, Card, Container } from "react-bootstrap";
import { FaUser, FaLock, FaWallet } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./Sign_in.css";
export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth(); // Get the login function from context

  // Check for existing wallet connection on component mount
  useEffect(() => {
    const checkWalletConnection = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" });
          if (accounts.length > 0) {
            setWalletAddress(accounts[0]);
          }
        } catch (error) {
          console.error("Error checking wallet connection:", error);
        }
      }
    };

    checkWalletConnection();
  }, []);

  // Handle wallet connection
  const handleConnectWallet = async () => {
    try {
      setIsConnecting(true);
      
      if (!window.ethereum) {
        alert("Please install MetaMask!");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      setWalletAddress(accounts[0]);
      
      // Listen for account changes
      window.ethereum.on("accountsChanged", (newAccounts) => {
        setWalletAddress(newAccounts[0] || "");
      });

    } catch (error) {
      console.error("Error connecting wallet:", error);
    } finally {
      setIsConnecting(false);
    }
  };

  // Handle wallet disconnection
  const handleDisconnectWallet = () => {
    setWalletAddress("");
    window.location.reload();
  };
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
  
      // Validate required fields
      if (!email || !password) { // Removed walletAddress requirement for demo
        alert("Please fill all required fields");
        return;
      }
  
      const apiUrl = import.meta.env.VITE_API_URL;
      if (!apiUrl) {
        throw new Error("API URL is not defined");
      }
  
      const response = await fetch(`${apiUrl}/api/voters/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, walletAddress }),
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || "Login failed");
      }
  
      const { token } = await response.json();
  
      if (!token) {
        throw new Error("No authentication token received");
      }
  
      // Critical change: Wait for login to complete before navigation
      await login(token);

      navigate("/Dashboard", { replace: true });
  
    } catch (error) {
      console.error("Login error:", error);
      alert(error.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <Container fluid className="d-flex justify-content-center align-items-center sign-in-container">
      <Card className="p-4 shadow-lg sign-in-card" style={{ width: "400px" }}>
        <h3 className="text-center mb-4">Sign In</h3>
        
        {/* Wallet Connection Section */}
<div className="mb-4 text-center">
  {walletAddress ? (
    <div className="wallet-connected">
      <p className="mb-1">
        Connected Wallet:{" "}
        <span className="text-muted">
          {walletAddress.substring(0, 6)}...{walletAddress.slice(-4)}
        </span>
      </p>
      <Button 
        variant="danger" 
        size="sm" 
        onClick={handleDisconnectWallet}
      >
        Disconnect Wallet
      </Button>
    </div>
  ) : (
    <Button 
      variant="outline-primary" 
      onClick={handleConnectWallet} 
      disabled={isConnecting}
    >
      <FaWallet className="me-2" />
      {isConnecting ? "Connecting..." : "Connect MetaMask"}
    </Button>
  )}
</div>

        <Form onSubmit={handleLogin}>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <div className="input-group">
              <span className="input-group-text">
                <FaUser />
              </span>
              <Form.Control
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <div className="input-group">
              <span className="input-group-text">
                <FaLock />
              </span>
              <Form.Control
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </Form.Group>

          <Form.Group className="mb-3" controlId="formBasicCheckbox">
            <Form.Check 
              type="checkbox" 
              label="Remember me" 
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
          </Form.Group>

          <Button variant="primary" type="submit" className="w-100 mb-3" disabled={loading}>
            {loading ? "Authenticating..." : "Sign In"}
          </Button>

          <div className="signin-option">
            <span>Dont have an account? </span>
            <a href="/Sign_Up" className="text-decoration-none">Sign Up</a>
          </div>
        </Form>
      </Card>
    </Container>
  );
};
