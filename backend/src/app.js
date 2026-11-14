import express from 'express';
import cors from 'cors';
import axios from 'axios';

import corsOptions from './config/cors.js';
import sessionMiddleware from './config/session.js';

import redisClient from './config/redis.js';

import Auth from './routes/Auth.js';
import games from './routes/games.js';
import sync from './routes/sync.js';
import usersCRUD from './routes/users.js';
import NodeMailer from './routes/nodeMailer.js';
import Friends from './routes/Friends.js'
import Settings from './routes/settings.js';
import Refresh from './routes/refresh.js';
import Notifications from './routes/notifications.js';

import logger from './middleware/logger.js';
import errorHandler from './middleware/error.js';
import notfound from './middleware/notfound.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import helmet from 'helmet';

import { generateToken, csrfSynchronisedProtection } from './middleware/csrf.js';

const app = express();

// Trust the first proxy (Cloudflare/Contabo reverse proxy)
app.set('trust proxy', 1);


// ── redis ──────────────────────────────────────────────────────────

try {
    await redisClient.connect();
} catch (err) {
    logger.error({ err }, 'Redis connection failed on startup — continuing without cache');
}

// ── Core middleware ──────────────────────────────────────────────────────────

// Security headers
app.use(helmet());

// Global Rate Limiting
app.use(globalLimiter);

app.use(express.json());

app.use(cors(corsOptions));
app.use(logger);
app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});
app.use(sessionMiddleware);

// CSRF Protection
// Expose endpoint for frontend to get the token
app.get('/api/csrf-token', (req, res) => {
    res.json({ token: generateToken(req) });
});

// Proxy external game cover images with CORS headers for canvas/card exports
app.get('/api/proxy-image', async (req, res) => {
    const { url } = req.query;
    if (!url || typeof url !== 'string') {
        return res.status(400).send('URL is required');
    }

    try {
        const parsed = new URL(url);
        if (!['http:', 'https:'].includes(parsed.protocol)) {
            return res.status(400).send('Invalid protocol');
        }
    } catch {
        return res.status(400).send('Invalid URL');
    }

    try {
        const imageRes = await axios.get(url, {
            responseType: 'arraybuffer',
            timeout: 10000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        });

        res.set('Access-Control-Allow-Origin', '*');
        res.set('Content-Type', imageRes.headers['content-type'] || 'image/jpeg');
        res.set('Cache-Control', 'public, max-age=604800');
        return res.send(imageRes.data);
    } catch (err) {
        return res.status(502).send('Failed to fetch image');
    }
});
// Apply CSRF protection to all subsequent routes
app.use(csrfSynchronisedProtection);

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', Auth);
app.use('/api/games', games);
app.use('/api/users', usersCRUD);
app.use('/api/sync', sync);
app.use('/api/mail', NodeMailer);
app.use('/api/friends', Friends);
app.use('/api/setting', Settings);
app.use('/api/refresh', Refresh);
app.use('/api/notifications', Notifications);

// ── Error-handling middleware ─────────────────────────────────────────────────
app.use(notfound);
app.use(errorHandler);

export default app;
