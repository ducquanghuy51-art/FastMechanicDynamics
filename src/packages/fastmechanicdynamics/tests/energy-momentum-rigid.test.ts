import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRigidBody,
  computeMomentOfInertia,
  computeMechanicalWork,
  solveEnergyConservation,
  solveImpulseMomentum,
  solveCollision1D,
  solveCollision2D,
  solveRecoilExplosion,
  computeTorque,
  solveRigidEquilibrium,
  isRigidEquilibrium,
  solveRotationalDynamics,
} from '../index.js';

test('work, power, energy conservation, and impulse-momentum', () => {
  const work = computeMechanicalWork({ mode: 'constant', force: 50, displacement: 10, angleDeg: 60, duration: 5 });
  assert.ok(Math.abs(work.work - 250) < 1e-9);
  assert.ok(Math.abs(work.averagePower - 50) < 1e-9);

  const cons = solveEnergyConservation({
    mass: 2,
    initialSpeed: 0,
    initialHeight: 10,
    finalHeight: 0,
    frictionForce: 5,
    pathLength: 10,
    gravity: 10,
  });
  // Initial E = 200 J, friction loss = 50 J => final KE = 150 J => v = sqrt(150)
  assert.ok(Math.abs(cons.finalKinetic - 150) < 1e-9);
  assert.ok(Math.abs(cons.finalSpeed - Math.sqrt(150)) < 1e-9);
  assert.equal(cons.isConserved, false);

  const imp = solveImpulseMomentum({
    mass: 2,
    initialVelocity: { x: 5, y: 0 },
    finalVelocity: { x: -5, y: 0 },
    duration: 0.1,
  });
  assert.ok(Math.abs(imp.impulseMagnitude - 20) < 1e-9);
  assert.ok(Math.abs(imp.averageForceMagnitude - 200) < 1e-9);
});

test('1D/2D collisions and recoil/explosion conservation laws', () => {
  const elastic = solveCollision1D({ m1: 2, m2: 2, v1: 6, v2: 0, mode: 'elastic' });
  assert.ok(Math.abs(elastic.v1Final - 0) < 1e-9);
  assert.ok(Math.abs(elastic.v2Final - 6) < 1e-9);
  assert.ok(elastic.energyLoss < 1e-9);

  const soft = solveCollision1D({ m1: 2, m2: 2, v1: 6, v2: 0, mode: 'perfectly-inelastic' });
  assert.ok(Math.abs(soft.v1Final - 3) < 1e-9);
  assert.ok(Math.abs(soft.v2Final - 3) < 1e-9);
  assert.ok(Math.abs(soft.energyLoss - 18) < 1e-9);

  const c2d = solveCollision2D({ m1: 1, m2: 1, v1: { x: 4, y: 0 }, v2: { x: 0, y: 0 }, normalAngleDeg: 30, restitution: 1 });
  assert.ok(Math.abs(c2d.momentumInitial.x - c2d.momentumFinal.x) < 1e-9);
  assert.ok(Math.abs(c2d.momentumInitial.y - c2d.momentumFinal.y) < 1e-9);
  assert.ok(c2d.energyLoss < 1e-9);

  const recoil = solveRecoilExplosion({ m1: 1, m2: 4, fragment1Velocity: { x: 20, y: 0 } });
  assert.ok(Math.abs(recoil.v2.x - -5) < 1e-9);
  assert.ok(Math.abs(recoil.releasedEnergy - 250) < 1e-9);
});

test('torque, moment of inertia, rigid equilibrium, rolling incline, and massive pulley', () => {
  const t = computeTorque({ radius: 0.5, forceMagnitude: 40, angleDeg: 30 });
  assert.ok(Math.abs(t.torque - 10) < 1e-9);

  const rod = computeMomentOfInertia({ shape: 'thin-rod-center', mass: 6, length: 2, axisOffset: 1 });
  // (1/12)*6*4 + 6*1 = 2 + 6 = 8
  assert.ok(Math.abs(rod.totalInertia - 8) < 1e-9);

  assert.equal(
    isRigidEquilibrium([
      { arm: -2, force: 30 },
      { arm: 3, force: 20 },
    ]),
    true,
  );

  const ladder = solveRigidEquilibrium({ scenario: 'wall-ladder', mass: 10, length: 4, angleDeg: 45, gravity: 10 });
  // N_wall = mg*(L/2)*cos(45)/(L*sin(45)) = 0.5 * mg = 50 N => mu_min = 0.5
  assert.ok(Math.abs(ladder.minFrictionCoefficient - 0.5) < 1e-9);

  const disk = createRigidBody('disk', { mass: 2, shape: 'solid-disk', radius: 0.2 });
  const rolling = solveRotationalDynamics({ scenario: 'rolling-incline', rigidBody: disk, angleDeg: 30, gravity: 10 });
  // a = g*sin(30)/(1 + 0.5) = 5 / 1.5 = 10/3
  assert.ok(Math.abs(rolling.linearAcceleration - 10 / 3) < 1e-9);

  const pulley = solveRotationalDynamics({ scenario: 'massive-pulley', rigidBody: disk, m1: 1, m2: 3, gravity: 10 });
  // I/R^2 = 0.5*2 = 1 => eqMass = 1 + 3 + 1 = 5 => a = (3-1)*10/5 = 4 m/s^2
  assert.ok(Math.abs(pulley.linearAcceleration - 4) < 1e-9);
  assert.ok(pulley.tension2 > pulley.tension1);
});
