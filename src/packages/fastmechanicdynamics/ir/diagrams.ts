import { resolveTheme } from '../themes/index.js';
import { axesLayer, createSceneBuilder, forceColor, legendLayer } from './core.js';
import type {
  Collision1DResult,
  ForceVectorEntity,
  HarmonicMotionResult,
  InclinedPlaneResult,
  MechanicalWaveResult,
  ProjectileMotionResult,
  PulleySystemResult,
  SceneIR,
  ScenePrimitive,
  StandingWaveResult,
  ThemeId,
} from '../types/index.js';

export interface DiagramOptions {
  readonly width?: number | undefined;
  readonly height?: number | undefined;
  readonly theme?: ThemeId | undefined;
  readonly title?: string | undefined;
}

export function buildFreeBodyScene(
  forces: readonly ForceVectorEntity[],
  options?: DiagramOptions & { readonly showSurface?: boolean | undefined; readonly bodyLabel?: string | undefined },
): SceneIR {
  const themeId: ThemeId = options?.theme ?? 'sgk-vietnam';
  const theme = resolveTheme(themeId);
  const maxMag = Math.max(1, ...forces.map((f) => f.magnitude));
  const scale = 2.6 / maxMag;

  const surfacePrimitives: ScenePrimitive[] = [];
  if (options?.showSurface !== false) {
    surfacePrimitives.push({
      kind: 'line',
      id: 'ground_line',
      from: [-4.2, -0.55],
      to: [4.2, -0.55],
      style: { stroke: theme.slots.axis, strokeWidth: 2 },
    });
    for (let x = -4; x <= 4; x += 0.5) {
      surfacePrimitives.push({
        kind: 'line',
        id: `hatch_${Math.round((x + 5) * 10)}`,
        from: [x, -0.55],
        to: [x - 0.22, -0.85],
        style: { stroke: theme.slots.muted, strokeWidth: 1 },
      });
    }
  }

  const bodyPrimitives: ScenePrimitive[] = [
    {
      kind: 'rect',
      id: 'body_block',
      x: 0,
      y: 0,
      width: 1.4,
      height: 1.0,
      style: { fill: theme.slots.grid, stroke: theme.slots.ink, strokeWidth: 1.8 },
    },
    {
      kind: 'circle',
      id: 'body_com',
      center: [0, 0],
      radius: 3.5,
      radiusInPixels: true,
      style: { fill: theme.slots.ink, stroke: theme.slots.ink },
    },
    {
      kind: 'text',
      id: 'body_label',
      at: [0.42, 0.25],
      text: options?.bodyLabel ?? 'm',
      latex: 'm',
      style: { fill: theme.slots.ink, fontSize: 12, fontWeight: 600, textAnchor: 'middle' },
    },
  ];

  const forcePrimitives: ScenePrimitive[] = [];
  const labelPrimitives: ScenePrimitive[] = [];

  forces.forEach((f, idx) => {
    const ex = f.components.x * scale;
    const ey = f.components.y * scale;
    const color = forceColor(f.forceType, themeId);
    forcePrimitives.push({
      kind: 'arrow',
      id: `vec_${f.id}_${idx}`,
      from: [0, 0],
      to: [ex, ey],
      headSize: 9,
      style: { stroke: color, strokeWidth: 2.4 },
    });
    const nudgeX = ex >= 0 ? 8 : -8;
    const nudgeY = ey >= 0 ? -8 : 14;
    labelPrimitives.push({
      kind: 'text',
      id: `lbl_${f.id}_${idx}`,
      at: [ex, ey],
      text: `${f.label} (${f.magnitude.toFixed(1)} N)`,
      latex: f.latex,
      dx: nudgeX,
      dy: nudgeY,
      style: { fill: color, fontSize: 11, fontWeight: 600, textAnchor: ex >= 0 ? 'start' : 'end' },
    });
  });

  return createSceneBuilder({
    width: options?.width ?? 560,
    height: options?.height ?? 340,
    theme: themeId,
    title: options?.title ?? 'Sơ đồ phân tích lực (Free Body Diagram)',
  })
    .setViewport({ x: [-4.6, 4.6], y: [-3.4, 3.4] })
    .addLayer({ id: 'surface', label: 'Mặt phẳng tựa', visible: true, primitives: surfacePrimitives })
    .addLayer({ id: 'body', label: 'Vật khảo sát', visible: true, primitives: bodyPrimitives })
    .addLayer({ id: 'forces', label: 'Các vector lực', visible: true, primitives: forcePrimitives })
    .addLayer({ id: 'annotations', label: 'Nhãn lực & KaTeX', visible: true, primitives: labelPrimitives })
    .build();
}

export function buildInclinedPlaneScene(
  result: InclinedPlaneResult,
  options?: DiagramOptions,
): SceneIR {
  const themeId: ThemeId = options?.theme ?? 'sgk-vietnam';
  const theme = resolveTheme(themeId);
  const a = result.angleRad;
  const rampLen = 6.2;
  const baseX = rampLen * Math.cos(a);
  const topY = rampLen * Math.sin(a);

  // Block center halfway up the slope
  const midS = rampLen * 0.52;
  const bx = midS * Math.cos(a) - 0.42 * Math.sin(a);
  const by = midS * Math.sin(a) + 0.42 * Math.cos(a);

  const maxF = Math.max(1, result.weight, result.normalForce, Math.abs(result.appliedForce));
  const fScale = 1.9 / maxF;

  const rampLayer: ScenePrimitive[] = [
    {
      kind: 'polyline',
      id: 'ramp_triangle',
      points: [
        [0, 0],
        [baseX, 0],
        [baseX, topY],
        [0, 0],
      ],
      closed: true,
      style: { fill: theme.slots.grid, stroke: theme.slots.axis, strokeWidth: 2, opacity: 0.7 },
    },
    {
      kind: 'arc',
      id: 'incline_angle_arc',
      center: [0, 0],
      radius: 1.0,
      startAngleRad: 0,
      endAngleRad: a,
      style: { stroke: theme.slots.ink, strokeWidth: 1.4 },
    },
    {
      kind: 'text',
      id: 'angle_label',
      at: [1.35 * Math.cos(a / 2), 1.35 * Math.sin(a / 2)],
      text: `α = ${result.angleDeg.toFixed(0)}°`,
      latex: `\\alpha = ${result.angleDeg.toFixed(0)}^\\circ`,
      style: { fill: theme.slots.ink, fontSize: 11, fontWeight: 600, textAnchor: 'start' },
    },
  ];

  const blockLayer: ScenePrimitive[] = [
    {
      kind: 'rect',
      id: 'incline_block',
      x: bx,
      y: by,
      width: 1.05,
      height: 0.75,
      rotationDeg: result.angleDeg,
      style: { fill: theme.slots.canvas, stroke: theme.slots.ink, strokeWidth: 2 },
    },
    {
      kind: 'circle',
      id: 'block_center',
      center: [bx, by],
      radius: 3,
      radiusInPixels: true,
      style: { fill: theme.slots.ink },
    },
  ];

  const forceLayer: ScenePrimitive[] = [];
  // Weight P straight down
  const pLen = result.weight * fScale;
  forceLayer.push({
    kind: 'arrow',
    id: 'vec_P',
    from: [bx, by],
    to: [bx, by - pLen],
    headSize: 8,
    style: { stroke: theme.slots.secondary, strokeWidth: 2.3 },
  });
  forceLayer.push({
    kind: 'text',
    id: 'lbl_P',
    at: [bx, by - pLen],
    text: `P = ${result.weight.toFixed(1)} N`,
    latex: '\\vec{P}',
    dx: 8,
    dy: 4,
    style: { fill: theme.slots.secondary, fontSize: 11, fontWeight: 600, textAnchor: 'start' },
  });

  // Decomposed Px, Py dashed
  const pxLen = result.weightParallel * fScale;
  const pyLen = result.weightPerpendicular * fScale;
  forceLayer.push({
    kind: 'line',
    id: 'vec_Px',
    from: [bx, by],
    to: [bx - pxLen * Math.cos(a), by - pxLen * Math.sin(a)],
    style: { stroke: theme.slots.secondary, strokeWidth: 1.5, dash: [4, 3] },
  });
  forceLayer.push({
    kind: 'line',
    id: 'vec_Py',
    from: [bx, by],
    to: [bx + pyLen * Math.sin(a), by - pyLen * Math.cos(a)],
    style: { stroke: theme.slots.secondary, strokeWidth: 1.5, dash: [4, 3] },
  });

  // Normal N perpendicular to slope
  const nLen = result.normalForce * fScale;
  const nx = bx - nLen * Math.sin(a);
  const ny = by + nLen * Math.cos(a);
  forceLayer.push({
    kind: 'arrow',
    id: 'vec_N',
    from: [bx, by],
    to: [nx, ny],
    headSize: 8,
    style: { stroke: theme.slots.accent, strokeWidth: 2.3 },
  });
  forceLayer.push({
    kind: 'text',
    id: 'lbl_N',
    at: [nx, ny],
    text: `N = ${result.normalForce.toFixed(1)} N`,
    latex: '\\vec{N}',
    dx: -6,
    dy: -6,
    style: { fill: theme.slots.accent, fontSize: 11, fontWeight: 600, textAnchor: 'end' },
  });

  // Friction F_ms along slope
  if (Math.abs(result.actualFriction) > 1e-3) {
    const fLen = result.actualFriction * fScale;
    const fx = bx + fLen * Math.cos(a);
    const fy = by + fLen * Math.sin(a);
    const isDownSlope = result.actualFriction < 0;
    forceLayer.push({
      kind: 'arrow',
      id: 'vec_Fms',
      from: [bx, by],
      to: [fx, fy],
      headSize: 8,
      style: { stroke: theme.slots.highlight, strokeWidth: 2.2 },
    });
    forceLayer.push({
      kind: 'text',
      id: 'lbl_Fms',
      at: [fx, fy],
      text: `F_ms = ${Math.abs(result.actualFriction).toFixed(1)} N`,
      latex: '\\vec{F}_{\\text{ms}}',
      dx: isDownSlope ? -8 : 8,
      dy: isDownSlope ? 14 : 14,
      style: {
        fill: theme.slots.highlight,
        fontSize: 11,
        fontWeight: 600,
        textAnchor: isDownSlope ? 'end' : 'start',
      },
    });
  }

  // Applied force if present
  if (Math.abs(result.appliedForce) > 1e-3) {
    const pullAngle = a + (result.pullAngleDeg * Math.PI) / 180;
    const apLen = result.appliedForce * fScale;
    const ax = bx + apLen * Math.cos(pullAngle);
    const ay = by + apLen * Math.sin(pullAngle);
    forceLayer.push({
      kind: 'arrow',
      id: 'vec_F',
      from: [bx, by],
      to: [ax, ay],
      headSize: 8,
      style: { stroke: theme.slots.primary, strokeWidth: 2.4 },
    });
    forceLayer.push({
      kind: 'text',
      id: 'lbl_F',
      at: [ax, ay],
      text: `F = ${result.appliedForce.toFixed(1)} N`,
      latex: '\\vec{F}',
      dx: 6,
      dy: -10,
      style: { fill: theme.slots.primary, fontSize: 11, fontWeight: 600, textAnchor: 'middle' },
    });
  }

  const infoLayer: ScenePrimitive[] = [
    {
      kind: 'text',
      id: 'motion_summary',
      at: [0.0, Math.max(topY + 1.15, 3.7)],
      text: `a = ${result.acceleration.toFixed(2)} m/s²  (${result.motionState})`,
      latex: `a = ${result.acceleration.toFixed(2)}\\,\\text{m/s}^2`,
      style: { fill: theme.slots.ink, fontSize: 12, fontWeight: 600, textAnchor: 'start' },
    },
  ];

  return createSceneBuilder({
    width: options?.width ?? 560,
    height: options?.height ?? 340,
    theme: themeId,
    title: options?.title ?? 'Mặt phẳng nghiêng & Phân tích lực',
  })
    .setViewport({ x: [-1.4, baseX + 2.4], y: [-1.25, Math.max(topY + 1.85, 4.35)] })
    .addLayer({ id: 'ramp', label: 'Mặt phẳng nghiêng', visible: true, primitives: rampLayer })
    .addLayer({ id: 'block', label: 'Vật khối lượng m', visible: true, primitives: blockLayer })
    .addLayer({ id: 'forces', label: 'Các lực tác dụng', visible: true, primitives: forceLayer })
    .addLayer({ id: 'summary', label: 'Kết quả gia tốc', visible: true, primitives: infoLayer })
    .build();
}

export function buildPulleyScene(result: PulleySystemResult, options?: DiagramOptions): SceneIR {
  const themeId: ThemeId = options?.theme ?? 'sgk-vietnam';
  const theme = resolveTheme(themeId);

  const supportPrims: ScenePrimitive[] = [
    {
      kind: 'line',
      id: 'ceiling',
      from: [-3.5, 3.4],
      to: [3.5, 3.4],
      style: { stroke: theme.slots.axis, strokeWidth: 2.5 },
    },
    {
      kind: 'line',
      id: 'hanger',
      from: [0, 3.4],
      to: [0, 2.3],
      style: { stroke: theme.slots.axis, strokeWidth: 2 },
    },
    {
      kind: 'circle',
      id: 'pulley_wheel',
      center: [0, 2.3],
      radius: 0.65,
      style: { fill: theme.slots.grid, stroke: theme.slots.ink, strokeWidth: 2 },
    },
    {
      kind: 'circle',
      id: 'pulley_axle',
      center: [0, 2.3],
      radius: 3.5,
      radiusInPixels: true,
      style: { fill: theme.slots.ink },
    },
  ];

  const ropeAndMasses: ScenePrimitive[] = [
    {
      kind: 'line',
      id: 'rope_left',
      from: [-0.65, 2.3],
      to: [-0.65, 0.1],
      style: { stroke: theme.slots.muted, strokeWidth: 1.8 },
    },
    {
      kind: 'line',
      id: 'rope_right',
      from: [0.65, 2.3],
      to: [0.65, -0.7],
      style: { stroke: theme.slots.muted, strokeWidth: 1.8 },
    },
    {
      kind: 'rect',
      id: 'mass_1',
      x: -0.65,
      y: -0.3,
      width: 0.9,
      height: 0.8,
      style: { fill: theme.slots.canvas, stroke: theme.slots.primary, strokeWidth: 2 },
    },
    {
      kind: 'text',
      id: 'lbl_m1',
      at: [-0.65, -0.3],
      text: `m₁=${result.m1}kg`,
      latex: `m_1 = ${result.m1}\\,\\text{kg}`,
      dy: 4,
      style: { fill: theme.slots.ink, fontSize: 10, fontWeight: 600, textAnchor: 'middle' },
    },
    {
      kind: 'rect',
      id: 'mass_2',
      x: 0.65,
      y: -1.15,
      width: 1.05,
      height: 0.9,
      style: { fill: theme.slots.canvas, stroke: theme.slots.secondary, strokeWidth: 2 },
    },
    {
      kind: 'text',
      id: 'lbl_m2',
      at: [0.65, -1.15],
      text: `m₂=${result.m2}kg`,
      latex: `m_2 = ${result.m2}\\,\\text{kg}`,
      dy: 4,
      style: { fill: theme.slots.ink, fontSize: 10, fontWeight: 600, textAnchor: 'middle' },
    },
  ];

  const vectorPrims: ScenePrimitive[] = [
    {
      kind: 'arrow',
      id: 'T1_vec',
      from: [-0.65, 0.1],
      to: [-0.65, 1.35],
      headSize: 7,
      style: { stroke: theme.slots.accent, strokeWidth: 2.2 },
    },
    {
      kind: 'text',
      id: 'T1_lbl',
      at: [-0.65, 1.35],
      text: `T = ${result.tension.toFixed(1)} N`,
      latex: '\\vec{T}',
      dx: -8,
      dy: 4,
      style: { fill: theme.slots.accent, fontSize: 11, fontWeight: 600, textAnchor: 'end' },
    },
    {
      kind: 'arrow',
      id: 'T2_vec',
      from: [0.65, -0.7],
      to: [0.65, 0.55],
      headSize: 7,
      style: { stroke: theme.slots.accent, strokeWidth: 2.2 },
    },
    {
      kind: 'arrow',
      id: 'P1_vec',
      from: [-0.65, -0.7],
      to: [-0.65, -1.85],
      headSize: 7,
      style: { stroke: theme.slots.primary, strokeWidth: 2.2 },
    },
    {
      kind: 'arrow',
      id: 'P2_vec',
      from: [0.65, -1.6],
      to: [0.65, -2.85],
      headSize: 7,
      style: { stroke: theme.slots.secondary, strokeWidth: 2.2 },
    },
    {
      kind: 'text',
      id: 'pulley_summary',
      at: [-3.3, -2.8],
      text: `Chế độ: ${result.mode} | a = ${result.acceleration.toFixed(2)} m/s² | T = ${result.tension.toFixed(2)} N`,
      latex: `a = ${result.acceleration.toFixed(2)}\\,\\text{m/s}^2,\\; T = ${result.tension.toFixed(2)}\\,\\text{N}`,
      style: { fill: theme.slots.ink, fontSize: 11, fontWeight: 600, textAnchor: 'start' },
    },
  ];

  return createSceneBuilder({
    width: options?.width ?? 560,
    height: options?.height ?? 340,
    theme: themeId,
    title: options?.title ?? 'Hệ ròng rọc & Lực căng dây',
  })
    .setViewport({ x: [-3.8, 3.8], y: [-3.3, 3.9] })
    .addLayer({ id: 'support', label: 'Giá treo & Ròng rọc', visible: true, primitives: supportPrims })
    .addLayer({ id: 'masses', label: 'Dây & Các vật nặng', visible: true, primitives: ropeAndMasses })
    .addLayer({ id: 'forces', label: 'Lực căng dây & Trọng lực', visible: true, primitives: vectorPrims })
    .build();
}

export function buildProjectileScene(
  result: ProjectileMotionResult,
  options?: DiagramOptions,
): SceneIR {
  const themeId: ThemeId = options?.theme ?? 'sgk-vietnam';
  const theme = resolveTheme(themeId);
  const maxX = Math.max(1, result.range * 1.18);
  const maxY = Math.max(1, result.maxHeight * 1.32);

  const curvePoints = result.trajectory.map((p) => [p.x, p.y] as const);
  const q = result.stateAtQueryTime;
  const xApex = result.vx0 * result.timeToApex;
  const vScale = (maxX * 0.13) / Math.max(1, result.v0);
  const nearApex = Math.abs(q.x - xApex) < result.range * 0.26;

  const trajLayer: ScenePrimitive[] = [
    {
      kind: 'polyline',
      id: 'projectile_path',
      points: curvePoints,
      style: { stroke: theme.slots.primary, strokeWidth: 2.5 },
    },
    {
      kind: 'line',
      id: 'max_height_guide',
      from: [0, result.maxHeight],
      to: [xApex, result.maxHeight],
      style: { stroke: theme.slots.muted, strokeWidth: 1.2, dash: [4, 4] },
    },
    {
      kind: 'circle',
      id: 'apex_dot',
      center: [xApex, result.maxHeight],
      radius: 4,
      radiusInPixels: true,
      style: { fill: theme.slots.accent, stroke: theme.slots.canvas, strokeWidth: 1.5 },
    },
    {
      kind: 'text',
      id: 'apex_label',
      at: [xApex, result.maxHeight],
      text: `H_max = ${result.maxHeight.toFixed(1)} m`,
      latex: `H_{\\max} = ${result.maxHeight.toFixed(1)}\\,\\text{m}`,
      dy: -12,
      style: { fill: theme.slots.accent, fontSize: 11, fontWeight: 600, textAnchor: 'middle' },
    },
    {
      kind: 'text',
      id: 'range_label',
      at: [result.range, 0],
      text: `L = ${result.range.toFixed(1)} m`,
      latex: `L = ${result.range.toFixed(1)}\\,\\text{m}`,
      dx: -12,
      dy: -14,
      style: { fill: theme.slots.ink, fontSize: 11, fontWeight: 600, textAnchor: 'end' },
    },
  ];

  const vecLayer: ScenePrimitive[] = [
    {
      kind: 'circle',
      id: 'query_ball',
      center: [q.x, q.y],
      radius: 5,
      radiusInPixels: true,
      style: { fill: theme.slots.secondary },
    },
    {
      kind: 'arrow',
      id: 'vel_vec',
      from: [q.x, q.y],
      to: [q.x + q.vx * vScale, q.y + q.vy * vScale],
      headSize: 8,
      style: { stroke: theme.slots.secondary, strokeWidth: 2.2 },
    },
    {
      kind: 'text',
      id: 'vel_lbl',
      at: [q.x + q.vx * vScale, q.y + q.vy * vScale],
      text: `v = ${q.speed.toFixed(1)} m/s`,
      latex: '\\vec{v}(t)',
      dx: nearApex ? 8 : 6,
      dy: nearApex ? 14 : -6,
      style: { fill: theme.slots.secondary, fontSize: 11, fontWeight: 600, textAnchor: 'start' },
    },
    {
      kind: 'arrow',
      id: 'accel_vec',
      from: [q.x, q.y],
      to: [q.x, Math.max(0, q.y - maxY * 0.22)],
      headSize: 7,
      style: { stroke: theme.slots.highlight, strokeWidth: 2 },
    },
    {
      kind: 'text',
      id: 'accel_lbl',
      at: [q.x, Math.max(0, q.y - maxY * 0.22)],
      text: 'g',
      latex: '\\vec{g}',
      dx: 8,
      dy: 3,
      style: { fill: theme.slots.highlight, fontSize: 11, fontWeight: 600, textAnchor: 'start' },
    },
  ];

  return createSceneBuilder({
    width: options?.width ?? 560,
    height: options?.height ?? 340,
    theme: themeId,
    grid: true,
    showAxes: true,
    xLabel: 'x (m)',
    yLabel: 'y (m)',
    title: options?.title ?? 'Quỹ đạo ném xiên & Vector vận tốc',
  })
    .setViewport({ x: [-maxX * 0.05, maxX], y: [-maxY * 0.08, maxY] })
    .addLayer({ id: 'trajectory', label: 'Quỹ đạo parabol', visible: true, primitives: trajLayer })
    .addLayer({ id: 'vectors', label: 'Vector vận tốc & Gia tốc', visible: true, primitives: vecLayer })
    .build();
}

export function buildCollisionScene(result: Collision1DResult, options?: DiagramOptions): SceneIR {
  const themeId: ThemeId = options?.theme ?? 'sgk-vietnam';
  const theme = resolveTheme(themeId);
  const maxV = Math.max(1, Math.abs(result.v1Initial), Math.abs(result.v2Initial), Math.abs(result.v1Final), Math.abs(result.v2Final));
  const vScale = 2.0 / maxV;

  const beforePrims: ScenePrimitive[] = [
    {
      kind: 'text',
      id: 'before_hdr',
      at: [-4.5, 2.35],
      text: 'TRƯỚC VA CHẠM',
      style: { fill: theme.slots.muted, fontSize: 11, fontWeight: 600, textAnchor: 'start' },
    },
    {
      kind: 'line',
      id: 'track_top',
      from: [-4.6, 0.85],
      to: [4.6, 0.85],
      style: { stroke: theme.slots.axis, strokeWidth: 1.5 },
    },
    {
      kind: 'circle',
      id: 'b1_before',
      center: [-2.2, 1.35],
      radius: 0.45,
      style: { fill: theme.slots.primary, stroke: theme.slots.ink, strokeWidth: 1.5, opacity: 0.85 },
    },
    {
      kind: 'circle',
      id: 'b2_before',
      center: [1.6, 1.35],
      radius: 0.5,
      style: { fill: theme.slots.secondary, stroke: theme.slots.ink, strokeWidth: 1.5, opacity: 0.85 },
    },
    {
      kind: 'arrow',
      id: 'v1_before',
      from: [-2.2, 1.95],
      to: [-2.2 + result.v1Initial * vScale, 1.95],
      headSize: 7,
      style: { stroke: theme.slots.primary, strokeWidth: 2.2 },
    },
    {
      kind: 'text',
      id: 'v1_before_lbl',
      at: [-2.2, 2.18],
      text: `v₁ = ${result.v1Initial.toFixed(1)} m/s`,
      latex: `v_1 = ${result.v1Initial.toFixed(1)}`,
      style: { fill: theme.slots.primary, fontSize: 10, fontWeight: 600, textAnchor: 'middle' },
    },
    {
      kind: 'arrow',
      id: 'v2_before',
      from: [1.6, 1.95],
      to: [1.6 + result.v2Initial * vScale, 1.95],
      headSize: 7,
      style: { stroke: theme.slots.secondary, strokeWidth: 2.2 },
    },
    {
      kind: 'text',
      id: 'v2_before_lbl',
      at: [1.6, 2.18],
      text: `v₂ = ${result.v2Initial.toFixed(1)} m/s`,
      latex: `v_2 = ${result.v2Initial.toFixed(1)}`,
      style: { fill: theme.slots.secondary, fontSize: 10, fontWeight: 600, textAnchor: 'middle' },
    },
  ];

  const afterPrims: ScenePrimitive[] = [
    {
      kind: 'text',
      id: 'after_hdr',
      at: [-4.5, -0.35],
      text: `SAU VA CHẠM (${result.mode}, e = ${result.restitution})`,
      style: { fill: theme.slots.muted, fontSize: 11, fontWeight: 600, textAnchor: 'start' },
    },
    {
      kind: 'line',
      id: 'track_bottom',
      from: [-4.6, -1.85],
      to: [4.6, -1.85],
      style: { stroke: theme.slots.axis, strokeWidth: 1.5 },
    },
    {
      kind: 'circle',
      id: 'b1_after',
      center: [-1.6, -1.35],
      radius: 0.45,
      style: { fill: theme.slots.primary, stroke: theme.slots.ink, strokeWidth: 1.5, opacity: 0.85 },
    },
    {
      kind: 'circle',
      id: 'b2_after',
      center: [1.6, -1.35],
      radius: 0.5,
      style: { fill: theme.slots.secondary, stroke: theme.slots.ink, strokeWidth: 1.5, opacity: 0.85 },
    },
    {
      kind: 'arrow',
      id: 'v1_after',
      from: [-1.6, -0.75],
      to: [-1.6 + result.v1Final * vScale, -0.75],
      headSize: 7,
      style: { stroke: theme.slots.primary, strokeWidth: 2.2 },
    },
    {
      kind: 'text',
      id: 'v1_after_lbl',
      at: [-1.6, -0.52],
      text: `v₁' = ${result.v1Final.toFixed(2)} m/s`,
      latex: `v_1' = ${result.v1Final.toFixed(2)}`,
      style: { fill: theme.slots.primary, fontSize: 10, fontWeight: 600, textAnchor: 'middle' },
    },
    {
      kind: 'arrow',
      id: 'v2_after',
      from: [1.6, -0.75],
      to: [1.6 + result.v2Final * vScale, -0.75],
      headSize: 7,
      style: { stroke: theme.slots.secondary, strokeWidth: 2.2 },
    },
    {
      kind: 'text',
      id: 'v2_after_lbl',
      at: [1.6, -0.52],
      text: `v₂' = ${result.v2Final.toFixed(2)} m/s`,
      latex: `v_2' = ${result.v2Final.toFixed(2)}`,
      style: { fill: theme.slots.secondary, fontSize: 10, fontWeight: 600, textAnchor: 'middle' },
    },
    {
      kind: 'text',
      id: 'energy_loss_lbl',
      at: [0, -2.55],
      text: `ΔW = ${result.energyLoss.toFixed(2)} J (${result.energyLossPercent.toFixed(1)}%) | p = ${result.momentumInitial.toFixed(2)} kg·m/s`,
      latex: `\\Delta W = ${result.energyLoss.toFixed(2)}\\,\\text{J}`,
      style: { fill: theme.slots.ink, fontSize: 11, fontWeight: 600, textAnchor: 'middle' },
    },
  ];

  return createSceneBuilder({
    width: options?.width ?? 560,
    height: options?.height ?? 340,
    theme: themeId,
    title: options?.title ?? 'Va chạm 1D: Trước & Sau',
  })
    .setViewport({ x: [-5, 5], y: [-3.0, 2.9] })
    .addLayer({ id: 'before', label: 'Trạng thái trước va chạm', visible: true, primitives: beforePrims })
    .addLayer({ id: 'after', label: 'Trạng thái sau va chạm', visible: true, primitives: afterPrims })
    .build();
}

export interface KinematicsSeries {
  readonly id: string;
  readonly label: string;
  readonly points: readonly (readonly [number, number])[];
  readonly dash?: readonly number[] | undefined;
}

export function buildKinematicsGraphScene(
  series: readonly KinematicsSeries[],
  options?: DiagramOptions & { readonly xLabel?: string | undefined; readonly yLabel?: string | undefined },
): SceneIR {
  const themeId: ThemeId = options?.theme ?? 'sgk-vietnam';
  const theme = resolveTheme(themeId);

  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const s of series) {
    for (const [x, y] of s.points) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    maxX = 10;
    minY = -5;
    maxY = 5;
  }
  const padY = Math.max(0.5, (maxY - minY) * 0.14);
  const padX = Math.max(0.2, (maxX - minX) * 0.05);
  const bounds = { x: [minX - padX, maxX + padX] as const, y: [minY - padY, maxY + padY] as const };

  const builder = createSceneBuilder({
    width: options?.width ?? 560,
    height: options?.height ?? 340,
    theme: themeId,
    title: options?.title ?? 'Đồ thị biến thiên Động lực học & Năng lượng',
  }).setViewport(bounds);

  const builtTemp = builder.build();
  const vp = builtTemp.viewport;

  const curvePrimitives: ScenePrimitive[] = series.map((s, idx) => ({
    kind: 'polyline',
    id: `curve_${s.id}_${idx}`,
    points: s.points,
    style: {
      stroke: theme.slots.series[idx % theme.slots.series.length] ?? theme.slots.primary,
      strokeWidth: 2.3,
      dash: s.dash,
    },
  }));

  const legendItems = series.map((s, idx) => ({
    label: s.label,
    color: theme.slots.series[idx % theme.slots.series.length] ?? theme.slots.primary,
    dash: s.dash,
  }));

  return createSceneBuilder({
    width: options?.width ?? 560,
    height: options?.height ?? 340,
    theme: themeId,
    title: options?.title ?? 'Đồ thị biến thiên Động lực học & Năng lượng',
  })
    .setViewport(bounds)
    .addLayer(axesLayer(vp, themeId, { grid: true, xLabel: options?.xLabel ?? 't (s)', yLabel: options?.yLabel ?? 'y' }))
    .addLayer({ id: 'curves', label: 'Đường cong dữ liệu', visible: true, primitives: curvePrimitives })
    .addLayer(legendLayer(legendItems, vp, themeId))
    .build();
}

export function buildPhaseCircleScene(result: HarmonicMotionResult, options?: DiagramOptions): SceneIR {
  const themeId: ThemeId = options?.theme ?? 'sgk-vietnam';
  const theme = resolveTheme(themeId);
  const A = result.amplitude;
  const cx = -2.2;
  const cy = 0;
  const R = 1.65;
  const phi = result.phase;
  const px = cx + R * Math.cos(phi);
  const py = cy + R * Math.sin(phi);

  const circleLayer: ScenePrimitive[] = [
    {
      kind: 'line',
      id: 'pc_axis_x',
      from: [cx - R - 0.5, cy],
      to: [cx + R + 0.6, cy],
      style: { stroke: theme.slots.axis, strokeWidth: 1.2 },
    },
    {
      kind: 'line',
      id: 'pc_axis_y',
      from: [cx, cy - R - 0.5],
      to: [cx, cy + R + 0.5],
      style: { stroke: theme.slots.axis, strokeWidth: 1.2 },
    },
    {
      kind: 'circle',
      id: 'phase_circle',
      center: [cx, cy],
      radius: R,
      style: { fill: 'none', stroke: theme.slots.primary, strokeWidth: 2 },
    },
    {
      kind: 'arrow',
      id: 'phasor_vec',
      from: [cx, cy],
      to: [px, py],
      headSize: 8,
      style: { stroke: theme.slots.secondary, strokeWidth: 2.4 },
    },
    {
      kind: 'line',
      id: 'proj_x_line',
      from: [px, py],
      to: [px, cy],
      style: { stroke: theme.slots.accent, strokeWidth: 1.4, dash: [4, 3] },
    },
    {
      kind: 'circle',
      id: 'proj_dot',
      center: [px, cy],
      radius: 4.5,
      radiusInPixels: true,
      style: { fill: theme.slots.accent },
    },
    {
      kind: 'text',
      id: 'lbl_plusA',
      at: [cx + R, cy],
      text: `+A`,
      latex: '+A',
      dx: 6,
      dy: 14,
      style: { fill: theme.slots.ink, fontSize: 10, fontWeight: 600, textAnchor: 'start' },
    },
    {
      kind: 'text',
      id: 'lbl_minusA',
      at: [cx - R, cy],
      text: `-A`,
      latex: '-A',
      dx: -6,
      dy: 14,
      style: { fill: theme.slots.ink, fontSize: 10, fontWeight: 600, textAnchor: 'end' },
    },
    {
      kind: 'text',
      id: 'lbl_phase_info',
      at: [cx, -2.3],
      text: `x(t)=${result.x.toFixed(3)} m | φ=${(phi % (2 * Math.PI)).toFixed(2)} rad`,
      latex: `x = A\\cos(\\omega t + \\varphi)`,
      style: { fill: theme.slots.ink, fontSize: 11, fontWeight: 600, textAnchor: 'middle' },
    },
  ];

  // Wave x(t) mapped to right half [0.4 .. 4.3]
  const waveX0 = 0.4;
  const waveW = 3.9;
  const tMax = result.samples[result.samples.length - 1]?.t ?? result.period * 2;
  const wavePts = result.samples.map((s) => [waveX0 + (s.t / Math.max(1e-6, tMax)) * waveW, (s.x / A) * R] as const);

  const waveLayer: ScenePrimitive[] = [
    {
      kind: 'arrow',
      id: 'time_axis',
      from: [waveX0 - 0.15, 0],
      to: [waveX0 + waveW + 0.35, 0],
      headSize: 7,
      style: { stroke: theme.slots.axis, strokeWidth: 1.3 },
    },
    {
      kind: 'polyline',
      id: 'shm_wave',
      points: wavePts,
      style: { stroke: theme.slots.primary, strokeWidth: 2.3 },
    },
    {
      kind: 'text',
      id: 'wave_t_lbl',
      at: [waveX0 + waveW + 0.3, 0],
      text: 't (s)',
      dy: -8,
      style: { fill: theme.slots.ink, fontSize: 10, fontWeight: 600, textAnchor: 'end' },
    },
    {
      kind: 'text',
      id: 'wave_title',
      at: [waveX0 + waveW / 2, 2.15],
      text: `T = ${result.period.toFixed(2)} s | ω = ${result.omega.toFixed(2)} rad/s`,
      latex: `T = ${result.period.toFixed(2)}\\,\\text{s}`,
      style: { fill: theme.slots.primary, fontSize: 11, fontWeight: 600, textAnchor: 'middle' },
    },
  ];

  return createSceneBuilder({
    width: options?.width ?? 560,
    height: options?.height ?? 340,
    theme: themeId,
    title: options?.title ?? 'Đường tròn pha & Đồ thị dao động điều hòa',
  })
    .setViewport({ x: [-4.6, 4.9], y: [-2.7, 2.7] })
    .addLayer({ id: 'phase_circle', label: 'Đường tròn pha Fresnel', visible: true, primitives: circleLayer })
    .addLayer({ id: 'harmonic_wave', label: 'Đồ thị li độ x(t)', visible: true, primitives: waveLayer })
    .build();
}

export function buildWaveScene(
  waveOrStanding: MechanicalWaveResult | StandingWaveResult,
  options?: DiagramOptions,
): SceneIR {
  const themeId: ThemeId = options?.theme ?? 'sgk-vietnam';
  const theme = resolveTheme(themeId);

  if (waveOrStanding.kind === 'mechanical-wave') {
    const pts = waveOrStanding.profile.map((p) => [p.x, p.u] as const);
    const maxX = pts[pts.length - 1]?.[0] ?? 3 * waveOrStanding.wavelength;
    const A = waveOrStanding.amplitude;

    const waveLayer: ScenePrimitive[] = [
      {
        kind: 'polyline',
        id: 'traveling_wave',
        points: pts,
        style: { stroke: theme.slots.primary, strokeWidth: 2.4 },
      },
      {
        kind: 'arrow',
        id: 'lambda_arrow',
        from: [0, A * 1.18],
        to: [waveOrStanding.wavelength, A * 1.18],
        headSize: 7,
        style: { stroke: theme.slots.secondary, strokeWidth: 1.8 },
      },
      {
        kind: 'text',
        id: 'lambda_lbl',
        at: [waveOrStanding.wavelength / 2, A * 1.18],
        text: `λ = ${waveOrStanding.wavelength.toFixed(2)} m`,
        latex: `\\lambda = ${waveOrStanding.wavelength.toFixed(2)}\\,\\text{m}`,
        dy: -8,
        style: { fill: theme.slots.secondary, fontSize: 11, fontWeight: 600, textAnchor: 'middle' },
      },
    ];

    return createSceneBuilder({
      width: options?.width ?? 560,
      height: options?.height ?? 340,
      theme: themeId,
      grid: true,
      showAxes: true,
      xLabel: 'x (m)',
      yLabel: 'u (m)',
      title: options?.title ?? 'Sóng cơ lan truyền u(x, t)',
    })
      .setViewport({ x: [0, maxX], y: [-A * 1.45, A * 1.5] })
      .addLayer({ id: 'wave_profile', label: 'Biên dạng sóng u(x, t)', visible: true, primitives: waveLayer })
      .build();
  }

  // Standing wave
  const upper = waveOrStanding.envelope.map((p) => [p.x, p.upper] as const);
  const lower = waveOrStanding.envelope.map((p) => [p.x, p.lower] as const);
  const maxEnv = Math.max(1, ...waveOrStanding.envelope.map((p) => p.upper));

  const envLayer: ScenePrimitive[] = [
    {
      kind: 'polyline',
      id: 'standing_upper',
      points: upper,
      style: { stroke: theme.slots.primary, strokeWidth: 2.3 },
    },
    {
      kind: 'polyline',
      id: 'standing_lower',
      points: lower,
      style: { stroke: theme.slots.primary, strokeWidth: 2.0, dash: [5, 4] },
    },
  ];

  const markersLayer: ScenePrimitive[] = [];
  waveOrStanding.nodePositions.forEach((nx, idx) => {
    markersLayer.push({
      kind: 'circle',
      id: `node_${idx}`,
      center: [nx, 0],
      radius: 4.5,
      radiusInPixels: true,
      style: { fill: theme.slots.secondary, stroke: theme.slots.canvas, strokeWidth: 1.2 },
    });
  });
  waveOrStanding.antinodePositions.forEach((ax, idx) => {
    markersLayer.push({
      kind: 'circle',
      id: `antinode_${idx}`,
      center: [ax, maxEnv],
      radius: 3.5,
      radiusInPixels: true,
      style: { fill: theme.slots.accent },
    });
  });
  markersLayer.push({
    kind: 'text',
    id: 'standing_info',
    at: [waveOrStanding.length * 0.5, maxEnv * 1.26],
    text: `Bậc n=${waveOrStanding.harmonic} | ${waveOrStanding.nodeCount} nút, ${waveOrStanding.antinodeCount} bụng | λ=${waveOrStanding.wavelength.toFixed(2)} m`,
    latex: `\\lambda = ${waveOrStanding.wavelength.toFixed(2)}\\,\\text{m},\\; f = ${waveOrStanding.frequency.toFixed(1)}\\,\\text{Hz}`,
    style: { fill: theme.slots.ink, fontSize: 11, fontWeight: 600, textAnchor: 'middle' },
  });

  return createSceneBuilder({
    width: options?.width ?? 560,
    height: options?.height ?? 340,
    theme: themeId,
    grid: true,
    showAxes: true,
    xLabel: 'x (m)',
    yLabel: 'A(x)',
    title: options?.title ?? `Sóng dừng (${waveOrStanding.boundary})`,
  })
    .setViewport({ x: [0, waveOrStanding.length], y: [-maxEnv * 1.35, maxEnv * 1.48] })
    .addLayer({ id: 'envelopes', label: 'Đường bao sóng dừng', visible: true, primitives: envLayer })
    .addLayer({ id: 'nodes_antinodes', label: 'Điểm nút & Bụng sóng', visible: true, primitives: markersLayer })
    .build();
}
