import { FastMechanicDynamicsError } from '../errors/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import {
  assertPlainObject,
  rejectUnknownKeys,
  validateFinite,
  validateNonNegative,
  validatePositive,
  validateRange,
} from '../internal/validation/index.js';
import type {
  Collision1DResult,
  Collision2DResult,
  EnergyConservationResult,
  ImpulseMomentumResult,
  MechanicalWorkResult,
  RecoilExplosionResult,
  Vec2,
} from '../types/index.js';

export interface ComputeMechanicalWorkOptions {
  readonly mode?: 'constant' | 'variable-linear' | 'variable-samples' | undefined;
  readonly force?: number | undefined;
  readonly forceStart?: number | undefined;
  readonly forceEnd?: number | undefined;
  readonly forceSamples?: readonly { readonly x: number; readonly f: number }[] | undefined;
  readonly displacement?: number | undefined;
  readonly angleDeg?: number | undefined;
  readonly duration?: number | undefined;
  readonly instantaneousSpeed?: number | undefined;
}

export function computeMechanicalWork(options: ComputeMechanicalWorkOptions): MechanicalWorkResult {
  const obj = assertPlainObject(options, 'computeMechanicalWork');
  rejectUnknownKeys(
    obj,
    [
      'mode',
      'force',
      'forceStart',
      'forceEnd',
      'forceSamples',
      'displacement',
      'angleDeg',
      'duration',
      'instantaneousSpeed',
    ],
    'computeMechanicalWork',
  );

  const mode = options.mode ?? 'constant';
  const angleDeg =
    options.angleDeg !== undefined ? validateRange(options.angleDeg, -180, 180, 'computeMechanicalWork', 'angleDeg') : 0;
  const angleRad = (angleDeg * Math.PI) / 180;
  const duration =
    options.duration !== undefined ? validatePositive(options.duration, 'computeMechanicalWork', 'duration') : 1;

  let work = 0;
  let displacement = 0;
  let endForce = 0;

  if (mode === 'constant') {
    const f = validateFinite(options.force ?? 10, 'computeMechanicalWork', 'force');
    displacement = validateFinite(options.displacement ?? 5, 'computeMechanicalWork', 'displacement');
    work = f * displacement * Math.cos(angleRad);
    endForce = f;
  } else if (mode === 'variable-linear') {
    const f0 = validateFinite(options.forceStart ?? 0, 'computeMechanicalWork', 'forceStart');
    const f1 = validateFinite(options.forceEnd ?? 20, 'computeMechanicalWork', 'forceEnd');
    displacement = validateFinite(options.displacement ?? 4, 'computeMechanicalWork', 'displacement');
    work = 0.5 * (f0 + f1) * displacement * Math.cos(angleRad);
    endForce = f1;
  } else if (mode === 'variable-samples') {
    const samples = options.forceSamples;
    if (!Array.isArray(samples) || samples.length < 2) {
      throw new FastMechanicDynamicsError(
        'INVALID_INPUT',
        'computeMechanicalWork',
        'variable-samples mode requires at least 2 {x, f} points.',
      );
    }
    const sorted = [...samples].sort((a, b) => a.x - b.x);
    for (let i = 1; i < sorted.length; i += 1) {
      const prev = sorted[i - 1];
      const curr = sorted[i];
      if (!prev || !curr) continue;
      const dx = validateFinite(curr.x, 'computeMechanicalWork', 'x') - validateFinite(prev.x, 'computeMechanicalWork', 'x');
      const avgF =
        0.5 *
        (validateFinite(prev.f, 'computeMechanicalWork', 'f') + validateFinite(curr.f, 'computeMechanicalWork', 'f'));
      work += avgF * dx * Math.cos(angleRad);
    }
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    displacement = first && last ? last.x - first.x : 0;
    endForce = last ? last.f : 0;
  } else {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'computeMechanicalWork', `Unknown mode "${String(mode)}".`);
  }

  const instSpeed =
    options.instantaneousSpeed !== undefined
      ? validateFinite(options.instantaneousSpeed, 'computeMechanicalWork', 'instantaneousSpeed')
      : displacement / duration;

  return deepFreeze({
    kind: 'mechanical-work' as const,
    work,
    averagePower: work / duration,
    instantaneousPower: endForce * instSpeed * Math.cos(angleRad),
    displacement,
    angleDeg,
    mode,
  });
}

export interface SolveEnergyConservationOptions {
  readonly mass: number;
  readonly initialSpeed: number;
  readonly initialHeight: number;
  readonly finalHeight: number;
  readonly springStiffness?: number | undefined;
  readonly initialExtension?: number | undefined;
  readonly finalExtension?: number | undefined;
  readonly frictionForce?: number | undefined;
  readonly pathLength?: number | undefined;
  readonly gravity?: number | undefined;
  readonly steps?: number | undefined;
}

export function solveEnergyConservation(options: SolveEnergyConservationOptions): EnergyConservationResult {
  const obj = assertPlainObject(options, 'solveEnergyConservation');
  rejectUnknownKeys(
    obj,
    [
      'mass',
      'initialSpeed',
      'initialHeight',
      'finalHeight',
      'springStiffness',
      'initialExtension',
      'finalExtension',
      'frictionForce',
      'pathLength',
      'gravity',
      'steps',
    ],
    'solveEnergyConservation',
  );

  const m = validatePositive(options.mass, 'solveEnergyConservation', 'mass');
  const v0 = validateNonNegative(options.initialSpeed, 'solveEnergyConservation', 'initialSpeed');
  const h0 = validateFinite(options.initialHeight, 'solveEnergyConservation', 'initialHeight');
  const h1 = validateFinite(options.finalHeight, 'solveEnergyConservation', 'finalHeight');
  const k = options.springStiffness !== undefined ? validateNonNegative(options.springStiffness, 'solveEnergyConservation', 'springStiffness') : 0;
  const x0 = options.initialExtension !== undefined ? validateFinite(options.initialExtension, 'solveEnergyConservation', 'initialExtension') : 0;
  const x1 = options.finalExtension !== undefined ? validateFinite(options.finalExtension, 'solveEnergyConservation', 'finalExtension') : 0;
  const fFric = options.frictionForce !== undefined ? validateNonNegative(options.frictionForce, 'solveEnergyConservation', 'frictionForce') : 0;
  const pathLen = options.pathLength !== undefined ? validateNonNegative(options.pathLength, 'solveEnergyConservation', 'pathLength') : 0;
  const g = options.gravity !== undefined ? validatePositive(options.gravity, 'solveEnergyConservation', 'gravity') : 9.81;
  const steps = options.steps !== undefined ? Math.round(validateRange(options.steps, 2, 100, 'solveEnergyConservation', 'steps')) : 20;

  const initialKinetic = 0.5 * m * v0 * v0;
  const initialPotential = m * g * h0 + 0.5 * k * x0 * x0;
  const initialMechanical = initialKinetic + initialPotential;

  const frictionWorkLoss = fFric * pathLen;
  const finalPotential = m * g * h1 + 0.5 * k * x1 * x1;
  const finalMechanical = initialMechanical - frictionWorkLoss;
  const rawFinalKinetic = finalMechanical - finalPotential;
  const finalKinetic = Math.max(0, rawFinalKinetic);
  const finalSpeed = Math.sqrt((2 * finalKinetic) / m);

  const samples = [];
  for (let i = 0; i <= steps; i += 1) {
    const frac = i / steps;
    const h = h0 + (h1 - h0) * frac;
    const x = x0 + (x1 - x0) * frac;
    const loss = frictionWorkLoss * frac;
    const pot = m * g * h + 0.5 * k * x * x;
    const mech = initialMechanical - loss;
    const kin = Math.max(0, mech - pot);
    samples.push({ step: frac, kinetic: kin, potential: pot, mechanical: mech });
  }

  return deepFreeze({
    kind: 'energy-conservation' as const,
    initialKinetic,
    initialPotential,
    initialMechanical,
    finalKinetic,
    finalPotential,
    finalMechanical,
    frictionWorkLoss,
    finalSpeed,
    isConserved: frictionWorkLoss <= 1e-9,
    samples,
  });
}

export interface SolveImpulseMomentumOptions {
  readonly mass: number;
  readonly initialVelocity: Vec2;
  readonly finalVelocity: Vec2;
  readonly duration: number;
}

export function solveImpulseMomentum(options: SolveImpulseMomentumOptions): ImpulseMomentumResult {
  const obj = assertPlainObject(options, 'solveImpulseMomentum');
  rejectUnknownKeys(obj, ['mass', 'initialVelocity', 'finalVelocity', 'duration'], 'solveImpulseMomentum');

  const m = validatePositive(options.mass, 'solveImpulseMomentum', 'mass');
  const duration = validatePositive(options.duration, 'solveImpulseMomentum', 'duration');

  const vx0 = validateFinite(options.initialVelocity.x, 'solveImpulseMomentum', 'initialVelocity.x');
  const vy0 = validateFinite(options.initialVelocity.y, 'solveImpulseMomentum', 'initialVelocity.y');
  const vx1 = validateFinite(options.finalVelocity.x, 'solveImpulseMomentum', 'finalVelocity.x');
  const vy1 = validateFinite(options.finalVelocity.y, 'solveImpulseMomentum', 'finalVelocity.y');

  const p0 = { x: m * vx0, y: m * vy0 };
  const p1 = { x: m * vx1, y: m * vy1 };
  const dp = { x: p1.x - p0.x, y: p1.y - p0.y };
  const avgF = { x: dp.x / duration, y: dp.y / duration };

  return deepFreeze({
    kind: 'impulse-momentum' as const,
    initialMomentum: p0,
    finalMomentum: p1,
    deltaMomentum: dp,
    impulseMagnitude: Math.hypot(dp.x, dp.y),
    averageForce: avgF,
    averageForceMagnitude: Math.hypot(avgF.x, avgF.y),
    duration,
  });
}

export interface SolveCollision1DOptions {
  readonly m1: number;
  readonly m2: number;
  readonly v1: number;
  readonly v2: number;
  readonly mode?: 'elastic' | 'inelastic' | 'perfectly-inelastic' | undefined;
  readonly restitution?: number | undefined;
}

export function solveCollision1D(options: SolveCollision1DOptions): Collision1DResult {
  const obj = assertPlainObject(options, 'solveCollision1D');
  rejectUnknownKeys(obj, ['m1', 'm2', 'v1', 'v2', 'mode', 'restitution'], 'solveCollision1D');

  const m1 = validatePositive(options.m1, 'solveCollision1D', 'm1');
  const m2 = validatePositive(options.m2, 'solveCollision1D', 'm2');
  const v1 = validateFinite(options.v1, 'solveCollision1D', 'v1');
  const v2 = validateFinite(options.v2, 'solveCollision1D', 'v2');

  let e: number;
  let mode: 'elastic' | 'inelastic' | 'perfectly-inelastic';

  if (options.restitution !== undefined) {
    e = validateRange(options.restitution, 0, 1, 'solveCollision1D', 'restitution');
    mode = e === 1 ? 'elastic' : e === 0 ? 'perfectly-inelastic' : 'inelastic';
  } else {
    mode = options.mode ?? 'elastic';
    e = mode === 'elastic' ? 1 : mode === 'perfectly-inelastic' ? 0 : 0.5;
  }

  const totalMass = m1 + m2;
  const v1Final = (m1 * v1 + m2 * v2 + m2 * e * (v2 - v1)) / totalMass;
  const v2Final = (m1 * v1 + m2 * v2 + m1 * e * (v1 - v2)) / totalMass;

  const pInit = m1 * v1 + m2 * v2;
  const pFinal = m1 * v1Final + m2 * v2Final;
  const kInit = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  const kFinal = 0.5 * m1 * v1Final * v1Final + 0.5 * m2 * v2Final * v2Final;
  const energyLoss = Math.max(0, kInit - kFinal);

  return deepFreeze({
    kind: 'collision-1d' as const,
    mode,
    restitution: e,
    v1Initial: v1,
    v2Initial: v2,
    v1Final,
    v2Final,
    momentumInitial: pInit,
    momentumFinal: pFinal,
    kineticInitial: kInit,
    kineticFinal: kFinal,
    energyLoss,
    energyLossPercent: kInit > 1e-12 ? (energyLoss / kInit) * 100 : 0,
  });
}

export interface SolveCollision2DOptions {
  readonly m1: number;
  readonly m2: number;
  readonly v1: Vec2;
  readonly v2: Vec2;
  readonly normalAngleDeg?: number | undefined;
  readonly restitution?: number | undefined;
}

export function solveCollision2D(options: SolveCollision2DOptions): Collision2DResult {
  const obj = assertPlainObject(options, 'solveCollision2D');
  rejectUnknownKeys(obj, ['m1', 'm2', 'v1', 'v2', 'normalAngleDeg', 'restitution'], 'solveCollision2D');

  const m1 = validatePositive(options.m1, 'solveCollision2D', 'm1');
  const m2 = validatePositive(options.m2, 'solveCollision2D', 'm2');
  const v1x = validateFinite(options.v1.x, 'solveCollision2D', 'v1.x');
  const v1y = validateFinite(options.v1.y, 'solveCollision2D', 'v1.y');
  const v2x = validateFinite(options.v2.x, 'solveCollision2D', 'v2.x');
  const v2y = validateFinite(options.v2.y, 'solveCollision2D', 'v2.y');
  const e = options.restitution !== undefined ? validateRange(options.restitution, 0, 1, 'solveCollision2D', 'restitution') : 1;
  const nRad =
    ((options.normalAngleDeg !== undefined
      ? validateFinite(options.normalAngleDeg, 'solveCollision2D', 'normalAngleDeg')
      : 0) *
      Math.PI) /
    180;

  const nx = Math.cos(nRad);
  const ny = Math.sin(nRad);
  const tx = -ny;
  const ty = nx;

  const v1n = v1x * nx + v1y * ny;
  const v1t = v1x * tx + v1y * ty;
  const v2n = v2x * nx + v2y * ny;
  const v2t = v2x * tx + v2y * ty;

  const totalMass = m1 + m2;
  const v1nFinal = (m1 * v1n + m2 * v2n + m2 * e * (v2n - v1n)) / totalMass;
  const v2nFinal = (m1 * v1n + m2 * v2n + m1 * e * (v1n - v2n)) / totalMass;

  const v1Final: Vec2 = { x: v1nFinal * nx + v1t * tx, y: v1nFinal * ny + v1t * ty };
  const v2Final: Vec2 = { x: v2nFinal * nx + v2t * tx, y: v2nFinal * ny + v2t * ty };

  const pInit: Vec2 = { x: m1 * v1x + m2 * v2x, y: m1 * v1y + m2 * v2y };
  const pFinal: Vec2 = { x: m1 * v1Final.x + m2 * v2Final.x, y: m1 * v1Final.y + m2 * v2Final.y };
  const kInit = 0.5 * m1 * (v1x * v1x + v1y * v1y) + 0.5 * m2 * (v2x * v2x + v2y * v2y);
  const kFinal = 0.5 * m1 * (v1Final.x ** 2 + v1Final.y ** 2) + 0.5 * m2 * (v2Final.x ** 2 + v2Final.y ** 2);

  return deepFreeze({
    kind: 'collision-2d' as const,
    restitution: e,
    v1Final,
    v2Final,
    momentumInitial: pInit,
    momentumFinal: pFinal,
    kineticInitial: kInit,
    kineticFinal: kFinal,
    energyLoss: Math.max(0, kInit - kFinal),
    scatteringAngle1Deg: (Math.atan2(v1Final.y, v1Final.x) * 180) / Math.PI,
    scatteringAngle2Deg: (Math.atan2(v2Final.y, v2Final.x) * 180) / Math.PI,
  });
}

export interface SolveRecoilExplosionOptions {
  readonly m1: number;
  readonly m2: number;
  readonly initialVelocity?: Vec2 | undefined;
  readonly fragment1Velocity: Vec2;
}

export function solveRecoilExplosion(options: SolveRecoilExplosionOptions): RecoilExplosionResult {
  const obj = assertPlainObject(options, 'solveRecoilExplosion');
  rejectUnknownKeys(obj, ['m1', 'm2', 'initialVelocity', 'fragment1Velocity'], 'solveRecoilExplosion');

  const m1 = validatePositive(options.m1, 'solveRecoilExplosion', 'm1');
  const m2 = validatePositive(options.m2, 'solveRecoilExplosion', 'm2');
  const v0x = options.initialVelocity ? validateFinite(options.initialVelocity.x, 'solveRecoilExplosion', 'initialVelocity.x') : 0;
  const v0y = options.initialVelocity ? validateFinite(options.initialVelocity.y, 'solveRecoilExplosion', 'initialVelocity.y') : 0;
  const v1x = validateFinite(options.fragment1Velocity.x, 'solveRecoilExplosion', 'fragment1Velocity.x');
  const v1y = validateFinite(options.fragment1Velocity.y, 'solveRecoilExplosion', 'fragment1Velocity.y');

  const totalMass = m1 + m2;
  const v2x = (totalMass * v0x - m1 * v1x) / m2;
  const v2y = (totalMass * v0y - m1 * v1y) / m2;

  const k0 = 0.5 * totalMass * (v0x * v0x + v0y * v0y);
  const speed1 = Math.hypot(v1x, v1y);
  const speed2 = Math.hypot(v2x, v2y);
  const kAfter = 0.5 * m1 * speed1 * speed1 + 0.5 * m2 * speed2 * speed2;

  const dot = v1x * v2x + v1y * v2y;
  const cosTheta = speed1 > 1e-12 && speed2 > 1e-12 ? Math.max(-1, Math.min(1, dot / (speed1 * speed2))) : -1;
  const angleBetweenFragmentsDeg = (Math.acos(cosTheta) * 180) / Math.PI;

  return deepFreeze({
    kind: 'recoil-explosion' as const,
    totalMass,
    m1,
    m2,
    v1: { x: v1x, y: v1y },
    v2: { x: v2x, y: v2y },
    speed1,
    speed2,
    releasedEnergy: kAfter - k0,
    angleBetweenFragmentsDeg,
  });
}
