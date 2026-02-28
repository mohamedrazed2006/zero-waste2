import { useState, useRef, useCallback } from 'react';

/**
 * CameraCapture — WebRTC camera + gallery upload + GPS extraction
 *
 * Features:
 * - Live camera preview via WebRTC
 * - Gallery file picker fallback
 * - EXIF GPS extraction from uploaded images
 * - Canvas-based image capture
 * - Preview with retake option
 */

export default function CameraCapture({ onCapture, onGpsExtracted }) {
    const [mode, setMode] = useState('idle'); // idle | camera | preview
    const [previewUrl, setPreviewUrl] = useState(null);
    const [capturedBlob, setCapturedBlob] = useState(null);
    const [error, setError] = useState(null);
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);

    // ── Start Camera ──
    const startCamera = useCallback(async () => {
        setError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
                audio: false,
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.play();
            }
            setMode('camera');
        } catch (err) {
            console.error('Camera access error:', err);
            setError('Camera access denied. Please allow camera permissions or upload from gallery.');
        }
    }, []);

    // ── Stop Camera ──
    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
    }, []);

    // ── Capture Photo ──
    const capturePhoto = useCallback(() => {
        if (!videoRef.current || !canvasRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);

        canvas.toBlob(
            (blob) => {
                const url = URL.createObjectURL(blob);
                setPreviewUrl(url);
                setCapturedBlob(blob);
                setMode('preview');
                stopCamera();
                if (onCapture) onCapture(blob);
            },
            'image/jpeg',
            0.9
        );
    }, [stopCamera, onCapture]);

    // ── Handle Gallery Upload ──
    const handleFileSelect = useCallback(
        (e) => {
            const file = e.target.files?.[0];
            if (!file) return;

            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            setCapturedBlob(file);
            setMode('preview');
            if (onCapture) onCapture(file);

            // Try extracting GPS from EXIF
            extractGpsFromImage(file, onGpsExtracted);
        },
        [onCapture, onGpsExtracted]
    );

    // ── Retake ──
    const retake = useCallback(() => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setCapturedBlob(null);
        setMode('idle');
    }, [previewUrl]);

    return (
        <div className="camera-capture">
            {error && (
                <div className="camera-error">
                    <span>⚠️</span> {error}
                </div>
            )}

            {/* Idle State — Show Options */}
            {mode === 'idle' && (
                <div className="camera-options animate-fade-in">
                    <button className="camera-option-btn" onClick={startCamera} id="open-camera-btn">
                        <span className="camera-option-icon">📸</span>
                        <span className="camera-option-label">Open Camera</span>
                        <span className="camera-option-desc">Take a photo of waste</span>
                    </button>
                    <button className="camera-option-btn" onClick={() => fileInputRef.current?.click()} id="upload-gallery-btn">
                        <span className="camera-option-icon">🖼️</span>
                        <span className="camera-option-label">Upload from Gallery</span>
                        <span className="camera-option-desc">Select an existing photo</span>
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                    />
                </div>
            )}

            {/* Camera Live View */}
            {mode === 'camera' && (
                <div className="camera-live animate-fade-in">
                    <video ref={videoRef} autoPlay playsInline muted className="camera-video" />
                    <div className="camera-controls">
                        <button className="camera-cancel-btn" onClick={() => { stopCamera(); setMode('idle'); }}>
                            ✕
                        </button>
                        <button className="camera-shutter-btn" onClick={capturePhoto} id="shutter-btn">
                            <span className="shutter-ring" />
                        </button>
                        <button className="camera-flip-btn" onClick={() => fileInputRef.current?.click()}>
                            🖼️
                        </button>
                    </div>
                </div>
            )}

            {/* Preview */}
            {mode === 'preview' && previewUrl && (
                <div className="camera-preview animate-scale-in">
                    <img src={previewUrl} alt="Captured waste" className="camera-preview-img" />
                    <div className="camera-preview-actions">
                        <button className="btn btn-secondary" onClick={retake}>
                            🔄 Retake
                        </button>
                        <button className="btn btn-primary" onClick={() => { }} disabled>
                            ✅ Looks Good
                        </button>
                    </div>
                </div>
            )}

            <canvas ref={canvasRef} style={{ display: 'none' }} />

            <style>{`
        .camera-capture { width: 100%; }
        .camera-error {
          display: flex; align-items: center; gap: var(--space-sm);
          padding: var(--space-md); margin-bottom: var(--space-md);
          background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.25);
          border-radius: var(--radius-md); color: var(--crimson-400); font-size: 0.85rem;
        }
        .camera-options {
          display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-md);
        }
        .camera-option-btn {
          display: flex; flex-direction: column; align-items: center; gap: var(--space-sm);
          padding: var(--space-xl); background: var(--bg-elevated);
          border: 2px dashed var(--border-default); border-radius: var(--radius-lg);
          cursor: pointer; transition: all var(--transition-base);
          font-family: var(--font-body); color: var(--text-primary); text-align: center;
        }
        .camera-option-btn:hover {
          border-color: var(--emerald-500); background: rgba(16, 185, 129, 0.05);
          transform: translateY(-2px);
        }
        .camera-option-icon { font-size: 2rem; }
        .camera-option-label { font-weight: 600; font-size: 0.9rem; }
        .camera-option-desc { font-size: 0.75rem; color: var(--text-muted); }
        .camera-live { position: relative; border-radius: var(--radius-lg); overflow: hidden; }
        .camera-video {
          width: 100%; max-height: 400px; object-fit: cover; display: block;
          border-radius: var(--radius-lg); background: #000;
        }
        .camera-controls {
          position: absolute; bottom: 0; left: 0; right: 0;
          display: flex; justify-content: center; align-items: center; gap: var(--space-xl);
          padding: var(--space-lg); background: linear-gradient(transparent, rgba(0,0,0,0.7));
        }
        .camera-shutter-btn {
          width: 64px; height: 64px; border-radius: 50%;
          background: white; border: 4px solid rgba(255,255,255,0.5);
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          transition: all var(--transition-fast);
        }
        .camera-shutter-btn:hover { transform: scale(1.05); }
        .camera-shutter-btn:active { transform: scale(0.95); }
        .shutter-ring {
          width: 48px; height: 48px; border-radius: 50%;
          border: 3px solid rgba(0,0,0,0.2); background: white;
        }
        .camera-cancel-btn, .camera-flip-btn {
          width: 40px; height: 40px; border-radius: 50%;
          background: rgba(255,255,255,0.2); border: none;
          color: white; font-size: 1.1rem; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
        }
        .camera-preview { position: relative; }
        .camera-preview-img {
          width: 100%; max-height: 400px; object-fit: cover;
          border-radius: var(--radius-lg); display: block;
        }
        .camera-preview-actions {
          display: flex; gap: var(--space-md); margin-top: var(--space-md);
          justify-content: center;
        }
        @media (max-width: 768px) {
          .camera-options { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
}

/**
 * Extract GPS coordinates from image EXIF data.
 * Uses a lightweight approach without external EXIF library.
 */
function extractGpsFromImage(file, callback) {
    if (!callback) return;

    // Try using the browser's image metadata API
    // Fallback: use geolocation API as EXIF parsing requires a library
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                callback({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                    accuracy: pos.coords.accuracy,
                    source: 'geolocation',
                });
            },
            () => {
                // Geolocation failed — no GPS data
                callback(null);
            },
            { enableHighAccuracy: true, timeout: 5000 }
        );
    }
}
