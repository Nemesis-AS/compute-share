import JobModel, { appendLog, updateStatus, findById } from "../models/job.model.js";
import { publishLog } from "../ws/logs.server.js";

// Simple FIFO runner that processes one job at a time.
const queue = [];
const cancelFlags = new Set();
let running = false;

export function enqueue(jobId) {
  queue.push(jobId);
  processNext().catch((e) => console.error(e));
}

export function cancel(jobId) {
  cancelFlags.add(jobId);
}

async function processNext() {
  if (running) return;
  const jobId = queue.shift();
  if (!jobId) return;
  running = true;
  try {
    const job = await findById(jobId);
    if (!job) return;
    await updateStatus(jobId, "running");
    publishLog(jobId, "Job started");
    await appendLog(jobId, "Job started");

    // simulate work with step logs
    for (let i = 1; i <= 5; i++) {
      if (cancelFlags.has(jobId)) {
        publishLog(jobId, "Job canceled");
        await appendLog(jobId, "Job canceled");
        await updateStatus(jobId, "failed");
        cancelFlags.delete(jobId);
        running = false;
        // continue to next job
        processNext().catch((e) => console.error(e));
        return;
      }
      const msg = `Step ${i}/5 completed`;
      publishLog(jobId, msg);
      await appendLog(jobId, msg);
      // small delay
      await new Promise((r) => setTimeout(r, 1000));
    }

    // finish
    const resultUrl = `https://example.com/results/${jobId}`;
    await updateStatus(jobId, "completed", { result_url: resultUrl });
    publishLog(jobId, "Job completed");
    await appendLog(jobId, "Job completed");
  } catch (err) {
    console.error("Runner error:", err);
    try {
      await updateStatus(jobId, "failed");
      publishLog(jobId, "Job failed");
      await appendLog(jobId, "Job failed");
    } catch (e) {
      console.error(e);
    }
  } finally {
    running = false;
    // process next in queue
    processNext().catch((e) => console.error(e));
  }
}
