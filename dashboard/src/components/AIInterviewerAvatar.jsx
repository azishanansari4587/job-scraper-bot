import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * AIInterviewerAvatar — "Job Wala Baba"
 * SVG-based animated face with 4 emotion states + speaking lip-sync.
 */

const EMOTION_CONFIG = {
    neutral: {
        color: '#6c63ff',
        glow: 'rgba(108, 99, 255, 0.4)',
        label: 'Neutral',
        emoji: '😐',
        // SVG params
        leftBrowY: 38,
        rightBrowY: 38,
        leftBrowRotate: 0,
        rightBrowRotate: 0,
        eyeScaleY: 1,
        mouthD: 'M 30 68 Q 50 72 70 68',  // slight neutral
        mouthStroke: '#6c63ff',
        cheekOpacity: 0,
    },
    impressed: {
        color: '#00ff88',
        glow: 'rgba(0, 255, 136, 0.45)',
        label: 'Impressed!',
        emoji: '😊',
        leftBrowY: 30,
        rightBrowY: 30,
        leftBrowRotate: -8,
        rightBrowRotate: 8,
        eyeScaleY: 1.25,
        mouthD: 'M 28 66 Q 50 80 72 66',  // big smile
        mouthStroke: '#00ff88',
        cheekOpacity: 0.35,
    },
    thinking: {
        color: '#f59e0b',
        glow: 'rgba(245, 158, 11, 0.4)',
        label: 'Thinking...',
        emoji: '🤔',
        leftBrowY: 34,
        rightBrowY: 40,
        leftBrowRotate: 12,
        rightBrowRotate: 0,
        eyeScaleY: 0.75,
        mouthD: 'M 32 70 Q 46 68 68 70',  // flat / slightly off-center
        mouthStroke: '#f59e0b',
        cheekOpacity: 0,
    },
    concerned: {
        color: '#ef4444',
        glow: 'rgba(239, 68, 68, 0.4)',
        label: 'Concerned',
        emoji: '😟',
        leftBrowY: 38,
        rightBrowY: 38,
        leftBrowRotate: -12,
        rightBrowRotate: 12,
        eyeScaleY: 0.85,
        mouthD: 'M 30 72 Q 50 64 70 72',  // frown
        mouthStroke: '#ef4444',
        cheekOpacity: 0,
    },
};

// Mouth paths for speaking animation (alternating open / closed)
const MOUTH_OPEN = 'M 30 65 Q 50 80 70 65';
const MOUTH_CLOSED = 'M 32 68 Q 50 73 68 68';

export default function AIInterviewerAvatar({ emotion = 'neutral', isSpeaking = false, orbState = 'idle' }) {
    const [mouthOpen, setMouthOpen] = useState(false);
    const cfg = EMOTION_CONFIG[emotion] || EMOTION_CONFIG.neutral;

    // Lip-sync: toggle mouth every 200ms while speaking
    useEffect(() => {
        if (!isSpeaking) {
            setMouthOpen(false);
            return;
        }
        const interval = setInterval(() => {
            setMouthOpen(prev => !prev);
        }, 200);
        return () => clearInterval(interval);
    }, [isSpeaking]);

    // Decide which mouth path to use
    const currentMouthD = isSpeaking
        ? (mouthOpen ? MOUTH_OPEN : MOUTH_CLOSED)
        : cfg.mouthD;

    return (
        <div className="iv-avatar-wrapper">
            {/* Outer glow ring */}
            <motion.div
                className="iv-avatar-ring"
                style={{ '--avatar-color': cfg.color, '--avatar-glow': cfg.glow }}
                animate={{
                    boxShadow: isSpeaking
                        ? [`0 0 30px ${cfg.glow}`, `0 0 60px ${cfg.glow}`, `0 0 30px ${cfg.glow}`]
                        : `0 0 24px ${cfg.glow}`
                }}
                transition={{ duration: 0.6, repeat: isSpeaking ? Infinity : 0, ease: 'easeInOut' }}
            >
                {/* SVG Face */}
                <svg
                    className="iv-avatar-svg"
                    viewBox="0 0 100 100"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    {/* Gradient defs */}
                    <defs>
                        <radialGradient id="faceGrad" cx="50%" cy="40%" r="60%">
                            <stop offset="0%" stopColor="#2a2a5a" />
                            <stop offset="100%" stopColor="#0d0d2b" />
                        </radialGradient>
                        <radialGradient id="eyeGrad" cx="50%" cy="30%" r="70%">
                            <stop offset="0%" stopColor={cfg.color} />
                            <stop offset="100%" stopColor={cfg.color + '88'} />
                        </radialGradient>
                    </defs>

                    {/* Face base */}
                    <circle cx="50" cy="50" r="46" fill="url(#faceGrad)" stroke={cfg.color} strokeWidth="1.5" strokeOpacity="0.4" />

                    {/* Hair */}
                    <ellipse cx="50" cy="12" rx="24" ry="10" fill="#1a1a3e" />
                    <path d="M 26 14 Q 22 8 28 4 Q 50 -2 72 4 Q 78 8 74 14" fill="#1a1a3e" />

                    {/* Beard / facial hair */}
                    <ellipse cx="50" cy="82" rx="18" ry="8" fill="#1a1a3e" opacity="0.7" />
                    <path d="M 34 75 Q 50 88 66 75" fill="none" stroke="#1a1a3e" strokeWidth="3" opacity="0.5" />

                    {/* Glasses frame */}
                    <rect x="22" y="40" width="22" height="14" rx="5" fill="none" stroke={cfg.color} strokeWidth="1.2" strokeOpacity="0.6" />
                    <rect x="56" y="40" width="22" height="14" rx="5" fill="none" stroke={cfg.color} strokeWidth="1.2" strokeOpacity="0.6" />
                    <line x1="44" y1="47" x2="56" y2="47" stroke={cfg.color} strokeWidth="1" strokeOpacity="0.5" />
                    <line x1="22" y1="45" x2="16" y2="43" stroke={cfg.color} strokeWidth="1" strokeOpacity="0.4" />
                    <line x1="78" y1="45" x2="84" y2="43" stroke={cfg.color} strokeWidth="1" strokeOpacity="0.4" />

                    {/* Left eye */}
                    <motion.ellipse
                        cx="33" cy="47" rx="6" ry="5"
                        fill="url(#eyeGrad)"
                        animate={{ ry: 5 * cfg.eyeScaleY }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                    />
                    <circle cx="34" cy="46" r="1.5" fill="white" opacity="0.8" />

                    {/* Right eye */}
                    <motion.ellipse
                        cx="67" cy="47" rx="6" ry="5"
                        fill="url(#eyeGrad)"
                        animate={{ ry: 5 * cfg.eyeScaleY }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                    />
                    <circle cx="68" cy="46" r="1.5" fill="white" opacity="0.8" />

                    {/* Left eyebrow */}
                    <motion.path
                        d="M 24 38 Q 33 35 42 38"
                        fill="none"
                        stroke={cfg.color}
                        strokeWidth="2"
                        strokeLinecap="round"
                        animate={{
                            d: `M 24 ${cfg.leftBrowY - 3} Q 33 ${cfg.leftBrowY - 5} 42 ${cfg.leftBrowY - 3}`,
                            rotate: cfg.leftBrowRotate
                        }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        style={{ transformOrigin: '33px 38px' }}
                    />

                    {/* Right eyebrow */}
                    <motion.path
                        d="M 58 38 Q 67 35 76 38"
                        fill="none"
                        stroke={cfg.color}
                        strokeWidth="2"
                        strokeLinecap="round"
                        animate={{
                            d: `M 58 ${cfg.rightBrowY - 3} Q 67 ${cfg.rightBrowY - 5} 76 ${cfg.rightBrowY - 3}`,
                            rotate: cfg.rightBrowRotate
                        }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        style={{ transformOrigin: '67px 38px' }}
                    />

                    {/* Cheeks (blush for impressed) */}
                    <motion.ellipse cx="24" cy="58" rx="8" ry="5" fill="#ff6b8a"
                        animate={{ opacity: cfg.cheekOpacity }}
                        transition={{ duration: 0.4 }}
                    />
                    <motion.ellipse cx="76" cy="58" rx="8" ry="5" fill="#ff6b8a"
                        animate={{ opacity: cfg.cheekOpacity }}
                        transition={{ duration: 0.4 }}
                    />

                    {/* Mouth — animated */}
                    <motion.path
                        d={currentMouthD}
                        fill="none"
                        stroke={cfg.mouthStroke}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        animate={{ d: currentMouthD }}
                        transition={{ duration: 0.15, ease: 'easeInOut' }}
                    />

                    {/* Tie / collar */}
                    <path d="M 42 96 L 50 88 L 58 96" fill={cfg.color} opacity="0.5" />
                    <path d="M 44 96 L 50 105 L 56 96" fill={cfg.color} opacity="0.3" />
                </svg>
            </motion.div>

            {/* Name badge */}
            <div className="iv-avatar-name-badge">
                <span className="iv-avatar-name">Job Wala Baba</span>
                <span className="iv-avatar-title">Senior Tech Interviewer</span>
            </div>

            {/* Emotion label */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={emotion}
                    className="iv-emotion-label"
                    style={{ '--emotion-color': cfg.color }}
                    initial={{ opacity: 0, y: 6, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                >
                    <span>{cfg.emoji}</span>
                    <span>{cfg.label}</span>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
