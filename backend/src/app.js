import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.corsOrigin.split(',').map((o) => o.trim()),
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: '100kb' }));

// Rate limiting on auth and AI endpoints (disabled in test env to avoid flaky suites)
if (env.nodeEnv !== 'test') {
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many auth requests, please try again later.' },
  });
  app.use('/api/auth', authLimiter);
}

// Health check
app.get('/api/health', (_req, res) => {
  const aiChain = [
    env.geminiApiKey ? 'gemini' : null,
    env.groqApiKey ? 'groq' : null,
    'mock',
  ].filter(Boolean);

  res.status(200).json({
    success: true,
    service: 'NexTask-AI API',
    status: 'healthy',
    aiMode: aiChain[0],
    aiFallbackChain: aiChain,
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/ai', aiRoutes);

// 404 and centralized error handler
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
