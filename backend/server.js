import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import routes from './routes.js';
import { expireOld } from './models.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }), express.json({ limit: '6mb' }));
app.use('/api', async (req, res, next) => { await expireOld(); req.body ??= {}; next(); }, routes);
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ error: 'Already exists (email, plate or active booking)' });
  res.status(err.name === 'ValidationError' ? 400 : 500).json({ error: 'Request failed. Check your details.' });
});
await mongoose.connect(process.env.MONGO_URI);
setInterval(() => expireOld().catch(console.error), 30000);
app.listen(process.env.PORT || 5000, () => console.log('API running'));
