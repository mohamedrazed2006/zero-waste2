import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import StatsCard from '../components/StatsCard';
import StatusBadge from '../components/StatusBadge';
import WasteMap from '../components/WasteMap';

const MOCK_REPORTS = [
    { id: 'RPT-001', location: { lat: 9.925, lng: 78.120, address: 'Meenakshi Nagar, Ward 5' }, category: 'Plastic Waste', status: 'PENDING', date: '2 hours ago' },
    { id: 'RPT-002', location: { lat: 9.935, lng: 78.115, address: 'Anna Salai, Ward 3' }, category: 'Construction Debris', status: 'ASSIGNED', date: '5 hours ago' },
    { id: 'RPT-003', location: { lat: 9.910, lng: 78.130, address: 'KK Nagar, Ward 7' }, category: 'Organic Waste', status: 'RESOLVED', date: '1 day ago' },
    { id: 'RPT-004', location: { lat: 9.940, lng: 78.145, address: 'Tallakulam, Ward 2' }, category: 'Electronic Waste', status: 'RESOLVED', date: '2 days ago' },
    { id: 'RPT-005', location: { lat: 9.920, lng: 78.100, address: 'Goripalayam, Ward 4' }, category: 'Plastic Waste', status: 'PENDING', date: '3 days ago' },
    { id: 'RPT-006', location: { lat: 9.950, lng: 78.160, address: 'Simmakkal, Ward 8' }, category: 'Hazardous Waste', status: 'PENDING', date: '4 hours ago' },
    { id: 'RPT-007', location: { lat: 9.915, lng: 78.140, address: 'Sellur, Ward 2' }, category: 'Organic Waste', status: 'ASSIGNED', date: '6 hours ago' },
    { id: 'RPT-008', location: { lat: 9.930, lng: 78.105, address: 'Vilakkuthoon, Ward 3' }, category: 'Mixed Waste', status: 'RESOLVED', date: '3 days ago' },
];

export default function CitizenDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [selectedReport, setSelectedReport] = useState(null);
    const [viewMode, setViewMode] = useState('map'); // map | list

    const pendingCount = MOCK_REPORTS.filter((r) => r.status === 'PENDING').length;
    const resolvedCount = MOCK_REPORTS.filter((r) => r.status === 'RESOLVED').length;

    return (
        <div className="page-container">
            <div className="page-header animate-fade-in">
                <h1>Welcome, {user?.displayName?.split(' ')[0]} 👋</h1>
                <p>Track your reports and keep Madurai clean</p>
            </div>

            {/* Stats Row */}
            <div className="grid-4" style={{ marginBottom: 'var(--space-xl)' }}>
                <div className="animate-slide-up stagger-1">
                    <StatsCard icon="📋" label="Total Reports" value={MOCK_REPORTS.length} variant="teal" trend={8} />
                </div>
                <div className="animate-slide-up stagger-2">
                    <StatsCard icon="⏳" label="Pending" value={pendingCount} variant="amber" />
                </div>
                <div className="animate-slide-up stagger-3">
                    <StatsCard icon="✅" label="Resolved" value={resolvedCount} variant="emerald" trend={15} />
                </div>
                <div className="animate-slide-up stagger-4">
                    <StatsCard icon="⭐" label="Impact Score" value={156} variant="purple" suffix=" pts" />
                </div>
            </div>

            {/* Map Section */}
            <div className="glass-card-static animate-slide-up stagger-3" style={{ marginBottom: 'var(--space-xl)' }}>
                <div className="flex-between" style={{ marginBottom: 'var(--space-md)' }}>
                    <h3>📍 Waste Map — Madurai</h3>
                    <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                        <button
                            className={`btn btn-sm ${viewMode === 'map' ? 'btn-primary' : 'btn-ghost'}`}
                            onClick={() => setViewMode('map')}
                        >🗺️ Map</button>
                        <button
                            className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-ghost'}`}
                            onClick={() => setViewMode('list')}
                        >📋 List</button>
                    </div>
                </div>

                {viewMode === 'map' ? (
                    <WasteMap
                        reports={MOCK_REPORTS}
                        height="350px"
                        showHeatmap={true}
                        onMarkerClick={setSelectedReport}
                    />
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Location</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                    <th>Reported</th>
                                </tr>
                            </thead>
                            <tbody>
                                {MOCK_REPORTS.map((report) => (
                                    <tr key={report.id} onClick={() => setSelectedReport(report)} style={{ cursor: 'pointer' }}>
                                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--teal-400)' }}>
                                            {report.id}
                                        </td>
                                        <td>{report.location?.address || 'Madurai'}</td>
                                        <td>{report.category}</td>
                                        <td><StatusBadge status={report.status} /></td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{report.date}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* FAB */}
            <button
                className="fab"
                onClick={() => navigate('/citizen/report')}
                title="Report Waste"
                id="report-waste-fab"
            >
                📸
            </button>
        </div>
    );
}
