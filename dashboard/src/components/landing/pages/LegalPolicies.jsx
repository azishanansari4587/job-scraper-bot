import React from 'react';
import LegalPage from './LegalPage';
import { Info, ShieldCheck, Database, Zap, Cookie, Mail } from 'lucide-react';

// Reusable Section Header for consistent look
const SectionHeader = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-3 mb-4 mt-8 group">
        <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
            <Icon size={20} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white m-0">
            {title}
        </h2>
    </div>
);

// export function PrivacyPolicy() {
//     return (
//         <LegalPage title="Privacy Policy" date="March 4, 2026">
//             <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-6 mb-8 italic text-slate-600 dark:text-blue-100/70">
//                 "Bhai, short me bole toh: Hum aapka data bechte nahi hain. Hum sirf wahi data collect karte hain jo ScrapeMind AI ko chalane ke liye zaroori hai."
//             </div>

//             <SectionHeader icon={Info} title="1. Introduction" />
//             <p>Welcome to <strong>ScrapeMind AI</strong> ("we", "our", "us"). We respect your privacy and are committed to protecting your personal data. This policy explains how we handle your info across our dashboard and extensions.</p>

//             <SectionHeader icon={Database} title="2. Information We Collect" />
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
//                 {[
//                     { title: "Account Info", desc: "Name & Email managed via Clerk." },
//                     { title: "Job Preferences", desc: "Roles, salary & locations." },
//                     { title: "Resume Data", desc: "Parsed for AI tailoring only." },
//                     { title: "Session Tokens", desc: "Encrypted for automated scraping." }
//                 ].map((item, i) => (
//                     <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white/50 dark:bg-white/5">
//                         <span className="block font-bold text-blue-600 dark:text-blue-400 mb-1">{item.title}</span>
//                         <span className="text-sm opacity-80">{item.desc}</span>
//                     </div>
//                 ))}
//             </div>

//             <SectionHeader icon={Zap} title="3. How We Use Your Information" />
//             <ul>
//                 <li><strong>Automation:</strong> To run job searches on your behalf.</li>
//                 <li><strong>AI Tailoring:</strong> Resume data is sent to OpenAI/Anthropic but <u>opted out</u> of their training sets.</li>
//                 <li><strong>Communication:</strong> Notifications for new job matches.</li>
//             </ul>

//             <SectionHeader icon={ShieldCheck} title="4. Data Sharing" />
//             <p>We do not sell your data. Sharing only happens with essential sub-processors (AWS, OpenAI) required to provide the service.</p>

//             <SectionHeader icon={Mail} title="5. Contact Us" />
//             <p>Koi tension ho toh mail karo: <a href="mailto:privacy@scrapemind.ai" className="text-blue-500 font-bold">privacy@scrapemind.ai</a></p>
//         </LegalPage>
//     );
// }

export function PrivacyPolicy() {
    return (
        <LegalPage title="Privacy Policy" date="March 4, 2026">
            <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-6 mb-8 italic text-slate-600 dark:text-blue-100/70">
                Summary: Hum aapke data ki respect karte hain. Hum aapka resume aur credentials sirf automation ke liye use karte hain aur use kabhi kisi teesre bande ko nahi bechte.
            </div>

            <SectionHeader icon={Info} title="1. Information We Collect" />
            <p>At ScrapeMind AI, we collect information to provide a seamless automated job application experience:</p>
            <ul>
                <li><strong>Personal Identifiers:</strong> Name, email address, and profile pictures provided via Clerk authentication.</li>
                <li><strong>Professional Data:</strong> Resumes, cover letters, and work history uploaded for AI analysis.</li>
                <li><strong>Credential Data:</strong> Encrypted session cookies or tokens required to perform actions on your behalf on third-party platforms (e.g., LinkedIn). <em>We do not store your plain-text passwords.</em></li>
            </ul>

            <SectionHeader icon={Zap} title="2. AI Processing Disclosure" />
            <p>We utilize Large Language Models (LLMs) via OpenAI and Anthropic to tailor your applications. By using our service, you acknowledge that:</p>
            <ul>
                <li>Your resume data is processed by these providers.</li>
                <li>We use Enterprise-grade APIs where data is <strong>not</strong> used to train their global models.</li>
            </ul>

            <SectionHeader icon={ShieldCheck} title="3. Data Retention & Security" />
            <p>We implement industry-standard AES-256 encryption for all sensitive tokens. Your data is stored only as long as your account is active. Upon account deletion, all personal data and encrypted tokens are purged from our primary databases within 30 days.</p>

            <SectionHeader icon={Mail} title="4. Contact Information" />
            <p>Questions regarding your data? Reach out at <a href="mailto:privacy@scrapemind.ai" className="text-blue-500 font-bold">privacy@scrapemind.ai</a>.</p>
        </LegalPage>
    );
}

export function TermsOfService() {
    return (
        <LegalPage title="Terms of Service" date="March 4, 2026">
            <SectionHeader icon={ShieldCheck} title="1. Nature of Service" />
            <p>ScrapeMind AI provides automation tools that act as a "User Agent." By using our tools, you authorize ScrapeMind AI to navigate third-party job boards on your behalf using the credentials you provide.</p>

            <SectionHeader icon={Zap} title="2. Compliance with Third-Party Rules" />
            <div className="bg-amber-500/5 border-l-4 border-amber-500 p-6 my-6">
                <p className="m-0 font-bold text-amber-800 dark:text-amber-200 uppercase tracking-wider text-xs mb-2">Important Warning:</p>
                <p className="m-0 text-sm text-slate-700 dark:text-slate-300">
                    Many platforms (LinkedIn, Indeed, etc.) prohibit or restrict automated scraping. You acknowledge that using ScrapeMind AI may violate the Terms of Service of these platforms. <strong>You assume all risks</strong>, including the potential suspension or permanent banning of your third-party accounts.
                </p>
            </div>

            <SectionHeader icon={Info} title="3. Account Responsibilities" />
            <p>You are responsible for maintaining the security of your ScrapeMind AI account. You must not use our service for any malicious activity, including DDoS attacks on job boards or extracting data for resale.</p>

            <SectionHeader icon={Database} title="4. No Guarantee of Results" />
            <p>Our AI-tailoring is probabilistic. While we aim for high accuracy, ScrapeMind AI does not guarantee job interviews, offers, or successful applications. You are advised to review all AI-generated content before submission.</p>

            <SectionHeader icon={ShieldCheck} title="5. Limitation of Liability" />
            <p>In no event shall ScrapeMind AI or its owners be liable for any damages arising out of the use or inability to use the services, even if we have been notified of the possibility of such damage.</p>
        </LegalPage>
    );
}

export function CookiePolicy() {
    return (
        <LegalPage title="Cookie Policy" date="March 4, 2026">
            <SectionHeader icon={Cookie} title="1. How We Use Cookies" />
            <p>We use cookies to enhance your experience, manage sessions, and analyze our traffic. Cookies are small text files stored on your device.</p>

            <SectionHeader icon={ShieldCheck} title="2. Categories of Cookies" />
            <div className="space-y-6">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white/50 dark:bg-white/5">
                    <h3 className="font-bold text-blue-500 m-0 mb-2">Essential Cookies</h3>
                    <p className="text-sm m-0">Required for authentication (Clerk) and security. These cannot be disabled as the app won't function without them.</p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white/50 dark:bg-white/5">
                    <h3 className="font-bold text-blue-500 m-0 mb-2">Automation Cookies</h3>
                    <p className="text-sm m-0">We store encrypted session state to keep your scraper running in the background. These are cleared when you disconnect your platform.</p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white/50 dark:bg-white/5">
                    <h3 className="font-bold text-blue-500 m-0 mb-2">Performance & Analytics</h3>
                    <p className="text-sm m-0">We use Google Analytics (anonymized) to see which features are most used so we can improve the UI.</p>
                </div>
            </div>

            <SectionHeader icon={Info} title="3. Your Choices" />
            <p>You can manage cookie preferences through your browser settings. However, disabling all cookies will prevent you from accessing the ScrapeMind AI dashboard.</p>
        </LegalPage>
    );
}