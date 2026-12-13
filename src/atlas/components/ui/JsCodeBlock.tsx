import { Check, Copy, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';

interface JsCodeBlockProps {
  code: string;
  originalCode: string;
  running: boolean;
  onChange: (nextCode: string) => void;
  onRun: () => void;
  onReset: () => void;
}

export function JsCodeBlock({
  code,
  originalCode,
  running,
  onChange,
  onRun,
  onReset,
}: JsCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const isDirty = code !== originalCode;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="font-medium text-slate-800 dark:text-slate-100">Mã ví dụ trực tiếp (MWE)</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {isDirty ? 'Đã chỉnh sửa' : 'ESM Sandbox'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {isDirty && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Khôi phục</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
          </button>
          <button
            type="button"
            onClick={onRun}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
          >
            <Play className="h-3 w-3" />
            <span>{running ? 'Đang chạy...' : 'Chạy lại'}</span>
          </button>
        </div>
      </div>

      <label className="block">
        <span className="sr-only">Trình chỉnh sửa mã ví dụ JavaScript ESM</span>
        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          rows={Math.min(18, Math.max(7, code.split('\n').length + 1))}
          className="block w-full resize-y bg-slate-950 p-4 font-mono text-[12.5px] leading-relaxed text-slate-100 focus:outline-none"
        />
      </label>
    </div>
  );
}
