import { useEffect, useState, useRef } from 'react';

interface JobLog {
  id: string;
  job_id: string | undefined;
  message: string;
  timestamp: string;
}

/**
 * useJobLogs via WebSocket
 *
 * Assumptions:
 * - The WebSocket server base URL is provided via Vite env var `VITE_JOB_LOGS_WS_URL`.
 *   Example: ws://localhost:4000 or wss://example.com
 * - The logs route is `/jobs`. We append ?jobId=<id> as a query param to scope logs.
 * - Server will send log entries as plain text messages (one per message).
 *
 * If your server expects a different subscription protocol (e.g. JSON envelopes,
 * an initial subscribe message, or path-based job id), adjust the URL or
 * the message handling accordingly.
 */
export const useJobLogs = (jobId: string | undefined) => {
  const [logs, setLogs] = useState<JobLog[]>([]);
  // start in loading state until we know whether the socket/backlog is available
  const [loading, setLoading] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Debug: log effect invocations
    console.debug('[useJobLogs] effect run for jobId:', jobId);

    // If no jobId provided, clear logs and don't attempt connection
    if (!jobId) {
      console.debug('[useJobLogs] no jobId provided, clearing logs');
      setLogs([]);
      setLoading(false);
      return;
    }

  // Read base URL from Vite env. Default to ws://localhost:4000 if not set.
  // The env var must start with VITE_ to be exposed to the client.
  const env = (import.meta as unknown as { env?: { VITE_JOB_LOGS_WS_URL?: string } }).env;
  const base = env?.VITE_JOB_LOGS_WS_URL || 'ws://localhost:3000';
  const baseNoSlash = String(base).replace(/\/$/, '');

    // Build URL: <base>/jobs?jobId=<jobId>
    const url = `${baseNoSlash}/jobs?jobId=${encodeURIComponent(jobId)}`;

    let closedByUs = false;

    try {
      console.debug('[useJobLogs] connecting to websocket url=', url);
      const ws = new WebSocket(url);
      wsRef.current = ws;
      setLoading(true);

      ws.addEventListener('open', () => {
        // Connected — server may send existing backlog immediately
        setLoading(false);
      });

      ws.addEventListener('message', (ev) => {
        // Treat incoming data as plain text
        const text = typeof ev.data === 'string' ? ev.data : String(ev.data);

        const maybeCrypto = (globalThis as unknown) as { crypto?: Crypto & { randomUUID?: () => string } };
        const entry: JobLog = {
          id: maybeCrypto.crypto?.randomUUID ? maybeCrypto.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          job_id: jobId,
          message: text,
          timestamp: new Date().toISOString(),
        };

        setLogs((prev) => [...prev, entry]);
      });

      ws.addEventListener('error', (ev) => {
        console.error('WebSocket error for job logs:', ev);
      });

      ws.addEventListener('close', (ev) => {
        wsRef.current = null;
        if (!closedByUs) {
          // If server closed unexpectedly, we could implement reconnect logic here.
          console.warn('WebSocket connection closed unexpectedly for job logs', ev);
        }
      });

      return () => {
        closedByUs = true;
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.close();
        }
        wsRef.current = null;
      };
    } catch (err) {
      console.error('Failed to open WebSocket for job logs:', err);
      setLoading(false);
      return;
    }
  }, [jobId]);

  return { logs, loading };
};
