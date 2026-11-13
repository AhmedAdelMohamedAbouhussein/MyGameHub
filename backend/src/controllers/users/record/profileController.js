import userModel from "../../../models/User.js";
import UserGame from "../../../models/UserGame.js";
import Friendship from "../../../models/Friendship.js";

/**
 * @desc    Get a user's public profile and stats
 * @route   GET /api/users/profile/:handle
 * @access  Public (Partial data if private)
 */
export const getPublicProfile = async (req, res, next) => {
    try {
        // Accept profileHandle (preferred) OR legacy publicID
        const param = decodeURIComponent(req.params.handle).trim();
        let currentUserPublicID = null;

        if (req.session?.userId) {
            const currentUser = await userModel.findById(req.session.userId);
            currentUserPublicID = currentUser?.publicID;
        }

        const safeParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        // Try profileHandle first (case-insensitive), then fall back to publicID (case-insensitive)
        let targetUser = await userModel.findOne({ 
            profileHandle: { $regex: new RegExp(`^${safeParam}$`, 'i') } 
        });
        if (!targetUser) {
            targetUser = await userModel.findOne({ 
                publicID: { $regex: new RegExp(`^${safeParam}$`, 'i') } 
            });
        }

        if (!targetUser || targetUser.isDeleted) {
            return res.status(404).json({ message: "User not found" });
        }

        // Basic Profile Info
        const profile = {
            name: targetUser.name,
            publicID: targetUser.publicID,
            bio: targetUser.bio,
            profilePicture: targetUser.profilePicture,
            profileVisibility: targetUser.profileVisibility,
            allowPublicFriendRequests: targetUser.allowPublicFriendRequests !== false, // default true
            profileBackground: targetUser.profileBackground || null,
            themeSongId: (targetUser.themeSongId && targetUser.themeSongId !== "null" && targetUser.themeSongId !== "undefined" && targetUser.themeSongId.trim() !== "") ? targetUser.themeSongId.trim() : null,
            masterpieceGame: targetUser.masterpieceGame || null,
            signupDate: targetUser.signupDate,
            isLiked: targetUser.likes?.includes(currentUserPublicID),
            likesCount: targetUser.likes?.length || 0,
            friendsCount: 0,
            totalGames: 0,
            totalHours: 0,
            topGames: [],
            favoriteGames: [],
            friendshipStatus: "none" // none, pending, accepted, requested_by_target
        };

        // Calculate Friend Count (Normalized)
        profile.friendsCount = await Friendship.countDocuments({ 
            userId: targetUser._id, 
            status: "accepted" 
        });

        // Check Relationship Status with viewer
        if (currentUserPublicID) {
            const relationship = await Friendship.findOne({
                userId: targetUser._id,
                source: "User",
                friendUserPublicID: currentUserPublicID
            });
            if (relationship) {
                if (relationship.status === "accepted") {
                    profile.friendshipStatus = "accepted";
                } else if (relationship.status === "pending") {
                    profile.friendshipStatus = relationship.requestedByMe ? "requested_by_target" : "pending";
                }
            }
        }

        // Privacy Check: Only show stats if public or if they are friends
        const isSelf = currentUserPublicID === targetUser.publicID;
        const isFriend = profile.friendshipStatus === "accepted";
        const canSeeStats = targetUser.profileVisibility === "public" || isFriend || isSelf;

        if (canSeeStats) {
            const unifiedGames = new Map();
            const ownedGames = await UserGame.find({ userId: targetUser._id });

            for (const game of ownedGames) {
                const gameName = game.gameName || "Unknown Game";
                const key = gameName.toLowerCase().trim();

                // Parse hours from "Xh Ym Zs"
                let hoursNum = 0;
                if (game.totalHours) {
                    const match = game.totalHours.match(/(\d+)h/);
                    if (match) hoursNum = parseInt(match[1]);
                }

                if (unifiedGames.has(key)) {
                    const existing = unifiedGames.get(key);
                    existing.hoursPlayed += hoursNum;
                    existing.progress = Math.max(existing.progress, game.maxProgress || 0);
                } else {
                    unifiedGames.set(key, {
                        gameName: gameName,
                        coverImage: game.coverImage,
                        platform: game.platform,
                        hoursPlayed: hoursNum,
                        progress: game.maxProgress || 0
                    });
                }
            }

            const allGames = Array.from(unifiedGames.values());
            profile.totalGames = allGames.length;
            profile.totalHours = allGames.reduce((acc, g) => acc + g.hoursPlayed, 0);

            // Most played games: sort by hours first, fall back to progress if hours are tied (e.g. all 0)
            profile.mostPlayedGames = [...allGames]
                .sort((a, b) => b.hoursPlayed - a.hoursPlayed || b.progress - a.progress)
                .slice(0, 6);

            // 100% completed games — return ALL of them
            const completedGames = allGames.filter(g => g.progress >= 100);
            profile.completedGames = completedGames
                .sort((a, b) => b.hoursPlayed - a.hoursPlayed);
            profile.completedGamesCount = completedGames.length;

            // Completion rate
            profile.completionRate = allGames.length > 0
                ? Math.round((completedGames.length / allGames.length) * 100)
                : 0;

            // Keep topGames for backwards compat
            profile.topGames = profile.mostPlayedGames;

            // Populate favoriteGames
            if (targetUser.favoriteGames && targetUser.favoriteGames.length > 0) {
                profile.favoriteGames = targetUser.favoriteGames;
            }
        }

        // Security: strip publicID from the response if the user has disabled friend requests
        // and the viewer is neither a friend nor the profile owner.
        // Use profile.allowPublicFriendRequests (normalized via !== false on line 42) NOT the raw
        // targetUser field, which can be `undefined` on older accounts — !undefined === true
        // would incorrectly strip publicID from users who never explicitly disabled friend requests.
        if (!profile.allowPublicFriendRequests && !isFriend && !isSelf) {
            delete profile.publicID;
        }

        res.status(200).json({ profile });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Toggle like on a profile
 * @route   POST /api/users/profile/:publicID/like
 * @access  Private
 */
export const toggleLike = async (req, res, next) => {
    try {
        const param = decodeURIComponent(req.params.publicID).trim();

        let currentUserPublicID = null;
        if (req.session?.userId) {
            const currentUser = await userModel.findById(req.session.userId);
            currentUserPublicID = currentUser?.publicID;
        }

        if (!currentUserPublicID) {
            return res.status(401).json({ message: "Unable to identify user session." });
        }

        // Accept profileHandle OR legacy publicID
        let targetUser = await userModel.findOne({ profileHandle: param });
        if (!targetUser) {
            targetUser = await userModel.findOne({ publicID: param });
        }
        if (param === currentUserPublicID) {
            return res.status(400).json({ message: "You cannot like your own profile" });
        }

        if (!targetUser) {
            return res.status(404).json({ message: "User not found" });
        }

        const likeIndex = targetUser.likes.indexOf(currentUserPublicID);
        let message = "";

        if (likeIndex === -1) {
            targetUser.likes.push(currentUserPublicID);
            message = "Profile liked!";
        } else {
            targetUser.likes.splice(likeIndex, 1);
            message = "Profile unliked!";
        }

        await targetUser.save();
        res.status(200).json({ message, likesCount: targetUser.likes.length });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get global community users (top accounts)
 * @route   GET /api/users/community/all
 * @access  Public
 */
export const getCommunityUsers = async (req, res, next) => {
    try {
        const { search } = req.query;
        let query = { profileVisibility: "public", isDeleted: false };

        if (search) {
            if (typeof search !== 'string') {
                return res.status(400).json({ message: "Search parameter must be a string" });
            }
            const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { name: { $regex: safe, $options: "i" } },
                { publicID: { $regex: safe, $options: "i" } }
            ];
        }

        // Fetch top users sorted by likes (descending), then total games (descending)
        const users = await userModel.aggregate([
            { $match: query },
            {
                $lookup: {
                    from: "usergames",
                    let: { uId: "$_id" },
                    pipeline: [
                        { $match: { $expr: { $eq: ["$userId", "$$uId"] } } },
                        { $count: "count" }
                    ],
                    as: "gameCount"
                }
            },
            {
                $addFields: {
                    likesCount: { $size: { $ifNull: ["$likes", []] } },
                    totalGames: {
                        $ifNull: [
                            { $arrayElemAt: ["$gameCount.count", 0] },
                            0
                        ]
                    }
                }
            },
            {
                $sort: {
                    likesCount: -1,
                    totalGames: -1,
                    _id: 1
                }
            },
            { $limit: 50 },
            {
                $project: {
                    profileHandle: 1,
                    name: 1,
                    publicID: 1,
                    profilePicture: 1,
                    bio: 1,
                    allowPublicFriendRequests: 1,
                    likesCount: 1,
                    totalGames: 1
                }
            }
        ]);

        const formatted = users.map(u => {
            const entry = {
                profileHandle: u.profileHandle,
                name: u.name,
                profilePicture: u.profilePicture,
                likesCount: u.likesCount || 0,
                bio: u.bio,
                totalGames: u.totalGames || 0,
                allowPublicFriendRequests: u.allowPublicFriendRequests !== false
            };

            // Only expose publicID when the user allows public friend requests
            if (u.allowPublicFriendRequests !== false) {
                entry.publicID = u.publicID;
            }

            return entry;
        });

        res.status(200).json({ users: formatted });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Compare library with another user to find shared / co-op games
 * @route   GET /api/users/profile/:handle/compare
 * @access  Private (User must be logged in)
 */
export const compareLibraries = async (req, res, next) => {
    try {
        const currentUserId = req.session?.userId;
        if (!currentUserId) {
            return res.status(401).json({ message: "Authentication required." });
        }

        const param = decodeURIComponent(req.params.handle).trim();
        const safeParam = param.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        // Resolve target user
        let targetUser = await userModel.findOne({ 
            profileHandle: { $regex: new RegExp(`^${safeParam}$`, 'i') } 
        });
        if (!targetUser) {
            targetUser = await userModel.findOne({ 
                publicID: { $regex: new RegExp(`^${safeParam}$`, 'i') } 
            });
        }

        if (!targetUser || targetUser.isDeleted) {
            return res.status(404).json({ message: "User not found" });
        }

        const currentUser = await userModel.findById(currentUserId);
        if (!currentUser) {
            return res.status(401).json({ message: "Current user not found." });
        }

        const isSelf = targetUser._id.toString() === currentUserId.toString();

        // Privacy Check
        let isFriend = false;
        if (!isSelf) {
            const relationship = await Friendship.findOne({
                userId: targetUser._id,
                source: "User",
                friendUserPublicID: currentUser.publicID,
                status: "accepted"
            });
            if (relationship) isFriend = true;
        }

        const canSeeStats = targetUser.profileVisibility === "public" || isFriend || isSelf;
        if (!canSeeStats) {
            return res.status(403).json({ message: "This user's profile is private." });
        }

        // Fetch games for both users excluding heavy achievements array
        const [myGames, theirGames] = await Promise.all([
            UserGame.find({ userId: currentUserId }, { 'owners.achievements': 0 }).lean(),
            UserGame.find({ userId: targetUser._id }, { 'owners.achievements': 0 }).lean()
        ]);

        const buildGameMap = (games) => {
            const map = new Map();
            for (const g of games) {
                const rawName = g.gameName || 'Unknown Game';
                const key = rawName.toLowerCase().replace(/[^a-z0-9]/g, '');
                if (!key) continue;

                let hoursNum = 0;
                if (g.totalHours) {
                    const match = g.totalHours.match(/(\d+)h/);
                    if (match) hoursNum = parseInt(match[1], 10);
                }

                if (!map.has(key)) {
                    map.set(key, {
                        gameName: rawName,
                        coverImage: g.coverImage || null,
                        platforms: [g.platform],
                        hours: hoursNum,
                        progress: g.maxProgress || 0,
                        gameId: g.gameId
                    });
                } else {
                    const existing = map.get(key);
                    if (g.platform && !existing.platforms.some(p => p.toLowerCase() === g.platform.toLowerCase())) {
                        existing.platforms.push(g.platform);
                    }
                    if (!existing.coverImage && g.coverImage) {
                        existing.coverImage = g.coverImage;
                    }
                    existing.hours += hoursNum;
                    existing.progress = Math.max(existing.progress, g.maxProgress || 0);
                }
            }
            return map;
        };

        const myMap = buildGameMap(myGames);
        const theirMap = buildGameMap(theirGames);

        const sharedGames = [];
        for (const [key, myGame] of myMap.entries()) {
            if (theirMap.has(key)) {
                const theirGame = theirMap.get(key);
                const theirPlatformsLower = theirGame.platforms.map(p => p.toLowerCase());
                const sharedPlatforms = myGame.platforms.filter(p => theirPlatformsLower.includes(p.toLowerCase()));

                sharedGames.push({
                    gameName: myGame.gameName || theirGame.gameName,
                    coverImage: myGame.coverImage || theirGame.coverImage || null,
                    myPlatforms: myGame.platforms,
                    theirPlatforms: theirGame.platforms,
                    sharedPlatforms,
                    hasSharedPlatform: sharedPlatforms.length > 0,
                    myHours: myGame.hours,
                    theirHours: theirGame.hours,
                    myProgress: myGame.progress,
                    theirProgress: theirGame.progress,
                    myGameId: myGame.gameId,
                    myPlatform: myGame.platforms[0] || 'Steam'
                });
            }
        }

        // Sort: shared platforms first (ready for direct co-op), then by combined playtime descending
        sharedGames.sort((a, b) => {
            if (b.hasSharedPlatform !== a.hasSharedPlatform) {
                return b.hasSharedPlatform ? 1 : -1;
            }
            return (b.myHours + b.theirHours) - (a.myHours + a.theirHours);
        });

        res.status(200).json({
            targetUser: {
                name: targetUser.name,
                publicID: targetUser.publicID,
                profileHandle: targetUser.profileHandle,
                profilePicture: targetUser.profilePicture
            },
            isSelf,
            myTotalGames: myMap.size,
            theirTotalGames: theirMap.size,
            totalShared: sharedGames.length,
            sharedGames
        });
    } catch (error) {
        next(error);
    }
};
