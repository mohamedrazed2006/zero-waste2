import { useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import GeoFenceValidator from '../components/GeoFenceValidator';
import BeforeAfterCompare from '../components/BeforeAfterCompare';
import CameraCapture from '../components/CameraCapture';

const MOCK_ASSIGNMENT = {
    id: 'RPT-042',
    category: 'Plastic Waste',
    priority: 'HIGH',
    address: 'KK Nagar Market Road, Ward 5',
    reporterName: 'Priya M.',
    reportedAt: '2 hours ago',
    location: { lat: 9.9252, lng: 78.1198 },
    beforeImage: null,
};

export default function ResolveReport() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [step, setStep] = useState(1); // 1: GPS | 2: Photo | 3: Review | 4: Done
    const [gpsValid, setGpsValid] = useState(false);
    const [afterImage, setAfterImage] = useState(null);
    const [afterPreview, setAfterPreview] = useState(null);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const assignment = MOCK_ASSIGNMENT;

    const handleGpsValidated = useCallback((result) => {
        setGpsValid(result.isValid);
    }, []);

    const handleAfterCapture = useCallback((blob) => {
        setAfterImage(blob);
        setAfterPreview(URL.createObjectURL(blob));
    }, []);

    const handleSubmit = useCallback(() => {
        setSubmitting(true);
        setTimeout(() => {
            setSubmitting(false);
            setSubmitted(true);
        }, 1500);
    }, []);

    if (submitted) {
        return (
            <div className="page-container">
                <div className="resolve-success animate-scale-in" style={{ textAlign: 'center', padding: 'var(--space-3xl) var(--space-xl)' }}>
                    <span style={{ fontSize: '4rem', display: 'block', marginBottom: 'var(--space-lg)' }}>🎉</span>
                    <h2>Report Resolved!</h2>
                    <p style={{ color: 'var(--text-secondary)', margin: 'var(--space-md) 0' }}>
                        Great work! {assignment.id} has been marked as resolved.
                    </p>

                    <BeforeAfterCompare
                        beforeImage={assignment.beforeImage}
                        afterImage={afterPreview}
                        aiDelta={{ beforeScore: 22, afterScore: 87, delta: 65 }}
                    />

                    <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center', marginTop: 'var(--space-xl)' }}>
                        <button className="btn btn-secondary" onClick={() => navigate('/worker')}>← Dashboard</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header animate-fade-in">
                <button className="btn btn-ghost btn-sm" onClick={() => navigate('/worker')} style={{ marginBottom: 'var(--space-md)' }}>
                    ← Back
                </button>
                <h1>Resolve Report 🔧</h1>
                <p>{assignment.id} — {assignment.address}</p>
            </div>

            {/* Assignment Summary */}
            <div className="glass-card-static animate-slide-up" style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                    <div style={{
                        padding: 'var(--space-sm)', background: 'rgba(239, 68, 68, 0.1)',
                        borderRadius: 'var(--radius-md)', fontSize: '1.3rem',
                    }}>🔴</div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600 }}>{assignment.category}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            Reported by {assignment.reporterName} • {assignment.reportedAt}
                        </div>
                    </div>
                    <span className="badge badge-assigned">ASSIGNED</span>
                </div>
            </div>

            {/* Step Progress */}
            <div className="resolve-progress animate-slide-up">
                {[
                    { n: 1, label: 'GPS Check', icon: '📡' },
                    { n: 2, label: 'After Photo', icon: '📸' },
                    { n: 3, label: 'Submit', icon: '✅' },
                ].map((s) => (
                    <div key={s.n} className={`rp-step ${s.n === step ? 'rp-step-active' : s.n < step ? 'rp-step-done' : ''}`}>
                        <div className="rp-step-dot">{s.n < step ? '✓' : s.icon}</div>
                        <span className="rp-step-label">{s.label}</span>
                        {s.n < 3 && <div className={`rp-step-line ${s.n < step ? 'rp-step-line-done' : ''}`} />}
                    </div>
                ))}
            </div>

            {/* Step 1: GPS Fence */}
            {step === 1 && (
                <div className="animate-fade-in" style={{ marginTop: 'var(--space-lg)' }}>
                    <GeoFenceValidator
                        reportLocation={assignment.location}
                        onValidated={handleGpsValidated}
                    />
                    {gpsValid && (
                        <div style={{ textAlign: 'center', marginTop: 'var(--space-lg)' }}>
                            <button className="btn btn-primary" onClick={() => setStep(2)}>Continue → Take After Photo</button>
                        </div>
                    )}
                </div>
            )}

            {/* Step 2: After Photo */}
            {step === 2 && (
                <div className="animate-fade-in" style={{ marginTop: 'var(--space-lg)' }}>
                    <h3 style={{ marginBottom: 'var(--space-md)' }}>📸 Take an "After" Photo</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 'var(--space-lg)' }}>
                        Capture the cleaned-up area to complete the resolution.
                    </p>
                    <CameraCapture onCapture={handleAfterCapture} />
                    {afterPreview && (
                        <div style={{ marginTop: 'var(--space-lg)' }}>
                            <BeforeAfterCompare
                                beforeImage={assignment.beforeImage}
                                afterImage={afterPreview}
                            />
                            <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'space-between', marginTop: 'var(--space-lg)' }}>
                                <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
                                <button className="btn btn-primary" onClick={() => setStep(3)}>Continue →</button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Step 3: Review & Submit */}
            {step === 3 && (
                <div className="animate-fade-in" style={{ marginTop: 'var(--space-lg)' }}>
                    <h3 style={{ marginBottom: 'var(--space-md)' }}>✅ Review Resolution</h3>
                    <div className="glass-card-static">
                        <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                            <div className="flex-between">
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Report</span>
                                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--teal-400)' }}>{assignment.id}</span>
                            </div>
                            <div className="flex-between">
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>GPS Verified</span>
                                <span style={{ color: 'var(--emerald-400)' }}>✅ Yes</span>
                            </div>
                            <div className="flex-between">
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>After Photo</span>
                                <span style={{ color: afterPreview ? 'var(--emerald-400)' : 'var(--crimson-400)' }}>
                                    {afterPreview ? '✅ Captured' : '❌ Missing'}
                                </span>
                            </div>
                        </div>

                        <div className="input-group" style={{ marginTop: 'var(--space-lg)' }}>
                            <label className="input-label">Resolution Notes</label>
                            <textarea
                                className="input-field"
                                rows={3}
                                placeholder="Describe the cleanup work done..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                style={{ resize: 'vertical' }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'space-between', marginTop: 'var(--space-lg)' }}>
                            <button className="btn btn-secondary" onClick={() => setStep(2)}>← Back</button>
                            <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={submitting}>
                                {submitting ? '⏳ Submitting...' : '🎉 Mark as Resolved'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
        .resolve-progress {
          display: flex; align-items: center;
          padding: var(--space-md) var(--space-lg);
          background: var(--bg-glass); backdrop-filter: blur(12px);
          border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);
        }
        .rp-step { display: flex; align-items: center; gap: var(--space-sm); flex: 1; }
        .rp-step-dot {
          width: 36px; height: 36px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.9rem; flex-shrink: 0; background: var(--bg-elevated);
          border: 2px solid var(--border-default); transition: all var(--transition-base);
        }
        .rp-step-active .rp-step-dot {
          background: rgba(16, 185, 129, 0.15); border-color: var(--emerald-500);
          box-shadow: var(--shadow-glow-emerald);
        }
        .rp-step-done .rp-step-dot {
          background: var(--emerald-500); color: white; border-color: var(--emerald-500);
        }
        .rp-step-label { font-size: 0.78rem; font-weight: 500; color: var(--text-muted); }
        .rp-step-active .rp-step-label { color: var(--emerald-400); }
        .rp-step-line {
          flex: 1; height: 2px; background: var(--border-default); margin: 0 var(--space-sm);
        }
        .rp-step-line-done { background: var(--emerald-500); }
      `}</style>
        </div>
    );
}
