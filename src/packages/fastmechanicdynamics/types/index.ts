export type Identifier = string;

export type AngleUnit = 'rad' | 'deg';

export interface BaseEntity<K extends string = string> {
  readonly kind: K;
  readonly id: Identifier;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export type Payload<K extends string, T extends Record<string, unknown>> = Readonly<
  { readonly kind: K } & T
>;

export interface MathValue {
  readonly value: number | null;
  readonly exact?: string | undefined;
  readonly display: string;
  readonly unit?: string | undefined;
}

export interface BigRat {
  readonly num: bigint;
  readonly den: bigint;
}

export interface GlobalSetupOptions {
  readonly locale?: 'vi' | 'en' | undefined;
  readonly theme?: ThemeId | undefined;
  readonly tolerance?: number | undefined;
  readonly seed?: number | null | undefined;
  readonly angleUnit?: AngleUnit | undefined;
  readonly precision?: number | undefined;
  readonly gravity?: number | undefined;
}

export interface ResolvedGlobalSetup {
  readonly locale: 'vi' | 'en';
  readonly theme: ThemeId;
  readonly tolerance: number;
  readonly seed: number | null;
  readonly angleUnit: AngleUnit;
  readonly precision: number;
  readonly gravity: number;
}

export type ErrorCode =
  | 'INVALID_OPTION'
  | 'INVALID_ID'
  | 'MISSING_FIELD'
  | 'NOT_FOUND'
  | 'DUPLICATE_ID'
  | 'WRONG_KIND'
  | 'INVALID_INPUT'
  | 'PARSE_ERROR'
  | 'COMPUTATION_FAILED'
  | 'LIMIT_EXCEEDED'
  | 'ABORTED'
  | 'IO_ERROR';

export interface ErrorDetails {
  readonly field?: string | undefined;
  readonly expected?: string | undefined;
  readonly actual?: unknown;
  readonly keys?: readonly string[] | undefined;
  readonly context?: Readonly<Record<string, unknown>> | undefined;
}

export type ThemeId =
  | 'sgk-vietnam'
  | 'nordic-textbook'
  | 'ams-classic'
  | 'swiss-editorial'
  | 'architect-sketch'
  | 'manuscript-parchment'
  | 'exam-universal'
  | 'blueprint-cad'
  | 'chalkboard-atelier'
  | 'cinema-dark'
  | 'obsidian-glass'
  | 'risograph-studio';

export interface ThemeMeta {
  readonly name: string;
  readonly mode: 'light' | 'dark';
  readonly printSafe: boolean;
  readonly colorblindSafe: boolean;
  readonly category: 'textbook' | 'editorial' | 'technical' | 'creative';
}

export interface ThemeSlots {
  readonly canvas: string;
  readonly grid: string;
  readonly axis: string;
  readonly ink: string;
  readonly primary: string;
  readonly secondary: string;
  readonly accent: string;
  readonly highlight: string;
  readonly muted: string;
  readonly series: readonly string[];
}

export interface ThemeSpec {
  readonly id: ThemeId;
  readonly meta: ThemeMeta;
  readonly showBackground: boolean;
  readonly slots: ThemeSlots;
}

export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export type ForceCategory =
  | 'gravity'
  | 'normal'
  | 'friction'
  | 'applied'
  | 'tension'
  | 'elastic'
  | 'centripetal'
  | 'inertial'
  | 'net';

export interface ForceVectorEntity extends BaseEntity<'force-vector'> {
  readonly forceType: ForceCategory;
  readonly components: Vec3;
  readonly dimension: 2 | 3;
  readonly magnitude: number;
  readonly angleRad: number;
  readonly label: string;
  readonly latex: string;
  readonly applicationPoint: Vec3;
}

export interface BodyEntity extends BaseEntity<'body'> {
  readonly mass: number;
  readonly position: Vec3;
  readonly velocity: Vec3;
  readonly acceleration: Vec3;
  readonly label: string;
}

export type RigidShapeKind =
  | 'point-mass'
  | 'thin-rod-center'
  | 'thin-rod-end'
  | 'solid-disk'
  | 'hoop'
  | 'solid-cylinder'
  | 'solid-sphere'
  | 'hollow-sphere'
  | 'custom';

export interface RigidBodyEntity extends BaseEntity<'rigid-body'> {
  readonly mass: number;
  readonly shape: RigidShapeKind;
  readonly radius: number;
  readonly length: number;
  readonly axisOffset: number;
  readonly momentOfInertia: number;
  readonly angle: number;
  readonly angularVelocity: number;
  readonly angularAcceleration: number;
  readonly label: string;
}

export interface SpringEntity extends BaseEntity<'spring'> {
  readonly stiffness: number;
  readonly naturalLength: number;
  readonly extension: number;
  readonly damping: number;
  readonly label: string;
}

export interface InclinedPlaneEntity extends BaseEntity<'inclined-plane'> {
  readonly angleRad: number;
  readonly angleDeg: number;
  readonly length: number;
  readonly muStatic: number;
  readonly muKinetic: number;
  readonly label: string;
}

export type MechanicalSystemTopology =
  | 'free-body'
  | 'inclined-plane'
  | 'atwood-pulley'
  | 'table-pulley'
  | 'inclined-pulley'
  | 'spring-mass'
  | 'collision';

export interface MechanicalSystemEntity extends BaseEntity<'mechanical-system'> {
  readonly topology: MechanicalSystemTopology;
  readonly bodies: readonly BodyEntity[];
  readonly forces: readonly ForceVectorEntity[];
  readonly springs: readonly SpringEntity[];
  readonly inclinedPlane?: InclinedPlaneEntity | undefined;
  readonly gravity: number;
}

export interface HarmonicOscillatorEntity extends BaseEntity<'harmonic-oscillator'> {
  readonly amplitude: number;
  readonly omega: number;
  readonly initialPhase: number;
  readonly mass: number;
  readonly damping: number;
  readonly drivingAmplitude: number;
  readonly drivingOmega: number;
  readonly period: number;
  readonly frequency: number;
}

export interface MechanicalWaveEntity extends BaseEntity<'mechanical-wave'> {
  readonly amplitude: number;
  readonly frequency: number;
  readonly waveSpeed: number;
  readonly wavelength: number;
  readonly omega: number;
  readonly waveNumber: number;
  readonly initialPhase: number;
  readonly direction: 1 | -1;
}

export interface UnitConversionResult {
  readonly kind: 'unit-conversion';
  readonly value: number;
  readonly fromUnit: string;
  readonly toUnit: string;
  readonly quantity: string;
  readonly display: string;
}

export interface ForceSumResult {
  readonly kind: 'force-sum';
  readonly resultant: ForceVectorEntity;
  readonly forceCount: number;
  readonly magnitude: number;
  readonly angleRad: number;
  readonly angleDeg: number;
  readonly isEquilibrium: boolean;
}

export interface ForceDecompositionResult {
  readonly kind: 'force-decomposition';
  readonly axisAngleRad: number;
  readonly axisAngleDeg: number;
  readonly parallelComponent: number;
  readonly perpendicularComponent: number;
  readonly parallelVector: Vec2;
  readonly perpendicularVector: Vec2;
  readonly originalMagnitude: number;
}

export interface MomentOfInertiaResult {
  readonly kind: 'moment-of-inertia';
  readonly shape: RigidShapeKind;
  readonly mass: number;
  readonly centerOfMassInertia: number;
  readonly parallelAxisShift: number;
  readonly totalInertia: number;
  readonly gyrationRadius: number;
  readonly formulaLatex: string;
}

export interface LinearMotionSample {
  readonly t: number;
  readonly x: number;
  readonly v: number;
  readonly a: number;
}

export interface LinearMotionResult {
  readonly kind: 'linear-motion';
  readonly x0: number;
  readonly v0: number;
  readonly a: number;
  readonly time: number;
  readonly position: number;
  readonly displacement: number;
  readonly distanceTraveled: number;
  readonly velocity: number;
  readonly averageVelocity: number;
  readonly turningTime: number | null;
  readonly samples: readonly LinearMotionSample[];
}

export interface FreeFallResult {
  readonly kind: 'free-fall';
  readonly height: number;
  readonly v0: number;
  readonly gravity: number;
  readonly fallTime: number;
  readonly impactVelocity: number;
  readonly lastSecondDistance: number;
  readonly samples: readonly LinearMotionSample[];
}

export interface ProjectilePoint {
  readonly t: number;
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  readonly speed: number;
  readonly ax: number;
  readonly ay: number;
}

export interface ProjectileMotionResult {
  readonly kind: 'projectile-motion';
  readonly v0: number;
  readonly launchAngleDeg: number;
  readonly launchAngleRad: number;
  readonly initialHeight: number;
  readonly gravity: number;
  readonly vx0: number;
  readonly vy0: number;
  readonly timeToApex: number;
  readonly maxHeight: number;
  readonly flightTime: number;
  readonly range: number;
  readonly impactSpeed: number;
  readonly impactAngleDeg: number;
  readonly stateAtQueryTime: ProjectilePoint;
  readonly trajectory: readonly ProjectilePoint[];
}

export interface RelativeVelocityResult {
  readonly kind: 'relative-velocity';
  readonly v12: Vec2;
  readonly v23: Vec2;
  readonly v13: Vec2;
  readonly speed13: number;
  readonly angleDeg: number;
}

export interface CircularMotionResult {
  readonly kind: 'circular-motion';
  readonly radius: number;
  readonly omega0: number;
  readonly alpha: number;
  readonly time: number;
  readonly omega: number;
  readonly theta: number;
  readonly arcLength: number;
  readonly linearSpeed: number;
  readonly period: number | null;
  readonly frequency: number;
  readonly centripetalAcceleration: number;
  readonly tangentialAcceleration: number;
  readonly totalAcceleration: number;
}

export interface NewtonSecondLawResult {
  readonly kind: 'newton-second-law';
  readonly mass: number;
  readonly netForce: Vec3;
  readonly netForceMagnitude: number;
  readonly acceleration: Vec3;
  readonly accelerationMagnitude: number;
  readonly isEquilibrium: boolean;
}

export interface FrictionResult {
  readonly kind: 'friction-force';
  readonly normalForce: number;
  readonly maxStaticFriction: number;
  readonly kineticFriction: number;
  readonly rollingFriction: number;
  readonly appliedTangentialForce: number;
  readonly actualFriction: number;
  readonly regime: 'static' | 'impending-slip' | 'kinetic';
  readonly netTangentialForce: number;
}

export interface HookeSpringResult {
  readonly kind: 'hooke-spring';
  readonly equivalentStiffness: number;
  readonly extension: number;
  readonly restoringForce: number;
  readonly elasticPotentialEnergy: number;
  readonly combinationMode: 'single' | 'series' | 'parallel';
}

export interface GravitationResult {
  readonly kind: 'universal-gravitation';
  readonly gravitationalForce: number;
  readonly surfaceGravity: number;
  readonly gravityAtAltitude: number;
  readonly orbitalSpeed: number;
  readonly orbitalPeriod: number;
  readonly firstCosmicVelocity: number;
  readonly secondCosmicVelocity: number;
}

export interface InclinedPlaneResult {
  readonly kind: 'inclined-plane-dynamics';
  readonly mass: number;
  readonly angleDeg: number;
  readonly angleRad: number;
  readonly weight: number;
  readonly weightParallel: number;
  readonly weightPerpendicular: number;
  readonly normalForce: number;
  readonly maxStaticFriction: number;
  readonly actualFriction: number;
  readonly appliedForce: number;
  readonly pullAngleDeg: number;
  readonly netForceParallel: number;
  readonly acceleration: number;
  readonly motionState: 'static-rest' | 'sliding-up' | 'sliding-down';
  readonly optimalPullAngleDeg: number;
  readonly minForceToMoveUp: number;
  readonly minForceHorizontal: number;
}

export interface PulleySystemResult {
  readonly kind: 'pulley-system';
  readonly mode: 'atwood' | 'table' | 'inclined' | 'movable';
  readonly m1: number;
  readonly m2: number;
  readonly acceleration: number;
  readonly tension: number;
  readonly pulleyReactionForce: number;
  readonly direction: 'm1-down' | 'm2-down' | 'stationary';
  readonly normalForce: number;
  readonly frictionForce: number;
}

export interface CentripetalDynamicsResult {
  readonly kind: 'centripetal-dynamics';
  readonly scenario: 'convex-bridge' | 'concave-bridge' | 'conical-pendulum' | 'banked-curve';
  readonly centripetalForce: number;
  readonly normalOrTensionForce: number;
  readonly criticalSpeed: number;
  readonly optimalBankAngleDeg: number;
  readonly period: number | null;
  readonly losesContact: boolean;
}

export interface NonInertialFrameResult {
  readonly kind: 'non-inertial-frame';
  readonly scenario: 'elevator' | 'accelerating-vehicle';
  readonly mass: number;
  readonly frameAcceleration: number;
  readonly inertialForce: number;
  readonly apparentWeight: number;
  readonly apparentGravity: number;
  readonly pendulumTiltAngleDeg: number;
  readonly isWeightless: boolean;
}

export interface MechanicalWorkResult {
  readonly kind: 'mechanical-work';
  readonly work: number;
  readonly averagePower: number;
  readonly instantaneousPower: number;
  readonly displacement: number;
  readonly angleDeg: number;
  readonly mode: 'constant' | 'variable-linear' | 'variable-samples';
}

export interface EnergyConservationResult {
  readonly kind: 'energy-conservation';
  readonly initialKinetic: number;
  readonly initialPotential: number;
  readonly initialMechanical: number;
  readonly finalKinetic: number;
  readonly finalPotential: number;
  readonly finalMechanical: number;
  readonly frictionWorkLoss: number;
  readonly finalSpeed: number;
  readonly isConserved: boolean;
  readonly samples: readonly {
    readonly step: number;
    readonly kinetic: number;
    readonly potential: number;
    readonly mechanical: number;
  }[];
}

export interface ImpulseMomentumResult {
  readonly kind: 'impulse-momentum';
  readonly initialMomentum: Vec2;
  readonly finalMomentum: Vec2;
  readonly deltaMomentum: Vec2;
  readonly impulseMagnitude: number;
  readonly averageForce: Vec2;
  readonly averageForceMagnitude: number;
  readonly duration: number;
}

export interface Collision1DResult {
  readonly kind: 'collision-1d';
  readonly mode: 'elastic' | 'inelastic' | 'perfectly-inelastic';
  readonly restitution: number;
  readonly v1Initial: number;
  readonly v2Initial: number;
  readonly v1Final: number;
  readonly v2Final: number;
  readonly momentumInitial: number;
  readonly momentumFinal: number;
  readonly kineticInitial: number;
  readonly kineticFinal: number;
  readonly energyLoss: number;
  readonly energyLossPercent: number;
}

export interface Collision2DResult {
  readonly kind: 'collision-2d';
  readonly restitution: number;
  readonly v1Final: Vec2;
  readonly v2Final: Vec2;
  readonly momentumInitial: Vec2;
  readonly momentumFinal: Vec2;
  readonly kineticInitial: number;
  readonly kineticFinal: number;
  readonly energyLoss: number;
  readonly scatteringAngle1Deg: number;
  readonly scatteringAngle2Deg: number;
}

export interface RecoilExplosionResult {
  readonly kind: 'recoil-explosion';
  readonly totalMass: number;
  readonly m1: number;
  readonly m2: number;
  readonly v1: Vec2;
  readonly v2: Vec2;
  readonly speed1: number;
  readonly speed2: number;
  readonly releasedEnergy: number;
  readonly angleBetweenFragmentsDeg: number;
}

export interface TorqueResult {
  readonly kind: 'torque';
  readonly leverArm: number;
  readonly torque: number;
  readonly torqueVector: Vec3;
  readonly rotationSense: 'ccw' | 'cw' | 'none';
}

export interface RigidEquilibriumResult {
  readonly kind: 'rigid-equilibrium';
  readonly scenario: 'lever' | 'wall-ladder';
  readonly netTorque: number;
  readonly isEquilibrium: boolean;
  readonly pivotReactionForce: number;
  readonly wallNormalForce: number;
  readonly floorNormalForce: number;
  readonly requiredFrictionForce: number;
  readonly minFrictionCoefficient: number;
}

export interface RotationalDynamicsResult {
  readonly kind: 'rotational-dynamics';
  readonly scenario: 'fixed-axis' | 'rolling-incline' | 'massive-pulley';
  readonly momentOfInertia: number;
  readonly netTorque: number;
  readonly angularAcceleration: number;
  readonly linearAcceleration: number;
  readonly tension1: number;
  readonly tension2: number;
  readonly frictionForce: number;
  readonly rotationalKineticEnergy: number;
  readonly translationalKineticEnergy: number;
}

export interface HarmonicSample {
  readonly t: number;
  readonly x: number;
  readonly v: number;
  readonly a: number;
  readonly kineticEnergy: number;
  readonly potentialEnergy: number;
}

export interface HarmonicMotionResult {
  readonly kind: 'harmonic-motion';
  readonly amplitude: number;
  readonly omega: number;
  readonly initialPhase: number;
  readonly period: number;
  readonly frequency: number;
  readonly time: number;
  readonly phase: number;
  readonly x: number;
  readonly v: number;
  readonly a: number;
  readonly restoringForce: number;
  readonly maxSpeed: number;
  readonly maxAcceleration: number;
  readonly kineticEnergy: number;
  readonly potentialEnergy: number;
  readonly totalEnergy: number;
  readonly samples: readonly HarmonicSample[];
}

export interface HarmonicSuperpositionResult {
  readonly kind: 'harmonic-superposition';
  readonly amplitude: number;
  readonly phaseRad: number;
  readonly phaseDeg: number;
  readonly phaseDifferenceRad: number;
  readonly interferenceType: 'constructive' | 'destructive' | 'quadrature' | 'general';
}

export interface PendulumSystemResult {
  readonly kind: 'pendulum-system';
  readonly mode: 'spring-horizontal' | 'spring-vertical' | 'spring-inclined' | 'simple-pendulum';
  readonly omega: number;
  readonly period: number;
  readonly frequency: number;
  readonly equilibriumExtension: number;
  readonly maxForce: number;
  readonly minForce: number;
  readonly maxSpeed: number;
  readonly totalEnergy: number;
}

export interface DampedForcedResult {
  readonly kind: 'damped-forced-oscillation';
  readonly naturalOmega: number;
  readonly dampingRatio: number;
  readonly regime: 'underdamped' | 'critically-damped' | 'overdamped';
  readonly dampedOmega: number;
  readonly envelopeAtTime: number;
  readonly steadyStateAmplitude: number;
  readonly steadyStatePhaseRad: number;
  readonly resonanceOmega: number;
  readonly resonanceAmplitude: number;
  readonly resonanceCurve: readonly { readonly omega: number; readonly amplitude: number }[];
}

export interface MechanicalWaveResult {
  readonly kind: 'mechanical-wave';
  readonly amplitude: number;
  readonly frequency: number;
  readonly period: number;
  readonly waveSpeed: number;
  readonly wavelength: number;
  readonly omega: number;
  readonly waveNumber: number;
  readonly displacementAtPoint: number;
  readonly particleVelocityAtPoint: number;
  readonly phaseDifferenceRad: number;
  readonly profile: readonly { readonly x: number; readonly u: number }[];
}

export interface WaveInterferenceResult {
  readonly kind: 'wave-interference';
  readonly wavelength: number;
  readonly d1: number;
  readonly d2: number;
  readonly pathDifference: number;
  readonly phaseDifferenceRad: number;
  readonly resultantAmplitude: number;
  readonly interferenceType: 'maximum' | 'minimum' | 'intermediate';
  readonly maximaCountOnSegment: number;
  readonly minimaCountOnSegment: number;
}

export interface StandingWaveResult {
  readonly kind: 'standing-wave';
  readonly boundary: 'fixed-fixed' | 'fixed-free' | 'open-pipe' | 'closed-pipe';
  readonly length: number;
  readonly harmonic: number;
  readonly wavelength: number;
  readonly frequency: number;
  readonly nodeCount: number;
  readonly antinodeCount: number;
  readonly nodePositions: readonly number[];
  readonly antinodePositions: readonly number[];
  readonly envelope: readonly { readonly x: number; readonly upper: number; readonly lower: number }[];
}

export interface AcousticsDopplerResult {
  readonly kind: 'acoustics-doppler';
  readonly intensity: number;
  readonly intensityLevelDb: number;
  readonly referenceIntensity: number;
  readonly sourceFrequency: number;
  readonly observedFrequency: number;
  readonly frequencyShift: number;
  readonly wavelengthAhead: number;
  readonly wavelengthBehind: number;
}

// --- SceneIR Types ---

export interface Bounds2D {
  readonly x: readonly [number, number];
  readonly y: readonly [number, number];
}

export interface Viewport {
  readonly width: number;
  readonly height: number;
  readonly padding: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
  readonly bounds: Bounds2D;
}

export interface SceneStyle {
  readonly stroke?: string | undefined;
  readonly fill?: string | undefined;
  readonly strokeWidth?: number | undefined;
  readonly opacity?: number | undefined;
  readonly dash?: readonly number[] | undefined;
  readonly fontSize?: number | undefined;
  readonly fontWeight?: string | number | undefined;
  readonly textAnchor?: 'start' | 'middle' | 'end' | undefined;
}

export interface LinePrimitive {
  readonly kind: 'line';
  readonly id: Identifier;
  readonly from: readonly [number, number];
  readonly to: readonly [number, number];
  readonly style?: SceneStyle | undefined;
}

export interface ArrowPrimitive {
  readonly kind: 'arrow';
  readonly id: Identifier;
  readonly from: readonly [number, number];
  readonly to: readonly [number, number];
  readonly headSize?: number | undefined;
  readonly style?: SceneStyle | undefined;
}

export interface PolylinePrimitive {
  readonly kind: 'polyline';
  readonly id: Identifier;
  readonly points: readonly (readonly [number, number])[];
  readonly closed?: boolean | undefined;
  readonly style?: SceneStyle | undefined;
}

export interface CirclePrimitive {
  readonly kind: 'circle';
  readonly id: Identifier;
  readonly center: readonly [number, number];
  readonly radius: number;
  readonly radiusInPixels?: boolean | undefined;
  readonly style?: SceneStyle | undefined;
}

export interface RectPrimitive {
  readonly kind: 'rect';
  readonly id: Identifier;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rotationDeg?: number | undefined;
  readonly style?: SceneStyle | undefined;
}

export interface ArcPrimitive {
  readonly kind: 'arc';
  readonly id: Identifier;
  readonly center: readonly [number, number];
  readonly radius: number;
  readonly startAngleRad: number;
  readonly endAngleRad: number;
  readonly style?: SceneStyle | undefined;
}

export interface TextPrimitive {
  readonly kind: 'text';
  readonly id: Identifier;
  readonly at: readonly [number, number];
  readonly text: string;
  readonly latex?: string | undefined;
  readonly dx?: number | undefined;
  readonly dy?: number | undefined;
  readonly style?: SceneStyle | undefined;
}

export type ScenePrimitive =
  | LinePrimitive
  | ArrowPrimitive
  | PolylinePrimitive
  | CirclePrimitive
  | RectPrimitive
  | ArcPrimitive
  | TextPrimitive;

export interface SceneLayer {
  readonly id: Identifier;
  readonly label?: string | undefined;
  readonly visible?: boolean | undefined;
  readonly primitives: readonly ScenePrimitive[];
}

export interface LatexLabelEntry {
  readonly id: Identifier;
  readonly layerId: Identifier;
  readonly at: readonly [number, number];
  readonly text: string;
  readonly latex: string;
}

export interface SceneIR {
  readonly version: '2.0';
  readonly package: 'fastmechanicdynamics';
  readonly width: number;
  readonly height: number;
  readonly theme: ThemeId;
  readonly viewport: Viewport;
  readonly layers: readonly SceneLayer[];
  readonly latexLabels: readonly LatexLabelEntry[];
  readonly title?: string | undefined;
}

export interface SceneBuilderOptions {
  readonly width?: number | undefined;
  readonly height?: number | undefined;
  readonly theme?: ThemeId | undefined;
  readonly grid?: boolean | undefined;
  readonly showAxes?: boolean | undefined;
  readonly xLabel?: string | undefined;
  readonly yLabel?: string | undefined;
  readonly title?: string | undefined;
  readonly padding?: Partial<Viewport['padding']> | undefined;
}

export interface RenderSvgOptions {
  readonly includeBackground?: boolean | undefined;
  readonly className?: string | undefined;
  readonly title?: string | undefined;
}

export interface RenderCanvasOptions {
  readonly includeBackground?: boolean | undefined;
  readonly clear?: boolean | undefined;
  readonly dpr?: number | undefined;
}

/**
 * Structural subset of CanvasRenderingContext2D so ./canvas remains 100% DOM-free.
 */
export interface CanvasLikeContext2D {
  fillStyle: string;
  strokeStyle: string;
  lineWidth: number;
  globalAlpha: number;
  font: string;
  textAlign: 'left' | 'right' | 'center' | 'start' | 'end';
  textBaseline: 'top' | 'hanging' | 'middle' | 'alphabetic' | 'ideographic' | 'bottom';
  save(): void;
  restore(): void;
  scale(x: number, y: number): void;
  translate(x: number, y: number): void;
  rotate(angle: number): void;
  clearRect(x: number, y: number, w: number, h: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;
  beginPath(): void;
  closePath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  arc(x: number, y: number, radius: number, startAngle: number, endAngle: number, counterclockwise?: boolean): void;
  fill(): void;
  stroke(): void;
  setLineDash(segments: number[]): void;
  fillText(text: string, x: number, y: number): void;
}

export interface DataTable {
  readonly kind: 'table';
  readonly title: string;
  readonly columns: readonly string[];
  readonly rows: readonly (readonly (string | number | boolean | null)[])[];
}

export interface SerializedEnvelope<T = unknown> {
  readonly schemaVersion: '2.0';
  readonly package: 'fastmechanicdynamics';
  readonly data: T;
}
