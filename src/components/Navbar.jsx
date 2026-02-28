import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const NAV_ITEMS = {
    citizen: [
        { to: '/citizen', label: 'Dashboard', icon: '🏠' },
        { to: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
        { to: '/predictions', label: 'Predictions', icon: '🧠' },
    ],
    worker: [
        { to: '/worker', label: 'Dashboard', icon: '🔧' },
        { to: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
        { to: '/predictions', label: 'Predictions', icon: '🧠' },
    ],
    admin: [
        { to: '/admin', label: 'Dashboard', icon: '📊' },
        { to: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
        { to: '/predictions', label: 'Predictions', icon: '🧠' },
    ],
};

export default function Navbar() {
    const { user, role, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const items = NAV_ITEMS[role] || [];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                {/* Brand */}
                <div className="navbar-brand">
                    <span className="navbar-logo">♻️</span>
                    <span className="navbar-title">ZeroWaste<span className="navbar-title-accent">Madurai</span></span>
                </div>

                {/* Desktop Nav */}
                <div className="navbar-links hide-mobile">
                    {items.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end
                            className={({ isActive }) => `navbar-link ${isActive ? 'navbar-link-active' : ''}`}
                        >
                            <span className="navbar-link-icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                </div>

                {/* User Section */}
                <div className="navbar-user hide-mobile">
                    <div className="navbar-user-info">
                        <span className="navbar-user-name">{user?.displayName}</span>
                        <span className="navbar-user-role">{role}</span>
                    </div>
                    <button onClick={handleLogout} className="btn btn-ghost btn-sm" id="logout-btn">
                        Logout
                    </button>
                </div>

                {/* Mobile Hamburger */}
                <button
                    className="navbar-hamburger hide-desktop"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu"
                    id="hamburger-btn"
                >
                    <span className={`hamburger-line ${menuOpen ? 'open' : ''}`} />
                    <span className={`hamburger-line ${menuOpen ? 'open' : ''}`} />
                    <span className={`hamburger-line ${menuOpen ? 'open' : ''}`} />
                </button>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="navbar-mobile-menu animate-slide-down">
                    {items.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end
                            className={({ isActive }) => `navbar-mobile-link ${isActive ? 'navbar-link-active' : ''}`}
                            onClick={() => setMenuOpen(false)}
                        >
                            <span>{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                    <div className="navbar-mobile-user">
                        <span>{user?.displayName} ({role})</span>
                        <button onClick={handleLogout} className="btn btn-danger btn-sm">Logout</button>
                    </div>
                </div>
            )}

            <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: var(--navbar-height);
          background: rgba(10, 15, 28, 0.85);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border-subtle);
          z-index: 1000;
        }
        .navbar-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 100%;
          max-width: var(--max-content-width);
          margin: 0 auto;
          padding: 0 var(--space-lg);
        }
        .navbar-brand {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
        }
        .navbar-logo {
          font-size: 1.5rem;
        }
        .navbar-title {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 1.2rem;
          color: var(--text-primary);
        }
        .navbar-title-accent {
          color: var(--emerald-400);
        }
        .navbar-links {
          display: flex;
          gap: var(--space-xs);
        }
        .navbar-link {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.5rem 0.85rem;
          border-radius: var(--radius-md);
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--text-secondary);
          text-decoration: none;
          transition: all var(--transition-fast);
        }
        .navbar-link:hover {
          background: var(--bg-elevated);
          color: var(--text-primary);
        }
        .navbar-link-active {
          background: rgba(16, 185, 129, 0.1) !important;
          color: var(--emerald-400) !important;
        }
        .navbar-link-icon {
          font-size: 1rem;
        }
        .navbar-user {
          display: flex;
          align-items: center;
          gap: var(--space-md);
        }
        .navbar-user-info {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
        .navbar-user-name {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-primary);
        }
        .navbar-user-role {
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: var(--emerald-400);
          font-weight: 600;
        }
        .navbar-hamburger {
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          gap: 5px;
          padding: 4px;
        }
        .hamburger-line {
          width: 22px;
          height: 2px;
          background: var(--text-secondary);
          border-radius: 2px;
          transition: all var(--transition-fast);
        }
        .hamburger-line.open:nth-child(1) {
          transform: rotate(45deg) translate(5px, 5px);
        }
        .hamburger-line.open:nth-child(2) {
          opacity: 0;
        }
        .hamburger-line.open:nth-child(3) {
          transform: rotate(-45deg) translate(5px, -5px);
        }
        .navbar-mobile-menu {
          position: absolute;
          top: var(--navbar-height);
          left: 0;
          right: 0;
          background: rgba(10, 15, 28, 0.95);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border-subtle);
          padding: var(--space-md);
          display: flex;
          flex-direction: column;
          gap: var(--space-xs);
        }
        .navbar-mobile-link {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: 0.75rem var(--space-md);
          border-radius: var(--radius-md);
          font-size: 0.95rem;
          color: var(--text-secondary);
          text-decoration: none;
          transition: all var(--transition-fast);
        }
        .navbar-mobile-link:hover { background: var(--bg-elevated); }
        .navbar-mobile-user {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-md);
          margin-top: var(--space-sm);
          border-top: 1px solid var(--border-subtle);
          color: var(--text-secondary);
          font-size: 0.85rem;
        }
      `}</style>
        </nav>
    );
}
