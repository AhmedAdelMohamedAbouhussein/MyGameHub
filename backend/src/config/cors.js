import config from './env.js';

const allowedOrigins = [];

if (config.frontendUrl && !allowedOrigins.includes(config.frontendUrl)) {
  allowedOrigins.push(config.frontendUrl);
}

// In development or non-production, ensure local development origins are permitted
if (config.nodeEnv !== 'production') {
  const localFrontend = process.env.LOCAL_APP_FRONTEND_URL;
  if (localFrontend && !allowedOrigins.includes(localFrontend)) {
    allowedOrigins.push(localFrontend);
  }
  const prodFrontend = process.env.APP_FRONTEND_URL;
  if (prodFrontend && !allowedOrigins.includes(prodFrontend)) {
    allowedOrigins.push(prodFrontend);
  }
  ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000'].forEach((origin) => {
    if (!allowedOrigins.includes(origin)) {
      allowedOrigins.push(origin);
    }
  });
}

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true
};

export default corsOptions;