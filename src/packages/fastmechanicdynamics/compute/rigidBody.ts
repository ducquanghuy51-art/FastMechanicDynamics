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
  RigidBodyEntity,
  RigidEquilibriumResult,
  RotationalDynamicsResult,
  TorqueResult,
  Vec3,
} from '../types/index.js';

export interface ComputeTorqueOptions {
  readonly r?: Vec3 | undefined;
  readonly force?: Vec3 | undefined;
  readonly radius?: number | undefined;
  readonly forceMagnitude?: number | undefined;
  readonly angleDeg?: number | undefined;
}

export function computeTorque(options: ComputeTorqueOptions): TorqueResult {
  const obj = assertPlainObject(options, 'computeTorque');
  rejectUnknownKeys(obj, ['r', 'force', 'radius', 'forceMagnitude', 'angleDeg'], 'computeTorque');

  let tx = 0;
  let ty = 0;
  let tz = 0;
  let leverArm = 0;

  if (options.r && options.force) {
    const rx = validateFinite(options.r.x, 'computeTorque', 'r.x');
    const ry = validateFinite(options.r.y, 'computeTorque', 'r.y');
    const rz = validateFinite(options.r.z, 'computeTorque', 'r.z');
    const fx = validateFinite(options.force.x, 'computeTorque', 'force.x');
    const fy = validateFinite(options.force.y, 'computeTorque', 'force.y');
    const fz = validateFinite(options.force.z, 'computeTorque', 'force.z');

    tx = ry * fz - rz * fy;
    ty = rz * fx - rx * fz;
    tz = rx * fy - ry * fx;
    const fMag = Math.hypot(fx, fy, fz);
    leverArm = fMag > 1e-12 ? Math.hypot(tx, ty, tz) / fMag : 0;
  } else {
    const r = validateNonNegative(options.radius ?? 0.5, 'computeTorque', 'radius');
    const f = validateFinite(options.forceMagnitude ?? 20, 'computeTorque', 'forceMagnitude');
    const angleDeg =
      options.angleDeg !== undefined ? validateRange(options.angleDeg, -180, 180, 'computeTorque', 'angleDeg') : 90;
    const rad = (angleDeg * Math.PI) / 180;
    leverArm = Math.abs(r * Math.sin(rad));
    tz = r * f * Math.sin(rad);
  }

  const torqueMag = Math.abs(tz) > 1e-12 || (tx === 0 && ty === 0) ? tz : Math.hypot(tx, ty, tz);
  const rotationSense: 'ccw' | 'cw' | 'none' =
    Math.abs(tz) <= 1e-9 ? 'none' : tz > 0 ? 'ccw' : 'cw';

  return deepFreeze({
    kind: 'torque' as const,
    leverArm,
    torque: torqueMag,
    torqueVector: { x: tx, y: ty, z: tz },
    rotationSense,
  });
}

export interface LeverForceEntry {
  readonly arm: number;
  readonly force: number;
  readonly angleDeg?: number | undefined;
}

export interface SolveRigidEquilibriumOptions {
  readonly scenario: 'lever' | 'wall-ladder';
  readonly forces?: readonly LeverForceEntry[] | undefined;
  readonly mass?: number | undefined;
  readonly length?: number | undefined;
  readonly angleDeg?: number | undefined;
  readonly loadMass?: number | undefined;
  readonly loadFraction?: number | undefined;
  readonly gravity?: number | undefined;
  readonly tolerance?: number | undefined;
}

export function solveRigidEquilibrium(options: SolveRigidEquilibriumOptions): RigidEquilibriumResult {
  const obj = assertPlainObject(options, 'solveRigidEquilibrium');
  rejectUnknownKeys(
    obj,
    ['scenario', 'forces', 'mass', 'length', 'angleDeg', 'loadMass', 'loadFraction', 'gravity', 'tolerance'],
    'solveRigidEquilibrium',
  );

  const tol = options.tolerance !== undefined ? validatePositive(options.tolerance, 'solveRigidEquilibrium', 'tolerance') : 1e-6;
  const g = options.gravity !== undefined ? validatePositive(options.gravity, 'solveRigidEquilibrium', 'gravity') : 9.81;

  if (options.scenario === 'lever') {
    const entries = options.forces ?? [];
    if (entries.length === 0) {
      throw new FastMechanicDynamicsError('MISSING_FIELD', 'solveRigidEquilibrium', 'lever scenario requires forces.');
    }
    let netTorque = 0;
    let sumF = 0;
    for (const item of entries) {
      const arm = validateFinite(item.arm, 'solveRigidEquilibrium', 'arm');
      const force = validateFinite(item.force, 'solveRigidEquilibrium', 'force');
      const deg = item.angleDeg !== undefined ? validateFinite(item.angleDeg, 'solveRigidEquilibrium', 'angleDeg') : 90;
      const sinA = Math.sin((deg * Math.PI) / 180);
      netTorque += arm * force * sinA;
      sumF += force * sinA;
    }
    return deepFreeze({
      kind: 'rigid-equilibrium' as const,
      scenario: 'lever',
      netTorque,
      isEquilibrium: Math.abs(netTorque) <= tol,
      pivotReactionForce: Math.abs(sumF),
      wallNormalForce: 0,
      floorNormalForce: 0,
      requiredFrictionForce: 0,
      minFrictionCoefficient: 0,
    });
  }

  if (options.scenario === 'wall-ladder') {
    // Uniform ladder of mass m, length L leaning at angleDeg with floor against frictionless vertical wall
    const m = validatePositive(options.mass ?? 12, 'solveRigidEquilibrium', 'mass');
    const L = validatePositive(options.length ?? 4, 'solveRigidEquilibrium', 'length');
    const angleDeg = validateRange(options.angleDeg ?? 60, 5, 89, 'solveRigidEquilibrium', 'angleDeg');
    const mLoad = options.loadMass !== undefined ? validateNonNegative(options.loadMass, 'solveRigidEquilibrium', 'loadMass') : 0;
    const loadFrac =
      options.loadFraction !== undefined ? validateRange(options.loadFraction, 0, 1, 'solveRigidEquilibrium', 'loadFraction') : 0.7;

    const rad = (angleDeg * Math.PI) / 180;
    const floorNormalForce = (m + mLoad) * g;
    // Taking torques about floor contact: N_wall * L * sin(theta) = m*g*(L/2)*cos(theta) + mLoad*g*(loadFrac*L)*cos(theta)
    const wallNormalForce =
      ((m * g * 0.5 + mLoad * g * loadFrac) * L * Math.cos(rad)) / (L * Math.sin(rad));
    const requiredFrictionForce = wallNormalForce;
    const minFrictionCoefficient = requiredFrictionForce / floorNormalForce;

    return deepFreeze({
      kind: 'rigid-equilibrium' as const,
      scenario: 'wall-ladder',
      netTorque: 0,
      isEquilibrium: true,
      pivotReactionForce: Math.hypot(floorNormalForce, requiredFrictionForce),
      wallNormalForce,
      floorNormalForce,
      requiredFrictionForce,
      minFrictionCoefficient,
    });
  }

  throw new FastMechanicDynamicsError(
    'INVALID_OPTION',
    'solveRigidEquilibrium',
    `Unknown scenario "${String(options.scenario)}".`,
  );
}

export function isRigidEquilibrium(forces: readonly LeverForceEntry[], tolerance = 1e-6): boolean {
  return solveRigidEquilibrium({ scenario: 'lever', forces, tolerance }).isEquilibrium;
}

export interface SolveRotationalDynamicsOptions {
  readonly scenario: 'fixed-axis' | 'rolling-incline' | 'massive-pulley';
  readonly rigidBody: RigidBodyEntity;
  readonly netTorque?: number | undefined;
  readonly angleDeg?: number | undefined;
  readonly m1?: number | undefined;
  readonly m2?: number | undefined;
  readonly time?: number | undefined;
  readonly gravity?: number | undefined;
}

export function solveRotationalDynamics(options: SolveRotationalDynamicsOptions): RotationalDynamicsResult {
  const obj = assertPlainObject(options, 'solveRotationalDynamics');
  rejectUnknownKeys(
    obj,
    ['scenario', 'rigidBody', 'netTorque', 'angleDeg', 'm1', 'm2', 'time', 'gravity'],
    'solveRotationalDynamics',
  );

  if (options.rigidBody.kind !== 'rigid-body') {
    throw new FastMechanicDynamicsError('WRONG_KIND', 'solveRotationalDynamics', 'Expected RigidBodyEntity.');
  }

  const body = options.rigidBody;
  const I = body.momentOfInertia;
  const R = body.radius > 0 ? body.radius : 0.2;
  const g = options.gravity !== undefined ? validatePositive(options.gravity, 'solveRotationalDynamics', 'gravity') : 9.81;
  const time = options.time !== undefined ? validateNonNegative(options.time, 'solveRotationalDynamics', 'time') : 2;

  if (options.scenario === 'fixed-axis') {
    const netTorque = validateFinite(options.netTorque ?? 5, 'solveRotationalDynamics', 'netTorque');
    const alpha = netTorque / I;
    const omega = body.angularVelocity + alpha * time;
    return deepFreeze({
      kind: 'rotational-dynamics' as const,
      scenario: 'fixed-axis',
      momentOfInertia: I,
      netTorque,
      angularAcceleration: alpha,
      linearAcceleration: alpha * R,
      tension1: 0,
      tension2: 0,
      frictionForce: 0,
      rotationalKineticEnergy: 0.5 * I * omega * omega,
      translationalKineticEnergy: 0,
    });
  }

  if (options.scenario === 'rolling-incline') {
    const angleDeg = validateRange(options.angleDeg ?? 30, 0.1, 89, 'solveRotationalDynamics', 'angleDeg');
    const rad = (angleDeg * Math.PI) / 180;
    const inertiaFactor = I / (body.mass * R * R);
    const a = (g * Math.sin(rad)) / (1 + inertiaFactor);
    const alpha = a / R;
    const frictionForce = (I * alpha) / R;
    const v = a * time;
    const omega = alpha * time;
    return deepFreeze({
      kind: 'rotational-dynamics' as const,
      scenario: 'rolling-incline',
      momentOfInertia: I,
      netTorque: frictionForce * R,
      angularAcceleration: alpha,
      linearAcceleration: a,
      tension1: 0,
      tension2: 0,
      frictionForce,
      rotationalKineticEnergy: 0.5 * I * omega * omega,
      translationalKineticEnergy: 0.5 * body.mass * v * v,
    });
  }

  if (options.scenario === 'massive-pulley') {
    const m1 = validatePositive(options.m1 ?? 2, 'solveRotationalDynamics', 'm1');
    const m2 = validatePositive(options.m2 ?? 5, 'solveRotationalDynamics', 'm2');
    // (m2 - m1)*g = (m1 + m2 + I/R^2)*a
    const eqMass = m1 + m2 + I / (R * R);
    const a = ((m2 - m1) * g) / eqMass;
    const alpha = a / R;
    const tension1 = m1 * (g + a);
    const tension2 = m2 * (g - a);
    const netTorque = (tension2 - tension1) * R;
    const v = a * time;
    const omega = alpha * time;
    return deepFreeze({
      kind: 'rotational-dynamics' as const,
      scenario: 'massive-pulley',
      momentOfInertia: I,
      netTorque,
      angularAcceleration: alpha,
      linearAcceleration: a,
      tension1,
      tension2,
      frictionForce: 0,
      rotationalKineticEnergy: 0.5 * I * omega * omega,
      translationalKineticEnergy: 0.5 * (m1 + m2) * v * v,
    });
  }

  throw new FastMechanicDynamicsError(
    'INVALID_OPTION',
    'solveRotationalDynamics',
    `Unknown scenario "${String(options.scenario)}".`,
  );
}
