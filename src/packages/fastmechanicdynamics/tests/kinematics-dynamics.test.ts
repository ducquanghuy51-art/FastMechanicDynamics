import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createForceVector,
  createBody,
  sumForces,
  decomposeForce,
  isInStaticEquilibrium,
  solveLinearMotion,
  solveFreeFall,
  solveProjectileMotion,
  addRelativeVelocity,
  solveCircularMotion,
  solveNewtonSecondLaw,
  solveFrictionForce,
  solveHookeSpring,
  solveUniversalGravitation,
  solveInclinedPlane,
  solvePulleySystem,
  solveCentripetalDynamics,
  solveNonInertialFrame,
} from '../index.js';

test('force summation, decomposition, and static equilibrium', () => {
  const f1 = createForceVector('F1', { fx: 30, fy: 0, forceType: 'applied' });
  const f2 = createForceVector('F2', { fx: 0, fy: 40, forceType: 'normal' });
  const sum = sumForces([f1, f2]);
  assert.ok(Math.abs(sum.magnitude - 50) < 1e-9);
  assert.equal(sum.isEquilibrium, false);

  const f3 = createForceVector('F3', { fx: -30, fy: -40, forceType: 'gravity' });
  assert.equal(isInStaticEquilibrium([f1, f2, f3]), true);

  const P = createForceVector('P', { fx: 0, fy: -100, forceType: 'gravity' });
  const dec = decomposeForce(P, { axisAngleDeg: 30 });
  assert.ok(Math.abs(dec.parallelComponent - -50) < 1e-6);
  assert.ok(Math.abs(dec.perpendicularComponent - -86.60254) < 1e-4);
});

test('kinematics: linear, free fall, projectile, relative velocity, circular', () => {
  const lin = solveLinearMotion({ x0: 0, v0: 10, a: -2, time: 8 });
  assert.equal(lin.turningTime, 5);
  assert.ok(Math.abs(lin.position - 16) < 1e-9);
  assert.ok(Math.abs(lin.distanceTraveled - 34) < 1e-9);

  const fall = solveFreeFall({ height: 45, gravity: 10 });
  assert.ok(Math.abs(fall.fallTime - 3) < 1e-9);
  assert.ok(Math.abs(fall.impactVelocity - 30) < 1e-9);
  assert.ok(Math.abs(fall.lastSecondDistance - 25) < 1e-9);

  const proj = solveProjectileMotion({ v0: 20, angleDeg: 45, gravity: 10 });
  assert.ok(Math.abs(proj.range - 40) < 1e-6);
  assert.ok(Math.abs(proj.maxHeight - 10) < 1e-6);

  const rel = addRelativeVelocity({ x: 3, y: 0 }, { x: 0, y: 4 });
  assert.ok(Math.abs(rel.speed13 - 5) < 1e-9);

  const circ = solveCircularMotion({ radius: 2, omega0: 3, alpha: 0, time: 1 });
  assert.ok(Math.abs(circ.linearSpeed - 6) < 1e-9);
  assert.ok(Math.abs(circ.centripetalAcceleration - 18) < 1e-9);
});

test('Newtonian dynamics: Newton 2nd law, friction, Hooke, gravitation', () => {
  const b = createBody('m', { mass: 4 });
  const n2 = solveNewtonSecondLaw(b, [createForceVector('F', { fx: 12, fy: 16 })]);
  assert.ok(Math.abs(n2.accelerationMagnitude - 5) < 1e-9);

  const frStatic = solveFrictionForce({ normalForce: 100, muStatic: 0.4, muKinetic: 0.3, appliedTangentialForce: 25 });
  assert.equal(frStatic.regime, 'static');
  assert.equal(frStatic.actualFriction, 25);

  const frKin = solveFrictionForce({ normalForce: 100, muStatic: 0.4, muKinetic: 0.3, appliedTangentialForce: 50 });
  assert.equal(frKin.regime, 'kinetic');
  assert.equal(frKin.netTangentialForce, 20);

  const spSeries = solveHookeSpring({ stiffnesses: [100, 100], mode: 'series', extension: 0.2 });
  assert.ok(Math.abs(spSeries.equivalentStiffness - 50) < 1e-9);
  assert.ok(Math.abs(spSeries.restoringForce - -10) < 1e-9);

  const grav = solveUniversalGravitation({ altitude: 0 });
  assert.ok(Math.abs(grav.surfaceGravity - 9.82) < 0.05);
  assert.ok(grav.firstCosmicVelocity > 7800 && grav.firstCosmicVelocity < 8000);
});

test('inclined plane, pulley systems, centripetal, and non-inertial frame', () => {
  const inc = solveInclinedPlane({ mass: 2, angleDeg: 30, muStatic: 0.1, muKinetic: 0.1, gravity: 10 });
  assert.equal(inc.motionState, 'sliding-down');
  assert.ok(inc.acceleration < 0);
  assert.ok(Math.abs(inc.optimalPullAngleDeg - (Math.atan(0.1) * 180) / Math.PI) < 1e-6);

  const atwood = solvePulleySystem({ mode: 'atwood', m1: 2, m2: 3, gravity: 10 });
  assert.ok(Math.abs(atwood.acceleration - 2) < 1e-9);
  assert.ok(Math.abs(atwood.tension - 24) < 1e-9);

  const bridge = solveCentripetalDynamics({ scenario: 'convex-bridge', mass: 1000, radius: 40, speed: 20, gravity: 10 });
  assert.equal(bridge.losesContact, true);
  assert.equal(bridge.normalOrTensionForce, 0);

  const elev = solveNonInertialFrame({ scenario: 'elevator', mass: 60, frameAcceleration: 2, gravity: 10 });
  assert.ok(Math.abs(elev.apparentWeight - 720) < 1e-9);
});
