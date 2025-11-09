import * as Job from "../models/job.model.js";
import { publishJob } from "../services/job.queue.js";
import { publishLog } from "../ws/socket.server.js";

export async function createJob(req, res) {
  // const userId = req.userId;
  // const { language, framework, gpu_required } = req.body || {};
  // if (!language || !framework)
    // return res.status(400).json({ message: "language and framework required" });

  const created = await Job.createJob({
    ...req.body
    // user_id: userId,
    // language,
    // framework,
    // gpu_required,
  });
  // publish to RabbitMQ so a worker can pick it up
  // await publishJob({ jobId: created._id?.toString?.() || created.id });
  res.status(201).json({ job: sanitize(created) });
}

function sanitize(job) {
  if (!job) return null;
  const obj = job.toObject ? job.toObject() : job;
  const { logs, __v, _id, ...rest } = obj;
  return { id: obj._id?.toString?.() || obj.id, ...rest, logs: obj.logs || [] };
}

export async function getJob(req, res) {
  const userId = req.userId;
  const jobId = req.params.id;
  const job = await Job.findById(jobId);
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (job.user_id.toString() !== userId)
    return res.status(403).json({ message: "Not authorized" });
  res.json({ job: sanitize(job) });
}

export async function listJobs(req, res) {
  const userId = req.userId;
  const jobs = await Job.findByUser(userId);
  const sanitized = jobs.map((j) => sanitize(j));
  res.json({ jobs: sanitized });
}

export async function deleteJob(req, res) {
  const userId = req.userId;
  const jobId = req.params.id;
  const job = await Job.findById(jobId);
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (job.user_id.toString() !== userId)
    return res.status(403).json({ message: "Not authorized" });

  // Request cancellation: mark as failed and append a log; if a worker is running it should check DB for canceled flag in a more robust impl.
  publishLog(jobId, "Cancellation requested");
  await Job.appendLog(jobId, "Cancellation requested");
  await Job.updateStatus(jobId, "failed");
  res.json({ message: "Cancellation requested" });
}

export async function getNextJob(req, res) {
  const firstJob = await Job.getFirst();
  console.log(firstJob);

  if (firstJob) {
    return res.json(firstJob);
  } else {
    return res.json(null);
  }
}