import { FastMechanicDynamicsError } from '../errors/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import {
  assertPlainObject,
  rejectUnknownKeys,
  validateFinite,
  validateIdentifier,
  validateNonNegative,
  validatePositive,
  validateRange,
} from '../internal/validation/index.js';
import type {
  BodyEntity,
  ForceCategory,
  ForceVectorEntity,
  HarmonicOscillatorEntity,
  Identifier,
  InclinedPlaneEntity,
  MechanicalSystemEntity,
  MechanicalSystemTopology,
  MechanicalWaveEntity,
  RigidBodyEntity,
  RigidShapeKind,
  SpringEntity,
  Vec2,
  Vec3,
} from '../types/index.js';

const FORCE_DEFAULTS: Readonly<Record<ForceCategory, { readonly label: string; readonly latex: string }>> =
  Object.freeze({
    gravity: { label: 'P', latex: '\\vec{P}' },
    normal: { label: 'N', latex: '\\vec{N}' },
    friction: { label: 'F_ms', latex: '\\vec{F}_{\\text{ms}}' },
    applied: { label: 'F', latex: '\\vec{F}' },
    tension: { label: 'T', latex: '\\vec{T}' },
    elastic: { label: 'F_đh', latex: '\\vec{F}_{\\text{đh}}' },
    centripetal: { label: 'F_ht', latex: '\\vec{F}_{\\text{ht}}' },
    inertial: { label: 'F_qt', latex: '\\vec{F}_{\\text{qt}}' },
    net: { label: 'F_hl', latex: '\\vec{F}_{\\text{hl}}' },
  });

export interface CreateForceVectorOptions {
  readonly fx?: number | undefined;
  readonly fy?: number | undefined;
  readonly fz?: number | undefined;
  readonly magnitude?: number | undefined;
  readonly angleDeg?: number | undefined;
  readonly angleRad?: number | undefined;
  readonly forceType?: ForceCategory | undefined;
  readonly label?: string | undefined;
  readonly latex?: string | undefined;
  readonly applicationPoint?: Vec2 | Vec3 | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export function createForceVector(id: Identifier, options: CreateForceVectorOptions): ForceVectorEntity {
  const validId = validateIdentifier(id, 'createForceVector');
  const obj = assertPlainObject(options, 'createForceVector');
  rejectUnknownKeys(
    obj,
    ['fx', 'fy', 'fz', 'magnitude', 'angleDeg', 'angleRad', 'forceType', 'label', 'latex', 'applicationPoint', 'meta'],
    'createForceVector',
  );

  const forceType: ForceCategory = options.forceType ?? 'applied';
  if (!(forceType in FORCE_DEFAULTS)) {
    throw new FastMechanicDynamicsError(
      'INVALID_OPTION',
      'createForceVector',
      `Unknown forceType "${String(forceType)}".`,
    );
  }

  let fx: number;
  let fy: number;
  let fz = 0;
  let dimension: 2 | 3 = 2;

  if (options.magnitude !== undefined) {
    const mag = validateNonNegative(options.magnitude, 'createForceVector', 'magnitude');
    const rad =
      options.angleRad !== undefined
        ? validateFinite(options.angleRad, 'createForceVector', 'angleRad')
        : options.angleDeg !== undefined
          ? (validateFinite(options.angleDeg, 'createForceVector', 'angleDeg') * Math.PI) / 180
          : 0;
    fx = mag * Math.cos(rad);
    fy = mag * Math.sin(rad);
  } else {
    fx = options.fx !== undefined ? validateFinite(options.fx, 'createForceVector', 'fx') : 0;
    fy = options.fy !== undefined ? validateFinite(options.fy, 'createForceVector', 'fy') : 0;
    if (options.fz !== undefined) {
      fz = validateFinite(options.fz, 'createForceVector', 'fz');
      dimension = 3;
    }
  }

  const magnitude = Math.hypot(fx, fy, fz);
  const angleRad = Math.atan2(fy, fx);
  const defaults = FORCE_DEFAULTS[forceType];

  const appPt = options.applicationPoint;
  const applicationPoint: Vec3 = {
    x: appPt ? validateFinite(appPt.x, 'createForceVector', 'applicationPoint.x') : 0,
    y: appPt ? validateFinite(appPt.y, 'createForceVector', 'applicationPoint.y') : 0,
    z: appPt && 'z' in appPt ? validateFinite(appPt.z, 'createForceVector', 'applicationPoint.z') : 0,
  };

  return deepFreeze({
    kind: 'force-vector' as const,
    id: validId,
    forceType,
    components: { x: fx, y: fy, z: fz },
    dimension,
    magnitude,
    angleRad,
    label: options.label ?? defaults.label,
    latex: options.latex ?? defaults.latex,
    applicationPoint,
    meta: options.meta,
  });
}

export interface CreateBodyOptions {
  readonly mass: number;
  readonly position?: Vec2 | Vec3 | undefined;
  readonly velocity?: Vec2 | Vec3 | undefined;
  readonly acceleration?: Vec2 | Vec3 | undefined;
  readonly label?: string | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

function toVec3(v: Vec2 | Vec3 | undefined, op: string, field: string): Vec3 {
  if (!v) return { x: 0, y: 0, z: 0 };
  return {
    x: validateFinite(v.x, op, `${field}.x`),
    y: validateFinite(v.y, op, `${field}.y`),
    z: 'z' in v ? validateFinite(v.z, op, `${field}.z`) : 0,
  };
}

export function createBody(id: Identifier, options: CreateBodyOptions): BodyEntity {
  const validId = validateIdentifier(id, 'createBody');
  const obj = assertPlainObject(options, 'createBody');
  rejectUnknownKeys(obj, ['mass', 'position', 'velocity', 'acceleration', 'label', 'meta'], 'createBody');

  const mass = validatePositive(options.mass, 'createBody', 'mass');
  return deepFreeze({
    kind: 'body' as const,
    id: validId,
    mass,
    position: toVec3(options.position, 'createBody', 'position'),
    velocity: toVec3(options.velocity, 'createBody', 'velocity'),
    acceleration: toVec3(options.acceleration, 'createBody', 'acceleration'),
    label: options.label ?? validId,
    meta: options.meta,
  });
}

export interface CreateRigidBodyOptions {
  readonly mass: number;
  readonly shape?: RigidShapeKind | undefined;
  readonly radius?: number | undefined;
  readonly length?: number | undefined;
  readonly axisOffset?: number | undefined;
  readonly momentOfInertia?: number | undefined;
  readonly angle?: number | undefined;
  readonly angularVelocity?: number | undefined;
  readonly angularAcceleration?: number | undefined;
  readonly label?: string | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export function computeBaseShapeInertia(
  shape: RigidShapeKind,
  mass: number,
  radius: number,
  length: number,
): number {
  switch (shape) {
    case 'point-mass':
    case 'hoop':
      return mass * radius * radius;
    case 'thin-rod-center':
      return (mass * length * length) / 12;
    case 'thin-rod-end':
      return (mass * length * length) / 3;
    case 'solid-disk':
    case 'solid-cylinder':
      return 0.5 * mass * radius * radius;
    case 'solid-sphere':
      return 0.4 * mass * radius * radius;
    case 'hollow-sphere':
      return (2 / 3) * mass * radius * radius;
    case 'custom':
      return mass * radius * radius;
  }
}

export function createRigidBody(id: Identifier, options: CreateRigidBodyOptions): RigidBodyEntity {
  const validId = validateIdentifier(id, 'createRigidBody');
  const obj = assertPlainObject(options, 'createRigidBody');
  rejectUnknownKeys(
    obj,
    [
      'mass',
      'shape',
      'radius',
      'length',
      'axisOffset',
      'momentOfInertia',
      'angle',
      'angularVelocity',
      'angularAcceleration',
      'label',
      'meta',
    ],
    'createRigidBody',
  );

  const mass = validatePositive(options.mass, 'createRigidBody', 'mass');
  const shape: RigidShapeKind = options.shape ?? (options.momentOfInertia !== undefined ? 'custom' : 'solid-disk');
  const radius = options.radius !== undefined ? validateNonNegative(options.radius, 'createRigidBody', 'radius') : 0.2;
  const length = options.length !== undefined ? validateNonNegative(options.length, 'createRigidBody', 'length') : 1;
  const axisOffset =
    options.axisOffset !== undefined ? validateNonNegative(options.axisOffset, 'createRigidBody', 'axisOffset') : 0;

  const inertia =
    options.momentOfInertia !== undefined
      ? validatePositive(options.momentOfInertia, 'createRigidBody', 'momentOfInertia')
      : computeBaseShapeInertia(shape, mass, radius, length) + mass * axisOffset * axisOffset;

  if (inertia <= 0) {
    throw new FastMechanicDynamicsError(
      'INVALID_INPUT',
      'createRigidBody',
      'Computed moment of inertia must be strictly positive. Provide positive radius, length, or momentOfInertia.',
    );
  }

  return deepFreeze({
    kind: 'rigid-body' as const,
    id: validId,
    mass,
    shape,
    radius,
    length,
    axisOffset,
    momentOfInertia: inertia,
    angle: options.angle !== undefined ? validateFinite(options.angle, 'createRigidBody', 'angle') : 0,
    angularVelocity:
      options.angularVelocity !== undefined
        ? validateFinite(options.angularVelocity, 'createRigidBody', 'angularVelocity')
        : 0,
    angularAcceleration:
      options.angularAcceleration !== undefined
        ? validateFinite(options.angularAcceleration, 'createRigidBody', 'angularAcceleration')
        : 0,
    label: options.label ?? validId,
    meta: options.meta,
  });
}

export interface CreateSpringOptions {
  readonly stiffness: number;
  readonly naturalLength?: number | undefined;
  readonly extension?: number | undefined;
  readonly damping?: number | undefined;
  readonly label?: string | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export function createSpring(id: Identifier, options: CreateSpringOptions): SpringEntity {
  const validId = validateIdentifier(id, 'createSpring');
  const obj = assertPlainObject(options, 'createSpring');
  rejectUnknownKeys(obj, ['stiffness', 'naturalLength', 'extension', 'damping', 'label', 'meta'], 'createSpring');

  const stiffness = validatePositive(options.stiffness, 'createSpring', 'stiffness');
  const naturalLength =
    options.naturalLength !== undefined ? validatePositive(options.naturalLength, 'createSpring', 'naturalLength') : 0.25;
  const extension = options.extension !== undefined ? validateFinite(options.extension, 'createSpring', 'extension') : 0;
  const damping = options.damping !== undefined ? validateNonNegative(options.damping, 'createSpring', 'damping') : 0;

  return deepFreeze({
    kind: 'spring' as const,
    id: validId,
    stiffness,
    naturalLength,
    extension,
    damping,
    label: options.label ?? validId,
    meta: options.meta,
  });
}

export interface CreateInclinedPlaneOptions {
  readonly angleDeg: number;
  readonly length?: number | undefined;
  readonly muStatic?: number | undefined;
  readonly muKinetic?: number | undefined;
  readonly label?: string | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export function createInclinedPlane(id: Identifier, options: CreateInclinedPlaneOptions): InclinedPlaneEntity {
  const validId = validateIdentifier(id, 'createInclinedPlane');
  const obj = assertPlainObject(options, 'createInclinedPlane');
  rejectUnknownKeys(obj, ['angleDeg', 'length', 'muStatic', 'muKinetic', 'label', 'meta'], 'createInclinedPlane');

  const angleDeg = validateRange(options.angleDeg, 0, 89.9, 'createInclinedPlane', 'angleDeg');
  const length = options.length !== undefined ? validatePositive(options.length, 'createInclinedPlane', 'length') : 5;
  const muKinetic =
    options.muKinetic !== undefined ? validateNonNegative(options.muKinetic, 'createInclinedPlane', 'muKinetic') : 0;
  const muStatic =
    options.muStatic !== undefined
      ? validateNonNegative(options.muStatic, 'createInclinedPlane', 'muStatic')
      : muKinetic;

  return deepFreeze({
    kind: 'inclined-plane' as const,
    id: validId,
    angleDeg,
    angleRad: (angleDeg * Math.PI) / 180,
    length,
    muStatic,
    muKinetic,
    label: options.label ?? validId,
    meta: options.meta,
  });
}

export interface CreateMechanicalSystemOptions {
  readonly topology?: MechanicalSystemTopology | undefined;
  readonly bodies: readonly BodyEntity[];
  readonly forces?: readonly ForceVectorEntity[] | undefined;
  readonly springs?: readonly SpringEntity[] | undefined;
  readonly inclinedPlane?: InclinedPlaneEntity | undefined;
  readonly gravity?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export function createMechanicalSystem(
  id: Identifier,
  options: CreateMechanicalSystemOptions,
): MechanicalSystemEntity {
  const validId = validateIdentifier(id, 'createMechanicalSystem');
  const obj = assertPlainObject(options, 'createMechanicalSystem');
  rejectUnknownKeys(
    obj,
    ['topology', 'bodies', 'forces', 'springs', 'inclinedPlane', 'gravity', 'meta'],
    'createMechanicalSystem',
  );

  if (!Array.isArray(options.bodies) || options.bodies.length === 0) {
    throw new FastMechanicDynamicsError(
      'MISSING_FIELD',
      'createMechanicalSystem',
      'MechanicalSystem requires at least one BodyEntity in "bodies".',
      { field: 'bodies' },
    );
  }

  const seenIds = new Set<string>();
  for (const b of options.bodies) {
    if (b.kind !== 'body') {
      throw new FastMechanicDynamicsError('WRONG_KIND', 'createMechanicalSystem', 'Expected BodyEntity in bodies.');
    }
    if (seenIds.has(b.id)) {
      throw new FastMechanicDynamicsError('DUPLICATE_ID', 'createMechanicalSystem', `Duplicate body id "${b.id}".`);
    }
    seenIds.add(b.id);
  }

  const gravity = options.gravity !== undefined ? validatePositive(options.gravity, 'createMechanicalSystem', 'gravity') : 9.81;

  return deepFreeze({
    kind: 'mechanical-system' as const,
    id: validId,
    topology: options.topology ?? 'free-body',
    bodies: [...options.bodies],
    forces: options.forces ? [...options.forces] : [],
    springs: options.springs ? [...options.springs] : [],
    inclinedPlane: options.inclinedPlane,
    gravity,
    meta: options.meta,
  });
}

export interface CreateHarmonicOscillatorOptions {
  readonly amplitude: number;
  readonly omega: number;
  readonly initialPhase?: number | undefined;
  readonly mass?: number | undefined;
  readonly damping?: number | undefined;
  readonly drivingAmplitude?: number | undefined;
  readonly drivingOmega?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export function createHarmonicOscillator(
  id: Identifier,
  options: CreateHarmonicOscillatorOptions,
): HarmonicOscillatorEntity {
  const validId = validateIdentifier(id, 'createHarmonicOscillator');
  const obj = assertPlainObject(options, 'createHarmonicOscillator');
  rejectUnknownKeys(
    obj,
    ['amplitude', 'omega', 'initialPhase', 'mass', 'damping', 'drivingAmplitude', 'drivingOmega', 'meta'],
    'createHarmonicOscillator',
  );

  const amplitude = validatePositive(options.amplitude, 'createHarmonicOscillator', 'amplitude');
  const omega = validatePositive(options.omega, 'createHarmonicOscillator', 'omega');
  const initialPhase =
    options.initialPhase !== undefined ? validateFinite(options.initialPhase, 'createHarmonicOscillator', 'initialPhase') : 0;
  const mass = options.mass !== undefined ? validatePositive(options.mass, 'createHarmonicOscillator', 'mass') : 1;
  const damping = options.damping !== undefined ? validateNonNegative(options.damping, 'createHarmonicOscillator', 'damping') : 0;
  const drivingAmplitude =
    options.drivingAmplitude !== undefined
      ? validateNonNegative(options.drivingAmplitude, 'createHarmonicOscillator', 'drivingAmplitude')
      : 0;
  const drivingOmega =
    options.drivingOmega !== undefined
      ? validateNonNegative(options.drivingOmega, 'createHarmonicOscillator', 'drivingOmega')
      : omega;

  const period = (2 * Math.PI) / omega;
  const frequency = 1 / period;

  return deepFreeze({
    kind: 'harmonic-oscillator' as const,
    id: validId,
    amplitude,
    omega,
    initialPhase,
    mass,
    damping,
    drivingAmplitude,
    drivingOmega,
    period,
    frequency,
    meta: options.meta,
  });
}

export interface CreateMechanicalWaveOptions {
  readonly amplitude: number;
  readonly frequency?: number | undefined;
  readonly waveSpeed?: number | undefined;
  readonly wavelength?: number | undefined;
  readonly initialPhase?: number | undefined;
  readonly direction?: 1 | -1 | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export function createMechanicalWave(id: Identifier, options: CreateMechanicalWaveOptions): MechanicalWaveEntity {
  const validId = validateIdentifier(id, 'createMechanicalWave');
  const obj = assertPlainObject(options, 'createMechanicalWave');
  rejectUnknownKeys(
    obj,
    ['amplitude', 'frequency', 'waveSpeed', 'wavelength', 'initialPhase', 'direction', 'meta'],
    'createMechanicalWave',
  );

  const amplitude = validatePositive(options.amplitude, 'createMechanicalWave', 'amplitude');
  let frequency = options.frequency;
  let waveSpeed = options.waveSpeed;
  let wavelength = options.wavelength;

  if (frequency !== undefined) validatePositive(frequency, 'createMechanicalWave', 'frequency');
  if (waveSpeed !== undefined) validatePositive(waveSpeed, 'createMechanicalWave', 'waveSpeed');
  if (wavelength !== undefined) validatePositive(wavelength, 'createMechanicalWave', 'wavelength');

  if (frequency !== undefined && waveSpeed !== undefined && wavelength === undefined) {
    wavelength = waveSpeed / frequency;
  } else if (frequency !== undefined && wavelength !== undefined && waveSpeed === undefined) {
    waveSpeed = frequency * wavelength;
  } else if (waveSpeed !== undefined && wavelength !== undefined && frequency === undefined) {
    frequency = waveSpeed / wavelength;
  } else if (frequency === undefined || waveSpeed === undefined || wavelength === undefined) {
    throw new FastMechanicDynamicsError(
      'MISSING_FIELD',
      'createMechanicalWave',
      'Provide at least two of { frequency, waveSpeed, wavelength }.',
    );
  }

  const omega = 2 * Math.PI * frequency;
  const waveNumber = (2 * Math.PI) / wavelength;
  const initialPhase =
    options.initialPhase !== undefined ? validateFinite(options.initialPhase, 'createMechanicalWave', 'initialPhase') : 0;
  const direction: 1 | -1 = options.direction === -1 ? -1 : 1;

  return deepFreeze({
    kind: 'mechanical-wave' as const,
    id: validId,
    amplitude,
    frequency,
    waveSpeed,
    wavelength,
    omega,
    waveNumber,
    initialPhase,
    direction,
    meta: options.meta,
  });
}
