import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import styles from './styles/NavBar.module.css';

export default function NavBar() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = React.useRef(null);

  const toggleMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };
  const closeMenu = () => {
    setMobileMenuOpen(false);
  };
  const toggleAccountMenu = () => {
    setAccountMenuOpen(!accountMenuOpen);
  };

  // Close account menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };

    if (accountMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [accountMenuOpen]);

  let lineClass = styles.line;
  let linksClass = styles.links;
  if (mobileMenuOpen) {
    lineClass = `${styles.line} ${styles.open}`;
    linksClass = `${styles.links} ${styles.mobileOpen}`;
  }

  return (
    <nav className={styles.nav}>
      <div className={styles.container}>
        <Link to="." className={styles.logo} onClick={closeMenu}>
          Calvin’s Site
        </Link>

        <button
          type="button"
          className={styles.hamburger}
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          <span className={lineClass} />
          <span className={lineClass} />
          <span className={lineClass} />
        </button>

        <div className={linksClass}>
          <Link to="." onClick={closeMenu}>
            Home
          </Link>
          <Link to="media-reviews" onClick={closeMenu}>
            Media Reviews
          </Link>
          <Link to="play-history" onClick={closeMenu}>
            Play History
          </Link>
          <Link to="game-library" onClick={closeMenu}>
            Game Library
          </Link>
          <Link to="language-study" onClick={closeMenu}>
            Language Study
          </Link>
          <Link to="exercise-tracker" onClick={closeMenu}>
            Exercise Tracker
          </Link>
          {/* <Link to="lotr-map" onClick={closeMenu}>LOTR Map</Link> */}
          {user ? (
            <div className={styles.account} ref={accountMenuRef}>
              <button type="button" onClick={toggleAccountMenu} className={styles.accountButton}>
                Account ▾
              </button>
              {accountMenuOpen && (
                <div className={styles.dropdown}>
                  <div className={styles.username}>{user.email.split('@')[0]}</div>
                  <button
                    type="button"
                    onClick={() => {
                      signOut();
                      closeMenu();
                      setAccountMenuOpen(false);
                    }}
                    className={styles.logout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            // Come back to this page after logging in (unless already on login/register)
            <Link
              to="login"
              state={
                ['/login', '/register'].includes(location.pathname)
                  ? location.state
                  : { from: location }
              }
              onClick={closeMenu}
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
