import { useState, useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import StatsCard from '../components/StatsCard';
import StatusBadge from '../components/StatusBadge';

/* ── Mock Data ──────────────────────────────────────────── */
const MOCK_SYSTEM = {
    totalReports: 1247, totalResolved: 1089, totalWorkers: 52, totalCitizens: 3841,
    avgResolution: 38, todayReports: 24, todayResolved: 19, systemUptime: 99.7,
};

const MOCK_WEEKLY = [
    { day: 'Mon', reports: 32, resolved: 28 },
    { day: 'Tue', reports: 28, resolved: 25 },
    { day: 'Wed', reports: 35, resolved: 30 },
    { day: 'Thu', reports: 22, resolved: 22 },
    { day: 'Fri', reports: 41, resolved: 35 },
    { day: 'Sat', reports: 18, resolved: 16 },
    { day: 'Sun', reports: 15, resolved: 14 },
];

const MOCK_WORKERS = [
    { id: 'W-001', name: 'Karthik Selvam', ward: 'Ward 5', score: 92, resolved: 45, active: true, avgTime: 28 },
    { id: 'W-002', name: 'Anand Kumar', ward: 'Ward 3', score: 87, resolved: 38, active: true, avgTime: 32 },
    { id: 'W-003', name: 'Murugan R.', ward: 'Ward 7', score: 78, resolved: 30, active: false, avgTime: 40 },
    { id: 'W-004', name: 'Deepa S.', ward: 'Ward 2', score: 85, resolved: 35, active: true, avgTime: 34 },
    { id: 'W-005', name: 'Raj P.', ward: 'Ward 8', score: 71, resolved: 25, active: true, avgTime: 45 },
    { id: 'W-006', name: 'Lakshmi V.', ward: 'Ward 4', score: 65, resolved: 20, active: false, avgTime: 52 },
    { id: 'W-007', name: 'Senthil M.', ward: 'Ward 6', score: 80, resolved: 33, active: true, avgTime: 36 },
];

const INITIAL_REPORTS = [
    { id: 'RPT-048', reporter: 'Citizen #412', category: 'Hazardous', ward: 'Ward 4', status: 'PENDING', date: '10 min ago', priority: 'HIGH' },
    { id: 'RPT-047', reporter: 'Citizen #388', category: 'Plastic', ward: 'Ward 5', status: 'ASSIGNED', date: '25 min ago', priority: 'MEDIUM' },
    { id: 'RPT-046', reporter: 'Citizen #201', category: 'Organic', ward: 'Ward 7', status: 'PENDING', date: '40 min ago', priority: 'LOW' },
    { id: 'RPT-045', reporter: 'Citizen #155', category: 'Construction', ward: 'Ward 3', status: 'ASSIGNED', date: '1 hour ago', priority: 'MEDIUM' },
    { id: 'RPT-044', reporter: 'Citizen #302', category: 'Plastic', ward: 'Ward 2', status: 'RESOLVED', date: '2 hours ago', priority: 'LOW' },
    { id: 'RPT-043', reporter: 'Citizen #189', category: 'Electronic', ward: 'Ward 8', status: 'RESOLVED', date: '3 hours ago', priority: 'HIGH' },
    { id: 'RPT-042', reporter: 'Citizen #456', category: 'Hazardous', ward: 'Ward 5', status: 'REJECTED', date: '4 hours ago', priority: 'LOW' },
    { id: 'RPT-041', reporter: 'Citizen #267', category: 'Organic', ward: 'Ward 6', status: 'RESOLVED', date: '5 hours ago', priority: 'MEDIUM' },
];

const CATEGORY_DIST = [
    { name: 'Plastic', pct: 35, color: '#3b82f6' },
    { name: 'Organic', pct: 25, color: '#10b981' },
    { name: 'Construction', pct: 18, color: '#f59e0b' },
    { name: 'Hazardous', pct: 12, color: '#ef4444' },
    { name: 'Electronic', pct: 7, color: '#8b5cf6' },
    { name: 'Other', pct: 3, color: '#6b7280' },
];

/* ── Component ──────────────────────────────────────────── */
export default function AdminDashboard() {
    const { user } = useAuth();
    const [tab, setTab] = useState('overview'); // overview | workers | reports
    const [reportFilter, setReportFilter] = useState('ALL');
    const [reports, setReports] = useState(INITIAL_REPORTS);

    const maxBar = useMemo(() => Math.max(...MOCK_WEEKLY.map((d) => d.reports)), []);

    const handleAssign = useCallback((id) => {
        setReports((prev) => prev.map((r) => r.id === id ? { ...r, status: 'ASSIGNED' } : r));
    }, []);

    const filteredReports = useMemo(() => {
        if (reportFilter === 'ALL') return reports;
        return reports.filter((r) => r.status === reportFilter);
    }, [reportFilter, reports]);

    const donutChartPaths = useMemo(() => {
        let offset = 0;
        return CATEGORY_DIST.map((cat) => {
            const circumference = 2 * Math.PI * 50;
            const dash = (cat.pct / 100) * circumference;
            const gap = circumference - dash;
            const rotation = (offset / 100) * 360 - 90;
            offset += cat.pct;
            return (
                <circle
                    key={cat.name} r="50" cx="60" cy="60" fill="none"
                    stroke={cat.color} strokeWidth="14"
                    strokeDasharray={`${dash} ${gap}`}
                    transform={`rotate(${rotation} 60 60)`}
                    style={{ transition: 'stroke-dasharray 0.8s ease' }}
                />
            );
        });
    }, []);

    return (
        <div className="page-container">
            <div className="page-header animate-fade-in">
                <h1>Admin Console ⚙️</h1>
                <p>System-wide analytics and management</p>
            </div>

            {/* Tabs */}
            <div className="admin-tabs animate-slide-up">
                {[
                    { key: 'overview', label: '📊 Overview' },
                    { key: 'workers', label: '👷 Workers' },
                    { key: 'reports', label: '📋 Reports' },
                ].map((t) => (
                    <button key={t.key} className={`admin-tab ${tab === t.key ? 'admin-tab-active' : ''}`} onClick={() => setTab(t.key)}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* ─── OVERVIEW TAB ─── */}
            {tab === 'overview' && (
                <>
                    {/* Stats */}
                    <div className="grid-4" style={{ marginBottom: 'var(--space-xl)' }}>
                        {[
                            { icon: '📋', label: 'Total Reports', value: MOCK_SYSTEM.totalReports, variant: 'teal', trend: 12 },
                            { icon: '✅', label: 'Resolved', value: MOCK_SYSTEM.totalResolved, variant: 'emerald', trend: 8 },
                            { icon: '👷', label: 'Workers', value: MOCK_SYSTEM.totalWorkers, variant: 'blue' },
                            { icon: '👥', label: 'Citizens', value: MOCK_SYSTEM.totalCitizens, variant: 'purple', trend: 15 },
                        ].map((s, i) => (
                            <div key={s.label} className="animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
                                <StatsCard {...s} />
                            </div>
                        ))}
                    </div>

                    <div className="admin-grid">
                        {/* Weekly Chart */}
                        <div className="glass-card-static animate-slide-up stagger-2">
                            <h3 style={{ marginBottom: 'var(--space-lg)' }}>📈 Weekly Activity</h3>
                            <div className="chart-container">
                                {MOCK_WEEKLY.map((d) => (
                                    <div key={d.day} className="chart-col">
                                        <div className="chart-bars">
                                            <div className="chart-bar chart-bar-reports" style={{ height: `${(d.reports / maxBar) * 100}%` }}>
                                                <span className="chart-tooltip">{d.reports}</span>
                                            </div>
                                            <div className="chart-bar chart-bar-resolved" style={{ height: `${(d.resolved / maxBar) * 100}%` }}>
                                                <span className="chart-tooltip">{d.resolved}</span>
                                            </div>
                                        </div>
                                        <span className="chart-label">{d.day}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="chart-legend">
                                <span className="chart-legend-item"><span className="legend-dot" style={{ background: 'var(--blue-400)' }} /> Reports</span>
                                <span className="chart-legend-item"><span className="legend-dot" style={{ background: 'var(--emerald-400)' }} /> Resolved</span>
                            </div>
                        </div>

                        {/* Category Distribution */}
                        <div className="glass-card-static animate-slide-up stagger-3">
                            <h3 style={{ marginBottom: 'var(--space-lg)' }}>🗑️ Waste Categories</h3>
                            <div className="cat-chart">
                                <div className="cat-donut">
                                    <svg viewBox="0 0 120 120" className="donut-svg">
                                        {donutChartPaths}
                                        <text x="60" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="16" fontWeight="700" fontFamily="var(--font-mono)">
                                            {MOCK_SYSTEM.totalReports}
                                        </text>
                                        <text x="60" y="72" textAnchor="middle" fill="var(--text-muted)" fontSize="8">
                                            total
                                        </text>
                                    </svg>
                                </div>
                                <div className="cat-legend">
                                    {CATEGORY_DIST.map((cat) => (
                                        <div key={cat.name} className="cat-legend-item">
                                            <span className="legend-dot" style={{ background: cat.color }} />
                                            <span style={{ flex: 1, fontSize: '0.82rem' }}>{cat.name}</span>
                                            <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{cat.pct}%</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* System Health */}
                    <div className="glass-card-static animate-slide-up stagger-4" style={{ marginTop: 'var(--space-xl)' }}>
                        <h3 style={{ marginBottom: 'var(--space-lg)' }}>🖥️ System Health</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-lg)' }}>
                            {[
                                { label: 'Uptime', value: `${MOCK_SYSTEM.systemUptime}%`, color: 'var(--emerald-400)' },
                                { label: 'Avg Resolution', value: `${MOCK_SYSTEM.avgResolution}m`, color: 'var(--blue-400)' },
                                { label: 'Today Reports', value: MOCK_SYSTEM.todayReports, color: 'var(--amber-400)' },
                                { label: 'Today Resolved', value: MOCK_SYSTEM.todayResolved, color: 'var(--teal-400)' },
                            ].map((s) => (
                                <div key={s.label} style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.6rem', fontWeight: 700, color: s.color, fontFamily: 'var(--font-mono)' }}>{s.value}</div>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}

            {/* ─── WORKERS TAB ─── */}
            {tab === 'workers' && (
                <div className="animate-fade-in">
                    <div className="flex-between" style={{ marginBottom: 'var(--space-lg)' }}>
                        <h3>👷 Worker Management ({MOCK_WORKERS.length})</h3>
                        <button className="btn btn-primary btn-sm">+ Add Worker</button>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Ward</th>
                                    <th>Score</th>
                                    <th>Resolved</th>
                                    <th>Avg Time</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {MOCK_WORKERS.map((w, i) => (
                                    <tr key={w.id} style={{ animationDelay: `${i * 0.04}s` }}>
                                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--teal-400)' }}>{w.id}</td>
                                        <td style={{ fontWeight: 600 }}>{w.name}</td>
                                        <td>{w.ward}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                                <span style={{
                                                    fontWeight: 700, fontFamily: 'var(--font-mono)',
                                                    color: w.score >= 80 ? 'var(--emerald-400)' : w.score >= 60 ? 'var(--amber-400)' : 'var(--crimson-400)'
                                                }}>{w.score}</span>
                                                <div style={{ width: '50px', height: '3px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                                                    <div style={{
                                                        width: `${w.score}%`, height: '100%', borderRadius: 'var(--radius-full)',
                                                        background: w.score >= 80 ? 'var(--emerald-400)' : w.score >= 60 ? 'var(--amber-400)' : 'var(--crimson-400)',
                                                    }} />
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ color: 'var(--emerald-400)' }}>{w.resolved}</td>
                                        <td style={{
                                            color: w.avgTime <= 35 ? 'var(--emerald-400)' : w.avgTime <= 45 ? 'var(--amber-400)' : 'var(--crimson-400)'
                                        }}>{w.avgTime}m</td>
                                        <td>
                                            <span className={`admin-status ${w.active ? 'admin-status-on' : 'admin-status-off'}`}>
                                                {w.active ? '● Active' : '○ Offline'}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                                                <button className="btn btn-ghost btn-sm">📝</button>
                                                <button className="btn btn-ghost btn-sm">📍</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ─── REPORTS TAB ─── */}
            {tab === 'reports' && (
                <div className="animate-fade-in">
                    <div className="flex-between" style={{ marginBottom: 'var(--space-md)' }}>
                        <h3>📋 Report Management</h3>
                        <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                            {['ALL', 'PENDING', 'ASSIGNED', 'RESOLVED', 'REJECTED'].map((f) => (
                                <button key={f} className={`map-filter-btn ${reportFilter === f ? 'map-filter-active' : ''}`} onClick={() => setReportFilter(f)}>
                                    {f === 'ALL' ? '📊 All' : f.charAt(0) + f.slice(1).toLowerCase()}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Reporter</th>
                                    <th>Category</th>
                                    <th>Ward</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Time</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredReports.map((r, i) => (
                                    <tr key={r.id} style={{ animationDelay: `${i * 0.04}s` }}>
                                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--teal-400)' }}>{r.id}</td>
                                        <td>{r.reporter}</td>
                                        <td>{r.category}</td>
                                        <td>{r.ward}</td>
                                        <td>
                                            <span className={`admin-priority admin-priority-${r.priority.toLowerCase()}`}>
                                                {r.priority === 'HIGH' ? '🔴' : r.priority === 'MEDIUM' ? '🟡' : '🟢'} {r.priority}
                                            </span>
                                        </td>
                                        <td><StatusBadge status={r.status} /></td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{r.date}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                                                {r.status === 'PENDING' && <button className="btn btn-primary btn-sm" onClick={() => handleAssign(r.id)}>Assign</button>}
                                                <button className="btn btn-ghost btn-sm">👁️</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <style>{`
        .admin-tabs {
          display: flex; gap: 0; margin-bottom: var(--space-xl);
          border-bottom: 1px solid var(--border-subtle);
        }
        .admin-tab {
          padding: var(--space-md) var(--space-lg); background: none; border: none;
          color: var(--text-muted); font-weight: 500; cursor: pointer;
          border-bottom: 2px solid transparent; transition: all var(--transition-fast);
          font-family: var(--font-body); font-size: 0.9rem;
        }
        .admin-tab:hover { color: var(--text-secondary); }
        .admin-tab-active { color: var(--emerald-400); border-bottom-color: var(--emerald-400); }
        .admin-grid {
          display: grid; grid-template-columns: 1.2fr 1fr; gap: var(--space-xl);
        }

        /* Bar Chart */
        .chart-container {
          display: flex; align-items: flex-end; gap: var(--space-md);
          height: 180px; padding-bottom: var(--space-md);
          border-bottom: 1px solid var(--border-subtle);
        }
        .chart-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: var(--space-xs); height: 100%; }
        .chart-bars { flex: 1; display: flex; gap: 3px; align-items: flex-end; width: 100%; }
        .chart-bar {
          flex: 1; border-radius: var(--radius-sm) var(--radius-sm) 0 0;
          position: relative; cursor: pointer; min-height: 4px;
          transition: height 0.6s ease;
        }
        .chart-bar-reports { background: var(--blue-400); opacity: 0.8; }
        .chart-bar-resolved { background: var(--emerald-400); opacity: 0.8; }
        .chart-bar:hover { opacity: 1; }
        .chart-bar:hover .chart-tooltip { opacity: 1; transform: translateX(-50%) translateY(0); }
        .chart-tooltip {
          position: absolute; top: -24px; left: 50%; transform: translateX(-50%) translateY(4px);
          font-size: 0.65rem; font-weight: 700; color: var(--text-primary);
          background: var(--bg-elevated); padding: 0.1rem 0.3rem;
          border-radius: var(--radius-sm); opacity: 0; transition: all var(--transition-fast);
          pointer-events: none; white-space: nowrap;
        }
        .chart-label { font-size: 0.7rem; color: var(--text-muted); }
        .chart-legend { display: flex; gap: var(--space-lg); margin-top: var(--space-md); justify-content: center; }
        .chart-legend-item { display: flex; align-items: center; gap: var(--space-xs); font-size: 0.78rem; color: var(--text-muted); }
        .legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

        /* Donut Chart */
        .cat-chart { display: flex; align-items: center; gap: var(--space-xl); }
        .cat-donut { width: 140px; height: 140px; flex-shrink: 0; }
        .donut-svg { width: 100%; height: 100%; }
        .cat-legend { flex: 1; display: flex; flex-direction: column; gap: var(--space-xs); }
        .cat-legend-item { display: flex; align-items: center; gap: var(--space-sm); }

        /* Worker/Report table styles */
        .admin-status { font-size: 0.78rem; font-weight: 500; }
        .admin-status-on { color: var(--emerald-400); }
        .admin-status-off { color: var(--text-muted); }
        .admin-priority {
          font-size: 0.72rem; font-weight: 600; padding: 0.15rem 0.4rem;
          border-radius: var(--radius-full);
        }
        .admin-priority-high { background: rgba(239,68,68,0.1); color: var(--crimson-400); }
        .admin-priority-medium { background: rgba(245,158,11,0.1); color: var(--amber-400); }
        .admin-priority-low { background: rgba(16,185,129,0.1); color: var(--emerald-400); }

        @media (max-width: 1024px) { .admin-grid { grid-template-columns: 1fr; } }
        @media (max-width: 768px) {
          .chart-container { height: 140px; }
          div[style*="repeat(4, 1fr)"] { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
        </div>
    );
}
