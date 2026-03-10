/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
import { useState, useEffect, useCallback, useMemo } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Profile.css";

const Profile = () => {
  const [user, setUser] = useState({
name: "",
registrationNumber: "",
email: "",
contact: "",
department: "",
walletAddress: "",
votingStatus: "",
isVerified: false,
profileImage: ""
});
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const apiUrl = import.meta.env.VITE_API_URL;

  // Secure token handling
  const getAuthToken = () => {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Authentication required");
    return token;
  };

  // API call wrapper
  const apiCall = async (endpoint, method = "GET", body = null, isFile = false) => {
    try {
      const token = getAuthToken();
      const headers = {
        Authorization: `Bearer ${token}`,
        ...(!isFile && { "Content-Type": "application/json" })
      };

      const response = await fetch(`${apiUrl}${endpoint}`, {
        method,
        headers,
        body: body && (isFile ? body : JSON.stringify(body))
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "API request failed");
      }

      return await response.json();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Profile data fetching
  const fetchProfile = useCallback(async () => {
    try {
        const { data: { user } } = await apiCall("/api/voters/profile");
        setUser({
        ...user,
        profileImage: user.profileImage
        ? `${apiUrl}/uploads/${user.profileImage}?${Date.now()}`
        : "/default-avatar.png",
        votingStatus: user.votingStatus || "Not Voted"
        });

    } catch (err) {
      console.error("Profile fetch error:", err.message);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiUrl]);

  // Optimized data fetching with cleanup
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        await fetchProfile();
        if (isMounted) {
          const interval = setInterval(fetchProfile, 60000);
          return () => clearInterval(interval);
        }
      } catch (error) {
        if (isMounted) setError(error.message);
      }
    };

    fetchData();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [fetchProfile]);

  // Image upload handler
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Only image files are allowed");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be smaller than 2MB");
      return;
    }

    try {
      setUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setUser(prev => ({ ...prev, profileImage: reader.result }));
      };
      reader.readAsDataURL(file);

      const formData = new FormData();
      formData.append("profileImage", file);
      
      const data = await apiCall("/api/voters/profile", "PUT", formData, true);
      setUser(prev => ({ 
        ...prev, 
        profileImage: `${apiUrl}/uploads/${data.profileImage}?${new Date().getTime()}`
      }));
    } catch (err) {
      console.error("Image upload error:", err.message);
    } finally {
      setUploading(false);
    }
  };

  // Phone number update
  const handlePhoneUpdate = async () => {
    try {
      const data = await apiCall("/api/voters/profile", "PUT", { contact: user.contact });
      setUser(prev => ({ ...prev, contact: data.contact }));
      setIsEditingPhone(false);
    } catch (err) {
      console.error("Phone update error:", err.message);
    }
  };

  // Wallet handlers
  const disconnectWallet = async () => {
    if (!window.confirm("Disconnect wallet?")) return;
    try {
      await apiCall("/api/voters/wallet", "PATCH", { walletAddress: "" });
      setUser(prev => ({ ...prev, walletAddress: "" }));
    } catch (err) {
      setError("Failed to disconnect wallet");
    }
  };

  const handleWallet = async () => {
    if (!window.ethereum) return alert("Please install MetaMask!");

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts"
      });

      if (!window.confirm(`Connect wallet ${accounts[0].slice(0, 6)}...?`)) return;
      
      const data = await apiCall("/api/voters/wallet", "PATCH", { 
        walletAddress: accounts[0] 
      });
      setUser(prev => ({ ...prev, walletAddress: data.walletAddress }));
    } catch (err) {
      if (err.code !== 4001) setError("Wallet connection failed");
    }
  };

  // Memoized values for stable references
  const truncatedWallet = useMemo(() => {
    return user?.walletAddress 
      ? `${user.walletAddress.slice(3, 6)}...${user.walletAddress.slice(-3)}`
      : "Not Connected";
  }, [user?.walletAddress]);

  const votingStatusDisplay = useMemo(() => ({
    text: user?.votingStatus || "Not Voted",
    className: user?.votingStatus === "Voted" ? "alert-success" : "alert-danger"
  }), [user?.votingStatus]);

  // Security measures
  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      console.log = () => {};
    }
  }, []);

  if (loading) return (
    <div className="container padding text-center">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  return (
    <div className="container padding">
      {error && (
        <div className="alert alert-danger alert-dismissible fade show">
          {error}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setError(null)}
          />
        </div>
      )}

      <div className="row d-flex justify-content-center">
        <div className="col-md-10">
          <div className="card user-card-full" style={{ minHeight: "70vh" }}>
            <div className="row m-0">
              {/* Profile Column */}
              <div className="col-md-4 user-profile">
                {/* <label className="profile-upload">
                  <input 
                    type="file" 
                    onChange={handleImageUpload} 
                    accept="image/*" 
                    hidden 
                  />
                  <div className="position-relative">
                    <img
                      src={user?.profileImage}
                      alt="Profile"
                      className="profile-image"
                      style={{ 
                        transition: 'opacity 0.3s ease',
                        opacity: uploading ? 0.6 : 1 
                      }}
                      onError={(e) => {
                        e.target.src = "/default-avatar.png";
                      }}
                    />
                    <span className="upload-text">
                      {uploading ? (
                        <span className="spinner-border spinner-border-sm" />
                      ) : "Click to upload"}
                    </span>
                  </div>
                </label> */}

                <h5 className="mt-3">{user?.name}</h5>
                <div className={`badge ${user?.isVerified ? "bg-success" : "bg-danger"}`}>
                  {user?.isVerified ? "Verified Voter" : "Unverified"}
                </div>

                {/* Wallet Section */}
                <div className="mb-3 mt-3">
                  <label className="form-label">Wallet Address</label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      value={truncatedWallet}
                      readOnly
                    />
                    <button
                      className={`btn ${user?.walletAddress ? "btn-danger" : "btn-primary"}`}
                      onClick={user?.walletAddress ? disconnectWallet : handleWallet}
                    >
                      {user?.walletAddress ? "Disconnect" : "Connect Wallet"}
                    </button>
                  </div>
                </div>

                {/* Voting Status */}
                <div className="mb-3">
                  <div className={`alert ${votingStatusDisplay.className}`}>
                    Voting Status: {votingStatusDisplay.text}
                  </div>
                </div>
              </div>

              {/* Details Column */}
              <div className="col-md-8">
                <div className="card-block">
                  <form>
                    <div className="mb-3">
                      <label className="form-label">Full Name</label>
                      <input type="text" className="form-control" value={user.name} readOnly />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Registration Number</label>
                      <input type="text" className="form-control" value={user.registrationNumber} readOnly />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input type="email" className="form-control" value={user.email} readOnly />
                    </div>

                    {/* Editable Phone */}
                    <div className="mb-3">
                      <label className="form-label">Phone Number</label>
                      <div className="input-group">
                        <input
                          type="text"
                          className={`form-control ${!isEditingPhone && "bg-dark"}`}
                          value={user.contact}
                          onChange={(e) => setUser(prev => ({ ...prev, contact: e.target.value }))}
                          readOnly={!isEditingPhone}
                        />
                        <button
                          type="button"
                          className={`btn ${isEditingPhone ? "btn-success" : "btn-primary"}`}
                          onClick={isEditingPhone ? handlePhoneUpdate : () => setIsEditingPhone(true)}
                          disabled={!user.isVerified}
                        >
                          {isEditingPhone ? "Save" : "Edit"}
                        </button>
                      </div>
                    </div>

                    {/* Department */}
                    <div className="mb-3">
                      <label className="form-label">Department</label>
                      <input type="text" className="form-control" value={user.department} readOnly />
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>  
    </div>
  );
};

export default Profile;
