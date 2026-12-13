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
  CircularMotionResult,
  FreeFallResult,
  LinearMotionResult,
  LinearMotionSample,
  ProjectileMotionResult,
  ProjectilePoint,
  RelativeVelocityResult,
  Vec2,
} from '../types/index.js';

export interface SolveLinearMotionOptions {
  readonly x0?: number | undefined;
  readonly v0: number;
  readonly a?: number | undefined;
  readonly time: number;
  readonly steps?: number | undefined;
}

export function solveLinearMotion(options: SolveLinearMotionOptions): LinearMotionResult {
  const obj = assertPlainObject(options, 'solveLinearMotion');
  rejectUnknownKeys(obj, ['x0', 'v0', 'a', 'time', 'steps'], 'solveLinearMotion');

  const x0 = options.x0 !== undefined ? validateFinite(options.x0, 'solveLinearMotion', 'x0') : 0;
  const v0 = validateFinite(options.v0, 'solveLinearMotion', 'v0');
  const a = options.a !== undefined ? validateFinite(options.a, 'solveLinearMotion', 'a') : 0;
  const time = validateNonNegative(options.time, 'solveLinearMotion', 'time');
  const steps = options.steps !== undefined ? Math.round(validateRange(options.steps, 2, 500, 'solveLinearMotion', 'steps')) : 40;

  const displacement = v0 * time + 0.5 * a * time * time;
  const position = x0 + displacement;
  const velocity = v0 + a * time;

  let turningTime: number | null = null;
  let distanceTraveled = Math.abs(displacement);
  if (Math.abs(a) > 1e-12) {
    const tTurn = -v0 / a;
    if (tTurn > 0 && tTurn < time) {
      turningTime = tTurn;
      const d1 = Math.abs(v0 * tTurn + 0.5 * a * tTurn * tTurn);
      const xTurn = x0 + v0 * tTurn + 0.5 * a * tTurn * tTurn;
      const d2 = Math.abs(position - xTurn);
      distanceTraveled = d1 + d2;
    }
  }

  const samples: LinearMotionSample[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (time * i) / steps;
    samples.push({
      t,
      x: x0 + v0 * t + 0.5 * a * t * t,
      v: v0 + a * t,
      a,
    });
  }

  return deepFreeze({
    kind: 'linear-motion' as const,
    x0,
    v0,
    a,
    time,
    position,
    displacement,
    distanceTraveled,
    velocity,
    averageVelocity: time > 0 ? displacement / time : v0,
    turningTime,
    samples,
  });
}

export interface SolveFreeFallOptions {
  readonly height: number;
  readonly v0?: number | undefined;
  readonly gravity?: number | undefined;
  readonly steps?: number | undefined;
}

export function solveFreeFall(options: SolveFreeFallOptions): FreeFallResult {
  const obj = assertPlainObject(options, 'solveFreeFall');
  rejectUnknownKeys(obj, ['height', 'v0', 'gravity', 'steps'], 'solveFreeFall');

  const height = validatePositive(options.height, 'solveFreeFall', 'height');
  const v0 = options.v0 !== undefined ? validateNonNegative(options.v0, 'solveFreeFall', 'v0') : 0;
  const gravity = options.gravity !== undefined ? validatePositive(options.gravity, 'solveFreeFall', 'gravity') : 9.81;
  const steps = options.steps !== undefined ? Math.round(validateRange(options.steps, 2, 400, 'solveFreeFall', 'steps')) : 32;

  // 0.5*g*t^2 + v0*t - h = 0
  const fallTime = (-v0 + Math.sqrt(v0 * v0 + 2 * gravity * height)) / gravity;
  const impactVelocity = v0 + gravity * fallTime;

  const tPrev = Math.max(0, fallTime - 1);
  const distPrev = v0 * tPrev + 0.5 * gravity * tPrev * tPrev;
  const lastSecondDistance = height - distPrev;

  const samples: LinearMotionSample[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (fallTime * i) / steps;
    samples.push({
      t,
      x: height - (v0 * t + 0.5 * gravity * t * t),
      v: -(v0 + gravity * t),
      a: -gravity,
    });
  }

  return deepFreeze({
    kind: 'free-fall' as const,
    height,
    v0,
    gravity,
    fallTime,
    impactVelocity,
    lastSecondDistance,
    samples,
  });
}

export interface SolveProjectileMotionOptions {
  readonly v0: number;
  readonly angleDeg?: number | undefined;
  readonly initialHeight?: number | undefined;
  readonly gravity?: number | undefined;
  readonly queryTime?: number | undefined;
  readonly steps?: number | undefined;
}

export function solveProjectileMotion(options: SolveProjectileMotionOptions): ProjectileMotionResult {
  const obj = assertPlainObject(options, 'solveProjectileMotion');
  rejectUnknownKeys(
    obj,
    ['v0', 'angleDeg', 'initialHeight', 'gravity', 'queryTime', 'steps'],
    'solveProjectileMotion',
  );

  const v0 = validatePositive(options.v0, 'solveProjectileMotion', 'v0');
  const angleDeg =
    options.angleDeg !== undefined ? validateRange(options.angleDeg, -89.9, 89.9, 'solveProjectileMotion', 'angleDeg') : 45;
  const initialHeight =
    options.initialHeight !== undefined
      ? validateNonNegative(options.initialHeight, 'solveProjectileMotion', 'initialHeight')
      : 0;
  const gravity =
    options.gravity !== undefined ? validatePositive(options.gravity, 'solveProjectileMotion', 'gravity') : 9.81;
  const steps =
    options.steps !== undefined ? Math.round(validateRange(options.steps, 4, 400, 'solveProjectileMotion', 'steps')) : 48;

  const launchAngleRad = (angleDeg * Math.PI) / 180;
  const vx0 = v0 * Math.cos(launchAngleRad);
  const vy0 = v0 * Math.sin(launchAngleRad);

  const flightTime = (vy0 + Math.sqrt(vy0 * vy0 + 2 * gravity * initialHeight)) / gravity;
  const timeToApex = vy0 > 0 ? vy0 / gravity : 0;
  const maxHeight = vy0 > 0 ? initialHeight + (vy0 * vy0) / (2 * gravity) : initialHeight;
  const range = vx0 * flightTime;

  const stateAt = (t: number): ProjectilePoint => {
    const x = vx0 * t;
    const y = Math.max(0, initialHeight + vy0 * t - 0.5 * gravity * t * t);
    const vx = vx0;
    const vy = vy0 - gravity * t;
    return {
      t,
      x,
      y,
      vx,
      vy,
      speed: Math.hypot(vx, vy),
      ax: 0,
      ay: -gravity,
    };
  };

  const vyImpact = vy0 - gravity * flightTime;
  const impactSpeed = Math.hypot(vx0, vyImpact);
  const impactAngleDeg = (Math.atan2(vyImpact, vx0) * 180) / Math.PI;

  const qTime =
    options.queryTime !== undefined
      ? validateRange(options.queryTime, 0, flightTime, 'solveProjectileMotion', 'queryTime')
      : flightTime * 0.5;

  const trajectory: ProjectilePoint[] = [];
  for (let i = 0; i <= steps; i += 1) {
    trajectory.push(stateAt((flightTime * i) / steps));
  }

  return deepFreeze({
    kind: 'projectile-motion' as const,
    v0,
    launchAngleDeg: angleDeg,
    launchAngleRad,
    initialHeight,
    gravity,
    vx0,
    vy0,
    timeToApex,
    maxHeight,
    flightTime,
    range,
    impactSpeed,
    impactAngleDeg,
    stateAtQueryTime: stateAt(qTime),
    trajectory,
  });
}

export function addRelativeVelocity(v12: Vec2, v23: Vec2): RelativeVelocityResult {
  const v12Obj = assertPlainObject(v12, 'addRelativeVelocity', 'v12');
  const v23Obj = assertPlainObject(v23, 'addRelativeVelocity', 'v23');
  rejectUnknownKeys(v12Obj, ['x', 'y'], 'addRelativeVelocity');
  rejectUnknownKeys(v23Obj, ['x', 'y'], 'addRelativeVelocity');

  const x12 = validateFinite(v12.x, 'addRelativeVelocity', 'v12.x');
  const y12 = validateFinite(v12.y, 'addRelativeVelocity', 'v12.y');
  const x23 = validateFinite(v23.x, 'addRelativeVelocity', 'v23.x');
  const y23 = validateFinite(v23.y, 'addRelativeVelocity', 'v23.y');

  const x13 = x12 + x23;
  const y13 = y12 + y23;

  return deepFreeze({
    kind: 'relative-velocity' as const,
    v12: { x: x12, y: y12 },
    v23: { x: x23, y: y23 },
    v13: { x: x13, y: y13 },
    speed13: Math.hypot(x13, y13),
    angleDeg: (Math.atan2(y13, x13) * 180) / Math.PI,
  });
}

export interface SolveCircularMotionOptions {
  readonly radius: number;
  readonly omega0: number;
  readonly alpha?: number | undefined;
  readonly time?: number | undefined;
}

export function solveCircularMotion(options: SolveCircularMotionOptions): CircularMotionResult {
  const obj = assertPlainObject(options, 'solveCircularMotion');
  rejectUnknownKeys(obj, ['radius', 'omega0', 'alpha', 'time'], 'solveCircularMotion');

  const radius = validatePositive(options.radius, 'solveCircularMotion', 'radius');
  const omega0 = validateFinite(options.omega0, 'solveCircularMotion', 'omega0');
  const alpha = options.alpha !== undefined ? validateFinite(options.alpha, 'solveCircularMotion', 'alpha') : 0;
  const time = options.time !== undefined ? validateNonNegative(options.time, 'solveCircularMotion', 'time') : 1;

  const omega = omega0 + alpha * time;
  const theta = omega0 * time + 0.5 * alpha * time * time;
  const arcLength = Math.abs(theta) * radius;
  const linearSpeed = Math.abs(omega) * radius;
  const absOmega = Math.abs(omega);
  const period = absOmega > 1e-12 ? (2 * Math.PI) / absOmega : null;
  const frequency = absOmega / (2 * Math.PI);
  const centripetalAcceleration = omega * omega * radius;
  const tangentialAcceleration = alpha * radius;
  const totalAcceleration = Math.hypot(centripetalAcceleration, tangentialAcceleration);

  return deepFreeze({
    kind: 'circular-motion' as const,
    radius,
    omega0,
    alpha,
    time,
    omega,
    theta,
    arcLength,
    linearSpeed,
    period,
    frequency,
    centripetalAcceleration,
    tangentialAcceleration,
    totalAcceleration,
  });
}
