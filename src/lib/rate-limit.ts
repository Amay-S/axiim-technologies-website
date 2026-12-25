import "server-only";

/**
 * Sliding window, held in memory. Each server instance counts separately, so on a
 * serverless host this slows casual abuse but is not a hard global limit. For a hard
 * limit, back `hits` with a shared store or add a firewall rule at the host.
 */
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

export function allow(key: string, now = Date.now()) {
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (now - (times.at(-1) ?? 0) > WINDOW) hits.delete(k);
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return false;
  recent.push(now);
  hits.set(key, recent);
  return true;
}
