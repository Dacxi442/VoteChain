import { useState, useEffect } from 'react';
import './NavBar.css';

const NavBar = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const menu = document.getElementById('offcanvasNav');
      if (isOpen && menu && !menu.contains(event.target) && !event.target.classList.contains('navbar-toggler')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <>
      {/* Main Navbar */}
      <nav className="navbar navbar-expand-lg  custom-navbar1">
        <div className="container-fluid">
          {/* Logo */}
          <div className="logo-container">
            <a href="#"> <h2 className="votechain-heading">
            <span className="vote">Vote</span>
            <span className="chain">Chain</span>
          </h2></a>
         
          </div>
          <button 
            className="navbar-toggler"
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-controls="offcanvasNav"
            aria-expanded={isOpen}
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          {/* Desktop Menu */}
          <div className="collapse navbar-collapse">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <a className="nav-link" href="Home">Home</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="About">About</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="Solution">Solution</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="Footer">Contacts</a>
              </li>
              <li className="nav-item auth-item">
                <a className="nav-link login-link" href="Sign_up">Login/Register</a>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Mobile Off-Canvas Menu */}
      <div 
        className={`offcanvas offcanvas-start custom-offcanvas${isOpen ? ' show' : ''}`}
        tabIndex="-1"
        id="offcanvasNav"
      >
        <div className="offcanvas-header">
          <div className="logo-container">
            <span className="logo-text">VoteChain</span>
          </div>
          <button
            type="button"
            className="btn-close btn-close-white"
            onClick={() => setIsOpen(false)}
            aria-label="Close"
          ></button>
        </div>
        <div className="offcanvas-body bg-dark">
          <ul className="navbar-nav">
            <li className="nav-item">
              <a className="nav-link" href="/">Home</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="About">About</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="Solution">Solutions</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="Footer">Contact</a>
            </li>
            <li className="nav-item">
              <a className="nav-link login-link" href="#">Login/Register</a>
            </li>
          </ul>
        </div>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div 
          className="offcanvas-backdrop fade show custom-backdrop"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
};

export default NavBar;