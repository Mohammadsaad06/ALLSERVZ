import dotenv from 'dotenv';
dotenv.config(); // ✅ Must come BEFORE anything else that uses env vars

import app from './app.js';
import dbConnection from './config/dbConnection.js';

dbConnection();

app.listen(process.env.PORT, () => {
  console.log(`🚀 Server is listening on port ${process.env.PORT}`);
});
