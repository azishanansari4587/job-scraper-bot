import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import InterviewSetup from './InterviewSetup';
import InterviewArena from './InterviewArena';
import InterviewFeedback from './InterviewFeedback';

/**
 * Mock Interview — Parent Orchestrator
 * Manages transitions: setup → active → feedback
 */
export default function MockInterview({ showToast }) {
    const [phase, setPhase] = useState('setup'); // 'setup' | 'active' | 'feedback'
    const [interviewConfig, setInterviewConfig] = useState(null);
    const [interviewResults, setInterviewResults] = useState(null);

    const handleStart = (config) => {
        setInterviewConfig(config);
        setPhase('active');
        showToast('🎙️ Interview session started! Good luck!');
    };

    const handleEnd = (results) => {
        setInterviewResults(results);
        setPhase('feedback');
        showToast('✅ Interview completed! Check your results.');
    };

    const handleRetry = () => {
        setInterviewResults(null);
        setPhase('setup');
        showToast('🔄 Ready for another round!');
    };

    const handleBack = () => {
        setInterviewResults(null);
        setInterviewConfig(null);
        setPhase('setup');
    };

    return (
        <div className="iv-module">
            <AnimatePresence mode="wait">
                {phase === 'setup' && (
                    <InterviewSetup key="setup" onStart={handleStart} />
                )}
                {phase === 'active' && (
                    <InterviewArena key="active" config={interviewConfig} onEnd={handleEnd} />
                )}
                {phase === 'feedback' && (
                    <InterviewFeedback key="feedback" results={interviewResults} onRetry={handleRetry} onBack={handleBack} />
                )}
            </AnimatePresence>
        </div>
    );
}
