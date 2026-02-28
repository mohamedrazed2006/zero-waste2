import { useState, useCallback, useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';/**
 * WasteMap — Interactive map with color-coded markers
 *
 * Uses a CSS-based map visualization since Google Maps API keys
 * are not yet configured. Markers are rendered as positioned dots
 * on a simulated map grid. Easily swappable to @react-google-maps/api.
 */

const STATUS_COLORS = {
  PENDING: { bg: 'var(--amber-400)', shadow: 'var(--shadow-glow-amber)', label: 'Pending' },
  ASSIGNED: { bg: 'var(--blue-400)', shadow: '0 0 12px rgba(59, 130, 246, 0.4)', label: 'Assigned' },
  RESOLVED: { bg: 'var(--emerald-400)', shadow: 'var(--shadow-glow-emerald)', label: 'Resolved' },
  REJECTED: { bg: 'var(--crimson-400)', shadow: 'var(--shadow-glow-crimson)', label: 'Rejected' },
};

// Madurai bounding box (approximate)
const MAP_BOUNDS = {
  latMin: 9.88, latMax: 9.98,
  lngMin: 78.08, lngMax: 78.18,
};

export default function WasteMap({ reports = [], onMarkerClick, height = '400px', showHeatmap = false }) {
  const [selectedReport, setSelectedReport] = useState(null);
  const [filter, setFilter] = useState('ALL');

  const filteredReports = useMemo(() => {
    if (filter === 'ALL') return reports;
    return reports.filter((r) => r.status === filter);
  }, [reports, filter]);

  // Parse lat/lng robustly; generate deterministic mock coords if absent
  const getCoordinates = useCallback((report) => {
    if (report.location?.lat && report.location?.lng) {
      return [report.location.lat, report.location.lng];
    }
    // Deterministic hash based on ID for stable placements
    const hash = report.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    const lat = MAP_BOUNDS.latMin + ((hash % 100) / 100) * (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin);
    const lng = MAP_BOUNDS.lngMin + (((hash * 7) % 100) / 100) * (MAP_BOUNDS.lngMax - MAP_BOUNDS.lngMin);
    return [lat, lng];
  }, []);

  const handleMarkerClick = (report) => {
    setSelectedReport(report);
    if (onMarkerClick) onMarkerClick(report);
  };

  const createIcon = useCallback((color, isSelected) => {
    return L.divIcon({
      className: 'custom-leaflet-icon',
      html: `
                <div class="map-marker ${isSelected ? 'map-marker-selected' : ''}" style="--marker-color: ${color.bg}; --marker-shadow: ${color.shadow}; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; position: relative;">
                    <span class="map-marker-dot"></span>
                    ${isSelected ? '<span class="map-marker-pulse"></span>' : ''}
                </div>
            `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  }, []);

  return (
    <div className="waste-map">
      {/* Filter Bar */}
      <div className="map-filters">
        {['ALL', 'PENDING', 'ASSIGNED', 'RESOLVED'].map((s) => (
          <button
            key={s}
            className={`map-filter-btn ${filter === s ? 'map-filter-active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'ALL' ? '📍 All' : `${s === 'PENDING' ? '🟡' : s === 'ASSIGNED' ? '🔵' : '🟢'} ${s.charAt(0) + s.slice(1).toLowerCase()}`}
          </button>
        ))}
        <span className="map-count">{filteredReports.length} reports</span>
      </div>

      {/* Map Area */}
      <div className="map-container" style={{ height, borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
        <MapContainer center={[9.93, 78.13]} zoom={12} style={{ width: '100%', height: '100%', background: '#0f172a' }}>
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {/* Heatmap zones (Circles) */}
          {showHeatmap && (
            <>
              <Circle center={[9.95, 78.10]} radius={800} pathOptions={{ color: 'transparent', fillColor: '#ef4444', fillOpacity: 0.15 }} />
              <Circle center={[9.91, 78.14]} radius={600} pathOptions={{ color: 'transparent', fillColor: '#f59e0b', fillOpacity: 0.12 }} />
              <Circle center={[9.97, 78.16]} radius={700} pathOptions={{ color: 'transparent', fillColor: '#10b981', fillOpacity: 0.1 }} />

              {/* Static Labels via simple Markers with divIcons */}
              <Marker position={[9.94, 78.11]} icon={L.divIcon({ className: 'map-label-icon', html: '<div class="map-label">Ward 3</div>' })} />
              <Marker position={[9.91, 78.15]} icon={L.divIcon({ className: 'map-label-icon', html: '<div class="map-label">Ward 5</div>' })} />
            </>
          )}

          {/* Report Markers */}
          {filteredReports.map((report) => {
            const coords = getCoordinates(report);
            const color = STATUS_COLORS[report.status] || STATUS_COLORS.PENDING;
            const isSelected = selectedReport?.id === report.id;

            return (
              <Marker
                key={report.id}
                position={coords}
                icon={createIcon(color, isSelected)}
                eventHandlers={{ click: () => handleMarkerClick(report) }}
              >
                <Popup className="dark-popup">
                  <div style={{ fontFamily: 'var(--font-body)', color: 'var(--text-primary)' }}>
                    <strong style={{ color: 'var(--teal-400)', fontFamily: 'var(--font-mono)' }}>{report.id}</strong><br />
                    <span>{report.category}</span>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Selected Report Info */}
      {selectedReport && (
        <div className="map-info-card animate-slide-up">
          <div className="flex-between">
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--teal-400)' }}>
              {selectedReport.id}
            </span>
            <span className={`badge badge-${selectedReport.status?.toLowerCase()}`}>
              {selectedReport.status}
            </span>
          </div>
          <div style={{ fontWeight: 600, margin: '0.4rem 0 0.2rem' }}>{selectedReport.location?.address || 'Madurai'}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{selectedReport.category} — {selectedReport.reporter}</div>
        </div>
      )}

      {/* Legend */}
      <div className="map-legend">
        {Object.entries(STATUS_COLORS).map(([status, color]) => (
          <div key={status} className="map-legend-item">
            <span className="map-legend-dot" style={{ background: color.bg }} />
            <span>{color.label}</span>
          </div>
        ))}
      </div>

      <style>{`
        .waste-map { width: 100%; }
        .map-filters {
          display: flex; gap: var(--space-xs); margin-bottom: var(--space-md);
          flex-wrap: wrap; align-items: center;
        }
        .map-filter-btn {
          padding: 0.35rem 0.75rem; border-radius: var(--radius-full);
          background: var(--bg-elevated); border: 1px solid var(--border-subtle);
          color: var(--text-secondary); font-size: 0.78rem; font-weight: 500;
          cursor: pointer; transition: all var(--transition-fast);
          font-family: var(--font-body);
        }
        .map-filter-btn:hover { border-color: var(--border-default); }
        .map-filter-active {
          background: rgba(16, 185, 129, 0.1) !important;
          border-color: var(--emerald-500) !important;
          color: var(--emerald-400) !important;
        }
        .map-count {
          margin-left: auto; font-size: 0.75rem; color: var(--text-muted);
        }
        .map-container {
          position: relative; width: 100%;
          background: linear-gradient(135deg, rgba(17, 24, 39, 0.8), rgba(30, 41, 59, 0.6));
          border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);
          overflow: hidden;
        }
        .map-label { font-size: 0.8rem; color: var(--text-muted); font-weight: 500; text-shadow: 0 0 5px rgba(0,0,0,0.8); }
        .map-label-icon { display: flex; align-items: center; justify-content: center; width: 60px !important; margin-left: -30px !important; }
        
        .map-marker { background: none; border: none; cursor: pointer; }
        .map-marker-dot {
          display: block; width: 12px; height: 12px; border-radius: 50%;
          background: var(--marker-color); box-shadow: var(--marker-shadow);
          transition: all var(--transition-fast);
        }
        .map-marker:hover .map-marker-dot { transform: scale(1.5); }
        .map-marker-selected .map-marker-dot { transform: scale(1.8); }
        .map-marker-pulse {
          position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
          width: 28px; height: 28px; border-radius: 50%;
          border: 2px solid var(--marker-color); opacity: 0;
          animation: markerPulse 1.5s ease-out infinite;
        }
        @keyframes markerPulse {
          0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0.8; }
          100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
        }
        
        /* Leaflet Overrides */
        .leaflet-container { font-family: var(--font-body); }
        .leaflet-popup-content-wrapper, .leaflet-popup-tip {
            background: var(--bg-surface);
            color: var(--text-primary);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
            border: 1px solid var(--border-default);
        }
        .leaflet-popup-content { margin: 10px 14px; line-height: 1.4; }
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
        .map-info-card {
          margin-top: var(--space-md); padding: var(--space-md);
          background: var(--bg-glass); backdrop-filter: blur(12px);
          border: 1px solid var(--border-subtle); border-radius: var(--radius-md);
        }
        .map-legend {
          display: flex; gap: var(--space-lg); margin-top: var(--space-md);
          justify-content: center;
        }
        .map-legend-item {
          display: flex; align-items: center; gap: var(--space-xs);
          font-size: 0.75rem; color: var(--text-muted);
        }
        .map-legend-dot { width: 8px; height: 8px; border-radius: 50%; }
      `}</style>
    </div>
  );
}
