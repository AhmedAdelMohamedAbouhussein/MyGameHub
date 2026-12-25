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

function normalizeTitle(title) {
    return String(title || "")
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/[®™©]/g, "")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

async function fetchRawgGameCover(gameName, platformSlug = null) {
    const normalizedQuery = normalizeTitle(gameName);
    if (!normalizedQuery) return null;
    const cacheKey = `game:cover:v2:${normalizedQuery}`;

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
                search_precise: true,
                page_size: 10
            }
        });

        if (!res.data.results || res.data.results.length === 0) return null;

        const exactMatches = res.data.results.filter(
            game => normalizeTitle(game.name) === normalizedQuery
        );

        const match = (platformSlug
            ? exactMatches.find(game => game.platforms?.some(p => p.platform.slug === platformSlug))
            : null) || exactMatches[0] || null;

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
