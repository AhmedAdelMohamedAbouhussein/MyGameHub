import cron from 'node-cron';
import User from '../models/User.js';
import WishlistItem from '../models/WishlistItem.js';
import axios from 'axios';
import config from '../config/env.js';
import Notification from '../models/Notification.js';
import logger from './logger.js';
import { maskEmail, hashId } from './logSanitize.js';
import { generatePriceDropEmail, generateConsolidatedPriceDropEmail, generateAccountPurgedEmail, generateAdminReportEmail, generateTokenExpiredEmail } from './emailTemplates.js';
import { sendEmail } from './emailSender.js';
import { exchangeRefreshTokenForAuthTokens } from 'psn-api';
import { isOAuthAuthFailure, needsRotationEveryDays, refreshPsnAuthWithRetry } from './oauthHelpers.js';

const ITAD_API_KEY = config.iTAD.apiKey;

/**
 * Runs every day at 08:00 AM
 * Generates an admin report with platform metrics and emails it to the admin.
 */
export const startAdminReportCron = () => {
    // 0 8 * * * = 8:00 AM every day
    cron.schedule('0 8 * * *', async () => {
        logger.info({ cron: 'adminReport' }, '[Cron] Starting Daily Admin Report generation...');
        try {
            const totalUsers = await User.countDocuments();
            const activeUsers = await User.countDocuments({ isDeleted: false });
            const deletedUsers = await User.countDocuments({ isDeleted: true });
            const verifiedUsers = await User.countDocuments({ isVerified: true });

            // linkedAccounts is a Mongoose Map — keys are the platform names (Steam, PSN, Xbox, Epic)
            const steamUsers = await User.countDocuments({ 'linkedAccounts.Steam': { $exists: true, $not: { $size: 0 } } });
            const epicUsers  = await User.countDocuments({ 'linkedAccounts.Epic':  { $exists: true, $not: { $size: 0 } } });
            const psnUsers   = await User.countDocuments({ 'linkedAccounts.PSN':   { $exists: true, $not: { $size: 0 } } });
            const xboxUsers  = await User.countDocuments({ 'linkedAccounts.Xbox':  { $exists: true, $not: { $size: 0 } } });

            const metrics = {
                totalUsers,
                activeUsers,
                deletedUsers,
                verifiedUsers,
                steamUsers,
                epicUsers,
                psnUsers,
                xboxUsers
            };

            const targetEmail = config.personalEmail;

            await sendEmail({
                from: '"GameHub Admin" <noreply@my-gamehub.com>',
                to: targetEmail,
                subject: "📊 Daily System Report - GameHub",
                html: generateAdminReportEmail(metrics)
            });

            logger.info({ email: maskEmail(targetEmail) }, '[Cron] Admin Report sent successfully.');
        } catch (error) {
            logger.error({ message: error.message }, '[Cron] Admin Report cron error');
        }
    });
};

/**
 * Runs every day at midnight (00:00)
 * Checks all user wishlists for price drops, creates in-app notifications, and sends email alerts.
 */
export const startWishlistCron = () => {
    // 0 0 * * * = Midnight every day
    cron.schedule('0 0 * * *', async () => {
        logger.info({ cron: 'wishlist' }, '[Cron] Starting daily wishlist price check...');

        if (!ITAD_API_KEY) {
            logger.warn({ cron: 'wishlist' }, '[Cron] ITAD API Key missing, skipping price check.');
            return;
        }

        try {
            // 1. Get all unique ITAD IDs from all wishlist items
            const allWishlistItems = await WishlistItem.find({});
            const allItadIds = new Set();
            allWishlistItems.forEach(item => {
                if (item.itadId) allItadIds.add(item.itadId);
            });

            const itadIdArray = Array.from(allItadIds);
            const priceMap = {};

            // 2. Batch fetch prices in chunks of 50
            const chunkSize = 50;
            for (let i = 0; i < itadIdArray.length; i += chunkSize) {
                const chunk = itadIdArray.slice(i, i + chunkSize);
                try {
                    const res = await axios.post("https://api.isthereanydeal.com/games/prices/v3", chunk, {
                        params: { key: ITAD_API_KEY, country: "US" }
                    });
                    res.data.forEach(gamePrice => {
                        priceMap[gamePrice.id] = {
                            deals: gamePrice.deals || [],
                            historyLow: gamePrice.historyLow || null
                        };
                    });
                } catch (err) {
                    logger.error({ 
                        message: err.message, 
                        status: err.response?.status, 
                        chunkIndex: i 
                    }, '[Cron] Batch price fetch failed');
                }
            }

            // 3. Process items by user to send notifications
            const userItemMap = {};
            for (const item of allWishlistItems) {
                const uId = item.userId.toString();
                if (!userItemMap[uId]) userItemMap[uId] = [];
                userItemMap[uId].push(item);
            }

            // Batch-fetch all users in one query instead of one-by-one inside the loop
            const userIds = Object.keys(userItemMap);
            const users = await User.find({ _id: { $in: userIds }, isDeleted: false });
            const usersById = new Map(users.map(u => [u._id.toString(), u]));

            for (const [userId, items] of Object.entries(userItemMap)) {
                const user = usersById.get(userId);
                if (!user) continue;

                const userPriceDrops = [];

                for (const item of items) {
                    if (!item.itadId || !priceMap[item.itadId]) continue;

                    const liveData = priceMap[item.itadId];
                    const currentDeals = liveData.deals || [];
                    const historyLow = liveData.historyLow;
                    const storePriceDrops = [];
                    let itemUpdated = false;

                    if (!Array.isArray(item.storePrices)) {
                        item.storePrices = [];
                    }

                    // Process deals for tracked stores (or all available stores if targetStores is empty)
                    for (const deal of currentDeals) {
                        const storeName = deal.shop?.name;
                        if (!storeName) continue;
                        if (item.targetStores?.length > 0 && !item.targetStores.includes(storeName)) continue;

                        let storeTracking = item.storePrices.find(s => s.storeName === storeName);
                        const currentPrice = deal.price?.amount;
                        const regularPrice = deal.regular?.amount || currentPrice;

                        if (!storeTracking) {
                            storeTracking = {
                                storeName,
                                initialPrice: regularPrice,
                                lastNotifiedPrice: regularPrice
                            };
                            item.storePrices.push(storeTracking);
                            itemUpdated = true;
                        }

                        const baseline = storeTracking.lastNotifiedPrice ?? storeTracking.initialPrice ?? regularPrice;
                        const isHistoryLow = Boolean(historyLow && currentPrice && currentPrice <= (historyLow.price?.amount || 0));

                        // Trigger alert if price dropped below baseline OR if it hit an all-time low (and is below regular price)
                        if (currentPrice && baseline && (currentPrice < baseline || (isHistoryLow && currentPrice < regularPrice))) {
                            storePriceDrops.push({
                                storeName,
                                oldPrice: baseline,
                                newPrice: currentPrice,
                                isHistoryLow
                            });
                            storeTracking.lastNotifiedPrice = currentPrice;
                            itemUpdated = true;
                        }
                    }

                    if (itemUpdated) {
                        await item.save();
                    }

                    // If any stores dropped in price — accumulate for summary
                    if (storePriceDrops.length > 0) {
                        userPriceDrops.push({
                            gameName: item.gameName,
                            gameId: item.gameId,
                            drops: storePriceDrops
                        });
                    }
                }

                // If user has ANY price drops — send ONE notification and ONE email
                if (userPriceDrops.length > 0) {
                    const totalGames = userPriceDrops.length;
                    const hasHistoryLow = userPriceDrops.some(g => g.drops.some(d => d.isHistoryLow));

                    // 1. Consolidated In-app notification
                    let message;
                    if (totalGames === 1) {
                        const drop = userPriceDrops[0];
                        const bestStoreDrop = drop.drops[0];
                        message = drop.drops.some(d => d.isHistoryLow)
                            ? `🔥 All-Time Low: ${drop.gameName} hit its lowest price ever ($${bestStoreDrop.newPrice}) on ${bestStoreDrop.storeName}!`
                            : `💸 Price Drop: ${drop.gameName} dropped to $${bestStoreDrop.newPrice} on ${bestStoreDrop.storeName}!`;
                    } else {
                        message = hasHistoryLow
                            ? `🔥 Historic Deals! ${totalGames} games on your wishlist hit new low prices.`
                            : `Good news! ${totalGames} games on your wishlist dropped in price.`;
                    }

                    await Notification.create({
                        recipient: user._id,
                        sender: 'system',
                        message,
                        link: totalGames === 1 ? `/games/${userPriceDrops[0].gameId}` : '/library/wishlist',
                        type: 'deal_alert'
                    });

                    // 2. Consolidated Email notification
                    try {
                        const emailSubject = totalGames === 1
                            ? (userPriceDrops[0].drops.some(d => d.isHistoryLow)
                                ? `🔥 Historical Low: ${userPriceDrops[0].gameName} is at its best price ever!`
                                : `💸 Price Drop: ${userPriceDrops[0].gameName} is cheaper now!`)
                            : (hasHistoryLow
                                ? `🔥 Historic Deals: ${totalGames} games on your wishlist hit all-time lows!`
                                : `🔥 Deal Alert: ${totalGames} games on your wishlist are on sale!`);

                        await sendEmail({
                            from: '"GameHub Deals" <noreply@my-gamehub.com>',
                            to: user.email,
                            subject: emailSubject,
                            html: generateConsolidatedPriceDropEmail(user.name, userPriceDrops)
                        });
                        logger.debug({ email: maskEmail(user.email), count: totalGames }, '[Cron] Consolidated price drop email sent');
                    } catch (mailErr) {
                        logger.error({ message: mailErr.message, email: maskEmail(user.email) }, '[Cron] Failed to send consolidated price-drop email');
                    }
                }
            }
            logger.info({ cron: 'wishlist' }, '[Cron] Daily wishlist price check completed.');
        } catch (error) {
            logger.error({ message: error.message }, '[Cron] Wishlist cron error');
        }
    });
};

/**
 * Runs every day at 01:00
 * Permanently deletes accounts that have been soft-deleted for more than 30 days and emails the user.
 */
export const startPurgeCron = () => {
    // 0 1 * * * = 1:00 AM every day
    cron.schedule('0 1 * * *', async () => {
        logger.info({ cron: 'purge' }, '[Cron] Starting 30-day soft-delete purge check...');
        try {
            const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

            const staleUsers = await User.find({
                isDeleted: true,
                deletedAt: { $lte: cutoff }
            });

            logger.info({ count: staleUsers.length }, '[Cron] Accounts queued for permanent purge');

            for (const user of staleUsers) {
                // Send farewell email BEFORE deleting (so we still have email/name)
                try {
                    await sendEmail({
                        from: '"GameHub" <noreply@my-gamehub.com>',
                        to: user.email,
                        subject: "Your GameHub account has been permanently deleted",
                        html: generateAccountPurgedEmail(user.name)
                    });
                } catch (mailErr) {
                    logger.error({ message: mailErr.message, email: maskEmail(user.email) }, '[Cron] Failed to send purge email');
                }

                // Use document.deleteOne() to trigger the friends-cleanup pre-hook
                await user.deleteOne();
                logger.debug({ publicID: hashId(user.publicID) }, '[Cron] User permanently purged');
            }

            logger.info({ cron: 'purge' }, '[Cron] 30-day purge completed.');
        } catch (error) {
            logger.error({ message: error.message }, '[Cron] Purge cron error');
        }
    });
};

// ── Helper: small delay to be polite to OAuth servers ─────────────────────────
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Runs every day at 03:00 AM.
 * Silently rotates PSN and Xbox refresh tokens before they expire.
 * PSN tokens last ~60 days — we renew when within 20 days of expiry.
 * Xbox tokens last ~90 days — we renew when within 25 days of expiry.
 * On auth failure (invalid_grant / changed password), marks the account
 * tokenStatus: 'invalid', creates an in-app notification, and emails the user.
 * Sequential processing with 150ms gaps between OAuth calls avoids rate limits.
 */
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

async function maybeSendExpiredReminder({ account, user, platform, label, resyncPath }) {
    const msSinceReminder = account.lastExpiredReminderAt
        ? Date.now() - new Date(account.lastExpiredReminderAt).getTime()
        : Infinity;

    if (msSinceReminder < SEVEN_DAYS_MS) return false;

    try {
        await sendEmail({
            from: '"GameHub" <noreply@my-gamehub.com>',
            to: user.email,
            subject: `⚠️ Reminder: Your ${label} session has expired — Re-sync required`,
            html: generateTokenExpiredEmail(user.name, platform, `${config.frontendUrl || 'http://localhost:5173'}${resyncPath}`)
        });
        account.lastExpiredReminderAt = new Date();
        return true;
    } catch (mailErr) {
        logger.error({ err: mailErr, email: maskEmail(user.email) }, `[Cron:TokenRefresh] ${platform} reminder email failed`);
        return false;
    }
}

export const startTokenRefreshCron = () => {
    // 0 3 * * * = 3:00 AM every day
    cron.schedule('0 3 * * *', async () => {
        logger.info({ cron: 'tokenRefresh' }, '[Cron:TokenRefresh] Starting proactive token rotation...');

        const APP_URL = config.frontendUrl || 'http://localhost:5173';
        const CLIENT_ID = config.azure.clientId;
        const CLIENT_SECRET = config.azure.clientSecret;
        const REDIRECT_URI = config.xboxRedirectURL;

        try {
            // Find all non-deleted users that have PSN or Xbox linked accounts
            const users = await User.find({
                isDeleted: false,
                $or: [
                    { 'linkedAccounts.PSN': { $exists: true } },
                    { 'linkedAccounts.Xbox': { $exists: true } }
                ]
            }).select('+linkedAccounts');

            logger.info({ count: users.length }, '[Cron:TokenRefresh] Users with PSN/Xbox accounts found');

            for (const user of users) {
                const linkedAccounts = user.linkedAccounts || new Map();
                let userModified = false;

                // ── PSN ──────────────────────────────────────────────────────
                const psnAccounts = linkedAccounts.get('PSN') || [];
                for (let i = 0; i < psnAccounts.length; i++) {
                    const account = psnAccounts[i];
                    if (!account.refreshToken) continue;
                    if (account.tokenStatus === 'invalid') {
                        if (await maybeSendExpiredReminder({ account, user, platform: 'PSN', label: 'PlayStation', resyncPath: '/library/sync/psn' })) {
                            userModified = true;
                        }
                        continue;
                    }

                    // Rotate PSN token every 14 days (or within 7 days of expiry)
                    if (!needsRotationEveryDays(account.lastSync, account.expiresAt, 14)) {
                        logger.debug({ accountId: hashId(account.accountId) }, '[Cron:TokenRefresh] PSN token OK, skipping');
                        continue;
                    }

                    logger.debug({ accountId: hashId(account.accountId) }, '[Cron:TokenRefresh] Renewing PSN token');
                    try {
                        const updatedAuth = await refreshPsnAuthWithRetry(exchangeRefreshTokenForAuthTokens, account.refreshToken);

                        // psn-api sometimes omits a new refreshToken — keep old one if so
                        if (updatedAuth.refreshToken) {
                            account.refreshToken = updatedAuth.refreshToken;
                        }

                        // Use refreshTokenExpiresIn if available, otherwise default to 55 days
                        const expiresInSec = updatedAuth.refreshTokenExpiresIn || (55 * 24 * 60 * 60);
                        account.expiresAt = new Date(Date.now() + (expiresInSec * 1000) - (24 * 60 * 60 * 1000));
                        account.tokenStatus = 'active';
                        account.lastExpiredReminderAt = null;
                        account.lastSync = new Date();
                        userModified = true;
                        logger.debug({ accountId: hashId(account.accountId), expiresAt: account.expiresAt }, '[Cron:TokenRefresh] PSN token renewed');
                    } catch (err) {
                        if (isOAuthAuthFailure(err)) {
                            logger.warn({ accountId: hashId(account.accountId) }, '[Cron:TokenRefresh] PSN auth failure, marking invalid');
                            account.tokenStatus = 'invalid';
                            account.lastExpiredReminderAt = new Date();
                            userModified = true;

                            try {
                                await Notification.create({
                                    recipient: user._id,
                                    sender: 'system',
                                    type: 'token_expired',
                                    message: 'Your PlayStation session has expired. Re-sync to keep your library up to date.',
                                    link: '/library/sync/psn'
                                });
                            } catch (notifErr) {
                                logger.error({ err: notifErr, publicID: hashId(user.publicID) }, '[Cron:TokenRefresh] PSN notification failed');
                            }

                            try {
                                await sendEmail({
                                    from: '"GameHub" <noreply@my-gamehub.com>',
                                    to: user.email,
                                    subject: '⚠️ Your PlayStation session has expired — Re-sync required',
                                    html: generateTokenExpiredEmail(user.name, 'PSN', `${APP_URL}/library/sync/psn`)
                                });
                            } catch (mailErr) {
                                logger.error({ err: mailErr, email: maskEmail(user.email) }, '[Cron:TokenRefresh] PSN expiry email failed');
                            }
                        } else {
                            // Transient error (network, timeout) — don't invalidate the token
                            logger.error({ 
                                message: err.message, 
                                status: err.response?.status,
                                accountId: hashId(account.accountId) 
                            }, '[Cron:TokenRefresh] PSN transient error');
                        }
                    }

                    await sleep(150); // Be polite to Sony's OAuth servers
                }

                // ── Xbox ─────────────────────────────────────────────────────
                const xboxAccounts = linkedAccounts.get('Xbox') || [];
                for (let i = 0; i < xboxAccounts.length; i++) {
                    const account = xboxAccounts[i];
                    if (!account.refreshToken) continue;
                    if (account.tokenStatus === 'invalid') {
                        if (await maybeSendExpiredReminder({ account, user, platform: 'Xbox', label: 'Xbox', resyncPath: '/library/sync/xbox' })) {
                            userModified = true;
                        }
                        continue;
                    }

                    // Rotate Xbox token every 14 days (or within 7 days of expiry)
                    if (!needsRotationEveryDays(account.lastSync, account.expiresAt, 14)) {
                        logger.debug({ accountId: hashId(account.accountId) }, '[Cron:TokenRefresh] Xbox token OK, skipping');
                        continue;
                    }

                    logger.debug({ accountId: hashId(account.accountId) }, '[Cron:TokenRefresh] Renewing Xbox token');
                    try {
                        const tokenRes = await axios.post(
                            'https://login.live.com/oauth20_token.srf',
                            new URLSearchParams({
                                client_id: CLIENT_ID,
                                client_secret: CLIENT_SECRET,
                                grant_type: 'refresh_token',
                                refresh_token: account.refreshToken,
                                redirect_uri: REDIRECT_URI,
                            }),
                            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
                        );

                        if (tokenRes.data.refresh_token) {
                            account.refreshToken = tokenRes.data.refresh_token;
                        }
                        // Microsoft's refresh_token lasts 90 days on server apps
                        account.expiresAt = new Date(Date.now() + (90 * 24 * 60 * 60 * 1000) - (24 * 60 * 60 * 1000));
                        account.tokenStatus = 'active';
                        account.lastExpiredReminderAt = null;
                        account.lastSync = new Date();
                        userModified = true;
                        logger.debug({ accountId: hashId(account.accountId) }, '[Cron:TokenRefresh] Xbox token renewed');
                    } catch (err) {
                        if (isOAuthAuthFailure(err)) {
                            logger.warn({ accountId: hashId(account.accountId) }, '[Cron:TokenRefresh] Xbox auth failure, marking invalid');
                            account.tokenStatus = 'invalid';
                            account.lastExpiredReminderAt = new Date();
                            userModified = true;

                            try {
                                await Notification.create({
                                    recipient: user._id,
                                    sender: 'system',
                                    type: 'token_expired',
                                    message: 'Your Xbox session has expired. Re-sync to keep your library up to date.',
                                    link: '/library/sync/xbox'
                                });
                            } catch (notifErr) {
                                logger.error({ err: notifErr, publicID: hashId(user.publicID) }, '[Cron:TokenRefresh] Xbox notification failed');
                            }

                            try {
                                await sendEmail({
                                    from: '"GameHub" <noreply@my-gamehub.com>',
                                    to: user.email,
                                    subject: '⚠️ Your Xbox session has expired — Re-sync required',
                                    html: generateTokenExpiredEmail(user.name, 'Xbox', `${APP_URL}/library/sync/xbox`)
                                });
                            } catch (mailErr) {
                                logger.error({ err: mailErr, email: maskEmail(user.email) }, '[Cron:TokenRefresh] Xbox expiry email failed');
                            }
                        } else {
                            logger.error({ 
                                message: err.message, 
                                status: err.response?.status,
                                accountId: hashId(account.accountId) 
                            }, '[Cron:TokenRefresh] Xbox transient error');
                        }
                    }

                    await sleep(150); // Be polite to Microsoft's OAuth servers
                }

                if (userModified) {
                    user.markModified('linkedAccounts');
                    await user.save({ validateBeforeSave: false });
                }
            }

            logger.info({ cron: 'tokenRefresh' }, '[Cron:TokenRefresh] Token rotation complete.');
        } catch (error) {
            logger.error({ message: error.message }, '[Cron:TokenRefresh] Fatal cron error');
        }
    });
};
