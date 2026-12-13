import { useCallback, useEffect, useState } from 'react';
import { runInSandbox } from '../../runtime/workerRunner';
import type { JsApiItem, SandboxRunResult } from '../../types/atlas';
import { JsCodeBlock } from '../ui/JsCodeBlock';
import { JsLiveRunner } from '../ui/JsLiveRunner';

interface ApiDetailProps {
  item: JsApiItem;
  pillarName: string;
  groupName: string;
  onSelectApi: (id: string) => void;
}

export function ApiDetail({ item, pillarName, groupName, onSelectApi }: ApiDetailProps) {
  const [code, setCode] = useState<string>(item.exampleCode);
  const [running, setRunning] = useState<boolean>(false);
  const [result, setResult] = useState<SandboxRunResult | null>(null);

  const execute = useCallback(async (sourceCode: string) => {
    setRunning(true);
    const res = await runInSandbox(sourceCode, 5000);
    setResult(res);
    setRunning(false);
  }, []);

  useEffect(() => {
    setCode(item.exampleCode);
    void execute(item.exampleCode);
  }, [item.id, item.exampleCode, execute]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-7 lg:px-8">
      {/* Header */}
      <section className="space-y-2 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{pillarName}</span>
          <span aria-hidden="true">·</span>
          <span>{groupName}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-blue-700 dark:text-blue-400">
            fastmechanicdynamics{item.subpath === '.' ? '' : item.subpath.slice(1)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{item.kind}</span>
        </div>

        <h1 className="font-mono text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {item.name}
        </h1>
        <p className="text-base font-medium text-slate-700 dark:text-slate-200">{item.title}</p>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {item.summary} {item.definition}
        </p>
      </section>

      {/* Interactive Code & Live Runner */}
      <section className="space-y-4">
        <JsCodeBlock
          code={code}
          originalCode={item.exampleCode}
          running={running}
          onChange={setCode}
          onRun={() => void execute(code)}
          onReset={() => {
            setCode(item.exampleCode);
            void execute(item.exampleCode);
          }}
        />
        <JsLiveRunner result={result} running={running} />
      </section>

      {/* Signature & Parameters */}
      <section className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Chữ ký Hàm &amp; Hợp đồng Tham số
        </h2>

        <pre className="overflow-x-auto rounded-md border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
          {item.syntax.signature}
        </pre>

        {item.syntax.parameters.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
                  <th className="px-4 py-2.5 font-semibold text-slate-700 dark:text-slate-300">Tham số</th>
                  <th className="px-4 py-2.5 font-semibold text-slate-700 dark:text-slate-300">Kiểu TypeScript</th>
                  <th className="px-4 py-2.5 font-semibold text-slate-700 dark:text-slate-300">Bắt buộc</th>
                  <th className="px-4 py-2.5 font-semibold text-slate-700 dark:text-slate-300">Mô tả</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {item.syntax.parameters.map((param) => (
                  <tr key={param.name}>
                    <td className="px-4 py-2.5 font-mono font-medium text-slate-900 dark:text-slate-100">
                      {param.name}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-blue-700 dark:text-blue-400">{param.type}</td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">
                      {param.required ? 'Có' : 'Tùy chọn'}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{param.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Related APIs */}
      {item.relatedApis.length > 0 && (
        <section className="space-y-3 border-t border-slate-200 pt-6 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">API liên quan</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {item.relatedApis.map((rel) => (
              <button
                key={rel.name}
                type="button"
                disabled={!rel.targetId}
                onClick={() => rel.targetId && onSelectApi(rel.targetId)}
                className="flex flex-col rounded-lg border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-blue-500 disabled:cursor-default dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
              >
                <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {rel.name}
                </span>
                <span className="mt-1 text-xs text-slate-600 dark:text-slate-400">{rel.note}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
