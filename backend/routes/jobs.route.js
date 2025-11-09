import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { createJob, getJob, listJobs, deleteJob, getNextJob } from "../controllers/jobs.controller.js";

const router = express.Router();

router.get("/next", getNextJob);
router.post("/", authenticate, createJob);
router.get("/:id", authenticate, getJob);
router.get("/", authenticate, listJobs);
router.delete("/:id", authenticate, deleteJob);

export default router;
