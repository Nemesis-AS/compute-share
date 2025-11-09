import { WebSocketServer } from "ws";

const clientsByJob = new Map();

export function initSocket(server) {
  // create a WebSocket server that listens on path /jobs
  const wss = new WebSocketServer({ server, path: "/jobs" });

  wss.on("connection", (ws, req) => {
    const url = req.url || "";
    const remote = req.socket && req.socket.remoteAddress ? req.socket.remoteAddress : "unknown";
    console.log(`[ws] connection from ${remote} url=${url} at ${new Date().toISOString()}`);

    // allow path style: /jobs/{jobId}/logs
    const match = url.match(/\/jobs\/(.*?)\/logs/);
    if (match && match[1]) {
      const jobId = match[1];
      let set = clientsByJob.get(jobId);
      if (!set) {
        set = new Set();
        clientsByJob.set(jobId, set);
      }
      set.add(ws);

      console.log(`[ws] subscribed (path) ${remote} -> job ${jobId}`);

      ws.on("close", (code, reason) => {
        console.log(`[ws] close from ${remote} job=${jobId} code=${code} reason=${reason}`);
        set.delete(ws);
        if (set.size === 0) clientsByJob.delete(jobId);
      });

      ws.on("error", (err) => {
        console.error(`[ws] error on connection from ${remote} job=${jobId}:`, err);
      });
      return;
    }

    // otherwise accept JSON subscribe messages: { action: 'subscribe', jobId }
    ws.on("message", (data) => {
      try {
        const raw = typeof data === "string" ? data : data.toString();
        console.log(`[ws] message from ${remote} payload=${raw}`);

        // const msg = JSON.parse(raw);
        // if (msg && msg.action === "subscribe" && msg.jobId) {
        //   const jobId = msg.jobId;
        //   let set = clientsByJob.get(jobId);
        //   if (!set) {
        //     set = new Set();
        //     clientsByJob.set(jobId, set);
        //   }
        //   set.add(ws);
        //   ws.jobId = jobId;
        //   console.log(`[ws] subscribed (msg) ${remote} -> job ${jobId}`);
        // }
        // if (msg && msg.action === "unsubscribe" && msg.jobId) {
        //   const jobId = msg.jobId;
        //   const set = clientsByJob.get(jobId);
        //   if (set) set.delete(ws);
        //   console.log(`[ws] unsubscribed (msg) ${remote} -> job ${jobId}`);
        // }
      } catch (e) {
        console.error(`[ws] invalid message from ${remote}:`, e);
        // ignore invalid messages
      }
    });

    ws.on("close", (code, reason) => {
      console.log(`[ws] close from ${remote} job=${ws.jobId || "-"} code=${code} reason=${reason}`);
      // cleanup any job rooms this socket may have been part of
      if (ws.jobId) {
        const set = clientsByJob.get(ws.jobId);
        if (set) {
          set.delete(ws);
          if (set.size === 0) clientsByJob.delete(ws.jobId);
        }
      }
    });

    ws.on("error", (err) => {
      console.error(`[ws] error on connection from ${remote}:`, err);
    });
  });

  console.log("WebSocket (ws) server initialized at path /jobs");
  return wss;
}

export function publishLog(jobId, message) {
  const set = clientsByJob.get(jobId);
  if (!set) return;
  const payload = JSON.stringify({ jobId, message, ts: new Date().toISOString() });
  console.log(`[ws] publishing log to ${jobId}: ${message}`);
  for (const ws of set) {
    try {
      if (ws.readyState === ws.OPEN) ws.send(payload);
    } catch (e) {
      console.error(`[ws] failed to send to client for job ${jobId}:`, e);
    }
  }
}

export default { initSocket, publishLog };
