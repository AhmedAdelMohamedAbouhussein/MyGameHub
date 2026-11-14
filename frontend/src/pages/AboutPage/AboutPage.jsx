import { Link } from "react-router-dom";
import { 
    FaGamepad, 
    FaShieldAlt, 
    FaUserLock, 
    FaSyncAlt, 
    FaHeart, 
    FaEnvelope, 
    FaYoutube, 
    FaCode, 
    FaCheckCircle, 
    FaBan, 
    FaTrashAlt, 
    FaArrowRight, 
    FaSteam, 
    FaPlaystation, 
    FaXbox 
} from "react-icons/fa";
import { SiEpicgames } from "react-icons/si";
import SEO from "../../components/SEO/SEO.jsx";
import Header from "../../components/Header/Header.jsx";
import Footer from "../../components/Footer/Footer.jsx";

function AboutPage() {
    const SUPPORT_EMAIL = "support@my-gamehub.com";
    const PRIVACY_EMAIL = "privacy@my-gamehub.com";

    const TRUST_PILLARS = [
        {
            icon: FaUserLock,
            color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
            title: "Zero Password Access",
            description: "We never ask for, see, or store your Steam, PlayStation, Xbox, or Epic passwords. Your account credentials stay strictly with their official providers."
        },
        {
            icon: FaShieldAlt,
            color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
            title: "Read-Only & Public Data",
            description: "Steam, PSN, and Xbox sync using your public GamerTags or IDs. For Epic Games, we use official read-only OAuth tokens that you can revoke at any time."
        },
        {
            icon: FaBan,
            color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
            title: "No Data Selling or Ads",
            description: "We do not sell your gaming habits, wishlist, or personal data to brokers, advertisers, or third parties. MyGameHub is built for gamers, not ad networks."
        },
        {
            icon: FaTrashAlt,
            color: "text-red-400 bg-red-500/10 border-red-500/20",
            title: "1-Click Permanent Deletion",
            description: "You own your data. If you ever decide to leave, clicking Delete Account in your settings immediately wipes all your synced games and data permanently."
        }
    ];

    const PLATFORMS = [
        { name: "Steam", icon: FaSteam, desc: "Official Valve OpenID 2.0 (steamcommunity.com)", color: "hover:border-blue-400/40" },
        { name: "PlayStation", icon: FaPlaystation, desc: "PSN Online ID & Encrypted OAuth", color: "hover:border-indigo-400/40" },
        { name: "Xbox", icon: FaXbox, desc: "Xbox Gamertag & Encrypted OAuth", color: "hover:border-green-400/40" },
        { name: "Epic Games", icon: SiEpicgames, desc: "Official Read-Only OAuth 2.0", color: "hover:border-purple-400/40" },
    ];

    return (
        <div className="min-h-screen bg-midnight-900 text-text-primary flex flex-col selection:bg-accent selection:text-white">
            <SEO 
                title="About MyGameHub & Founder" 
                description="Learn about MyGameHub, built by independent developer Ahmed Adel. Read our trust pledge, security model, and why we believe your gaming data belongs to you." 
            />

            <Header />

            <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full space-y-16">
                
                {/* Hero Section */}
                <section className="text-center space-y-6 pt-4">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-black uppercase tracking-wider">
                        <FaHeart className="text-red-400 animate-pulse" />
                        Independent &amp; Gamer-First
                    </div>
                    
                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-tight">
                        Built by a Gamer, <br className="hidden sm:inline" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-accent-glow to-blue-300">
                            For Every Gamer.
                        </span>
                    </h1>

                    <p className="max-w-2xl mx-auto text-text-secondary text-base sm:text-lg leading-relaxed">
                        MyGameHub is an independent cross-platform gaming tracker created by 
                        <strong className="text-white font-semibold"> Ahmed Adel</strong>. 
                        No bloated corporate software, no subscriptions to view your own library, and zero selling of your data.
                    </p>
                </section>

                {/* Founder Story Section */}
                <section className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 sm:p-10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-8 space-y-4">
                            <div className="flex items-center gap-2.5 text-xs font-black uppercase tracking-widest text-accent">
                                <FaCode /> The Origin Story
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                                Why I Built MyGameHub
                            </h2>
                            <p className="text-text-secondary text-sm sm:text-base leading-relaxed">
                                Like millions of gamers, my library was scattered everywhere: half on Steam, exclusive releases on PlayStation, Game Pass titles on Xbox, and free claims on Epic Games. 
                            </p>
                            <p className="text-text-secondary text-sm sm:text-base leading-relaxed">
                                I found myself accidentally buying games I already owned on other stores, having no idea what my total playtime was, and struggling to answer the simple question: <em className="text-white">"What should I play next tonight?"</em>
                            </p>
                            <p className="text-text-secondary text-sm sm:text-base leading-relaxed">
                                Existing platforms were either outdated, locked behind paywalls, or cluttered with intrusive ads. I built MyGameHub from scratch to give gamers a fast, unified, and beautiful home for their entire gaming journey.
                            </p>
                            
                            <div className="pt-2 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center font-black text-accent text-sm">
                                    AA
                                </div>
                                <div>
                                    <h3 className="text-sm font-black text-white">Ahmed Adel</h3>
                                    <p className="text-xs text-text-muted">Creator &amp; Lead Developer, MyGameHub</p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats / Highlights */}
                        <div className="lg:col-span-4 bg-midnight-800/60 border border-white/5 rounded-xl p-5 space-y-4">
                            <h3 className="text-xs font-black uppercase tracking-wider text-text-muted">Project Highlights</h3>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <FaCheckCircle className="text-success shrink-0 mt-1" />
                                    <div>
                                        <p className="text-xs font-bold text-white">100% Free Core Features</p>
                                        <p className="text-[11px] text-text-muted">No paywalls on your playtime or library stats</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaCheckCircle className="text-success shrink-0 mt-1" />
                                    <div>
                                        <p className="text-xs font-bold text-white">Direct Developer Line</p>
                                        <p className="text-[11px] text-text-muted">Every feedback email is read directly by Ahmed</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaCheckCircle className="text-success shrink-0 mt-1" />
                                    <div>
                                        <p className="text-xs font-bold text-white">Active Development</p>
                                        <p className="text-[11px] text-text-muted">Continuous updates, performance &amp; feature improvements</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaCheckCircle className="text-success shrink-0 mt-1" />
                                    <div>
                                        <p className="text-xs font-bold text-white">Verified Contabo Infrastructure</p>
                                        <p className="text-[11px] text-text-muted">Hosted in Germany with Cloudflare SSL &amp; DDoS shielding</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Trust & Security Guarantees */}
                <section className="space-y-8">
                    <div className="text-center space-y-2">
                        <span className="text-xs font-black uppercase tracking-widest text-accent">Security First</span>
                        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                            Our 4 Promises of Trust &amp; Transparency
                        </h2>
                        <p className="text-text-muted text-sm max-w-xl mx-auto">
                            Connecting gaming accounts shouldn't cause anxiety. Here is how your data is strictly guarded.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {TRUST_PILLARS.map((pillar, idx) => {
                            const IconComponent = pillar.icon;
                            return (
                                <div 
                                    key={idx}
                                    className="bg-white/[0.02] border border-white/10 rounded-xl p-6 space-y-3 hover:border-white/20 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${pillar.color}`}>
                                            <IconComponent size={18} />
                                        </div>
                                        <h3 className="text-base font-black text-white">{pillar.title}</h3>
                                    </div>
                                    <p className="text-text-secondary text-sm leading-relaxed">
                                        {pillar.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Supported Platforms & Sync Transparency */}
                <section className="space-y-6">
                    <div className="text-center space-y-2">
                        <span className="text-xs font-black uppercase tracking-widest text-accent">Integrations</span>
                        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                            How Each Platform Connects Safely
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {PLATFORMS.map((platform, idx) => {
                            const Icon = platform.icon;
                            return (
                                <div 
                                    key={idx} 
                                    className={`bg-midnight-800/40 border border-white/10 rounded-xl p-5 text-center space-y-2 transition-all duration-300 ${platform.color}`}
                                >
                                    <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 flex items-center justify-center text-white text-2xl">
                                        <Icon />
                                    </div>
                                    <h3 className="text-base font-black text-white">{platform.name}</h3>
                                    <p className="text-xs text-text-muted">{platform.desc}</p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="text-center">
                        <Link 
                            to="/privacy" 
                            className="inline-flex items-center gap-2 text-xs font-bold text-accent hover:underline underline-offset-4"
                        >
                            Read our full Platform &amp; Privacy Policy <FaArrowRight size={10} />
                        </Link>
                    </div>
                </section>

                {/* Contact & Community Section */}
                <section className="bg-gradient-to-r from-accent/10 via-midnight-800 to-midnight-800 border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-2 text-center md:text-left">
                        <h3 className="text-xl font-black text-white">Have a question or feature suggestion?</h3>
                        <p className="text-text-secondary text-sm max-w-lg">
                            Whether you spotted a bug, want to request support for a platform, or just want to chat about games, we're always reachable.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                        <a 
                            href={`mailto:${SUPPORT_EMAIL}`}
                            className="px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-black uppercase tracking-wider transition-colors flex items-center gap-2 shadow-lg shadow-accent/20"
                        >
                            <FaEnvelope /> Email Support
                        </a>
                        <a 
                            href="https://www.youtube.com/@My-GameHub-b8s"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-black uppercase tracking-wider transition-colors flex items-center gap-2 border border-white/10"
                        >
                            <FaYoutube className="text-red-500" /> YouTube
                        </a>
                    </div>
                </section>

            </main>

            <Footer />
        </div>
    );
}

export default AboutPage;

