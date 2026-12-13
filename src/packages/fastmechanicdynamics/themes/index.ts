import { FastMechanicDynamicsError } from '../errors/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import type { ThemeId, ThemeSpec } from '../types/index.js';

export const THEME_IDS: readonly ThemeId[] = Object.freeze([
  'sgk-vietnam',
  'nordic-textbook',
  'ams-classic',
  'swiss-editorial',
  'architect-sketch',
  'manuscript-parchment',
  'exam-universal',
  'blueprint-cad',
  'chalkboard-atelier',
  'cinema-dark',
  'obsidian-glass',
  'risograph-studio',
] as const);

const THEME_RECORD: Record<ThemeId, ThemeSpec> = {
  'sgk-vietnam': {
    id: 'sgk-vietnam',
    meta: { name: 'SGK Việt Nam', mode: 'light', printSafe: true, colorblindSafe: true, category: 'textbook' },
    showBackground: true,
    slots: {
      canvas: '#FFFFFF',
      grid: '#E2E8F0',
      axis: '#334155',
      ink: '#0F172A',
      primary: '#1D4ED8',
      secondary: '#B91C1C',
      accent: '#047857',
      highlight: '#B45309',
      muted: '#64748B',
      series: ['#1D4ED8', '#B91C1C', '#047857', '#B45309', '#6D28D9', '#0E7490'],
    },
  },
  'nordic-textbook': {
    id: 'nordic-textbook',
    meta: { name: 'Nordic Textbook', mode: 'light', printSafe: true, colorblindSafe: true, category: 'textbook' },
    showBackground: true,
    slots: {
      canvas: '#F8FAFC',
      grid: '#E2E8F0',
      axis: '#475569',
      ink: '#1E293B',
      primary: '#2563EB',
      secondary: '#0F766E',
      accent: '#C2410C',
      highlight: '#4338CA',
      muted: '#64748B',
      series: ['#2563EB', '#0F766E', '#C2410C', '#4338CA', '#BE123C', '#0369A1'],
    },
  },
  'ams-classic': {
    id: 'ams-classic',
    meta: { name: 'AMS Classic', mode: 'light', printSafe: true, colorblindSafe: true, category: 'editorial' },
    showBackground: true,
    slots: {
      canvas: '#FFFFFF',
      grid: '#E5E7EB',
      axis: '#374151',
      ink: '#111827',
      primary: '#1F2937',
      secondary: '#991B1B',
      accent: '#1E40AF',
      highlight: '#92400E',
      muted: '#6B7280',
      series: ['#1E40AF', '#991B1B', '#166534', '#92400E', '#581C87', '#155E75'],
    },
  },
  'swiss-editorial': {
    id: 'swiss-editorial',
    meta: { name: 'Swiss Editorial', mode: 'light', printSafe: true, colorblindSafe: true, category: 'editorial' },
    showBackground: true,
    slots: {
      canvas: '#FAFAFA',
      grid: '#E4E4E7',
      axis: '#3F3F46',
      ink: '#18181B',
      primary: '#DC2626',
      secondary: '#1D4ED8',
      accent: '#059669',
      highlight: '#D97706',
      muted: '#71717A',
      series: ['#DC2626', '#1D4ED8', '#059669', '#D97706', '#7C3AED', '#0891B2'],
    },
  },
  'architect-sketch': {
    id: 'architect-sketch',
    meta: { name: 'Architect Sketch', mode: 'light', printSafe: true, colorblindSafe: true, category: 'technical' },
    showBackground: true,
    slots: {
      canvas: '#F5F5F4',
      grid: '#D6D3D1',
      axis: '#44403C',
      ink: '#1C1917',
      primary: '#0F766E',
      secondary: '#B45309',
      accent: '#1D4ED8',
      highlight: '#BE123C',
      muted: '#78716C',
      series: ['#0F766E', '#B45309', '#1D4ED8', '#BE123C', '#4D7C0F', '#6D28D9'],
    },
  },
  'manuscript-parchment': {
    id: 'manuscript-parchment',
    meta: { name: 'Manuscript Parchment', mode: 'light', printSafe: true, colorblindSafe: true, category: 'editorial' },
    showBackground: true,
    slots: {
      canvas: '#FAF6EE',
      grid: '#E7DEC8',
      axis: '#57534E',
      ink: '#292524',
      primary: '#7C2D12',
      secondary: '#1E3A8A',
      accent: '#14532D',
      highlight: '#854D0E',
      muted: '#78716C',
      series: ['#7C2D12', '#1E3A8A', '#14532D', '#854D0E', '#581C87', '#164E63'],
    },
  },
  'exam-universal': {
    id: 'exam-universal',
    meta: { name: 'Exam Universal', mode: 'light', printSafe: true, colorblindSafe: true, category: 'textbook' },
    showBackground: true,
    slots: {
      canvas: '#FFFFFF',
      grid: '#D4D4D8',
      axis: '#27272A',
      ink: '#09090B',
      primary: '#18181B',
      secondary: '#3F3F46',
      accent: '#1D4ED8',
      highlight: '#B91C1C',
      muted: '#52525B',
      series: ['#18181B', '#1D4ED8', '#B91C1C', '#047857', '#6D28D9', '#B45309'],
    },
  },
  'blueprint-cad': {
    id: 'blueprint-cad',
    meta: { name: 'Blueprint CAD', mode: 'dark', printSafe: false, colorblindSafe: true, category: 'technical' },
    showBackground: true,
    slots: {
      canvas: '#0B1E38',
      grid: '#1E3A5F',
      axis: '#93C5FD',
      ink: '#F0F9FF',
      primary: '#38BDF8',
      secondary: '#FBBF24',
      accent: '#34D399',
      highlight: '#FB7185',
      muted: '#94A3B8',
      series: ['#38BDF8', '#FBBF24', '#34D399', '#FB7185', '#A78BFA', '#2DD4BF'],
    },
  },
  'chalkboard-atelier': {
    id: 'chalkboard-atelier',
    meta: { name: 'Chalkboard Atelier', mode: 'dark', printSafe: false, colorblindSafe: true, category: 'textbook' },
    showBackground: true,
    slots: {
      canvas: '#162621',
      grid: '#263D36',
      axis: '#CBD5E1',
      ink: '#F8FAFC',
      primary: '#FDE047',
      secondary: '#67E8F9',
      accent: '#FDA4AF',
      highlight: '#86EFAC',
      muted: '#94A3B8',
      series: ['#FDE047', '#67E8F9', '#FDA4AF', '#86EFAC', '#C4B5FD', '#FDBA74'],
    },
  },
  'cinema-dark': {
    id: 'cinema-dark',
    meta: { name: 'Cinema Dark', mode: 'dark', printSafe: false, colorblindSafe: true, category: 'creative' },
    showBackground: true,
    slots: {
      canvas: '#0F1117',
      grid: '#232836',
      axis: '#94A3B8',
      ink: '#F1F5F9',
      primary: '#60A5FA',
      secondary: '#F87171',
      accent: '#34D399',
      highlight: '#FBBF24',
      muted: '#94A3B8',
      series: ['#60A5FA', '#F87171', '#34D399', '#FBBF24', '#C084FC', '#22D3EE'],
    },
  },
  'obsidian-glass': {
    id: 'obsidian-glass',
    meta: { name: 'Obsidian Glass', mode: 'dark', printSafe: false, colorblindSafe: true, category: 'technical' },
    showBackground: true,
    slots: {
      canvas: '#090D16',
      grid: '#1E293B',
      axis: '#94A3B8',
      ink: '#E2E8F0',
      primary: '#38BDF8',
      secondary: '#FB923C',
      accent: '#4ADE80',
      highlight: '#E879F9',
      muted: '#64748B',
      series: ['#38BDF8', '#FB923C', '#4ADE80', '#E879F9', '#FACC15', '#2DD4BF'],
    },
  },
  'risograph-studio': {
    id: 'risograph-studio',
    meta: { name: 'Risograph Studio', mode: 'dark', printSafe: false, colorblindSafe: true, category: 'creative' },
    showBackground: true,
    slots: {
      canvas: '#1A1625',
      grid: '#2F2942',
      axis: '#C4B5FD',
      ink: '#F5F3FF',
      primary: '#FF6B9D',
      secondary: '#38BDF8',
      accent: '#FACC15',
      highlight: '#4ADE80',
      muted: '#A78BFA',
      series: ['#FF6B9D', '#38BDF8', '#FACC15', '#4ADE80', '#FB923C', '#C084FC'],
    },
  },
};

export const THEMES: Readonly<Record<ThemeId, ThemeSpec>> = deepFreeze(THEME_RECORD);

function parseHexColor(hex: string): readonly [number, number, number] {
  const cleaned = hex.trim().replace(/^#/, '');
  if (!/^[0-9A-Fa-f]{6}$/.test(cleaned)) {
    throw new FastMechanicDynamicsError(
      'INVALID_INPUT',
      'contrastRatio',
      `Invalid 6-digit hex color "${hex}".`,
      { field: 'hex', actual: hex, expected: '#RRGGBB' },
    );
  }
  const r = parseInt(cleaned.slice(0, 2), 16) / 255;
  const g = parseInt(cleaned.slice(2, 4), 16) / 255;
  const b = parseInt(cleaned.slice(4, 6), 16) / 255;
  return [r, g, b];
}

function linearizeChannel(channel: number): number {
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexColor(hex);
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function isWcagAA(foregroundHex: string, backgroundHex: string, largeText = false): boolean {
  const threshold = largeText ? 3.0 : 4.5;
  return contrastRatio(foregroundHex, backgroundHex) >= threshold;
}

export function getTheme(id: ThemeId): ThemeSpec {
  const spec = THEMES[id];
  if (!spec) {
    throw new FastMechanicDynamicsError(
      'NOT_FOUND',
      'getTheme',
      `Unknown theme id "${String(id)}".`,
      { field: 'id', actual: id, expected: THEME_IDS.join(', ') },
    );
  }
  return spec;
}

export function resolveTheme(themeOrId?: ThemeId | ThemeSpec): ThemeSpec {
  if (themeOrId === undefined) {
    return THEMES['sgk-vietnam'];
  }
  if (typeof themeOrId === 'string') {
    return getTheme(themeOrId);
  }
  return deepFreeze(themeOrId);
}

export function listThemes(): readonly ThemeSpec[] {
  return deepFreeze(THEME_IDS.map((id) => THEMES[id]));
}
