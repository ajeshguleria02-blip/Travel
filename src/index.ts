import 'dotenv/config';
import dns from 'node:dns';
import express from 'express';
import type { Request, Response } from 'express';
import { connectDB } from './lib/utils/db.js';
import authRoutes from './routes/auth.routes.js';
import travelRoutes from './routes/travel.routes.js'
import cors from "cors";

// Override DNS to use Google's public DNS (8.8.8.8)
// This bypasses ISP-level blocks on MongoDB Atlas SRV record lookups
dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Database ────────────────────────────────────────────────────────────────
connectDB();

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://travel-livid-eight-19.vercel.app", // production frontend
    ],
    credentials: true,
  })
);

// ─── Global Middleware ────────────────────────────────────────────────────────

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ──────────────────────────────────────────────────────────────────

// Auth routes: /api/auth/register, /api/auth/signin, /api/auth/signout, /api/auth/me
app.use('/api/auth', authRoutes);
app.use('/api/travel', travelRoutes);

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

// ─── Start Server (local dev only) ──────────────────────────────────────────
// Vercel uses the exported app directly as a serverless function.
// app.listen is only used when running locally.
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`[server]: Running at http://localhost:${PORT}`);
    console.log(`[server]: Auth API ready at http://localhost:${PORT}/api/auth`);
  });
}

export default app;
