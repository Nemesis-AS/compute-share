import { WebSocketServer } from "ws";

const clientsByJob = new Map();

export function attachWebsocketServer(httpServer) {
  const wss = new WebSocketServer({ server: httpServer, path: "/jobs" });

  wss.on("connection", (ws, req) => {
    // Expect path like /jobs/{jobId}/logs
    const url = req.url || "";
    // url may include query; extract job id
    const match = url.match(/\/jobs\/(.*?)\/logs/);
    if (!match) {
      ws.close(1008, "Invalid path");
      return;
    }
    const jobId = match[1];

    let set = clientsByJob.get(jobId);
    if (!set) {
      set = new Set();
      clientsByJob.set(jobId, set);
    }
    set.add(ws);

    ws.on("close", () => {
      set.delete(ws);
      if (set.size === 0) clientsByJob.delete(jobId);
    });
  });

  console.log("WebSocket logs server attached on /jobs/:id/logs");
  return wss;
}

export function publishLog(jobId, message) {
  const set = clientsByJob.get(jobId);
  if (!set) return;
  const payload = JSON.stringify({ jobId, message, ts: new Date().toISOString() });
  for (const ws of set) {
    if (ws.readyState === ws.OPEN) ws.send(payload);
  }
}
