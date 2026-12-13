import { FastMechanicDynamicsError } from '../../errors/index.js';
import { toViewportPoint } from '../../ir/core.js';
import { resolveTheme } from '../../themes/index.js';
import type {
  CanvasLikeContext2D,
  RenderCanvasOptions,
  SceneIR,
  ScenePrimitive,
  Viewport,
} from '../../types/index.js';

function worldScaleX(vp: Viewport): number {
  const innerW = Math.max(1, vp.width - vp.padding.left - vp.padding.right);
  return innerW / (vp.bounds.x[1] - vp.bounds.x[0]);
}

function worldScaleY(vp: Viewport): number {
  const innerH = Math.max(1, vp.height - vp.padding.top - vp.padding.bottom);
  return innerH / (vp.bounds.y[1] - vp.bounds.y[0]);
}

function drawPrimitive(
  ctx: CanvasLikeContext2D,
  prim: ScenePrimitive,
  vp: Viewport,
  defaultInk: string,
): void {
  const st = prim.style;
  const stroke = st?.stroke ?? defaultInk;
  const fill = st?.fill ?? 'none';
  const sw = st?.strokeWidth ?? 1.5;

  ctx.save();
  if (st?.opacity !== undefined) {
    ctx.globalAlpha = st.opacity;
  }
  ctx.lineWidth = sw;
  ctx.strokeStyle = stroke;
  ctx.fillStyle = fill;
  ctx.setLineDash(st?.dash ? [...st.dash] : []);

  switch (prim.kind) {
    case 'line': {
      const [x1, y1] = toViewportPoint(prim.from, vp);
      const [x2, y2] = toViewportPoint(prim.to, vp);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      break;
    }
    case 'arrow': {
      const [x1, y1] = toViewportPoint(prim.from, vp);
      const [x2, y2] = toViewportPoint(prim.to, vp);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = prim.headSize ?? 8;
      ctx.setLineDash([]);
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'polyline': {
      if (prim.points.length < 2) break;
      ctx.beginPath();
      prim.points.forEach((pt, idx) => {
        const [px, py] = toViewportPoint(pt, vp);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      if (prim.closed) ctx.closePath();
      if (fill !== 'none') ctx.fill();
      if (stroke !== 'none') ctx.stroke();
      break;
    }
    case 'circle': {
      const [cx, cy] = toViewportPoint(prim.center, vp);
      const r = prim.radiusInPixels ? prim.radius : prim.radius * Math.min(worldScaleX(vp), worldScaleY(vp));
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(0.5, r), 0, Math.PI * 2);
      if (fill !== 'none') ctx.fill();
      if (stroke !== 'none') ctx.stroke();
      break;
    }
    case 'rect': {
      const [cx, cy] = toViewportPoint([prim.x, prim.y], vp);
      const rw = prim.width * worldScaleX(vp);
      const rh = prim.height * worldScaleY(vp);
      ctx.translate(cx, cy);
      if (prim.rotationDeg) {
        ctx.rotate((-prim.rotationDeg * Math.PI) / 180);
      }
      if (fill !== 'none') ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
      if (stroke !== 'none') ctx.strokeRect(-rw / 2, -rh / 2, rw, rh);
      break;
    }
    case 'arc': {
      const [cx, cy] = toViewportPoint(prim.center, vp);
      const r = prim.radius * Math.min(worldScaleX(vp), worldScaleY(vp));
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(0.5, r), -prim.startAngleRad, -prim.endAngleRad, prim.endAngleRad >= prim.startAngleRad);
      ctx.stroke();
      break;
    }
    case 'text': {
      const [tx, ty] = toViewportPoint(prim.at, vp);
      const x = tx + (prim.dx ?? 0);
      const y = ty + (prim.dy ?? 0);
      const fontSize = st?.fontSize ?? 11;
      const fontWeight = st?.fontWeight ?? 500;
      ctx.fillStyle = st?.fill ?? defaultInk;
      ctx.font = `${fontWeight} ${fontSize}px "DM Sans", system-ui, sans-serif`;
      ctx.textAlign = st?.textAnchor === 'middle' ? 'center' : st?.textAnchor === 'end' ? 'right' : 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(prim.text, x, y);
      break;
    }
  }
  ctx.restore();
}

export class CanvasDriver {
  public readonly name = 'CanvasDriver';

  public render(scene: SceneIR, ctx: CanvasLikeContext2D, options?: RenderCanvasOptions): void {
    if (scene.package !== 'fastmechanicdynamics') {
      throw new FastMechanicDynamicsError('WRONG_KIND', 'CanvasDriver.render', 'Expected fastmechanicdynamics SceneIR.');
    }
    const theme = resolveTheme(scene.theme);
    const dpr = options?.dpr ?? 1;
    const includeBg = options?.includeBackground ?? theme.showBackground;

    ctx.save();
    if (dpr !== 1) {
      ctx.scale(dpr, dpr);
    }
    if (options?.clear !== false) {
      ctx.clearRect(0, 0, scene.width, scene.height);
    }
    if (includeBg) {
      ctx.fillStyle = theme.slots.canvas;
      ctx.fillRect(0, 0, scene.width, scene.height);
    }

    for (const layer of scene.layers) {
      if (layer.visible === false) continue;
      for (const prim of layer.primitives) {
        drawPrimitive(ctx, prim, scene.viewport, theme.slots.ink);
      }
    }
    ctx.restore();
  }
}

const defaultCanvasDriver = new CanvasDriver();

export function renderCanvas(
  scene: SceneIR,
  ctx: CanvasLikeContext2D,
  options?: RenderCanvasOptions,
): void {
  defaultCanvasDriver.render(scene, ctx, options);
}
