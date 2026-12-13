import { renderCanvas } from 'fastmechanicdynamics/canvas';
import { contrastRatio, isWcagAA } from 'fastmechanicdynamics/themes';
import type { CanvasLikeContext2D } from 'fastmechanicdynamics/types';
import { useEffect, useRef, useState } from 'react';
import type { RunnerTabId, SandboxRunResult } from '../../types/atlas';

interface JsLiveRunnerProps {
  result: SandboxRunResult | null;
  running: boolean;
}

const TABS: readonly { id: RunnerTabId; label: string }[] = [
  { id: 'svg', label: 'SVG' },
  { id: 'canvas', label: 'Canvas' },
  { id: 'metrics', label: 'Metrics' },
  { id: 'table', label: 'Table' },
  { id: 'swatches', label: 'Swatches' },
  { id: 'json', label: 'JSON' },
];

function chooseDefaultTab(res: SandboxRunResult | null): RunnerTabId {
  if (!res || !res.ok) return 'json';
  if (res.svg) return 'svg';
  if (res.swatches && res.swatches.length > 0) return 'swatches';
  if (res.table) return 'table';
  if (res.metrics && res.metrics.length > 0) return 'metrics';
  return 'json';
}

export function JsLiveRunner({ result, running }: JsLiveRunnerProps) {
  const [activeTab, setActiveTab] = useState<RunnerTabId>('svg');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setActiveTab(chooseDefaultTab(result));
  }, [result]);

  useEffect(() => {
    if (activeTab !== 'canvas' || !result?.scene || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
    canvas.width = Math.round(result.scene.width * dpr);
    canvas.height = Math.round(result.scene.height * dpr);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      renderCanvas(result.scene, ctx as unknown as CanvasLikeContext2D, { dpr });
    }
  }, [activeTab, result]);

  const tabHasContent = (id: RunnerTabId): boolean => {
    if (!result) return false;
    switch (id) {
      case 'svg':
        return Boolean(result.svg);
      case 'canvas':
        return Boolean(result.scene);
      case 'metrics':
        return Boolean(result.metrics && result.metrics.length > 0);
      case 'table':
        return Boolean(result.table);
      case 'swatches':
        return Boolean(result.swatches && result.swatches.length > 0);
      case 'json':
        return true;
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/70">
        <div role="tablist" aria-label="Chế độ xem kết quả" className="flex flex-wrap items-center gap-1">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const available = tabHasContent(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200 dark:bg-slate-800 dark:text-white dark:ring-slate-700'
                    : available
                      ? 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
          {running ? (
            <span className="text-blue-600 dark:text-blue-400">Đang thực thi...</span>
          ) : result ? (
            <>
              <span className={result.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                {result.ok ? 'Thành công' : 'Lỗi thực thi'}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-slate-500 dark:text-slate-400">{result.durationMs} ms</span>
            </>
          ) : null}
        </div>
      </div>

      {result && !result.ok && (
        <div className="border-b border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
          <div className="font-semibold">Lỗi trong Web Worker Sandbox</div>
          <pre className="mt-1 overflow-x-auto font-mono whitespace-pre-wrap">{result.error}</pre>
        </div>
      )}

      <div className="p-4" data-testid="live-runner-panel">
        {activeTab === 'svg' && (
          result?.svg ? (
            <div className="space-y-3">
              <div
                className="flex justify-center overflow-x-auto rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
                data-testid="svg-preview"
                dangerouslySetInnerHTML={{ __html: result.svg }}
              />
              {result.scene && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Lớp SceneIR ({result.scene.layers.length}):{' '}
                    <span className="font-mono text-slate-700 dark:text-slate-300">
                      {result.scene.layers.map((l) => l.id).join(', ')}
                    </span>
                  </span>
                  {result.scene.latexLabels.length > 0 && (
                    <span>
                      Nhãn KaTeX:{' '}
                      <span className="font-mono text-slate-700 dark:text-slate-300">
                        {result.scene.latexLabels.map((l) => l.latex).join(' · ')}
                      </span>
                    </span>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Ví dụ này không trả về đồ họa SVG. Hãy xem các tab Metrics, Table, Swatches hoặc JSON.
            </p>
          )
        )}

        {activeTab === 'canvas' && (
          result?.scene ? (
            <div className="flex flex-col items-center gap-2">
              <div className="overflow-x-auto rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <canvas
                  ref={canvasRef}
                  data-testid="canvas-preview"
                  style={{ width: `${result.scene.width}px`, height: `${result.scene.height}px` }}
                  className="block max-w-full"
                />
              </div>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                CanvasDriver · {result.scene.width} × {result.scene.height} px · theme: {result.scene.theme}
              </span>
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Ví dụ này không trả về đối tượng SceneIR cho CanvasDriver.
            </p>
          )
        )}

        {activeTab === 'metrics' && (
          result?.metrics && result.metrics.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {result.metrics.map((m, idx) => (
                <div
                  key={`${m.label}-${idx}`}
                  className="rounded-md border border-slate-200 bg-slate-50/70 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{m.label}</div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                      {m.value}
                    </span>
                    {m.unit && (
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{m.unit}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Không có thẻ chỉ số metrics riêng lẻ cho kết quả này.
            </p>
          )
        )}

        {activeTab === 'table' && (
          result?.table ? (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {result.table.title}
              </div>
              <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
                      {result.table.columns.map((col, idx) => (
                        <th key={idx} className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-300">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {result.table.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-3 py-2 font-mono tabular-nums text-slate-800 dark:text-slate-200 ${
                              typeof cell === 'number' ? 'text-right' : 'text-left'
                            }`}
                          >
                            {cell === null ? '—' : String(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Ví dụ này không xuất DataTable. Xem tab SVG, Metrics hoặc JSON.
            </p>
          )
        )}

        {activeTab === 'swatches' && (
          result?.swatches && result.swatches.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {result.swatches.map((t) => {
                const ratio = contrastRatio(t.slots.ink, t.slots.canvas);
                const pass = isWcagAA(t.slots.ink, t.slots.canvas);
                return (
                  <div
                    key={t.id}
                    className="rounded-md border border-slate-200 p-3 dark:border-slate-800"
                    style={{ backgroundColor: t.slots.canvas, color: t.slots.ink }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-xs font-semibold">{t.id}</span>
                      <span className="font-mono text-[11px] tabular-nums opacity-85">
                        {ratio}:1 · {pass ? 'WCAG AA' : 'Fail'}
                      </span>
                    </div>
                    <div className="mt-1 text-xs opacity-80">
                      {t.meta.name} · {t.meta.mode} · {t.meta.category}
                    </div>
                    <div className="mt-2.5 flex items-center gap-1.5">
                      {[t.slots.primary, t.slots.secondary, t.slots.accent, t.slots.highlight, t.slots.axis, t.slots.muted].map(
                        (hex, i) => (
                          <span
                            key={i}
                            title={hex}
                            className="h-5 w-7 rounded-xs border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ),
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Ví dụ này không trả về danh sách ThemeSpec swatches.
            </p>
          )
        )}

        {activeTab === 'json' && (
          <pre className="max-h-96 overflow-auto rounded-md bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-200">
            {result?.jsonText ?? '{}'}
          </pre>
        )}
      </div>
    </div>
  );
}
