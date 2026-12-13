import { FastMechanicDynamicsError } from '../errors/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import { validateFinite, validateIdentifier, validatePositive } from '../internal/validation/index.js';
import { resolveTheme } from '../themes/index.js';
import type {
  ArcPrimitive,
  ArrowPrimitive,
  Bounds2D,
  CirclePrimitive,
  Identifier,
  LatexLabelEntry,
  LinePrimitive,
  PolylinePrimitive,
  RectPrimitive,
  SceneBuilderOptions,
  SceneIR,
  SceneLayer,
  ScenePrimitive,
  SceneStyle,
  TextPrimitive,
  ThemeId,
  Viewport,
} from '../types/index.js';

export function niceTicks(min: number, max: number, targetCount = 6): readonly number[] {
  const a = validateFinite(min, 'niceTicks', 'min');
  const b = validateFinite(max, 'niceTicks', 'max');
  const count = Math.max(2, Math.round(validatePositive(targetCount, 'niceTicks', 'targetCount')));
  if (Math.abs(b - a) < 1e-12) {
    return Object.freeze([a]);
  }
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const rawStep = (hi - lo) / count;
  const pow10 = 10 ** Math.floor(Math.log10(rawStep));
  const frac = rawStep / pow10;
  const niceFrac = frac <= 1.2 ? 1 : frac <= 2.5 ? 2 : frac <= 5.5 ? 5 : 10;
  const step = niceFrac * pow10;
  const start = Math.ceil(lo / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= hi + step * 1e-6 && ticks.length < 64; v += step) {
    const rounded = Math.abs(v) < step * 1e-9 ? 0 : Number(v.toPrecision(10));
    ticks.push(rounded);
  }
  return Object.freeze(ticks);
}

export function fitViewport(
  bounds: Bounds2D,
  options?: {
    readonly width?: number | undefined;
    readonly height?: number | undefined;
    readonly padding?: Partial<Viewport['padding']> | undefined;
  },
): Viewport {
  const width = options?.width !== undefined ? validatePositive(options.width, 'fitViewport', 'width') : 560;
  const height = options?.height !== undefined ? validatePositive(options.height, 'fitViewport', 'height') : 340;
  const pad = options?.padding;
  const x0 = validateFinite(bounds.x[0], 'fitViewport', 'bounds.x[0]');
  const x1 = validateFinite(bounds.x[1], 'fitViewport', 'bounds.x[1]');
  const y0 = validateFinite(bounds.y[0], 'fitViewport', 'bounds.y[0]');
  const y1 = validateFinite(bounds.y[1], 'fitViewport', 'bounds.y[1]');

  const safeX1 = Math.abs(x1 - x0) < 1e-9 ? x0 + 1 : x1;
  const safeY1 = Math.abs(y1 - y0) < 1e-9 ? y0 + 1 : y1;

  return deepFreeze({
    width,
    height,
    padding: {
      top: pad?.top ?? 28,
      right: pad?.right ?? 28,
      bottom: pad?.bottom ?? 40,
      left: pad?.left ?? 48,
    },
    bounds: {
      x: [Math.min(x0, safeX1), Math.max(x0, safeX1)] as const,
      y: [Math.min(y0, safeY1), Math.max(y0, safeY1)] as const,
    },
  });
}

export function toViewportPoint(
  point: readonly [number, number],
  viewport: Viewport,
): readonly [number, number] {
  const [wx, wy] = point;
  const [xMin, xMax] = viewport.bounds.x;
  const [yMin, yMax] = viewport.bounds.y;
  const innerW = Math.max(1, viewport.width - viewport.padding.left - viewport.padding.right);
  const innerH = Math.max(1, viewport.height - viewport.padding.top - viewport.padding.bottom);
  const sx = viewport.padding.left + ((wx - xMin) / (xMax - xMin)) * innerW;
  const sy = viewport.padding.top + ((yMax - wy) / (yMax - yMin)) * innerH;
  return Object.freeze([sx, sy] as const);
}

export function axesLayer(
  viewport: Viewport,
  themeId: ThemeId = 'sgk-vietnam',
  options?: {
    readonly grid?: boolean | undefined;
    readonly xLabel?: string | undefined;
    readonly yLabel?: string | undefined;
    readonly tickCount?: number | undefined;
  },
): SceneLayer {
  const theme = resolveTheme(themeId);
  const primitives: ScenePrimitive[] = [];
  const [xMin, xMax] = viewport.bounds.x;
  const [yMin, yMax] = viewport.bounds.y;
  const xTicks = niceTicks(xMin, xMax, options?.tickCount ?? 6);
  const yTicks = niceTicks(yMin, yMax, options?.tickCount ?? 5);

  if (options?.grid !== false) {
    xTicks.forEach((tx, idx) => {
      primitives.push({
        kind: 'line',
        id: `grid_x_${idx}`,
        from: [tx, yMin],
        to: [tx, yMax],
        style: { stroke: theme.slots.grid, strokeWidth: 1 },
      });
    });
    yTicks.forEach((ty, idx) => {
      primitives.push({
        kind: 'line',
        id: `grid_y_${idx}`,
        from: [xMin, ty],
        to: [xMax, ty],
        style: { stroke: theme.slots.grid, strokeWidth: 1 },
      });
    });
  }

  const xAxisY = yMin <= 0 && yMax >= 0 ? 0 : yMin;
  const yAxisX = xMin <= 0 && xMax >= 0 ? 0 : xMin;

  primitives.push({
    kind: 'arrow',
    id: 'axis_x',
    from: [xMin, xAxisY],
    to: [xMax, xAxisY],
    headSize: 7,
    style: { stroke: theme.slots.axis, strokeWidth: 1.4 },
  });
  primitives.push({
    kind: 'arrow',
    id: 'axis_y',
    from: [yAxisX, yMin],
    to: [yAxisX, yMax],
    headSize: 7,
    style: { stroke: theme.slots.axis, strokeWidth: 1.4 },
  });

  xTicks.forEach((tx, idx) => {
    primitives.push({
      kind: 'text',
      id: `tick_x_${idx}`,
      at: [tx, xAxisY],
      text: String(tx),
      dy: 14,
      style: { fill: theme.slots.muted, fontSize: 10, textAnchor: 'middle' },
    });
  });

  yTicks.forEach((ty, idx) => {
    if (Math.abs(ty - xAxisY) < 1e-9 && Math.abs(yAxisX - xMin) > 1e-9) return;
    primitives.push({
      kind: 'text',
      id: `tick_y_${idx}`,
      at: [yAxisX, ty],
      text: String(ty),
      dx: -8,
      dy: 3,
      style: { fill: theme.slots.muted, fontSize: 10, textAnchor: 'end' },
    });
  });

  if (options?.xLabel) {
    primitives.push({
      kind: 'text',
      id: 'axis_x_label',
      at: [xMax, xAxisY],
      text: options.xLabel,
      dx: -4,
      dy: -8,
      style: { fill: theme.slots.ink, fontSize: 11, fontWeight: 600, textAnchor: 'end' },
    });
  }
  if (options?.yLabel) {
    primitives.push({
      kind: 'text',
      id: 'axis_y_label',
      at: [yAxisX, yMax],
      text: options.yLabel,
      dx: 10,
      dy: 8,
      style: { fill: theme.slots.ink, fontSize: 11, fontWeight: 600, textAnchor: 'start' },
    });
  }

  return deepFreeze({
    id: 'axes',
    label: 'Hệ trục & Lưới tọa độ',
    visible: true,
    primitives,
  });
}

export interface LegendItem {
  readonly label: string;
  readonly color: string;
  readonly dash?: readonly number[] | undefined;
}

export function legendLayer(
  items: readonly LegendItem[],
  viewport: Viewport,
  themeId: ThemeId = 'sgk-vietnam',
): SceneLayer {
  const theme = resolveTheme(themeId);
  const [xMin, xMax] = viewport.bounds.x;
  const [yMin, yMax] = viewport.bounds.y;
  const dx = xMax - xMin;
  const dy = yMax - yMin;

  const primitives: ScenePrimitive[] = [];
  items.forEach((item, idx) => {
    const yPos = yMax - dy * (0.06 + idx * 0.085);
    const xStart = xMax - dx * 0.28;
    const xEnd = xMax - dx * 0.21;
    primitives.push({
      kind: 'line',
      id: `legend_line_${idx}`,
      from: [xStart, yPos],
      to: [xEnd, yPos],
      style: { stroke: item.color, strokeWidth: 2.5, dash: item.dash },
    });
    primitives.push({
      kind: 'text',
      id: `legend_text_${idx}`,
      at: [xEnd, yPos],
      text: item.label,
      dx: 6,
      dy: 3,
      style: { fill: theme.slots.ink, fontSize: 11, textAnchor: 'start' },
    });
  });

  return deepFreeze({
    id: 'legend',
    label: 'Chú giải',
    visible: true,
    primitives,
  });
}

function collectLatexLabels(layers: readonly SceneLayer[]): readonly LatexLabelEntry[] {
  const out: LatexLabelEntry[] = [];
  for (const layer of layers) {
    for (const prim of layer.primitives) {
      if (prim.kind === 'text' && prim.latex) {
        out.push({
          id: prim.id,
          layerId: layer.id,
          at: prim.at,
          text: prim.text,
          latex: prim.latex,
        });
      }
    }
  }
  return Object.freeze(out);
}

export function getSceneLatexLabels(scene: SceneIR): readonly LatexLabelEntry[] {
  if (scene.package !== 'fastmechanicdynamics') {
    throw new FastMechanicDynamicsError('WRONG_KIND', 'getSceneLatexLabels', 'Expected fastmechanicdynamics SceneIR.');
  }
  return scene.latexLabels;
}

export interface HitTestMatch {
  readonly layerId: Identifier;
  readonly primitiveId: Identifier;
  readonly kind: ScenePrimitive['kind'];
  readonly distancePx: number;
}

function pointToSegmentDistance(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-12) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function hitTestScene(
  scene: SceneIR,
  pixelPoint: readonly [number, number],
  radiusPx = 10,
): readonly HitTestMatch[] {
  const [px, py] = pixelPoint;
  const tol = validatePositive(radiusPx, 'hitTestScene', 'radiusPx');
  const matches: HitTestMatch[] = [];

  for (const layer of scene.layers) {
    if (layer.visible === false) continue;
    for (const prim of layer.primitives) {
      let dist = Number.POSITIVE_INFINITY;
      if (prim.kind === 'line' || prim.kind === 'arrow') {
        const [x1, y1] = toViewportPoint(prim.from, scene.viewport);
        const [x2, y2] = toViewportPoint(prim.to, scene.viewport);
        dist = pointToSegmentDistance(px, py, x1, y1, x2, y2);
      } else if (prim.kind === 'circle' || prim.kind === 'arc') {
        const [cx, cy] = toViewportPoint(prim.center, scene.viewport);
        dist = Math.hypot(px - cx, py - cy);
      } else if (prim.kind === 'text') {
        const [tx, ty] = toViewportPoint(prim.at, scene.viewport);
        dist = Math.hypot(px - (tx + (prim.dx ?? 0)), py - (ty + (prim.dy ?? 0)));
      } else if (prim.kind === 'rect') {
        const [rx, ry] = toViewportPoint([prim.x, prim.y], scene.viewport);
        dist = Math.hypot(px - rx, py - ry);
      } else if (prim.kind === 'polyline') {
        for (let i = 1; i < prim.points.length; i += 1) {
          const pA = prim.points[i - 1];
          const pB = prim.points[i];
          if (!pA || !pB) continue;
          const [x1, y1] = toViewportPoint(pA, scene.viewport);
          const [x2, y2] = toViewportPoint(pB, scene.viewport);
          dist = Math.min(dist, pointToSegmentDistance(px, py, x1, y1, x2, y2));
        }
      }
      if (dist <= tol) {
        matches.push({ layerId: layer.id, primitiveId: prim.id, kind: prim.kind, distancePx: dist });
      }
    }
  }

  matches.sort((a, b) => a.distancePx - b.distancePx);
  return deepFreeze(matches);
}

export interface SceneBuilder {
  setViewport(bounds: Bounds2D): SceneBuilder;
  addLayer(layer: SceneLayer): SceneBuilder;
  addLine(input: Omit<LinePrimitive, 'kind'>): SceneBuilder;
  addArrow(input: Omit<ArrowPrimitive, 'kind'>): SceneBuilder;
  addPolyline(input: Omit<PolylinePrimitive, 'kind'>): SceneBuilder;
  addCircle(input: Omit<CirclePrimitive, 'kind'>): SceneBuilder;
  addRect(input: Omit<RectPrimitive, 'kind'>): SceneBuilder;
  addArc(input: Omit<ArcPrimitive, 'kind'>): SceneBuilder;
  addText(input: Omit<TextPrimitive, 'kind'>): SceneBuilder;
  build(): SceneIR;
}

export function createSceneBuilder(options?: SceneBuilderOptions): SceneBuilder {
  const width = options?.width ?? 560;
  const height = options?.height ?? 340;
  const themeId: ThemeId = options?.theme ?? 'sgk-vietnam';
  const showAxes = options?.showAxes ?? false;
  const showGrid = options?.grid ?? false;
  let bounds: Bounds2D = { x: [-5, 5], y: [-3, 3] };

  const layers: SceneLayer[] = [];
  const defaultPrimitives: ScenePrimitive[] = [];

  const builder: SceneBuilder = {
    setViewport(nextBounds: Bounds2D) {
      bounds = nextBounds;
      return builder;
    },
    addLayer(layer: SceneLayer) {
      validateIdentifier(layer.id, 'createSceneBuilder.addLayer', 'layer.id');
      layers.push(layer);
      return builder;
    },
    addLine(input) {
      defaultPrimitives.push({ kind: 'line', ...input });
      return builder;
    },
    addArrow(input) {
      defaultPrimitives.push({ kind: 'arrow', ...input });
      return builder;
    },
    addPolyline(input) {
      defaultPrimitives.push({ kind: 'polyline', ...input });
      return builder;
    },
    addCircle(input) {
      defaultPrimitives.push({ kind: 'circle', ...input });
      return builder;
    },
    addRect(input) {
      defaultPrimitives.push({ kind: 'rect', ...input });
      return builder;
    },
    addArc(input) {
      defaultPrimitives.push({ kind: 'arc', ...input });
      return builder;
    },
    addText(input) {
      defaultPrimitives.push({ kind: 'text', ...input });
      return builder;
    },
    build(): SceneIR {
      const viewport = fitViewport(bounds, { width, height, padding: options?.padding });
      const finalLayers: SceneLayer[] = [];
      if (showAxes || showGrid) {
        finalLayers.push(
          axesLayer(viewport, themeId, {
            grid: showGrid,
            xLabel: options?.xLabel,
            yLabel: options?.yLabel,
          }),
        );
      }
      finalLayers.push(...layers);
      if (defaultPrimitives.length > 0) {
        finalLayers.push({
          id: 'main',
          label: 'Đối tượng chính',
          visible: true,
          primitives: defaultPrimitives,
        });
      }
      return deepFreeze({
        version: '2.0' as const,
        package: 'fastmechanicdynamics' as const,
        width,
        height,
        theme: themeId,
        viewport,
        layers: finalLayers,
        latexLabels: collectLatexLabels(finalLayers),
        title: options?.title,
      });
    },
  };

  return builder;
}

export function buildScene(
  layers: readonly SceneLayer[],
  options?: {
    readonly width?: number | undefined;
    readonly height?: number | undefined;
    readonly theme?: ThemeId | undefined;
    readonly bounds?: Bounds2D | undefined;
    readonly title?: string | undefined;
    readonly padding?: Partial<Viewport['padding']> | undefined;
  },
): SceneIR {
  const width = options?.width ?? 560;
  const height = options?.height ?? 340;
  const themeId: ThemeId = options?.theme ?? 'sgk-vietnam';
  const viewport = fitViewport(options?.bounds ?? { x: [-5, 5], y: [-3, 3] }, {
    width,
    height,
    padding: options?.padding,
  });

  return deepFreeze({
    version: '2.0' as const,
    package: 'fastmechanicdynamics' as const,
    width,
    height,
    theme: themeId,
    viewport,
    layers: [...layers],
    latexLabels: collectLatexLabels(layers),
    title: options?.title,
  });
}

export function forceColor(
  forceType: string,
  themeId: ThemeId,
): string {
  const theme = resolveTheme(themeId);
  switch (forceType) {
    case 'gravity':
      return theme.slots.secondary;
    case 'normal':
      return theme.slots.accent;
    case 'friction':
      return theme.slots.highlight;
    case 'tension':
    case 'elastic':
      return theme.slots.series[4] ?? theme.slots.primary;
    case 'net':
      return theme.slots.ink;
    default:
      return theme.slots.primary;
  }
}

export type { SceneStyle };
