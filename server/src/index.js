import 'dotenv/config';
import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { connectDB } from './config/db.js';
import buildCors from './config/cors.js';
import router from './routes/index.js';
import { notFound, errorHandler } from './middleware/error.js';
import { devLogger } from './middleware/devLogger.js';

const app = express();

// DB
connectDB();

// Middleware
app.use(cors(buildCors()));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(morgan('dev'));
if (process.env.NODE_ENV !== 'production') {
  app.use(devLogger());
}

// Health
app.get('/api/health', (req, res) => {
  res.json({ ok: true, ts: new Date().toISOString(), env: process.env.NODE_ENV || 'dev' });
});

// API
app.use('/api', router);

// 404 + error
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
  console.log(`🚀 Server listening on http://localhost:${PORT}`);
});
