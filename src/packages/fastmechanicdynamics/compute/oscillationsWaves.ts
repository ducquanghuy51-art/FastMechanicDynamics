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
import type {
  AcousticsDopplerResult,
  DampedForcedResult,
  HarmonicMotionResult,
  HarmonicOscillatorEntity,
  HarmonicSample,
  HarmonicSuperpositionResult,
  MechanicalWaveEntity,
  MechanicalWaveResult,
  PendulumSystemResult,
  StandingWaveResult,
  WaveInterferenceResult,
} from '../types/index.js';

export interface SolveHarmonicMotionOptions {
  readonly time?: number | undefined;
  readonly cycles?: number | undefined;
  readonly steps?: number | undefined;
}

export function solveHarmonicMotion(
  oscillator: HarmonicOscillatorEntity,
  options?: SolveHarmonicMotionOptions,
): HarmonicMotionResult {
  if (oscillator.kind !== 'harmonic-oscillator') {
    throw new FastMechanicDynamicsError('WRONG_KIND', 'solveHarmonicMotion', 'Expected HarmonicOscillatorEntity.');
  }
  if (options !== undefined) {
    const obj = assertPlainObject(options, 'solveHarmonicMotion');
    rejectUnknownKeys(obj, ['time', 'cycles', 'steps'], 'solveHarmonicMotion');
  }

  const time = options?.time !== undefined ? validateNonNegative(options.time, 'solveHarmonicMotion', 'time') : 0.25;
  const cycles = options?.cycles !== undefined ? validateRange(options.cycles, 0.5, 10, 'solveHarmonicMotion', 'cycles') : 2;
  const steps = options?.steps !== undefined ? Math.round(validateRange(options.steps, 8, 400, 'solveHarmonicMotion', 'steps')) : 80;

  const { amplitude: A, omega, initialPhase: phi, mass: m, period, frequency } = oscillator;
  const k = m * omega * omega;
  const totalEnergy = 0.5 * k * A * A;

  const evalAt = (t: number): HarmonicSample => {
    const phase = omega * t + phi;
    const x = A * Math.cos(phase);
    const v = -omega * A * Math.sin(phase);
    const a = -omega * omega * x;
    const kineticEnergy = 0.5 * m * v * v;
    const potentialEnergy = 0.5 * k * x * x;
    return { t, x, v, a, kineticEnergy, potentialEnergy };
  };

  const atT = evalAt(time);
  const tMax = cycles * period;
  const samples: HarmonicSample[] = [];
  for (let i = 0; i <= steps; i += 1) {
    samples.push(evalAt((tMax * i) / steps));
  }

  return deepFreeze({
    kind: 'harmonic-motion' as const,
    amplitude: A,
    omega,
    initialPhase: phi,
    period,
    frequency,
    time,
    phase: omega * time + phi,
    x: atT.x,
    v: atT.v,
    a: atT.a,
    restoringForce: -k * atT.x,
    maxSpeed: omega * A,
    maxAcceleration: omega * omega * A,
    kineticEnergy: atT.kineticEnergy,
    potentialEnergy: atT.potentialEnergy,
    totalEnergy,
    samples,
  });
}

export interface SuperposeHarmonicOptions {
  readonly a1: number;
  readonly phi1Rad: number;
  readonly a2: number;
  readonly phi2Rad: number;
}

export function superposeHarmonicMotions(options: SuperposeHarmonicOptions): HarmonicSuperpositionResult {
  const obj = assertPlainObject(options, 'superposeHarmonicMotions');
  rejectUnknownKeys(obj, ['a1', 'phi1Rad', 'a2', 'phi2Rad'], 'superposeHarmonicMotions');

  const a1 = validateNonNegative(options.a1, 'superposeHarmonicMotions', 'a1');
  const a2 = validateNonNegative(options.a2, 'superposeHarmonicMotions', 'a2');
  const phi1 = validateFinite(options.phi1Rad, 'superposeHarmonicMotions', 'phi1Rad');
  const phi2 = validateFinite(options.phi2Rad, 'superposeHarmonicMotions', 'phi2Rad');

  const x = a1 * Math.cos(phi1) + a2 * Math.cos(phi2);
  const y = a1 * Math.sin(phi1) + a2 * Math.sin(phi2);
  const amplitude = Math.hypot(x, y);
  const phaseRad = Math.atan2(y, x);
  const delta = Math.abs((((phi2 - phi1) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));

  let interferenceType: 'constructive' | 'destructive' | 'quadrature' | 'general' = 'general';
  if (delta < 1e-4 || Math.abs(delta - 2 * Math.PI) < 1e-4) {
    interferenceType = 'constructive';
  } else if (Math.abs(delta - Math.PI) < 1e-4) {
    interferenceType = 'destructive';
  } else if (Math.abs(delta - Math.PI / 2) < 1e-4 || Math.abs(delta - (3 * Math.PI) / 2) < 1e-4) {
    interferenceType = 'quadrature';
  }

  return deepFreeze({
    kind: 'harmonic-superposition' as const,
    amplitude,
    phaseRad,
    phaseDeg: (phaseRad * 180) / Math.PI,
    phaseDifferenceRad: phi2 - phi1,
    interferenceType,
  });
}

export interface SolvePendulumSystemOptions {
  readonly mode: 'spring-horizontal' | 'spring-vertical' | 'spring-inclined' | 'simple-pendulum';
  readonly mass?: number | undefined;
  readonly stiffness?: number | undefined;
  readonly length?: number | undefined;
  readonly amplitude: number;
  readonly inclineAngleDeg?: number | undefined;
  readonly gravity?: number | undefined;
}

export function solvePendulumSystem(options: SolvePendulumSystemOptions): PendulumSystemResult {
  const obj = assertPlainObject(options, 'solvePendulumSystem');
  rejectUnknownKeys(
    obj,
    ['mode', 'mass', 'stiffness', 'length', 'amplitude', 'inclineAngleDeg', 'gravity'],
    'solvePendulumSystem',
  );

  const g = options.gravity !== undefined ? validatePositive(options.gravity, 'solvePendulumSystem', 'gravity') : 9.81;
  const A = validatePositive(options.amplitude, 'solvePendulumSystem', 'amplitude');

  if (options.mode === 'simple-pendulum') {
    const m = options.mass !== undefined ? validatePositive(options.mass, 'solvePendulumSystem', 'mass') : 0.2;
    const L = validatePositive(options.length ?? 1, 'solvePendulumSystem', 'length');
    // amplitude is angular amplitude alpha0 in radians
    const alpha0 = validateRange(A, 1e-5, Math.PI / 2, 'solvePendulumSystem', 'amplitude');
    const omega = Math.sqrt(g / L);
    const period = (2 * Math.PI) / omega;
    const maxSpeed = Math.sqrt(2 * g * L * (1 - Math.cos(alpha0)));
    const maxForce = m * g * (3 - 2 * Math.cos(alpha0));
    const minForce = m * g * Math.cos(alpha0);
    const totalEnergy = m * g * L * (1 - Math.cos(alpha0));
    return deepFreeze({
      kind: 'pendulum-system' as const,
      mode: 'simple-pendulum',
      omega,
      period,
      frequency: 1 / period,
      equilibriumExtension: 0,
      maxForce,
      minForce,
      maxSpeed,
      totalEnergy,
    });
  }

  const m = validatePositive(options.mass ?? 0.5, 'solvePendulumSystem', 'mass');
  const k = validatePositive(options.stiffness ?? 50, 'solvePendulumSystem', 'stiffness');
  const omega = Math.sqrt(k / m);
  const period = (2 * Math.PI) / omega;

  let deltaL0 = 0;
  if (options.mode === 'spring-vertical') {
    deltaL0 = (m * g) / k;
  } else if (options.mode === 'spring-inclined') {
    const deg = validateRange(options.inclineAngleDeg ?? 30, 0, 89.9, 'solvePendulumSystem', 'inclineAngleDeg');
    deltaL0 = (m * g * Math.sin((deg * Math.PI) / 180)) / k;
  } else if (options.mode !== 'spring-horizontal') {
    throw new FastMechanicDynamicsError('INVALID_OPTION', 'solvePendulumSystem', `Unknown mode "${String(options.mode)}".`);
  }

  const maxForce = k * (deltaL0 + A);
  const minForce = deltaL0 > A ? k * (deltaL0 - A) : 0;

  return deepFreeze({
    kind: 'pendulum-system' as const,
    mode: options.mode,
    omega,
    period,
    frequency: 1 / period,
    equilibriumExtension: deltaL0,
    maxForce,
    minForce,
    maxSpeed: omega * A,
    totalEnergy: 0.5 * k * A * A,
  });
}

export interface SolveDampedForcedOptions {
  readonly mass: number;
  readonly stiffness: number;
  readonly damping: number;
  readonly initialAmplitude?: number | undefined;
  readonly drivingForceAmplitude?: number | undefined;
  readonly drivingOmega?: number | undefined;
  readonly time?: number | undefined;
}

export function solveDampedForcedOscillation(options: SolveDampedForcedOptions): DampedForcedResult {
  const obj = assertPlainObject(options, 'solveDampedForcedOscillation');
  rejectUnknownKeys(
    obj,
    ['mass', 'stiffness', 'damping', 'initialAmplitude', 'drivingForceAmplitude', 'drivingOmega', 'time'],
    'solveDampedForcedOscillation',
  );

  const m = validatePositive(options.mass, 'solveDampedForcedOscillation', 'mass');
  const k = validatePositive(options.stiffness, 'solveDampedForcedOscillation', 'stiffness');
  const c = validateNonNegative(options.damping, 'solveDampedForcedOscillation', 'damping');
  const a0 = options.initialAmplitude !== undefined ? validatePositive(options.initialAmplitude, 'solveDampedForcedOscillation', 'initialAmplitude') : 0.1;
  const f0 = options.drivingForceAmplitude !== undefined ? validateNonNegative(options.drivingForceAmplitude, 'solveDampedForcedOscillation', 'drivingForceAmplitude') : 2;
  const t = options.time !== undefined ? validateNonNegative(options.time, 'solveDampedForcedOscillation', 'time') : 1;

  const omega0 = Math.sqrt(k / m);
  const gamma = c / (2 * m);
  const zeta = gamma / omega0;
  const drivingOmega =
    options.drivingOmega !== undefined ? validatePositive(options.drivingOmega, 'solveDampedForcedOscillation', 'drivingOmega') : omega0;

  let regime: 'underdamped' | 'critically-damped' | 'overdamped';
  let dampedOmega = 0;
  if (zeta < 1 - 1e-6) {
    regime = 'underdamped';
    dampedOmega = omega0 * Math.sqrt(1 - zeta * zeta);
  } else if (Math.abs(zeta - 1) <= 1e-6) {
    regime = 'critically-damped';
  } else {
    regime = 'overdamped';
  }

  const envelopeAtTime = a0 * Math.exp(-gamma * t);

  const steadyAmp = (w: number): number => {
    const denom = Math.sqrt((k - m * w * w) ** 2 + (c * w) ** 2);
    return denom > 1e-12 ? f0 / denom : Number.POSITIVE_INFINITY;
  };

  const steadyStateAmplitude = steadyAmp(drivingOmega);
  const steadyStatePhaseRad = Math.atan2(c * drivingOmega, k - m * drivingOmega * drivingOmega);

  const resSq = omega0 * omega0 - 2 * gamma * gamma;
  const resonanceOmega = resSq > 0 ? Math.sqrt(resSq) : 0;
  const resonanceAmplitude = steadyAmp(resonanceOmega);

  const resonanceCurve: { readonly omega: number; readonly amplitude: number }[] = [];
  const maxW = omega0 * 2.5;
  const nPts = 50;
  for (let i = 1; i <= nPts; i += 1) {
    const w = (maxW * i) / nPts;
    const amp = steadyAmp(w);
    resonanceCurve.push({ omega: w, amplitude: Number.isFinite(amp) ? amp : resonanceAmplitude });
  }

  return deepFreeze({
    kind: 'damped-forced-oscillation' as const,
    naturalOmega: omega0,
    dampingRatio: zeta,
    regime,
    dampedOmega,
    envelopeAtTime,
    steadyStateAmplitude,
    steadyStatePhaseRad,
    resonanceOmega,
    resonanceAmplitude,
    resonanceCurve,
  });
}

export interface SolveMechanicalWaveOptions {
  readonly x?: number | undefined;
  readonly x2?: number | undefined;
  readonly time?: number | undefined;
  readonly maxX?: number | undefined;
  readonly steps?: number | undefined;
}

export function solveMechanicalWave(
  wave: MechanicalWaveEntity,
  options?: SolveMechanicalWaveOptions,
): MechanicalWaveResult {
  if (wave.kind !== 'mechanical-wave') {
    throw new FastMechanicDynamicsError('WRONG_KIND', 'solveMechanicalWave', 'Expected MechanicalWaveEntity.');
  }
  if (options !== undefined) {
    const obj = assertPlainObject(options, 'solveMechanicalWave');
    rejectUnknownKeys(obj, ['x', 'x2', 'time', 'maxX', 'steps'], 'solveMechanicalWave');
  }

  const x = options?.x !== undefined ? validateFinite(options.x, 'solveMechanicalWave', 'x') : 0.25 * wave.wavelength;
  const x2 = options?.x2 !== undefined ? validateFinite(options.x2, 'solveMechanicalWave', 'x2') : x + 0.5 * wave.wavelength;
  const time = options?.time !== undefined ? validateNonNegative(options.time, 'solveMechanicalWave', 'time') : 0;
  const maxX = options?.maxX !== undefined ? validatePositive(options.maxX, 'solveMechanicalWave', 'maxX') : 3 * wave.wavelength;
  const steps = options?.steps !== undefined ? Math.round(validateRange(options.steps, 16, 400, 'solveMechanicalWave', 'steps')) : 120;

  const evalPhase = (pos: number): number =>
    wave.omega * time - wave.direction * wave.waveNumber * pos + wave.initialPhase;

  const ph = evalPhase(x);
  const displacementAtPoint = wave.amplitude * Math.cos(ph);
  const particleVelocityAtPoint = -wave.omega * wave.amplitude * Math.sin(ph);
  const phaseDifferenceRad = (2 * Math.PI * Math.abs(x2 - x)) / wave.wavelength;

  const profile: { readonly x: number; readonly u: number }[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const px = (maxX * i) / steps;
    profile.push({ x: px, u: wave.amplitude * Math.cos(evalPhase(px)) });
  }

  return deepFreeze({
    kind: 'mechanical-wave' as const,
    amplitude: wave.amplitude,
    frequency: wave.frequency,
    period: 1 / wave.frequency,
    waveSpeed: wave.waveSpeed,
    wavelength: wave.wavelength,
    omega: wave.omega,
    waveNumber: wave.waveNumber,
    displacementAtPoint,
    particleVelocityAtPoint,
    phaseDifferenceRad,
    profile,
  });
}

export interface SolveWaveInterferenceOptions {
  readonly amplitude: number;
  readonly wavelength: number;
  readonly sourceDistance: number;
  readonly d1: number;
  readonly d2: number;
  readonly sourcePhaseDiffRad?: number | undefined;
}

export function solveWaveInterference(options: SolveWaveInterferenceOptions): WaveInterferenceResult {
  const obj = assertPlainObject(options, 'solveWaveInterference');
  rejectUnknownKeys(
    obj,
    ['amplitude', 'wavelength', 'sourceDistance', 'd1', 'd2', 'sourcePhaseDiffRad'],
    'solveWaveInterference',
  );

  const A = validatePositive(options.amplitude, 'solveWaveInterference', 'amplitude');
  const lambda = validatePositive(options.wavelength, 'solveWaveInterference', 'wavelength');
  const L = validatePositive(options.sourceDistance, 'solveWaveInterference', 'sourceDistance');
  const d1 = validateNonNegative(options.d1, 'solveWaveInterference', 'd1');
  const d2 = validateNonNegative(options.d2, 'solveWaveInterference', 'd2');
  const deltaPhi0 =
    options.sourcePhaseDiffRad !== undefined
      ? validateFinite(options.sourcePhaseDiffRad, 'solveWaveInterference', 'sourcePhaseDiffRad')
      : 0;

  const pathDifference = d2 - d1;
  const phaseDifferenceRad = (2 * Math.PI * pathDifference) / lambda + deltaPhi0;
  const resultantAmplitude = 2 * A * Math.abs(Math.cos(phaseDifferenceRad / 2));

  const cosHalf = Math.abs(Math.cos(phaseDifferenceRad / 2));
  let interferenceType: 'maximum' | 'minimum' | 'intermediate' = 'intermediate';
  if (cosHalf > 1 - 1e-4) {
    interferenceType = 'maximum';
  } else if (cosHalf < 1e-4) {
    interferenceType = 'minimum';
  }

  // Strictly inside segment S1S2: -L < d2 - d1 < L
  // Max: d2 - d1 = (k - deltaPhi0/(2*pi)) * lambda
  const shift = deltaPhi0 / (2 * Math.PI);
  const kMaxMin = Math.floor(-L / lambda + shift) + 1;
  const kMaxMax = Math.ceil(L / lambda + shift) - 1;
  const maximaCountOnSegment = Math.max(0, kMaxMax - kMaxMin + 1);

  const kMinMin = Math.floor(-L / lambda + shift - 0.5) + 1;
  const kMinMax = Math.ceil(L / lambda + shift - 0.5) - 1;
  const minimaCountOnSegment = Math.max(0, kMinMax - kMinMin + 1);

  return deepFreeze({
    kind: 'wave-interference' as const,
    wavelength: lambda,
    d1,
    d2,
    pathDifference,
    phaseDifferenceRad,
    resultantAmplitude,
    interferenceType,
    maximaCountOnSegment,
    minimaCountOnSegment,
  });
}

export interface SolveStandingWaveOptions {
  readonly boundary: 'fixed-fixed' | 'fixed-free' | 'open-pipe' | 'closed-pipe';
  readonly length: number;
  readonly waveSpeed: number;
  readonly harmonic?: number | undefined;
  readonly amplitude?: number | undefined;
  readonly steps?: number | undefined;
}

export function solveStandingWave(options: SolveStandingWaveOptions): StandingWaveResult {
  const obj = assertPlainObject(options, 'solveStandingWave');
  rejectUnknownKeys(obj, ['boundary', 'length', 'waveSpeed', 'harmonic', 'amplitude', 'steps'], 'solveStandingWave');

  const L = validatePositive(options.length, 'solveStandingWave', 'length');
  const v = validatePositive(options.waveSpeed, 'solveStandingWave', 'waveSpeed');
  const n = Math.round(validateRange(options.harmonic ?? 3, 1, 20, 'solveStandingWave', 'harmonic'));
  const A = options.amplitude !== undefined ? validatePositive(options.amplitude, 'solveStandingWave', 'amplitude') : 1;
  const steps = options.steps !== undefined ? Math.round(validateRange(options.steps, 20, 400, 'solveStandingWave', 'steps')) : 120;

  let wavelength: number;
  const nodePositions: number[] = [];
  const antinodePositions: number[] = [];
  const envelope: { readonly x: number; readonly upper: number; readonly lower: number }[] = [];

  if (options.boundary === 'fixed-fixed') {
    wavelength = (2 * L) / n;
    for (let k = 0; k <= n; k += 1) nodePositions.push((k * wavelength) / 2);
    for (let k = 0; k < n; k += 1) antinodePositions.push(((k + 0.5) * wavelength) / 2);
    for (let i = 0; i <= steps; i += 1) {
      const x = (L * i) / steps;
      const env = 2 * A * Math.abs(Math.sin((2 * Math.PI * x) / wavelength));
      envelope.push({ x, upper: env, lower: -env });
    }
  } else if (options.boundary === 'fixed-free' || options.boundary === 'closed-pipe') {
    // Odd harmonics: mode index m = 2*n - 1 (n=1 -> L = lambda/4, n=2 -> 3*lambda/4, ...)
    const odd = 2 * n - 1;
    wavelength = (4 * L) / odd;
    for (let k = 0; k < n; k += 1) {
      nodePositions.push((k * wavelength) / 2);
      antinodePositions.push(((k + 0.5) * wavelength) / 2);
    }
    for (let i = 0; i <= steps; i += 1) {
      const x = (L * i) / steps;
      const env = 2 * A * Math.abs(Math.sin((2 * Math.PI * x) / wavelength));
      envelope.push({ x, upper: env, lower: -env });
    }
  } else if (options.boundary === 'open-pipe') {
    wavelength = (2 * L) / n;
    for (let k = 0; k <= n; k += 1) antinodePositions.push((k * wavelength) / 2);
    for (let k = 0; k < n; k += 1) nodePositions.push(((k + 0.5) * wavelength) / 2);
    for (let i = 0; i <= steps; i += 1) {
      const x = (L * i) / steps;
      const env = 2 * A * Math.abs(Math.cos((2 * Math.PI * x) / wavelength));
      envelope.push({ x, upper: env, lower: -env });
    }
  } else {
    throw new FastMechanicDynamicsError(
      'INVALID_OPTION',
      'solveStandingWave',
      `Unknown boundary condition "${String(options.boundary)}".`,
    );
  }

  return deepFreeze({
    kind: 'standing-wave' as const,
    boundary: options.boundary,
    length: L,
    harmonic: n,
    wavelength,
    frequency: v / wavelength,
    nodeCount: nodePositions.length,
    antinodeCount: antinodePositions.length,
    nodePositions,
    antinodePositions,
    envelope,
  });
}

export interface SolveAcousticsDopplerOptions {
  readonly sourcePower: number;
  readonly distance: number;
  readonly sourceFrequency: number;
  readonly observerSpeed?: number | undefined;
  readonly sourceSpeed?: number | undefined;
  readonly soundSpeed?: number | undefined;
  readonly referenceIntensity?: number | undefined;
}

export function solveAcousticsDoppler(options: SolveAcousticsDopplerOptions): AcousticsDopplerResult {
  const obj = assertPlainObject(options, 'solveAcousticsDoppler');
  rejectUnknownKeys(
    obj,
    ['sourcePower', 'distance', 'sourceFrequency', 'observerSpeed', 'sourceSpeed', 'soundSpeed', 'referenceIntensity'],
    'solveAcousticsDoppler',
  );

  const P = validatePositive(options.sourcePower, 'solveAcousticsDoppler', 'sourcePower');
  const r = validatePositive(options.distance, 'solveAcousticsDoppler', 'distance');
  const f0 = validatePositive(options.sourceFrequency, 'solveAcousticsDoppler', 'sourceFrequency');
  const vSound =
    options.soundSpeed !== undefined
      ? validatePositive(options.soundSpeed, 'solveAcousticsDoppler', 'soundSpeed')
      : PHYSICS_CONSTANTS.speedOfSoundAir;
  // Sign convention: vObserver > 0 approaching source, vSource > 0 approaching observer
  const vObs =
    options.observerSpeed !== undefined ? validateFinite(options.observerSpeed, 'solveAcousticsDoppler', 'observerSpeed') : 0;
  const vSrc =
    options.sourceSpeed !== undefined ? validateFinite(options.sourceSpeed, 'solveAcousticsDoppler', 'sourceSpeed') : 0;
  const I0 =
    options.referenceIntensity !== undefined
      ? validatePositive(options.referenceIntensity, 'solveAcousticsDoppler', 'referenceIntensity')
      : PHYSICS_CONSTANTS.I0;

  if (vSrc >= vSound) {
    throw new FastMechanicDynamicsError(
      'COMPUTATION_FAILED',
      'solveAcousticsDoppler',
      'Source speed toward observer must be strictly less than sound speed.',
      { field: 'sourceSpeed', actual: vSrc, expected: `< ${vSound}` },
    );
  }

  const intensity = P / (4 * Math.PI * r * r);
  const intensityLevelDb = 10 * Math.log10(intensity / I0);
  const observedFrequency = f0 * ((vSound + vObs) / (vSound - vSrc));

  return deepFreeze({
    kind: 'acoustics-doppler' as const,
    intensity,
    intensityLevelDb,
    referenceIntensity: I0,
    sourceFrequency: f0,
    observedFrequency,
    frequencyShift: observedFrequency - f0,
    wavelengthAhead: (vSound - vSrc) / f0,
    wavelengthBehind: (vSound + vSrc) / f0,
  });
}
