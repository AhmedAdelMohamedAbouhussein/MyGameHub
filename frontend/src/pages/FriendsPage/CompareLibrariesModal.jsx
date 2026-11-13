import { useState, useMemo } from "react";
import PropTypes from "prop-types";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { 
  FaTimes, 
  FaGamepad, 
  FaClock, 
  FaTrophy, 
  FaSearch, 
  FaCheckCircle, 
  FaSteam, 
  FaXbox, 
  FaPlaystation, 
  FaUserFriends, 
  FaSpinner 
} from "react-icons/fa";
import { SiEpicgames } from "react-icons/si";
import apiClient from "../../utils/apiClient.js";

const getPlatformIcon = (platform) => {
  const p = (platform || "").toLowerCase();
  if (p.includes("steam")) return <FaSteam className="text-slate-300" />;
  if (p.includes("xbox")) return <FaXbox className="text-emerald-400" />;
  if (p.includes("playstation") || p.includes("psn")) return <FaPlaystation className="text-blue-400" />;
  if (p.includes("epic")) return <SiEpicgames className="text-slate-200" />;
  return <FaGamepad className="text-accent" />;
};

export default function CompareLibrariesModal({ isOpen, onClose, targetHandle, targetUser, currentUser }) {
  const [filterMode, setFilterMode] = useState("all"); // 'all' | 'coop'
  const [search, setSearch] = useState("");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["libraryCompare", targetHandle],
    queryFn: async () => {
      const res = await apiClient.get(`/users/profile/${encodeURIComponent(targetHandle)}/compare`);
      return res.data;
    },
    enabled: isOpen && !!targetHandle,
    staleTime: 1000 * 60 * 2 // 2 minutes
  });

  const sharedGames = data?.sharedGames || [];

  const filteredGames = useMemo(() => {
    return sharedGames.filter((game) => {
      if (filterMode === "coop" && !game.hasSharedPlatform) return false;
      if (search.trim() !== "") {
        const q = search.toLowerCase();
        return game.gameName?.toLowerCase().includes(q);
      }
      return true;
    });
  }, [sharedGames, filterMode, search]);

  const coopCount = useMemo(() => {
    return sharedGames.filter(g => g.hasSharedPlatform).length;
  }, [sharedGames]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-midnight-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="relative p-6 sm:p-8 bg-gradient-to-r from-midnight-800/90 via-midnight-850 to-midnight-800/90 border-b border-white/10 flex flex-col gap-6">
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-text-muted hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <FaTimes size={16} />
          </button>

          {/* Title & Comparison Banner */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pr-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-accent/20 border border-accent/30 flex items-center justify-center text-accent shadow-lg shadow-accent/10">
                <FaUserFriends size={26} />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Co-op Matchmaker</span>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Shared Games Finder</h2>
              </div>
            </div>

            {/* Side-by-Side User Badges */}
            <div className="flex items-center gap-3 bg-midnight-950/60 border border-white/10 rounded-2xl px-4 py-2.5">
              <div className="flex items-center gap-2">
                <img
                  src={currentUser?.profilePicture || "https://res.cloudinary.com/dvbmaonhc/image/upload/v1777487026/site_assets/no_user.png"}
                  alt={currentUser?.name || "You"}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-accent/40"
                />
                <span className="text-xs font-bold text-white max-w-[80px] truncate">{currentUser?.name || "You"}</span>
              </div>
              <span className="text-xs font-black text-accent">VS</span>
              <div className="flex items-center gap-2">
                <img
                  src={targetUser?.profilePicture || "https://res.cloudinary.com/dvbmaonhc/image/upload/v1777487026/site_assets/no_user.png"}
                  alt={targetUser?.name || "Them"}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/40"
                />
                <span className="text-xs font-bold text-white max-w-[80px] truncate">{targetUser?.name || "Them"}</span>
              </div>
            </div>
          </div>

          {/* Controls: Filter Pills & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilterMode("all")}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                  filterMode === "all"
                    ? "bg-accent text-white shadow-lg shadow-accent/20"
                    : "bg-midnight-700/60 text-text-muted hover:text-white"
                }`}
              >
                All Shared ({sharedGames.length})
              </button>
              <button
                onClick={() => setFilterMode("coop")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                  filterMode === "coop"
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                    : "bg-midnight-700/60 text-text-muted hover:text-white"
                }`}
              >
                <FaCheckCircle size={12} />
                Same Platform ({coopCount})
              </button>
            </div>

            <div className="relative flex-1 sm:max-w-xs">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted text-xs pointer-events-none" />
              <input
                type="text"
                placeholder="Search shared games..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-midnight-950/80 rounded-xl text-xs font-medium text-white placeholder:text-text-muted border border-white/10 focus:border-accent/50 outline-none transition-all"
              />
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {isLoading && (
            <div className="py-20 flex flex-col items-center justify-center gap-4 text-text-muted">
              <FaSpinner className="animate-spin text-accent" size={32} />
              <p className="text-sm font-bold">Scanning libraries and cross-referencing platforms...</p>
            </div>
          )}

          {isError && (
            <div className="py-16 text-center text-text-muted space-y-3">
              <p className="text-rose-400 font-bold">{error?.response?.data?.message || "Could not compare libraries."}</p>
              <p className="text-xs">Profiles set to private cannot be compared unless you are accepted friends.</p>
            </div>
          )}

          {!isLoading && !isError && filteredGames.length === 0 && (
            <div className="py-16 text-center text-text-muted space-y-3">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-white/5 flex items-center justify-center text-text-muted">
                <FaGamepad size={28} />
              </div>
              <p className="text-base font-bold text-white">No Shared Games Found</p>
              <p className="text-xs max-w-sm mx-auto">
                {search ? "No games matched your search query." : "You and this player don't share any games in common yet."}
              </p>
            </div>
          )}

          {!isLoading && !isError && filteredGames.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredGames.map((game, idx) => (
                <div
                  key={`${game.gameName}-${idx}`}
                  className="bg-midnight-800/50 hover:bg-midnight-800/90 border border-white/5 hover:border-accent/30 rounded-2xl p-4 flex gap-4 transition-all duration-300 group"
                >
                  {/* Game Cover */}
                  <div className="w-20 h-28 sm:w-24 sm:h-32 rounded-xl overflow-hidden bg-midnight-950 shrink-0 border border-white/10 relative">
                    <img
                      src={game.coverImage || "/placeholder-game.svg"}
                      alt={game.gameName}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/placeholder-game.svg";
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {game.hasSharedPlatform && (
                      <div className="absolute top-1.5 left-1.5 bg-emerald-500/90 text-white p-1 rounded-md shadow-md" title="Same platform owned!">
                        <FaCheckCircle size={10} />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-white text-sm sm:text-base truncate group-hover:text-accent transition-colors">
                          {game.gameName}
                        </h3>
                      </div>

                      {/* Compatibility Tag */}
                      <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                        {game.hasSharedPlatform ? (
                          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                            Direct Co-op ({game.sharedPlatforms.join(", ")})
                          </span>
                        ) : (
                          <span className="text-[10px] font-black uppercase tracking-wider text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-md">
                            Cross-Library
                          </span>
                        )}
                      </div>

                      {/* Platforms Breakdown */}
                      <div className="mt-2.5 text-[11px] space-y-1">
                        <div className="flex items-center gap-1.5 text-text-muted">
                          <span className="font-semibold text-text-secondary">You:</span>
                          <div className="flex items-center gap-1">
                            {game.myPlatforms.map((p, i) => (
                              <span key={i} className="inline-flex items-center gap-1 bg-midnight-950/80 px-1.5 py-0.5 rounded text-[10px] text-white">
                                {getPlatformIcon(p)} {p}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-text-muted">
                          <span className="font-semibold text-text-secondary">{targetUser?.name || "Them"}:</span>
                          <div className="flex items-center gap-1">
                            {game.theirPlatforms.map((p, i) => (
                              <span key={i} className="inline-flex items-center gap-1 bg-midnight-950/80 px-1.5 py-0.5 rounded text-[10px] text-white">
                                {getPlatformIcon(p)} {p}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Stats & Link */}
                    <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-[11px] text-text-muted">
                        <span className="flex items-center gap-1" title="Your Playtime vs Theirs">
                          <FaClock size={11} className="text-accent" />
                          <strong className="text-white">{game.myHours}h</strong> / {game.theirHours}h
                        </span>
                        <span className="flex items-center gap-1" title="Your Progress vs Theirs">
                          <FaTrophy size={11} className="text-amber-400" />
                          <strong className="text-white">{game.myProgress}%</strong> / {game.theirProgress}%
                        </span>
                      </div>

                      {game.myGameId && (
                        <Link
                          to={`/ownedgamedetails?platform=${encodeURIComponent(game.myPlatform)}&id=${encodeURIComponent(game.myGameId)}`}
                          className="text-[10px] font-black uppercase tracking-wider text-accent hover:underline flex items-center gap-1"
                          onClick={onClose}
                        >
                          View Details →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

CompareLibrariesModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  targetHandle: PropTypes.string,
  targetUser: PropTypes.object,
  currentUser: PropTypes.object,
};

