import { deepFreeze } from '../internal/utils/freeze.js';
import { assertPlainObject, rejectUnknownKeys, validatePositive, validateRange } from '../internal/validation/index.js';
import { FastMechanicDynamicsError } from '../errors/index.js';
import { THEME_IDS } from '../themes/index.js';
import { getGlobalSetup } from './config.js';
import type { GlobalSetupOptions, ResolvedGlobalSetup, ThemeId } from '../types/index.js';

export interface FastMechanicDynamicsContext extends ResolvedGlobalSetup {
  readonly kind: 'fastmechanicdynamics-context';
}

const ALLOWED_KEYS = ['locale', 'theme', 'tolerance', 'seed', 'angleUnit', 'precision', 'gravity'] as const;

export function createContext(options?: GlobalSetupOptions): FastMechanicDynamicsContext {
  const base = getGlobalSetup();
  if (options === undefined) {
    return deepFreeze({
      kind: 'fastmechanicdynamics-context' as const,
      ...base,
    });
  }
  const obj = assertPlainObject(options, 'createContext');
  rejectUnknownKeys(obj, ALLOWED_KEYS, 'createContext');

  const locale = options.locale ?? base.locale;
  if (locale !== 'vi' && locale !== 'en') {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'createContext', 'locale must be "vi" or "en".');
  }
  const theme: ThemeId = options.theme ?? base.theme;
  if (!THEME_IDS.includes(theme)) {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'createContext', `Unknown theme "${String(theme)}".`);
  }
  const tolerance =
    options.tolerance !== undefined ? validatePositive(options.tolerance, 'createContext', 'tolerance') : base.tolerance;
  const angleUnit = options.angleUnit ?? base.angleUnit;
  if (angleUnit !== 'rad' && angleUnit !== 'deg') {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'createContext', 'angleUnit must be "rad" or "deg".');
  }
  const precision =
    options.precision !== undefined
      ? Math.round(validateRange(options.precision, 0, 12, 'createContext', 'precision'))
      : base.precision;
  const gravity =
    options.gravity !== undefined ? validatePositive(options.gravity, 'createContext', 'gravity') : base.gravity;
  const seed = options.seed !== undefined ? options.seed : base.seed;

  return deepFreeze({
    kind: 'fastmechanicdynamics-context' as const,
    locale,
    theme,
    tolerance,
    seed,
    angleUnit,
    precision,
    gravity,
  });
}

export const defaultContext: FastMechanicDynamicsContext = createContext();
