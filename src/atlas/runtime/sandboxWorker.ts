import type { DataTable, SceneIR, ThemeSpec } from 'fastmechanicdynamics/types';
import type { MetricEntry } from '../types/atlas';

type ModuleLoader = () => Promise<Record<string, unknown>>;

const MODULE_LOADERS: Record<string, ModuleLoader> = {
  fastmechanicdynamics: () => import('fastmechanicdynamics') as Promise<Record<string, unknown>>,
  'fastmechanicdynamics/ir': () => import('fastmechanicdynamics/ir') as Promise<Record<string, unknown>>,
  'fastmechanicdynamics/svg': () => import('fastmechanicdynamics/svg') as Promise<Record<string, unknown>>,
  'fastmechanicdynamics/canvas': () => import('fastmechanicdynamics/canvas') as Promise<Record<string, unknown>>,
  'fastmechanicdynamics/themes': () => import('fastmechanicdynamics/themes') as Promise<Record<string, unknown>>,
  'fastmechanicdynamics/errors': () => import('fastmechanicdynamics/errors') as Promise<Record<string, unknown>>,
  'fastmechanicdynamics/serialization': () =>
    import('fastmechanicdynamics/serialization') as Promise<Record<string, unknown>>,
  'fastmechanicdynamics/types': () => import('fastmechanicdynamics/types') as Promise<Record<string, unknown>>,
};

function safeJsonStringify(value: unknown): string {
  try {
    return JSON.stringify(
      value,
      (_key, v: unknown) => {
        if (typeof v === 'bigint') return `${v.toString()}n`;
        if (typeof v === 'number' && !Number.isFinite(v)) {
          return Number.isNaN(v) ? 'NaN' : v > 0 ? 'Infinity' : '-Infinity';
        }
        if (typeof v === 'function') return `[Function ${v.name || 'anonymous'}]`;
        return v;
      },
      2,
    );
  } catch (err) {
    return JSON.stringify({ serializationError: err instanceof Error ? err.message : String(err) }, null, 2);
  }
}

interface TransformResult {
  specifiers: string[];
  body: string;
}

function transformImports(rawCode: string): TransformResult {
  const specifiers = new Set<string>();
  const lines = rawCode.split('\n');
  const outLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^import\s+type\s+/.test(trimmed)) {
      // Strip pure TypeScript type-only imports at runtime
      continue;
    }

    const nsMatch = /^import\s+\*\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)\s+from\s+['"]([^'"]+)['"]\s*;?$/.exec(trimmed);
    if (nsMatch && nsMatch[1] && nsMatch[2]) {
      specifiers.add(nsMatch[2]);
      outLines.push(`const ${nsMatch[1]} = __modules[${JSON.stringify(nsMatch[2])}];`);
      continue;
    }

    const namedMatch = /^import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]\s*;?$/.exec(trimmed);
    if (namedMatch && namedMatch[1] && namedMatch[2]) {
      specifiers.add(namedMatch[2]);
      const bindings = namedMatch[1]
        .split(',')
        .map((part) => part.trim())
        .filter((part) => part.length > 0 && !part.startsWith('type '))
        .map((part) => part.replace(/\s+as\s+/, ': '))
        .join(', ');
      if (bindings.length > 0) {
        outLines.push(`const { ${bindings} } = __modules[${JSON.stringify(namedMatch[2])}];`);
      }
      continue;
    }

    outLines.push(line);
  }

  return { specifiers: [...specifiers], body: outLines.join('\n') };
}

function isSceneIR(val: unknown): val is SceneIR {
  return (
    typeof val === 'object' &&
    val !== null &&
    (val as Record<string, unknown>)['package'] === 'fastmechanicdynamics' &&
    (val as Record<string, unknown>)['version'] === '2.0' &&
    Array.isArray((val as Record<string, unknown>)['layers'])
  );
}

function isDataTable(val: unknown): val is DataTable {
  return (
    typeof val === 'object' &&
    val !== null &&
    (val as Record<string, unknown>)['kind'] === 'table' &&
    Array.isArray((val as Record<string, unknown>)['columns']) &&
    Array.isArray((val as Record<string, unknown>)['rows'])
  );
}

function isThemeSpec(val: unknown): val is ThemeSpec {
  return (
    typeof val === 'object' &&
    val !== null &&
    typeof (val as Record<string, unknown>)['id'] === 'string' &&
    typeof (val as Record<string, unknown>)['slots'] === 'object' &&
    (val as Record<string, unknown>)['slots'] !== null &&
    typeof (val as Record<string, unknown>)['meta'] === 'object'
  );
}

function extractMetricsFromObject(obj: unknown): MetricEntry[] {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    if (typeof obj === 'number' || typeof obj === 'string' || typeof obj === 'boolean') {
      return [{ label: 'Kết quả', value: String(obj) }];
    }
    return [];
  }
  const rec = obj as Record<string, unknown>;
  const entries: MetricEntry[] = [];
  for (const [k, v] of Object.entries(rec)) {
    if (k === 'svg' || k === 'scene' || k === 'table' || k === 'swatches' || k === 'samples' || k === 'trajectory' || k === 'profile' || k === 'envelope' || k === 'resonanceCurve' || k === 'layers' || k === 'latexLabels') {
      continue;
    }
    if (typeof v === 'number') {
      entries.push({
        label: k,
        value: Number.isFinite(v) ? (Math.abs(v) >= 1e5 || (Math.abs(v) > 0 && Math.abs(v) < 1e-3) ? v.toExponential(3) : Number(v.toFixed(4)).toString()) : String(v),
      });
    } else if (typeof v === 'boolean' || (typeof v === 'string' && v.length < 60 && !v.startsWith('<svg'))) {
      entries.push({ label: k, value: String(v) });
    }
    if (entries.length >= 12) break;
  }
  return entries;
}

interface WorkerRequest {
  id: number;
  code: string;
}

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor as new (
  ...args: string[]
) => (...fnArgs: unknown[]) => Promise<unknown>;

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, code } = event.data;
  const start = performance.now();
  const logs: string[] = [];

  try {
    const { specifiers, body } = transformImports(code);
    const loadedModules: Record<string, Record<string, unknown>> = {};

    for (const spec of specifiers) {
      const loader = MODULE_LOADERS[spec];
      if (!loader) {
        throw new Error(`Unsupported module specifier in sandbox: "${spec}"`);
      }
      loadedModules[spec] = await loader();
    }

    const sandboxConsole = {
      log: (...args: unknown[]) => {
        logs.push(args.map((a) => (typeof a === 'string' ? a : safeJsonStringify(a))).join(' '));
      },
      warn: (...args: unknown[]) => {
        logs.push(`[warn] ${args.map((a) => (typeof a === 'string' ? a : safeJsonStringify(a))).join(' ')}`);
      },
      error: (...args: unknown[]) => {
        logs.push(`[error] ${args.map((a) => (typeof a === 'string' ? a : safeJsonStringify(a))).join(' ')}`);
      },
    };

    const fn = new AsyncFunction('__modules', 'console', body);
    const output = await fn(loadedModules, sandboxConsole);

    let svg: string | undefined;
    let scene: SceneIR | undefined;
    let metrics: MetricEntry[] | undefined;
    let table: DataTable | undefined;
    let swatches: ThemeSpec[] | undefined;

    if (typeof output === 'string' && output.trim().startsWith('<svg')) {
      svg = output;
    } else if (isSceneIR(output)) {
      scene = output;
      const svgMod = await MODULE_LOADERS['fastmechanicdynamics/svg']!();
      const renderSvgFn = svgMod['renderSvg'] as ((s: SceneIR) => string) | undefined;
      if (renderSvgFn) svg = renderSvgFn(scene);
    } else if (isDataTable(output)) {
      table = output;
    } else if (isThemeSpec(output)) {
      swatches = [output];
    } else if (Array.isArray(output) && output.length > 0 && isThemeSpec(output[0])) {
      swatches = output as ThemeSpec[];
    } else if (typeof output === 'object' && output !== null) {
      const rec = output as Record<string, unknown>;
      if (typeof rec['svg'] === 'string') svg = rec['svg'];
      if (isSceneIR(rec['scene'])) {
        scene = rec['scene'];
        if (!svg) {
          const svgMod = await MODULE_LOADERS['fastmechanicdynamics/svg']!();
          const renderSvgFn = svgMod['renderSvg'] as ((s: SceneIR) => string) | undefined;
          if (renderSvgFn) svg = renderSvgFn(scene);
        }
      }
      if (isDataTable(rec['table'])) table = rec['table'];
      if (isThemeSpec(rec['theme'])) swatches = [rec['theme']];
      if (Array.isArray(rec['swatches']) && rec['swatches'].every(isThemeSpec)) {
        swatches = rec['swatches'] as ThemeSpec[];
      }
      if (Array.isArray(rec['metrics'])) {
        metrics = rec['metrics'] as MetricEntry[];
      } else {
        const extracted = extractMetricsFromObject(rec['result'] ?? rec['data'] ?? rec);
        if (extracted.length > 0) metrics = extracted;
      }
    } else {
      const extracted = extractMetricsFromObject(output);
      if (extracted.length > 0) metrics = extracted;
    }

    const durationMs = Number((performance.now() - start).toFixed(2));
    self.postMessage({
      id,
      result: {
        ok: true,
        durationMs,
        logs,
        svg,
        scene,
        metrics,
        table,
        swatches,
        jsonText: safeJsonStringify(output),
      },
    });
  } catch (err) {
    const durationMs = Number((performance.now() - start).toFixed(2));
    const message = err instanceof Error ? err.message : String(err);
    self.postMessage({
      id,
      result: {
        ok: false,
        durationMs,
        error: message,
        logs,
        jsonText: safeJsonStringify({ error: message }),
      },
    });
  }
};
