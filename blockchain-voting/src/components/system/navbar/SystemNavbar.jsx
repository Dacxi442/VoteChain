import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Navbar, Container, Offcanvas } from 'react-bootstrap';
import './SystemNavbar.css';

const SystemNavbar = () => {
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <Navbar 
        expand="lg" 
        fixed="top" 
        expanded={expanded}
        className={`custom-navbar ${scrolled ? 'scrolled' : ''}`}
      >
        <Container fluid="xxl">
          {/* Logo with spacing */}
          <Navbar.Brand as={NavLink} to="/" className="me-5 logo-brand">
            <span className="logo-main">Vote</span>
            <span className="logo-accent">Chain</span>
          </Navbar.Brand>

          {/* Mobile Toggle */}
          <Navbar.Toggle 
            aria-controls="main-navbar" 
            onClick={() => setExpanded(!expanded)}
            className="custom-toggler"
          >
            <span className="navbar-toggler-icon"></span>
          </Navbar.Toggle>

          {/* Desktop Menu */}
          <Navbar.Collapse id="main-navbar" className="justify-content-end">
            <div className="d-flex gap-4">
              <NavLink 
                to="/Dashboard" 
                className="nav-link" 
                onClick={() => setExpanded(false)}
              >
                Dashboard
              </NavLink>
              <NavLink 
                to="/Voting" 
                className="nav-link"
                onClick={() => setExpanded(false)}
              >
                Voting
              </NavLink>
              <NavLink 
                to="/Results" 
                className="nav-link"
                onClick={() => setExpanded(false)}
              >
                Results
              </NavLink>
              <NavLink 
                to="/Profile" 
                className="nav-link"
                onClick={() => setExpanded(false)}
              >
                My Account
              </NavLink>

              <NavLink 
                  to="/Sign_in" 
                  className="nav-link text-danger"
                  onClick={() => {
                  localStorage.removeItem("userToken"); // Clear stored auth data
                  setExpanded(false);
                  }}
                 >
                 Logout
              </NavLink>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Mobile Offcanvas */}
      <Offcanvas 
        show={expanded} 
        onHide={() => setExpanded(false)}
        placement="end" 
        className="custom-offcanvas"
      >
        <Offcanvas.Header closeButton closeVariant="white">
          <Offcanvas.Title className="text-white">
            <span className="logo-main">Vote</span>
            <span className="logo-accent">Chain</span>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="d-flex flex-column gap-3">
          <NavLink 
            to="/Dashboard" 
            className="nav-link"
            onClick={() => setExpanded(false)}
          >
            Dashboard
          </NavLink>
          <NavLink 
            to="/Voting" 
            className="nav-link"
            onClick={() => setExpanded(false)}
          >
            Voting
          </NavLink>
          <NavLink 
            to="/Results" 
            className="nav-link"
            onClick={() => setExpanded(false)}
          >
            Results
          </NavLink>
          <NavLink 
            to="/Profile" 
            className="nav-link"
            onClick={() => setExpanded(false)}
          >
            My Account
          </NavLink>

          <NavLink 
             to="/Sign_in" 
             className="nav-link text-danger"
             onClick={() => {
             localStorage.removeItem("userToken"); // Clear stored auth data
             localStorage.removeItem("token");
             setExpanded(false);
            }} >
           Logout
          </NavLink>
          {/* const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/login";
}; */}
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
};

export default SystemNavbar;