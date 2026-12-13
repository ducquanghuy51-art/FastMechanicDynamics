import { CheckCircle2, Menu, Moon, Play, Sun, XCircle } from 'lucide-react';
import type { UiTheme } from '../../hooks/useTheme';
import type { MweBatchReport } from '../../types/atlas';

interface TopBarProps {
  libraryName: string;
  pillarName?: string | undefined;
  apiName?: string | undefined;
  theme: UiTheme;
  onToggleTheme: () => void;
  onSelectHome: () => void;
  onOpenMobileSidebar: () => void;
  onRunAllMwes: () => void;
  batchReport: MweBatchReport | null;
}

export function TopBar({
  libraryName,
  pillarName,
  apiName,
  theme,
  onToggleTheme,
  onSelectHome,
  onOpenMobileSidebar,
  onRunAllMwes,
  batchReport,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95 lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Mở danh mục API"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={onSelectHome}
            className="shrink-0 font-semibold text-slate-900 transition-colors hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400 whitespace-nowrap"
          >
            JSAtlas
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={onSelectHome}
            className="truncate font-mono text-xs text-slate-700 transition-colors hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
          >
            {libraryName}
          </button>
          {pillarName && (
            <>
              <span aria-hidden="true" className="hidden md:inline">/</span>
              <span className="hidden truncate text-xs text-slate-500 dark:text-slate-400 md:inline">
                {pillarName}
              </span>
            </>
          )}
          {apiName && (
            <>
              <span aria-hidden="true">/</span>
              <span className="truncate font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                {apiName}
              </span>
            </>
          )}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {batchReport && !batchReport.running && (
          <button
            type="button"
            onClick={onSelectHome}
            className={`hidden items-center gap-1.5 text-xs font-mono tabular-nums sm:inline-flex ${
              batchReport.failed === 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {batchReport.failed === 0 ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <XCircle className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="whitespace-nowrap">
              {batchReport.passed}/{batchReport.total} đạt · {batchReport.failed} lỗi
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onRunAllMwes}
          disabled={batchReport?.running === true}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:gap-2 sm:px-3.5"
        >
          <Play className="h-3.5 w-3.5 shrink-0" />
          <span className="sm:hidden">
            {batchReport?.running
              ? `${batchReport.completedCount}/${batchReport.total}...`
              : 'Kiểm định MWE'}
          </span>
          <span className="hidden sm:inline">
            {batchReport?.running
              ? `Đang kiểm định (${batchReport.completedCount}/${batchReport.total})...`
              : 'Chạy kiểm định tất cả MWE'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
