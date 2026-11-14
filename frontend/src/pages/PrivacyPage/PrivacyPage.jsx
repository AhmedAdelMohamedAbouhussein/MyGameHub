import { useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../../components/SEO/SEO.jsx';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';

const LAST_UPDATED = "November 14, 2026";
const EFFECTIVE_DATE = "November 14, 2026";
const SITE_URL = "https://my-gamehub.com";
const PRIVACY_EMAIL = "privacy@my-gamehub.com";
const SUPPORT_EMAIL = "support@my-gamehub.com";

const Section = ({ id, number, title, children }) => (
    <section id={id} className="scroll-mt-24 pb-10 border-b border-white/5 last:border-0">
        <div className="flex items-start gap-4 mb-5">
            <span className="shrink-0 w-9 h-9 rounded-xl bg-accent/15 border border-accent/25 text-accent text-sm font-black flex items-center justify-center">
                {number}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight pt-0.5">{title}</h2>
        </div>
        <div className="pl-0 sm:pl-13 space-y-4 text-text-secondary text-sm sm:text-base leading-relaxed">
            {children}
        </div>
    </section>
);

const Callout = ({ type = 'info', children }) => {
    const styles = {
        info: 'bg-blue-500/8 border-blue-400/40 text-blue-200',
        warn: 'bg-amber-500/8 border-amber-400/40 text-amber-200',
        epic: 'bg-purple-500/8 border-purple-400/40 text-purple-200',
        success: 'bg-emerald-500/8 border-emerald-400/40 text-emerald-200',
    };
    return (
        <div className={`rounded-xl border-l-4 px-4 py-4 ${styles[type]} text-sm leading-relaxed`}>
            {children}
        </div>
    );
};

const DataRow = ({ category, data, purpose, retention }) => (
    <tr className="border-b border-white/5 hover:bg-white/2 transition-colors">
        <td className="py-3 pr-4 font-semibold text-white text-sm align-top whitespace-nowrap">{category}</td>
        <td className="py-3 pr-4 text-text-muted text-sm align-top">{data}</td>
        <td className="py-3 pr-4 text-text-muted text-sm align-top">{purpose}</td>
        <td className="py-3 text-text-muted text-sm align-top whitespace-nowrap">{retention}</td>
    </tr>
);

const TOC_ITEMS = [
    { id: "who-we-are", label: "1. Who We Are" },
    { id: "what-we-collect", label: "2. Data We Collect" },
    { id: "how-we-use", label: "3. How We Use Data" },
    { id: "platform-integrations", label: "4. Platform Integrations" },
    { id: "epic-games", label: "5. Epic Games Integration" },
    { id: "data-sharing", label: "6. Data Sharing" },
    { id: "data-retention", label: "7. Retention & Deletion" },
    { id: "your-rights", label: "8. Your Rights" },
    { id: "security", label: "9. Security" },
    { id: "cookies", label: "10. Cookies & Sessions" },
    { id: "children", label: "11. Children's Privacy" },
    { id: "changes", label: "12. Policy Changes" },
    { id: "contact", label: "13. Contact & Data Requests" },
];

export default function PrivacyPage() {
    const [tocOpen, setTocOpen] = useState(false);

    return (
        <div className="min-h-screen flex flex-col bg-midnight-900">
            <SEO
                title="Privacy Policy — GameHub"
                description="GameHub Privacy Policy. Learn exactly what personal data we collect, how we use it, how long we retain it, and how to request deletion or export of your data."
            />
            <Header />

            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">

                {/* Hero Header */}
                <div className="text-center mb-10 sm:mb-14">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-black uppercase tracking-widest mb-5">
                        Legal &amp; Privacy
                    </span>
                    <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-3">Privacy Policy</h1>
                    <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-text-muted font-medium mt-4">
                        <span>Last Updated: <strong className="text-text-secondary">{LAST_UPDATED}</strong></span>
                        <span className="hidden sm:inline text-white/20">•</span>
                        <span>Effective: <strong className="text-text-secondary">{EFFECTIVE_DATE}</strong></span>
                        <span className="hidden sm:inline text-white/20">•</span>
                        <span>Applies to: <strong className="text-text-secondary">my-gamehub.com</strong></span>
                    </div>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <a
                            href={`mailto:${PRIVACY_EMAIL}`}
                            className="px-5 py-2.5 rounded-xl bg-accent text-white text-xs font-black uppercase tracking-wider hover:opacity-90 transition-all"
                        >
                            Data Protection Enquiries →
                        </a>
                        <a
                            href={`mailto:${SUPPORT_EMAIL}`}
                            className="px-5 py-2.5 rounded-xl bg-midnight-800 border border-white/10 text-text-secondary text-xs font-black uppercase tracking-wider hover:border-white/20 transition-all"
                        >
                            General Support
                        </a>
                    </div>
                </div>

                {/* Mobile Table of Contents (Accordion) */}
                <div className="lg:hidden mb-8 rounded-2xl border border-white/10 overflow-hidden">
                    <button
                        onClick={() => setTocOpen(o => !o)}
                        className="w-full px-5 py-4 flex items-center justify-between bg-midnight-800/60 text-white font-bold text-sm"
                    >
                        <span>Table of Contents</span>
                        <span className="text-accent text-lg">{tocOpen ? '▲' : '▼'}</span>
                    </button>
                    {tocOpen && (
                        <div className="bg-midnight-900/80 px-5 py-4 grid grid-cols-1 gap-2">
                            {TOC_ITEMS.map(item => (
                                <a
                                    key={item.id}
                                    href={`#${item.id}`}
                                    onClick={() => setTocOpen(false)}
                                    className="text-sm text-accent hover:text-white hover:underline underline-offset-4 font-medium transition-colors"
                                >
                                    {item.label}
                                </a>
                            ))}
                        </div>
                    )}
                </div>

                {/* Layout: Sticky TOC (desktop) + Content */}
                <div className="flex gap-10 items-start">

                    {/* Desktop Sticky Table of Contents */}
                    <aside className="hidden lg:block w-64 shrink-0 sticky top-24 self-start">
                        <div className="bg-midnight-800/40 border border-white/8 rounded-2xl p-5">
                            <h3 className="text-[11px] font-black uppercase tracking-widest text-text-muted mb-4">Contents</h3>
                            <nav className="space-y-1.5">
                                {TOC_ITEMS.map(item => (
                                    <a
                                        key={item.id}
                                        href={`#${item.id}`}
                                        className="block text-xs text-text-muted hover:text-accent hover:pl-1 transition-all duration-150 py-0.5 font-medium"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                            </nav>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <div className="flex-1 min-w-0 space-y-10">

                        {/* Intro Banner */}
                        <div className="bg-midnight-800/40 border border-white/10 rounded-2xl p-5 sm:p-6 text-sm text-text-secondary leading-relaxed">
                            <strong className="text-white block mb-2">Summary (Plain English)</strong>
                            GameHub is a cross-platform gaming library aggregator. We collect only the data necessary to deliver our service — your name, email, and gaming platform statistics. We never sell your data, never use it for advertising, and you can delete everything permanently at any time from your account settings.
                        </div>

                        {/* ——— SECTION 1 ——— */}
                        <Section id="who-we-are" number="1" title="Who We Are">
                            <p>
                                GameHub ("<strong className="text-white">we</strong>", "<strong className="text-white">our</strong>", "<strong className="text-white">us</strong>") is an independent gaming library aggregation service operated at <a href={SITE_URL} className="text-accent hover:underline underline-offset-4">{SITE_URL}</a>. GameHub allows users to link their Steam, Xbox Live, PlayStation Network, and Epic Games accounts in order to view their unified game collection, achievements, playtime, and social connections in one place.
                            </p>
                            <p>
                                GameHub is not affiliated with, endorsed by, or in partnership with Valve Corporation, Microsoft Corporation, Sony Interactive Entertainment, or Epic Games, Inc. Each platform's own privacy policy governs the data stored on their respective systems.
                            </p>
                            <p className="font-medium text-text-secondary">
                                <strong className="text-white">Data Controller:</strong> Ahmed Adel, GameHub<br />
                                <strong className="text-white">Data Protection Contact:</strong>{" "}
                                <a href={`mailto:${PRIVACY_EMAIL}`} className="text-accent hover:underline underline-offset-4">{PRIVACY_EMAIL}</a>
                            </p>
                        </Section>

                        {/* ——— SECTION 2 ——— */}
                        <Section id="what-we-collect" number="2" title="Data We Collect">
                            <p>We collect the minimum data required to operate GameHub. The table below details every category:</p>

                            <div className="overflow-x-auto rounded-xl border border-white/8 mt-4">
                                <table className="w-full min-w-[600px] text-left">
                                    <thead>
                                        <tr className="border-b border-white/10 bg-midnight-800/60">
                                            <th className="py-3 pr-4 pl-4 text-[11px] font-black uppercase tracking-widest text-text-muted">Category</th>
                                            <th className="py-3 pr-4 text-[11px] font-black uppercase tracking-widest text-text-muted">Data</th>
                                            <th className="py-3 pr-4 text-[11px] font-black uppercase tracking-widest text-text-muted">Purpose</th>
                                            <th className="py-3 pr-4 text-[11px] font-black uppercase tracking-widest text-text-muted">Retention</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 bg-midnight-900/40 pl-4">
                                        <tr className="border-b border-white/5">
                                            <td className="py-3 pl-4 pr-4 font-semibold text-white text-sm align-top">Account</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Display name, email address, hashed password, signup date</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Authentication and account identity</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top whitespace-nowrap">Until deletion</td>
                                        </tr>
                                        <tr className="border-b border-white/5">
                                            <td className="py-3 pl-4 pr-4 font-semibold text-white text-sm align-top">Profile</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Bio, avatar image (Cloudinary CDN), profile background image, Spotify track ID (optional), public profile handle</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Public profile display &amp; customization</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top whitespace-nowrap">Until deletion</td>
                                        </tr>
                                        <tr className="border-b border-white/5">
                                            <td className="py-3 pl-4 pr-4 font-semibold text-white text-sm align-top">Gaming Library</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Game titles, game IDs, playtime, last-played dates, achievement data, completion progress — from linked platforms only</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Library display, statistics, and social features</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top whitespace-nowrap">Until platform unlinked or account deleted</td>
                                        </tr>
                                        <tr className="border-b border-white/5">
                                            <td className="py-3 pl-4 pr-4 font-semibold text-white text-sm align-top">Platform Tokens</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Encrypted OAuth refresh tokens for Xbox Live and PlayStation Network only</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Automated library sync without requiring repeated re-login</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top whitespace-nowrap">Until platform unlinked or account deleted</td>
                                        </tr>
                                        <tr className="border-b border-white/5">
                                            <td className="py-3 pl-4 pr-4 font-semibold text-white text-sm align-top">Social</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Friend connections made within GameHub, wishlist items, profile likes</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">In-app social and community features</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top whitespace-nowrap">Until deletion</td>
                                        </tr>
                                        <tr>
                                            <td className="py-3 pl-4 pr-4 font-semibold text-white text-sm align-top">Session</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Server-side session ID stored in an HttpOnly cookie</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top">Keep you logged in between visits</td>
                                            <td className="py-3 pr-4 text-text-muted text-sm align-top whitespace-nowrap">24 hours (or 30 days with Remember Me)</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <Callout type="success">
                                <strong>We do not collect:</strong> payment information, device fingerprints, advertising IDs, precise geolocation, or any data beyond what is explicitly listed above.
                            </Callout>
                        </Section>

                        {/* ——— SECTION 3 ——— */}
                        <Section id="how-we-use" number="3" title="How We Use Your Data">
                            <p>We only use collected data for the following purposes:</p>
                            <ul className="space-y-2 list-none">
                                {[
                                    ["Service Delivery", "To display your unified game library, achievements, and profile across linked platforms."],
                                    ["Authentication", "To verify your identity and maintain a secure login session."],
                                    ["Platform Sync", "To fetch updated gaming data from Steam, Xbox, PlayStation, and Epic Games on your behalf."],
                                    ["Social Features", "To power friend connections, community leaderboards, and profile likes within GameHub."],
                                    ["Price Alerts", "To send you email notifications when wishlisted games drop in price, using the IsThereAnyDeal API."],
                                    ["Security & Abuse Prevention", "To detect and block unauthorized access, rate-limit API abuse, and maintain system integrity."],
                                ].map(([title, desc]) => (
                                    <li key={title} className="flex items-start gap-3">
                                        <span className="shrink-0 mt-0.5 w-5 h-5 rounded-full bg-accent/20 text-accent flex items-center justify-center text-[10px] font-black">✓</span>
                                        <span><strong className="text-text-primary">{title}:</strong> {desc}</span>
                                    </li>
                                ))}
                            </ul>
                            <Callout type="warn">
                                <strong>We never use your data for:</strong> third-party advertising, behavioral profiling, data brokerage, or any purpose not listed above.
                            </Callout>
                        </Section>

                        {/* ——— SECTION 4 ——— */}
                        <Section id="platform-integrations" number="4" title="Third-Party Platform Integrations">
                            <p>GameHub connects to the following third-party platforms <strong className="text-white">only after you explicitly authorize each one</strong>:</p>

                            <div className="space-y-4 mt-2">
                                {[
                                    {
                                        name: "Steam (Valve Corporation)",
                                        icon: "🎮",
                                        data: "Public game library, playtime, achievements, and display name via the Steam Web API.",
                                        token: "No token storage. Steam uses a public API key; no OAuth token is associated with your account.",
                                        privacy: "https://store.steampowered.com/privacy_agreement/"
                                    },
                                    {
                                        name: "Xbox Live (Microsoft Corporation)",
                                        icon: "🟢",
                                        data: "Game library, achievements, gamerscore, playtime, and display name via the Xbox Live API.",
                                        token: "An AES-256 encrypted OAuth refresh token is stored to enable automated library syncing.",
                                        privacy: "https://privacy.microsoft.com/"
                                    },
                                    {
                                        name: "PlayStation Network (Sony Interactive Entertainment)",
                                        icon: "🔵",
                                        data: "Game library, trophy data, playtime, and online ID via the PSN API.",
                                        token: "An AES-256 encrypted OAuth refresh token is stored to enable automated library syncing.",
                                        privacy: "https://www.playstation.com/en-us/legal/privacy-policy/"
                                    },
                                ].map(p => (
                                    <div key={p.name} className="bg-midnight-800/40 border border-white/8 rounded-2xl p-4 sm:p-5">
                                        <h3 className="font-black text-white text-base mb-2">{p.icon} {p.name}</h3>
                                        <ul className="space-y-1.5 text-sm text-text-muted">
                                            <li><span className="text-text-secondary font-semibold">Data fetched:</span> {p.data}</li>
                                            <li><span className="text-text-secondary font-semibold">Token storage:</span> {p.token}</li>
                                            <li><span className="text-text-secondary font-semibold">Platform privacy policy:</span>{" "}
                                                <a href={p.privacy} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline underline-offset-4">{p.privacy}</a>
                                            </li>
                                        </ul>
                                    </div>
                                ))}
                            </div>

                            <p className="text-sm text-text-muted">
                                You can disconnect any linked platform at any time from your <Link to="/settings" className="text-accent hover:underline underline-offset-4">Account Settings</Link>. Disconnecting a platform immediately revokes our access and removes all data fetched from it.
                            </p>
                        </Section>

                        {/* ——— SECTION 5 — EPIC GAMES (dedicated section for brand review) ——— */}
                        <Section id="epic-games" number="5" title="Epic Games Integration">
                            <Callout type="epic">
                                <strong className="block mb-1">Epic Games Brand Review Disclosure</strong>
                                This section specifically addresses GameHub's use of Epic Games' platform and APIs, as required by Epic Games' developer policies.
                            </Callout>

                            <p>
                                GameHub integrates with <strong className="text-white">Epic Online Services (EOS)</strong> to allow users to optionally link their Epic Games account and view their Epic Games library within GameHub.
                            </p>

                            <h3 className="text-base font-black text-white mt-5 mb-3">What We Access from Epic Games</h3>
                            <ul className="space-y-2">
                                {[
                                    "Epic Account ID and public display name",
                                    "Owned game titles and identifiers within the Epic Games ecosystem",
                                    "Friends list metadata (display names and Epic Account IDs of accepted friends)",
                                ].map(item => (
                                    <li key={item} className="flex items-start gap-2 text-sm">
                                        <span className="text-purple-400 mt-0.5 shrink-0">▸</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>

                            <h3 className="text-base font-black text-white mt-5 mb-3">What We Do NOT Do</h3>
                            <ul className="space-y-2">
                                {[
                                    "We do not use Epic Games as the primary authentication or identity provider for GameHub accounts. Users log in to GameHub using their own GameHub credentials (email/password or Google OAuth).",
                                    "We do not store any Epic Games OAuth tokens, access tokens, or refresh tokens on our servers.",
                                    "We do not access purchase history, payment data, or any data beyond the scope explicitly listed above.",
                                    "We do not resell, sublicense, or share Epic Games user data with any third party.",
                                    "We do not make claims about Epic Games' own privacy practices or data handling. Epic Games' privacy relationship with its users is governed exclusively by the Epic Games Privacy Policy at epicgames.com/privacypolicy.",
                                ].map(item => (
                                    <li key={item} className="flex items-start gap-2 text-sm">
                                        <span className="text-red-400 mt-0.5 shrink-0">✕</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>

                            <h3 className="text-base font-black text-white mt-5 mb-3">Legal Basis &amp; Consent</h3>
                            <p className="text-sm">
                                All access to Epic Games data is performed only after a user explicitly initiates the connection via the official Epic Games OAuth authorization flow. Users may revoke this authorization at any time by visiting their <Link to="/settings" className="text-accent hover:underline underline-offset-4">GameHub account settings</Link> or via their{" "}
                                <a href="https://www.epicgames.com/account/apps" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline underline-offset-4">Epic Games Connected Apps page</a>.
                            </p>

                            <Callout type="info">
                                <strong>Epic Games Privacy Policy:</strong>{" "}
                                <a href="https://www.epicgames.com/site/en-US/privacypolicy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                                    epicgames.com/site/en-US/privacypolicy
                                </a>
                            </Callout>
                        </Section>

                        {/* ——— SECTION 6 ——— */}
                        <Section id="data-sharing" number="6" title="Data Sharing &amp; Third Parties">
                            <p>We share data with the following categories of service providers, solely to operate GameHub:</p>
                            <div className="overflow-x-auto rounded-xl border border-white/8 mt-3">
                                <table className="w-full min-w-[500px]">
                                    <thead>
                                        <tr className="border-b border-white/10 bg-midnight-800/60">
                                            <th className="py-3 pl-4 pr-4 text-[11px] font-black uppercase tracking-widest text-text-muted text-left">Provider</th>
                                            <th className="py-3 pr-4 text-[11px] font-black uppercase tracking-widest text-text-muted text-left">Role</th>
                                            <th className="py-3 pr-4 text-[11px] font-black uppercase tracking-widest text-text-muted text-left">Data Shared</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-midnight-900/40 divide-y divide-white/5 text-sm text-text-muted">
                                        {[
                                            ["Contabo (VPS Hosting)", "Infrastructure", "All application data at rest on the server (Migrated from AWS on November 14, 2026)"],
                                            ["MongoDB Atlas", "Database", "All stored user and gaming data"],
                                            ["Cloudinary", "Image CDN", "Profile pictures and background images"],
                                            ["RAWG.io", "Game metadata API", "Game names (no personal data sent)"],
                                            ["IsThereAnyDeal", "Price tracking API", "Game IDs (no personal data sent)"],
                                            ["Google (OAuth)", "Sign-in provider", "Name and email on Google Sign-In only"],
                                            ["Spotify", "Theme song embed", "Only the Spotify track ID you choose; embedded via iframe — no personal data sent to Spotify by us"],
                                        ].map(([provider, role, data]) => (
                                            <tr key={provider} className="border-b border-white/5">
                                                <td className="py-3 pl-4 pr-4 font-semibold text-white align-top">{provider}</td>
                                                <td className="py-3 pr-4 align-top">{role}</td>
                                                <td className="py-3 pr-4 align-top">{data}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <Callout type="success">
                                <strong>Zero-Selling Policy:</strong> We do not sell, rent, trade, or license your personal data to any third party under any circumstances, including data brokers, advertisers, or analytics companies.
                            </Callout>
                            <p className="text-sm">We may disclose information if required by law, court order, or to protect the safety and rights of GameHub users, but only to the extent required by applicable law.</p>
                        </Section>

                        {/* ——— SECTION 7 ——— */}
                        <Section id="data-retention" number="7" title="Data Retention &amp; Deletion">
                            <h3 className="text-base font-black text-white mb-3">Retention Periods</h3>
                            <ul className="space-y-2 text-sm">
                                {[
                                    ["Account data (name, email)", "Retained while your account is active. Permanently deleted within 30 days of account deletion."],
                                    ["Gaming library data", "Retained while the linked platform is connected. Immediately deleted when you disconnect a platform. All data permanently deleted on account deletion."],
                                    ["Platform OAuth tokens (Xbox, PSN)", "Deleted immediately on platform disconnection or account deletion."],
                                    ["Profile images (Cloudinary)", "Deleted from our CDN within 24 hours of replacement or account deletion."],
                                    ["Session cookies", "Expire after 24 hours (or 30 days with Remember Me). Immediately invalidated on logout."],
                                    ["Security logs", "Retained for 90 days in anonymized, non-identifiable form."],
                                ].map(([item, detail]) => (
                                    <li key={item} className="flex flex-col sm:flex-row gap-1 sm:gap-3">
                                        <span className="shrink-0 font-semibold text-text-primary sm:w-64">{item}:</span>
                                        <span className="text-text-muted">{detail}</span>
                                    </li>
                                ))}
                            </ul>

                            <h3 className="text-base font-black text-white mt-6 mb-3">How to Delete Your Data</h3>
                            <p className="text-sm">
                                You can permanently delete your GameHub account and all associated data at any time by going to{" "}
                                <Link to="/settings" className="text-accent hover:underline underline-offset-4">Settings → Account → Delete Account</Link>. This action:
                            </p>
                            <ul className="mt-2 space-y-1.5 text-sm">
                                {[
                                    "Permanently purges your profile, gaming library, friends list, and wishlist from our databases",
                                    "Deletes profile images from Cloudinary CDN",
                                    "Revokes and deletes all stored OAuth refresh tokens",
                                    "Removes your data from all community leaderboards and social features",
                                    "Cannot be undone — all data is irreversibly destroyed",
                                ].map(item => (
                                    <li key={item} className="flex items-start gap-2">
                                        <span className="text-red-400 mt-0.5 shrink-0">→</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                            <p className="mt-3 text-sm">
                                To request manual data deletion or a full data export, email{" "}
                                <a href={`mailto:${PRIVACY_EMAIL}`} className="text-accent hover:underline underline-offset-4">{PRIVACY_EMAIL}</a>. We will respond within 30 days.
                            </p>
                        </Section>

                        {/* ——— SECTION 8 ——— */}
                        <Section id="your-rights" number="8" title="Your Privacy Rights">
                            <p>Regardless of your location, you have the following rights regarding your personal data:</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                                {[
                                    ["Access", "Request a copy of all personal data we hold about you."],
                                    ["Rectification", "Correct inaccurate or incomplete data via your profile settings."],
                                    ["Erasure", "Delete your account and all associated data at any time."],
                                    ["Portability", "Request your data in a machine-readable format."],
                                    ["Restriction", "Ask us to pause processing while a complaint is investigated."],
                                    ["Objection", "Object to any processing you believe is unlawful."],
                                ].map(([right, desc]) => (
                                    <div key={right} className="bg-midnight-800/40 border border-white/8 rounded-xl p-4">
                                        <h4 className="font-black text-white text-sm mb-1">Right to {right}</h4>
                                        <p className="text-xs text-text-muted">{desc}</p>
                                    </div>
                                ))}
                            </div>
                            <p className="mt-4 text-sm">
                                To exercise any of these rights, email <a href={`mailto:${PRIVACY_EMAIL}`} className="text-accent hover:underline underline-offset-4">{PRIVACY_EMAIL}</a>. We will verify your identity before processing the request and respond within 30 days (or 72 hours for urgent security matters).
                            </p>
                        </Section>

                        {/* ——— SECTION 9 ——— */}
                        <Section id="security" number="9" title="Security Measures">
                            <ul className="space-y-3 text-sm">
                                {[
                                    ["Password Hashing", "Passwords are hashed with bcrypt using a per-user random salt. We never store plaintext passwords."],
                                    ["Token Encryption", "OAuth refresh tokens for Xbox and PlayStation are encrypted with AES-256 before storage. Encryption keys are stored separately from application data."],
                                    ["Transport Security", "All data in transit is encrypted via TLS 1.2+. HTTP requests are automatically redirected to HTTPS."],
                                    ["HttpOnly Sessions", "Session cookies are HttpOnly and SameSite=Strict, preventing client-side JavaScript access and CSRF attacks."],
                                    ["Rate Limiting", "All authentication endpoints are rate-limited to prevent brute-force and credential-stuffing attacks."],
                                    ["Access Controls", "Database access is restricted by IP allowlist and requires authenticated connections only."],
                                ].map(([title, desc]) => (
                                    <li key={title} className="flex items-start gap-3">
                                        <span className="shrink-0 mt-0.5 w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-[10px] font-black">🔒</span>
                                        <span><strong className="text-text-primary">{title}:</strong> {desc}</span>
                                    </li>
                                ))}
                            </ul>
                            <Callout type="warn">
                                If you discover a security vulnerability in GameHub, please report it responsibly to <a href={`mailto:${PRIVACY_EMAIL}`} className="underline underline-offset-4">{PRIVACY_EMAIL}</a>. Do not publicly disclose vulnerabilities before we have had an opportunity to address them.
                            </Callout>
                        </Section>

                        {/* ——— SECTION 10 ——— */}
                        <Section id="cookies" number="10" title="Cookies &amp; Sessions">
                            <p>GameHub uses only <strong className="text-white">strictly necessary cookies</strong>. We do not use advertising, tracking, or analytics cookies.</p>
                            <div className="overflow-x-auto rounded-xl border border-white/8 mt-3">
                                <table className="w-full min-w-[400px]">
                                    <thead>
                                        <tr className="border-b border-white/10 bg-midnight-800/60">
                                            <th className="py-3 pl-4 pr-4 text-[11px] font-black uppercase tracking-widest text-text-muted text-left">Cookie</th>
                                            <th className="py-3 pr-4 text-[11px] font-black uppercase tracking-widest text-text-muted text-left">Purpose</th>
                                            <th className="py-3 pr-4 text-[11px] font-black uppercase tracking-widest text-text-muted text-left">Duration</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-midnight-900/40 text-sm text-text-muted">
                                        <tr className="border-b border-white/5">
                                            <td className="py-3 pl-4 pr-4 font-mono text-xs text-white">connect.sid</td>
                                            <td className="py-3 pr-4">Maintains your authenticated session</td>
                                            <td className="py-3 pr-4">24h (session) or 30d (Remember Me)</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-sm mt-3">No third-party cookies are set by GameHub. The Spotify embed (when you set a theme song) may set Spotify's own cookies, governed by the <a href="https://www.spotify.com/legal/privacy-policy/" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline underline-offset-4">Spotify Privacy Policy</a>.</p>
                        </Section>

                        {/* ——— SECTION 11 ——— */}
                        <Section id="children" number="11" title="Children's Privacy">
                            <p>
                                GameHub is not directed at children under 13 years of age. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe your child has provided us with personal data, please contact us at{" "}
                                <a href={`mailto:${PRIVACY_EMAIL}`} className="text-accent hover:underline underline-offset-4">{PRIVACY_EMAIL}</a>. We will delete such information within 7 days of receiving a verified request.
                            </p>
                            <p>
                                GameHub content is rated suitable for general audiences (equivalent to PEGI 12 / ESRB Everyone 10+ or lower), consisting exclusively of gaming statistics and library management tools with no violent, adult, or age-restricted content.
                            </p>
                        </Section>

                        {/* ——— SECTION 12 ——— */}
                        <Section id="changes" number="12" title="Changes to This Policy">
                            <p>
                                We may update this Privacy Policy from time to time. When we make material changes, we will:
                            </p>
                            <ul className="space-y-1.5 text-sm mt-2">
                                {[
                                    "Update the \"Last Updated\" date at the top of this page",
                                    "Send a notification email to registered users for significant changes",
                                    "Display an in-app banner for 14 days following major updates",
                                ].map(item => (
                                    <li key={item} className="flex items-start gap-2">
                                        <span className="text-accent mt-0.5 shrink-0">→</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                            <p className="text-sm mt-3">Your continued use of GameHub after a policy update constitutes acceptance of the revised policy. The current version is always available at <a href={`${SITE_URL}/privacy`} className="text-accent hover:underline underline-offset-4">{SITE_URL}/privacy</a>.</p>
                        </Section>

                        {/* ——— SECTION 13 ——— */}
                        <Section id="contact" number="13" title="Contact &amp; Data Protection Enquiries">
                            <p>For any privacy-related matter, data access request, or data deletion request, contact our data protection contact:</p>

                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-accent/8 border border-accent/20 rounded-2xl p-5">
                                    <h3 className="text-sm font-black text-white mb-1">Data Protection Contact</h3>
                                    <p className="text-xs text-text-muted mb-3">For GDPR requests, data exports, and deletion requests</p>
                                    <a
                                        href={`mailto:${PRIVACY_EMAIL}`}
                                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-xs font-black hover:opacity-90 transition-all"
                                    >
                                        {PRIVACY_EMAIL}
                                    </a>
                                </div>
                                <div className="bg-midnight-800/40 border border-white/8 rounded-2xl p-5">
                                    <h3 className="text-sm font-black text-white mb-1">General Support</h3>
                                    <p className="text-xs text-text-muted mb-3">For account issues, bugs, and general questions</p>
                                    <a
                                        href={`mailto:${SUPPORT_EMAIL}`}
                                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-midnight-700 border border-white/10 text-text-secondary text-xs font-black hover:border-white/20 transition-all"
                                    >
                                        {SUPPORT_EMAIL}
                                    </a>
                                </div>
                            </div>

                            <p className="text-sm mt-5">
                                We will respond to all data protection inquiries within <strong className="text-white">30 calendar days</strong>. For urgent security or data breach reports, we respond within <strong className="text-white">72 hours</strong>.
                            </p>
                            <p className="text-sm">
                                If you are not satisfied with our response, you have the right to lodge a complaint with your local data protection authority.
                            </p>
                        </Section>

                        {/* Footer Note */}
                        <div className="pt-4 border-t border-white/5 text-center text-xs text-text-muted space-y-1">
                            <p>© {new Date().getFullYear()} GameHub. All rights reserved.</p>
                            <p>
                                <Link to="/terms" className="text-accent hover:underline underline-offset-4">Terms of Service</Link>
                                {" · "}
                                <a href={`mailto:${PRIVACY_EMAIL}`} className="text-accent hover:underline underline-offset-4">Privacy Contact</a>
                                {" · "}
                                <a href={SITE_URL} className="text-accent hover:underline underline-offset-4">my-gamehub.com</a>
                            </p>
                        </div>

                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
