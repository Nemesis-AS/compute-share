import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
// import authRouter from "./routes/auth.route.js";
import jobsRouter from "./routes/jobs.route.js";
import { initSocket } from "./ws/socket.server.js";
// import { startWorker } from "./services/job.worker.js";


// In-memory storage (use database in production)
// const users = new Map(); // walletAddress -> user data
// const nonces = new Map(); // walletAddress -> nonce

// // Environment variables (use .env file in production)
// const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
// const PORT = process.env.PORT || 3001;

// // Generate random nonce
// function generateNonce() {
//   return crypto.randomBytes(32).toString('hex');
// }

// // Middleware to verify JWT token
// function authenticateToken(req, res, next) {
//   const authHeader = req.headers['authorization'];
//   const token = authHeader && authHeader.split(' ')[1];

//   if (!token) {
//     return res.status(401).json({ error: 'Access token required' });
//   }

//   jwt.verify(token, JWT_SECRET, (err, user) => {
//     if (err) {
//       return res.status(403).json({ error: 'Invalid or expired token' });
//     }
//     req.user = user;
//     next();
//   });
// }

dotenv.config({ quiet: true });
const PORT = process.env.PORT || 3000;

const app = express();

app.use(cors());
app.use(express.json());

// app.use("/api/auth", authRouter);

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    app.use("/jobs", jobsRouter);

    const server = http.createServer(app);
    const io = initSocket(server);

    // startWorker().catch((e) => console.error("Failed to start job worker:", e));

    server.listen(PORT, () => {
      console.log(`Listening on PORT ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
