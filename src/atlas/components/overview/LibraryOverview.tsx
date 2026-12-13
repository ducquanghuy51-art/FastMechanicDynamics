import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  createHarmonicOscillator,
  solveHarmonicMotion,
  solveInclinedPlane,
  solveProjectileMotion,
  solveStandingWave,
} from 'fastmechanicdynamics';
import {
  buildInclinedPlaneScene,
  buildPhaseCircleScene,
  buildProjectileScene,
  buildWaveScene,
} from 'fastmechanicdynamics/ir';
import { renderSvg } from 'fastmechanicdynamics/svg';
import type { JsLibrary, MweBatchReport } from '../../types/atlas';

interface LibraryOverviewProps {
  library: JsLibrary;
  batchReport: MweBatchReport | null;
  onSelectApi: (id: string) => void;
}

const SUBPATHS = [
  '.',
  './ir',
  './svg',
  './canvas',
  './themes',
  './errors',
  './serialization',
  './types',
] as const;

export function LibraryOverview({
  library,
  batchReport,
  onSelectApi,
}: LibraryOverviewProps) {
  const [auditFilter, setAuditFilter] = useState<'all' | 'failed' | 'svg'>('all');

  const featuredScenes = useMemo(() => {
    const incSvg = renderSvg(
      buildInclinedPlaneScene(
        solveInclinedPlane({ mass: 4, angleDeg: 30, muKinetic: 0.18, appliedForce: 34 }),
        { width: 420, height: 240, theme: 'sgk-vietnam' },
      ),
    );
    const projSvg = renderSvg(
      buildProjectileScene(solveProjectileMotion({ v0: 26, angleDeg: 45, queryTime: 0.7 }), {
        width: 420,
        height: 240,
        theme: 'sgk-vietnam',
      }),
    );
    const shmSvg = renderSvg(
      buildPhaseCircleScene(
        solveHarmonicMotion(createHarmonicOscillator('ov_shm', { amplitude: 0.1, omega: 2 * Math.PI, initialPhase: Math.PI / 6 }), {
          time: 0.12,
        }),
        { width: 420, height: 240, theme: 'sgk-vietnam' },
      ),
    );
    const waveSvg = renderSvg(
      buildWaveScene(solveStandingWave({ boundary: 'fixed-fixed', length: 1.5, waveSpeed: 30, harmonic: 3 }), {
        width: 420,
        height: 240,
        theme: 'sgk-vietnam',
      }),
    );
    return [
      { id: 'solveInclinedPlane', title: 'Mặt phẳng nghiêng & FBD', svg: incSvg },
      { id: 'solveProjectileMotion', title: 'Quỹ đạo ném xiên 2D', svg: projSvg },
      { id: 'solveHarmonicMotion', title: 'Đường tròn pha & SHM', svg: shmSvg },
      { id: 'solveStandingWave', title: 'Sóng dừng (Bụng & Nút)', svg: waveSvg },
    ];
  }, []);

  const filteredAudit = useMemo(() => {
    if (!batchReport) return [];
    if (auditFilter === 'failed') return batchReport.results.filter((r) => !r.ok);
    if (auditFilter === 'svg') return batchReport.results.filter((r) => r.hasSvg);
    return batchReport.results;
  }, [batchReport, auditFilter]);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-7 lg:px-8">
      {/* Header & Summary */}
      <section className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="max-w-3xl space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono font-medium text-blue-700 dark:text-blue-400">{library.packageName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">v{library.version}</span>
            <span aria-hidden="true">·</span>
            <span>Zero Dependencies</span>
            <span aria-hidden="true">·</span>
            <span>Pure TypeScript ESM</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-balance dark:text-white sm:text-3xl">
            {library.name} — Trung tâm Kiểm soát API &amp; Chạy thử MWE
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {library.description}
          </p>
        </div>
      </section>

      {/* Quantitative Overview Strip */}
      <section aria-label="Thông số gói thư viện" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Tổng số API có MWE</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {library.itemCount ?? 0}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Subpath Exports</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {SUBPATHS.length}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Theme chuẩn WCAG AA</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            12
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Mã ErrorCode chuẩn</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            12
          </div>
        </div>
      </section>

      {/* Live MWE Batch Verification Panel */}
      {batchReport && (
        <section
          aria-label="Kết quả kiểm định toàn bộ MWE"
          data-testid="mwe-batch-report"
          className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Báo cáo Kiểm định MWE trên Trình duyệt
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums ${
                  batchReport.failed === 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {batchReport.failed === 0 ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                <span>
                  {batchReport.passed}/{batchReport.total} passed · {batchReport.failed} failed ({batchReport.durationMs} ms)
                </span>
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-md bg-slate-100 p-0.5 dark:bg-slate-800">
              {(
                [
                  { id: 'all', label: `Tất cả (${batchReport.results.length})` },
                  { id: 'svg', label: `Có SVG/SceneIR (${batchReport.results.filter((r) => r.hasSvg).length})` },
                  { id: 'failed', label: `Lỗi (${batchReport.failed})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAuditFilter(tab.id)}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    auditFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto">
            {filteredAudit.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {auditFilter === 'failed'
                  ? 'Không có MWE nào gặp lỗi (0 failed).'
                  : 'Đang chờ kết quả thực thi...'}
              </div>
            ) : (
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950">
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-300">API</th>
                    <th className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-300">Subpath</th>
                    <th className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-300">Đầu ra</th>
                    <th className="px-4 py-2 text-right font-semibold text-slate-600 dark:text-slate-300">Thời gian</th>
                    <th className="px-4 py-2 text-right font-semibold text-slate-600 dark:text-slate-300">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredAudit.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2">
                        <button
                          type="button"
                          onClick={() => onSelectApi(row.id)}
                          className="font-mono font-medium text-blue-700 hover:underline dark:text-blue-400"
                        >
                          {row.name}
                        </button>
                      </td>
                      <td className="px-4 py-2 font-mono text-slate-500 dark:text-slate-400">{row.subpath}</td>
                      <td className="px-4 py-2 text-slate-600 dark:text-slate-300">
                        {[row.hasSvg && 'SVG', row.hasScene && 'Canvas/IR', row.hasMetrics && 'Metrics', 'JSON']
                          .filter(Boolean)
                          .join(' · ')}
                      </td>
                      <td className="px-4 py-2 text-right font-mono text-slate-500 tabular-nums dark:text-slate-400">
                        {row.durationMs} ms
                      </td>
                      <td className="px-4 py-2 text-right font-mono font-semibold">
                        {row.ok ? (
                          <span className="text-emerald-700 dark:text-emerald-400">PASS</span>
                        ) : (
                          <span className="text-rose-700 dark:text-rose-400" title={row.error}>
                            FAIL
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      {/* Live SceneIR Physics Showcase */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Minh họa Trực tiếp SceneIR Cơ học &amp; Sóng cơ
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Nhấn vào hình để mở mã nguồn và chạy thử trên Sandbox
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {featuredScenes.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectApi(card.id)}
              className="group overflow-hidden rounded-lg border border-slate-200 bg-white text-left transition-colors hover:border-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
            >
              <div
                className="flex justify-center border-b border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950"
                dangerouslySetInnerHTML={{ __html: card.svg }}
              />
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="text-sm font-medium text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                  {card.title}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                  <span>{card.id}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 7 Major Pillars Matrix */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          7 Trụ cột API chuẩn hệ sinh thái js-compute-packages
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {library.majorGroups.map((pillar) => {
            const count = pillar.groups.reduce((acc, g) => acc + g.items.length, 0);
            const firstItem = pillar.groups[0]?.items[0];
            return (
              <div
                key={pillar.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {pillar.name}
                    </h3>
                    <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {count} API
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    {pillar.groups.slice(0, 3).map((g, i) => (
                      <span key={g.id}>
                        {i > 0 && <span className="mr-2" aria-hidden="true">·</span>}
                        {g.name}
                      </span>
                    ))}
                  </div>
                  {firstItem && (
                    <button
                      type="button"
                      onClick={() => onSelectApi(firstItem.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 whitespace-nowrap"
                    >
                      <span>Mở ví dụ</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
