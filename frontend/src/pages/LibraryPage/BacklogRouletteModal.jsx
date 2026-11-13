import { useState, useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { 
  FaTimes, 
  FaDice, 
  FaPlay, 
  FaRedoAlt, 
  FaClock, 
  FaTrophy, 
  FaGamepad, 
  FaSteam, 
  FaXbox, 
  FaPlaystation
} from "react-icons/fa";
import { SiEpicgames } from "react-icons/si";

const getPlatformIcon = (platform) => {
  const p = (platform || "").toLowerCase();
  if (p.includes("steam")) return <FaSteam className="text-slate-300" />;
  if (p.includes("xbox")) return <FaXbox className="text-emerald-400" />;
  if (p.includes("playstation") || p.includes("psn")) return <FaPlaystation className="text-blue-400" />;
  if (p.includes("epic")) return <SiEpicgames className="text-slate-200" />;
  return <FaGamepad className="text-accent" />;
};

export default function BacklogRouletteModal({ isOpen, onClose, games = [] }) {
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'unplayed' | 'inprogress'
  const [platformFilter, setPlatformFilter] = useState("all");
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedGame, setSelectedGame] = useState(null);
  const [displayGame, setDisplayGame] = useState(null);
  const spinTimerRef = useRef(null);

  // Eligible pool of games based on roulette filters
  const eligiblePool = useMemo(() => {
    return games.filter((g) => {
      // Platform filter
      if (platformFilter !== "all") {
        const platforms = g.allPlatforms || [g.platform];
        if (!platforms.some(p => p?.toLowerCase() === platformFilter.toLowerCase())) {
          return false;
        }
      }

      // Status filter
      const hours = g.totalHoursNum || 0;
      const progress = g.maxProgress || 0;
      const gamerscore = g.currentGamerscore || 0;
      const achievements = g.achievements || [];
      const hasUnlockedAchievements = achievements.some(a => a.unlocked);

      // Game is considered to have activity if it has playtime hours, progress %, gamerscore, or unlocked achievements
      const hasActivity = hours > 0 || progress > 0 || gamerscore > 0 || hasUnlockedAchievements;

      if (statusFilter === "unplayed") {
        return !hasActivity;
      }
      if (statusFilter === "inprogress") {
        // Has activity but is not 100% completed
        return hasActivity && progress < 100;
      }

      return true;
    });
  }, [games, statusFilter, platformFilter]);

  // Start spinning slot machine
  const spinRoulette = () => {
    if (eligiblePool.length === 0 || isSpinning) return;

    setIsSpinning(true);
    setSelectedGame(null);

    const totalSteps = 24;
    let currentStep = 0;
    let delay = 50;

    const tick = () => {
      currentStep++;
      const randomIdx = Math.floor(Math.random() * eligiblePool.length);
      setDisplayGame(eligiblePool[randomIdx]);

      if (currentStep >= totalSteps) {
        // Final pick
        const winner = eligiblePool[randomIdx];
        setSelectedGame(winner);
        setIsSpinning(false);
      } else {
        // Dynamic easing: slow down in the final steps
        if (currentStep > totalSteps - 8) {
          delay += 35;
        } else if (currentStep > totalSteps - 14) {
          delay += 15;
        }
        spinTimerRef.current = setTimeout(tick, delay);
      }
    };

    tick();
  };

  // Auto spin on modal open if no selection yet
  useEffect(() => {
    if (isOpen && eligiblePool.length > 0 && !selectedGame && !isSpinning) {
      spinRoulette();
    }
    return () => {
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const activeGame = selectedGame || displayGame;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-midnight-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow accent in top corner */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-accent/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        {/* Header */}
        <div className="relative p-6 sm:p-8 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-accent to-purple-600 text-white shadow-lg shadow-accent/20 animate-pulse">
              <FaDice size={24} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Decision Maker</span>
              <h2 className="text-2xl font-black text-white tracking-tight">Backlog Roulette</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-text-muted hover:text-white transition-colors"
            aria-label="Close"
          >
            <FaTimes size={16} />
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="p-4 sm:px-8 bg-midnight-950/60 border-b border-white/5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-text-muted font-bold text-[11px] uppercase tracking-wider">Status:</span>
              <button
                onClick={() => setStatusFilter("all")}
                disabled={isSpinning}
                className={`px-3 py-1.5 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all ${
                  statusFilter === "all"
                    ? "bg-accent text-white shadow-md shadow-accent/20"
                    : "bg-midnight-800 text-text-muted hover:text-white"
                }`}
              >
                All Games
              </button>
              <button
                onClick={() => setStatusFilter("unplayed")}
                disabled={isSpinning}
                className={`px-3 py-1.5 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all ${
                  statusFilter === "unplayed"
                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                    : "bg-midnight-800 text-text-muted hover:text-white"
                }`}
              >
                Unplayed
              </button>
              <button
                onClick={() => setStatusFilter("inprogress")}
                disabled={isSpinning}
                className={`px-3 py-1.5 rounded-xl font-black text-[11px] uppercase tracking-wider transition-all ${
                  statusFilter === "inprogress"
                    ? "bg-purple-500 text-white shadow-md shadow-purple-500/20"
                    : "bg-midnight-800 text-text-muted hover:text-white"
                }`}
              >
                In Progress
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-text-muted font-bold text-[11px] uppercase tracking-wider">Platform:</span>
              <select
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                disabled={isSpinning}
                className="bg-midnight-800 border border-white/10 text-white text-[11px] font-bold uppercase tracking-wider rounded-xl px-3 py-1.5 outline-none cursor-pointer"
              >
                <option value="all">All</option>
                <option value="steam">Steam</option>
                <option value="xbox">Xbox</option>
                <option value="psn">PlayStation</option>
                <option value="epic">Epic</option>
              </select>
            </div>
          </div>
          <div className="text-[11px] text-text-muted flex items-center justify-between">
            <span>Pool size: <strong className="text-white">{eligiblePool.length}</strong> games match</span>
          </div>
        </div>

        {/* Central Roulette Display Area */}
        <div className="p-6 sm:p-8 flex flex-col items-center justify-center min-h-[320px]">
          {eligiblePool.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-midnight-800 flex items-center justify-center text-text-muted mx-auto">
                <FaGamepad size={28} />
              </div>
              <h3 className="text-lg font-bold text-white">No Games Match Filters</h3>
              <p className="text-xs text-text-muted max-w-xs">
                Try switching to "All Games" or choosing a different platform.
              </p>
            </div>
          ) : activeGame ? (
            <div className="w-full max-w-lg flex flex-col items-center text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
              {/* Landscape Game Cover Art with Slot Spin effect */}
              <div className={`relative w-full aspect-video rounded-2xl overflow-hidden bg-midnight-950 border-2 shadow-2xl transition-all duration-300 ${
                isSpinning 
                  ? "border-accent animate-pulse scale-[0.98] opacity-80" 
                  : "border-accent/80 shadow-accent/20 scale-100 ring-4 ring-accent/20"
              }`}>
                <img
                  src={activeGame.coverImage || "/placeholder-game.svg"}
                  alt={activeGame.gameName}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/placeholder-game.svg";
                  }}
                  className="w-full h-full object-cover transition-transform duration-700"
                />

                {/* Landscape Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-midnight-950/80 via-transparent to-black/20 pointer-events-none" />

                {/* Platform Badges Overlay */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                  {(activeGame.allPlatforms || [activeGame.platform]).map((p, i) => (
                    <div key={i} className="p-2 rounded-xl bg-midnight-900/80 backdrop-blur-md shadow-md border border-white/10" title={p}>
                      {getPlatformIcon(p)}
                    </div>
                  ))}
                </div>

                {isSpinning && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent/25 to-transparent animate-pulse pointer-events-none" />
                )}
              </div>

              {/* Game Info */}
              <div className="space-y-2 w-full">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">
                  {isSpinning ? "Selecting next adventure..." : "Your Next Quest:"}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug truncate px-2">
                  {activeGame.gameName}
                </h3>

                {/* Progress / Playtime / Achievements Pills - NEVER show 0% completed */}
                {!isSpinning && (
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-xs">
                    {/* Playtime pill */}
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/5 border border-white/5 text-text-muted">
                      <FaClock className="text-accent" />
                      <strong className="text-white">
                        {activeGame.totalHours || (activeGame.totalHoursNum > 0 ? `${Math.floor(activeGame.totalHoursNum / 3600)}h` : "0h")}
                      </strong> played
                    </span>

                    {/* Progress / Gamerscore / Achievements */}
                    {activeGame.maxProgress > 0 ? (
                      <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-400/20 text-text-muted">
                        <FaTrophy className="text-amber-400" />
                        <strong className="text-white">{activeGame.maxProgress}%</strong> completed
                      </span>
                    ) : activeGame.currentGamerscore > 0 ? (
                      <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-400/20 text-text-muted">
                        <FaTrophy className="text-emerald-400" />
                        <strong className="text-white">{activeGame.currentGamerscore}{activeGame.maxGamerscore ? ` / ${activeGame.maxGamerscore}` : ''}G</strong> Gamerscore
                      </span>
                    ) : (activeGame.achievements && activeGame.achievements.length > 0) ? (
                      <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-400/20 text-text-muted">
                        <FaTrophy className="text-amber-400" />
                        <strong className="text-white">
                          {activeGame.achievements.filter(a => a.unlocked).length} / {activeGame.achievements.length}
                        </strong> Achievements
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/5 border border-white/5 text-text-muted">
                        <span className="w-2 h-2 rounded-full bg-accent animate-pulse inline-block"></span>
                        <span className="text-white font-medium">Ready to Play</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-midnight-950/80 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={spinRoulette}
            disabled={isSpinning || eligiblePool.length === 0}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-accent to-accent-glow hover:opacity-90 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-accent/20 flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
          >
            <FaRedoAlt className={isSpinning ? "animate-spin" : ""} size={13} />
            <span>{isSpinning ? "Rolling..." : selectedGame ? "Spin Again" : "Spin Wheel"}</span>
          </button>

          {selectedGame && !isSpinning && (
            <Link
              to={`/ownedgamedetails?platform=${encodeURIComponent(selectedGame.platform || selectedGame.allPlatforms?.[0] || 'Steam')}&id=${encodeURIComponent(selectedGame.gameId || '')}`}
              onClick={onClose}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-midnight-800 hover:bg-midnight-700 text-white font-black text-xs uppercase tracking-widest border border-white/10 flex items-center justify-center gap-2 transition-all"
            >
              <FaPlay size={11} className="text-accent" />
              <span>View Game Details</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

BacklogRouletteModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  games: PropTypes.array,
};
