import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VERSION,
  VERSION_DATE,
  requireVersion,
  configureGlobal,
  getGlobalSetup,
  createContext,
  defaultContext,
  PHYSICS_CONSTANTS,
  convertUnit,
  createForceVector,
  createBody,
  createRigidBody,
  createSpring,
  createInclinedPlane,
  createMechanicalSystem,
} from '../index.js';
import {
  FASTMECHANICDYNAMICS_ERROR_CODES,
  FastMechanicDynamicsError,
  isFastMechanicDynamicsError,
  isFastMechanicDynamicsErrorCode,
} from '../errors/index.js';
import { THEME_IDS, getTheme, listThemes, contrastRatio, isWcagAA } from '../themes/index.js';
import { encodeJson, decodeJson, toTable, toCsv } from '../serialization/index.js';

test('version, config, and context immutability', () => {
  assert.equal(VERSION, '2.0.0');
  assert.equal(VERSION_DATE, '2026-12-12');
  assert.equal(requireVersion('2.0.0'), true);
  assert.throws(() => requireVersion('3.0.0'), (err: unknown) => isFastMechanicDynamicsError(err) && err.code === 'INVALID_OPTION');

  const updated = configureGlobal({ precision: 5, gravity: 9.8 });
  assert.equal(updated.precision, 5);
  assert.equal(getGlobalSetup().gravity, 9.8);
  assert.equal(Object.isFrozen(updated), true);

  const ctx = createContext({ locale: 'en', theme: 'blueprint-cad' });
  assert.equal(ctx.locale, 'en');
  assert.equal(ctx.theme, 'blueprint-cad');
  assert.equal(Object.isFrozen(ctx), true);
  assert.equal(Object.isFrozen(defaultContext), true);

  // Restore defaults
  configureGlobal({ locale: 'vi', theme: 'sgk-vietnam', precision: 4, gravity: 9.81 });
});

test('12 standard ErrorCodes and fail-fast input validation', () => {
  assert.equal(FASTMECHANICDYNAMICS_ERROR_CODES.length, 12);
  for (const code of FASTMECHANICDYNAMICS_ERROR_CODES) {
    assert.equal(isFastMechanicDynamicsErrorCode(code), true);
  }
  assert.equal(isFastMechanicDynamicsErrorCode('UNKNOWN'), false);

  const err = new FastMechanicDynamicsError('INVALID_INPUT', 'testOp', 'bad value', { field: 'x' });
  assert.equal(isFastMechanicDynamicsError(err), true);
  assert.match(err.message, /^\[INVALID_INPUT\] testOp:/);
  assert.equal(Object.isFrozen(err.details), true);

  // Reject invalid ID & unknown keys
  assert.throws(() => createBody('123bad', { mass: 2 }), (e: unknown) => isFastMechanicDynamicsError(e) && e.code === 'INVALID_ID');
  assert.throws(
    () => createBody('m1', { mass: 2, unknownKey: 1 } as never),
    (e: unknown) => isFastMechanicDynamicsError(e) && e.code === 'INVALID_OPTION',
  );
});

test('all 12 themes meet WCAG AA contrast >= 4.5', () => {
  assert.equal(THEME_IDS.length, 12);
  const all = listThemes();
  assert.equal(all.length, 12);
  for (const theme of all) {
    const ratio = contrastRatio(theme.slots.ink, theme.slots.canvas);
    assert.ok(ratio >= 4.5, `Theme ${theme.id} ink/canvas contrast ${ratio} < 4.5`);
    assert.equal(isWcagAA(theme.slots.ink, theme.slots.canvas), true);
    assert.equal(Object.isFrozen(theme), true);
    assert.equal(getTheme(theme.id).id, theme.id);
  }
});

test('serialization preserves BigInt, NaN, Infinity, and exports CSV', () => {
  const payload = {
    ratio: { num: 3n, den: 4n },
    inf: Number.POSITIVE_INFINITY,
    negInf: Number.NEGATIVE_INFINITY,
    nan: Number.NaN,
    g: PHYSICS_CONSTANTS.gStandard,
  };
  const json = encodeJson(payload);
  const decoded = decodeJson<typeof payload>(json);
  assert.equal(decoded.ratio.num, 3n);
  assert.equal(decoded.ratio.den, 4n);
  assert.equal(decoded.inf, Number.POSITIVE_INFINITY);
  assert.equal(decoded.negInf, Number.NEGATIVE_INFINITY);
  assert.equal(Number.isNaN(decoded.nan), true);
  assert.equal(Object.isFrozen(decoded), true);

  const tbl = toTable('Forces', ['Name', 'Magnitude (N)'], [
    ['P', 98.1],
    ['N', 84.96],
  ]);
  const csv = toCsv(tbl);
  assert.equal(csv, 'Name,Magnitude (N)\nP,98.1\nN,84.96');
});

test('unit conversions and immutable mechanical entities', () => {
  const speed = convertUnit(72, 'km/h', 'm/s');
  assert.ok(Math.abs(speed.value - 20) < 1e-9);
  const omega = convertUnit(60, 'rpm', 'rad/s');
  assert.ok(Math.abs(omega.value - 2 * Math.PI) < 1e-9);
  assert.throws(() => convertUnit(10, 'N', 'J'), (e: unknown) => isFastMechanicDynamicsError(e) && e.code === 'INVALID_INPUT');

  const f = createForceVector('F1', { magnitude: 50, angleDeg: 30, forceType: 'applied' });
  const b = createBody('m1', { mass: 5 });
  const rb = createRigidBody('disk1', { mass: 4, shape: 'solid-disk', radius: 0.5 });
  const sp = createSpring('k1', { stiffness: 200, extension: 0.1 });
  const inc = createInclinedPlane('ramp1', { angleDeg: 30, muStatic: 0.3, muKinetic: 0.2 });
  const sys = createMechanicalSystem('sys1', { topology: 'inclined-plane', bodies: [b], forces: [f], springs: [sp], inclinedPlane: inc });

  assert.equal(Object.isFrozen(f), true);
  assert.equal(Object.isFrozen(rb), true);
  assert.ok(Math.abs(rb.momentOfInertia - 0.5) < 1e-9);
  assert.equal(sys.bodies.length, 1);
});
