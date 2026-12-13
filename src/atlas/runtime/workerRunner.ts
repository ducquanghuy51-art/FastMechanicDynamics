import type { JsApiItem, MweBatchReport, MweItemAudit, SandboxRunResult } from '../types/atlas';

interface PendingTask {
  resolve: (result: SandboxRunResult) => void;
  timer: ReturnType<typeof setTimeout>;
}

let workerInstance: Worker | null = null;
let nextRequestId = 1;
const pending = new Map<number, PendingTask>();

function resetWorker(): void {
  if (workerInstance) {
    workerInstance.terminate();
    workerInstance = null;
  }
  for (const [id, task] of pending.entries()) {
    clearTimeout(task.timer);
    task.resolve({
      ok: false,
      durationMs: 0,
      error: 'Worker terminated before completing execution.',
      logs: [],
      jsonText: '{"error":"Worker terminated"}',
    });
    pending.delete(id);
  }
}

function getWorker(): Worker {
  if (!workerInstance) {
    workerInstance = new Worker(new URL('./sandboxWorker.ts', import.meta.url), {
      type: 'module',
    });
    workerInstance.onmessage = (event: MessageEvent<{ id: number; result: SandboxRunResult }>) => {
      const { id, result } = event.data;
      const task = pending.get(id);
      if (task) {
        clearTimeout(task.timer);
        pending.delete(id);
        task.resolve(result);
      }
    };
    workerInstance.onerror = (event: ErrorEvent) => {
      const msg = event.message || 'Sandbox worker crashed.';
      for (const [id, task] of pending.entries()) {
        clearTimeout(task.timer);
        task.resolve({
          ok: false,
          durationMs: 0,
          error: msg,
          logs: [],
          jsonText: JSON.stringify({ error: msg }, null, 2),
        });
        pending.delete(id);
      }
      workerInstance = null;
    };
  }
  return workerInstance;
}

export function runInSandbox(code: string, timeoutMs = 4000): Promise<SandboxRunResult> {
  return new Promise((resolve) => {
    const id = nextRequestId;
    nextRequestId += 1;

    const timer = setTimeout(() => {
      pending.delete(id);
      resetWorker();
      resolve({
        ok: false,
        durationMs: timeoutMs,
        error: `Execution timed out after ${timeoutMs}ms.`,
        logs: [],
        jsonText: JSON.stringify({ error: `Timed out after ${timeoutMs}ms` }, null, 2),
      });
    }, timeoutMs);

    pending.set(id, { resolve, timer });
    const w = getWorker();
    w.postMessage({ id, code });
  });
}

export interface TaggedApiItem {
  item: JsApiItem;
  pillarName: string;
}

export async function runAllMwesInBrowser(
  entries: readonly TaggedApiItem[],
  onProgress?: (report: MweBatchReport) => void,
): Promise<MweBatchReport> {
  const started = performance.now();
  const results: MweItemAudit[] = [];
  let passed = 0;
  let failed = 0;

  onProgress?.({
    total: entries.length,
    passed: 0,
    failed: 0,
    durationMs: 0,
    running: true,
    completedCount: 0,
    results: [],
  });

  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (!entry) continue;
    const res = await runInSandbox(entry.item.exampleCode, 4000);
    if (res.ok) passed += 1;
    else failed += 1;

    results.push({
      id: entry.item.id,
      name: entry.item.name,
      subpath: entry.item.subpath,
      pillarName: entry.pillarName,
      ok: res.ok,
      durationMs: res.durationMs,
      hasSvg: Boolean(res.svg),
      hasScene: Boolean(res.scene),
      hasMetrics: Boolean(res.metrics && res.metrics.length > 0),
      ...(res.error !== undefined ? { error: res.error } : {}),
    });

    if (i % 4 === 0 || i === entries.length - 1) {
      onProgress?.({
        total: entries.length,
        passed,
        failed,
        durationMs: Number((performance.now() - started).toFixed(1)),
        running: i < entries.length - 1,
        completedCount: results.length,
        results: [...results],
      });
    }
  }

  return {
    total: entries.length,
    passed,
    failed,
    durationMs: Number((performance.now() - started).toFixed(1)),
    running: false,
    completedCount: results.length,
    results,
  };
}
