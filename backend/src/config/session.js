// config/session.js
import session from 'express-session';
import MongoStore from 'connect-mongo';
import config from './env.js';

const sessionMiddleware = session({
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  rolling: true, // Refresh cookie expiration on user activity
  store: MongoStore.create({
    mongoUrl: config.mongoUri || 'mongodb://localhost/test',
    collectionName: 'sessions',
    touchAfter: 24 * 3600 // Lazy session update: only touch DB every 24h unless session data changes
  }),
  cookie: {
    httpOnly: true,
    // Forced to true/none for production cross-domain support
    secure: config.nodeEnv === "production",
    sameSite: config.nodeEnv === "production" ? "none" : "lax",
    maxAge: 1000 * 60 * 60 * 24 // 1 day default (extended to 30 days on rememberMe)
  }
});

export default sessionMiddleware;