import { PHYSICS_CONSTANTS } from '../core/constants.js';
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
import { sumForces } from './vectors.js';
import type {
  BodyEntity,
  CentripetalDynamicsResult,
  ForceVectorEntity,
  FrictionResult,
  GravitationResult,
  HookeSpringResult,
  InclinedPlaneResult,
  NewtonSecondLawResult,
  NonInertialFrameResult,
  PulleySystemResult,
} from '../types/index.js';

export function solveNewtonSecondLaw(
  body: BodyEntity,
  forces: readonly ForceVectorEntity[],
  tolerance = 1e-6,
): NewtonSecondLawResult {
  if (body.kind !== 'body') {
    throw new FastMechanicDynamicsError('WRONG_KIND', 'solveNewtonSecondLaw', 'Expected BodyEntity.');
  }
  const sum = sumForces(forces, { tolerance });
  const c = sum.resultant.components;
  const ax = c.x / body.mass;
  const ay = c.y / body.mass;
  const az = c.z / body.mass;

  return deepFreeze({
    kind: 'newton-second-law' as const,
    mass: body.mass,
    netForce: c,
    netForceMagnitude: sum.magnitude,
    acceleration: { x: ax, y: ay, z: az },
    accelerationMagnitude: Math.hypot(ax, ay, az),
    isEquilibrium: sum.isEquilibrium,
  });
}

export interface SolveFrictionOptions {
  readonly normalForce: number;
  readonly muStatic: number;
  readonly muKinetic?: number | undefined;
  readonly muRolling?: number | undefined;
  readonly appliedTangentialForce: number;
}

export function solveFrictionForce(options: SolveFrictionOptions): FrictionResult {
  const obj = assertPlainObject(options, 'solveFrictionForce');
  rejectUnknownKeys(
    obj,
    ['normalForce', 'muStatic', 'muKinetic', 'muRolling', 'appliedTangentialForce'],
    'solveFrictionForce',
  );

  const normalForce = validateNonNegative(options.normalForce, 'solveFrictionForce', 'normalForce');
  const muStatic = validateNonNegative(options.muStatic, 'solveFrictionForce', 'muStatic');
  const muKinetic =
    options.muKinetic !== undefined
      ? validateNonNegative(options.muKinetic, 'solveFrictionForce', 'muKinetic')
      : muStatic * 0.8;
  const muRolling =
    options.muRolling !== undefined
      ? validateNonNegative(options.muRolling, 'solveFrictionForce', 'muRolling')
      : 0.02;
  const applied = validateFinite(options.appliedTangentialForce, 'solveFrictionForce', 'appliedTangentialForce');

  const maxStaticFriction = muStatic * normalForce;
  const kineticFriction = muKinetic * normalForce;
  const rollingFriction = muRolling * normalForce;

  const absApplied = Math.abs(applied);
  let regime: 'static' | 'impending-slip' | 'kinetic';
  let actualFriction: number;
  let netTangentialForce: number;

  if (absApplied < maxStaticFriction - 1e-9) {
    regime = 'static';
    actualFriction = absApplied;
    netTangentialForce = 0;
  } else if (Math.abs(absApplied - maxStaticFriction) <= 1e-9) {
    regime = 'impending-slip';
    actualFriction = maxStaticFriction;
    netTangentialForce = 0;
  } else {
    regime = 'kinetic';
    actualFriction = kineticFriction;
    netTangentialForce = Math.sign(applied) * (absApplied - kineticFriction);
  }

  return deepFreeze({
    kind: 'friction-force' as const,
    normalForce,
    maxStaticFriction,
    kineticFriction,
    rollingFriction,
    appliedTangentialForce: applied,
    actualFriction,
    regime,
    netTangentialForce,
  });
}

export interface SolveHookeSpringOptions {
  readonly stiffnesses: readonly number[];
  readonly mode?: 'single' | 'series' | 'parallel' | undefined;
  readonly extension: number;
}

export function solveHookeSpring(options: SolveHookeSpringOptions): HookeSpringResult {
  const obj = assertPlainObject(options, 'solveHookeSpring');
  rejectUnknownKeys(obj, ['stiffnesses', 'mode', 'extension'], 'solveHookeSpring');

  if (!Array.isArray(options.stiffnesses) || options.stiffnesses.length === 0) {
    throw new FastMechanicDynamicsError('MISSING_FIELD', 'solveHookeSpring', 'stiffnesses must be a non-empty array.');
  }
  const ks = options.stiffnesses.map((k, idx) => validatePositive(k, 'solveHookeSpring', `stiffnesses[${idx}]`));
  const mode = options.mode ?? (ks.length === 1 ? 'single' : 'parallel');
  const extension = validateFinite(options.extension, 'solveHookeSpring', 'extension');

  let kEq: number;
  if (mode === 'single') {
    kEq = ks[0] ?? 1;
  } else if (mode === 'parallel') {
    kEq = ks.reduce((acc, k) => acc + k, 0);
  } else if (mode === 'series') {
    const invSum = ks.reduce((acc, k) => acc + 1 / k, 0);
    kEq = 1 / invSum;
  } else {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'solveHookeSpring', `Invalid spring mode "${String(mode)}".`);
  }

  return deepFreeze({
    kind: 'hooke-spring' as const,
    equivalentStiffness: kEq,
    extension,
    restoringForce: -kEq * extension,
    elasticPotentialEnergy: 0.5 * kEq * extension * extension,
    combinationMode: mode,
  });
}

export interface SolveUniversalGravitationOptions {
  readonly m1?: number | undefined;
  readonly m2?: number | undefined;
  readonly distance?: number | undefined;
  readonly planetMass?: number | undefined;
  readonly planetRadius?: number | undefined;
  readonly altitude?: number | undefined;
}

export function solveUniversalGravitation(options: SolveUniversalGravitationOptions): GravitationResult {
  const obj = assertPlainObject(options, 'solveUniversalGravitation');
  rejectUnknownKeys(
    obj,
    ['m1', 'm2', 'distance', 'planetMass', 'planetRadius', 'altitude'],
    'solveUniversalGravitation',
  );

  const G = PHYSICS_CONSTANTS.G;
  const planetMass =
    options.planetMass !== undefined
      ? validatePositive(options.planetMass, 'solveUniversalGravitation', 'planetMass')
      : PHYSICS_CONSTANTS.earthMass;
  const planetRadius =
    options.planetRadius !== undefined
      ? validatePositive(options.planetRadius, 'solveUniversalGravitation', 'planetRadius')
      : PHYSICS_CONSTANTS.earthRadius;
  const altitude =
    options.altitude !== undefined
      ? validateNonNegative(options.altitude, 'solveUniversalGravitation', 'altitude')
      : 400_000;

  const rOrbit = planetRadius + altitude;
  const m1 = options.m1 !== undefined ? validatePositive(options.m1, 'solveUniversalGravitation', 'm1') : planetMass;
  const m2 = options.m2 !== undefined ? validatePositive(options.m2, 'solveUniversalGravitation', 'm2') : 1000;
  const dist = options.distance !== undefined ? validatePositive(options.distance, 'solveUniversalGravitation', 'distance') : rOrbit;

  const gravitationalForce = (G * m1 * m2) / (dist * dist);
  const surfaceGravity = (G * planetMass) / (planetRadius * planetRadius);
  const gravityAtAltitude = (G * planetMass) / (rOrbit * rOrbit);
  const orbitalSpeed = Math.sqrt((G * planetMass) / rOrbit);
  const orbitalPeriod = (2 * Math.PI * rOrbit) / orbitalSpeed;
  const firstCosmicVelocity = Math.sqrt((G * planetMass) / planetRadius);
  const secondCosmicVelocity = Math.SQRT2 * firstCosmicVelocity;

  return deepFreeze({
    kind: 'universal-gravitation' as const,
    gravitationalForce,
    surfaceGravity,
    gravityAtAltitude,
    orbitalSpeed,
    orbitalPeriod,
    firstCosmicVelocity,
    secondCosmicVelocity,
  });
}

export interface SolveInclinedPlaneOptions {
  readonly mass: number;
  readonly angleDeg: number;
  readonly muStatic?: number | undefined;
  readonly muKinetic?: number | undefined;
  readonly appliedForce?: number | undefined;
  readonly pullAngleDeg?: number | undefined;
  readonly gravity?: number | undefined;
}

export function solveInclinedPlane(options: SolveInclinedPlaneOptions): InclinedPlaneResult {
  const obj = assertPlainObject(options, 'solveInclinedPlane');
  rejectUnknownKeys(
    obj,
    ['mass', 'angleDeg', 'muStatic', 'muKinetic', 'appliedForce', 'pullAngleDeg', 'gravity'],
    'solveInclinedPlane',
  );

  const mass = validatePositive(options.mass, 'solveInclinedPlane', 'mass');
  const angleDeg = validateRange(options.angleDeg, 0, 89.9, 'solveInclinedPlane', 'angleDeg');
  const muKinetic =
    options.muKinetic !== undefined ? validateNonNegative(options.muKinetic, 'solveInclinedPlane', 'muKinetic') : 0;
  const muStatic =
    options.muStatic !== undefined ? validateNonNegative(options.muStatic, 'solveInclinedPlane', 'muStatic') : muKinetic;
  const appliedForce =
    options.appliedForce !== undefined ? validateFinite(options.appliedForce, 'solveInclinedPlane', 'appliedForce') : 0;
  const pullAngleDeg =
    options.pullAngleDeg !== undefined
      ? validateRange(options.pullAngleDeg, -89, 89, 'solveInclinedPlane', 'pullAngleDeg')
      : 0;
  const g = options.gravity !== undefined ? validatePositive(options.gravity, 'solveInclinedPlane', 'gravity') : 9.81;

  const angleRad = (angleDeg * Math.PI) / 180;
  const pullRad = (pullAngleDeg * Math.PI) / 180;

  const weight = mass * g;
  const weightParallel = weight * Math.sin(angleRad);
  const weightPerpendicular = weight * Math.cos(angleRad);

  // Positive parallel axis points UP the incline
  const fParallel = appliedForce * Math.cos(pullRad);
  const fPerp = appliedForce * Math.sin(pullRad);
  const normalForce = Math.max(0, weightPerpendicular - fPerp);

  const drivingForce = fParallel - weightParallel;
  const maxStaticFriction = muStatic * normalForce;
  const kineticFrictionMag = muKinetic * normalForce;

  let motionState: 'static-rest' | 'sliding-up' | 'sliding-down';
  let actualFriction: number;
  let netForceParallel: number;

  if (Math.abs(drivingForce) <= maxStaticFriction + 1e-9) {
    motionState = 'static-rest';
    actualFriction = -drivingForce;
    netForceParallel = 0;
  } else if (drivingForce > 0) {
    motionState = 'sliding-up';
    actualFriction = -kineticFrictionMag;
    netForceParallel = drivingForce - kineticFrictionMag;
  } else {
    motionState = 'sliding-down';
    actualFriction = kineticFrictionMag;
    netForceParallel = drivingForce + kineticFrictionMag;
  }

  const optimalPullAngleRad = Math.atan(muKinetic);
  const optimalPullAngleDeg = (optimalPullAngleRad * 180) / Math.PI;
  const denom = Math.cos(optimalPullAngleRad) + muKinetic * Math.sin(optimalPullAngleRad);
  const minForceToMoveUp = (weight * (Math.sin(angleRad) + muKinetic * Math.cos(angleRad))) / denom;
  const minForceHorizontal = (muKinetic * weight) / Math.sqrt(1 + muKinetic * muKinetic);

  return deepFreeze({
    kind: 'inclined-plane-dynamics' as const,
    mass,
    angleDeg,
    angleRad,
    weight,
    weightParallel,
    weightPerpendicular,
    normalForce,
    maxStaticFriction,
    actualFriction,
    appliedForce,
    pullAngleDeg,
    netForceParallel,
    acceleration: netForceParallel / mass,
    motionState,
    optimalPullAngleDeg,
    minForceToMoveUp,
    minForceHorizontal,
  });
}

export interface SolvePulleySystemOptions {
  readonly mode: 'atwood' | 'table' | 'inclined' | 'movable';
  readonly m1: number;
  readonly m2: number;
  readonly angleDeg?: number | undefined;
  readonly muKinetic?: number | undefined;
  readonly gravity?: number | undefined;
}

export function solvePulleySystem(options: SolvePulleySystemOptions): PulleySystemResult {
  const obj = assertPlainObject(options, 'solvePulleySystem');
  rejectUnknownKeys(obj, ['mode', 'm1', 'm2', 'angleDeg', 'muKinetic', 'gravity'], 'solvePulleySystem');

  const m1 = validatePositive(options.m1, 'solvePulleySystem', 'm1');
  const m2 = validatePositive(options.m2, 'solvePulleySystem', 'm2');
  const mu = options.muKinetic !== undefined ? validateNonNegative(options.muKinetic, 'solvePulleySystem', 'muKinetic') : 0;
  const g = options.gravity !== undefined ? validatePositive(options.gravity, 'solvePulleySystem', 'gravity') : 9.81;

  let acceleration = 0;
  let tension = 0;
  let pulleyReactionForce = 0;
  let normalForce = 0;
  let frictionForce = 0;
  let direction: 'm1-down' | 'm2-down' | 'stationary' = 'stationary';

  if (options.mode === 'atwood') {
    acceleration = ((m2 - m1) * g) / (m1 + m2);
    tension = (2 * m1 * m2 * g) / (m1 + m2);
    pulleyReactionForce = 2 * tension;
    direction = Math.abs(acceleration) < 1e-9 ? 'stationary' : acceleration > 0 ? 'm2-down' : 'm1-down';
  } else if (options.mode === 'table') {
    // m1 on horizontal table with friction mu, m2 hanging vertically
    normalForce = m1 * g;
    const maxFric = mu * normalForce;
    const drive = m2 * g;
    if (drive <= maxFric + 1e-9) {
      acceleration = 0;
      frictionForce = drive;
      tension = drive;
      direction = 'stationary';
    } else {
      frictionForce = maxFric;
      acceleration = (drive - frictionForce) / (m1 + m2);
      tension = m2 * (g - acceleration);
      direction = 'm2-down';
    }
    pulleyReactionForce = Math.SQRT2 * tension;
  } else if (options.mode === 'inclined') {
    // m1 on incline of angleDeg, m2 hanging vertically
    const angleDeg = options.angleDeg !== undefined ? validateRange(options.angleDeg, 0, 89.9, 'solvePulleySystem', 'angleDeg') : 30;
    const rad = (angleDeg * Math.PI) / 180;
    normalForce = m1 * g * Math.cos(rad);
    const maxFric = mu * normalForce;
    const p1x = m1 * g * Math.sin(rad);
    const diff = m2 * g - p1x;
    if (Math.abs(diff) <= maxFric + 1e-9) {
      acceleration = 0;
      frictionForce = Math.abs(diff);
      tension = m2 * g;
      direction = 'stationary';
    } else if (diff > 0) {
      frictionForce = maxFric;
      acceleration = (diff - frictionForce) / (m1 + m2);
      tension = m2 * (g - acceleration);
      direction = 'm2-down';
    } else {
      frictionForce = maxFric;
      acceleration = (diff + frictionForce) / (m1 + m2);
      tension = m2 * (g - acceleration);
      direction = 'm1-down';
    }
    // Angle between hanging rope (down) and inclined rope = pi/2 - rad
    const ropeAngle = Math.PI / 2 - rad;
    pulleyReactionForce = 2 * tension * Math.cos(ropeAngle / 2);
  } else if (options.mode === 'movable') {
    // m1 suspended on movable pulley (2T upward, acceleration a1 = a2/2), m2 hanging on free end (T upward, acceleration a2)
    // m1*g - 2T = m1*a1, T - m2*g = m2*(2*a1) => a1 = (m1 - 2*m2)*g / (m1 + 4*m2)
    const a1 = ((m1 - 2 * m2) * g) / (m1 + 4 * m2);
    acceleration = a1;
    tension = (3 * m1 * m2 * g) / (m1 + 4 * m2);
    pulleyReactionForce = 2 * tension;
    direction = Math.abs(a1) < 1e-9 ? 'stationary' : a1 > 0 ? 'm1-down' : 'm2-down';
  } else {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'solvePulleySystem', `Unknown pulley mode "${String(options.mode)}".`);
  }

  return deepFreeze({
    kind: 'pulley-system' as const,
    mode: options.mode,
    m1,
    m2,
    acceleration,
    tension,
    pulleyReactionForce,
    direction,
    normalForce,
    frictionForce,
  });
}

export interface SolveCentripetalDynamicsOptions {
  readonly scenario: 'convex-bridge' | 'concave-bridge' | 'conical-pendulum' | 'banked-curve';
  readonly mass: number;
  readonly radius: number;
  readonly speed?: number | undefined;
  readonly stringLength?: number | undefined;
  readonly angleDeg?: number | undefined;
  readonly gravity?: number | undefined;
}

export function solveCentripetalDynamics(options: SolveCentripetalDynamicsOptions): CentripetalDynamicsResult {
  const obj = assertPlainObject(options, 'solveCentripetalDynamics');
  rejectUnknownKeys(
    obj,
    ['scenario', 'mass', 'radius', 'speed', 'stringLength', 'angleDeg', 'gravity'],
    'solveCentripetalDynamics',
  );

  const mass = validatePositive(options.mass, 'solveCentripetalDynamics', 'mass');
  const radius = validatePositive(options.radius, 'solveCentripetalDynamics', 'radius');
  const g = options.gravity !== undefined ? validatePositive(options.gravity, 'solveCentripetalDynamics', 'gravity') : 9.81;

  if (options.scenario === 'convex-bridge' || options.scenario === 'concave-bridge') {
    const speed = validateNonNegative(options.speed ?? 15, 'solveCentripetalDynamics', 'speed');
    const fHt = (mass * speed * speed) / radius;
    const criticalSpeed = Math.sqrt(g * radius);
    const normal = options.scenario === 'convex-bridge' ? mass * g - fHt : mass * g + fHt;
    return deepFreeze({
      kind: 'centripetal-dynamics' as const,
      scenario: options.scenario,
      centripetalForce: fHt,
      normalOrTensionForce: Math.max(0, normal),
      criticalSpeed,
      optimalBankAngleDeg: 0,
      period: speed > 0 ? (2 * Math.PI * radius) / speed : null,
      losesContact: options.scenario === 'convex-bridge' && normal <= 0,
    });
  }

  if (options.scenario === 'conical-pendulum') {
    const length = validatePositive(options.stringLength ?? radius * 2, 'solveCentripetalDynamics', 'stringLength');
    const angleDeg =
      options.angleDeg !== undefined
        ? validateRange(options.angleDeg, 1, 89, 'solveCentripetalDynamics', 'angleDeg')
        : (Math.asin(Math.min(0.99, radius / length)) * 180) / Math.PI;
    const rad = (angleDeg * Math.PI) / 180;
    const rEff = length * Math.sin(rad);
    const tension = (mass * g) / Math.cos(rad);
    const fHt = tension * Math.sin(rad);
    const speed = Math.sqrt((fHt * rEff) / mass);
    const period = 2 * Math.PI * Math.sqrt((length * Math.cos(rad)) / g);
    return deepFreeze({
      kind: 'centripetal-dynamics' as const,
      scenario: 'conical-pendulum',
      centripetalForce: fHt,
      normalOrTensionForce: tension,
      criticalSpeed: speed,
      optimalBankAngleDeg: angleDeg,
      period,
      losesContact: false,
    });
  }

  if (options.scenario === 'banked-curve') {
    const speed = validatePositive(options.speed ?? 20, 'solveCentripetalDynamics', 'speed');
    const fHt = (mass * speed * speed) / radius;
    const optRad = Math.atan((speed * speed) / (radius * g));
    const normal = (mass * g) / Math.cos(optRad);
    return deepFreeze({
      kind: 'centripetal-dynamics' as const,
      scenario: 'banked-curve',
      centripetalForce: fHt,
      normalOrTensionForce: normal,
      criticalSpeed: speed,
      optimalBankAngleDeg: (optRad * 180) / Math.PI,
      period: (2 * Math.PI * radius) / speed,
      losesContact: false,
    });
  }

  throw new FastMechanicDynamicsError(
    'INVALID_OPTION',
    'solveCentripetalDynamics',
    `Unknown scenario "${String(options.scenario)}".`,
  );
}

export interface SolveNonInertialFrameOptions {
  readonly scenario: 'elevator' | 'accelerating-vehicle';
  readonly mass: number;
  readonly frameAcceleration: number;
  readonly gravity?: number | undefined;
}

export function solveNonInertialFrame(options: SolveNonInertialFrameOptions): NonInertialFrameResult {
  const obj = assertPlainObject(options, 'solveNonInertialFrame');
  rejectUnknownKeys(obj, ['scenario', 'mass', 'frameAcceleration', 'gravity'], 'solveNonInertialFrame');

  const mass = validatePositive(options.mass, 'solveNonInertialFrame', 'mass');
  const aFrame = validateFinite(options.frameAcceleration, 'solveNonInertialFrame', 'frameAcceleration');
  const g = options.gravity !== undefined ? validatePositive(options.gravity, 'solveNonInertialFrame', 'gravity') : 9.81;

  const inertialForce = -mass * aFrame;

  if (options.scenario === 'elevator') {
    // aFrame > 0 means accelerating upward
    const apparentGravity = g + aFrame;
    const apparentWeight = Math.max(0, mass * apparentGravity);
    return deepFreeze({
      kind: 'non-inertial-frame' as const,
      scenario: 'elevator',
      mass,
      frameAcceleration: aFrame,
      inertialForce,
      apparentWeight,
      apparentGravity,
      pendulumTiltAngleDeg: 0,
      isWeightless: apparentGravity <= 1e-6,
    });
  }

  if (options.scenario === 'accelerating-vehicle') {
    const apparentGravity = Math.hypot(g, aFrame);
    const apparentWeight = mass * apparentGravity;
    const tiltDeg = (Math.atan2(Math.abs(aFrame), g) * 180) / Math.PI;
    return deepFreeze({
      kind: 'non-inertial-frame' as const,
      scenario: 'accelerating-vehicle',
      mass,
      frameAcceleration: aFrame,
      inertialForce,
      apparentWeight,
      apparentGravity,
      pendulumTiltAngleDeg: tiltDeg,
      isWeightless: false,
    });
  }

  throw new FastMechanicDynamicsError(
    'INVALID_OPTION',
    'solveNonInertialFrame',
    `Unknown scenario "${String(options.scenario)}".`,
  );
}
