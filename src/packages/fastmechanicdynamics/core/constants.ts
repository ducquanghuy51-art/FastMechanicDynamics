import { FastMechanicDynamicsError } from '../errors/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import { validateFinite } from '../internal/validation/index.js';
import type { UnitConversionResult } from '../types/index.js';

export const PHYSICS_CONSTANTS = deepFreeze({
  /** Universal gravitational constant G (N·m²/kg²) */
  G: 6.6743e-11,
  /** Standard gravitational acceleration g (m/s²) */
  gStandard: 9.80665,
  /** Common textbook gravitational acceleration g (m/s²) */
  gTextbook: 9.81,
  /** Earth mass (kg) */
  earthMass: 5.9722e24,
  /** Mean Earth radius (m) */
  earthRadius: 6.371e6,
  /** Speed of sound in dry air at 20 °C (m/s) */
  speedOfSoundAir: 340,
  /** Reference hearing threshold intensity I₀ (W/m²) */
  I0: 1e-12,
  /** Standard atmospheric pressure (Pa) */
  atm: 101325,
});

interface UnitEntry {
  readonly quantity: string;
  readonly toSi: number;
}

const UNIT_TABLE: Readonly<Record<string, UnitEntry>> = Object.freeze({
  // Force (SI: N)
  N: { quantity: 'force', toSi: 1 },
  kN: { quantity: 'force', toSi: 1e3 },
  mN: { quantity: 'force', toSi: 1e-3 },
  dyn: { quantity: 'force', toSi: 1e-5 },
  kgf: { quantity: 'force', toSi: 9.80665 },
  // Energy / Work (SI: J)
  J: { quantity: 'energy', toSi: 1 },
  kJ: { quantity: 'energy', toSi: 1e3 },
  MJ: { quantity: 'energy', toSi: 1e6 },
  cal: { quantity: 'energy', toSi: 4.184 },
  kcal: { quantity: 'energy', toSi: 4184 },
  kWh: { quantity: 'energy', toSi: 3.6e6 },
  // Power (SI: W)
  W: { quantity: 'power', toSi: 1 },
  kW: { quantity: 'power', toSi: 1e3 },
  MW: { quantity: 'power', toSi: 1e6 },
  hp: { quantity: 'power', toSi: 745.699872 },
  // Length (SI: m)
  m: { quantity: 'length', toSi: 1 },
  km: { quantity: 'length', toSi: 1e3 },
  cm: { quantity: 'length', toSi: 1e-2 },
  mm: { quantity: 'length', toSi: 1e-3 },
  // Mass (SI: kg)
  kg: { quantity: 'mass', toSi: 1 },
  g: { quantity: 'mass', toSi: 1e-3 },
  mg: { quantity: 'mass', toSi: 1e-6 },
  ton: { quantity: 'mass', toSi: 1e3 },
  // Speed (SI: m/s)
  'm/s': { quantity: 'speed', toSi: 1 },
  'km/h': { quantity: 'speed', toSi: 1 / 3.6 },
  'cm/s': { quantity: 'speed', toSi: 1e-2 },
  // Angular velocity (SI: rad/s)
  'rad/s': { quantity: 'angular-velocity', toSi: 1 },
  rpm: { quantity: 'angular-velocity', toSi: (2 * Math.PI) / 60 },
  'deg/s': { quantity: 'angular-velocity', toSi: Math.PI / 180 },
  'rev/s': { quantity: 'angular-velocity', toSi: 2 * Math.PI },
  // Angle (SI: rad)
  rad: { quantity: 'angle', toSi: 1 },
  deg: { quantity: 'angle', toSi: Math.PI / 180 },
  rev: { quantity: 'angle', toSi: 2 * Math.PI },
  // Moment of Inertia (SI: kg·m²)
  'kg·m²': { quantity: 'moment-of-inertia', toSi: 1 },
  'kg*m^2': { quantity: 'moment-of-inertia', toSi: 1 },
  'g·cm²': { quantity: 'moment-of-inertia', toSi: 1e-7 },
  // Time (SI: s)
  s: { quantity: 'time', toSi: 1 },
  ms: { quantity: 'time', toSi: 1e-3 },
  min: { quantity: 'time', toSi: 60 },
  h: { quantity: 'time', toSi: 3600 },
});

export function convertUnit(value: number, fromUnit: string, toUnit: string): UnitConversionResult {
  const num = validateFinite(value, 'convertUnit', 'value');
  const from = UNIT_TABLE[fromUnit];
  const to = UNIT_TABLE[toUnit];
  if (!from) {
    throw new FastMechanicDynamicsError(
      'INVALID_INPUT',
      'convertUnit',
      `Unsupported source unit "${fromUnit}".`,
      { field: 'fromUnit', actual: fromUnit },
    );
  }
  if (!to) {
    throw new FastMechanicDynamicsError(
      'INVALID_INPUT',
      'convertUnit',
      `Unsupported target unit "${toUnit}".`,
      { field: 'toUnit', actual: toUnit },
    );
  }
  if (from.quantity !== to.quantity) {
    throw new FastMechanicDynamicsError(
      'INVALID_INPUT',
      'convertUnit',
      `Incompatible physical dimensions: cannot convert ${fromUnit} (${from.quantity}) to ${toUnit} (${to.quantity}).`,
      { field: 'toUnit', expected: from.quantity, actual: to.quantity },
    );
  }
  const converted = (num * from.toSi) / to.toSi;
  return deepFreeze({
    kind: 'unit-conversion' as const,
    value: converted,
    fromUnit,
    toUnit,
    quantity: from.quantity,
    display: `${Number(converted.toPrecision(6))} ${toUnit}`,
  });
}
