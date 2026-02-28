import { useState, useMemo, useCallback, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const MOCK_HOTSPOTS = [
    { wardId: 'ward-1', wardName: 'Vilakkuthoon', riskScore: 88, riskLevel: 'CRITICAL', factors: ['28 reports in 30 days', 'High unresolved ratio', 'Friday surge pattern'], forecastHours: 24, location: [9.916, 78.125] },
    { wardId: 'ward-10', wardName: 'Thirunagar', riskScore: 82, riskLevel: 'CRITICAL', factors: ['22 reports in 30 days', 'Monsoon season — drainage risk'], forecastHours: 24, location: [9.882, 78.056] },
    { wardId: 'ward-4', wardName: 'Goripalayam', riskScore: 71, riskLevel: 'HIGH', factors: ['16 reports in 30 days', 'Sunday Market'], forecastHours: 24, location: [9.932, 78.132] },
    { wardId: 'ward-8', wardName: 'Simmakkal', riskScore: 63, riskLevel: 'HIGH', factors: ['High unresolved ratio', 'Friday surge pattern'], forecastHours: 24, location: [9.927, 78.117] },
    { wardId: 'ward-6', wardName: 'Sellur', riskScore: 52, riskLevel: 'MEDIUM', factors: ['Normal baseline', 'Moderate open issues'], forecastHours: 24, location: [9.940, 78.115] },
    { wardId: 'ward-2', wardName: 'Tallakulam', riskScore: 45, riskLevel: 'MEDIUM', factors: ['Normal baseline'], forecastHours: 24, location: [9.939, 78.139] },
    { wardId: 'ward-7', wardName: 'Anna Nagar', riskScore: 38, riskLevel: 'LOW', factors: ['Normal baseline'], forecastHours: 24, location: [9.930, 78.157] },
    { wardId: 'ward-3', wardName: 'Teppakulam', riskScore: 25, riskLevel: 'LOW', factors: ['Normal baseline'], forecastHours: 24, location: [9.915, 78.148] },
    { wardId: 'ward-5', wardName: 'KK Nagar', riskScore: 18, riskLevel: 'LOW', factors: ['Normal baseline'], forecastHours: 24, location: [9.935, 78.150] },
];

const RISK_CONFIG = {
    CRITICAL: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', icon: '🔴', glow: '0 0 20px rgba(239,68,68,0.3)' },
    HIGH: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', icon: '🟠', glow: '0 0 16px rgba(245,158,11,0.25)' },
    MEDIUM: { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.25)', icon: '🔵', glow: 'none' },
    LOW: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)', icon: '🟢', glow: 'none' },
};

const EVENTS = [
    { name: 'Chithirai Thiruvizha', period: 'April', icon: '🎉', active: false },
    { name: 'Pongal', period: 'January', icon: '🏺', active: false },
    { name: 'Friday Market', period: 'Every Friday', icon: '🏪', active: new Date().getDay() === 5 },
    { name: 'Sunday Market', period: 'Every Sunday', icon: '🛒', active: new Date().getDay() === 0 },
    { name: 'Deepavali', period: 'Oct–Nov', icon: '🪔', active: false },
    { name: 'Aadi Perukku', period: 'Jul–Aug', icon: '🌊', active: false },
];

export default function PredictiveMap() {
    const [selectedHotspot, setSelectedHotspot] = useState(null);
    const [riskFilter, setRiskFilter] = useState('ALL');

    const now = new Date();
    const month = now.getMonth() + 1;
    const isMonsoon = month >= 6 && month <= 11;

    const filtered = useMemo(() => {
        if (riskFilter === 'ALL') return MOCK_HOTSPOTS;
        return MOCK_HOTSPOTS.filter((h) => h.riskLevel === riskFilter);
    }, [riskFilter]);

    const criticalCount = MOCK_HOTSPOTS.filter((h) => h.riskLevel === 'CRITICAL').length;
    const highCount = MOCK_HOTSPOTS.filter((h) => h.riskLevel === 'HIGH').length;

    const createMapIcon = useCallback((h, isSelected) => {
        const config = RISK_CONFIG[h.riskLevel];

        // Define marker pulsing animation html if critical
        const pulseHtml = h.riskLevel === 'CRITICAL' ?
            `<div class="pred-critical-pulse" style="--pulse-color: ${config.color};"></div>` : '';

        return L.divIcon({
            className: 'custom-leaflet-icon',
            html: `
                <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
                    ${pulseHtml}
                    <div class="pred-marker ${isSelected ? 'pred-marker-selected' : ''}" style="--m-color: ${config.color}; --m-bg: ${config.bg};">
                        <span class="pred-marker-label">${h.wardName}</span>
                        <span class="pred-marker-score">${h.riskScore}</span>
                    </div>
                </div>
            `,
            iconSize: [80, 24],
            iconAnchor: [40, 12]
        });
    }, []);

    return (
        <div className="page-container">
            <div className="page-header animate-fade-in">
                <h1>Predictive Hotspot Map 🔮</h1>
                <p>AI-generated 24-hour risk forecast for Madurai wards</p>
            </div>

            {/* Alert Banner */}
            {criticalCount > 0 && (
                <div className="pred-alert animate-slide-up">
                    <span className="pred-alert-icon">⚠️</span>
                    <div>
                        <strong>{criticalCount} Critical</strong> and <strong>{highCount} High</strong> risk zones detected for the next 24 hours
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                        Updated: {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
            )}

            <div className="pred-layout">
                {/* Left: Map + Hotspots */}
                <div className="pred-main">
                    {/* Risk Filter */}
                    <div style={{ display: 'flex', gap: 'var(--space-xs)', marginBottom: 'var(--space-md)', flexWrap: 'wrap' }}>
                        {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((r) => (
                            <button
                                key={r}
                                className={`map-filter-btn ${riskFilter === r ? 'map-filter-active' : ''}`}
                                onClick={() => setRiskFilter(r)}
                                style={r !== 'ALL' ? { borderColor: RISK_CONFIG[r]?.border } : {}}
                            >
                                {r === 'ALL' ? '📊 All' : `${RISK_CONFIG[r].icon} ${r.charAt(0) + r.slice(1).toLowerCase()}`}
                            </button>
                        ))}
                        <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {filtered.length} zones
                        </span>
                    </div>

                    {/* Map Visualization */}
                    <div className="pred-map" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                        <MapContainer center={[9.92, 78.13]} zoom={13} style={{ width: '100%', height: '100%', background: '#0f172a' }}>
                            <TileLayer
                                attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                            />

                            {filtered.map((h) => {
                                const config = RISK_CONFIG[h.riskLevel];
                                const isSelected = selectedHotspot?.wardId === h.wardId;
                                const size = h.riskScore > 70 ? 600 : h.riskScore > 50 ? 400 : 200; // Radius in meters

                                // Hex to rgb for fill opacity
                                const hexToRgb = (hex) => {
                                    const r = parseInt(hex.slice(1, 3), 16);
                                    const g = parseInt(hex.slice(3, 5), 16);
                                    const b = parseInt(hex.slice(5, 7), 16);
                                    return `${r}, ${g}, ${b}`;
                                };

                                return (
                                    <div key={h.wardId}>
                                        {/* Underlying geographical heat circle */}
                                        <Circle
                                            center={h.location}
                                            radius={size}
                                            pathOptions={{
                                                color: 'transparent',
                                                fillColor: config.color,
                                                fillOpacity: h.riskLevel === 'CRITICAL' ? 0.3 : 0.15
                                            }}
                                        />

                                        <Marker
                                            position={h.location}
                                            icon={createMapIcon(h, isSelected)}
                                            eventHandlers={{ click: () => setSelectedHotspot(isSelected ? null : h) }}
                                        >
                                            {/* We can use popup or rely entirely on sidebar interaction. We'll rely on sidebar/cards for now like before. */}
                                        </Marker>
                                    </div>
                                );
                            })}
                        </MapContainer>
                    </div>

                    {/* Hotspot Cards */}
                    <div className="pred-cards">
                        {filtered.map((h, i) => {
                            const config = RISK_CONFIG[h.riskLevel];
                            const isSelected = selectedHotspot?.wardId === h.wardId;
                            return (
                                <div
                                    key={h.wardId}
                                    className={`pred-card ${isSelected ? 'pred-card-selected' : ''}`}
                                    style={{ borderColor: isSelected ? config.color : undefined, animationDelay: `${i * 0.05}s` }}
                                    onClick={() => setSelectedHotspot(isSelected ? null : h)}
                                >
                                    <div className="pred-card-header">
                                        <span className="pred-card-risk" style={{ background: config.bg, color: config.color }}>
                                            {config.icon} {h.riskLevel}
                                        </span>
                                        <span className="pred-card-score" style={{ color: config.color }}>{h.riskScore}</span>
                                    </div>
                                    <div className="pred-card-name">{h.wardName}</div>
                                    <div className="pred-card-bar">
                                        <div className="pred-card-bar-fill" style={{ width: `${h.riskScore}%`, background: config.color }} />
                                    </div>
                                    <div className="pred-card-factors">
                                        {h.factors.slice(0, 2).map((f, j) => (
                                            <span key={j} className="pred-factor-tag">{f}</span>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right: Sidebar */}
                <div className="pred-sidebar">
                    {/* Weather Card */}
                    <div className="pred-widget animate-slide-up">
                        <h4>🌤️ Weather Risk</h4>
                        <div className="pred-weather">
                            <div className="pred-weather-main">
                                <span style={{ fontSize: '2.5rem' }}>{isMonsoon ? '🌧️' : '☀️'}</span>
                                <div>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{isMonsoon ? '28°C' : '35°C'}</div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                        {isMonsoon ? 'Monsoon Season' : 'Dry Season'}
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-sm)', marginTop: 'var(--space-md)' }}>
                                <div className="pred-weather-stat">
                                    <span className="pred-weather-label">Humidity</span>
                                    <span>{isMonsoon ? '85%' : '55%'}</span>
                                </div>
                                <div className="pred-weather-stat">
                                    <span className="pred-weather-label">Risk Level</span>
                                    <span style={{ color: isMonsoon ? 'var(--crimson-400)' : 'var(--emerald-400)', fontWeight: 600 }}>
                                        {isMonsoon ? 'HIGH' : 'LOW'}
                                    </span>
                                </div>
                            </div>
                            {isMonsoon && (
                                <div style={{ marginTop: 'var(--space-sm)', padding: 'var(--space-sm)', background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-sm)', fontSize: '0.78rem', color: 'var(--crimson-400)' }}>
                                    ⚠️ Increased drainage & overflow risk
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Event Calendar */}
                    <div className="pred-widget animate-slide-up stagger-2">
                        <h4>📅 Event Calendar</h4>
                        <div className="pred-events">
                            {EVENTS.map((e) => (
                                <div key={e.name} className={`pred-event ${e.active ? 'pred-event-active' : ''}`}>
                                    <span style={{ fontSize: '1.2rem' }}>{e.icon}</span>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 500, fontSize: '0.85rem' }}>{e.name}</div>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{e.period}</div>
                                    </div>
                                    {e.active && <span className="pred-event-badge">ACTIVE</span>}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Risk Legend */}
                    <div className="pred-widget animate-slide-up stagger-3">
                        <h4>📊 Risk Legend</h4>
                        <div className="pred-legend">
                            {Object.entries(RISK_CONFIG).map(([level, config]) => (
                                <div key={level} className="pred-legend-item">
                                    <span style={{ color: config.color }}>{config.icon}</span>
                                    <span style={{ flex: 1, fontSize: '0.82rem' }}>{level.charAt(0) + level.slice(1).toLowerCase()}</span>
                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                        {level === 'CRITICAL' ? '80-100' : level === 'HIGH' ? '60-79' : level === 'MEDIUM' ? '40-59' : '0-39'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Model Info */}
                    <div className="pred-widget animate-slide-up stagger-4">
                        <h4>🧠 Model Info</h4>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                            Weighted linear model using: historical frequency (30d), unresolved ratio, day-of-week patterns, Madurai festival calendar, and monsoon risk multipliers.
                        </div>
                        <div style={{ marginTop: 'var(--space-sm)', display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            <span>Forecast: 24 hours</span>
                            <span>Refresh: Daily 2:00 AM</span>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
        .pred-alert {
          display: flex; align-items: center; gap: var(--space-md);
          padding: var(--space-md) var(--space-lg); margin-bottom: var(--space-xl);
          background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: var(--radius-lg); color: var(--crimson-400); font-size: 0.88rem;
        }
        .pred-alert-icon { font-size: 1.3rem; }
        .pred-layout {
          display: grid; grid-template-columns: 1fr 300px; gap: var(--space-xl);
        }
        .pred-map {
          position: relative; height: 380px; width: 100%;
          margin-bottom: var(--space-lg);
        }
        .pred-critical-pulse {
          position: absolute; top: 50%; left: 50%; width: 100px; height: 100px; 
          border-radius: 50%; pointer-events: none;
          background: radial-gradient(circle, var(--pulse-color) 0%, transparent 70%);
          transform: translate(-50%, -50%);
          animation: heatPulse 2s ease-in-out infinite; mix-blend-mode: screen;
        }
        @keyframes heatPulse {
          0%, 100% { opacity: 0.1; transform: translate(-50%, -50%) scale(0.8); }
          50% { opacity: 0.35; transform: translate(-50%, -50%) scale(1.2); }
        }
        .pred-marker {
          background: var(--m-bg); border: 1px solid var(--m-color);
          border-radius: var(--radius-md); padding: 0.25rem 0.5rem;
          cursor: pointer; transition: all var(--transition-fast);
          display: inline-flex; align-items: center; gap: var(--space-xs);
          font-family: var(--font-body); position: relative; z-index: 10;
        }
        .pred-marker:hover { transform: scale(1.1); }
        .pred-marker-selected { transform: scale(1.15); box-shadow: 0 0 16px var(--m-bg); border-width: 2px; }
        .pred-marker-label { font-size: 0.68rem; color: var(--text-secondary); white-space: nowrap; }
        .pred-marker-score { font-size: 0.72rem; font-weight: 700; color: var(--m-color); font-family: var(--font-mono); }
        .pred-cards {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: var(--space-md);
        }
        .pred-card {
          background: var(--bg-glass); backdrop-filter: blur(12px);
          border: 1px solid var(--border-subtle); border-radius: var(--radius-md);
          padding: var(--space-md); cursor: pointer; transition: all var(--transition-base);
          animation: fadeIn 0.4s ease-out both;
        }
        .pred-card:hover { transform: translateY(-2px); border-color: var(--border-default); }
        .pred-card-selected { background: var(--bg-elevated); }
        .pred-card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-xs); }
        .pred-card-risk { padding: 0.12rem 0.4rem; border-radius: var(--radius-full); font-size: 0.65rem; font-weight: 700; }
        .pred-card-score { font-size: 1.3rem; font-weight: 800; font-family: var(--font-mono); }
        .pred-card-name { font-weight: 600; font-size: 0.92rem; margin-bottom: var(--space-xs); }
        .pred-card-bar { height: 3px; background: var(--bg-surface); border-radius: var(--radius-full); overflow: hidden; margin-bottom: var(--space-sm); }
        .pred-card-bar-fill { height: 100%; border-radius: var(--radius-full); transition: width 0.8s ease; }
        .pred-card-factors { display: flex; flex-wrap: wrap; gap: 0.2rem; }
        .pred-factor-tag {
          font-size: 0.65rem; color: var(--text-muted); padding: 0.1rem 0.35rem;
          background: var(--bg-elevated); border-radius: var(--radius-sm);
        }
        .pred-sidebar { display: flex; flex-direction: column; gap: var(--space-lg); }
        .pred-widget {
          background: var(--bg-glass); backdrop-filter: blur(12px);
          border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);
          padding: var(--space-md);
        }
        .pred-widget h4 { margin: 0 0 var(--space-md); font-size: 0.9rem; }
        .pred-weather-main { display: flex; align-items: center; gap: var(--space-md); }
        .pred-weather-stat {
          display: flex; flex-direction: column; font-size: 0.82rem;
          padding: var(--space-sm); background: var(--bg-elevated); border-radius: var(--radius-sm);
        }
        .pred-weather-label { font-size: 0.68rem; color: var(--text-muted); margin-bottom: 0.1rem; }
        .pred-events { display: flex; flex-direction: column; gap: var(--space-xs); }
        .pred-event {
          display: flex; align-items: center; gap: var(--space-sm);
          padding: var(--space-sm); border-radius: var(--radius-sm);
          transition: background var(--transition-fast);
        }
        .pred-event:hover { background: var(--bg-elevated); }
        .pred-event-active { background: rgba(16,185,129,0.08); }
        .pred-event-badge {
          font-size: 0.6rem; font-weight: 700; color: var(--emerald-400);
          padding: 0.1rem 0.3rem; background: rgba(16,185,129,0.15);
          border-radius: var(--radius-full);
        }
        .pred-legend { display: flex; flex-direction: column; gap: var(--space-xs); }
        .pred-legend-item { display: flex; align-items: center; gap: var(--space-sm); }
        
        /* Leaflet Overrides */
        .leaflet-container { font-family: var(--font-body); }
        .leaflet-control-zoom a {
            background-color: var(--bg-surface) !important;
            color: var(--text-secondary) !important;
            border-color: var(--border-subtle) !important;
        }
        .leaflet-control-zoom a:hover {
            color: var(--text-primary) !important;
            background-color: var(--bg-elevated) !important;
        }
        .custom-leaflet-icon { background: none; border: none; }

        @media (max-width: 1024px) {
          .pred-layout { grid-template-columns: 1fr; }
          .pred-sidebar { flex-direction: row; flex-wrap: wrap; }
          .pred-widget { flex: 1; min-width: 200px; }
        }
        @media (max-width: 768px) {
          .pred-cards { grid-template-columns: 1fr; }
          .pred-sidebar { flex-direction: column; }
        }
      `}</style>
        </div>
    );
}
