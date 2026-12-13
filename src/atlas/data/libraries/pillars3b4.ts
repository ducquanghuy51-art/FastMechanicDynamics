import type { JsGroup, JsMajorGroup } from '../../types/atlas';

export const PILLAR_3_PART_B_GROUPS: JsGroup[] = [
  {
    id: 'compute-algorithms-energy-rigid-wave',
    name: 'Năng lượng, Va chạm, Vật rắn, Dao động & Sóng cơ',
    description: 'Bảo toàn cơ năng, xung lượng–động lượng, va chạm 1D/2D, đạn nổ, cân bằng & quay vật rắn, dao động điều hòa, sóng cơ và sóng âm.',
    items: [
      {
        id: 'solveEnergyConservation',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveEnergyConservation',
        title: 'Định lý Động năng & Bảo toàn Cơ năng',
        kind: 'function',
        subpath: '.',
        summary: 'Tính động năng W_đ, thế năng trọng trường/đàn hồi W_t, độ giảm cơ năng do công lực ma sát và tốc độ cuối.',
        definition: 'Xuất kèm chuỗi mẫu năng lượng theo tiến trình chuyển động để vẽ đồ thị trực tiếp.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Năng lượng cơ học' }],
        relatedApis: [{ name: 'computeMechanicalWork', targetId: 'computeMechanicalWork', note: 'Công cơ học của lực' }],
        syntax: {
          signature: 'solveEnergyConservation(options: SolveEnergyConservationOptions): EnergyConservationResult',
          parameters: [{ name: 'options', type: 'SolveEnergyConservationOptions', required: true, description: '{ mass, initialSpeed, initialHeight, finalHeight, springStiffness?, frictionForce?, pathLength? }' }],
          returnType: 'EnergyConservationResult',
        },
        exampleCode: `import { solveEnergyConservation } from 'fastmechanicdynamics';
import { buildKinematicsGraphScene } from 'fastmechanicdynamics/ir';
const res = solveEnergyConservation({
  mass: 2,
  initialSpeed: 2,
  initialHeight: 8,
  finalHeight: 0,
  frictionForce: 3.5,
  pathLength: 12,
});
const scene = buildKinematicsGraphScene([
  { id: 'wd', label: 'Động năng W_đ (J)', points: res.samples.map((s) => [s.step * 100, s.kinetic]) },
  { id: 'wt', label: 'Thế năng W_t (J)', points: res.samples.map((s) => [s.step * 100, s.potential]) },
  { id: 'w', label: 'Cơ năng W (J)', points: res.samples.map((s) => [s.step * 100, s.mechanical]), dash: [4, 3] },
], { xLabel: 'Tiến trình (%)', yLabel: 'Năng lượng (J)', title: 'Biến thiên W_đ, W_t và Cơ năng khi có ma sát' });
return {
  scene,
  metrics: [
    { label: 'Cơ năng đầu', value: res.initialMechanical.toFixed(2), unit: 'J' },
    { label: 'Hao hụt ma sát', value: res.frictionWorkLoss.toFixed(2), unit: 'J' },
    { label: 'Tốc độ cuối', value: res.finalSpeed.toFixed(2), unit: 'm/s' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveImpulseMomentum',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveImpulseMomentum',
        title: 'Động lượng (p = m·v) & Xung lượng của Lực (F·Δt = Δp)',
        kind: 'function',
        subpath: '.',
        summary: 'Tính động lượng đầu/cuối, độ biến thiên động lượng Δp và lực tương tác trung bình trong thời gian va chạm Δt.',
        definition: 'Hỗ trợ vận tốc vector 2D cho các bài toán bóng nảy xiên tường.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Động lượng' }],
        relatedApis: [{ name: 'solveCollision1D', targetId: 'solveCollision1D', note: 'Va chạm 1D đàn hồi/mềm' }],
        syntax: {
          signature: 'solveImpulseMomentum(options: SolveImpulseMomentumOptions): ImpulseMomentumResult',
          parameters: [{ name: 'options', type: 'SolveImpulseMomentumOptions', required: true, description: '{ mass, initialVelocity, finalVelocity, duration }' }],
          returnType: 'ImpulseMomentumResult',
        },
        exampleCode: `import { solveImpulseMomentum } from 'fastmechanicdynamics';
const res = solveImpulseMomentum({
  mass: 0.45,
  initialVelocity: { x: 18, y: -6 },
  finalVelocity: { x: -14, y: -6 },
  duration: 0.04,
});
return {
  metrics: [
    { label: 'Độ lớn xung lượng |Δp|', value: res.impulseMagnitude.toFixed(2), unit: 'N·s' },
    { label: 'Lực tương tác TB', value: res.averageForceMagnitude.toFixed(1), unit: 'N' },
    { label: 'Thời gian va chạm', value: (res.duration * 1000).toFixed(0), unit: 'ms' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveCollision1D',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveCollision1D',
        title: 'Va chạm 1D (Đàn hồi, Mềm & Hệ số phục hồi e)',
        kind: 'function',
        subpath: '.',
        summary: 'Tính vận tốc sau va chạm v₁\', v₂\', kiểm chứng bảo toàn động lượng và tính độ hụt cơ năng ΔW (%).',
        definition: 'Hỗ trợ va chạm đàn hồi (e = 1), va chạm mềm (e = 0) và va chạm không hoàn toàn đàn hồi (0 < e < 1).',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Va chạm cơ học' }],
        relatedApis: [{ name: 'buildCollisionScene', targetId: 'buildCollisionScene', note: 'Dựng hình trước–sau va chạm' }],
        syntax: {
          signature: 'solveCollision1D(options: SolveCollision1DOptions): Collision1DResult',
          parameters: [{ name: 'options', type: 'SolveCollision1DOptions', required: true, description: '{ m1, m2, v1, v2, mode?, restitution? }' }],
          returnType: 'Collision1DResult',
        },
        exampleCode: `import { solveCollision1D } from 'fastmechanicdynamics';
import { buildCollisionScene } from 'fastmechanicdynamics/ir';
const res = solveCollision1D({ m1: 2, m2: 3, v1: 7, v2: -2, restitution: 0.65 });
const scene = buildCollisionScene(res, { theme: 'sgk-vietnam' });
return {
  scene,
  metrics: [
    { label: 'v₁ sau va chạm', value: res.v1Final.toFixed(2), unit: 'm/s' },
    { label: 'v₂ sau va chạm', value: res.v2Final.toFixed(2), unit: 'm/s' },
    { label: 'Độ hụt cơ năng ΔW', value: res.energyLoss.toFixed(2), unit: 'J' },
    { label: 'Tỉ lệ hao hụt', value: res.energyLossPercent.toFixed(1), unit: '%' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveCollision2D',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveCollision2D',
        title: 'Va chạm 2D (Tán xạ trong mặt phẳng xy)',
        kind: 'function',
        subpath: '.',
        summary: 'Giải va chạm lệch tâm 2D theo góc pháp tuyến tiếp xúc và hệ số phục hồi e, trả về vector vận tốc và góc tán xạ.',
        definition: 'Bảo toàn thành phần vận tốc tiếp tuyến và áp dụng xung lượng pháp tuyến.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Va chạm 2D' }],
        relatedApis: [{ name: 'solveCollision1D', targetId: 'solveCollision1D', note: 'Va chạm 1D xuyên tâm' }],
        syntax: {
          signature: 'solveCollision2D(options: SolveCollision2DOptions): Collision2DResult',
          parameters: [{ name: 'options', type: 'SolveCollision2DOptions', required: true, description: '{ m1, m2, v1, v2, normalAngleDeg?, restitution? }' }],
          returnType: 'Collision2DResult',
        },
        exampleCode: `import { solveCollision2D } from 'fastmechanicdynamics';
const res = solveCollision2D({ m1: 1.5, m2: 1.5, v1: { x: 6, y: 0 }, v2: { x: 0, y: 0 }, normalAngleDeg: 35, restitution: 1 });
return {
  metrics: [
    { label: 'Góc tán xạ vật 1', value: res.scatteringAngle1Deg.toFixed(1), unit: '°' },
    { label: 'Góc tán xạ vật 2', value: res.scatteringAngle2Deg.toFixed(1), unit: '°' },
    { label: 'ΔW', value: res.energyLoss.toFixed(4), unit: 'J' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveRecoilExplosion',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveRecoilExplosion',
        title: 'Bài toán Đạn nổ & Súng giật lùi',
        kind: 'function',
        subpath: '.',
        summary: 'Tính vận tốc mảnh thứ hai, góc bay giữa hai mảnh và năng lượng tỏa ra từ thuốc nổ theo bảo toàn động lượng.',
        definition: 'Hỗ trợ cả đạn nổ khi đứng yên (v₀ = 0) lẫn khi đang bay với vận tốc v₀ 2D.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Bảo toàn động lượng' }],
        relatedApis: [{ name: 'solveImpulseMomentum', targetId: 'solveImpulseMomentum', note: 'Động lượng & xung lượng' }],
        syntax: {
          signature: 'solveRecoilExplosion(options: SolveRecoilExplosionOptions): RecoilExplosionResult',
          parameters: [{ name: 'options', type: 'SolveRecoilExplosionOptions', required: true, description: '{ m1, m2, initialVelocity?, fragment1Velocity }' }],
          returnType: 'RecoilExplosionResult',
        },
        exampleCode: `import { solveRecoilExplosion } from 'fastmechanicdynamics';
const res = solveRecoilExplosion({ m1: 1.2, m2: 2.8, initialVelocity: { x: 20, y: 0 }, fragment1Velocity: { x: 40, y: 30 } });
return {
  metrics: [
    { label: 'Tốc độ mảnh 1', value: res.speed1.toFixed(2), unit: 'm/s' },
    { label: 'Tốc độ mảnh 2', value: res.speed2.toFixed(2), unit: 'm/s' },
    { label: 'Góc giữa 2 mảnh', value: res.angleBetweenFragmentsDeg.toFixed(1), unit: '°' },
    { label: 'Năng lượng tỏa ra', value: res.releasedEnergy.toFixed(1), unit: 'J' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveRigidEquilibrium',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveRigidEquilibrium',
        title: 'Cân bằng Vật rắn (Đòn bẩy & Thanh tựa tường)',
        kind: 'function',
        subpath: '.',
        summary: 'Giải cân bằng đòn bẩy nhiều lực hoặc bài toán thang/thanh tựa tường (tính phản lực tường, sàn và hệ số ma sát tối thiểu μ_min).',
        definition: 'Áp dụng đồng thời điều kiện cân bằng lực ∑F = 0 và quy tắc mômen ∑M = 0.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Tĩnh học vật rắn' }],
        relatedApis: [
          { name: 'isRigidEquilibrium', targetId: 'isRigidEquilibrium', note: 'Vị từ kiểm tra cân bằng mômen' },
          { name: 'computeTorque', targetId: 'computeTorque', note: 'Tính mômen lực' },
        ],
        syntax: {
          signature: 'solveRigidEquilibrium(options: SolveRigidEquilibriumOptions): RigidEquilibriumResult',
          parameters: [{ name: 'options', type: 'SolveRigidEquilibriumOptions', required: true, description: '{ scenario: "lever" | "wall-ladder", forces?, mass?, length?, angleDeg?, loadMass? }' }],
          returnType: 'RigidEquilibriumResult',
        },
        exampleCode: `import { solveRigidEquilibrium } from 'fastmechanicdynamics';
const ladder = solveRigidEquilibrium({
  scenario: 'wall-ladder',
  mass: 15,
  length: 5,
  angleDeg: 55,
  loadMass: 65,
  loadFraction: 0.75,
});
return {
  metrics: [
    { label: 'Phản lực tường N_t', value: ladder.wallNormalForce.toFixed(1), unit: 'N' },
    { label: 'Phản lực sàn N_s', value: ladder.floorNormalForce.toFixed(1), unit: 'N' },
    { label: 'Hệ số ma sát μ_min', value: ladder.minFrictionCoefficient.toFixed(3) },
  ],
  data: ladder,
};`,
      },
      {
        id: 'solveRotationalDynamics',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveRotationalDynamics',
        title: 'Động lực học Quay (M = I·α, Lăn không trượt, Ròng rọc có khối lượng)',
        kind: 'function',
        subpath: '.',
        summary: 'Giải 3 bài toán kinh điển vật rắn: quay quanh trục cố định, lăn không trượt xuống mặt nghiêng và máy Atwood có ròng rọc nặng (T₁ ≠ T₂).',
        definition: 'Tính gia tốc góc α, gia tốc tịnh tiến a, lực ma sát nghỉ lăn, T₁, T₂ và động năng quay + tịnh tiến.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Động lực học vật rắn' }],
        relatedApis: [{ name: 'createRigidBody', targetId: 'createRigidBody', note: 'Khởi tạo vật rắn với I tương ứng' }],
        syntax: {
          signature: 'solveRotationalDynamics(options: SolveRotationalDynamicsOptions): RotationalDynamicsResult',
          parameters: [{ name: 'options', type: 'SolveRotationalDynamicsOptions', required: true, description: '{ scenario, rigidBody, netTorque?, angleDeg?, m1?, m2?, time? }' }],
          returnType: 'RotationalDynamicsResult',
        },
        exampleCode: `import { createRigidBody, solveRotationalDynamics } from 'fastmechanicdynamics';
const pulley = createRigidBody('pulley_disk', { mass: 2, shape: 'solid-disk', radius: 0.15 });
const res = solveRotationalDynamics({ scenario: 'massive-pulley', rigidBody: pulley, m1: 2, m2: 5, time: 1.5 });
return {
  metrics: [
    { label: 'Gia tốc dây a', value: res.linearAcceleration.toFixed(2), unit: 'm/s²' },
    { label: 'Gia tốc góc α', value: res.angularAcceleration.toFixed(2), unit: 'rad/s²' },
    { label: 'Lực căng T₁ / T₂', value: res.tension1.toFixed(1) + ' / ' + res.tension2.toFixed(1), unit: 'N' },
    { label: 'Động năng quay', value: res.rotationalKineticEnergy.toFixed(2), unit: 'J' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveHarmonicMotion',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveHarmonicMotion',
        title: 'Dao động Điều hòa x(t), v(t), a(t) & Năng lượng',
        kind: 'function',
        subpath: '.',
        summary: 'Giải đầy đủ trạng thái dao động điều hòa tại thời điểm t: li độ, vận tốc, gia tốc, lực kéo về, W_đ, W_t, W và dựng đường tròn pha.',
        definition: 'Sinh chuỗi mẫu đa chu kỳ để vẽ đồng thời đường tròn Fresnel và đồ thị x(t).',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Dao động điều hòa' }],
        relatedApis: [{ name: 'buildPhaseCircleScene', targetId: 'buildPhaseCircleScene', note: 'Dựng đường tròn pha' }],
        syntax: {
          signature: 'solveHarmonicMotion(oscillator: HarmonicOscillatorEntity, options?: SolveHarmonicMotionOptions): HarmonicMotionResult',
          parameters: [
            { name: 'oscillator', type: 'HarmonicOscillatorEntity', required: true, description: 'Thực thể bộ dao động điều hòa' },
            { name: 'options', type: 'SolveHarmonicMotionOptions', required: false, description: '{ time?, cycles?, steps? }' },
          ],
          returnType: 'HarmonicMotionResult',
        },
        exampleCode: `import { createHarmonicOscillator, solveHarmonicMotion } from 'fastmechanicdynamics';
import { buildPhaseCircleScene } from 'fastmechanicdynamics/ir';
const osc = createHarmonicOscillator('shm', { amplitude: 0.1, omega: 2 * Math.PI, initialPhase: Math.PI / 6, mass: 0.4 });
const res = solveHarmonicMotion(osc, { time: 0.15, cycles: 2 });
const scene = buildPhaseCircleScene(res, { theme: 'sgk-vietnam' });
return {
  scene,
  metrics: [
    { label: 'Li độ x(t)', value: (res.x * 100).toFixed(2), unit: 'cm' },
    { label: 'Vận tốc v(t)', value: res.v.toFixed(3), unit: 'm/s' },
    { label: 'Cơ năng W', value: res.totalEnergy.toFixed(4), unit: 'J' },
  ],
  data: res,
};`,
      },
      {
        id: 'superposeHarmonicMotions',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'superposeHarmonicMotions',
        title: 'Tổng hợp 2 Dao động Điều hòa cùng tần số',
        kind: 'function',
        subpath: '.',
        summary: 'Tổng hợp theo giản đồ vector Fresnel hai dao động cùng phương cùng tần số, nhận diện cùng pha, ngược pha hay vuông pha.',
        definition: 'Trả về biên độ tổng hợp A, pha ban đầu φ (rad & độ) và loại giao thoa pha.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Dao động điều hòa' }],
        relatedApis: [{ name: 'solveHarmonicMotion', targetId: 'solveHarmonicMotion', note: 'Khảo sát dao động tổng hợp' }],
        syntax: {
          signature: 'superposeHarmonicMotions(options: SuperposeHarmonicOptions): HarmonicSuperpositionResult',
          parameters: [{ name: 'options', type: 'SuperposeHarmonicOptions', required: true, description: '{ a1, phi1Rad, a2, phi2Rad }' }],
          returnType: 'HarmonicSuperpositionResult',
        },
        exampleCode: `import { superposeHarmonicMotions } from 'fastmechanicdynamics';
const res = superposeHarmonicMotions({ a1: 6, phi1Rad: Math.PI / 6, a2: 8, phi2Rad: (2 * Math.PI) / 3 });
return {
  metrics: [
    { label: 'Biên độ tổng hợp A', value: res.amplitude.toFixed(2), unit: 'cm' },
    { label: 'Pha ban đầu φ', value: res.phaseDeg.toFixed(1), unit: '°' },
    { label: 'Quan hệ pha', value: res.interferenceType },
  ],
  data: res,
};`,
      },
      {
        id: 'solvePendulumSystem',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solvePendulumSystem',
        title: 'Con lắc Lò xo (Ngang/Đứng/Nghiêng) & Con lắc Đơn',
        kind: 'function',
        subpath: '.',
        summary: 'Tính ω, T, f, độ dãn tại VTCB Δl₀, lực đàn hồi / lực căng dây cực đại – cực tiểu và cơ năng của cả 4 loại con lắc.',
        definition: 'Hỗ trợ con lắc lò xo ngang, thẳng đứng, trên mặt nghiêng và con lắc đơn.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Các hệ con lắc' }],
        relatedApis: [{ name: 'solveHarmonicMotion', targetId: 'solveHarmonicMotion', note: 'Phương trình li độ theo thời gian' }],
        syntax: {
          signature: 'solvePendulumSystem(options: SolvePendulumSystemOptions): PendulumSystemResult',
          parameters: [{ name: 'options', type: 'SolvePendulumSystemOptions', required: true, description: '{ mode, mass?, stiffness?, length?, amplitude, inclineAngleDeg?, gravity? }' }],
          returnType: 'PendulumSystemResult',
        },
        exampleCode: `import { solvePendulumSystem } from 'fastmechanicdynamics';
const springVert = solvePendulumSystem({ mode: 'spring-vertical', mass: 0.4, stiffness: 100, amplitude: 0.06 });
const simple = solvePendulumSystem({ mode: 'simple-pendulum', mass: 0.2, length: 1.0, amplitude: 0.12 });
return {
  metrics: [
    { label: 'T (lò xo đứng)', value: springVert.period.toFixed(3), unit: 's' },
    { label: 'Δl₀ cân bằng', value: (springVert.equilibriumExtension * 100).toFixed(2), unit: 'cm' },
    { label: 'F_đh max', value: springVert.maxForce.toFixed(2), unit: 'N' },
    { label: 'T (con lắc đơn 1m)', value: simple.period.toFixed(3), unit: 's' },
  ],
  data: { springVert, simple },
};`,
      },
      {
        id: 'solveDampedForcedOscillation',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveDampedForcedOscillation',
        title: 'Dao động Tắt dần, Cưỡng bức & Cộng hưởng cơ',
        kind: 'function',
        subpath: '.',
        summary: 'Phân loại chế độ tắt dần (nhỏ/tới hạn/lớn), tính biên độ cưỡng bức ổn định, tần số cộng hưởng và đường cong cộng hưởng A(ω).',
        definition: 'Xuất sẵn mảng điểm resonanceCurve để vẽ đường cong cộng hưởng trực quan.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Dao động thực tế' }],
        relatedApis: [{ name: 'buildKinematicsGraphScene', targetId: 'buildKinematicsGraphScene', note: 'Vẽ đường cong cộng hưởng' }],
        syntax: {
          signature: 'solveDampedForcedOscillation(options: SolveDampedForcedOptions): DampedForcedResult',
          parameters: [{ name: 'options', type: 'SolveDampedForcedOptions', required: true, description: '{ mass, stiffness, damping, drivingForceAmplitude?, drivingOmega?, time? }' }],
          returnType: 'DampedForcedResult',
        },
        exampleCode: `import { solveDampedForcedOscillation } from 'fastmechanicdynamics';
import { buildKinematicsGraphScene } from 'fastmechanicdynamics/ir';
const res = solveDampedForcedOscillation({ mass: 1, stiffness: 100, damping: 2.5, drivingForceAmplitude: 12, drivingOmega: 9.5 });
const scene = buildKinematicsGraphScene([
  { id: 'res', label: 'Biên độ cưỡng bức A(ω)', points: res.resonanceCurve.map((p) => [p.omega, p.amplitude]) },
], { xLabel: 'ω (rad/s)', yLabel: 'A (m)', title: 'Đường cong Cộng hưởng Cơ học' });
return {
  scene,
  metrics: [
    { label: 'Chế độ', value: res.regime },
    { label: 'Hệ số tắt dần ζ', value: res.dampingRatio.toFixed(3) },
    { label: 'ω cộng hưởng', value: res.resonanceOmega.toFixed(2), unit: 'rad/s' },
    { label: 'Biên độ đỉnh', value: res.resonanceAmplitude.toFixed(3), unit: 'm' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveMechanicalWave',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveMechanicalWave',
        title: 'Sóng cơ lan truyền u(x, t) & Độ lệch pha',
        kind: 'function',
        subpath: '.',
        summary: 'Tính li độ sóng u(x, t), vận tốc dao động phần tử, độ lệch pha Δφ = 2πΔx/λ giữa hai điểm và sinh biên dạng sóng tức thời.',
        definition: 'Kết hợp chặt với buildWaveScene để trực quan hóa bước sóng λ và nhãn KaTeX.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Sóng cơ' }],
        relatedApis: [{ name: 'buildWaveScene', targetId: 'buildWaveScene', note: 'Dựng hình đồ thị sóng u(x, t)' }],
        syntax: {
          signature: 'solveMechanicalWave(wave: MechanicalWaveEntity, options?: SolveMechanicalWaveOptions): MechanicalWaveResult',
          parameters: [
            { name: 'wave', type: 'MechanicalWaveEntity', required: true, description: 'Thực thể sóng cơ' },
            { name: 'options', type: 'SolveMechanicalWaveOptions', required: false, description: '{ x?, x2?, time?, maxX?, steps? }' },
          ],
          returnType: 'MechanicalWaveResult',
        },
        exampleCode: `import { createMechanicalWave, solveMechanicalWave } from 'fastmechanicdynamics';
import { buildWaveScene } from 'fastmechanicdynamics/ir';
const w = createMechanicalWave('w1', { amplitude: 0.05, frequency: 4, waveSpeed: 3.2 });
const res = solveMechanicalWave(w, { x: 0.2, x2: 0.6, time: 0.1 });
const scene = buildWaveScene(res, { theme: 'sgk-vietnam' });
return {
  scene,
  metrics: [
    { label: 'Bước sóng λ', value: res.wavelength.toFixed(2), unit: 'm' },
    { label: 'Li độ u(x, t)', value: (res.displacementAtPoint * 100).toFixed(2), unit: 'cm' },
    { label: 'Độ lệch pha Δφ', value: (res.phaseDifferenceRad / Math.PI).toFixed(2) + 'π', unit: 'rad' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveWaveInterference',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveWaveInterference',
        title: 'Giao thoa Hai nguồn Sóng kết hợp',
        kind: 'function',
        subpath: '.',
        summary: 'Tính hiệu đường đi Δd, độ lệch pha, biên độ dao động tại điểm M và đếm số cực đại / cực tiểu trên đoạn nối hai nguồn S₁S₂.',
        definition: 'Hỗ trợ cả hai nguồn cùng pha và lệch pha bất kỳ sourcePhaseDiffRad.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Giao thoa sóng' }],
        relatedApis: [{ name: 'solveStandingWave', targetId: 'solveStandingWave', note: 'Sóng dừng trên dây & cột khí' }],
        syntax: {
          signature: 'solveWaveInterference(options: SolveWaveInterferenceOptions): WaveInterferenceResult',
          parameters: [{ name: 'options', type: 'SolveWaveInterferenceOptions', required: true, description: '{ amplitude, wavelength, sourceDistance, d1, d2, sourcePhaseDiffRad? }' }],
          returnType: 'WaveInterferenceResult',
        },
        exampleCode: `import { solveWaveInterference } from 'fastmechanicdynamics';
const res = solveWaveInterference({ amplitude: 2.5, wavelength: 3.0, sourceDistance: 14, d1: 9.5, d2: 12.5 });
return {
  metrics: [
    { label: 'Loại giao thoa tại M', value: res.interferenceType },
    { label: 'Biên độ tại M', value: res.resultantAmplitude.toFixed(2), unit: 'cm' },
    { label: 'Số cực đại trên S₁S₂', value: String(res.maximaCountOnSegment) },
    { label: 'Số cực tiểu trên S₁S₂', value: String(res.minimaCountOnSegment) },
  ],
  data: res,
};`,
      },
      {
        id: 'solveStandingWave',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveStandingWave',
        title: 'Sóng dừng (Dây 2 đầu cố định / 1 đầu tự do & Cột khí)',
        kind: 'function',
        subpath: '.',
        summary: 'Tính bước sóng λ, tần số họa âm, tọa độ toàn bộ điểm nút & bụng sóng và đường bao sóng dừng cho dây hoặc ống sáo.',
        definition: 'Hỗ trợ 4 điều kiện biên: fixed-fixed, fixed-free, open-pipe và closed-pipe.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Sóng dừng' }],
        relatedApis: [{ name: 'buildWaveScene', targetId: 'buildWaveScene', note: 'Vẽ đường bao bụng/nút sóng dừng' }],
        syntax: {
          signature: 'solveStandingWave(options: SolveStandingWaveOptions): StandingWaveResult',
          parameters: [{ name: 'options', type: 'SolveStandingWaveOptions', required: true, description: '{ boundary, length, waveSpeed, harmonic?, amplitude? }' }],
          returnType: 'StandingWaveResult',
        },
        exampleCode: `import { solveStandingWave } from 'fastmechanicdynamics';
import { buildWaveScene } from 'fastmechanicdynamics/ir';
const res = solveStandingWave({ boundary: 'fixed-fixed', length: 1.5, waveSpeed: 30, harmonic: 4 });
const scene = buildWaveScene(res, { theme: 'sgk-vietnam' });
return {
  scene,
  metrics: [
    { label: 'Bước sóng λ', value: res.wavelength.toFixed(2), unit: 'm' },
    { label: 'Tần số f', value: res.frequency.toFixed(1), unit: 'Hz' },
    { label: 'Số nút / Số bụng', value: res.nodeCount + ' / ' + res.antinodeCount },
  ],
  data: res,
};`,
      },
      {
        id: 'solveAcousticsDoppler',
        groupId: 'compute-algorithms-energy-rigid-wave',
        name: 'solveAcousticsDoppler',
        title: 'Sóng âm (I, L dB) & Hiệu ứng Doppler',
        kind: 'function',
        subpath: '.',
        summary: 'Tính cường độ âm I = P/(4πr²), mức cường độ âm L (dB) và tần số thu được f\' theo hiệu ứng Doppler.',
        definition: 'Tự kiểm tra điều kiện cận âm (v_source < v_sound) và ném COMPUTATION_FAILED nếu vượt ngưỡng.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Sóng âm' }],
        relatedApis: [{ name: 'PHYSICS_CONSTANTS', targetId: 'PHYSICS_CONSTANTS', note: 'Tốc độ âm 340 m/s và I₀ = 10⁻¹² W/m²' }],
        syntax: {
          signature: 'solveAcousticsDoppler(options: SolveAcousticsDopplerOptions): AcousticsDopplerResult',
          parameters: [{ name: 'options', type: 'SolveAcousticsDopplerOptions', required: true, description: '{ sourcePower, distance, sourceFrequency, observerSpeed?, sourceSpeed?, soundSpeed? }' }],
          returnType: 'AcousticsDopplerResult',
        },
        exampleCode: `import { solveAcousticsDoppler } from 'fastmechanicdynamics';
const res = solveAcousticsDoppler({
  sourcePower: 0.125,
  distance: 10,
  sourceFrequency: 680,
  sourceSpeed: 25,
  observerSpeed: 5,
});
return {
  metrics: [
    { label: 'Cường độ âm I', value: res.intensity.toExponential(2), unit: 'W/m²' },
    { label: 'Mức cường độ L', value: res.intensityLevelDb.toFixed(1), unit: 'dB' },
    { label: 'Tần số thu f′', value: res.observedFrequency.toFixed(1), unit: 'Hz' },
    { label: 'Độ dịch Doppler Δf', value: '+' + res.frequencyShift.toFixed(1), unit: 'Hz' },
  ],
  data: res,
};`,
      },
    ],
  },
  {
    id: 'compute-predicates',
    name: 'Vị từ Kiểm tra Trạng thái Cân bằng (Predicates)',
    description: 'Các hàm boolean chuẩn kiểm định cân bằng lực chất điểm và cân bằng mômen vật rắn.',
    items: [
      {
        id: 'isInStaticEquilibrium',
        groupId: 'compute-predicates',
        name: 'isInStaticEquilibrium',
        title: 'Kiểm tra Cân bằng Tĩnh học Chất điểm',
        kind: 'function',
        subpath: '.',
        summary: 'Trả về true nếu độ lớn hợp lực |∑F_i| ≤ tolerance.',
        definition: 'Vị từ thuần kiểm tra điều kiện cân bằng chất điểm theo Định luật I Newton.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Kiểm định cân bằng' }],
        relatedApis: [{ name: 'sumForces', targetId: 'sumForces', note: 'Tổng hợp vector lực' }],
        syntax: {
          signature: 'isInStaticEquilibrium(forces: readonly ForceVectorEntity[], tolerance?: number): boolean',
          parameters: [
            { name: 'forces', type: 'readonly ForceVectorEntity[]', required: true, description: 'Danh sách các lực tác dụng' },
            { name: 'tolerance', type: 'number', required: false, description: 'Ngưỡng sai số mặc định 1e-6 N' },
          ],
          returnType: 'boolean',
        },
        exampleCode: `import { createForceVector, isInStaticEquilibrium } from 'fastmechanicdynamics';
const P = createForceVector('P', { fx: 0, fy: -20, forceType: 'gravity' });
const T1 = createForceVector('T1', { fx: -11.547, fy: 10, forceType: 'tension' });
const T2 = createForceVector('T2', { fx: 11.547, fy: 10, forceType: 'tension' });
const balanced = isInStaticEquilibrium([P, T1, T2], 1e-3);
return {
  metrics: [
    { label: 'Trạng thái cân bằng', value: balanced ? 'Cân bằng (true)' : 'Không cân bằng' },
    { label: 'Số lực kiểm tra', value: '3' },
  ],
  data: { balanced },
};`,
      },
      {
        id: 'isRigidEquilibrium',
        groupId: 'compute-predicates',
        name: 'isRigidEquilibrium',
        title: 'Kiểm tra Cân bằng Mômen Vật rắn',
        kind: 'function',
        subpath: '.',
        summary: 'Trả về true nếu tổng mômen đại số quanh trục quay cố định ∑M_i = 0 trong phạm vi sai số.',
        definition: 'Kiểm tra nhanh điều kiện cân bằng đòn bẩy nhiều lực.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Kiểm định mômen' }],
        relatedApis: [{ name: 'solveRigidEquilibrium', targetId: 'solveRigidEquilibrium', note: 'Giải đầy đủ đòn bẩy và thang tựa tường' }],
        syntax: {
          signature: 'isRigidEquilibrium(forces: readonly LeverForceEntry[], tolerance?: number): boolean',
          parameters: [
            { name: 'forces', type: 'readonly LeverForceEntry[]', required: true, description: 'Danh sách { arm, force, angleDeg? }' },
            { name: 'tolerance', type: 'number', required: false, description: 'Sai số mômen cho phép' },
          ],
          returnType: 'boolean',
        },
        exampleCode: `import { isRigidEquilibrium } from 'fastmechanicdynamics';
const ok = isRigidEquilibrium([
  { arm: -0.4, force: 30 },
  { arm: 0.6, force: 20 },
]);
return {
  metrics: [
    { label: 'Cân bằng đòn bẩy', value: String(ok) },
    { label: 'M₁ vs M₂', value: '-12 N·m + 12 N·m = 0' },
  ],
  data: { balanced: ok },
};`,
      },
    ],
  },
];

export const PILLAR_4_THEMES: JsMajorGroup = {
  id: 'pillar-4-themes',
  scope: 'public',
  name: '4. Giao diện, Theme & Màu sắc',
  description: 'Đầy đủ 12 ThemeId chuẩn webdocs (7 sáng/sách + 5 tối/kỹ thuật) và bộ kiểm định độ tương phản WCAG AA (>= 4.5).',
  groups: [
    {
      id: 'themes-presets',
      name: '12 ThemeId Chuẩn & Danh mục',
      description: 'Tương thích 1-1 với @webdocs/scene-renderer trên Slidekit, Remotion và MDX-Book.',
      items: [
        {
          id: 'THEME_IDS',
          groupId: 'themes-presets',
          name: 'THEME_IDS',
          title: 'Danh sách 12 ThemeId Chuẩn',
          kind: 'const',
          subpath: './themes',
          summary: 'Mảng bất biến liệt kê 12 định danh theme từ sgk-vietnam đến risograph-studio.',
          definition: 'Chuẩn hóa đồng bộ giữa fastgeo, fastcalc, fastgraph, faststats và fastmechanicdynamics.',
          modules: [{ name: 'fastmechanicdynamics/themes', purpose: 'Hệ thống Theme' }],
          relatedApis: [{ name: 'listThemes', targetId: 'listThemes', note: 'Lấy đầy đủ 12 ThemeSpec' }],
          syntax: { signature: 'const THEME_IDS: readonly ThemeId[]', parameters: [] },
          exampleCode: `import { THEME_IDS, listThemes } from 'fastmechanicdynamics/themes';
return {
  swatches: listThemes(),
  metrics: [{ label: 'Tổng số Theme chuẩn', value: String(THEME_IDS.length) }],
  data: { THEME_IDS },
};`,
        },
        {
          id: 'THEMES',
          groupId: 'themes-presets',
          name: 'THEMES',
          title: 'Từ điển 12 ThemeSpec Đóng băng',
          kind: 'const',
          subpath: './themes',
          summary: 'Bản đồ tra cứu trực tiếp ThemeId -> ThemeSpec chứa meta và 10 slot màu chuẩn.',
          definition: 'Mọi slot màu đã được hiệu chỉnh để đạt chuẩn WCAG AA.',
          modules: [{ name: 'fastmechanicdynamics/themes', purpose: 'Hệ thống Theme' }],
          relatedApis: [{ name: 'getTheme', targetId: 'getTheme', note: 'Lấy theme có kiểm lỗi NOT_FOUND' }],
          syntax: { signature: 'const THEMES: Readonly<Record<ThemeId, ThemeSpec>>', parameters: [] },
          exampleCode: `import { THEMES } from 'fastmechanicdynamics/themes';
const darkThemes = [THEMES['blueprint-cad'], THEMES['chalkboard-atelier'], THEMES['cinema-dark'], THEMES['obsidian-glass'], THEMES['risograph-studio']];
return {
  swatches: darkThemes,
  metrics: [{ label: 'Số theme tối/kỹ thuật', value: String(darkThemes.length) }],
  data: darkThemes.map((t) => ({ id: t.id, name: t.meta.name, canvas: t.slots.canvas, ink: t.slots.ink })),
};`,
        },
        {
          id: 'listThemes',
          groupId: 'themes-presets',
          name: 'listThemes',
          title: 'Liệt kê Toàn bộ 12 ThemeSpec',
          kind: 'function',
          subpath: './themes',
          summary: 'Trả về mảng bất biến gồm đủ 12 cấu hình theme để duyệt bảng màu và kiểm định WCAG.',
          definition: 'Hữu ích cho trình chọn theme trực quan trên studio.',
          modules: [{ name: 'fastmechanicdynamics/themes', purpose: 'Hệ thống Theme' }],
          relatedApis: [{ name: 'contrastRatio', targetId: 'contrastRatio', note: 'Tính độ tương phản từng theme' }],
          syntax: { signature: 'listThemes(): readonly ThemeSpec[]', parameters: [], returnType: 'readonly ThemeSpec[]' },
          exampleCode: `import { listThemes, contrastRatio } from 'fastmechanicdynamics/themes';
import { toTable } from 'fastmechanicdynamics/serialization';
const themes = listThemes();
const table = toTable('Kiểm định WCAG AA của 12 Theme', ['ThemeId', 'Chế độ', 'Canvas', 'Ink', 'Tương phản'], themes.map((t) => [
  t.id, t.meta.mode, t.slots.canvas, t.slots.ink, contrastRatio(t.slots.ink, t.slots.canvas)
]));
return { swatches: themes, table, data: themes };`,
        },
      ],
    },
    {
      id: 'themes-scope',
      name: 'Tra cứu & Phân giải Theme',
      description: 'Lấy theme theo ID hoặc tự động fallback về sgk-vietnam.',
      items: [
        {
          id: 'getTheme',
          groupId: 'themes-scope',
          name: 'getTheme',
          title: 'Lấy ThemeSpec theo ThemeId',
          kind: 'function',
          subpath: './themes',
          summary: 'Trả về ThemeSpec ứng với id, hoặc ném FastMechanicDynamicsError(NOT_FOUND) nếu id không hợp lệ.',
          definition: 'Hàm tra cứu an toàn có kiểm định đầu vào.',
          modules: [{ name: 'fastmechanicdynamics/themes', purpose: 'Tra cứu Theme' }],
          relatedApis: [{ name: 'resolveTheme', targetId: 'resolveTheme', note: 'Phân giải ThemeId hoặc ThemeSpec' }],
          syntax: {
            signature: 'getTheme(id: ThemeId): ThemeSpec',
            parameters: [{ name: 'id', type: 'ThemeId', required: true, description: 'Một trong 12 ThemeId chuẩn' }],
            returnType: 'ThemeSpec',
          },
          exampleCode: `import { getTheme } from 'fastmechanicdynamics/themes';
const t = getTheme('blueprint-cad');
return {
  swatches: [t],
  metrics: [
    { label: 'Theme', value: t.meta.name },
    { label: 'Mode', value: t.meta.mode },
    { label: 'Primary', value: t.slots.primary },
  ],
  data: t,
};`,
        },
        {
          id: 'resolveTheme',
          groupId: 'themes-scope',
          name: 'resolveTheme',
          title: 'Phân giải ThemeId hoặc ThemeSpec',
          kind: 'function',
          subpath: './themes',
          summary: 'Chấp nhận undefined (mặc định sgk-vietnam), ThemeId hoặc một đối tượng ThemeSpec tùy chỉnh.',
          definition: 'Đảm bảo đối tượng trả về luôn được đóng băng.',
          modules: [{ name: 'fastmechanicdynamics/themes', purpose: 'Phân giải Theme' }],
          relatedApis: [{ name: 'getTheme', targetId: 'getTheme', note: 'Tra cứu trực tiếp theo ID' }],
          syntax: {
            signature: 'resolveTheme(themeOrId?: ThemeId | ThemeSpec): ThemeSpec',
            parameters: [{ name: 'themeOrId', type: 'ThemeId | ThemeSpec', required: false, description: 'ID theme hoặc spec tùy biến' }],
            returnType: 'ThemeSpec',
          },
          exampleCode: `import { resolveTheme } from 'fastmechanicdynamics/themes';
const t1 = resolveTheme();
const t2 = resolveTheme('chalkboard-atelier');
return {
  swatches: [t1, t2],
  metrics: [
    { label: 'Mặc định', value: t1.id },
    { label: 'Tùy chọn', value: t2.id },
  ],
  data: { defaultTheme: t1.id, customTheme: t2.id },
};`,
        },
      ],
    },
    {
      id: 'themes-color-wcag',
      name: 'Kiểm định Màu & Độ tương phản WCAG',
      description: 'Tính độ sáng tương đối (relative luminance), tỷ số tương phản và kiểm tra chuẩn WCAG AA.',
      items: [
        {
          id: 'contrastRatio',
          groupId: 'themes-color-wcag',
          name: 'contrastRatio',
          title: 'Tính Tỷ số Tương phản WCAG 2.1',
          kind: 'function',
          subpath: './themes',
          summary: 'Tính tỷ số tương phản từ 1.0 đến 21.0 giữa hai màu hex #RRGGBB theo công thức W3C WCAG.',
          definition: 'Tự tuyến tính hóa các kênh sRGB mà không dùng thư viện màu ngoài.',
          modules: [{ name: 'fastmechanicdynamics/themes', purpose: 'Kiểm định WCAG' }],
          relatedApis: [
            { name: 'isWcagAA', targetId: 'isWcagAA', note: 'Kiểm định ngưỡng >= 4.5' },
            { name: 'relativeLuminance', targetId: 'relativeLuminance', note: 'Tính độ sáng tương đối' },
          ],
          syntax: {
            signature: 'contrastRatio(foregroundHex: string, backgroundHex: string): number',
            parameters: [
              { name: 'foregroundHex', type: 'string', required: true, description: 'Mã màu chữ/nét dạng #RRGGBB' },
              { name: 'backgroundHex', type: 'string', required: true, description: 'Mã màu nền dạng #RRGGBB' },
            ],
            returnType: 'number',
          },
          exampleCode: `import { contrastRatio, getTheme } from 'fastmechanicdynamics/themes';
const sgk = getTheme('sgk-vietnam');
const bp = getTheme('blueprint-cad');
const r1 = contrastRatio(sgk.slots.ink, sgk.slots.canvas);
const r2 = contrastRatio(bp.slots.ink, bp.slots.canvas);
return {
  swatches: [sgk, bp],
  metrics: [
    { label: 'SGK Việt Nam', value: r1 + ':1' },
    { label: 'Blueprint CAD', value: r2 + ':1' },
  ],
  data: { sgkRatio: r1, blueprintRatio: r2 },
};`,
        },
        {
          id: 'relativeLuminance',
          groupId: 'themes-color-wcag',
          name: 'relativeLuminance',
          title: 'Độ sáng Tương đối (Relative Luminance)',
          kind: 'function',
          subpath: './themes',
          summary: 'Tính độ sáng tương đối L ∈ [0, 1] theo chuẩn sRGB của W3C.',
          definition: 'L = 0.2126·R + 0.7152·G + 0.0722·B sau khi hiệu chỉnh gamma.',
          modules: [{ name: 'fastmechanicdynamics/themes', purpose: 'Kiểm định WCAG' }],
          relatedApis: [{ name: 'contrastRatio', targetId: 'contrastRatio', note: 'Tính tỷ số tương phản' }],
          syntax: {
            signature: 'relativeLuminance(hex: string): number',
            parameters: [{ name: 'hex', type: 'string', required: true, description: 'Mã màu 6 chữ số hex #RRGGBB' }],
            returnType: 'number',
          },
          exampleCode: `import { relativeLuminance } from 'fastmechanicdynamics/themes';
const lumWhite = relativeLuminance('#FFFFFF');
const lumInk = relativeLuminance('#0F172A');
const lumPrimary = relativeLuminance('#1D4ED8');
return {
  metrics: [
    { label: 'L(#FFFFFF)', value: lumWhite.toFixed(4) },
    { label: 'L(#0F172A)', value: lumInk.toFixed(4) },
    { label: 'L(#1D4ED8)', value: lumPrimary.toFixed(4) },
  ],
  data: { lumWhite, lumInk, lumPrimary },
};`,
        },
        {
          id: 'isWcagAA',
          groupId: 'themes-color-wcag',
          name: 'isWcagAA',
          title: 'Kiểm định Đạt chuẩn WCAG AA',
          kind: 'function',
          subpath: './themes',
          summary: 'Kiểm tra cặp màu có đạt chuẩn tương phản WCAG AA (>= 4.5 cho chữ thường hoặc >= 3.0 cho chữ lớn).',
          definition: 'Dùng trong bộ test tự động xác nhận cả 12 theme chuẩn đều đạt AA.',
          modules: [{ name: 'fastmechanicdynamics/themes', purpose: 'Kiểm định WCAG' }],
          relatedApis: [{ name: 'contrastRatio', targetId: 'contrastRatio', note: 'Tính tỷ số tương phản cụ thể' }],
          syntax: {
            signature: 'isWcagAA(foregroundHex: string, backgroundHex: string, largeText?: boolean): boolean',
            parameters: [
              { name: 'foregroundHex', type: 'string', required: true, description: 'Màu tiền cảnh #RRGGBB' },
              { name: 'backgroundHex', type: 'string', required: true, description: 'Màu nền #RRGGBB' },
              { name: 'largeText', type: 'boolean', required: false, description: 'true nếu áp dụng ngưỡng 3.0 cho chữ lớn' },
            ],
            returnType: 'boolean',
          },
          exampleCode: `import { listThemes, isWcagAA } from 'fastmechanicdynamics/themes';
const themes = listThemes();
const allPass = themes.every((t) => isWcagAA(t.slots.ink, t.slots.canvas));
return {
  swatches: themes,
  metrics: [
    { label: 'Toàn bộ 12 Theme đạt WCAG AA', value: String(allPass) },
    { label: 'Ngưỡng tối thiểu', value: '4.5:1' },
  ],
  data: { allPass, checkedCount: themes.length },
};`,
        },
      ],
    },
  ],
};
