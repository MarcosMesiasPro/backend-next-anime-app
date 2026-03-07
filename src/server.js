import 'dotenv/config';
import app from './app.js';
import connectDB from './config/database.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`AnimeNext API running on port ${PORT} [${process.env.NODE_ENV}]`);
  });
};

startServer();
