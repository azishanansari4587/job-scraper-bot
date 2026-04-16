import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, ChevronDown, ChevronUp, TrendingUp, MessageSquare, Cpu, Shield } from 'lucide-react';

/**
 * Post-Interview Feedback Dashboard (Bento Grid)
 * - Circular score ring
 * - Metric cards (Communication, Technical, Confidence)
 * - Q&A accordion breakdown
 * - Improvement tips
 * - CTAs
 */
export default function InterviewFeedback({ results, onRetry, onBack }) {
    const [expandedQ, setExpandedQ] = useState(null);

    const toggleQuestion = (i) => {
        setExpandedQ(expandedQ === i ? null : i);
    };

    // Score ring calculations
    const score = results.overallScore;
    const circumference = 2 * Math.PI * 54; // radius = 54
    const strokeOffset = circumference - (score / 100) * circumference;

    const getScoreColor = (s) => {
        if (s >= 80) return '#00ff88';
        if (s >= 60) return '#fbbf24';
        return '#ef4444';
    };

    const getScoreLabel = (s) => {
        if (s >= 90) return 'Outstanding';
        if (s >= 80) return 'Excellent';
        if (s >= 70) return 'Good';
        if (s >= 60) return 'Average';
        return 'Needs Work';
    };

    return (
        <motion.div
            className="iv-feedback"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.5 }}
        >
            {/* Header */}
            <div className="iv-feedback-header">
                <h2>📊 Interview Performance Report</h2>
                <p>Here's your detailed breakdown from the {results.config?.interviewType} interview • Duration: {results.duration}</p>
            </div>

            {/* Bento Grid */}
            <div className="iv-bento-grid">
                {/* Score Ring — Large Card */}
                <motion.div
                    className="iv-bento-card iv-score-card"
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                >
                    <div className="iv-score-ring-container">
                        <svg className="iv-score-ring" viewBox="0 0 120 120">
                            {/* Background circle */}
                            <circle
                                cx="60" cy="60" r="54"
                                fill="none"
                                stroke="rgba(255,255,255,0.06)"
                                strokeWidth="8"
                            />
                            {/* Progress circle */}
                            <motion.circle
                                cx="60" cy="60" r="54"
                                fill="none"
                                stroke={getScoreColor(score)}
                                strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset: strokeOffset }}
                                transition={{ duration: 1.5, delay: 0.5, ease: 'easeOut' }}
                                style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
                            />
                        </svg>
                        <div className="iv-score-value">
                            <motion.span
                                className="iv-score-number"
                                style={{ color: getScoreColor(score) }}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1 }}
                            >
                                {score}
                            </motion.span>
                            <span className="iv-score-percent">%</span>
                        </div>
                    </div>
                    <div className="iv-score-meta">
                        <span className="iv-score-label" style={{ color: getScoreColor(score) }}>{getScoreLabel(score)}</span>
                        <span className="iv-score-sub">Overall Performance</span>
                    </div>
                </motion.div>

                {/* Metric Cards */}
                <motion.div
                    className="iv-bento-card iv-metric-card"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <div className="iv-metric-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa' }}>
                        <MessageSquare size={20} />
                    </div>
                    <div className="iv-metric-info">
                        <span className="iv-metric-label">Communication</span>
                        <span className="iv-metric-score">{results.metrics.communication}%</span>
                    </div>
                    <div className="iv-metric-bar">
                        <motion.div
                            className="iv-metric-bar-fill"
                            style={{ background: '#3b82f6' }}
                            initial={{ width: 0 }}
                            animate={{ width: `${results.metrics.communication}%` }}
                            transition={{ delay: 0.6, duration: 1 }}
                        />
                    </div>
                </motion.div>

                <motion.div
                    className="iv-bento-card iv-metric-card"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <div className="iv-metric-icon" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#a78bfa' }}>
                        <Cpu size={20} />
                    </div>
                    <div className="iv-metric-info">
                        <span className="iv-metric-label">Technical Accuracy</span>
                        <span className="iv-metric-score">{results.metrics.technical}%</span>
                    </div>
                    <div className="iv-metric-bar">
                        <motion.div
                            className="iv-metric-bar-fill"
                            style={{ background: '#a855f7' }}
                            initial={{ width: 0 }}
                            animate={{ width: `${results.metrics.technical}%` }}
                            transition={{ delay: 0.7, duration: 1 }}
                        />
                    </div>
                </motion.div>

                <motion.div
                    className="iv-bento-card iv-metric-card"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <div className="iv-metric-icon" style={{ background: 'rgba(0, 255, 136, 0.12)', color: '#00ff88' }}>
                        <Shield size={20} />
                    </div>
                    <div className="iv-metric-info">
                        <span className="iv-metric-label">Confidence Level</span>
                        <span className="iv-metric-score">{results.metrics.confidence}%</span>
                    </div>
                    <div className="iv-metric-bar">
                        <motion.div
                            className="iv-metric-bar-fill"
                            style={{ background: '#00ff88' }}
                            initial={{ width: 0 }}
                            animate={{ width: `${results.metrics.confidence}%` }}
                            transition={{ delay: 0.8, duration: 1 }}
                        />
                    </div>
                </motion.div>
            </div>

            {/* Q&A Breakdown Accordion */}
            <motion.div
                className="iv-qa-section"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
            >
                <h3>📝 Question-by-Question Breakdown</h3>
                <div className="iv-qa-list">
                    {results.questions.map((q, i) => (
                        <div key={i} className={`iv-qa-item ${expandedQ === i ? 'expanded' : ''}`}>
                            <button className="iv-qa-toggle" onClick={() => toggleQuestion(i)}>
                                <div className="iv-qa-left">
                                    <span className="iv-qa-num">Q{i + 1}</span>
                                    <span className="iv-qa-question">{q.question}</span>
                                </div>
                                <div className="iv-qa-right">
                                    <span
                                        className="iv-qa-score-badge"
                                        style={{
                                            background: `${getScoreColor(q.score)}15`,
                                            color: getScoreColor(q.score),
                                            border: `1px solid ${getScoreColor(q.score)}30`,
                                        }}
                                    >
                                        {q.score}%
                                    </span>
                                    {expandedQ === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                </div>
                            </button>

                            {expandedQ === i && (
                                <motion.div
                                    className="iv-qa-body"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="iv-qa-compare">
                                        <div className="iv-qa-block user-block">
                                            <span className="iv-qa-block-label">👤 Your Answer</span>
                                            <p>{q.userAnswer}</p>
                                        </div>
                                        <div className="iv-qa-block ideal-block">
                                            <span className="iv-qa-block-label">✨ Ideal Answer</span>
                                            <p>{q.idealAnswer}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Improvement Tips */}
            <motion.div
                className="iv-improve-section"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            >
                <h3>🎯 Areas of Improvement</h3>
                <div className="iv-improve-list">
                    {results.improvements.map((tip, i) => (
                        <motion.div
                            key={i}
                            className="iv-improve-item"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 1.2 + i * 0.15 }}
                        >
                            <TrendingUp size={16} className="iv-improve-icon" />
                            <span>{tip}</span>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* CTAs */}
            <div className="iv-feedback-actions">
                <button className="btn btn-ghost" onClick={onBack}>
                    <ArrowLeft size={16} />
                    <span>Back to Dashboard</span>
                </button>
                <button className="btn btn-primary btn-lg" onClick={onRetry}>
                    <RotateCcw size={16} />
                    <span>Retry Interview</span>
                </button>
            </div>
        </motion.div>
    );
}
