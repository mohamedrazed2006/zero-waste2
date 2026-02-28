import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ROLES = [
    {
        key: 'citizen',
        label: 'Citizen',
        icon: '🏘️',
        description: 'Report waste & track cleanup',
        color: 'var(--emerald-400)',
        gradient: 'linear-gradient(135deg, var(--emerald-600), var(--teal-600))',
    },
    {
        key: 'worker',
        label: 'Worker',
        icon: '🔧',
        description: 'Manage & resolve assignments',
        color: 'var(--blue-400)',
        gradient: 'linear-gradient(135deg, var(--blue-600), var(--purple-500))',
    },
    {
        key: 'admin',
        label: 'Admin',
        icon: '📊',
        description: 'Dashboard & analytics control',
        color: 'var(--amber-400)',
        gradient: 'linear-gradient(135deg, var(--amber-600), var(--crimson-500))',
    },
];

export default function Login() {
    const { loginAsDemo } = useAuth();
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState(null);
    const [animating, setAnimating] = useState(false);

    const handleDemoLogin = (role) => {
        setSelectedRole(role);
        setAnimating(true);
        setTimeout(() => {
            loginAsDemo(role);
            const routes = { citizen: '/citizen', worker: '/worker', admin: '/admin' };
            navigate(routes[role]);
        }, 600);
    };

    return (
        <div className="login-page">
            {/* Animated Background */}
            <div className="login-bg">
                <div className="login-bg-orb orb-1" />
                <div className="login-bg-orb orb-2" />
                <div className="login-bg-orb orb-3" />
                <div className="login-floating-icons">
                    <span className="float-icon fi-1">🗑️</span>
                    <span className="float-icon fi-2">♻️</span>
                    <span className="float-icon fi-3">🌿</span>
                    <span className="float-icon fi-4">📍</span>
                    <span className="float-icon fi-5">🏙️</span>
                    <span className="float-icon fi-6">📸</span>
                </div>
            </div>

            {/* Login Card */}
            <div className={`login-card animate-scale-in ${animating ? 'login-card-exit' : ''}`}>
                <div className="login-header">
                    <div className="login-logo">♻️</div>
                    <h1 className="login-title">
                        ZeroWaste<span className="login-title-accent">Madurai</span>
                    </h1>
                    <p className="login-subtitle">
                        AI-Powered Civic Frictionless System
                    </p>
                </div>

                <div className="login-divider">
                    <span>Choose your role to continue</span>
                </div>

                <div className="login-roles">
                    {ROLES.map((role) => (
                        <button
                            key={role.key}
                            className={`login-role-btn ${selectedRole === role.key ? 'login-role-selected' : ''}`}
                            onClick={() => handleDemoLogin(role.key)}
                            id={`demo-${role.key}-btn`}
                        >
                            <div className="login-role-icon-wrap" style={{ background: role.gradient }}>
                                <span className="login-role-icon">{role.icon}</span>
                            </div>
                            <div className="login-role-info">
                                <span className="login-role-label">{role.label}</span>
                                <span className="login-role-desc">{role.description}</span>
                            </div>
                            <span className="login-role-arrow">→</span>
                        </button>
                    ))}
                </div>

                <div className="login-footer">
                    <p>Demo Mode — No credentials required</p>
                </div>
            </div>

            <style>{`
        .login-page {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          position: relative;
          overflow: hidden;
        }
        .login-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
        }
        .login-bg-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.4;
        }
        .orb-1 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, var(--emerald-600), transparent);
          top: -10%; left: -5%;
          animation: float 8s ease-in-out infinite;
        }
        .orb-2 {
          width: 300px; height: 300px;
          background: radial-gradient(circle, var(--teal-600), transparent);
          bottom: -5%; right: -5%;
          animation: float 10s ease-in-out infinite reverse;
        }
        .orb-3 {
          width: 250px; height: 250px;
          background: radial-gradient(circle, var(--purple-500), transparent);
          top: 50%; left: 60%;
          animation: float 12s ease-in-out infinite;
          opacity: 0.2;
        }
        .login-floating-icons {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .float-icon {
          position: absolute;
          font-size: 1.5rem;
          opacity: 0.12;
          animation: float 6s ease-in-out infinite;
        }
        .fi-1 { top: 15%; left: 10%; animation-delay: 0s; }
        .fi-2 { top: 25%; right: 15%; animation-delay: 1s; font-size: 2rem; }
        .fi-3 { bottom: 30%; left: 20%; animation-delay: 2s; }
        .fi-4 { top: 60%; right: 25%; animation-delay: 0.5s; }
        .fi-5 { bottom: 15%; right: 10%; animation-delay: 1.5s; }
        .fi-6 { top: 10%; left: 50%; animation-delay: 3s; }

        .login-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 420px;
          background: rgba(17, 24, 39, 0.6);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: var(--space-2xl);
          margin: var(--space-lg);
          transition: all 0.5s ease;
        }
        .login-card-exit {
          transform: scale(0.95);
          opacity: 0;
        }
        .login-header {
          text-align: center;
          margin-bottom: var(--space-xl);
        }
        .login-logo {
          font-size: 3rem;
          margin-bottom: var(--space-md);
          display: inline-block;
          animation: float 3s ease-in-out infinite;
        }
        .login-title {
          font-family: var(--font-heading);
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: var(--space-xs);
        }
        .login-title-accent {
          color: var(--emerald-400);
        }
        .login-subtitle {
          font-size: 0.85rem;
          color: var(--text-muted);
          font-weight: 400;
        }
        .login-divider {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          margin-bottom: var(--space-lg);
        }
        .login-divider::before,
        .login-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--border-default);
        }
        .login-divider span {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          white-space: nowrap;
        }
        .login-roles {
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
        }
        .login-role-btn {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          padding: var(--space-md);
          background: var(--bg-elevated);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all var(--transition-base);
          text-align: left;
          width: 100%;
          color: var(--text-primary);
          font-family: var(--font-body);
        }
        .login-role-btn:hover {
          background: rgba(16, 185, 129, 0.06);
          border-color: var(--border-default);
          transform: translateX(4px);
        }
        .login-role-selected {
          border-color: var(--emerald-500) !important;
          background: rgba(16, 185, 129, 0.1) !important;
        }
        .login-role-icon-wrap {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .login-role-icon {
          font-size: 1.3rem;
        }
        .login-role-info {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .login-role-label {
          font-weight: 600;
          font-size: 0.95rem;
        }
        .login-role-desc {
          font-size: 0.78rem;
          color: var(--text-muted);
        }
        .login-role-arrow {
          color: var(--text-muted);
          font-size: 1.1rem;
          transition: transform var(--transition-fast);
        }
        .login-role-btn:hover .login-role-arrow {
          transform: translateX(4px);
          color: var(--emerald-400);
        }
        .login-footer {
          text-align: center;
          margin-top: var(--space-lg);
        }
        .login-footer p {
          font-size: 0.75rem;
          color: var(--text-muted);
        }
      `}</style>
        </div>
    );
}
