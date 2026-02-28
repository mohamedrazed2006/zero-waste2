import { useState, useEffect, useCallback } from 'react';

/**
 * GeoFenceValidator — Visual GPS proximity check
 *
 * Shows the worker's distance from the report site with a
 * radar-style animation. Validates within 10m radius.
 */
export default function GeoFenceValidator({ reportLocation, onValidated, maxRadius = 10 }) {
    const [status, setStatus] = useState('idle'); // idle | checking | valid | invalid | error
    const [distance, setDistance] = useState(null);
    const [accuracy, setAccuracy] = useState(null);
    const [workerLocation, setWorkerLocation] = useState(null);

    const checkLocation = useCallback(() => {
        setStatus('checking');

        if (!navigator.geolocation) {
            setStatus('error');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const workerLat = pos.coords.latitude;
                const workerLng = pos.coords.longitude;
                const acc = pos.coords.accuracy;

                setWorkerLocation({ lat: workerLat, lng: workerLng });
                setAccuracy(Math.round(acc));

                // Haversine distance
                const dist = haversine(
                    reportLocation.lat, reportLocation.lng,
                    workerLat, workerLng
                );
                setDistance(Math.round(dist));

                const isValid = dist <= maxRadius;
                setStatus(isValid ? 'valid' : 'invalid');

                if (onValidated) {
                    onValidated({
                        isValid,
                        distance: Math.round(dist),
                        accuracy: Math.round(acc),
                        workerLocation: { lat: workerLat, lng: workerLng },
                    });
                }
            },
            (err) => {
                console.error('Geolocation error:', err);
                setStatus('error');
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    }, [reportLocation, maxRadius, onValidated]);

    // Simulate for demo mode (since we can't get real GPS in browser)
    const simulateValidation = useCallback(() => {
        setStatus('checking');
        setTimeout(() => {
            const mockDist = Math.floor(Math.random() * 8) + 1; // 1-8m
            setDistance(mockDist);
            setAccuracy(5);
            setWorkerLocation({ lat: reportLocation.lat + 0.00005, lng: reportLocation.lng + 0.00003 });
            setStatus('valid');
            if (onValidated) {
                onValidated({ isValid: true, distance: mockDist, accuracy: 5 });
            }
        }, 2000);
    }, [reportLocation, onValidated]);

    return (
        <div className="geofence-validator">
            <div className="geofence-header">
                <span style={{ fontSize: '1.2rem' }}>📡</span>
                <div>
                    <div style={{ fontWeight: 600 }}>GPS Fence Validation</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Must be within {maxRadius}m of report site
                    </div>
                </div>
            </div>

            {/* Radar Visualization */}
            <div className="geofence-radar">
                <div className="radar-ring radar-ring-outer" />
                <div className="radar-ring radar-ring-mid" />
                <div className="radar-ring radar-ring-inner" />
                <div className="radar-center" />

                {status === 'checking' && <div className="radar-sweep" />}

                {(status === 'valid' || status === 'invalid') && (
                    <div
                        className={`radar-marker ${status === 'valid' ? 'radar-marker-valid' : 'radar-marker-invalid'}`}
                        style={{
                            left: status === 'valid' ? '52%' : '75%',
                            top: status === 'valid' ? '48%' : '30%',
                        }}
                    />
                )}

                <div className="radar-label">{maxRadius}m</div>
            </div>

            {/* Status Display */}
            <div className={`geofence-status geofence-status-${status}`}>
                {status === 'idle' && (
                    <>
                        <span>⏳ Tap below to verify your location</span>
                    </>
                )}
                {status === 'checking' && (
                    <>
                        <div className="geofence-spinner" />
                        <span>Acquiring GPS signal...</span>
                    </>
                )}
                {status === 'valid' && (
                    <>
                        <span>✅ Verified — {distance}m from site (accuracy: ±{accuracy}m)</span>
                    </>
                )}
                {status === 'invalid' && (
                    <>
                        <span>❌ Too far — {distance}m away (max {maxRadius}m)</span>
                    </>
                )}
                {status === 'error' && (
                    <>
                        <span>⚠️ GPS unavailable — enable location services</span>
                    </>
                )}
            </div>

            {/* Action Buttons */}
            <div className="geofence-actions">
                {status !== 'valid' && (
                    <button className="btn btn-primary" onClick={checkLocation} disabled={status === 'checking'}>
                        {status === 'checking' ? '📡 Checking...' : '📍 Verify Location'}
                    </button>
                )}
                {status !== 'valid' && (
                    <button className="btn btn-ghost btn-sm" onClick={simulateValidation} disabled={status === 'checking'}>
                        🎮 Demo Mode
                    </button>
                )}
                {status === 'invalid' && (
                    <button className="btn btn-secondary" onClick={checkLocation}>
                        🔄 Retry
                    </button>
                )}
            </div>

            <style>{`
        .geofence-validator {
          background: var(--bg-glass); backdrop-filter: blur(12px);
          border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);
          padding: var(--space-lg);
        }
        .geofence-header {
          display: flex; align-items: center; gap: var(--space-md);
          margin-bottom: var(--space-lg);
        }
        .geofence-radar {
          position: relative; width: 200px; height: 200px;
          margin: 0 auto var(--space-lg);
        }
        .radar-ring {
          position: absolute; border-radius: 50%;
          border: 1px solid var(--border-subtle);
        }
        .radar-ring-outer { inset: 0; }
        .radar-ring-mid { inset: 25%; }
        .radar-ring-inner { inset: 42%; }
        .radar-center {
          position: absolute; top: 50%; left: 50%;
          width: 8px; height: 8px; border-radius: 50%;
          background: var(--emerald-400); transform: translate(-50%, -50%);
          box-shadow: var(--shadow-glow-emerald);
        }
        .radar-sweep {
          position: absolute; top: 50%; left: 50%;
          width: 50%; height: 2px; transform-origin: left center;
          background: linear-gradient(90deg, var(--emerald-400), transparent);
          animation: radarSweep 2s linear infinite;
        }
        @keyframes radarSweep {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .radar-marker {
          position: absolute; width: 12px; height: 12px;
          border-radius: 50%; transform: translate(-50%, -50%);
          animation: markerAppear 0.4s ease-out;
        }
        .radar-marker-valid {
          background: var(--emerald-400);
          box-shadow: 0 0 12px rgba(16, 185, 129, 0.6);
        }
        .radar-marker-invalid {
          background: var(--crimson-400);
          box-shadow: 0 0 12px rgba(239, 68, 68, 0.6);
        }
        @keyframes markerAppear {
          from { transform: translate(-50%, -50%) scale(0); }
          to { transform: translate(-50%, -50%) scale(1); }
        }
        .radar-label {
          position: absolute; top: 2px; right: 2px;
          font-size: 0.65rem; color: var(--text-muted);
        }
        .geofence-status {
          display: flex; align-items: center; gap: var(--space-sm);
          justify-content: center; padding: var(--space-md);
          border-radius: var(--radius-md); margin-bottom: var(--space-md);
          font-size: 0.85rem; font-weight: 500;
        }
        .geofence-status-idle { background: var(--bg-elevated); color: var(--text-muted); }
        .geofence-status-checking { background: rgba(59, 130, 246, 0.1); color: var(--blue-400); }
        .geofence-status-valid { background: rgba(16, 185, 129, 0.1); color: var(--emerald-400); }
        .geofence-status-invalid { background: rgba(239, 68, 68, 0.1); color: var(--crimson-400); }
        .geofence-status-error { background: rgba(245, 158, 11, 0.1); color: var(--amber-400); }
        .geofence-spinner {
          width: 16px; height: 16px; border-radius: 50%;
          border: 2px solid var(--border-default);
          border-top-color: var(--blue-400);
          animation: spin 1s linear infinite;
        }
        .geofence-actions {
          display: flex; justify-content: center; gap: var(--space-md); flex-wrap: wrap;
        }
      `}</style>
        </div>
    );
}

function haversine(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
