import { computeBaseShapeInertia, createForceVector } from '../core/factories.js';
import { FastMechanicDynamicsError } from '../errors/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import {
  assertPlainObject,
  rejectUnknownKeys,
  validateFinite,
  validateNonNegative,
  validatePositive,
} from '../internal/validation/index.js';
import type {
  ForceDecompositionResult,
  ForceSumResult,
  ForceVectorEntity,
  MomentOfInertiaResult,
  RigidShapeKind,
} from '../types/index.js';

export interface SumForcesOptions {
  readonly id?: string | undefined;
  readonly tolerance?: number | undefined;
}

export function sumForces(
  forces: readonly ForceVectorEntity[],
  options?: SumForcesOptions,
): ForceSumResult {
  if (!Array.isArray(forces)) {
    throw new FastMechanicDynamicsError('INVALID_INPUT', 'sumForces', 'forces must be an array of ForceVectorEntity.');
  }
  if (options !== undefined) {
    const obj = assertPlainObject(options, 'sumForces');
    rejectUnknownKeys(obj, ['id', 'tolerance'], 'sumForces');
  }
  const tol = options?.tolerance !== undefined ? validatePositive(options.tolerance, 'sumForces', 'tolerance') : 1e-6;

  let sx = 0;
  let sy = 0;
  let sz = 0;
  let has3D = false;

  for (const f of forces) {
    if (f.kind !== 'force-vector') {
      throw new FastMechanicDynamicsError('WRONG_KIND', 'sumForces', 'Expected ForceVectorEntity element.');
    }
    sx += f.components.x;
    sy += f.components.y;
    sz += f.components.z;
    if (f.dimension === 3 || f.components.z !== 0) {
      has3D = true;
    }
  }

  const resultant = createForceVector(options?.id ?? 'F_hl', {
    fx: sx,
    fy: sy,
    ...(has3D ? { fz: sz } : {}),
    forceType: 'net',
    label: 'F_hl',
    latex: '\\vec{F}_{\\text{hl}}',
  });

  const angleDeg = (resultant.angleRad * 180) / Math.PI;
  return deepFreeze({
    kind: 'force-sum' as const,
    resultant,
    forceCount: forces.length,
    magnitude: resultant.magnitude,
    angleRad: resultant.angleRad,
    angleDeg,
    isEquilibrium: resultant.magnitude <= tol,
  });
}

export interface DecomposeForceOptions {
  readonly axisAngleDeg?: number | undefined;
  readonly axisAngleRad?: number | undefined;
}

export function decomposeForce(
  force: ForceVectorEntity,
  options?: DecomposeForceOptions,
): ForceDecompositionResult {
  if (force.kind !== 'force-vector') {
    throw new FastMechanicDynamicsError('WRONG_KIND', 'decomposeForce', 'Expected ForceVectorEntity.');
  }
  if (options !== undefined) {
    const obj = assertPlainObject(options, 'decomposeForce');
    rejectUnknownKeys(obj, ['axisAngleDeg', 'axisAngleRad'], 'decomposeForce');
  }
  const axisAngleRad =
    options?.axisAngleRad !== undefined
      ? validateFinite(options.axisAngleRad, 'decomposeForce', 'axisAngleRad')
      : options?.axisAngleDeg !== undefined
        ? (validateFinite(options.axisAngleDeg, 'decomposeForce', 'axisAngleDeg') * Math.PI) / 180
        : 0;

  const cosA = Math.cos(axisAngleRad);
  const sinA = Math.sin(axisAngleRad);
  const fx = force.components.x;
  const fy = force.components.y;

  // Unit vector along inclined axis u = (cosA, sinA), normal n = (-sinA, cosA)
  const parallelComponent = fx * cosA + fy * sinA;
  const perpendicularComponent = -fx * sinA + fy * cosA;

  return deepFreeze({
    kind: 'force-decomposition' as const,
    axisAngleRad,
    axisAngleDeg: (axisAngleRad * 180) / Math.PI,
    parallelComponent,
    perpendicularComponent,
    parallelVector: { x: parallelComponent * cosA, y: parallelComponent * sinA },
    perpendicularVector: { x: -perpendicularComponent * sinA, y: perpendicularComponent * cosA },
    originalMagnitude: Math.hypot(fx, fy),
  });
}

export function isInStaticEquilibrium(forces: readonly ForceVectorEntity[], tolerance = 1e-6): boolean {
  return sumForces(forces, { tolerance }).isEquilibrium;
}

export interface ComputeMomentOfInertiaOptions {
  readonly shape: RigidShapeKind;
  readonly mass: number;
  readonly radius?: number | undefined;
  readonly length?: number | undefined;
  readonly axisOffset?: number | undefined;
}

const INERTIA_LATEX: Readonly<Record<RigidShapeKind, string>> = Object.freeze({
  'point-mass': 'I = mR^2',
  'thin-rod-center': 'I = \\frac{1}{12}mL^2',
  'thin-rod-end': 'I = \\frac{1}{3}mL^2',
  'solid-disk': 'I = \\frac{1}{2}mR^2',
  hoop: 'I = mR^2',
  'solid-cylinder': 'I = \\frac{1}{2}mR^2',
  'solid-sphere': 'I = \\frac{2}{5}mR^2',
  'hollow-sphere': 'I = \\frac{2}{3}mR^2',
  custom: 'I = mR^2',
});

export function computeMomentOfInertia(options: ComputeMomentOfInertiaOptions): MomentOfInertiaResult {
  const obj = assertPlainObject(options, 'computeMomentOfInertia');
  rejectUnknownKeys(obj, ['shape', 'mass', 'radius', 'length', 'axisOffset'], 'computeMomentOfInertia');

  const mass = validatePositive(options.mass, 'computeMomentOfInertia', 'mass');
  const radius = options.radius !== undefined ? validateNonNegative(options.radius, 'computeMomentOfInertia', 'radius') : 0;
  const length = options.length !== undefined ? validateNonNegative(options.length, 'computeMomentOfInertia', 'length') : 0;
  const axisOffset =
    options.axisOffset !== undefined ? validateNonNegative(options.axisOffset, 'computeMomentOfInertia', 'axisOffset') : 0;

  if (!(options.shape in INERTIA_LATEX)) {
    throw new FastMechanicDynamicsError(
      'INVALID_OPTION',
      'computeMomentOfInertia',
      `Unknown rigid shape "${String(options.shape)}".`,
    );
  }

  const centerOfMassInertia = computeBaseShapeInertia(options.shape, mass, radius, length);
  const parallelAxisShift = mass * axisOffset * axisOffset;
  const totalInertia = centerOfMassInertia + parallelAxisShift;
  const gyrationRadius = Math.sqrt(totalInertia / mass);
  const baseFormula = INERTIA_LATEX[options.shape];
  const formulaLatex = axisOffset > 0 ? `${baseFormula} + md^2` : baseFormula;

  return deepFreeze({
    kind: 'moment-of-inertia' as const,
    shape: options.shape,
    mass,
    centerOfMassInertia,
    parallelAxisShift,
    totalInertia,
    gyrationRadius,
    formulaLatex,
  });
}
