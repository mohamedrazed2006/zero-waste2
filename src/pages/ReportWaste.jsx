import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CameraCapture from '../components/CameraCapture';

const CATEGORIES = [
  { key: 'plastic', label: 'Plastic Waste', icon: '🧴', color: 'var(--blue-400)' },
  { key: 'organic', label: 'Organic Waste', icon: '🍂', color: 'var(--emerald-400)' },
  { key: 'construction', label: 'Construction Debris', icon: '🧱', color: 'var(--amber-400)' },
  { key: 'electronic', label: 'Electronic Waste', icon: '🔌', color: 'var(--purple-400)' },
  { key: 'hazardous', label: 'Hazardous Waste', icon: '☣️', color: 'var(--crimson-400)' },
  { key: 'mixed', label: 'Mixed / Other', icon: '🗑️', color: 'var(--text-muted)' },
];

const MOCK_AI_RESULT = {
  wasteType: 'Plastic',
  confidence: 0.92,
  tags: ['bottles', 'packaging'],
  priority: 'LOW',
  isSpoofed: false,
};

export default function ReportWaste() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [imageBlob, setImageBlob] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [gpsData, setGpsData] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [category, setCategory] = useState(null);
  const [description, setDescription] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Step 1: Capture Image
  const handleCapture = useCallback((blob) => {
    setImageBlob(blob);
    setImagePreview(URL.createObjectURL(blob));
  }, []);

  const handleGps = useCallback((data) => {
    setGpsData(data);
  }, []);

  // Step 2: Get GPS if not available
  const handleGetLocation = useCallback(() => {
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsData({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          source: 'manual',
        });
        setGpsLoading(false);
      },
      () => {
        setGpsData({ lat: 9.9252, lng: 78.1198, accuracy: 50, source: 'default' });
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  // Step 3: Simulate AI analysis
  const runAiAnalysis = useCallback(() => {
    setAiLoading(true);
    setTimeout(() => {
      setAiResult(MOCK_AI_RESULT);
      setCategory(MOCK_AI_RESULT.wasteType.toLowerCase());
      setAiLoading(false);
    }, 1500);
  }, []);

  // Step 4: Submit
  const handleSubmit = useCallback(() => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 1200);
  }, []);

  const goNext = () => setStep((s) => Math.min(4, s + 1));
  const goBack = () => setStep((s) => Math.max(1, s - 1));

  if (submitted) {
    return (
      <div className="page-container">
        <div className="report-success animate-scale-in">
          <span className="success-icon">✅</span>
          <h2>Report Submitted!</h2>
          <p style={{ color: 'var(--text-secondary)', margin: 'var(--space-md) 0' }}>
            Your waste report has been submitted. Workers will be assigned shortly.
          </p>
          <div className="report-success-details glass-card-static">
            <div className="flex-between" style={{ marginBottom: 'var(--space-sm)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Category</span>
              <span>{CATEGORIES.find((c) => c.key === category)?.label || category}</span>
            </div>
            <div className="flex-between" style={{ marginBottom: 'var(--space-sm)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>AI Confidence</span>
              <span style={{ color: 'var(--emerald-400)' }}>{Math.round((aiResult?.confidence || 0) * 100)}%</span>
            </div>
            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Status</span>
              <span className="badge badge-pending">Pending</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-xl)' }}>
            <button className="btn btn-secondary" onClick={() => navigate('/citizen')}>← Dashboard</button>
            <button className="btn btn-primary" onClick={() => { setStep(1); setSubmitted(false); setImageBlob(null); setAiResult(null); setCategory(null); }}>
              📸 Report Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header animate-fade-in">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/citizen')} style={{ marginBottom: 'var(--space-md)' }}>
          ← Back
        </button>
        <h1>Report Waste 📸</h1>
        <p>AI-assisted waste reporting with GPS verification</p>
      </div>

      {/* Step Progress */}
      <div className="report-progress animate-slide-up">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className={`progress-step ${s === step ? 'progress-step-active' : s < step ? 'progress-step-done' : ''}`}>
            <div className="progress-step-dot">
              {s < step ? '✓' : s}
            </div>
            <span className="progress-step-label">
              {s === 1 ? 'Photo' : s === 2 ? 'Location' : s === 3 ? 'AI Analysis' : 'Submit'}
            </span>
            {s < 4 && <div className={`progress-step-line ${s < step ? 'progress-step-line-done' : ''}`} />}
          </div>
        ))}
      </div>

      {/* Step 1: Camera Capture */}
      {step === 1 && (
        <div className="report-step-content animate-fade-in">
          <h3 style={{ marginBottom: 'var(--space-lg)' }}>📷 Capture Waste Photo</h3>
          <CameraCapture onCapture={handleCapture} onGpsExtracted={handleGps} />
          {imagePreview && (
            <div style={{ marginTop: 'var(--space-lg)', textAlign: 'center' }}>
              <img src={imagePreview} alt="Captured" style={{ maxHeight: '200px', borderRadius: 'var(--radius-md)' }} />
              <div style={{ marginTop: 'var(--space-md)' }}>
                <button className="btn btn-primary" onClick={goNext}>Continue →</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Location */}
      {step === 2 && (
        <div className="report-step-content animate-fade-in">
          <h3 style={{ marginBottom: 'var(--space-lg)' }}>📍 Confirm Location</h3>
          {gpsData ? (
            <div className="glass-card-static">
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                <span style={{ fontSize: '1.5rem' }}>📍</span>
                <div>
                  <div style={{ fontWeight: 600 }}>Location Detected</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {gpsData.lat.toFixed(6)}, {gpsData.lng.toFixed(6)} • Accuracy: {Math.round(gpsData.accuracy)}m
                  </div>
                </div>
                <span className="badge badge-resolved" style={{ marginLeft: 'auto' }}>✓ Set</span>
              </div>
              {/* Mini map preview */}
              <div style={{
                height: '150px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
                border: '1px solid var(--border-subtle)',
              }}>
                <div style={{ position: 'absolute', width: '14px', height: '14px', borderRadius: '50%', background: 'var(--emerald-400)', boxShadow: 'var(--shadow-glow-emerald)' }} />
                <div style={{ position: 'absolute', width: '30px', height: '30px', borderRadius: '50%', border: '2px solid var(--emerald-400)', opacity: 0.3, animation: 'markerPulse 2s ease-out infinite' }} />
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-lg)', justifyContent: 'space-between' }}>
                <button className="btn btn-secondary" onClick={goBack}>← Back</button>
                <button className="btn btn-primary" onClick={goNext}>Continue →</button>
              </div>
            </div>
          ) : (
            <div className="glass-card-static" style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '3rem', opacity: 0.3 }}>📍</span>
              <p style={{ margin: 'var(--space-md) 0', color: 'var(--text-muted)' }}>
                No GPS data available. Tap below to get your current location.
              </p>
              <button className="btn btn-primary" onClick={handleGetLocation} disabled={gpsLoading}>
                {gpsLoading ? '⏳ Getting location...' : '📍 Get My Location'}
              </button>
              <div style={{ marginTop: 'var(--space-md)' }}>
                <button className="btn btn-ghost btn-sm" onClick={goBack}>← Back</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 3: AI Analysis */}
      {step === 3 && (
        <div className="report-step-content animate-fade-in">
          <h3 style={{ marginBottom: 'var(--space-lg)' }}>🤖 AI Waste Classification</h3>
          {!aiResult && !aiLoading && (
            <div className="glass-card-static" style={{ textAlign: 'center' }}>
              {imagePreview && <img src={imagePreview} alt="Waste" style={{ maxHeight: '150px', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-md)' }} />}
              <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
                Our AI will analyze your photo to auto-classify the waste type and detect any issues.
              </p>
              <button className="btn btn-primary btn-lg" onClick={runAiAnalysis} id="run-ai-btn">
                🧠 Run AI Analysis
              </button>
              <div style={{ marginTop: 'var(--space-md)' }}>
                <button className="btn btn-ghost btn-sm" onClick={goBack}>← Back</button>
              </div>
            </div>
          )}

          {aiLoading && (
            <div className="glass-card-static ai-loading">
              <div className="ai-loading-spinner" />
              <p style={{ fontWeight: 600 }}>Analyzing waste image...</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Running Gemini Vision classification</p>
            </div>
          )}

          {aiResult && (
            <div className="glass-card-static animate-scale-in">
              <div className="ai-result-header">
                <span style={{ fontSize: '1.5rem' }}>🤖</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>AI Classification Result</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Gemini Vision Analysis</div>
                </div>
                <span className="badge badge-resolved" style={{ marginLeft: 'auto' }}>✓ Complete</span>
              </div>

              <div className="ai-result-grid">
                <div className="ai-result-item">
                  <span className="ai-result-label">Waste Type</span>
                  <span className="ai-result-value" style={{ color: 'var(--emerald-400)' }}>
                    {aiResult.wasteType}
                  </span>
                </div>
                <div className="ai-result-item">
                  <span className="ai-result-label">Confidence</span>
                  <span className="ai-result-value">{Math.round(aiResult.confidence * 100)}%</span>
                </div>
                <div className="ai-result-item">
                  <span className="ai-result-label">Priority</span>
                  <span className={`badge badge-${aiResult.priority === 'HIGH' ? 'rejected' : aiResult.priority === 'MEDIUM' ? 'pending' : 'resolved'}`}>
                    {aiResult.priority}
                  </span>
                </div>
                <div className="ai-result-item">
                  <span className="ai-result-label">Spoof Check</span>
                  <span style={{ color: aiResult.isSpoofed ? 'var(--crimson-400)' : 'var(--emerald-400)' }}>
                    {aiResult.isSpoofed ? '⚠️ Suspicious' : '✅ Authentic'}
                  </span>
                </div>
              </div>

              <div style={{ marginTop: 'var(--space-md)' }}>
                <span className="ai-result-label">Tags</span>
                <div style={{ display: 'flex', gap: 'var(--space-xs)', marginTop: 'var(--space-xs)', flexWrap: 'wrap' }}>
                  {aiResult.tags.map((tag) => (
                    <span key={tag} style={{ padding: '0.2rem 0.5rem', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Manual category override */}
              <div style={{ marginTop: 'var(--space-lg)', borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-lg)' }}>
                <span className="ai-result-label" style={{ marginBottom: 'var(--space-sm)', display: 'block' }}>Override Category (optional)</span>
                <div className="category-grid">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.key}
                      className={`category-btn ${category === cat.key ? 'category-btn-active' : ''}`}
                      onClick={() => setCategory(cat.key)}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-lg)', justifyContent: 'space-between' }}>
                <button className="btn btn-secondary" onClick={goBack}>← Back</button>
                <button className="btn btn-primary" onClick={goNext}>Continue →</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Review & Submit */}
      {step === 4 && (
        <div className="report-step-content animate-fade-in">
          <h3 style={{ marginBottom: 'var(--space-lg)' }}>✅ Review & Submit</h3>
          <div className="glass-card-static">
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 'var(--space-lg)' }}>
              {imagePreview && (
                <img src={imagePreview} alt="Waste" style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
              )}
              <div>
                <div style={{ marginBottom: 'var(--space-sm)' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Category</span>
                  <div style={{ fontWeight: 600 }}>{CATEGORIES.find((c) => c.key === category)?.icon} {CATEGORIES.find((c) => c.key === category)?.label}</div>
                </div>
                <div style={{ marginBottom: 'var(--space-sm)' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Location</span>
                  <div style={{ fontSize: '0.9rem' }}>{gpsData ? `${gpsData.lat.toFixed(4)}, ${gpsData.lng.toFixed(4)}` : 'Not set'}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI Confidence</span>
                  <div style={{ color: 'var(--emerald-400)', fontWeight: 600 }}>{Math.round((aiResult?.confidence || 0) * 100)}%</div>
                </div>
              </div>
            </div>

            <div className="input-group" style={{ marginTop: 'var(--space-lg)' }}>
              <label className="input-label">Additional Notes (optional)</label>
              <textarea
                className="input-field"
                rows={3}
                placeholder="Describe the situation..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-lg)', justifyContent: 'space-between' }}>
              <button className="btn btn-secondary" onClick={goBack}>← Back</button>
              <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={submitting} id="submit-report-btn">
                {submitting ? '⏳ Submitting...' : '📤 Submit Report'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .report-progress {
          display: flex; align-items: center; margin-bottom: var(--space-xl);
          padding: var(--space-md) var(--space-lg);
          background: var(--bg-glass); backdrop-filter: blur(12px);
          border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);
        }
        .progress-step {
          display: flex; align-items: center; gap: var(--space-sm); flex: 1;
        }
        .progress-step-dot {
          width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center;
          justify-content: center; font-size: 0.8rem; font-weight: 700; flex-shrink: 0;
          background: var(--bg-elevated); color: var(--text-muted);
          border: 2px solid var(--border-default); transition: all var(--transition-base);
        }
        .progress-step-active .progress-step-dot {
          background: rgba(16, 185, 129, 0.15); color: var(--emerald-400);
          border-color: var(--emerald-500); box-shadow: var(--shadow-glow-emerald);
        }
        .progress-step-done .progress-step-dot {
          background: var(--emerald-500); color: white; border-color: var(--emerald-500);
        }
        .progress-step-label {
          font-size: 0.78rem; font-weight: 500; color: var(--text-muted); white-space: nowrap;
        }
        .progress-step-active .progress-step-label { color: var(--emerald-400); }
        .progress-step-done .progress-step-label { color: var(--text-secondary); }
        .progress-step-line {
          flex: 1; height: 2px; background: var(--border-default); margin: 0 var(--space-sm);
        }
        .progress-step-line-done { background: var(--emerald-500); }
        .report-step-content { margin-top: var(--space-md); }

        .ai-loading {
          display: flex; flex-direction: column; align-items: center; padding: var(--space-2xl); gap: var(--space-md);
        }
        .ai-loading-spinner {
          width: 48px; height: 48px; border-radius: 50%;
          border: 3px solid var(--border-default); border-top-color: var(--emerald-400);
          animation: spin 1s linear infinite;
        }
        .ai-result-header {
          display: flex; align-items: center; gap: var(--space-md);
          padding-bottom: var(--space-md); border-bottom: 1px solid var(--border-subtle);
          margin-bottom: var(--space-md);
        }
        .ai-result-grid {
          display: grid; grid-template-columns: repeat(2, 1fr);
          gap: var(--space-md);
        }
        .ai-result-item { display: flex; flex-direction: column; gap: 0.2rem; }
        .ai-result-label { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
        .ai-result-value { font-weight: 600; font-size: 1rem; }

        .category-grid {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-xs);
        }
        .category-btn {
          display: flex; align-items: center; gap: var(--space-sm); padding: 0.5rem 0.75rem;
          background: var(--bg-elevated); border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md); cursor: pointer; transition: all var(--transition-fast);
          font-family: var(--font-body); color: var(--text-secondary); font-size: 0.8rem;
        }
        .category-btn:hover { border-color: var(--border-default); }
        .category-btn-active {
          border-color: var(--emerald-500); background: rgba(16, 185, 129, 0.1);
          color: var(--emerald-400);
        }
        .report-success {
          display: flex; flex-direction: column; align-items: center;
          text-align: center; padding: var(--space-3xl) var(--space-xl);
        }
        .success-icon { font-size: 4rem; margin-bottom: var(--space-lg); }
        .report-success-details { width: 100%; max-width: 400px; margin-top: var(--space-lg); }

        @keyframes markerPulse {
          0% { transform: scale(0.5); opacity: 0.8; }
          100% { transform: scale(2.5); opacity: 0; }
        }
        @media (max-width: 768px) {
          .progress-step-label { display: none; }
          .ai-result-grid { grid-template-columns: 1fr; }
          .category-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
}
