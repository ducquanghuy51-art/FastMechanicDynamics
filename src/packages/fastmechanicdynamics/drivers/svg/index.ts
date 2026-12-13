import { FastMechanicDynamicsError } from '../../errors/index.js';
import { toViewportPoint } from '../../ir/core.js';
import { resolveTheme } from '../../themes/index.js';
import type { RenderSvgOptions, SceneIR, ScenePrimitive, Viewport } from '../../types/index.js';

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmt(n: number): string {
  return Number(n.toFixed(2)).toString();
}

function worldScaleX(vp: Viewport): number {
  const innerW = Math.max(1, vp.width - vp.padding.left - vp.padding.right);
  return innerW / (vp.bounds.x[1] - vp.bounds.x[0]);
}

function worldScaleY(vp: Viewport): number {
  const innerH = Math.max(1, vp.height - vp.padding.top - vp.padding.bottom);
  return innerH / (vp.bounds.y[1] - vp.bounds.y[0]);
}

function renderPrimitiveSvg(prim: ScenePrimitive, vp: Viewport, defaultInk: string): string {
  const st = prim.style;
  const stroke = st?.stroke ?? defaultInk;
  const fill = st?.fill ?? 'none';
  const sw = st?.strokeWidth ?? 1.5;
  const opAttr = st?.opacity !== undefined ? ` opacity="${fmt(st.opacity)}"` : '';
  const dashAttr = st?.dash && st.dash.length > 0 ? ` stroke-dasharray="${st.dash.join(' ')}"` : '';

  switch (prim.kind) {
    case 'line': {
      const [x1, y1] = toViewportPoint(prim.from, vp);
      const [x2, y2] = toViewportPoint(prim.to, vp);
      return `<line data-id="${escapeXml(prim.id)}" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}" stroke="${escapeXml(stroke)}" stroke-width="${fmt(sw)}" stroke-linecap="round"${dashAttr}${opAttr} />`;
    }
    case 'arrow': {
      const [x1, y1] = toViewportPoint(prim.from, vp);
      const [x2, y2] = toViewportPoint(prim.to, vp);
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = prim.headSize ?? 8;
      const hx1 = x2 - head * Math.cos(angle - Math.PI / 6);
      const hy1 = y2 - head * Math.sin(angle - Math.PI / 6);
      const hx2 = x2 - head * Math.cos(angle + Math.PI / 6);
      const hy2 = y2 - head * Math.sin(angle + Math.PI / 6);
      const line = `<line x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}" stroke="${escapeXml(stroke)}" stroke-width="${fmt(sw)}" stroke-linecap="round"${dashAttr} />`;
      const tip = `<polygon points="${fmt(x2)},${fmt(y2)} ${fmt(hx1)},${fmt(hy1)} ${fmt(hx2)},${fmt(hy2)}" fill="${escapeXml(stroke)}" />`;
      return `<g data-id="${escapeXml(prim.id)}"${opAttr}>${line}${tip}</g>`;
    }
    case 'polyline': {
      const coords = prim.points
        .map((pt) => {
          const [px, py] = toViewportPoint(pt, vp);
          return `${fmt(px)},${fmt(py)}`;
        })
        .join(' ');
      const tag = prim.closed ? 'polygon' : 'polyline';
      return `<${tag} data-id="${escapeXml(prim.id)}" points="${coords}" fill="${escapeXml(fill)}" stroke="${escapeXml(stroke)}" stroke-width="${fmt(sw)}" stroke-linejoin="round" stroke-linecap="round"${dashAttr}${opAttr} />`;
    }
    case 'circle': {
      const [cx, cy] = toViewportPoint(prim.center, vp);
      const rx = prim.radiusInPixels ? prim.radius : prim.radius * worldScaleX(vp);
      const ry = prim.radiusInPixels ? prim.radius : prim.radius * worldScaleY(vp);
      if (Math.abs(rx - ry) < 0.25) {
        return `<circle data-id="${escapeXml(prim.id)}" cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(rx)}" fill="${escapeXml(fill)}" stroke="${escapeXml(stroke)}" stroke-width="${fmt(sw)}"${dashAttr}${opAttr} />`;
      }
      return `<ellipse data-id="${escapeXml(prim.id)}" cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${escapeXml(fill)}" stroke="${escapeXml(stroke)}" stroke-width="${fmt(sw)}"${dashAttr}${opAttr} />`;
    }
    case 'rect': {
      const [cx, cy] = toViewportPoint([prim.x, prim.y], vp);
      const rw = prim.width * worldScaleX(vp);
      const rh = prim.height * worldScaleY(vp);
      const rot = prim.rotationDeg ? ` transform="rotate(${fmt(-prim.rotationDeg)} ${fmt(cx)} ${fmt(cy)})"` : '';
      return `<rect data-id="${escapeXml(prim.id)}" x="${fmt(cx - rw / 2)}" y="${fmt(cy - rh / 2)}" width="${fmt(rw)}" height="${fmt(rh)}" rx="3" fill="${escapeXml(fill)}" stroke="${escapeXml(stroke)}" stroke-width="${fmt(sw)}"${rot}${dashAttr}${opAttr} />`;
    }
    case 'arc': {
      const [cx, cy] = toViewportPoint(prim.center, vp);
      const r = prim.radius * Math.min(worldScaleX(vp), worldScaleY(vp));
      const x1 = cx + r * Math.cos(prim.startAngleRad);
      const y1 = cy - r * Math.sin(prim.startAngleRad);
      const x2 = cx + r * Math.cos(prim.endAngleRad);
      const y2 = cy - r * Math.sin(prim.endAngleRad);
      const sweep = prim.endAngleRad >= prim.startAngleRad ? 0 : 1;
      const largeArc = Math.abs(prim.endAngleRad - prim.startAngleRad) > Math.PI ? 1 : 0;
      const d = `M ${fmt(x1)} ${fmt(y1)} A ${fmt(r)} ${fmt(r)} 0 ${largeArc} ${sweep} ${fmt(x2)} ${fmt(y2)}`;
      return `<path data-id="${escapeXml(prim.id)}" d="${d}" fill="none" stroke="${escapeXml(stroke)}" stroke-width="${fmt(sw)}"${dashAttr}${opAttr} />`;
    }
    case 'text': {
      const [tx, ty] = toViewportPoint(prim.at, vp);
      const x = tx + (prim.dx ?? 0);
      const y = ty + (prim.dy ?? 0);
      const textFill = st?.fill ?? defaultInk;
      const fontSize = st?.fontSize ?? 11;
      const fontWeight = st?.fontWeight ?? 500;
      const anchor = st?.textAnchor ?? 'start';
      const latexAttr = prim.latex ? ` data-latex="${escapeXml(prim.latex)}"` : '';
      return `<text data-id="${escapeXml(prim.id)}"${latexAttr} x="${fmt(x)}" y="${fmt(y)}" fill="${escapeXml(textFill)}" font-family="DM Sans, system-ui, sans-serif" font-size="${fmt(fontSize)}" font-weight="${escapeXml(String(fontWeight))}" text-anchor="${anchor}"${opAttr}>${escapeXml(prim.text)}</text>`;
    }
  }
}

export class SvgDriver {
  public readonly name = 'SvgDriver';

  public render(scene: SceneIR, options?: RenderSvgOptions): string {
    if (scene.package !== 'fastmechanicdynamics') {
      throw new FastMechanicDynamicsError('WRONG_KIND', 'SvgDriver.render', 'Expected fastmechanicdynamics SceneIR.');
    }
    const theme = resolveTheme(scene.theme);
    const includeBg = options?.includeBackground ?? theme.showBackground;
    const classAttr = options?.className ? ` class="${escapeXml(options.className)}"` : '';
    const titleText = options?.title ?? scene.title;

    const parts: string[] = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${scene.width} ${scene.height}" width="${scene.width}" height="${scene.height}" role="img" aria-label="${escapeXml(titleText ?? 'Physics Scene')}"${classAttr}>`,
    ];

    if (titleText) {
      parts.push(`  <title>${escapeXml(titleText)}</title>`);
    }
    if (includeBg) {
      parts.push(`  <rect x="0" y="0" width="${scene.width}" height="${scene.height}" fill="${escapeXml(theme.slots.canvas)}" />`);
    }

    for (const layer of scene.layers) {
      if (layer.visible === false) continue;
      const labelAttr = layer.label ? ` data-label="${escapeXml(layer.label)}"` : '';
      const primXml = layer.primitives
        .map((p) => `    ${renderPrimitiveSvg(p, scene.viewport, theme.slots.ink)}`)
        .join('\n');
      parts.push(`  <g data-layer="${escapeXml(layer.id)}"${labelAttr}>\n${primXml}\n  </g>`);
    }

    parts.push('</svg>');
    return parts.join('\n');
  }
}

const defaultSvgDriver = new SvgDriver();

export function renderSvg(scene: SceneIR, options?: RenderSvgOptions): string {
  return defaultSvgDriver.render(scene, options);
}
