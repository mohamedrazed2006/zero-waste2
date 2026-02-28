import { useState, useMemo } from 'react';

const MOCK_WARDS = [
    { id: 'ward-5', name: 'KK Nagar', healthScore: 92, totalResolvedIssues: 156, totalOpenIssues: 4, avgResolutionMin: 28, trend: 5, workerCount: 8 },
    { id: 'ward-3', name: 'Teppakulam', healthScore: 87, totalResolvedIssues: 142, totalOpenIssues: 7, avgResolutionMin: 32, trend: 3, workerCount: 6 },
    { id: 'ward-7', name: 'Anna Nagar', healthScore: 81, totalResolvedIssues: 128, totalOpenIssues: 9, avgResolutionMin: 38, trend: -2, workerCount: 7 },
    { id: 'ward-2', name: 'Tallakulam', healthScore: 76, totalResolvedIssues: 110, totalOpenIssues: 12, avgResolutionMin: 41, trend: 1, workerCount: 5 },
    { id: 'ward-6', name: 'Sellur', healthScore: 73, totalResolvedIssues: 98, totalOpenIssues: 11, avgResolutionMin: 44, trend: -4, workerCount: 5 },
    { id: 'ward-8', name: 'Simmakkal', healthScore: 69, totalResolvedIssues: 95, totalOpenIssues: 14, avgResolutionMin: 48, trend: 2, workerCount: 4 },
    { id: 'ward-4', name: 'Goripalayam', healthScore: 65, totalResolvedIssues: 80, totalOpenIssues: 16, avgResolutionMin: 52, trend: -1, workerCount: 4 },
    { id: 'ward-1', name: 'Vilakkuthoon', healthScore: 58, totalResolvedIssues: 72, totalOpenIssues: 20, avgResolutionMin: 58, trend: -6, workerCount: 3 },
    { id: 'ward-12', name: 'Palanganatham', healthScore: 54, totalResolvedIssues: 65, totalOpenIssues: 22, avgResolutionMin: 62, trend: 0, workerCount: 3 },
    { id: 'ward-10', name: 'Thirunagar', healthScore: 47, totalResolvedIssues: 50, totalOpenIssues: 28, avgResolutionMin: 70, trend: -8, workerCount: 2 },
];

const MEDALS = ['🥇', '🥈', '🥉'];
const PODIUM_POSITIONS = [1, 0, 2]; // Display order: 2nd, 1st, 3rd

export default function Leaderboard() {
    const [selectedWard, setSelectedWard] = useState(null);
    const [sortBy, setSortBy] = useState('healthScore');
    const [timeRange, setTimeRange] = useState('week');

    const sortedWards = useMemo(() => {
        const sorted = [...MOCK_WARDS].sort((a, b) => {
            if (sortBy === 'healthScore') return b.healthScore - a.healthScore;
            if (sortBy === 'resolved') return b.totalResolvedIssues - a.totalResolvedIssues;
            if (sortBy === 'speed') return a.avgResolutionMin - b.avgResolutionMin;
            return 0;
        });
        sorted.forEach((w, i) => { w.rank = i + 1; });
        return sorted;
    }, [sortBy]);

    const top3 = sortedWards.slice(0, 3);
    const rest = sortedWards.slice(3);

    return (
        <div className="page-container">
            <div className="page-header animate-fade-in">
                <h1>Ward Leaderboard 🏆</h1>
                <p>Real-time cleanliness rankings across Madurai</p>
            </div>

            {/* Controls */}
            <div className="lb-controls animate-slide-up">
                <div className="lb-time-range">
                    {['day', 'week', 'month'].map((t) => (
                        <button key={t} className={`lb-time-btn ${timeRange === t ? 'lb-time-active' : ''}`} onClick={() => setTimeRange(t)}>
                            {t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                    ))}
                </div>
                <div className="lb-sort">
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Sort:</span>
                    {[
                        { key: 'healthScore', label: '🏥 Health' },
                        { key: 'resolved', label: '✅ Resolved' },
                        { key: 'speed', label: '⚡ Speed' },
                    ].map((s) => (
                        <button key={s.key} className={`map-filter-btn ${sortBy === s.key ? 'map-filter-active' : ''}`} onClick={() => setSortBy(s.key)}>
                            {s.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Podium */}
            <div className="lb-podium animate-slide-up stagger-2">
                {PODIUM_POSITIONS.map((pos) => {
                    const ward = top3[pos];
                    if (!ward) return null;
                    const isFirst = pos === 0;
                    return (
                        <div
                            key={ward.id}
                            className={`podium-card ${isFirst ? 'podium-first' : ''}`}
                            onClick={() => setSelectedWard(selectedWard?.id === ward.id ? null : ward)}
                        >
                            <div className="podium-medal">{MEDALS[pos]}</div>
                            <div className="podium-score">{ward.healthScore}</div>
                            <div className="podium-name">{ward.name}</div>
                            <div className="podium-stats">
                                <span>✅ {ward.totalResolvedIssues}</span>
                                <span>⏱ {ward.avgResolutionMin}m</span>
                            </div>
                            <div className={`podium-trend ${ward.trend > 0 ? 'trend-up' : ward.trend < 0 ? 'trend-down' : ''}`}>
                                {ward.trend > 0 ? `↑ ${ward.trend}` : ward.trend < 0 ? `↓ ${Math.abs(ward.trend)}` : '→ 0'}
                            </div>
                            <div className="podium-base" style={{ height: isFirst ? '80px' : pos === 1 ? '60px' : '40px' }} />
                        </div>
                    );
                })}
            </div>

            {/* Rankings Table */}
            <div className="glass-card-static animate-slide-up stagger-3" style={{ marginTop: 'var(--space-xl)' }}>
                <h3 style={{ marginBottom: 'var(--space-lg)' }}>📊 Full Rankings</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Ward</th>
                                <th>Health Score</th>
                                <th>Resolved</th>
                                <th>Open</th>
                                <th>Avg Time</th>
                                <th>Workers</th>
                                <th>Trend</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedWards.map((ward, i) => (
                                <tr
                                    key={ward.id}
                                    onClick={() => setSelectedWard(selectedWard?.id === ward.id ? null : ward)}
                                    className={`lb-row ${selectedWard?.id === ward.id ? 'lb-row-selected' : ''}`}
                                    style={{ cursor: 'pointer', animationDelay: `${i * 0.04}s` }}
                                >
                                    <td>
                                        <span className="lb-rank">{i < 3 ? MEDALS[i] : ward.rank}</span>
                                    </td>
                                    <td style={{ fontWeight: 600 }}>{ward.name}</td>
                                    <td>
                                        <div className="lb-score-cell">
                                            <span className="lb-score-num" style={{
                                                color: ward.healthScore >= 80 ? 'var(--emerald-400)' : ward.healthScore >= 60 ? 'var(--amber-400)' : 'var(--crimson-400)'
                                            }}>
                                                {ward.healthScore}
                                            </span>
                                            <div className="lb-mini-bar">
                                                <div className="lb-mini-bar-fill" style={{
                                                    width: `${ward.healthScore}%`,
                                                    background: ward.healthScore >= 80 ? 'var(--emerald-400)' : ward.healthScore >= 60 ? 'var(--amber-400)' : 'var(--crimson-400)',
                                                }} />
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--emerald-400)' }}>{ward.totalResolvedIssues}</td>
                                    <td style={{ color: ward.totalOpenIssues > 15 ? 'var(--crimson-400)' : 'var(--text-secondary)' }}>
                                        {ward.totalOpenIssues}
                                    </td>
                                    <td>
                                        <span style={{
                                            color: ward.avgResolutionMin <= 35 ? 'var(--emerald-400)' : ward.avgResolutionMin <= 50 ? 'var(--amber-400)' : 'var(--crimson-400)'
                                        }}>
                                            {ward.avgResolutionMin}m
                                        </span>
                                    </td>
                                    <td>{ward.workerCount}</td>
                                    <td>
                                        <span className={`lb-trend ${ward.trend > 0 ? 'trend-up' : ward.trend < 0 ? 'trend-down' : ''}`}>
                                            {ward.trend > 0 ? `↑${ward.trend}` : ward.trend < 0 ? `↓${Math.abs(ward.trend)}` : '—'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Ward Detail Expansion */}
            {selectedWard && (
                <div className="lb-detail animate-scale-in" style={{ marginTop: 'var(--space-lg)' }}>
                    <div className="flex-between" style={{ marginBottom: 'var(--space-lg)' }}>
                        <h3>{selectedWard.name} — Detail View</h3>
                        <button className="btn btn-ghost btn-sm" onClick={() => setSelectedWard(null)}>✕ Close</button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-md)' }}>
                        <div className="lb-detail-stat">
                            <span className="lb-detail-value" style={{ color: 'var(--emerald-400)' }}>{selectedWard.healthScore}</span>
                            <span className="lb-detail-label">Health Score</span>
                            <div className="lb-detail-bar"><div style={{ width: `${selectedWard.healthScore}%`, height: '100%', borderRadius: 'var(--radius-full)', background: 'var(--emerald-400)' }} /></div>
                        </div>
                        <div className="lb-detail-stat">
                            <span className="lb-detail-value" style={{ color: 'var(--teal-400)' }}>{selectedWard.totalResolvedIssues}</span>
                            <span className="lb-detail-label">Resolved</span>
                        </div>
                        <div className="lb-detail-stat">
                            <span className="lb-detail-value" style={{ color: selectedWard.totalOpenIssues > 15 ? 'var(--crimson-400)' : 'var(--amber-400)' }}>
                                {selectedWard.totalOpenIssues}
                            </span>
                            <span className="lb-detail-label">Open Issues</span>
                        </div>
                        <div className="lb-detail-stat">
                            <span className="lb-detail-value" style={{ color: 'var(--blue-400)' }}>{selectedWard.avgResolutionMin}m</span>
                            <span className="lb-detail-label">Avg Resolution</span>
                        </div>
                    </div>

                    {/* Performance breakdown */}
                    <div style={{ marginTop: 'var(--space-lg)' }}>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 'var(--space-sm)' }}>Resolution rate</div>
                        <div className="lb-detail-bar" style={{ height: '8px' }}>
                            <div style={{
                                width: `${(selectedWard.totalResolvedIssues / (selectedWard.totalResolvedIssues + selectedWard.totalOpenIssues) * 100)}%`,
                                height: '100%', borderRadius: 'var(--radius-full)',
                                background: 'linear-gradient(90deg, var(--emerald-500), var(--teal-400))',
                            }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.3rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            <span>{selectedWard.totalResolvedIssues} resolved</span>
                            <span>{Math.round(selectedWard.totalResolvedIssues / (selectedWard.totalResolvedIssues + selectedWard.totalOpenIssues) * 100)}%</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-lg)', flexWrap: 'wrap' }}>
                        <span style={{ padding: '0.2rem 0.6rem', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            👷 {selectedWard.workerCount} workers
                        </span>
                        <span style={{ padding: '0.2rem 0.6rem', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', color: selectedWard.trend > 0 ? 'var(--emerald-400)' : 'var(--crimson-400)' }}>
                            {selectedWard.trend > 0 ? `📈 +${selectedWard.trend} this week` : selectedWard.trend < 0 ? `📉 ${selectedWard.trend} this week` : '➡️ No change'}
                        </span>
                    </div>
                </div>
            )}

            <style>{`
        .lb-controls {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: var(--space-xl); flex-wrap: wrap; gap: var(--space-md);
        }
        .lb-time-range { display: flex; gap: 0; border-radius: var(--radius-md); overflow: hidden; border: 1px solid var(--border-subtle); }
        .lb-time-btn {
          padding: 0.4rem 1rem; background: var(--bg-elevated); border: none;
          color: var(--text-muted); font-size: 0.8rem; font-weight: 500; cursor: pointer;
          transition: all var(--transition-fast); font-family: var(--font-body);
        }
        .lb-time-btn:not(:last-child) { border-right: 1px solid var(--border-subtle); }
        .lb-time-active { background: rgba(16, 185, 129, 0.15); color: var(--emerald-400); }
        .lb-sort { display: flex; align-items: center; gap: var(--space-xs); }

        .lb-podium {
          display: grid; grid-template-columns: 1fr 1.2fr 1fr;
          gap: var(--space-lg); align-items: end; justify-items: center;
          padding: var(--space-xl) 0;
        }
        .podium-card {
          text-align: center; cursor: pointer; width: 100%;
          background: var(--bg-glass); backdrop-filter: blur(12px);
          border: 1px solid var(--border-subtle); border-radius: var(--radius-lg) var(--radius-lg) 0 0;
          padding: var(--space-lg) var(--space-md) 0;
          transition: all var(--transition-base); position: relative; overflow: hidden;
        }
        .podium-card:hover { border-color: var(--emerald-500); transform: translateY(-4px); }
        .podium-first { border-color: rgba(245, 158, 11, 0.3); }
        .podium-medal { font-size: 2.2rem; margin-bottom: var(--space-sm); }
        .podium-first .podium-medal { font-size: 2.8rem; }
        .podium-score {
          font-size: 2rem; font-weight: 800; font-family: var(--font-mono);
          color: var(--emerald-400); line-height: 1;
        }
        .podium-first .podium-score { font-size: 2.5rem; color: var(--amber-400); }
        .podium-name { font-weight: 600; margin: var(--space-sm) 0 var(--space-xs); font-size: 0.95rem; }
        .podium-stats {
          display: flex; justify-content: center; gap: var(--space-md);
          font-size: 0.75rem; color: var(--text-muted);
        }
        .podium-trend {
          font-size: 0.75rem; font-weight: 600; margin-top: var(--space-sm);
        }
        .trend-up { color: var(--emerald-400); }
        .trend-down { color: var(--crimson-400); }
        .podium-base {
          margin-top: var(--space-md);
          background: linear-gradient(180deg, rgba(16, 185, 129, 0.08), rgba(16, 185, 129, 0.02));
          border-top: 1px solid var(--border-subtle);
        }
        .podium-first .podium-base {
          background: linear-gradient(180deg, rgba(245, 158, 11, 0.1), rgba(245, 158, 11, 0.02));
        }

        .lb-row { transition: background var(--transition-fast); }
        .lb-row:hover { background: var(--bg-elevated) !important; }
        .lb-row-selected { background: rgba(16, 185, 129, 0.05) !important; }
        .lb-rank { font-weight: 700; min-width: 24px; display: inline-block; text-align: center; }
        .lb-score-cell { display: flex; align-items: center; gap: var(--space-sm); }
        .lb-score-num { font-weight: 700; font-family: var(--font-mono); min-width: 28px; }
        .lb-mini-bar {
          width: 60px; height: 4px; background: var(--bg-surface);
          border-radius: var(--radius-full); overflow: hidden;
        }
        .lb-mini-bar-fill { height: 100%; border-radius: var(--radius-full); transition: width 0.8s ease; }
        .lb-trend { font-weight: 600; font-size: 0.8rem; }

        .lb-detail {
          padding: var(--space-lg); background: var(--bg-glass); backdrop-filter: blur(12px);
          border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);
        }
        .lb-detail-stat { text-align: center; }
        .lb-detail-value { display: block; font-size: 1.5rem; font-weight: 700; font-family: var(--font-mono); }
        .lb-detail-label { display: block; font-size: 0.72rem; color: var(--text-muted); margin-top: 0.15rem; }
        .lb-detail-bar {
          width: 80%; margin: 0.4rem auto 0; height: 3px;
          background: var(--bg-surface); border-radius: var(--radius-full); overflow: hidden;
        }
        @media (max-width: 768px) {
          .lb-podium { grid-template-columns: 1fr; gap: var(--space-md); }
          .lb-controls { flex-direction: column; align-items: flex-start; }
          .lb-detail-stat { text-align: left; }
          div[style*="grid-template-columns: repeat(4"] { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
        </div>
    );
}
