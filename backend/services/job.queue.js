import amqp from "amqplib";

let channel;
const QUEUE_NAME = process.env.RMQ_QUEUE || "jobs_queue";

async function init() {
  if (channel) return channel;
  const conn = await amqp.connect(process.env.RMQ_URL || "amqp://localhost");
  channel = await conn.createChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });
  return channel;
}

export async function publishJob(payload) {
  const ch = await init();
  const buf = Buffer.from(JSON.stringify(payload));
  // persistent message
  ch.sendToQueue(QUEUE_NAME, buf, { persistent: true });
}

export async function close() {
  if (channel) {
    try {
      await channel.close();
    } catch (e) {}
    channel = null;
  }
}
