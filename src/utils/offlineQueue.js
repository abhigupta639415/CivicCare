// Offline report queue stored in localStorage so reports submitted without internet
// are automatically synced when connectivity returns.
const QUEUE_KEY = "civiccare_offline_queue";

export function getOfflineQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function enqueueReport(payload) {
  const queue = getOfflineQueue();
  const entry = {
    localId: `offline-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    queuedAt: new Date().toISOString(),
    payload,
  };
  queue.push(entry);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  window.dispatchEvent(new CustomEvent("civiccare:queue-updated", { detail: queue.length }));
  return entry;
}

export function removeQueuedReport(localId) {
  const next = getOfflineQueue().filter((item) => item.localId !== localId);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("civiccare:queue-updated", { detail: next.length }));
  return next;
}

export async function flushOfflineQueue(createIssueFn) {
  const queue = getOfflineQueue();
  if (!queue.length) return { synced: 0, remaining: 0 };

  let synced = 0;
  for (const item of queue) {
    try {
      await createIssueFn(item.payload);
      removeQueuedReport(item.localId);
      synced += 1;
    } catch (err) {
      if (err.isNetworkError || !navigator.onLine) break;
      // Drop permanently invalid payloads so the queue doesn't deadlock
      if (err.status && err.status >= 400 && err.status < 500) {
        removeQueuedReport(item.localId);
      }
    }
  }
  return { synced, remaining: getOfflineQueue().length };
}
