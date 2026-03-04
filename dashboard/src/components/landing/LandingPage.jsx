import React, { useEffect } from 'react';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import FeatureGrid from './FeatureGrid';
import Pricing from './Pricing';
import Newsletter from './Newsletter';
import Footer from './Footer';

export default function LandingPage() {
    useEffect(() => {
        document.documentElement.style.scrollBehavior = 'smooth';
        return () => {
            document.documentElement.style.scrollBehavior = 'auto';
        };
    }, []);

    return (
        <div className="relative w-full min-h-screen bg-white dark:bg-[#030308] text-slate-900 dark:text-[#f0f0ff] selection:bg-blue-500/30 font-sans overflow-x-hidden transition-colors duration-500">

            {/* Global Background Orbs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-600/10 dark:bg-blue-600/5 blur-[120px] rounded-full animate-pulse" />
                <div className="absolute top-[40%] -right-[5%] w-[30%] h-[30%] bg-purple-600/10 dark:bg-purple-600/5 blur-[120px] rounded-full" />
                <div className="absolute -bottom-[10%] left-[20%] w-[50%] h-[40%] bg-indigo-600/10 dark:bg-indigo-600/5 blur-[120px] rounded-full" />
            </div>

            <div className="relative z-10">
                <Navbar />

                <main>
                    {/* Hero Section */}
                    <HeroSection />

                    {/* Features Section */}
                    <section id="features" className="relative py-16 md:py-24 lg:py-32 overflow-hidden bg-white dark:bg-[#030308]">
                        {/* Background dot pattern */}
                        <div className="absolute inset-0 z-0 opacity-[0.03] dark:opacity-[0.07] pointer-events-none"
                            style={{ backgroundImage: `radial-gradient(circle at 2px 2px, gray 1px, transparent 0)`, backgroundSize: '32px 32px' }} />
                        <FeatureGrid />
                    </section>

                    {/* Pricing Section */}
                    <section id="pricing" className="relative py-16 md:py-24 lg:py-32 overflow-hidden bg-slate-50/50 dark:bg-[#030308]">
                        <div className="absolute inset-0 z-0 opacity-[0.02] dark:opacity-[0.05] pointer-events-none"
                            style={{ backgroundImage: `radial-gradient(circle at 2px 2px, gray 1px, transparent 0)`, backgroundSize: '40px 40px' }} />
                        <Pricing />
                    </section>

                    {/* Newsletter Section */}
                    <section className="relative overflow-hidden bg-white dark:bg-[#030308]">
                        <Newsletter />
                    </section>

                    {/* Final CTA Section */}
                    <section className="py-16 md:py-24 lg:py-32 px-4 sm:px-6">
                        <div className="max-w-5xl mx-auto rounded-2xl md:rounded-3xl bg-gradient-to-br from-blue-600 to-purple-700 p-8 sm:p-10 md:p-16 text-center shadow-2xl shadow-blue-500/20 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 md:mb-6 relative z-10 leading-tight">
                                Stop searching. Start interviewing.
                            </h2>
                            <p className="text-blue-100 text-base md:text-lg mb-8 md:mb-10 max-w-2xl mx-auto relative z-10 leading-relaxed">
                                Join hundreds of developers automating their career growth with ScrapeMind AI.
                            </p>
                            <button className="bg-white text-blue-600 px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base md:text-lg hover:scale-105 transition-transform relative z-10 shadow-lg active:scale-95">
                                Get Started for Free
                            </button>
                        </div>
                    </section>
                </main>

                <Footer />
            </div>
        </div>
    );
}