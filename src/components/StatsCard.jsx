import { useEffect, useRef } from 'react';

const VARIANT_STYLES = {
    emerald: {
        gradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(20, 184, 166, 0.08))',
        border: 'rgba(16, 185, 129, 0.2)',
        iconBg: 'rgba(16, 185, 129, 0.15)',
        color: 'var(--emerald-400)',
    },
    amber: {
        gradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.12), rgba(217, 119, 6, 0.08))',
        border: 'rgba(245, 158, 11, 0.2)',
        iconBg: 'rgba(245, 158, 11, 0.15)',
        color: 'var(--amber-400)',
    },
    crimson: {
        gradient: 'linear-gradient(135deg, rgba(239, 68, 68, 0.12), rgba(185, 28, 28, 0.08))',
        border: 'rgba(239, 68, 68, 0.2)',
        iconBg: 'rgba(239, 68, 68, 0.15)',
        color: 'var(--crimson-400)',
    },
    teal: {
        gradient: 'linear-gradient(135deg, rgba(20, 184, 166, 0.12), rgba(13, 148, 136, 0.08))',
        border: 'rgba(20, 184, 166, 0.2)',
        iconBg: 'rgba(20, 184, 166, 0.15)',
        color: 'var(--teal-400)',
    },
    blue: {
        gradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.12), rgba(37, 99, 235, 0.08))',
        border: 'rgba(59, 130, 246, 0.2)',
        iconBg: 'rgba(59, 130, 246, 0.15)',
        color: 'var(--blue-400)',
    },
    purple: {
        gradient: 'linear-gradient(135deg, rgba(139, 92, 246, 0.12), rgba(124, 58, 237, 0.08))',
        border: 'rgba(139, 92, 246, 0.2)',
        iconBg: 'rgba(139, 92, 246, 0.15)',
        color: 'var(--purple-400)',
    },
};

export default function StatsCard({ icon, label, value, variant = 'emerald', suffix = '', trend = null, className = '' }) {
    const valueRef = useRef(null);

    useEffect(() => {
        if (valueRef.current && typeof value === 'number') {
            const el = valueRef.current;
            const duration = 1200;
            const start = performance.now();
            const end = value;

            const animate = (now) => {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.round(eased * end) + suffix;
                if (progress < 1) requestAnimationFrame(animate);
            };

            requestAnimationFrame(animate);
        }
    }, [value, suffix]);

    const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.emerald;

    return (
        <div
            className={`stats-card glass-card ${className}`}
            style={{
                background: styles.gradient,
                borderColor: styles.border,
            }}
        >
            <div className="stats-card-header">
                <div className="stats-card-icon" style={{ background: styles.iconBg }}>
                    <span>{icon}</span>
                </div>
                {trend !== null && (
                    <span className={`stats-card-trend ${trend >= 0 ? 'trend-up' : 'trend-down'}`}>
                        {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
                    </span>
                )}
            </div>
            <div className="stats-card-value" ref={valueRef}>
                {typeof value === 'number' ? '0' : value}{suffix}
            </div>
            <div className="stats-card-label">{label}</div>

            <style>{`
        .stats-card {
          position: relative;
          overflow: hidden;
          padding: var(--space-lg);
        }
        .stats-card::after {
          content: '';
          position: absolute;
          top: -50%;
          right: -30%;
          width: 120px;
          height: 120px;
          background: ${styles.iconBg};
          border-radius: 50%;
          filter: blur(40px);
          opacity: 0.5;
          pointer-events: none;
        }
        .stats-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-md);
        }
        .stats-card-icon {
          width: 42px;
          height: 42px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
        }
        .stats-card-trend {
          font-size: 0.8rem;
          font-weight: 600;
          padding: 0.15rem 0.5rem;
          border-radius: var(--radius-full);
        }
        .trend-up {
          color: var(--emerald-400);
          background: rgba(16, 185, 129, 0.1);
        }
        .trend-down {
          color: var(--crimson-400);
          background: rgba(239, 68, 68, 0.1);
        }
        .stats-card-value {
          font-family: var(--font-heading);
          font-size: 2rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 0.15rem;
          position: relative;
          z-index: 1;
        }
        .stats-card-label {
          font-size: 0.82rem;
          color: var(--text-muted);
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          position: relative;
          z-index: 1;
        }
      `}</style>
        </div>
    );
}
