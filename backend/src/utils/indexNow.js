import axios from 'axios';
import logger from './logger.js';
import config from '../config/env.js';

const baseUrl = config.frontendUrl?.replace(/\/+$/, '');

const INDEXNOW_KEY = config.indexNow?.key || null;

const KEY_LOCATION = baseUrl && INDEXNOW_KEY ? `${baseUrl}/${INDEXNOW_KEY}.txt` : null;

let host = null;
if (baseUrl) {
    try {
        host = new URL(baseUrl).hostname;
    } catch {
        host = null;
    }
}



/**
 * Submits updated URLs to the IndexNow API (Bing, Yandex, Seznam, Naver).
 * @param {string[]} urlList - List of fully qualified URLs that were published or updated.
 * @returns {Promise<boolean>}
 */
export async function submitToIndexNow(urlList = []) {
    if (!baseUrl || !host || !INDEXNOW_KEY) {
        logger.warn('[IndexNow] Skipping submission: APP_FRONTEND_URL or INDEXNOW_KEY missing in environment variables');
        return false;
    }

    // Skip in local development where host is localhost/127.0.0.1
    if (host === 'localhost' || host === '127.0.0.1') {
        logger.debug({ host }, '[IndexNow] Skipping submission for local host');
        return false;
    }

    if (!urlList.length) {
        urlList = [
            `${baseUrl}/`,
            `${baseUrl}/about`,
            `${baseUrl}/games`,
            `${baseUrl}/community`
        ];
    }

    const payload = {
        host,
        key: INDEXNOW_KEY,
        keyLocation: KEY_LOCATION,
        urlList
    };

    try {
        const response = await axios.post('https://api.indexnow.org/indexnow', payload, {
            headers: {
                'Content-Type': 'application/json; charset=utf-8'
            },
            timeout: 5000
        });

        logger.info({ status: response.status, count: urlList.length, host }, '[IndexNow] URLs submitted successfully');
        return true;
    } catch (error) {
        logger.error({ message: error.message, host }, '[IndexNow] Failed to submit URLs to IndexNow');
        return false;
    }
}

export default submitToIndexNow;
