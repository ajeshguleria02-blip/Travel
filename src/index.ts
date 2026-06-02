import 'dotenv/config';
import dns from 'node:dns';
import express from 'express';
import type { Request, Response } from 'express';
import { connectDB } from './lib/utils/db.js';
import authRoutes from './routes/auth.routes.js';
import travelRoutes from './routes/travel.routes.js'
import cors from "cors";


dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = express();
const PORT = process.env.PORT || 5000;


connectDB();

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://travel-guide-iota-ten.vercel.app", // no trailing slash!
    ],
    credentials: true,
  })
);



app.use(express.json());
app.use(express.urlencoded({ extended: true }));




app.use('/api/auth', authRoutes);
app.use('/api/travel', travelRoutes);


app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});


app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});


if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`[server]: Running at http://localhost:${PORT}`);
    console.log(`[server]: Auth API ready at http://localhost:${PORT}/api/auth`);
  });
}

export default app;
