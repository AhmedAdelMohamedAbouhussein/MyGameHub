import dotenv from 'dotenv';
dotenv.config(); // load env variables once

const nodeEnv = process.env.NODE_ENV;
const isProduction = nodeEnv === 'production';

// In development or when NODE_ENV !== 'production', prefer LOCAL URLs if provided
const appBackendUrl = (!isProduction && process.env.LOCAL_APP_BACKEND_URL)
    ? process.env.LOCAL_APP_BACKEND_URL
    : (process.env.APP_BACKEND_URL || process.env.LOCAL_APP_BACKEND_URL);

const appFrontendUrl = (!isProduction && process.env.LOCAL_APP_FRONTEND_URL)
    ? process.env.LOCAL_APP_FRONTEND_URL
    : (process.env.APP_FRONTEND_URL || process.env.LOCAL_APP_FRONTEND_URL);

export default
    {
        frontendUrl: appFrontendUrl,
        nodeEnv: nodeEnv,
        sessionSecret: process.env.SESSION_SECRET,
        port: process.env.PORT,
        appUrl: appBackendUrl,
        localAppBackendUrl: process.env.LOCAL_APP_BACKEND_URL,
        localAppFrontendUrl: process.env.LOCAL_APP_FRONTEND_URL,
        mongoUri: isProduction
            ? (process.env.MONGO_ATLAS_URL || process.env.LOCAL_MONGO_URL)
            : (process.env.LOCAL_MONGO_URL || process.env.MONGO_ATLAS_URL),
        xboxRedirectURL: (appBackendUrl || '') + (process.env.XBOX_REDIRECT_URI || ''),
        personalEmail: process.env.PERSONAL_EMAIL,
        logSalt: process.env.LOG_SALT,

        mongoAtlas:
        {
            url: process.env.MONGO_ATLAS_URL,
            username: process.env.MONGO_ATLAS_USERNAME,
            password: process.env.MONGO_ATLAS_PASSWORD,
        },

        google:
        {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            youtubeApiKey: process.env.YOUTUBE_API_KEY,
        },
        steam:
        {
            apiKey: process.env.STEAM_API_KEY,
            steamId: process.env.STEAM_ID,
        },
        iTAD:
        {
            apiKey: process.env.ISTHEREANYDEAL_API_KEY,
            clientId: process.env.ISTHEREANYDEAL_CLIENT_ID,
            clientSecret: process.env.ISTHEREANYDEAL_CLIENT_SECRET,
        },
        rawg:
        {
            apiKey: process.env.RAWG_API_KEY,
        },
        security:
        {
            algorithm: process.env.ALGORITHM,
            encryptionKey: process.env.ENCRYPTION_KEY,
            ivLength: parseInt(process.env.IV_LENGTH, 10),
            bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS, 10),
        },
        gmail:
        {
            gmail: process.env.GMAIL,
            password: process.env.GMAIL_PASSWORD,
            resendApiKey: process.env.RESEND_API_KEY,
        },
        azure:
        {
            clientId: process.env.AZURE_CLIENT_ID,
            tenantId: process.env.AZURE_TENANT_ID,
            clientSecret: process.env.AZURE_CLIENT_SECRET,
        },
        cloudinary:
        {
            cloudName: process.env.CLOUDINARY_CLOUD_NAME,
            apiKey: process.env.CLOUDINARY_API_KEY,
            apiSecret: process.env.CLOUDINARY_API_SECRET,
        },
        epic:
        {
            clientId: process.env.EPIC_CLIENT_ID,
            clientSecret: process.env.EPIC_CLIENT_SECRET,
            REDIRECT_URI: (appBackendUrl || '') + (process.env.EPIC_REDIRECT_URI || ''),
        },
        indexNow:
        {
            key: process.env.INDEXNOW_KEY
        }
    };