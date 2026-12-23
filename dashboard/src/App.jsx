import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { SignedIn, SignedOut, ClerkLoading, useAuth } from '@clerk/clerk-react';
import { setupAxiosInterceptors } from './services/api';
import LandingPage from './components/landing/LandingPage';
import DocsPage from './components/landing/DocsPage';
import Dashboard from './Dashboard';
import PublicJobs from './components/portal/PublicJobs';
import PublicJobDetail from './components/portal/PublicJobDetail';

/* New Footer Pages */
import FeaturesPage from './components/landing/pages/FeaturesPage';
import PricingPage from './components/landing/pages/PricingPage';
import IntegrationsPage from './components/landing/pages/IntegrationsPage';
import ChangelogPage from './components/landing/pages/ChangelogPage';
import HelpCenterPage from './components/landing/pages/HelpCenterPage';
import APIPage from './components/landing/pages/APIPage';
import CommunityPage from './components/landing/pages/CommunityPage';
import { PrivacyPolicy, TermsOfService, CookiePolicy } from './components/landing/pages/LegalPolicies';

// Ek simple Loading Component (Iska UI tu baad mein aur sexy bana sakta hai)
const PageLoader = () => (
    <div className="h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-[#030308]">
        <div className="relative w-12 h-12">
            <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
    </div>
);

export default function App() {
    const { getToken } = useAuth();

    useEffect(() => {
        setupAxiosInterceptors(getToken);
    }, [getToken]);

    return (
        <>
            {/* Jab tak Clerk check kar raha hai, tab tak loader dikhao */}
            <ClerkLoading>
                <PageLoader />
            </ClerkLoading>

            <Routes>
                {/* Public Landing Page */}
                <Route
                    path="/"
                    element={
                        <>
                            <SignedIn>
                                <Navigate to="/dashboard" replace />
                            </SignedIn>
                            <SignedOut>
                                <PublicJobs />
                            </SignedOut>
                        </>
                    }
                />

                {/* Public job portal (works signed in or out) */}
                <Route path="/jobs" element={<PublicJobs />} />
                <Route path="/jobs/:id" element={<PublicJobDetail />} />
                <Route path="/about" element={<LandingPage />} />

                {/* Protected Dashboard */}
                <Route
                    path="/dashboard"
                    element={
                        <>
                            <SignedIn>
                                <Dashboard />
                            </SignedIn>
                            <SignedOut>
                                <Navigate to="/" replace />
                            </SignedOut>
                        </>
                    }
                />

                {/* Public Docs Page */}
                <Route path="/docs" element={<DocsPage />} />

                {/* New Footer Landing Pages */}
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/integrations" element={<IntegrationsPage />} />
                <Route path="/changelog" element={<ChangelogPage />} />
                <Route path="/help" element={<HelpCenterPage />} />
                <Route path="/api" element={<APIPage />} />
                <Route path="/community" element={<CommunityPage />} />

                {/* Legal Pages */}
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<TermsOfService />} />
                <Route path="/cookie" element={<CookiePolicy />} />

                {/* Catch-all redirect */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}