import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Video, VideoOff, Code, Square, Pause, Play, X, Volume2, VolumeX, Send, Zap } from 'lucide-react';
import Editor from '@monaco-editor/react';
import AIInterviewerAvatar from './AIInterviewerAvatar';

/**
 * InterviewArena v2 — "Job Wala Baba" Real Interviewer Experience
 * - Cinematic split-screen layout
 * - Animated AI avatar with lip-sync & live emotions
 * - Live score HUD + streak counter
 * - 3-2-1 skippable countdown
 * - CSS waveform synced to voice state
 * - Topic hint pill
 */

import { startInterviewSession, sendInterviewChat, endInterviewSession, runCode } from '../services/api';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function speakText(text) {
    return new Promise((resolve) => {
        if (!window.speechSynthesis) { resolve(); return; }
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.95;
        utterance.pitch = 0.9;
        utterance.volume = 1.0;
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find(v =>
            v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Microsoft') || v.name.includes('Natural'))
        ) || voices.find(v => v.lang.startsWith('en'));
        if (preferred) utterance.voice = preferred;
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
    });
}

// ── Waveform Bars Component ──────────────────────────────────────
function VoiceWaveform({ active, color = '#6c63ff' }) {
    return (
        <div className={`iv-waveform ${active ? 'active' : ''}`} style={{ '--waveform-color': color }}>
            {[...Array(12)].map((_, i) => (
                <div key={i} className="iv-waveform-bar" style={{ animationDelay: `${i * 0.08}s` }} />
            ))}
        </div>
    );
}

// ── Countdown Overlay ────────────────────────────────────────────
function CountdownOverlay({ count, onSkip }) {
    return (
        <motion.div
            className="iv-countdown-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onSkip}
        >
            <div className="iv-countdown-content">
                <div className="iv-countdown-label">Interview Starting</div>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={count}
                        className="iv-countdown-number"
                        initial={{ scale: 1.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                    >
                        {count}
                    </motion.div>
                </AnimatePresence>
                <div className="iv-countdown-sub">Click anywhere to skip</div>
                <div className="iv-countdown-dots">
                    {[3, 2, 1].map(n => (
                        <div key={n} className={`iv-countdown-dot ${n >= count ? 'active' : ''}`} />
                    ))}
                </div>
            </div>
        </motion.div>
    );
}

// ── Score HUD ────────────────────────────────────────────────────
function ScoreHUD({ score, visible }) {
    if (!visible || score === null) return null;
    const color = score >= 80 ? '#00ff88' : score >= 60 ? '#f59e0b' : '#ef4444';
    const label = score >= 80 ? 'Great!' : score >= 60 ? 'Good' : 'Keep Going';
    return (
        <AnimatePresence>
            <motion.div
                className="iv-score-hud"
                style={{ '--hud-color': color }}
                initial={{ scale: 0.5, opacity: 0, y: -20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.5, opacity: 0, y: -20 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
                <div className="iv-score-hud-number" style={{ color }}>{score}</div>
                <div className="iv-score-hud-label">{label}</div>
                <div className="iv-score-hud-sub">/ 100</div>
            </motion.div>
        </AnimatePresence>
    );
}

// ── Main Arena ───────────────────────────────────────────────────
export default function InterviewArena({ config, onEnd }) {
    const [orbState, setOrbState] = useState('idle');
    const [isMuted, setIsMuted] = useState(false);
    const [isCamOff, setIsCamOff] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [showCode, setShowCode] = useState(false);
    const [codeLanguage, setCodeLanguage] = useState('javascript');
    const [codeOutput, setCodeOutput] = useState('');
    const [isExecuting, setIsExecuting] = useState(false);
    const [transcript, setTranscript] = useState([]);
    const [timer, setTimer] = useState(0);
    const [sessionId, setSessionId] = useState(null);
    const [isInitializing, setIsInitializing] = useState(true);
    const [userInput, setUserInput] = useState('');
    const [codeContent, setCodeContent] = useState('// Write your code here...');
    const [ttsEnabled, setTtsEnabled] = useState(true);
    const [isRecording, setIsRecording] = useState(false);
    const [interimText, setInterimText] = useState('');

    // New state for real-interviewer experience
    const [currentEmotion, setCurrentEmotion] = useState('neutral');
    const [lastScore, setLastScore] = useState(null);
    const [showScoreHUD, setShowScoreHUD] = useState(false);
    const [questionCount, setQuestionCount] = useState(0);
    const [streakCount, setStreakCount] = useState(0);
    const [nextTopicFocus, setNextTopicFocus] = useState('');
    const [showCountdown, setShowCountdown] = useState(true);
    const [countdownValue, setCountdownValue] = useState(3);
    const [isSpeakingAvatar, setIsSpeakingAvatar] = useState(false);

    const transcriptRef = useRef(null);
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const recognitionRef = useRef(null);
    const isSendingRef = useRef(false);
    const mountedRef = useRef(true);
    const scoreHUDTimerRef = useRef(null);

    // ── Load voices ────────────────────────────────────────────
    useEffect(() => {
        const loadVoices = () => window.speechSynthesis?.getVoices();
        loadVoices();
        window.speechSynthesis?.addEventListener('voiceschanged', loadVoices);
        return () => window.speechSynthesis?.removeEventListener('voiceschanged', loadVoices);
    }, []);

    // ── Countdown logic ────────────────────────────────────────
    useEffect(() => {
        if (!showCountdown) return;
        if (countdownValue <= 0) {
            setShowCountdown(false);
            return;
        }
        const t = setTimeout(() => setCountdownValue(v => v - 1), 1000);
        return () => clearTimeout(t);
    }, [showCountdown, countdownValue]);

    const skipCountdown = useCallback(() => {
        setShowCountdown(false);
        setCountdownValue(0);
    }, []);

    // ── Show Score HUD temporarily ─────────────────────────────
    const flashScoreHUD = useCallback((score) => {
        setLastScore(score);
        setShowScoreHUD(true);
        if (scoreHUDTimerRef.current) clearTimeout(scoreHUDTimerRef.current);
        scoreHUDTimerRef.current = setTimeout(() => setShowScoreHUD(false), 3500);
    }, []);

    // ── SpeechRecognition setup ────────────────────────────────
    useEffect(() => {
        if (!SpeechRecognition) return;
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognition.maxAlternatives = 1;
        recognition.onresult = (event) => {
            let interim = '';
            let final = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const t = event.results[i][0].transcript;
                if (event.results[i].isFinal) final += t;
                else interim += t;
            }
            if (final) { setUserInput(prev => prev + final); setInterimText(''); }
            else setInterimText(interim);
        };
        recognition.onerror = (event) => {
            if (event.error !== 'no-speech' && event.error !== 'aborted') setIsRecording(false);
        };
        recognition.onend = () => {
            if (recognitionRef.current?._shouldBeRecording && mountedRef.current) {
                try { recognition.start(); } catch (e) { }
            } else {
                setIsRecording(false);
            }
        };
        recognitionRef.current = recognition;
        recognitionRef.current._shouldBeRecording = false;
        return () => { try { recognition.abort(); } catch (e) { } };
    }, []);

    // ── Speak AI text + manage flow ────────────────────────────
    const handleAiResponse = useCallback(async (dialogueText) => {
        if (!mountedRef.current) return;
        stopRecognition();
        if (ttsEnabled && dialogueText) {
            setOrbState('speaking');
            setIsSpeakingAvatar(true);
            await speakText(dialogueText);
            setIsSpeakingAvatar(false);
        }
        if (!mountedRef.current) return;
        setOrbState('listening');
        if (!isMuted && SpeechRecognition) startRecognition();
    }, [ttsEnabled, isMuted]);

    const startRecognition = useCallback(() => {
        if (!recognitionRef.current || isRecording) return;
        try {
            recognitionRef.current._shouldBeRecording = true;
            recognitionRef.current.start();
            setIsRecording(true);
            setUserInput('');
            setInterimText('');
        } catch (e) { }
    }, [isRecording]);

    const stopRecognition = useCallback(() => {
        if (!recognitionRef.current) return;
        recognitionRef.current._shouldBeRecording = false;
        try { recognitionRef.current.stop(); } catch (e) { }
        setIsRecording(false);
        setInterimText('');
    }, []);

    // ── Camera + Mic setup ─────────────────────────────────────
    useEffect(() => {
        let mounted = true;
        const initMedia = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                if (mounted) {
                    streamRef.current = stream;
                    if (videoRef.current) videoRef.current.srcObject = stream;
                    stream.getAudioTracks().forEach(t => t.enabled = !isMuted);
                    stream.getVideoTracks().forEach(t => t.enabled = !isCamOff);
                } else {
                    stream.getTracks().forEach(t => t.stop());
                }
            } catch (err) { console.error('Arena media error:', err); }
        };
        initMedia();
        return () => {
            mounted = false;
            if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
        };
    }, []);

    useEffect(() => {
        if (streamRef.current) streamRef.current.getAudioTracks().forEach(t => t.enabled = !isMuted);
    }, [isMuted]);

    useEffect(() => {
        if (streamRef.current) streamRef.current.getVideoTracks().forEach(t => t.enabled = !isCamOff);
    }, [isCamOff]);

    // ── Timer ──────────────────────────────────────────────────
    useEffect(() => {
        if (isPaused || showCountdown) return;
        const interval = setInterval(() => setTimer(t => t + 1), 1000);
        return () => clearInterval(interval);
    }, [isPaused, showCountdown]);

    // ── Initialize interview ───────────────────────────────────
    useEffect(() => {
        mountedRef.current = true;
        const initInterview = async () => {
            try {
                const res = await startInterviewSession(config);
                if (mountedRef.current && res.success) {
                    setSessionId(res.sessionId);
                    const aiText = res.interviewer_dialogue;
                    const emotion = res.current_emotion || 'neutral';
                    const topicFocus = res.next_topic_focus || '';
                    setCurrentEmotion(emotion);
                    setNextTopicFocus(topicFocus);
                    setQuestionCount(1);
                    setTranscript([{
                        speaker: 'ai',
                        text: aiText,
                        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        emotion,
                    }]);
                    setIsInitializing(false);
                    handleAiResponse(aiText);
                }
            } catch (error) {
                console.error('Failed to start interview:', error);
                if (mountedRef.current) {
                    setTranscript([{ speaker: 'ai', text: 'Error connecting to AI. Please check your API key.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), emotion: 'concerned' }]);
                    setCurrentEmotion('concerned');
                    setIsInitializing(false);
                }
            }
        };
        initInterview();
        return () => {
            mountedRef.current = false;
            window.speechSynthesis?.cancel();
            stopRecognition();
            if (scoreHUDTimerRef.current) clearTimeout(scoreHUDTimerRef.current);
        };
    }, [config]);

    // ── Auto-scroll transcript ─────────────────────────────────
    useEffect(() => {
        if (transcriptRef.current) {
            transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
        }
    }, [transcript]);

    const formatTime = (s) => {
        const mins = Math.floor(s / 60).toString().padStart(2, '0');
        const secs = (s % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    // ── Submit answer ──────────────────────────────────────────
    const submitAnswer = useCallback(async (answerText) => {
        if (!answerText?.trim() || !sessionId || isPaused || isSendingRef.current) return;
        isSendingRef.current = true;
        const answer = answerText.trim();
        stopRecognition();
        setUserInput('');
        setInterimText('');
        setTranscript(prev => [...prev, {
            speaker: 'user',
            text: answer,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setOrbState('thinking');
        setCurrentEmotion('thinking');

        try {
            const res = await sendInterviewChat(sessionId, answer);
            if (res.success && mountedRef.current) {
                const aiText = res.interviewer_dialogue;
                const emotion = res.current_emotion || 'neutral';
                const score = res.evaluation_score_for_this_answer ?? null;
                const topicFocus = res.next_topic_focus || '';

                setCurrentEmotion(emotion);
                setNextTopicFocus(topicFocus);
                setQuestionCount(prev => prev + 1);

                // Streak tracking
                if (score !== null && score >= 70) {
                    setStreakCount(prev => prev + 1);
                } else {
                    setStreakCount(0);
                }

                // Flash HUD
                if (score !== null) flashScoreHUD(score);

                setTranscript(prev => [...prev, {
                    speaker: 'ai',
                    text: aiText,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    emotion,
                    score,
                }]);
                handleAiResponse(aiText);
            }
        } catch (error) {
            console.error('Error sending answer:', error);
            if (mountedRef.current) {
                setCurrentEmotion('concerned');
                setTranscript(prev => [...prev, {
                    speaker: 'ai',
                    text: "Sorry, I had trouble understanding that. Could you repeat?",
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    emotion: 'concerned',
                }]);
                setOrbState('listening');
                if (!isMuted) startRecognition();
            }
        } finally {
            isSendingRef.current = false;
        }
    }, [sessionId, isPaused, stopRecognition, handleAiResponse, isMuted, startRecognition, flashScoreHUD]);

    const handleSendAnswer = async (e) => {
        e.preventDefault();
        const finalText = userInput + (interimText ? ' ' + interimText : '');
        submitAnswer(finalText);
    };

    const handleMicToggle = () => {
        if (isRecording) {
            stopRecognition();
            const finalText = userInput + (interimText ? ' ' + interimText : '');
            if (finalText.trim()) submitAnswer(finalText);
        } else {
            setOrbState('listening');
            startRecognition();
        }
    };

    const handleRunCode = async () => {
        if (!codeContent.trim() || isExecuting) return;
        setIsExecuting(true);
        setCodeOutput('Running code...\n');
        try {
            const res = await runCode(codeLanguage, codeContent);
            if (res.success) {
                setCodeOutput(`> Execution finished\n${(res.stdout || '') + (res.stderr || '')}`);
            } else {
                setCodeOutput(`> Error: ${res.error}\n`);
            }
        } catch (error) {
            setCodeOutput('> Failed to execute code.\n');
        } finally {
            setIsExecuting(false);
        }
    };

    const handleEnd = async () => {
        stopRecognition();
        window.speechSynthesis?.cancel();
        setOrbState('thinking');
        try {
            const res = await endInterviewSession(sessionId);
            if (res.success) {
                onEnd({
                    config,
                    duration: formatTime(timer),
                    overallScore: res.results.overallScore || 0,
                    metrics: res.results.metrics || { communication: 0, technical: 0, confidence: 0 },
                    questions: res.results.questions || [],
                    improvements: res.results.improvements || [],
                });
            }
        } catch (error) {
            console.error('Failed to end interview:', error);
            onEnd({
                config, duration: formatTime(timer), overallScore: 0,
                metrics: { communication: 0, technical: 0, confidence: 0 },
                questions: [], improvements: ['API failed to generate feedback.'],
            });
        }
    };

    const displayText = userInput + (interimText || '');
    const canSend = displayText.trim() && !isPaused && !isSendingRef.current && orbState !== 'speaking' && orbState !== 'thinking';
    const isActive = !isInitializing && !showCountdown;

    // Waveform is active when AI is speaking or user is recording
    const aiWaveActive = orbState === 'speaking';
    const userWaveActive = isRecording && orbState === 'listening';

    // Streak display
    const showStreak = streakCount >= 2;

    return (
        <motion.div
            className="iv-arena-v2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
        >
            {/* ── Countdown Overlay ── */}
            <AnimatePresence>
                {showCountdown && (
                    <CountdownOverlay count={countdownValue} onSkip={skipCountdown} />
                )}
            </AnimatePresence>

            {/* ── Score HUD ── */}
            <AnimatePresence>
                {showScoreHUD && <ScoreHUD score={lastScore} visible={showScoreHUD} />}
            </AnimatePresence>

            {/* ── Top Bar ── */}
            <div className="iv-topbar-v2">
                <div className="iv-topbar-left">
                    <div className={`iv-rec-dot ${!isPaused && isActive ? 'active' : ''}`} />
                    <span className="iv-rec-label">{isPaused ? 'PAUSED' : isInitializing ? 'CONNECTING' : 'LIVE'}</span>
                    <span className="iv-timer-v2">⏱ {formatTime(timer)}</span>
                    <span className="iv-q-counter">Q{questionCount}</span>
                    {showStreak && (
                        <motion.span
                            className="iv-streak-badge"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 500 }}
                        >
                            🔥 {streakCount} Streak
                        </motion.span>
                    )}
                </div>
                <div className="iv-topbar-center">
                    <span className="iv-arena-role">
                        {config.role?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                    </span>
                    <span className="iv-arena-type-badge">{config.interviewType?.toUpperCase()}</span>
                </div>
                <div className="iv-topbar-right">
                    <button
                        className={`iv-btn-icon ${!ttsEnabled ? 'iv-btn-icon-off' : ''}`}
                        onClick={() => { setTtsEnabled(!ttsEnabled); if (ttsEnabled) window.speechSynthesis?.cancel(); }}
                        title={ttsEnabled ? 'Mute AI Voice' : 'Enable AI Voice'}
                    >
                        {ttsEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
                    </button>
                    <button className="iv-btn-icon" onClick={() => setShowCode(!showCode)} title="Code Editor">
                        <Code size={17} />
                    </button>
                </div>
            </div>

            {/* ── Main Content ── */}
            <div className={`iv-main-v2 ${showCode ? 'with-code' : ''}`}>

                {/* LEFT: AI Interviewer Panel */}
                <div className="iv-ai-panel">
                    <div className="iv-ai-panel-inner">
                        <AIInterviewerAvatar
                            emotion={currentEmotion}
                            isSpeaking={isSpeakingAvatar}
                            orbState={orbState}
                        />

                        {/* AI Waveform */}
                        <VoiceWaveform active={aiWaveActive} color="#6c63ff" />

                        {/* State label */}
                        <div className="iv-ai-state-label">
                            {orbState === 'speaking' && '🗣️ Speaking...'}
                            {orbState === 'listening' && (isRecording ? '👂 Your turn — I\'m listening...' : '⏳ Waiting for you...')}
                            {orbState === 'thinking' && '🧠 Analyzing your answer...'}
                            {orbState === 'idle' && (isInitializing ? '🔄 Connecting to Job Wala Baba...' : '⏸️ Paused')}
                        </div>

                        {/* Next topic hint pill */}
                        <AnimatePresence>
                            {nextTopicFocus && orbState === 'listening' && (
                                <motion.div
                                    className="iv-topic-hint-pill"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 8 }}
                                    transition={{ duration: 0.4 }}
                                >
                                    <Zap size={11} />
                                    <span>Next: {nextTopicFocus}</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* RIGHT: User Camera + Transcript */}
                <div className="iv-user-panel">
                    {/* User Camera */}
                    <div className="iv-user-cam-wrapper">
                        <div className={`iv-user-cam ${isCamOff ? 'cam-off' : ''}`}>
                            {isCamOff ? (
                                <div className="iv-cam-off-state">
                                    <VideoOff size={32} />
                                    <span>Camera Off</span>
                                </div>
                            ) : (
                                <video ref={videoRef} autoPlay playsInline muted className="iv-cam-video-v2" />
                            )}
                            {/* User waveform overlay while speaking */}
                            <div className="iv-user-waveform-overlay">
                                <VoiceWaveform active={userWaveActive} color="#00ff88" />
                            </div>
                            <div className="iv-user-label">You</div>
                        </div>
                        <div className="iv-user-cam-controls">
                            <button className={`iv-cam-ctrl-btn ${isMuted ? 'off' : ''}`} onClick={() => setIsMuted(!isMuted)} title={isMuted ? 'Unmute' : 'Mute'}>
                                {isMuted ? <MicOff size={15} /> : <Mic size={15} />}
                            </button>
                            <button className={`iv-cam-ctrl-btn ${isCamOff ? 'off' : ''}`} onClick={() => setIsCamOff(!isCamOff)} title={isCamOff ? 'Camera On' : 'Camera Off'}>
                                {isCamOff ? <VideoOff size={15} /> : <Video size={15} />}
                            </button>
                        </div>
                    </div>

                    {/* Live Transcript */}
                    <div className="iv-transcript-v2" ref={transcriptRef}>
                        <div className="iv-transcript-header">
                            <div className="iv-transcript-dot" />
                            Live Transcript
                        </div>
                        {transcript.length === 0 ? (
                            <div className="iv-transcript-empty">Waiting for conversation to begin...</div>
                        ) : (
                            transcript.map((entry, i) => (
                                <motion.div
                                    key={i}
                                    className={`iv-transcript-entry ${entry.speaker}`}
                                    initial={{ opacity: 0, x: entry.speaker === 'ai' ? -15 : 15 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="iv-transcript-entry-header">
                                        <span className="iv-transcript-speaker-name">
                                            {entry.speaker === 'ai' ? '🤖 Job Wala Baba' : '👤 You'}
                                        </span>
                                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                            {entry.score !== undefined && entry.score !== null && (
                                                <span className="iv-transcript-score-pill" style={{
                                                    color: entry.score >= 80 ? '#00ff88' : entry.score >= 60 ? '#f59e0b' : '#ef4444',
                                                    background: entry.score >= 80 ? 'rgba(0,255,136,0.1)' : entry.score >= 60 ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                                                    border: `1px solid ${entry.score >= 80 ? 'rgba(0,255,136,0.25)' : entry.score >= 60 ? 'rgba(245,158,11,0.25)' : 'rgba(239,68,68,0.25)'}`,
                                                }}>
                                                    {entry.score}/100
                                                </span>
                                            )}
                                            <span className="iv-transcript-time">{entry.time}</span>
                                        </div>
                                    </div>
                                    <p className="iv-transcript-text">{entry.text}</p>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* CODE EDITOR (slide-in panel) */}
                <AnimatePresence>
                    {showCode && (
                        <motion.div
                            className="iv-code-sandbox"
                            initial={{ x: '100%', opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: '100%', opacity: 0 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        >
                            <div className="iv-code-header">
                                <div className="iv-code-header-left">
                                    <span>📝 Code Editor</span>
                                    <select
                                        value={codeLanguage}
                                        onChange={(e) => setCodeLanguage(e.target.value)}
                                        className="iv-code-lang-select"
                                    >
                                        <option value="javascript">JavaScript</option>
                                        <option value="python">Python</option>
                                        <option value="java">Java</option>
                                        <option value="cpp">C++</option>
                                        <option value="sql">SQL</option>
                                    </select>
                                    <button
                                        onClick={handleRunCode}
                                        disabled={isExecuting}
                                        className="iv-code-run-btn"
                                    >
                                        {isExecuting ? (
                                            <><div className="iv-hw-spinner" style={{ width: '12px', height: '12px', borderWidth: '2px' }} />Running...</>
                                        ) : '▶ Run'}
                                    </button>
                                </div>
                                <button className="iv-code-close-btn" onClick={() => setShowCode(false)}>
                                    <X size={18} />
                                </button>
                            </div>
                            <div className="iv-code-body">
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <Editor
                                        height="100%"
                                        language={codeLanguage}
                                        theme="vs-dark"
                                        value={codeContent}
                                        onChange={(value) => setCodeContent(value || '')}
                                        options={{
                                            minimap: { enabled: false },
                                            fontSize: 14,
                                            padding: { top: 16 },
                                            scrollBeyondLastLine: false,
                                            smoothScrolling: true,
                                            cursorBlinking: 'smooth',
                                        }}
                                    />
                                </div>
                                <div className="iv-code-terminal">
                                    <div className="iv-terminal-label">Terminal Output</div>
                                    <pre>{codeOutput || 'Ready.'}</pre>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ── Input Bar ── */}
            <form className="iv-input-bar-v2" onSubmit={handleSendAnswer}>
                <button
                    type="button"
                    className={`iv-mic-btn-v2 ${isRecording ? 'recording' : ''}`}
                    onClick={handleMicToggle}
                    disabled={isPaused || orbState === 'speaking' || orbState === 'thinking' || isInitializing || showCountdown}
                    title={isRecording ? 'Stop & Send' : 'Start Speaking'}
                >
                    {isRecording ? (
                        <motion.div
                            animate={{ scale: [1, 1.15, 1] }}
                            transition={{ duration: 0.7, repeat: Infinity }}
                        >
                            <Mic size={20} />
                        </motion.div>
                    ) : <Mic size={20} />}
                </button>
                <div className="iv-input-wrapper-v2">
                    <input
                        type="text"
                        value={displayText}
                        onChange={(e) => { setUserInput(e.target.value); setInterimText(''); }}
                        placeholder={isRecording ? '🎤 Listening... speak your answer' : isInitializing ? 'Connecting to interviewer...' : 'Type or click 🎤 to speak...'}
                        disabled={isInitializing || isPaused || orbState === 'speaking' || orbState === 'thinking' || showCountdown}
                        className="iv-text-input-v2"
                    />
                    {interimText && (
                        <div className="iv-interim-badge">
                            <div className="iv-interim-dot" />
                            <span>live...</span>
                        </div>
                    )}
                </div>
                <button type="submit" className="iv-send-btn-v2" disabled={!canSend} title="Send Answer">
                    <Send size={17} />
                </button>
            </form>

            {/* ── Bottom Controls ── */}
            <div className="iv-controls-v2">
                <button
                    className="iv-ctrl-btn-v2 pause"
                    onClick={() => {
                        const newPaused = !isPaused;
                        setIsPaused(newPaused);
                        if (newPaused) {
                            stopRecognition();
                            window.speechSynthesis?.cancel();
                            setOrbState('idle');
                            setIsSpeakingAvatar(false);
                        } else {
                            setOrbState('listening');
                            if (!isMuted) startRecognition();
                        }
                    }}
                >
                    {isPaused ? <Play size={16} /> : <Pause size={16} />}
                    <span>{isPaused ? 'Resume' : 'Pause'}</span>
                </button>
                <button className="iv-ctrl-btn-v2 end" onClick={handleEnd}>
                    <Square size={16} />
                    <span>End Interview</span>
                </button>
            </div>
        </motion.div>
    );
}
