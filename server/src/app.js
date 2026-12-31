import express from 'express';
import cors from 'cors';
import requests from './routes/requests.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '20kb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'fieldflow-api' }));
app.use('/api/requests', requests);
app.use((_req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((error, _req, res, _next) => {
  if (error?.type === 'entity.parse.failed') return res.status(400).json({ message: 'Request body must be valid JSON.' });
  if (error?.name === 'ValidationError') return res.status(400).json({ message: 'Request validation failed.', errors: Object.fromEntries(Object.entries(error.errors).map(([key, item]) => [key, item.message])) });
  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});
export default app;
