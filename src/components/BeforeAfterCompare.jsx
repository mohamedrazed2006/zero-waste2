import { useState } from 'react';

/**
 * BeforeAfterCompare — Side-by-side image comparison
 *
 * Shows the waste report image alongside the worker's resolution photo
 * with a cleanliness delta score from AI.
 */
export default function BeforeAfterCompare({ beforeImage, afterImage, aiDelta = null }) {
    const [mode, setMode] = useState('side'); // side | slider

    return (
        <div className="compare-container">
            <div className="compare-header">
                <h4 style={{ margin: 0 }}>📸 Before / After Comparison</h4>
                <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                    <button
                        className={`btn btn-sm ${mode === 'side' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setMode('side')}
                    >Side by Side</button>
                    <button
                        className={`btn btn-sm ${mode === 'slider' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setMode('slider')}
                    >Overlay</button>
                </div>
            </div>

            {mode === 'side' ? (
                <div className="compare-side">
                    <div className="compare-panel">
                        <div className="compare-label compare-label-before">BEFORE</div>
                        {beforeImage ? (
                            <img src={beforeImage} alt="Before cleanup" className="compare-img" />
                        ) : (
                            <div className="compare-placeholder">
                                <span>🗑️</span>
                                <span>Report Photo</span>
                            </div>
                        )}
                    </div>
                    <div className="compare-divider">
                        <div className="compare-arrow">→</div>
                    </div>
                    <div className="compare-panel">
                        <div className="compare-label compare-label-after">AFTER</div>
                        {afterImage ? (
                            <img src={afterImage} alt="After cleanup" className="compare-img" />
                        ) : (
                            <div className="compare-placeholder">
                                <span>✨</span>
                                <span>Resolution Photo</span>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="compare-overlay">
                    {beforeImage && <img src={beforeImage} alt="Before" className="compare-img" style={{ opacity: 0.5 }} />}
                    {afterImage && <img src={afterImage} alt="After" className="compare-img compare-overlay-after" />}
                    {!beforeImage && !afterImage && (
                        <div className="compare-placeholder" style={{ height: '200px' }}>
                            <span>📷</span><span>No images yet</span>
                        </div>
                    )}
                </div>
            )}

            {/* AI Cleanliness Delta */}
            {aiDelta && (
                <div className="compare-delta animate-scale-in">
                    <div className="delta-header">
                        <span>🤖 AI Cleanliness Analysis</span>
                    </div>
                    <div className="delta-scores">
                        <div className="delta-score">
                            <span className="delta-value" style={{ color: 'var(--crimson-400)' }}>
                                {aiDelta.beforeScore}%
                            </span>
                            <span className="delta-label">Before</span>
                        </div>
                        <div className="delta-arrow">
                            <span style={{ fontSize: '1.5rem', color: 'var(--emerald-400)' }}>→</span>
                            <span className="delta-change" style={{
                                color: aiDelta.delta > 40 ? 'var(--emerald-400)' : 'var(--amber-400)'
                            }}>
                                +{aiDelta.delta}
                            </span>
                        </div>
                        <div className="delta-score">
                            <span className="delta-value" style={{ color: 'var(--emerald-400)' }}>
                                {aiDelta.afterScore}%
                            </span>
                            <span className="delta-label">After</span>
                        </div>
                    </div>
                    <div className="delta-bar">
                        <div className="delta-bar-fill" style={{ width: `${aiDelta.afterScore}%` }} />
                    </div>
                    <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 'var(--space-sm)' }}>
                        {aiDelta.delta > 50 ? '🌟 Excellent cleanup!' : aiDelta.delta > 30 ? '👍 Good improvement' : '⚠️ Partial cleanup'}
                    </div>
                </div>
            )}

            <style>{`
        .compare-container { width: 100%; }
        .compare-header {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: var(--space-md);
        }
        .compare-side {
          display: grid; grid-template-columns: 1fr auto 1fr; gap: var(--space-sm);
          align-items: center;
        }
        .compare-panel { position: relative; }
        .compare-label {
          position: absolute; top: 8px; left: 8px; z-index: 2;
          padding: 0.15rem 0.5rem; border-radius: var(--radius-full);
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.06em;
        }
        .compare-label-before { background: rgba(239, 68, 68, 0.8); color: white; }
        .compare-label-after { background: rgba(16, 185, 129, 0.8); color: white; }
        .compare-img {
          width: 100%; height: 180px; object-fit: cover;
          border-radius: var(--radius-md); display: block;
        }
        .compare-placeholder {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: var(--space-sm); height: 180px;
          background: var(--bg-elevated); border: 2px dashed var(--border-default);
          border-radius: var(--radius-md); color: var(--text-muted); font-size: 0.8rem;
        }
        .compare-placeholder span:first-child { font-size: 2rem; opacity: 0.3; }
        .compare-divider {
          display: flex; align-items: center; justify-content: center;
        }
        .compare-arrow {
          width: 28px; height: 28px; border-radius: 50%;
          background: var(--bg-elevated); border: 1px solid var(--border-default);
          display: flex; align-items: center; justify-content: center;
          color: var(--emerald-400); font-size: 0.9rem;
        }
        .compare-overlay { position: relative; border-radius: var(--radius-md); overflow: hidden; }
        .compare-overlay-after {
          position: absolute; inset: 0; opacity: 0.6;
          clip-path: inset(0 0 0 50%);
        }
        .compare-delta {
          margin-top: var(--space-md); padding: var(--space-md);
          background: var(--bg-elevated); border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
        }
        .delta-header {
          font-size: 0.8rem; font-weight: 600; margin-bottom: var(--space-md);
          text-align: center; color: var(--text-secondary);
        }
        .delta-scores {
          display: flex; justify-content: center; align-items: center;
          gap: var(--space-xl);
        }
        .delta-score { text-align: center; }
        .delta-value { font-size: 1.4rem; font-weight: 700; font-family: var(--font-mono); }
        .delta-label { display: block; font-size: 0.7rem; color: var(--text-muted); margin-top: 0.15rem; }
        .delta-arrow { text-align: center; }
        .delta-change {
          display: block; font-weight: 700; font-family: var(--font-mono); font-size: 0.9rem;
        }
        .delta-bar {
          height: 4px; width: 100%; background: var(--bg-surface);
          border-radius: var(--radius-full); margin-top: var(--space-md); overflow: hidden;
        }
        .delta-bar-fill {
          height: 100%; border-radius: var(--radius-full);
          background: linear-gradient(90deg, var(--crimson-400), var(--amber-400), var(--emerald-400));
          transition: width 1s ease-out;
        }
        @media (max-width: 768px) {
          .compare-side { grid-template-columns: 1fr; }
          .compare-divider { transform: rotate(90deg); margin: var(--space-sm) 0; }
        }
      `}</style>
        </div>
    );
}
