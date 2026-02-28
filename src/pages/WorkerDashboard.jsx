import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import StatsCard from '../components/StatsCard';
import AssignmentCard from '../components/AssignmentCard';

const MOCK_ASSIGNMENTS = [
    {
        id: 'RPT-042', category: 'Plastic Waste', priority: 'HIGH', status: 'ASSIGNED',
        address: 'KK Nagar Market Road, Ward 5', slaRemaining: 15,
        location: { lat: 9.9252, lng: 78.1198 },
    },
    {
        id: 'RPT-039', category: 'Construction Debris', priority: 'HIGH', status: 'ASSIGNED',
        address: 'Anna Salai Junction, Ward 3', slaRemaining: -10,
        location: { lat: 9.935, lng: 78.115 },
    },
    {
        id: 'RPT-045', category: 'Organic Waste', priority: 'MEDIUM', status: 'ASSIGNED',
        address: 'Teppakulam Lake Road, Ward 6', slaRemaining: 65,
        location: { lat: 9.915, lng: 78.140 },
    },
    {
        id: 'RPT-048', category: 'Hazardous Waste', priority: 'HIGH', status: 'ASSIGNED',
        address: 'Goripalayam Bridge, Ward 4', slaRemaining: 25,
        location: { lat: 9.920, lng: 78.100 },
    },
    {
        id: 'RPT-033', category: 'Mixed Waste', priority: 'LOW', status: 'ASSIGNED',
        address: 'Sellur Main Road, Ward 2', slaRemaining: 90,
        location: { lat: 9.930, lng: 78.105 },
    },
];

const MOCK_COMPLETED = [
    { id: 'RPT-030', category: 'Plastic Waste', priority: 'MEDIUM', status: 'RESOLVED', address: 'Simmakkal, Ward 8', resolvedAgo: '1 hour ago' },
    { id: 'RPT-028', category: 'Organic Waste', priority: 'LOW', status: 'RESOLVED', address: 'Vilakkuthoon, Ward 3', resolvedAgo: '3 hours ago' },
    { id: 'RPT-025', category: 'Construction Debris', priority: 'HIGH', status: 'RESOLVED', address: 'Tallakulam, Ward 2', resolvedAgo: 'Yesterday' },
];

export default function WorkerDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [filter, setFilter] = useState('all'); // all | high | overdue
    const [tab, setTab] = useState('active'); // active | completed

    const filteredAssignments = MOCK_ASSIGNMENTS.filter((a) => {
        if (filter === 'high') return a.priority === 'HIGH';
        if (filter === 'overdue') return a.slaRemaining != null && a.slaRemaining <= 0;
        return true;
    }).sort((a, b) => (a.slaRemaining || 0) - (b.slaRemaining || 0)); // Overdue first

    const overdueCount = MOCK_ASSIGNMENTS.filter((a) => a.slaRemaining != null && a.slaRemaining <= 0).length;
    const highCount = MOCK_ASSIGNMENTS.filter((a) => a.priority === 'HIGH').length;

    return (
        <div className="page-container">
            <div className="page-header animate-fade-in">
                <h1>Welcome, {user?.displayName?.split(' ')[0]} 🔧</h1>
                <p>Your assigned tasks for today</p>
            </div>

            {/* Stats Row */}
            <div className="grid-4" style={{ marginBottom: 'var(--space-xl)' }}>
                <div className="animate-slide-up stagger-1">
                    <StatsCard icon="📋" label="Active Tasks" value={MOCK_ASSIGNMENTS.length} variant="teal" />
                </div>
                <div className="animate-slide-up stagger-2">
                    <StatsCard icon="🔴" label="High Priority" value={highCount} variant="crimson" />
                </div>
                <div className="animate-slide-up stagger-3">
                    <StatsCard icon="⏰" label="Overdue" value={overdueCount} variant="amber" />
                </div>
                <div className="animate-slide-up stagger-4">
                    <StatsCard icon="✅" label="Resolved Today" value={MOCK_COMPLETED.length} variant="emerald" trend={12} />
                </div>
            </div>

            {/* Performance Card */}
            <div className="glass-card-static animate-slide-up stagger-3" style={{ marginBottom: 'var(--space-xl)' }}>
                <div className="flex-between" style={{ marginBottom: 'var(--space-md)' }}>
                    <h3>📊 Your Performance</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Last 7 days</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-lg)', textAlign: 'center' }}>
                    <div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--emerald-400)', fontFamily: 'var(--font-mono)' }}>87</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Performance Score</div>
                        <div className="perf-bar"><div className="perf-bar-fill" style={{ width: '87%' }} /></div>
                    </div>
                    <div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--teal-400)', fontFamily: 'var(--font-mono)' }}>23</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Total Resolved</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--blue-400)', fontFamily: 'var(--font-mono)' }}>32m</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Avg Resolution</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="worker-tabs animate-slide-up stagger-4">
                <button className={`worker-tab ${tab === 'active' ? 'worker-tab-active' : ''}`} onClick={() => setTab('active')}>
                    📋 Active ({MOCK_ASSIGNMENTS.length})
                </button>
                <button className={`worker-tab ${tab === 'completed' ? 'worker-tab-active' : ''}`} onClick={() => setTab('completed')}>
                    ✅ Completed ({MOCK_COMPLETED.length})
                </button>
            </div>

            {/* Active Assignments */}
            {tab === 'active' && (
                <>
                    {/* Filters */}
                    <div style={{ display: 'flex', gap: 'var(--space-xs)', marginBottom: 'var(--space-md)' }}>
                        {[
                            { key: 'all', label: 'All Tasks' },
                            { key: 'high', label: '🔴 High Priority' },
                            { key: 'overdue', label: '⏰ Overdue' },
                        ].map((f) => (
                            <button
                                key={f.key}
                                className={`map-filter-btn ${filter === f.key ? 'map-filter-active' : ''}`}
                                onClick={() => setFilter(f.key)}
                            >{f.label}</button>
                        ))}
                    </div>

                    {/* Assignment Cards */}
                    <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                        {filteredAssignments.map((assignment, i) => (
                            <div key={assignment.id} className="animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
                                <AssignmentCard
                                    assignment={assignment}
                                    onResolve={() => navigate(`/worker/resolve?id=${assignment.id}`)}
                                    onNavigate={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${assignment.location.lat},${assignment.location.lng}`, '_blank')}
                                />
                            </div>
                        ))}
                        {filteredAssignments.length === 0 && (
                            <div style={{ textAlign: 'center', padding: 'var(--space-2xl)', color: 'var(--text-muted)' }}>
                                No tasks match this filter.
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Completed */}
            {tab === 'completed' && (
                <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                    {MOCK_COMPLETED.map((task, i) => (
                        <div key={task.id} className="glass-card-static animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
                            <div className="flex-between">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                    <span style={{ fontSize: '1.2rem' }}>✅</span>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{task.category}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                            {task.address} • {task.resolvedAgo}
                                        </div>
                                    </div>
                                </div>
                                <span className="badge badge-resolved">RESOLVED</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style>{`
        .worker-tabs {
          display: flex; gap: 0; margin-bottom: var(--space-lg);
          border-bottom: 1px solid var(--border-subtle);
        }
        .worker-tab {
          padding: var(--space-md) var(--space-lg); background: none; border: none;
          color: var(--text-muted); font-weight: 500; cursor: pointer;
          border-bottom: 2px solid transparent; transition: all var(--transition-fast);
          font-family: var(--font-body); font-size: 0.9rem;
        }
        .worker-tab:hover { color: var(--text-secondary); }
        .worker-tab-active {
          color: var(--emerald-400); border-bottom-color: var(--emerald-400);
        }
        .perf-bar {
          height: 3px; width: 80%; margin: 0.5rem auto 0;
          background: var(--bg-surface); border-radius: var(--radius-full); overflow: hidden;
        }
        .perf-bar-fill {
          height: 100%; border-radius: var(--radius-full);
          background: linear-gradient(90deg, var(--emerald-500), var(--teal-400));
        }
      `}</style>
        </div>
    );
}
