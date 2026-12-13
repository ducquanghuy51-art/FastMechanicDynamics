export {
  VERSION,
  VERSION_DATE,
  requireVersion,
  configureGlobal,
  getGlobalSetup,
} from './core/config.js';

export {
  createContext,
  defaultContext,
  type FastMechanicDynamicsContext,
} from './core/context.js';

export {
  PHYSICS_CONSTANTS,
  convertUnit,
} from './core/constants.js';

export {
  createForceVector,
  createBody,
  createRigidBody,
  createSpring,
  createInclinedPlane,
  createMechanicalSystem,
  createHarmonicOscillator,
  createMechanicalWave,
  type CreateForceVectorOptions,
  type CreateBodyOptions,
  type CreateRigidBodyOptions,
  type CreateSpringOptions,
  type CreateInclinedPlaneOptions,
  type CreateMechanicalSystemOptions,
  type CreateHarmonicOscillatorOptions,
  type CreateMechanicalWaveOptions,
} from './core/factories.js';

export * from './compute/index.js';
