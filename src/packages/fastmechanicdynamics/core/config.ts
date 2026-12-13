import { FastMechanicDynamicsError } from '../errors/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import { assertPlainObject, rejectUnknownKeys, validatePositive, validateRange } from '../internal/validation/index.js';
import { THEME_IDS } from '../themes/index.js';
import type { GlobalSetupOptions, ResolvedGlobalSetup, ThemeId } from '../types/index.js';

export const VERSION = '2.0.0';
export const VERSION_DATE = '2026-12-12';

const ALLOWED_SETUP_KEYS = [
  'locale',
  'theme',
  'tolerance',
  'seed',
  'angleUnit',
  'precision',
  'gravity',
] as const;

let currentGlobalSetup: ResolvedGlobalSetup = deepFreeze({
  locale: 'vi',
  theme: 'sgk-vietnam',
  tolerance: 1e-9,
  seed: null,
  angleUnit: 'rad',
  precision: 4,
  gravity: 9.81,
});

function parseSemver(ver: string): readonly [number, number, number] {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(ver.trim());
  if (!match) {
    throw new FastMechanicDynamicsError(
      'INVALID_INPUT',
      'requireVersion',
      `Invalid semver string "${ver}".`,
      { field: 'minVersion', expected: 'MAJOR.MINOR.PATCH', actual: ver },
    );
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function requireVersion(minVersion: string): boolean {
  const [reqMaj, reqMin, reqPat] = parseSemver(minVersion);
  const [curMaj, curMin, curPat] = parseSemver(VERSION);
  const ok =
    curMaj > reqMaj ||
    (curMaj === reqMaj && curMin > reqMin) ||
    (curMaj === reqMaj && curMin === reqMin && curPat >= reqPat);
  if (!ok) {
    throw new FastMechanicDynamicsError(
      'INVALID_OPTION',
      'requireVersion',
      `Required fastmechanicdynamics >= ${minVersion}, but current version is ${VERSION}.`,
      { expected: `>= ${minVersion}`, actual: VERSION },
    );
  }
  return true;
}

export function configureGlobal(options: GlobalSetupOptions): ResolvedGlobalSetup {
  const obj = assertPlainObject(options, 'configureGlobal');
  rejectUnknownKeys(obj, ALLOWED_SETUP_KEYS, 'configureGlobal');

  const locale = options.locale ?? currentGlobalSetup.locale;
  if (locale !== 'vi' && locale !== 'en') {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'configureGlobal', 'locale must be "vi" or "en".');
  }

  const theme: ThemeId = options.theme ?? currentGlobalSetup.theme;
  if (!THEME_IDS.includes(theme)) {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'configureGlobal', `Unknown theme "${String(theme)}".`);
  }

  const tolerance =
    options.tolerance !== undefined
      ? validatePositive(options.tolerance, 'configureGlobal', 'tolerance')
      : currentGlobalSetup.tolerance;

  const angleUnit = options.angleUnit ?? currentGlobalSetup.angleUnit;
  if (angleUnit !== 'rad' && angleUnit !== 'deg') {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'configureGlobal', 'angleUnit must be "rad" or "deg".');
  }

  const precision =
    options.precision !== undefined
      ? Math.round(validateRange(options.precision, 0, 12, 'configureGlobal', 'precision'))
      : currentGlobalSetup.precision;

  const gravity =
    options.gravity !== undefined
      ? validatePositive(options.gravity, 'configureGlobal', 'gravity')
      : currentGlobalSetup.gravity;

  const seed = options.seed !== undefined ? options.seed : currentGlobalSetup.seed;
  if (seed !== null && (typeof seed !== 'number' || !Number.isFinite(seed))) {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'configureGlobal', 'seed must be a finite number or null.');
  }

  currentGlobalSetup = deepFreeze({
    locale,
    theme,
    tolerance,
    seed,
    angleUnit,
    precision,
    gravity,
  });

  return currentGlobalSetup;
}

export function getGlobalSetup(): ResolvedGlobalSetup {
  return currentGlobalSetup;
}
