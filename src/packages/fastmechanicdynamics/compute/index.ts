export {
  sumForces,
  decomposeForce,
  isInStaticEquilibrium,
  computeMomentOfInertia,
  type SumForcesOptions,
  type DecomposeForceOptions,
  type ComputeMomentOfInertiaOptions,
} from './vectors.js';

export {
  solveLinearMotion,
  solveFreeFall,
  solveProjectileMotion,
  addRelativeVelocity,
  solveCircularMotion,
  type SolveLinearMotionOptions,
  type SolveFreeFallOptions,
  type SolveProjectileMotionOptions,
  type SolveCircularMotionOptions,
} from './kinematics.js';

export {
  solveNewtonSecondLaw,
  solveFrictionForce,
  solveHookeSpring,
  solveUniversalGravitation,
  solveInclinedPlane,
  solvePulleySystem,
  solveCentripetalDynamics,
  solveNonInertialFrame,
  type SolveFrictionOptions,
  type SolveHookeSpringOptions,
  type SolveUniversalGravitationOptions,
  type SolveInclinedPlaneOptions,
  type SolvePulleySystemOptions,
  type SolveCentripetalDynamicsOptions,
  type SolveNonInertialFrameOptions,
} from './dynamics.js';

export {
  computeMechanicalWork,
  solveEnergyConservation,
  solveImpulseMomentum,
  solveCollision1D,
  solveCollision2D,
  solveRecoilExplosion,
  type ComputeMechanicalWorkOptions,
  type SolveEnergyConservationOptions,
  type SolveImpulseMomentumOptions,
  type SolveCollision1DOptions,
  type SolveCollision2DOptions,
  type SolveRecoilExplosionOptions,
} from './energyMomentum.js';

export {
  computeTorque,
  solveRigidEquilibrium,
  isRigidEquilibrium,
  solveRotationalDynamics,
  type ComputeTorqueOptions,
  type LeverForceEntry,
  type SolveRigidEquilibriumOptions,
  type SolveRotationalDynamicsOptions,
} from './rigidBody.js';

export {
  solveHarmonicMotion,
  superposeHarmonicMotions,
  solvePendulumSystem,
  solveDampedForcedOscillation,
  solveMechanicalWave,
  solveWaveInterference,
  solveStandingWave,
  solveAcousticsDoppler,
  type SolveHarmonicMotionOptions,
  type SuperposeHarmonicOptions,
  type SolvePendulumSystemOptions,
  type SolveDampedForcedOptions,
  type SolveMechanicalWaveOptions,
  type SolveWaveInterferenceOptions,
  type SolveStandingWaveOptions,
  type SolveAcousticsDopplerOptions,
} from './oscillationsWaves.js';
