import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { issueSessionToken } from './middleware/auth';
import { guidedRouter } from './routes/guidedRoutes';

const app = express();
const PORT = Number(process.env.PORT) || 5002;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/devcraft_guided';

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5174,http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'devcraft-guided-backend' });
});

app.post('/api/auth/session', issueSessionToken);
app.use('/api/guided', guidedRouter);

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`Connected to MongoDB: ${MONGO_URI}`);
  } catch (err) {
    console.warn('MongoDB connection warning (running without DB until Mongo is up):', err);
  }

  app.listen(PORT, () => {
    console.log(`DevCraft Guided Backend listening on http://localhost:${PORT}`);
  });
}

startServer();
