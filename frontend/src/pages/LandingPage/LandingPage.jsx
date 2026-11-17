import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { 
  FaSteam, 
  FaPlaystation, 
  FaXbox, 
  FaArrowRight, 
  FaGamepad, 
  FaInfoCircle, 
  FaShieldAlt, 
  FaUserLock, 
  FaBan, 
  FaCheckCircle, 
  FaChevronDown, 
  FaServer, 
  FaYoutube 
} from "react-icons/fa";
import { SiEpicgames } from "react-icons/si";
import Header from "../../components/Header/Header.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import AuthContext from "../../contexts/AuthContext.jsx";
import { useContext } from "react";
import apiClient from "../../utils/apiClient.js";
import LoadingScreen from "../../components/LoadingScreen/LoadingScreen.jsx";
import { optimizeImage } from "../../utils/imageUtils.js";
import SEO from "../../components/SEO/SEO.jsx";

const fetchTopSellers = async () => {
  const response = await apiClient.get(`/games/landingpage`);
  return response.data;
};

const SECURITY_PILLARS = [
  {
    icon: FaShieldAlt,
    title: "Official Valve OpenID & Epic OAuth",
    desc: "All logins happen directly on Valve's steamcommunity.com or epicgames.com. We never ask for, see, or store your passwords.",
    color: "text-blue-400 bg-blue-500/10 border-blue-500/20"
  },
  {
    icon: FaBan,
    title: "Zero Inventory & Wallet Access",
    desc: "Our connections are strictly read-only for library, playtime, and achievements. We cannot access trades, skin inventories, or wallet funds.",
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
  },
  {
    icon: FaUserLock,
    title: "AES-256 Encryption & Strict Auth",
    desc: "Tokens are encrypted at rest with AES-256. User sessions use HttpOnly cookies, CSRF tokens, and bcrypt password hashing.",
    color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20"
  },
  {
    icon: FaServer,
    title: "Contabo VPS & Cloudflare Shield",
    desc: "Hosted on secure European Contabo VPS infrastructure with Cloudflare automated SSL/TLS encryption and enterprise DDoS mitigation.",
    color: "text-purple-400 bg-purple-500/10 border-purple-500/20"
  }
];

const FAQS = [
  {
    q: "How do I sync my Steam library?",
    a: "To sync your Steam games and achievements, your Steam account privacy must be set to Public. In Steam, go to Profile > Edit Profile > Privacy Settings, and set both 'My Profile' and 'Game details' to Public (make sure 'Always keep my total playtime private' is unchecked). Then in MyGameHub, click 'Sync Steam' to sign in securely via official Valve OpenID.",
    video: "https://www.youtube.com/embed/qKVztpGi6HM",
    videoTitle: "How to make Steam profile public & sync",
    youtubeLink: "https://youtu.be/qKVztpGi6HM"
  },
  {
    q: "How do I sync my Xbox and PlayStation libraries?",
    a: "For Xbox: Navigate to 'Sync Xbox Live' in the sidebar or settings and sign in with official Microsoft OAuth (ensure 'Game History' is allowed in your Xbox privacy settings). For PlayStation: Open 'Sync PlayStation' and paste your NPSSO code obtained from Sony to automatically import your trophies and library.",
    video: "https://www.youtube.com/embed/y2Egkd38V_Q",
    videoTitle: "How to find your PlayStation NPSSO code",
    youtubeLink: "https://youtu.be/y2Egkd38V_Q"
  },
  {
    q: "Is MyGameHub safe to connect my Steam account?",
    a: "Yes, 100% safe. MyGameHub connects exclusively via official Valve Steam OpenID (https://steamcommunity.com/openid). You authenticate directly on Steam's official website. MyGameHub never receives, prompts for, or stores your Steam password, and cannot access trades, inventories, items, or wallet funds."
  },
  {
    q: "Does MyGameHub ever see or store my gaming passwords?",
    a: "No. MyGameHub never prompts for, receives, or stores passwords for Steam, Epic Games, PlayStation Network, or Xbox. All platform synchronizations use official OpenID, official OAuth 2.0 redirects, or public profile IDs."
  },
  {
    q: "Can MyGameHub make purchases, trade items, or access billing information?",
    a: "No. MyGameHub requests strictly read-only gaming library, playtime, and achievement data. It has zero permissions to initiate trades, make purchases, manage subscriptions, or access payment details."
  },
  {
    q: "How does Epic Games integration work on MyGameHub?",
    a: "MyGameHub connects through official Epic Games OAuth 2.0 with limited, read-only permissions to view your game library. In accordance with privacy best practices, MyGameHub does not store Epic Games access tokens or refresh tokens on its servers."
  },
  {
    q: "Where is MyGameHub hosted and how is user data protected?",
    a: "MyGameHub is hosted on secure Contabo VPS infrastructure in Germany, protected by Cloudflare Edge CDN, automated SSL/TLS encryption, and DDoS shielding. OAuth tokens for supported platforms are encrypted at rest using AES-256-CBC, and sessions are secured with HttpOnly cookies and CSRF tokens."
  },
  {
    q: "How can I disconnect my accounts or delete my data?",
    a: "You can disconnect any gaming platform instantly from your account settings. You can also permanently delete your entire MyGameHub account with one click, which immediately and permanently purges all synced games, profile assets, and account data from our databases."
  }
];

function LandingPage() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [openFaq, setOpenFaq] = useState(null);

  const {
    data: games = [],
    isLoading,
    isError,
    error
  } = useQuery({
    queryKey: ["landingGames"],
    queryFn: fetchTopSellers,
    staleTime: 1000 * 60 * 5,
    retry: 2
  });

  // Auto-scroll logic (never stops)
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || games.length === 0) return;

    const scrollSpeed = 1;
    const interval = setInterval(() => {
      if (!container) return;

      if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 1) {
        container.scrollLeft = 0;
      } else {
        container.scrollLeft += scrollSpeed;
      }
    }, 25);

    return () => clearInterval(interval);
  }, [games]);

  if (isLoading) return <LoadingScreen />;

  if (isError) {
    return (
      <div className="page-container bg-midnight-900">
        <Header />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="card-surface p-12 text-center max-w-md animate-in fade-in zoom-in duration-500">
            <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center mx-auto mb-6 border border-danger/20">
              <FaInfoCircle className="text-danger text-2xl" />
            </div>
            <h2 className="text-xl font-bold text-text-primary mb-2">Connectivity Error</h2>
            <p className="text-text-secondary mb-6">
              {error?.message || "We couldn't reach the game servers. Please try again later."}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-midnight-600 rounded-xl text-sm font-bold text-text-primary hover:bg-midnight-500 transition-all border border-midnight-500/30"
            >
              Reload Page
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Double the games array for a semi-infinite feel if the list is short
  const displayedGames = [...games, ...games];

  const formatTitle = (slug) => {
    try {
      // Decode URI components in case the slug contains encoded characters
      const decoded = decodeURIComponent(slug);
      return decoded
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ').split("/:").pop();
    } catch (e) {
      return slug.replace(/-/g, ' ');
    }
  };

  return (
    <div className="page-container bg-midnight-900 border-none">
      <SEO 
        title="Home" 
        description="Unify your Steam, Xbox, PlayStation, and Epic Games library. Track achievements, monitor price drops, and manage your wishlist in one dashboard."
      />
      <Header />

      <main className="flex-1">
        <h1 className="sr-only">My GameHub — Track Games, Achievements & Live Price Drops</h1>

        {/* HERO SECTION - MODERN CAROUSEL */}
        <section className="relative pt-10 pb-20 overflow-hidden">
          {/* Ambient Glows */}
          <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

          <div className="max-w-[100vw] mx-auto overflow-hidden">
            {/* Header Hint */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-[10px] font-black tracking-[0.2em] text-accent uppercase mb-1">Trending Globally</h2>
                <p className="text-2xl font-black text-text-primary uppercase slant-1">Featured Collections</p>
              </div>
              <div className="hidden sm:flex gap-2 text-[10px] font-bold text-text-muted uppercase tracking-widest items-center">
                <span>Auto-Scroll Active</span>
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" />
              </div>
            </div>

            {/* Seamless Carousel Filmstrip */}
            <div
              ref={scrollRef}
              className="
                flex gap-4 sm:gap-6 md:gap-8
                overflow-x-auto overflow-y-hidden
                pb-12 pt-4 px-4 sm:px-8
                scrollbar-hide
                items-stretch
                cursor-grab active:cursor-grabbing
                no-scrollbar
              "
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)"
              }}
            >
              {displayedGames.map((game, index) => {
                const title = game.name;
                const src = game.background_image;
                const gameId = game.id;

                return (
                  <div
                    key={`${gameId}-${index}`}
                    onClick={() => navigate(`/games/${gameId}`)}
                    className="
                      flex-shrink-0
                      w-[240px] sm:w-[280px] md:w-[320px] lg:w-[360px]
                      h-[340px] sm:h-[400px] md:h-[460px]
                      group relative
                      rounded-3xl
                      overflow-hidden
                      cursor-pointer
                      transition-all duration-700 cubic-bezier(0.16, 1, 0.3, 1)
                      hover:-translate-y-3
                      hover:shadow-[0_20px_50px_rgba(59,130,246,0.3)]
                    "
                  >
                    {/* Glowing Outline on Hover */}
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-accent via-accent-glow to-blue-500 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />

                    <div className="relative w-full h-full rounded-3xl overflow-hidden bg-midnight-950">
                      {/* Image Container with Parallax Zoom */}
                      <div className="w-full h-full relative overflow-hidden">
                        <img
                          src={optimizeImage(src, 600)}
                          alt={formatTitle(title)}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
                        />

                        {/* Overlay Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-midnight-900 via-midnight-900/40 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100" />

                        {/* HOVER INFO (Glassmorphic) */}
                        <div className="absolute inset-0 p-6 flex flex-col justify-end translate-y-8 group-hover:translate-y-0 transition-all duration-500 opacity-0 group-hover:opacity-100">
                          <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 space-y-2 translate-y-4 group-hover:translate-y-0 transition-all delay-100 italic font-black">
                            <div className="flex items-center gap-2 mb-1">
                              <FaSteam className="text-white/60 hover:text-white transition-colors" />
                              <FaPlaystation className="text-white/60 hover:text-white transition-colors" />
                              <FaXbox className="text-white/60 hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-lg sm:text-xl font-black text-white leading-tight uppercase tracking-tight line-clamp-2">
                              {title}
                            </h3>
                            <div className="flex items-center justify-between pt-2">
                              <span className="text-[10px] text-accent font-black uppercase tracking-widest">Global Top Seller</span>
                              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/20 border border-accent/40 text-[9px] font-black text-white uppercase">
                                Explore <FaArrowRight size={8} />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* WELCOME SECTION - SLICK & MINIMAL */}
        <section className="relative py-20 bg-midnight-800/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

              <div className="space-y-8 animate-in slide-in-from-left-4 duration-700">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-[10px] font-black text-accent uppercase tracking-widest">
                  <FaGamepad /> Auto-Sync Your Libraries
                </div>
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-text-primary uppercase leading-none">
                  All Your Games.<br />
                  <span className="text-transparent bg-gradient-to-r from-accent via-blue-400 to-indigo-400 bg-clip-text">One Unified Hub</span>
                </h1>
                <p className="text-lg text-text-secondary max-w-lg leading-relaxed font-medium">
                  Automatically sync your Steam, PlayStation, Xbox, and Epic Games libraries into one beautiful collection. Track games, monitor live price drops, and manage your cross-platform wishlist in real-time.
                </p>
                <div className="flex flex-wrap gap-4 pt-4">
                  {user ? (
                    <>
                      <button
                        onClick={() => navigate("/library")}
                        className="px-8 py-4 bg-accent text-white font-black uppercase tracking-widest rounded-2xl hover:bg-accent-hover active:scale-95 transition-all shadow-xl shadow-accent/20 flex items-center gap-3 group"
                      >
                        My Library <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                      </button>
                      <button
                        onClick={() => navigate("/community")}
                        className="px-8 py-4 bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-indigo-400 active:scale-95 transition-all shadow-xl shadow-indigo-500/20"
                      >
                        Community Hub
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => navigate("/login")}
                      className="px-6 py-3 bg-accent text-white font-black uppercase tracking-widest rounded-2xl hover:bg-accent-hover active:scale-95 transition-all shadow-xl shadow-accent/20 flex flex-col items-center justify-center gap-0.5 group w-full sm:w-auto"
                    >
                      <span className="flex items-center gap-2">Start Syncing Free <FaArrowRight className="group-hover:translate-x-1 transition-transform" /></span>
                      <span className="text-[9px] font-bold text-white/70 normal-case tracking-normal">Steam, PSN, Xbox &amp; Epic Supported</span>
                    </button>
                  )}
                  <button
                    onClick={() => navigate("/games")}
                    className="px-8 py-4 bg-midnight-700/50 backdrop-blur-md border border-midnight-500/30 text-text-primary font-black uppercase tracking-widest rounded-2xl hover:bg-midnight-600 active:scale-95 transition-all"
                  >
                    Browse Games
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in slide-in-from-right-4 duration-700">
                {/* Library Feature */}
                <div
                  onClick={() => navigate(user ? "/library" : "/login")}
                  className="group relative p-10 rounded-3xl bg-midnight-700/40 border border-midnight-500/20 hover:border-accent/40 transition-all duration-500 cursor-pointer overflow-hidden h-[280px] flex flex-col items-center justify-center text-center"
                >
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-accent/5 rounded-full blur-2xl group-hover:bg-accent/10 transition-all" />
                  <div className="w-20 h-20 rounded-3xl bg-midnight-800 flex items-center justify-center gap-1.5 text-accent shadow-2xl p-3 mb-6 group-hover:scale-110 group-hover:bg-accent group-hover:text-white transition-all">
                    <FaSteam size={16} /> <FaPlaystation size={16} /> <FaXbox size={16} /> <SiEpicgames size={16} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white uppercase mb-2">Auto-Sync Library</h3>
                    <p className="text-xs text-text-muted font-medium max-w-[180px] mx-auto">Connect your accounts and watch your entire collection organize itself instantly.</p>
                  </div>
                </div>

                {/* Browse Feature */}
                <div
                  onClick={() => navigate("/games")}
                  className="group relative p-10 rounded-3xl bg-midnight-700/40 border border-midnight-500/20 hover:border-blue-400/40 transition-all duration-500 cursor-pointer overflow-hidden h-[280px] flex flex-col items-center justify-center text-center"
                >
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-400/5 rounded-full blur-2xl group-hover:bg-blue-400/10 transition-all" />
                  <div className="w-20 h-20 rounded-3xl bg-midnight-800 flex items-center justify-center text-blue-400 shadow-2xl text-4xl font-bold mb-6 group-hover:scale-110 group-hover:bg-blue-400 group-hover:text-white transition-all">
                    ⚡
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white uppercase mb-2">Price Tracker</h3>
                    <p className="text-xs text-text-muted font-medium max-w-[180px] mx-auto">Never pay full price again with live price tracking and wishlist alerts.</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* TRAILER SECTION - SEE IT IN ACTION */}
        <section className="relative py-24 sm:py-32 overflow-hidden">
          {/* Ambient Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-96 bg-accent/10 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="flex flex-col items-center text-center mb-16 space-y-4">
              <h2 className="text-[10px] font-black tracking-[0.4em] text-accent uppercase">Production Showcase</h2>
              <h3 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white uppercase slant-1 tracking-tighter">Experience the Future</h3>
              <div className="w-24 h-1.5 bg-accent rounded-full" />
            </div>

            <div className="relative group max-w-5xl mx-auto">
              {/* Decorative Frame Glow */}
              <div className="absolute -inset-1 bg-gradient-to-r from-accent/50 to-blue-500/50 rounded-[2rem] sm:rounded-[3rem] blur-sm opacity-20 group-hover:opacity-40 transition-opacity duration-700" />
              
              {/* Video Container */}
              <div className="relative aspect-video rounded-[2rem] sm:rounded-[3rem] overflow-hidden border border-white/10 bg-midnight-950 shadow-[0_0_50px_-12px_rgba(0,0,0,0.8)]">
                <iframe
                  className="w-full h-full"
                  src="https://www.youtube.com/embed/mpcSkedvgfk?rel=0&modestbranding=1&autoplay=0"
                  title="GameHub Official Trailer"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              {/* Decorative Accents */}
              <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-accent/20 rounded-full blur-2xl" />
              <div className="absolute -top-6 -right-6 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />
            </div>
          </div>
        </section>

        {/* ACCOUNT SAFETY & TRUST SECTION */}
        <section className="relative py-24 bg-midnight-800/40 border-t border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center text-center mb-16 space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                <FaShieldAlt /> Bank-Grade Gaming Security
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white uppercase tracking-tight">
                Your Accounts Are <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">100% Guarded</span>
              </h2>
              <p className="text-sm sm:text-base text-text-secondary max-w-2xl font-medium">
                We believe your gaming accounts belong strictly to you. Here is the technical foundation ensuring your passwords and inventories remain untouchable.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-20">
              {SECURITY_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div key={idx} className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 space-y-3 hover:border-white/20 transition-all">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${pillar.color} text-xl`}>
                      <Icon />
                    </div>
                    <h3 className="text-base font-black text-white uppercase tracking-tight">{pillar.title}</h3>
                    <p className="text-xs text-text-muted leading-relaxed font-medium">{pillar.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* INTERACTIVE FAQ ACCORDION */}
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="text-center mb-10">
                <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">Frequently Asked Questions</h3>
                <p className="text-xs sm:text-sm text-text-muted mt-2 font-medium">Technical answers on permissions, authentication, and data privacy</p>
              </div>

              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div 
                    key={idx} 
                    className="border border-white/10 rounded-2xl bg-midnight-900/60 overflow-hidden transition-all duration-300"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                      aria-expanded={isOpen}
                    >
                      <span className="text-sm sm:text-base font-bold text-white tracking-tight">{faq.q}</span>
                      <FaChevronDown className={`text-text-muted shrink-0 text-xs transition-transform duration-300 ${isOpen ? "rotate-180 text-accent" : ""}`} />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-6 pt-3 text-xs sm:text-sm text-text-secondary leading-relaxed border-t border-white/5 space-y-4 animate-in fade-in duration-300">
                        <p>{faq.a}</p>
                        {faq.video && (
                          <div className="space-y-2 pt-2">
                            <div className="flex items-center justify-between text-xs font-bold text-white">
                              <span className="flex items-center gap-2 text-red-400">
                                <FaYoutube size={16} /> Video Tutorial
                              </span>
                              {faq.youtubeLink && (
                                <a 
                                  href={faq.youtubeLink} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-[11px] text-accent hover:underline flex items-center gap-1"
                                >
                                  Open in YouTube ↗
                                </a>
                              )}
                            </div>
                            <div className="relative w-full rounded-2xl overflow-hidden border border-white/10 bg-midnight-950 aspect-video shadow-xl">
                              <iframe
                                className="absolute inset-0 w-full h-full"
                                src={faq.video}
                                title={faq.videoTitle || "Tutorial"}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}

export default LandingPage;
