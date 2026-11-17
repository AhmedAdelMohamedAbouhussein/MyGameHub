import { useState, useRef, useMemo, useEffect } from "react";
import PropTypes from "prop-types";
import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";
import { 
  FaTimes, 
  FaDownload, 
  FaCopy, 
  FaShareAlt, 
  FaGamepad, 
  FaClock, 
  FaTrophy, 
  FaCrown,
  FaFire,
  FaSteam, 
  FaXbox, 
  FaPlaystation, 
  FaCheck, 
  FaSpinner,
  FaPalette,
  FaUserFriends
} from "react-icons/fa";
import { SiEpicgames } from "react-icons/si";

// Zero-network inline SVG fallbacks (prevents blank spaces on export)
const FALLBACK_GAME_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340" width="100%" height="100%">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0f172a" />
        <stop offset="50%" stop-color="#1e293b" />
        <stop offset="100%" stop-color="#090d16" />
      </linearGradient>
    </defs>
    <rect width="600" height="340" fill="url(#bg)" />
    <circle cx="300" cy="145" r="48" fill="#3b82f6" fill-opacity="0.1" stroke="#3b82f6" stroke-opacity="0.2" stroke-width="2" />
    <g transform="translate(276, 121)" stroke="#60a5fa" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <rect x="0" y="0" width="48" height="38" rx="8" stroke="#3b82f6" stroke-width="3" />
      <path d="M10 19h12M16 13v12" />
      <circle cx="34" cy="16" r="2" fill="#60a5fa" />
      <circle cx="38" cy="22" r="2" fill="#60a5fa" />
    </g>
    <text x="300" y="235" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="800" fill="#64748b" text-anchor="middle" letter-spacing="3">GAMEHUB</text>
  </svg>`
)}`;

const FALLBACK_USER_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
    <rect width="100" height="100" rx="20" fill="#1e293b"/>
    <circle cx="50" cy="40" r="18" fill="#475569"/>
    <path d="M22 84c0-15.5 12.5-28 28-28s28 12.5 28 28" fill="#475569"/>
  </svg>`
)}`;

const THEMES = [
  { 
    id: "midnight", 
    label: "Midnight Neon", 
    cssBg: "linear-gradient(145deg, #070d14 0%, #0d1722 50%, #05090e 100%)", 
    hexBg: "#070d14",
    border: "border-blue-500/40", 
    accent: "text-blue-400", 
    bar: "bg-blue-500" 
  },
  { 
    id: "cyberpunk", 
    label: "Synthwave Purple", 
    cssBg: "linear-gradient(145deg, #130722 0%, #1f0d36 50%, #0c0414 100%)", 
    hexBg: "#130722",
    border: "border-purple-500/40", 
    accent: "text-purple-400", 
    bar: "bg-purple-500" 
  },
  { 
    id: "gold", 
    label: "Obsidian Gold", 
    cssBg: "linear-gradient(145deg, #14120c 0%, #211a0d 50%, #0d0b07 100%)", 
    hexBg: "#14120c",
    border: "border-amber-400/40", 
    accent: "text-amber-400", 
    bar: "bg-amber-400" 
  },
];

// Dynamically and reliably detect backend base URL across production and development
const getBackendBase = () => {
  const envUrl = import.meta.env.VITE_REACT_APP_BACKEND_URL;
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      if (envUrl && !envUrl.includes("localhost")) {
        return envUrl;
      }
      return "https://api.my-gamehub.com";
    }
  }
  return envUrl || "http://localhost:8080";
};

// Convert a binary Blob to base64 Data URL
const blobToDataUrl = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Robust helper to fetch and convert any remote image to a base64 Data URL
const fetchAsDataUrl = async (url, backendBase) => {
  if (!url || typeof url !== "string") return null;
  if (url.startsWith("data:")) return url;

  // 1. Relative local path (e.g. /placeholder-game.svg)
  if (url.startsWith("/")) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const blob = await res.blob();
        return await blobToDataUrl(blob);
      }
    } catch {
      // Fall through to fallback
    }
  }

  // 2. Direct CORS fetch with timeout (fastest for CDNs with CORS enabled)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(url, {
      mode: "cors",
      cache: "force-cache",
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (res.ok) {
      const blob = await res.blob();
      return await blobToDataUrl(blob);
    }
  } catch {
    // Direct CORS fetch failed or blocked; fall through to proxy
  }

  // 3. Fallback to backend proxy (which injects Access-Control-Allow-Origin: *)
  try {
    const proxyUrl = `${backendBase}/api/proxy-image?url=${encodeURIComponent(url)}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(proxyUrl, {
      cache: "force-cache",
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (res.ok) {
      const blob = await res.blob();
      return await blobToDataUrl(blob);
    }
  } catch (err) {
    console.warn("Failed to fetch image via proxy:", url, err);
  }

  return null;
};

export default function GamerCardModal({ isOpen, onClose, profileData, ownedGames = null }) {
  const cardRef = useRef(null);
  const [selectedTheme, setSelectedTheme] = useState("midnight");
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [inlinedImages, setInlinedImages] = useState({});

  const backendBase = useMemo(() => getBackendBase(), []);

  // Compute platform distribution
  const platformStats = useMemo(() => {
    const counts = { steam: 0, xbox: 0, psn: 0, epic: 0 };
    let total = 0;

    if (ownedGames) {
      Object.entries(ownedGames).forEach(([platform, games]) => {
        const p = platform.toLowerCase();
        const len = Object.keys(games || {}).length;
        if (p.includes("steam")) counts.steam += len;
        else if (p.includes("xbox")) counts.xbox += len;
        else if (p.includes("psn") || p.includes("playstation")) counts.psn += len;
        else if (p.includes("epic")) counts.epic += len;
        total += len;
      });
    }

    if (total === 0) {
      total = profileData?.totalGames || 1;
      counts.steam = Math.round(total * 0.6);
      counts.xbox = Math.round(total * 0.25);
      counts.psn = total - counts.steam - counts.xbox;
    }

    return {
      steam: Math.round(((counts.steam || 0) / total) * 100),
      xbox: Math.round(((counts.xbox || 0) / total) * 100),
      psn: Math.round(((counts.psn || 0) / total) * 100),
      epic: Math.round(((counts.epic || 0) / total) * 100),
      total
    };
  }, [ownedGames, profileData]);

  const currentTheme = THEMES.find(t => t.id === selectedTheme) || THEMES[0];
  const {
    name = "Gamer",
    publicID = "gamer",
    profilePicture,
    bio,
    totalGames = 0,
    totalHours = 0,
    completionRate = 0,
    completedGames = 0,
    friendsCount = 0,
    masterpieceGame,
    topGames = [],
    favoriteGames = [],
    signupDate
  } = profileData || {};

  const defaultAvatar = "https://res.cloudinary.com/dvbmaonhc/image/upload/v1777487026/site_assets/no_user.png";
  const effectiveAvatar = profilePicture || defaultAvatar;

  const spotlightGame = masterpieceGame?.gameName 
    ? masterpieceGame 
    : (favoriteGames?.[0] || topGames?.[0] || null);

  const displayCompleted = typeof completedGames === 'number' 
    ? completedGames 
    : (Array.isArray(completedGames) ? completedGames.length : 0);

  const memberYear = signupDate ? new Date(signupDate).getFullYear() : 2024;

  // Pre-inline images to data URLs when modal opens to eliminate CORS issues during export
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const toInline = [
      effectiveAvatar,
      spotlightGame?.coverImage,
      ...(topGames || []).map(g => g?.coverImage)
    ].filter(Boolean);

    toInline.forEach(async (url) => {
      if (typeof url !== "string" || url.startsWith("data:") || inlinedImages[url]) return;
      try {
        const dataUrl = await fetchAsDataUrl(url, backendBase);
        if (isMounted && dataUrl) {
          setInlinedImages(prev => ({ ...prev, [url]: dataUrl }));
        }
      } catch {
        // Silently handled by fallback
      }
    });

    return () => { isMounted = false; };
  }, [isOpen, effectiveAvatar, spotlightGame?.coverImage, topGames, backendBase]);

  // Pre-capture guarantee: ensures ALL images in cardRef are converted to data URLs and decoded before export
  const ensureCardImagesReady = async () => {
    if (!cardRef.current) return;
    const imgElements = Array.from(cardRef.current.querySelectorAll("img"));

    // Find any images that are not yet data: URLs
    const pendingImages = imgElements.filter(img => img.src && !img.src.startsWith("data:"));

    if (pendingImages.length > 0) {
      const results = await Promise.all(
        pendingImages.map(async (img) => {
          const originalSrc = img.dataset.originalSrc || img.getAttribute("src");
          if (!img.dataset.originalSrc) {
            img.dataset.originalSrc = originalSrc;
          }
          const isAvatar = originalSrc.includes("no_user") || originalSrc === effectiveAvatar;
          const fallback = isAvatar ? FALLBACK_USER_DATA_URI : FALLBACK_GAME_DATA_URI;

          try {
            const dataUrl = await fetchAsDataUrl(originalSrc, backendBase);
            const finalSrc = dataUrl || fallback;
            img.src = finalSrc;
            return { originalSrc, finalSrc };
          } catch {
            img.src = fallback;
            return { originalSrc, finalSrc: fallback };
          }
        })
      );

      const updates = {};
      results.forEach(({ originalSrc, finalSrc }) => {
        if (originalSrc && finalSrc) {
          updates[originalSrc] = finalSrc;
        }
      });
      if (Object.keys(updates).length > 0) {
        setInlinedImages(prev => ({ ...prev, ...updates }));
      }
    }

    // Wait for all images in card to be fully decoded and rendered
    const decodePromises = Array.from(cardRef.current.querySelectorAll("img")).map(img => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      if (typeof img.decode === "function") {
        return img.decode().catch(() => {});
      }
      return new Promise(resolve => {
        img.onload = resolve;
        img.onerror = resolve;
      });
    });

    await Promise.all(decodePromises);
    await new Promise(r => setTimeout(r, 60));
  };

  if (!isOpen || !profileData) return null;

  const exportOptions = {
    pixelRatio: 2,
    cacheBust: false,
    skipFonts: true, // Prevents remote font CORS fetch errors
    skipAutoScale: true,
    backgroundColor: currentTheme.hexBg, // Guarantee solid dark background on canvas export
    imagePlaceholder: FALLBACK_GAME_DATA_URI,
    onImageErrorHandler: () => FALLBACK_GAME_DATA_URI,
    fetchRequestInit: {
      mode: 'cors',
      cache: 'force-cache'
    }
  };

  // Helper to trigger file download via anchor
  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = filename;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  // Handle Download PNG
  const handleDownload = async () => {
    if (!cardRef.current || isExporting) return;
    try {
      setIsExporting(true);
      await ensureCardImagesReady();

      let blob = null;
      try {
        blob = await toBlob(cardRef.current, exportOptions);
      } catch (blobErr) {
        console.warn("toBlob failed, falling back to toPng:", blobErr);
      }

      if (blob) {
        downloadBlob(blob, `GameHub-${publicID || 'card'}.png`);
        toast.success("Gamer Card downloaded!");
      } else {
        const dataUrl = await toPng(cardRef.current, exportOptions);
        const link = document.createElement("a");
        link.download = `GameHub-${publicID || 'card'}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Gamer Card downloaded!");
      }
    } catch (err) {
      console.error("Export error:", err);
      toast.error(`Download failed: ${err.message || 'Please try again'}`);
    } finally {
      setIsExporting(false);
    }
  };

  // Handle Copy to Clipboard
  const handleCopy = async () => {
    if (!cardRef.current || isExporting) return;
    try {
      setIsExporting(true);
      await ensureCardImagesReady();

      let blob = null;
      try {
        blob = await toBlob(cardRef.current, exportOptions);
      } catch (blobErr) {
        console.warn("toBlob failed in copy, trying canvas:", blobErr);
      }

      if (!blob) {
        const dataUrl = await toPng(cardRef.current, exportOptions);
        const res = await fetch(dataUrl);
        blob = await res.blob();
      }

      if (blob && navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ [blob.type || "image/png"]: blob })
          ]);
          setCopied(true);
          toast.success("Card copied to clipboard! Paste it into Discord, Twitter, or Reddit.");
          setTimeout(() => setCopied(false), 2500);
          return;
        } catch (clipErr) {
          console.warn("Direct clipboard image copy blocked by browser:", clipErr);
        }
      }

      if (blob) {
        downloadBlob(blob, `GameHub-${publicID || 'card'}.png`);
        toast.success("Clipboard access restricted — downloaded Gamer Card PNG instead!");
      } else {
        toast.error("Could not generate image. Please try downloading.");
      }
    } catch (err) {
      console.error("Copy error:", err);
      toast.error(`Copy failed: ${err.message || 'Please try downloading'}`);
    } finally {
      setIsExporting(false);
    }
  };

  // Native Mobile Share
  const handleShare = async () => {
    if (!cardRef.current || isExporting) return;
    try {
      setIsExporting(true);
      await ensureCardImagesReady();

      let blob = null;
      try {
        blob = await toBlob(cardRef.current, exportOptions);
      } catch (blobErr) {
        console.warn("toBlob failed in share, trying toPng:", blobErr);
      }

      if (!blob) {
        const dataUrl = await toPng(cardRef.current, exportOptions);
        const res = await fetch(dataUrl);
        blob = await res.blob();
      }

      if (navigator.share && blob) {
        const file = new File([blob], `GameHub-${publicID || 'card'}.png`, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${name}'s GameHub Identity`,
            text: `Check out ${name}'s unified gaming stats on GameHub!`,
            files: [file]
          });
          return;
        }
      }

      // Fallback: copy link
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Profile link copied to clipboard!");
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Share error:", err);
        toast.error("Could not share image. Try downloading PNG instead.");
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-3xl bg-midnight-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-white/10 flex items-center justify-between bg-midnight-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-accent/20 border border-accent/30 text-accent">
              <FaGamepad size={20} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white">Shareable Gamer Card</h2>
              <p className="text-xs text-text-muted">Export your gaming identity to Discord, Reddit & Twitter</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-text-muted hover:text-white transition-colors"
            aria-label="Close"
          >
            <FaTimes size={16} />
          </button>
        </div>

        {/* Theme Picker Pills */}
        <div className="px-4 sm:px-6 py-3.5 bg-midnight-950/80 border-b border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 z-20">
          <span className="text-[10px] font-black uppercase tracking-wider text-text-muted flex items-center gap-1 shrink-0">
            <FaPalette size={11} /> Theme:
          </span>
          {THEMES.map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedTheme(t.id)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all shrink-0 ${
                selectedTheme === t.id
                  ? "bg-white/15 text-white border border-white/20 shadow-sm"
                  : "bg-midnight-800/60 text-text-muted hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Scrollable Card Preview Container */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-6 sm:py-8 flex flex-col items-center justify-start custom-scrollbar">
          
          {/* Responsive Card Wrapper with generous top spacing */}
          <div className="w-full flex items-center justify-center my-auto pt-4 pb-8">
            {/* The Actual Scalable Card Element Captured by html-to-image */}
            <div
              ref={cardRef}
              className={`w-full max-w-[620px] rounded-3xl p-5 sm:p-7 border-2 ${currentTheme.border} shadow-2xl relative overflow-hidden text-white flex flex-col gap-4`}
              style={{
                background: currentTheme.cssBg,
                backgroundColor: currentTheme.hexBg,
                fontFamily: "Inter, system-ui, -apple-system, sans-serif"
              }}
            >
              {/* Decorative Background Glow Orbs */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20"></div>

              {/* Card Header: Brand & Handle */}
              <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center text-white shadow-md">
                    <FaGamepad size={14} />
                  </div>
                  <span className="font-black text-sm tracking-widest uppercase">GameHub</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-[9px] font-black uppercase tracking-wider text-text-secondary">
                    Gamer Pass
                  </span>
                  <span className="text-xs font-bold tracking-wider text-text-muted">
                    @{publicID}
                  </span>
                </div>
              </div>

              {/* User Identity Section */}
              <div className="relative z-10 flex items-center gap-4">
                <img
                  src={inlinedImages[effectiveAvatar] || effectiveAvatar || FALLBACK_USER_DATA_URI}
                  alt={name}
                  crossOrigin="anonymous"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = FALLBACK_USER_DATA_URI;
                  }}
                  className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl object-cover ring-2 ring-white/20 shadow-xl shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl sm:text-2xl font-black truncate tracking-tight">{name}</h3>
                    <span className="text-[10px] font-bold text-accent px-2 py-0.5 rounded-lg bg-accent/10 border border-accent/20">
                      Member since {memberYear}
                    </span>
                  </div>
                  {bio ? (
                    <p className="text-xs text-text-secondary italic line-clamp-1 mt-1">"{bio}"</p>
                  ) : (
                    <p className="text-xs text-text-muted mt-1">Unified Multi-Platform Gaming Collection</p>
                  )}
                </div>
              </div>

              {/* 4 Stats Cards */}
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div 
                  className="border border-white/10 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-md"
                  style={{ backgroundColor: "rgba(10, 16, 24, 0.75)" }}
                >
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5 flex items-center gap-1">
                    <FaGamepad size={11} className="text-accent" /> Games
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-white">{totalGames}</span>
                </div>
                <div 
                  className="border border-white/10 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-md"
                  style={{ backgroundColor: "rgba(10, 16, 24, 0.75)" }}
                >
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5 flex items-center gap-1">
                    <FaClock size={11} className="text-accent" /> Playtime
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-white">{Math.round(totalHours)}h</span>
                </div>
                <div 
                  className="border border-white/10 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-md"
                  style={{ backgroundColor: "rgba(10, 16, 24, 0.75)" }}
                >
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5 flex items-center gap-1">
                    <FaTrophy size={11} className="text-amber-400" /> Completed
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-white">
                    {displayCompleted > 0 ? displayCompleted : (completionRate > 0 ? `${completionRate}%` : "—")}
                  </span>
                </div>
                <div 
                  className="border border-white/10 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-md"
                  style={{ backgroundColor: "rgba(10, 16, 24, 0.75)" }}
                >
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5 flex items-center gap-1">
                    <FaUserFriends size={11} className="text-blue-400" /> Friends
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-blue-400">{friendsCount}</span>
                </div>
              </div>

              {/* The Masterpiece / Crowning Jewel Showcase (Landscape Banner) */}
              {spotlightGame && (
                <div 
                  className="relative z-10 rounded-2xl overflow-hidden border border-amber-400/40 shadow-xl group"
                  style={{ backgroundColor: "#0a1118" }}
                >
                  {/* Extended Height Landscape Artwork Container */}
                  <div className="relative h-52 sm:h-60 w-full overflow-hidden" style={{ backgroundColor: "#0a1118" }}>
                    {spotlightGame.coverImage ? (
                      <img
                        src={inlinedImages[spotlightGame.coverImage] || spotlightGame.coverImage}
                        alt={spotlightGame.gameName}
                        crossOrigin="anonymous"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = FALLBACK_GAME_DATA_URI;
                        }}
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-r from-amber-600/30 via-slate-800 to-slate-900" />
                    )}
                    
                    {/* Dark Gradients for Crisp Readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/25 to-transparent" />

                    {/* Floating Masterpiece Crown Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/30 border border-amber-400/50 text-amber-300 backdrop-blur-md shadow-md">
                      <FaCrown size={12} className="text-amber-400" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">The Masterpiece</span>
                    </div>

                    {spotlightGame.platform && (
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md text-[10px] font-black uppercase tracking-wider text-text-muted border border-white/10">
                        {spotlightGame.platform}
                      </div>
                    )}

                    {/* Title & Quote at bottom */}
                    <div className="absolute bottom-3 left-3.5 right-3.5 space-y-1">
                      <h4 className="text-xl sm:text-2xl font-black text-white truncate drop-shadow-lg tracking-tight">
                        {spotlightGame.gameName}
                      </h4>
                      {spotlightGame.quote ? (
                        <p className="text-xs sm:text-sm text-amber-200 italic font-semibold truncate drop-shadow-md">
                          "{spotlightGame.quote}"
                        </p>
                      ) : (
                        <p className="text-xs text-text-muted">
                          {spotlightGame.hoursPlayed ? `${spotlightGame.hoursPlayed}h clocked` : "Personal Hall of Fame"}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Top Games Mini Shelf */}
              {topGames && topGames.length > 0 && (
                <div className="relative z-10 space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-text-muted">
                    <span className="flex items-center gap-1.5">
                      <FaFire className="text-accent" /> Most Played Titles
                    </span>
                    <span className="text-slate-400 font-semibold">Library Highlights</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {topGames.slice(0, 3).map((tg, idx) => (
                      <div 
                        key={idx} 
                        className="relative rounded-xl overflow-hidden border border-white/10 h-20 sm:h-22 flex flex-col justify-end p-2 group shadow-md"
                        style={{ backgroundColor: "#0b1219" }}
                      >
                        {tg.coverImage ? (
                          <img
                            src={inlinedImages[tg.coverImage] || tg.coverImage}
                            alt={tg.gameName}
                            crossOrigin="anonymous"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = FALLBACK_GAME_DATA_URI;
                            }}
                            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-slate-800" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent" />
                        <p className="relative z-10 text-[10px] font-bold text-white truncate leading-tight">{tg.gameName}</p>
                        <p className="relative z-10 text-[9px] text-accent font-semibold">
                          {tg.hoursPlayed ? `${tg.hoursPlayed}h` : tg.platform || ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ecosystem Distribution Bar */}
              <div className="relative z-10 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2.5">
                  <span className="shrink-0 tracking-widest text-slate-300">Platform Distribution</span>
                  <div className="flex items-center gap-3 text-[10px]">
                    <span className="flex items-center gap-1 text-slate-300 font-bold"><FaSteam size={11} /> {platformStats.steam}%</span>
                    <span className="flex items-center gap-1 text-emerald-400 font-bold"><FaXbox size={11} /> {platformStats.xbox}%</span>
                    <span className="flex items-center gap-1 text-blue-400 font-bold"><FaPlaystation size={11} /> {platformStats.psn}%</span>
                    {platformStats.epic > 0 && <span className="flex items-center gap-1 text-purple-400 font-bold"><SiEpicgames size={11} /> {platformStats.epic}%</span>}
                  </div>
                </div>

                <div className="h-2.5 w-full bg-black/70 rounded-full overflow-hidden flex border border-white/10 shadow-inner">
                  <div style={{ width: `${platformStats.steam}%` }} className="bg-slate-400 h-full transition-all" title="Steam" />
                  <div style={{ width: `${platformStats.xbox}%` }} className="bg-emerald-500 h-full transition-all" title="Xbox" />
                  <div style={{ width: `${platformStats.psn}%` }} className="bg-blue-600 h-full transition-all" title="PlayStation" />
                  <div style={{ width: `${platformStats.epic}%` }} className="bg-purple-600 h-full transition-all" title="Epic Games" />
                </div>
              </div>

              {/* Watermark Footer */}
              <div className="relative z-10 flex items-center justify-between text-[10px] text-text-muted pt-1 border-t border-white/5">
                <span>Unified Gaming Hub</span>
                <span>my-gamehub.com/profile/{publicID}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="p-4 sm:p-6 bg-midnight-950/80 border-t border-white/10 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleCopy}
            disabled={isExporting}
            className="flex-1 sm:flex-none px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            {isExporting ? <FaSpinner className="animate-spin" /> : (copied ? <FaCheck className="text-emerald-400" /> : <FaCopy />)}
            <span>{isExporting ? "Preparing..." : (copied ? "Copied Image!" : "Copy Image")}</span>
          </button>

          <button
            onClick={handleDownload}
            disabled={isExporting}
            className="flex-1 sm:flex-none px-6 py-3 rounded-2xl bg-accent hover:bg-accent-hover text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-accent/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            {isExporting ? <FaSpinner className="animate-spin" /> : <FaDownload />}
            <span>{isExporting ? "Generating..." : "Download PNG"}</span>
          </button>

          <button
            onClick={handleShare}
            disabled={isExporting}
            className="px-4 py-3 rounded-2xl bg-midnight-800 hover:bg-midnight-700 text-text-muted hover:text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            title="Share via device"
          >
            {isExporting ? <FaSpinner className="animate-spin" /> : <FaShareAlt />}
            <span className="hidden sm:inline">{isExporting ? "Preparing..." : "Share"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

GamerCardModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  profileData: PropTypes.object,
  ownedGames: PropTypes.object,
};
