import express from "express";
import {
  register,
  login,
  refreshToken,
  logout,
  me,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = express.Router();

// router.post("/register", register);
// router.post("/login", login);
// router.post("/refresh", refreshToken);
// router.post("/logout", logout);

// app.post("/auth/nonce", (req, res) => {
//   try {
//     const { walletAddress } = req.body;

//     if (!walletAddress) {
//       return res.status(400).json({ error: "Wallet address is required" });
//     }

//     if (!ethers.isAddress(walletAddress)) {
//       return res.status(400).json({ error: "Invalid wallet address" });
//     }

//     const nonce = generateNonce();
//     nonces.set(walletAddress.toLowerCase(), {
//       nonce,
//       timestamp: Date.now(),
//     });

//     res.json({ nonce });
//   } catch (error) {
//     console.error("Nonce generation error:", error);
//     res.status(500).json({ error: "Failed to generate nonce" });
//   }
// });

// app.post("/auth/verify-signature", (req, res) => {
//   try {
//     const { walletAddress, signature, message } = req.body;

//     if (!walletAddress || !signature || !message) {
//       return res.status(400).json({ error: "Missing required fields" });
//     }

//     const addressLower = walletAddress.toLowerCase();

//     const nonceData = nonces.get(addressLower);
//     if (!nonceData) {
//       return res
//         .status(400)
//         .json({ error: "Nonce not found. Request a new nonce." });
//     }

//     if (Date.now() - nonceData.timestamp > 5 * 60 * 1000) {
//       nonces.delete(addressLower);
//       return res
//         .status(400)
//         .json({ error: "Nonce expired. Request a new nonce." });
//     }

//     const recoveredAddress = ethers.verifyMessage(message, signature);

//     if (recoveredAddress.toLowerCase() !== addressLower) {
//       return res.status(401).json({ error: "Signature verification failed" });
//     }

//     nonces.delete(addressLower);

//     let user = users.get(addressLower);
//     let isNewUser = false;

//     if (!user) {
//       isNewUser = true;
//       user = {
//         walletAddress: addressLower,
//         username: `user_${addressLower.slice(2, 8)}`,
//         createdAt: new Date().toISOString(),
//         lastLogin: new Date().toISOString(),
//       };
//       users.set(addressLower, user);
//     } else {
//       // Update last login
//       user.lastLogin = new Date().toISOString();
//       users.set(addressLower, user);
//     }

//     // Generate JWT token
//     const token = jwt.sign(
//       {
//         walletAddress: addressLower,
//         username: user.username,
//       },
//       JWT_SECRET,
//       { expiresIn: "7d" }
//     );

//     res.json({
//       token,
//       user: {
//         ...user,
//         isNewUser,
//       },
//     });
//   } catch (error) {
//     console.error("Signature verification error:", error);
//     res.status(500).json({ error: "Authentication failed" });
//   }
// });

// // Route 3: Verify existing token
// app.post("/auth/verify", authenticateToken, (req, res) => {
//   try {
//     const user = users.get(req.user.walletAddress);

//     if (!user) {
//       return res.status(404).json({ error: "User not found" });
//     }

//     res.json({ user });
//   } catch (error) {
//     console.error("Token verification error:", error);
//     res.status(500).json({ error: "Verification failed" });
//   }
// });

// // Route 4: Get user profile (protected route example)
// app.get("/user/profile", authenticateToken, (req, res) => {
//   try {
//     const user = users.get(req.user.walletAddress);

//     if (!user) {
//       return res.status(404).json({ error: "User not found" });
//     }

//     res.json({ user });
//   } catch (error) {
//     console.error("Profile fetch error:", error);
//     res.status(500).json({ error: "Failed to fetch profile" });
//   }
// });

// router.get("/me", authenticate, me);

// export default router;
