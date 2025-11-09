import amqp from "amqplib";
import { publishLog } from "../ws/socket.server.js";
import { appendLog, updateStatus, findById } from "../models/job.model.js";

const QUEUE_NAME = process.env.RMQ_QUEUE || "jobs_queue";

export async function startWorker() {
  const conn = await amqp.connect(process.env.RMQ_URL || "amqp://localhost");
  const ch = await conn.createChannel();
  await ch.assertQueue(QUEUE_NAME, { durable: true });
  ch.prefetch(1);

  console.log("Job worker connected to RabbitMQ, waiting for jobs...");

  ch.consume(QUEUE_NAME, async (msg) => {
    if (!msg) return;
    try {
      const payload = JSON.parse(msg.content.toString());
      const jobId = payload.jobId || payload.id;
      if (!jobId) {
        ch.ack(msg);
        return;
      }

      // mark running
      await updateStatus(jobId, "running");
      await appendLog(jobId, "Worker: Job started");
      publishLog(jobId, "Worker: Job started");

      // simulate work
      for (let i = 1; i <= 5; i++) {
        // simple delay
        await new Promise((r) => setTimeout(r, 1000));
        const text = `Worker: Step ${i}/5 completed`;
        await appendLog(jobId, text);
        publishLog(jobId, text);
      }

      const resultUrl = `https://example.com/results/${jobId}`;
      await updateStatus(jobId, "completed", { result_url: resultUrl });
      await appendLog(jobId, "Worker: Job completed");
      publishLog(jobId, "Worker: Job completed");

      ch.ack(msg);
    } catch (err) {
      console.error("Worker error handling job:", err);
      try {
        // If possible, update job as failed
        const payload = msg && JSON.parse(msg.content.toString());
        const jobId = payload && (payload.jobId || payload.id);
        if (jobId) {
          await updateStatus(jobId, "failed");
          await appendLog(jobId, "Worker: Job failed");
          publishLog(jobId, "Worker: Job failed");
        }
      } catch (e) {}
      ch.ack(msg);
    }
  });
}
