import axios from "axios";
import http from "http";
import https from "https";
import pLimit from "p-limit";
import config from "../config/env.js";
import redisClient from "../config/redis.js";
import logger from "./logger.js";

const RAWG_API_KEY = config.rawg?.apiKey;
const RAWG_CONCURRENCY = 10;
const rawgLimit = pLimit(RAWG_CONCURRENCY);

const axiosClient = axios.create({
    httpAgent: new http.Agent({ keepAlive: true }),
    httpsAgent: new https.Agent({ keepAlive: true }),
    timeout: 8000
});

/**
 * Fetch game cover from RAWG API (with Redis caching and concurrency limit).
 */
export function getRawgGameCover(gameName, platformSlug = null) {
    if (!gameName || !RAWG_API_KEY) return Promise.resolve(null);
    return rawgLimit(() => fetchRawgGameCover(gameName, platformSlug));
}

async function fetchRawgGameCover(gameName, platformSlug = null) {
    const cacheKey = `game:cover:${gameName.toLowerCase().trim()}`;

    try {
        if (redisClient?.isReady) {
            const cached = await redisClient.get(cacheKey);
            if (cached) return cached;
        }
    } catch {
        // Cache miss / error — proceed to fetch
    }

    try {
        const res = await axiosClient.get("https://api.rawg.io/api/games", {
            params: {
                key: RAWG_API_KEY,
                search: gameName,
                page_size: 5
            }
        });

        if (!res.data.results || res.data.results.length === 0) return null;

        const match = res.data.results.find(game => {
            const nameMatch = game.name.toLowerCase() === gameName.toLowerCase();
            if (!platformSlug) return nameMatch;
            const platformMatch = game.platforms?.some(p => p.platform.slug === platformSlug);
            return nameMatch && platformMatch;
        }) || res.data.results[0];

        const coverUrl = match?.background_image || null;
        if (coverUrl && redisClient?.isReady) {
            try {
                await redisClient.set(cacheKey, coverUrl, { EX: 60 * 60 * 24 * 7 }); // Cache 7 days
            } catch {
                // Ignore cache write error
            }
        }
        return coverUrl;
    } catch (err) {
        logger.warn({ gameName, err: err.message }, 'RAWG image fetch failed');
        return null;
    }
}
