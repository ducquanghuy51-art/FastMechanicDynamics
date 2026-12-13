import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createForceVector,
  createHarmonicOscillator,
  createMechanicalWave,
  solveHarmonicMotion,
  superposeHarmonicMotions,
  solvePendulumSystem,
  solveDampedForcedOscillation,
  solveMechanicalWave,
  solveWaveInterference,
  solveStandingWave,
  solveAcousticsDoppler,
  solveInclinedPlane,
  solvePulleySystem,
  solveProjectileMotion,
  solveCollision1D,
} from '../index.js';
import {
  buildFreeBodyScene,
  buildInclinedPlaneScene,
  buildPulleyScene,
  buildProjectileScene,
  buildCollisionScene,
  buildKinematicsGraphScene,
  buildPhaseCircleScene,
  buildWaveScene,
  getSceneLatexLabels,
  hitTestScene,
  toViewportPoint,
} from '../ir/index.js';
import { renderSvg } from '../drivers/svg/index.js';
import { renderCanvas } from '../drivers/canvas/index.js';
import type { CanvasLikeContext2D } from '../types/index.js';

test('SHM, superposition, pendulums, and damped/forced oscillations', () => {
  const osc = createHarmonicOscillator('shm1', { amplitude: 0.1, omega: 10, initialPhase: 0, mass: 0.5 });
  const shm = solveHarmonicMotion(osc, { time: 0 });
  assert.ok(Math.abs(shm.x - 0.1) < 1e-9);
  assert.ok(Math.abs(shm.maxSpeed - 1) < 1e-9);
  assert.ok(Math.abs(shm.totalEnergy - 0.25) < 1e-9);

  const sup = superposeHarmonicMotions({ a1: 3, phi1Rad: 0, a2: 4, phi2Rad: Math.PI / 2 });
  assert.ok(Math.abs(sup.amplitude - 5) < 1e-9);
  assert.equal(sup.interferenceType, 'quadrature');

  const pend = solvePendulumSystem({ mode: 'spring-vertical', mass: 0.4, stiffness: 40, amplitude: 0.05, gravity: 10 });
  assert.ok(Math.abs(pend.equilibriumExtension - 0.1) < 1e-9);
  assert.ok(Math.abs(pend.omega - 10) < 1e-9);

  const forced = solveDampedForcedOscillation({ mass: 1, stiffness: 100, damping: 2, drivingForceAmplitude: 10, drivingOmega: 10 });
  assert.equal(forced.regime, 'underdamped');
  assert.ok(Math.abs(forced.steadyStateAmplitude - 0.5) < 1e-9);
});

test('traveling wave, interference, standing waves, and acoustics/Doppler', () => {
  const wave = createMechanicalWave('w1', { amplitude: 0.04, frequency: 20, waveSpeed: 4 });
  assert.ok(Math.abs(wave.wavelength - 0.2) < 1e-9);
  const wRes = solveMechanicalWave(wave, { x: 0, x2: 0.1, time: 0 });
  assert.ok(Math.abs(wRes.phaseDifferenceRad - Math.PI) < 1e-9);

  const inter = solveWaveInterference({ amplitude: 2, wavelength: 4, sourceDistance: 10, d1: 6, d2: 10 });
  assert.equal(inter.interferenceType, 'maximum');
  assert.ok(Math.abs(inter.resultantAmplitude - 4) < 1e-9);
  assert.equal(inter.maximaCountOnSegment, 5);

  const stand = solveStandingWave({ boundary: 'fixed-fixed', length: 1.2, waveSpeed: 24, harmonic: 3 });
  assert.ok(Math.abs(stand.wavelength - 0.8) < 1e-9);
  assert.equal(stand.nodeCount, 4);
  assert.equal(stand.antinodeCount, 3);

  const sound = solveAcousticsDoppler({ sourcePower: 4 * Math.PI * 1e-4, distance: 10, sourceFrequency: 500, sourceSpeed: 34, soundSpeed: 340 });
  // I = 1e-6 W/m^2 => L = 60 dB
  assert.ok(Math.abs(sound.intensityLevelDb - 60) < 1e-6);
  // f' = 500 * 340 / (340 - 34) = 555.555...
  assert.ok(Math.abs(sound.observedFrequency - 500 * (340 / 306)) < 1e-6);
});

test('SceneIR builders, SvgDriver security, CanvasDriver calls, and hitTestScene', () => {
  const fbd = buildFreeBodyScene([
    createForceVector('P', { fx: 0, fy: -50, forceType: 'gravity' }),
    createForceVector('N', { fx: 0, fy: 50, forceType: 'normal' }),
    createForceVector('F', { fx: 40, fy: 0, forceType: 'applied' }),
  ]);
  const incScene = buildInclinedPlaneScene(solveInclinedPlane({ mass: 3, angleDeg: 30, muKinetic: 0.15 }));
  const pulleyScene = buildPulleyScene(solvePulleySystem({ mode: 'atwood', m1: 2, m2: 4 }));
  const projScene = buildProjectileScene(solveProjectileMotion({ v0: 25, angleDeg: 45 }));
  const colScene = buildCollisionScene(solveCollision1D({ m1: 2, m2: 3, v1: 6, v2: -2, mode: 'elastic' }));
  const graphScene = buildKinematicsGraphScene([
    { id: 'x', label: 'x(t)', points: [[0, 0], [1, 2], [2, 8]] },
  ]);
  const shmScene = buildPhaseCircleScene(solveHarmonicMotion(createHarmonicOscillator('o', { amplitude: 0.1, omega: 5 })));
  const waveScene = buildWaveScene(solveStandingWave({ boundary: 'fixed-fixed', length: 2, waveSpeed: 20, harmonic: 3 }));

  const scenes = [fbd, incScene, pulleyScene, projScene, colScene, graphScene, shmScene, waveScene];
  for (const scene of scenes) {
    assert.equal(Object.isFrozen(scene), true);
    const svg = renderSvg(scene);
    assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
    assert.ok(svg.includes('data-layer='));
    assert.equal(svg.includes('<script'), false);
    assert.equal(svg.includes('onload='), false);
  }

  assert.ok(getSceneLatexLabels(fbd).length >= 3);

  const originPx = toViewportPoint([0, 0], fbd.viewport);
  const hits = hitTestScene(fbd, originPx, 12);
  assert.ok(hits.length > 0);

  // Verify CanvasDriver invokes drawing primitives without needing real DOM
  let drawCalls = 0;
  const mockCtx: CanvasLikeContext2D = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    save() {},
    restore() {},
    scale() {},
    translate() {},
    rotate() {},
    clearRect() { drawCalls += 1; },
    fillRect() { drawCalls += 1; },
    strokeRect() { drawCalls += 1; },
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    fill() { drawCalls += 1; },
    stroke() { drawCalls += 1; },
    setLineDash() {},
    fillText() { drawCalls += 1; },
  };
  renderCanvas(incScene, mockCtx);
  assert.ok(drawCalls > 10);
});
