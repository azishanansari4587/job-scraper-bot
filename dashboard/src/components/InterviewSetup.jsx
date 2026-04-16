import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mic, Video, VideoOff, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';

/**
 * Pre-Interview Setup Screen
 * - Target Role, Tech Stack, Interview Type, Difficulty
 * - Camera + Mic hardware check
 * - Pulsing "Start Simulation" CTA
 */
export default function InterviewSetup({ onStart }) {
    const [config, setConfig] = useState({
        role: '',
        techStack: '',
        interviewType: 'technical',
        difficulty: 'mid',
    });
    const [micReady, setMicReady] = useState(false);
    const [camReady, setCamReady] = useState(false);
    const [checkingHardware, setCheckingHardware] = useState(true);
    const [hwError, setHwError] = useState(null);
    const previewRef = useRef(null);

    // Request actual hardware access on mount
    useEffect(() => {
        let currentStream = null;

        const checkHardware = async () => {
            setCheckingHardware(true);
            setHwError(null);
            try {
                // Request live video and audio
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                });

                currentStream = stream;

                // If we get here, permission is granted
                setMicReady(true);
                setCamReady(true);

                // Attach to preview video element
                if (previewRef.current) {
                    previewRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Hardware access error:", err);
                setHwError(err.message || "Permission denied or device not found");
                setMicReady(false);
                setCamReady(false);
            } finally {
                setCheckingHardware(false);
            }
        };

        checkHardware();

        // Cleanup: stop tracks when unmounting so camera light goes off 
        // until the Arena component requests it again
        return () => {
            if (currentStream) {
                currentStream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setConfig(prev => ({ ...prev, [name]: value }));
    };

    const canStart = config.role && micReady && camReady;

    const handleStart = () => {
        if (canStart) {
            onStart(config);
        }
    };

    return (
        <motion.div
            className="iv-setup"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
        >
            {/* Header */}
            <div className="iv-setup-header">
                <div className="iv-setup-icon">
                    <div className="iv-orb-mini"></div>
                </div>
                <h2>AI Mock Interview</h2>
                <p>Configure your session and get ready. The AI will adapt to your chosen role and difficulty.</p>
            </div>

            <div className="iv-setup-grid">
                {/* Left: Configuration Form */}
                <div className="iv-setup-form-card">
                    <h3>⚙️ Interview Configuration</h3>

                    <div className="iv-form-group">
                        <label>Target Role <span className="iv-required">*</span></label>
                        <div className="iv-select-wrapper">
                            <select name="role" value={config.role} onChange={handleChange}>
                                <option value="">Select Role...</option>
                                <option value="software-engineer">Software Engineer</option>
                                <option value="frontend-developer">Frontend Developer</option>
                                <option value="backend-developer">Backend Developer</option>
                                <option value="fullstack-developer">Full Stack Developer</option>
                                <option value="data-scientist">Data Scientist</option>
                                <option value="devops-engineer">DevOps Engineer</option>
                                <option value="product-manager">Product Manager</option>
                                <option value="ml-engineer">ML Engineer</option>
                                <option value="mobile-developer">Mobile Developer</option>
                                <option value="qa-engineer">QA Engineer</option>
                            </select>
                            <ChevronDown size={16} className="iv-select-icon" />
                        </div>
                    </div>

                    <div className="iv-form-group">
                        <label>Tech Stack / Domain</label>
                        <div className="iv-select-wrapper">
                            <select name="techStack" value={config.techStack} onChange={handleChange}>
                                <option value="">Select Focus Area...</option>
                                <option value="react">React / Next.js</option>
                                <option value="node">Node.js / Express</option>
                                <option value="python">Python / Django</option>
                                <option value="java">Java / Spring Boot</option>
                                <option value="system-design">System Design</option>
                                <option value="dsa">Data Structures & Algorithms</option>
                                <option value="aws">AWS / Cloud</option>
                                <option value="ml">Machine Learning</option>
                                <option value="sql">SQL / Databases</option>
                                <option value="general">General / Mixed</option>
                            </select>
                            <ChevronDown size={16} className="iv-select-icon" />
                        </div>
                    </div>

                    <div className="iv-form-row">
                        <div className="iv-form-group">
                            <label>Interview Type</label>
                            <div className="iv-type-pills">
                                {[
                                    { id: 'technical', label: '🧠 Technical', sub: 'DSA & Coding' },
                                    { id: 'behavioral', label: '🗣️ Behavioral', sub: 'STAR Method' },
                                    { id: 'cultural', label: '🤝 Cultural', sub: 'Values Fit' },
                                ].map(type => (
                                    <button
                                        key={type.id}
                                        className={`iv-type-pill ${config.interviewType === type.id ? 'active' : ''}`}
                                        onClick={() => setConfig(prev => ({ ...prev, interviewType: type.id }))}
                                    >
                                        <span className="iv-pill-label">{type.label}</span>
                                        <span className="iv-pill-sub">{type.sub}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="iv-form-group">
                        <label>Difficulty Level</label>
                        <div className="iv-difficulty-bar">
                            {[
                                { id: 'fresher', label: 'Fresher', color: '#4ade80' },
                                { id: 'junior', label: 'Junior', color: '#22d3ee' },
                                { id: 'mid', label: 'Mid-Level', color: '#a78bfa' },
                                { id: 'senior', label: 'Senior', color: '#f97316' },
                                { id: 'lead', label: 'Lead+', color: '#ef4444' },
                            ].map(level => (
                                <button
                                    key={level.id}
                                    className={`iv-diff-btn ${config.difficulty === level.id ? 'active' : ''}`}
                                    onClick={() => setConfig(prev => ({ ...prev, difficulty: level.id }))}
                                    style={{ '--diff-color': level.color }}
                                >
                                    {level.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Hardware Check */}
                <div className="iv-setup-hw-card">
                    <h3>🔧 Hardware Check</h3>
                    <p className="iv-hw-subtitle">We need access to your microphone and camera for the simulation.</p>

                    <div className="iv-hw-checks">
                        <motion.div
                            className={`iv-hw-item ${micReady ? 'ready' : ''}`}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <div className="iv-hw-icon-wrap">
                                <Mic size={24} />
                            </div>
                            <div className="iv-hw-info">
                                <span className="iv-hw-label">Microphone</span>
                                <span className="iv-hw-status">
                                    {micReady ? 'Connected & Ready' : 'Checking...'}
                                </span>
                            </div>
                            <div className="iv-hw-indicator">
                                {micReady ? (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 400 }}
                                    >
                                        <CheckCircle size={22} className="iv-check-green" />
                                    </motion.div>
                                ) : (
                                    <div className="iv-hw-spinner"></div>
                                )}
                            </div>
                        </motion.div>

                        <motion.div
                            className={`iv-hw-item ${camReady ? 'ready' : ''}`}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 }}
                        >
                            <div className="iv-hw-icon-wrap">
                                <Video size={24} />
                            </div>
                            <div className="iv-hw-info">
                                <span className="iv-hw-label">Camera</span>
                                <span className="iv-hw-status">
                                    {camReady ? 'Connected & Ready' : 'Checking...'}
                                </span>
                            </div>
                            <div className="iv-hw-indicator">
                                {camReady ? (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 400 }}
                                    >
                                        <CheckCircle size={22} className="iv-check-green" />
                                    </motion.div>
                                ) : (
                                    <div className="iv-hw-spinner"></div>
                                )}
                            </div>
                        </motion.div>
                    </div>

                    {/* Camera Preview */}
                    <div className="iv-cam-preview">
                        {camReady ? (
                            <div className="iv-cam-live-wrap">
                                <video
                                    ref={previewRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="iv-cam-video-element"
                                />
                                <div className="iv-cam-overlay-text">
                                    <Video size={16} /> Live Preview
                                </div>
                            </div>
                        ) : (
                            <div className="iv-cam-placeholder">
                                {checkingHardware ? (
                                    <>
                                        <div className="iv-hw-spinner"></div>
                                        <span>Initializing camera...</span>
                                    </>
                                ) : (
                                    <>
                                        <VideoOff size={32} />
                                        <span>Camera Unavailable</span>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {(!micReady || !camReady) && !checkingHardware && (
                        <div className="iv-hw-warning">
                            <AlertCircle size={14} />
                            <span>{hwError ? `Error: ${hwError}. Please allow permissions.` : 'Please allow browser permissions for mic & camera'}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Start Button */}
            <motion.div
                className="iv-start-section"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            >
                <button
                    className={`iv-start-btn ${canStart ? 'ready' : 'disabled'}`}
                    onClick={handleStart}
                    disabled={!canStart}
                >
                    <span className="iv-start-glow"></span>
                    <span className="iv-start-text">🚀 Start Simulation</span>
                </button>
                {!canStart && (
                    <p className="iv-start-hint">Select a role and ensure hardware is ready to begin</p>
                )}
            </motion.div>
        </motion.div>
    );
}
