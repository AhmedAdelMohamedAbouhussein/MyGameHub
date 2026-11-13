import userModel from "../../models/User.js";
import UserGame from "../../models/UserGame.js";
import Friendship from "../../models/Friendship.js";
import logger from "../../utils/logger.js";
import { hashId } from "../../utils/logSanitize.js";

/**
 * @desc    Disconnect a specific platform account
 * @route   DELETE /api/sync/:platform/:accountId
 * @access  Private
 */
export const disconnectAccount = async (req, res, next) => {
    try {
        const { platform, accountId } = req.params;
        const userId = req.session.userId;

        if (!userId) return res.status(401).json({ message: "Not authenticated" });

        const user = await userModel.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        // 1. Remove from Linked Accounts
        if (user.linkedAccounts && user.linkedAccounts.has(platform)) {
            let accounts = user.linkedAccounts.get(platform);
            accounts = accounts.filter(acc => acc.accountId !== accountId);

            if (accounts.length === 0) {
                user.linkedAccounts.delete(platform);
            } else {
                user.linkedAccounts.set(platform, accounts);
            }
        }

        // 2. Remove from Owned Games (Normalized Collection via bulkWrite)
        const gamesOnPlatform = await UserGame.find({ userId, platform });
        const gameBulkOps = [];

        for (const game of gamesOnPlatform) {
            const updatedOwners = game.owners.filter(o => o.accountId !== accountId);

            if (updatedOwners.length === 0) {
                gameBulkOps.push({
                    deleteOne: { filter: { _id: game._id } }
                });
            } else {
                const maxProgress = Math.max(...updatedOwners.map(o => o.progress || 0));
                gameBulkOps.push({
                    updateOne: {
                        filter: { _id: game._id },
                        update: {
                            $set: {
                                owners: updatedOwners,
                                maxProgress: maxProgress
                            }
                        }
                    }
                });
            }
        }

        if (gameBulkOps.length > 0) {
            await UserGame.bulkWrite(gameBulkOps, { ordered: false });
        }

        // 3. Remove Friends (Normalized Collection)
        await Friendship.deleteMany({ userId, source: platform, linkedAccountId: accountId });

        await userModel.findByIdAndUpdate(userId, {
            $set: { linkedAccounts: user.linkedAccounts }
        }, { runValidators: false });

        res.status(200).json({ message: `Disconnected ${platform} account ${accountId} successfully.` });
    } catch (error) {
        error.logContext = { platform, accountId: hashId(accountId) };
        next(error);
    }
};
