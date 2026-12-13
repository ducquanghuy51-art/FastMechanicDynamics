import type { JsMajorGroup } from '../../types/atlas';

export const PILLAR_5_GRAPHICS: JsMajorGroup = {
  id: 'pillar-5-graphics',
  scope: 'public',
  name: '5. Đồ họa, Bảng biểu & Tuần tự hóa',
  description: 'Xây dựng SceneIR đa lớp (FBD, mặt nghiêng, ròng rọc, quỹ đạo ném xiên, va chạm, đồ thị, đường tròn pha, sóng cơ), render SVG/Canvas và xuất bảng/CSV.',
  groups: [
    {
      id: 'graphics-scene',
      name: 'Dựng hình SceneIR & Tiện ích Hệ tọa độ (./ir)',
      description: 'Tạo đối tượng SceneIR bất biến có phân lớp layers và trích xuất nhãn KaTeX.',
      items: [
        {
          id: 'createSceneBuilder',
          groupId: 'graphics-scene',
          name: 'createSceneBuilder',
          title: 'Trình dựng SceneIR Chuỗi lệnh (Builder)',
          kind: 'function',
          subpath: './ir',
          summary: 'Khởi tạo builder dựng SceneIR tùy biến với viewport, lưới, hệ trục, các primitive và nhiều layer độc lập.',
          definition: 'Trả về SceneIR bất biến hoàn toàn không phụ thuộc DOM.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Trình dựng SceneIR' }],
          relatedApis: [
            { name: 'renderSvg', targetId: 'renderSvg', note: 'Xuất SceneIR sang SVG' },
            { name: 'renderCanvas', targetId: 'renderCanvas', note: 'Vẽ SceneIR lên Canvas' },
          ],
          syntax: {
            signature: 'createSceneBuilder(options?: SceneBuilderOptions): SceneBuilder',
            parameters: [{ name: 'options', type: 'SceneBuilderOptions', required: false, description: '{ width?, height?, theme?, grid?, showAxes?, xLabel?, yLabel?, title? }' }],
            returnType: 'SceneBuilder',
          },
          exampleCode: `import { createSceneBuilder } from 'fastmechanicdynamics/ir';
const scene = createSceneBuilder({ width: 560, height: 320, theme: 'blueprint-cad', grid: true, showAxes: true, xLabel: 'x (m)', yLabel: 'y (m)' })
  .setViewport({ x: [-1, 6], y: [-1, 4] })
  .addArrow({ id: 'v0', from: [0, 0], to: [4.2, 2.8], style: { stroke: '#38BDF8', strokeWidth: 2.5 } })
  .addText({ id: 'lbl', at: [4.2, 2.8], text: 'v₀ = 5.0 m/s', latex: '\\\\vec{v}_0', dx: 8, dy: -4, style: { fill: '#F0F9FF', fontSize: 12 } })
  .build();
return {
  scene,
  metrics: [
    { label: 'Số lớp layers', value: String(scene.layers.length) },
    { label: 'Nhãn KaTeX', value: String(scene.latexLabels.length) },
    { label: 'Theme', value: scene.theme },
  ],
  data: scene,
};`,
        },
        {
          id: 'buildScene',
          groupId: 'graphics-scene',
          name: 'buildScene',
          title: 'Ghép nhiều SceneLayer thành SceneIR',
          kind: 'function',
          subpath: './ir',
          summary: 'Lắp ráp trực tiếp mảng SceneLayer (ví dụ axesLayer + custom layer + legendLayer) thành SceneIR chuẩn.',
          definition: 'Tự động thu thập toàn bộ nhãn KaTeX và đóng băng bằng deepFreeze.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Lắp ráp SceneIR' }],
          relatedApis: [
            { name: 'axesLayer', targetId: 'axesLayer', note: 'Sinh lớp hệ trục' },
            { name: 'legendLayer', targetId: 'legendLayer', note: 'Sinh lớp chú giải' },
          ],
          syntax: {
            signature: 'buildScene(layers: readonly SceneLayer[], options?): SceneIR',
            parameters: [
              { name: 'layers', type: 'readonly SceneLayer[]', required: true, description: 'Danh sách các lớp đồ họa theo thứ tự vẽ' },
              { name: 'options', type: 'object', required: false, description: '{ width?, height?, theme?, bounds?, title? }' },
            ],
            returnType: 'SceneIR',
          },
          exampleCode: `import { axesLayer, buildScene, fitViewport, legendLayer } from 'fastmechanicdynamics/ir';
const bounds = { x: [0, 5], y: [0, 12] };
const vp = fitViewport(bounds, { width: 560, height: 320 });
const curveLayer = {
  id: 'speed_line',
  label: 'v(t) = 2t + 1',
  primitives: [{ kind: 'polyline', id: 'p1', points: [[0, 1], [1, 3], [2, 5], [3, 7], [4, 9], [5, 11]], style: { stroke: '#1D4ED8', strokeWidth: 2.5 } }],
};
const scene = buildScene([
  axesLayer(vp, 'sgk-vietnam', { xLabel: 't (s)', yLabel: 'v (m/s)' }),
  curveLayer,
  legendLayer([{ label: 'v(t) = 2t + 1', color: '#1D4ED8' }], vp, 'sgk-vietnam'),
], { width: 560, height: 320, theme: 'sgk-vietnam', bounds });
return { scene, data: { layerIds: scene.layers.map((l) => l.id) } };`,
        },
        {
          id: 'fitViewport',
          groupId: 'graphics-scene',
          name: 'fitViewport',
          title: 'Khớp Khung nhìn Viewport',
          kind: 'function',
          subpath: './ir',
          summary: 'Tính đối tượng Viewport chuẩn hóa từ miền tọa độ thế giới bounds và kích thước pixel width/height.',
          definition: 'Tự xử lý biên suy biến (min === max) để tránh chia cho 0.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Biến đổi tọa độ' }],
          relatedApis: [{ name: 'toViewportPoint', targetId: 'toViewportPoint', note: 'Ánh xạ tọa độ thế giới sang pixel' }],
          syntax: {
            signature: 'fitViewport(bounds: Bounds2D, options?): Viewport',
            parameters: [
              { name: 'bounds', type: 'Bounds2D', required: true, description: '{ x: [min, max], y: [min, max] }' },
              { name: 'options', type: 'object', required: false, description: '{ width?, height?, padding? }' },
            ],
            returnType: 'Viewport',
          },
          exampleCode: `import { fitViewport, toViewportPoint } from 'fastmechanicdynamics/ir';
const vp = fitViewport({ x: [-10, 10], y: [-5, 5] }, { width: 560, height: 320 });
const centerPx = toViewportPoint([0, 0], vp);
return {
  metrics: [
    { label: 'Viewport', value: vp.width + ' × ' + vp.height, unit: 'px' },
    { label: 'Gốc (0,0) -> pixel', value: '(' + centerPx[0].toFixed(1) + ', ' + centerPx[1].toFixed(1) + ')' },
  ],
  data: { vp, centerPx },
};`,
        },
        {
          id: 'toViewportPoint',
          groupId: 'graphics-scene',
          name: 'toViewportPoint',
          title: 'Ánh xạ Tọa độ Thế giới sang Pixel',
          kind: 'function',
          subpath: './ir',
          summary: 'Chuyển điểm (x, y) trong hệ tọa độ vật lý sang tọa độ màn hình [px, py] với trục Oy hướng lên.',
          definition: 'Dùng chung cho cả SvgDriver, CanvasDriver và hitTestScene.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Biến đổi tọa độ' }],
          relatedApis: [{ name: 'fitViewport', targetId: 'fitViewport', note: 'Khởi tạo Viewport' }],
          syntax: {
            signature: 'toViewportPoint(point: readonly [number, number], viewport: Viewport): readonly [number, number]',
            parameters: [
              { name: 'point', type: 'readonly [number, number]', required: true, description: 'Tọa độ vật lý [x, y]' },
              { name: 'viewport', type: 'Viewport', required: true, description: 'Khung nhìn đã khớp bằng fitViewport' },
            ],
            returnType: 'readonly [number, number]',
          },
          exampleCode: `import { fitViewport, toViewportPoint } from 'fastmechanicdynamics/ir';
const vp = fitViewport({ x: [0, 10], y: [0, 20] }, { width: 500, height: 300 });
const p0 = toViewportPoint([0, 0], vp);
const p1 = toViewportPoint([5, 10], vp);
const p2 = toViewportPoint([10, 20], vp);
return {
  metrics: [
    { label: '(0, 0)', value: p0.map((v) => v.toFixed(1)).join(', '), unit: 'px' },
    { label: '(5, 10)', value: p1.map((v) => v.toFixed(1)).join(', '), unit: 'px' },
    { label: '(10, 20)', value: p2.map((v) => v.toFixed(1)).join(', '), unit: 'px' },
  ],
  data: { p0, p1, p2 },
};`,
        },
        {
          id: 'niceTicks',
          groupId: 'graphics-scene',
          name: 'niceTicks',
          title: 'Sinh Mốc chia Trục Đẹp (1-2-5)',
          kind: 'function',
          subpath: './ir',
          summary: 'Tính mảng các mốc chia trục tọa độ chẵn đẹp theo bước 1, 2, 5 × 10^n trong khoảng [min, max].',
          definition: 'Thuật toán chuẩn hóa vạch chia không phụ thuộc thư viện biểu đồ ngoài.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Hệ trục tọa độ' }],
          relatedApis: [{ name: 'axesLayer', targetId: 'axesLayer', note: 'Vẽ lưới và vạch chia trục' }],
          syntax: {
            signature: 'niceTicks(min: number, max: number, targetCount?: number): readonly number[]',
            parameters: [
              { name: 'min', type: 'number', required: true, description: 'Giá trị biên dưới' },
              { name: 'max', type: 'number', required: true, description: 'Giá trị biên trên' },
              { name: 'targetCount', type: 'number', required: false, description: 'Số lượng mốc mong muốn (mặc định 6)' },
            ],
            returnType: 'readonly number[]',
          },
          exampleCode: `import { niceTicks } from 'fastmechanicdynamics/ir';
const ticks = niceTicks(-12, 37, 6);
return {
  metrics: [
    { label: 'Số mốc sinh ra', value: String(ticks.length) },
    { label: 'Danh sách mốc', value: ticks.join(', ') },
  ],
  data: { ticks },
};`,
        },
        {
          id: 'axesLayer',
          groupId: 'graphics-scene',
          name: 'axesLayer',
          title: 'Tạo Lớp Hệ trục & Lưới tọa độ',
          kind: 'function',
          subpath: './ir',
          summary: 'Sinh SceneLayer gồm đường lưới mờ, hai trục mũi tên Ox/Oy, số mốc chia và nhãn đơn vị trục.',
          definition: 'Tự lấy màu grid, axis, muted và ink từ ThemeId được chọn.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Lớp đồ họa chuẩn' }],
          relatedApis: [{ name: 'buildScene', targetId: 'buildScene', note: 'Ghép vào SceneIR' }],
          syntax: {
            signature: 'axesLayer(viewport: Viewport, themeId?: ThemeId, options?): SceneLayer',
            parameters: [
              { name: 'viewport', type: 'Viewport', required: true, description: 'Viewport hiện hành' },
              { name: 'themeId', type: 'ThemeId', required: false, description: 'ThemeId chuẩn (mặc định sgk-vietnam)' },
            ],
            returnType: 'SceneLayer',
          },
          exampleCode: `import { axesLayer, buildScene, fitViewport } from 'fastmechanicdynamics/ir';
const vp = fitViewport({ x: [-4, 4], y: [-3, 3] }, { width: 520, height: 300 });
const layer = axesLayer(vp, 'nordic-textbook', { grid: true, xLabel: 'x (m)', yLabel: 'y (m)' });
const scene = buildScene([layer], { width: 520, height: 300, theme: 'nordic-textbook', bounds: vp.bounds });
return { scene, metrics: [{ label: 'Số primitive trong lớp trục', value: String(layer.primitives.length) }], data: layer };`,
        },
        {
          id: 'legendLayer',
          groupId: 'graphics-scene',
          name: 'legendLayer',
          title: 'Tạo Lớp Chú giải Đồ thị',
          kind: 'function',
          subpath: './ir',
          summary: 'Sinh SceneLayer chú giải các đường cong theo màu sắc và nét liền/nét đứt ở góc trên bên phải khung nhìn.',
          definition: 'Đảm bảo nhãn chú giải không che khuất trục gốc và kế thừa màu ink của theme.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Lớp đồ họa chuẩn' }],
          relatedApis: [{ name: 'buildKinematicsGraphScene', targetId: 'buildKinematicsGraphScene', note: 'Tự động kèm chú giải đa đường' }],
          syntax: {
            signature: 'legendLayer(items: readonly LegendItem[], viewport: Viewport, themeId?: ThemeId): SceneLayer',
            parameters: [
              { name: 'items', type: 'readonly LegendItem[]', required: true, description: 'Mảng { label, color, dash? }' },
              { name: 'viewport', type: 'Viewport', required: true, description: 'Viewport hiện hành' },
            ],
            returnType: 'SceneLayer',
          },
          exampleCode: `import { axesLayer, buildScene, fitViewport, legendLayer } from 'fastmechanicdynamics/ir';
const vp = fitViewport({ x: [0, 10], y: [0, 10] }, { width: 520, height: 300 });
const leg = legendLayer([
  { label: 'Động năng W_đ', color: '#1D4ED8' },
  { label: 'Thế năng W_t', color: '#B91C1C', dash: [4, 3] },
], vp, 'sgk-vietnam');
const scene = buildScene([axesLayer(vp, 'sgk-vietnam'), leg], { width: 520, height: 300, theme: 'sgk-vietnam', bounds: vp.bounds });
return { scene, data: leg };`,
        },
        {
          id: 'hitTestScene',
          groupId: 'graphics-scene',
          name: 'hitTestScene',
          title: 'Kiểm tra Tương tác Chọn đối tượng (Hit-Test)',
          kind: 'function',
          subpath: './ir',
          summary: 'Tìm tất cả primitive gần tọa độ con trỏ pixel [px, py] trong bán kính radiusPx, sắp xếp theo khoảng cách tăng dần.',
          definition: 'Hỗ trợ tương tác tooltip, chọn vector lực và highlight lớp trên các Studio.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Tương tác SceneIR' }],
          relatedApis: [{ name: 'toViewportPoint', targetId: 'toViewportPoint', note: 'Đổi tọa độ thế giới sang pixel' }],
          syntax: {
            signature: 'hitTestScene(scene: SceneIR, pixelPoint: readonly [number, number], radiusPx?: number): readonly HitTestMatch[]',
            parameters: [
              { name: 'scene', type: 'SceneIR', required: true, description: 'SceneIR cần kiểm tra' },
              { name: 'pixelPoint', type: 'readonly [number, number]', required: true, description: 'Tọa độ click [px, py]' },
              { name: 'radiusPx', type: 'number', required: false, description: 'Bán kính tìm kiếm pixel (mặc định 10)' },
            ],
            returnType: 'readonly HitTestMatch[]',
          },
          exampleCode: `import { createForceVector } from 'fastmechanicdynamics';
import { buildFreeBodyScene, hitTestScene, toViewportPoint } from 'fastmechanicdynamics/ir';
const scene = buildFreeBodyScene([
  createForceVector('P', { fx: 0, fy: -50, forceType: 'gravity' }),
  createForceVector('N', { fx: 0, fy: 50, forceType: 'normal' }),
]);
const originPx = toViewportPoint([0, 0], scene.viewport);
const hits = hitTestScene(scene, originPx, 15);
return {
  scene,
  metrics: [
    { label: 'Số đối tượng trúng', value: String(hits.length) },
    { label: 'Gần nhất', value: hits[0]?.primitiveId ?? 'none' },
  ],
  data: { originPx, hits },
};`,
        },
        {
          id: 'getSceneLatexLabels',
          groupId: 'graphics-scene',
          name: 'getSceneLatexLabels',
          title: 'Trích xuất Danh sách Nhãn KaTeX từ SceneIR',
          kind: 'function',
          subpath: './ir',
          summary: 'Trả về toàn bộ các nhãn toán/vật lý có thuộc tính latex cùng tọa độ và layerId để tầng giao diện render KaTeX.',
          definition: 'Giữ gói lõi 100% không phụ thuộc thư viện KaTeX nhưng sẵn sàng tích hợp trực tiếp.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Nhãn KaTeX' }],
          relatedApis: [{ name: 'buildInclinedPlaneScene', targetId: 'buildInclinedPlaneScene', note: 'Sinh nhiều nhãn KaTeX lực và góc α' }],
          syntax: {
            signature: 'getSceneLatexLabels(scene: SceneIR): readonly LatexLabelEntry[]',
            parameters: [{ name: 'scene', type: 'SceneIR', required: true, description: 'SceneIR đầu vào' }],
            returnType: 'readonly LatexLabelEntry[]',
          },
          exampleCode: `import { solveInclinedPlane } from 'fastmechanicdynamics';
import { buildInclinedPlaneScene, getSceneLatexLabels } from 'fastmechanicdynamics/ir';
import { toTable } from 'fastmechanicdynamics/serialization';
const scene = buildInclinedPlaneScene(solveInclinedPlane({ mass: 3, angleDeg: 35, muKinetic: 0.2 }));
const labels = getSceneLatexLabels(scene);
const table = toTable('Danh sách Nhãn KaTeX trong SceneIR', ['ID', 'Layer', 'Hiển thị', 'KaTeX'], labels.map((l) => [l.id, l.layerId, l.text, l.latex]));
return { scene, table, data: labels };`,
        },
        {
          id: 'buildFreeBodyScene',
          groupId: 'graphics-scene',
          name: 'buildFreeBodyScene',
          title: 'Dựng Sơ đồ Phân tích Lực Đa lớp (FBD)',
          kind: 'function',
          subpath: './ir',
          summary: 'Tạo SceneIR gồm 4 lớp tách bước (surface, body, forces, annotations) cho sơ đồ lực P, N, F_ms, F, T, F_đh.',
          definition: 'Tự động chuẩn hóa tỷ lệ độ dài vector lực và gán màu ngữ nghĩa theo loại lực.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Sơ đồ lực FBD' }],
          relatedApis: [{ name: 'createForceVector', targetId: 'createForceVector', note: 'Khởi tạo các lực thành phần' }],
          syntax: {
            signature: 'buildFreeBodyScene(forces: readonly ForceVectorEntity[], options?): SceneIR',
            parameters: [
              { name: 'forces', type: 'readonly ForceVectorEntity[]', required: true, description: 'Mảng các vector lực' },
              { name: 'options', type: 'DiagramOptions', required: false, description: '{ width?, height?, theme?, showSurface?, bodyLabel? }' },
            ],
            returnType: 'SceneIR',
          },
          exampleCode: `import { createForceVector } from 'fastmechanicdynamics';
import { buildFreeBodyScene } from 'fastmechanicdynamics/ir';
const scene = buildFreeBodyScene([
  createForceVector('P', { fx: 0, fy: -60, forceType: 'gravity' }),
  createForceVector('N', { fx: 0, fy: 45, forceType: 'normal' }),
  createForceVector('F', { magnitude: 50, angleDeg: 18, forceType: 'applied' }),
  createForceVector('Fms', { fx: -18, fy: 0, forceType: 'friction' }),
], { theme: 'sgk-vietnam', bodyLabel: '6 kg' });
return { scene, data: { layers: scene.layers.map((l) => l.id), latexCount: scene.latexLabels.length } };`,
        },
        {
          id: 'buildInclinedPlaneScene',
          groupId: 'graphics-scene',
          name: 'buildInclinedPlaneScene',
          title: 'Dựng hình Mặt phẳng Nghiêng & Phân tích Lực',
          kind: 'function',
          subpath: './ir',
          summary: 'Vẽ mặt nghiêng góc α, khối hộp xoay đúng góc, các vector P, Px, Py, N, F_ms, F và kết quả gia tốc.',
          definition: 'Tách 4 lớp ramp, block, forces, summary hỗ trợ trình chiếu từng bước.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Hình học động lực học' }],
          relatedApis: [{ name: 'solveInclinedPlane', targetId: 'solveInclinedPlane', note: 'Tính toán thông số đầu vào' }],
          syntax: {
            signature: 'buildInclinedPlaneScene(result: InclinedPlaneResult, options?): SceneIR',
            parameters: [{ name: 'result', type: 'InclinedPlaneResult', required: true, description: 'Kết quả từ solveInclinedPlane()' }],
            returnType: 'SceneIR',
          },
          exampleCode: `import { solveInclinedPlane } from 'fastmechanicdynamics';
import { buildInclinedPlaneScene } from 'fastmechanicdynamics/ir';
const res = solveInclinedPlane({ mass: 5, angleDeg: 32, muKinetic: 0.2, appliedForce: 48 });
const scene = buildInclinedPlaneScene(res, { theme: 'architect-sketch' });
return { scene, data: res };`,
        },
        {
          id: 'buildPulleyScene',
          groupId: 'graphics-scene',
          name: 'buildPulleyScene',
          title: 'Dựng hình Hệ Ròng rọc / Máy Atwood',
          kind: 'function',
          subpath: './ir',
          summary: 'Trực quan hóa ròng rọc, dây nối, hai vật nặng m₁, m₂ cùng vector lực căng T và trọng lực P₁, P₂.',
          definition: 'Phân lớp support, masses và forces rõ ràng.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Hệ ròng rọc' }],
          relatedApis: [{ name: 'solvePulleySystem', targetId: 'solvePulleySystem', note: 'Giải gia tốc và lực căng T' }],
          syntax: {
            signature: 'buildPulleyScene(result: PulleySystemResult, options?): SceneIR',
            parameters: [{ name: 'result', type: 'PulleySystemResult', required: true, description: 'Kết quả từ solvePulleySystem()' }],
            returnType: 'SceneIR',
          },
          exampleCode: `import { solvePulleySystem } from 'fastmechanicdynamics';
import { buildPulleyScene } from 'fastmechanicdynamics/ir';
const res = solvePulleySystem({ mode: 'atwood', m1: 3, m2: 5 });
const scene = buildPulleyScene(res, { theme: 'nordic-textbook' });
return { scene, data: res };`,
        },
        {
          id: 'buildProjectileScene',
          groupId: 'graphics-scene',
          name: 'buildProjectileScene',
          title: 'Dựng Quỹ đạo Ném xiên kèm Vector v, g',
          kind: 'function',
          subpath: './ir',
          summary: 'Vẽ quỹ đạo parabol trên hệ trục Oxy, đánh dấu đỉnh H_max, tầm xa L và vector vận tốc tiếp tuyến tại thời điểm t.',
          definition: 'Hỗ trợ mọi theme sáng/tối và hiển thị đầy đủ nhãn KaTeX.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Động học 2D' }],
          relatedApis: [{ name: 'solveProjectileMotion', targetId: 'solveProjectileMotion', note: 'Giải bài toán ném xiên' }],
          syntax: {
            signature: 'buildProjectileScene(result: ProjectileMotionResult, options?): SceneIR',
            parameters: [{ name: 'result', type: 'ProjectileMotionResult', required: true, description: 'Kết quả từ solveProjectileMotion()' }],
            returnType: 'SceneIR',
          },
          exampleCode: `import { solveProjectileMotion } from 'fastmechanicdynamics';
import { buildProjectileScene } from 'fastmechanicdynamics/ir';
const res = solveProjectileMotion({ v0: 25, angleDeg: 50, queryTime: 1.4 });
const scene = buildProjectileScene(res, { theme: 'cinema-dark' });
return { scene, data: { range: res.range, maxHeight: res.maxHeight, flightTime: res.flightTime } };`,
        },
        {
          id: 'buildCollisionScene',
          groupId: 'graphics-scene',
          name: 'buildCollisionScene',
          title: 'Dựng Sơ đồ Va chạm Trước – Sau',
          kind: 'function',
          subpath: './ir',
          summary: 'Trình bày trực quan trạng thái trước và sau va chạm 1D kèm vector vận tốc tỷ lệ và thông số độ hụt cơ năng ΔW.',
          definition: 'Tách thành 2 layer before và after phục vụ diễn họa bước.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Va chạm cơ học' }],
          relatedApis: [{ name: 'solveCollision1D', targetId: 'solveCollision1D', note: 'Giải va chạm 1D' }],
          syntax: {
            signature: 'buildCollisionScene(result: Collision1DResult, options?): SceneIR',
            parameters: [{ name: 'result', type: 'Collision1DResult', required: true, description: 'Kết quả từ solveCollision1D()' }],
            returnType: 'SceneIR',
          },
          exampleCode: `import { solveCollision1D } from 'fastmechanicdynamics';
import { buildCollisionScene } from 'fastmechanicdynamics/ir';
const res = solveCollision1D({ m1: 3, m2: 2, v1: 5, v2: -3, mode: 'elastic' });
const scene = buildCollisionScene(res, { theme: 'swiss-editorial' });
return { scene, data: res };`,
        },
        {
          id: 'buildKinematicsGraphScene',
          groupId: 'graphics-scene',
          name: 'buildKinematicsGraphScene',
          title: 'Dựng Đồ thị Biến thiên Đa đường (x-t, v-t, a-t, F-x, W)',
          kind: 'function',
          subpath: './ir',
          summary: 'Vẽ nhiều đường cong vật lý trên cùng một hệ trục tọa độ tự động cân khung nhìn và gắn chú giải.',
          definition: 'Tự phân màu theo bảng màu theme.slots.series đảm bảo phân biệt tốt cho người mù màu.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Đồ thị vật lý' }],
          relatedApis: [{ name: 'solveLinearMotion', targetId: 'solveLinearMotion', note: 'Sinh mẫu x(t), v(t), a(t)' }],
          syntax: {
            signature: 'buildKinematicsGraphScene(series: readonly KinematicsSeries[], options?): SceneIR',
            parameters: [{ name: 'series', type: 'readonly KinematicsSeries[]', required: true, description: 'Danh sách chuỗi điểm { id, label, points, dash? }' }],
            returnType: 'SceneIR',
          },
          exampleCode: `import { createHarmonicOscillator, solveHarmonicMotion } from 'fastmechanicdynamics';
import { buildKinematicsGraphScene } from 'fastmechanicdynamics/ir';
const shm = solveHarmonicMotion(createHarmonicOscillator('o', { amplitude: 0.1, omega: 6, mass: 1 }), { cycles: 1.5 });
const scene = buildKinematicsGraphScene([
  { id: 'ke', label: 'Động năng W_đ (J)', points: shm.samples.map((s) => [s.t, s.kineticEnergy]) },
  { id: 'pe', label: 'Thế năng W_t (J)', points: shm.samples.map((s) => [s.t, s.potentialEnergy]), dash: [4, 3] },
], { xLabel: 't (s)', yLabel: 'W (J)', title: 'Chuyển hóa Động năng ↔ Thế năng trong Dao động điều hòa' });
return { scene, data: { totalEnergy: shm.totalEnergy } };`,
        },
        {
          id: 'buildPhaseCircleScene',
          groupId: 'graphics-scene',
          name: 'buildPhaseCircleScene',
          title: 'Dựng Đường tròn Pha Fresnel & Sóng x(t)',
          kind: 'function',
          subpath: './ir',
          summary: 'Đặt song song đường tròn pha (vector quay + hình chiếu lên Ox) và đồ thị li độ x(t) theo thời gian.',
          definition: 'Hỗ trợ giảng dạy phương pháp đường tròn lượng giác THPT.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Dao động điều hòa' }],
          relatedApis: [{ name: 'solveHarmonicMotion', targetId: 'solveHarmonicMotion', note: 'Tính pha và biên độ' }],
          syntax: {
            signature: 'buildPhaseCircleScene(result: HarmonicMotionResult, options?): SceneIR',
            parameters: [{ name: 'result', type: 'HarmonicMotionResult', required: true, description: 'Kết quả từ solveHarmonicMotion()' }],
            returnType: 'SceneIR',
          },
          exampleCode: `import { createHarmonicOscillator, solveHarmonicMotion } from 'fastmechanicdynamics';
import { buildPhaseCircleScene } from 'fastmechanicdynamics/ir';
const osc = createHarmonicOscillator('p1', { amplitude: 0.08, omega: 5, initialPhase: Math.PI / 4 });
const scene = buildPhaseCircleScene(solveHarmonicMotion(osc, { time: 0.2 }), { theme: 'chalkboard-atelier' });
return { scene, data: { layers: scene.layers.map((l) => l.id) } };`,
        },
        {
          id: 'buildWaveScene',
          groupId: 'graphics-scene',
          name: 'buildWaveScene',
          title: 'Dựng Đồ thị Sóng truyền u(x, t) & Sóng dừng',
          kind: 'function',
          subpath: './ir',
          summary: 'Tự nhận diện MechanicalWaveResult (vẽ sóng truyền kèm mũi tên bước sóng λ) hoặc StandingWaveResult (vẽ đường bao bụng/nút).',
          definition: 'Gắn đầy đủ điểm nút, điểm bụng và nhãn KaTeX.',
          modules: [{ name: 'fastmechanicdynamics/ir', purpose: 'Sóng cơ' }],
          relatedApis: [
            { name: 'solveMechanicalWave', targetId: 'solveMechanicalWave', note: 'Giải sóng truyền' },
            { name: 'solveStandingWave', targetId: 'solveStandingWave', note: 'Giải sóng dừng' },
          ],
          syntax: {
            signature: 'buildWaveScene(waveOrStanding: MechanicalWaveResult | StandingWaveResult, options?): SceneIR',
            parameters: [{ name: 'waveOrStanding', type: 'MechanicalWaveResult | StandingWaveResult', required: true, description: 'Kết quả sóng truyền hoặc sóng dừng' }],
            returnType: 'SceneIR',
          },
          exampleCode: `import { solveStandingWave } from 'fastmechanicdynamics';
import { buildWaveScene } from 'fastmechanicdynamics/ir';
const standing = solveStandingWave({ boundary: 'fixed-free', length: 1.4, waveSpeed: 28, harmonic: 3 });
const scene = buildWaveScene(standing, { theme: 'obsidian-glass' });
return { scene, data: standing };`,
        },
      ],
    },
    {
      id: 'graphics-render',
      name: 'Drivers Render SVG & Canvas (./svg, ./canvas)',
      description: 'Chuyển SceneIR sang chuỗi XML SVG an toàn (không chứa script) hoặc vẽ trực tiếp lên Canvas 2D.',
      items: [
        {
          id: 'SvgDriver',
          groupId: 'graphics-render',
          name: 'SvgDriver',
          title: 'Lớp Driver Xuất SVG Chuẩn (./svg)',
          kind: 'driver',
          subpath: './svg',
          summary: 'Lớp điều khiển chuyển đổi SceneIR thành chuỗi SVG sạch có thẻ <g data-layer="..."> và thoát ký tự XML đầy đủ.',
          definition: 'Chạy 100% không phụ thuộc DOM (an toàn trên Node.js, Web Worker và SSR).',
          modules: [{ name: 'fastmechanicdynamics/svg', purpose: 'SVG Driver' }],
          relatedApis: [{ name: 'renderSvg', targetId: 'renderSvg', note: 'Hàm gọi nhanh mặc định' }],
          syntax: { signature: 'class SvgDriver { render(scene: SceneIR, options?: RenderSvgOptions): string }', parameters: [] },
          exampleCode: `import { createForceVector } from 'fastmechanicdynamics';
import { buildFreeBodyScene } from 'fastmechanicdynamics/ir';
import { SvgDriver } from 'fastmechanicdynamics/svg';
const driver = new SvgDriver();
const scene = buildFreeBodyScene([
  createForceVector('P', { fx: 0, fy: -40, forceType: 'gravity' }),
  createForceVector('T', { fx: 0, fy: 40, forceType: 'tension' }),
], { showSurface: false, theme: 'ams-classic' });
const svg = driver.render(scene);
return {
  svg,
  scene,
  metrics: [
    { label: 'Driver', value: driver.name },
    { label: 'Độ dài SVG', value: String(svg.length), unit: 'ký tự' },
  ],
  data: { driver: driver.name, svgLength: svg.length },
};`,
        },
        {
          id: 'renderSvg',
          groupId: 'graphics-render',
          name: 'renderSvg',
          title: 'Hàm renderSvg(scene, options)',
          kind: 'function',
          subpath: './svg',
          summary: 'Biên dịch nhanh SceneIR thành chuỗi XML <svg> sẵn sàng nhúng vào tài liệu, slide hoặc tải về.',
          definition: 'Không chứa bất kỳ inline event hay thẻ <script> nào.',
          modules: [{ name: 'fastmechanicdynamics/svg', purpose: 'SVG Driver' }],
          relatedApis: [{ name: 'SvgDriver', targetId: 'SvgDriver', note: 'Lớp Driver gốc' }],
          syntax: {
            signature: 'renderSvg(scene: SceneIR, options?: RenderSvgOptions): string',
            parameters: [
              { name: 'scene', type: 'SceneIR', required: true, description: 'Đối tượng SceneIR bất biến' },
              { name: 'options', type: 'RenderSvgOptions', required: false, description: '{ includeBackground?, className?, title? }' },
            ],
            returnType: 'string',
          },
          exampleCode: `import { solveProjectileMotion } from 'fastmechanicdynamics';
import { buildProjectileScene } from 'fastmechanicdynamics/ir';
import { renderSvg } from 'fastmechanicdynamics/svg';
const scene = buildProjectileScene(solveProjectileMotion({ v0: 22, angleDeg: 38 }));
const svg = renderSvg(scene, { includeBackground: true });
return { svg, scene, metrics: [{ label: 'Có thẻ <g data-layer>', value: String(svg.includes('data-layer=')) }], data: { length: svg.length } };`,
        },
        {
          id: 'CanvasDriver',
          groupId: 'graphics-render',
          name: 'CanvasDriver',
          title: 'Lớp Driver Vẽ Canvas 2D (./canvas)',
          kind: 'driver',
          subpath: './canvas',
          summary: 'Vẽ toàn bộ primitive của SceneIR lên mọi context tương thích CanvasLikeContext2D (hỗ trợ DPR sắc nét).',
          definition: 'Dùng interface cấu trúc nên gói không phụ thuộc DOM lib.',
          modules: [{ name: 'fastmechanicdynamics/canvas', purpose: 'Canvas Driver' }],
          relatedApis: [{ name: 'renderCanvas', targetId: 'renderCanvas', note: 'Hàm vẽ nhanh trên Canvas' }],
          syntax: { signature: 'class CanvasDriver { render(scene: SceneIR, ctx: CanvasLikeContext2D, options?: RenderCanvasOptions): void }', parameters: [] },
          exampleCode: `import { solvePulleySystem } from 'fastmechanicdynamics';
import { buildPulleyScene } from 'fastmechanicdynamics/ir';
import { CanvasDriver } from 'fastmechanicdynamics/canvas';
const driver = new CanvasDriver();
const scene = buildPulleyScene(solvePulleySystem({ mode: 'atwood', m1: 2, m2: 4 }), { theme: 'blueprint-cad' });
let ops = 0;
const noop = () => { ops += 1; };
const mockCtx = { fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1, font: '', textAlign: 'left', textBaseline: 'alphabetic', save: noop, restore: noop, scale: noop, translate: noop, rotate: noop, clearRect: noop, fillRect: noop, strokeRect: noop, beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, arc: noop, fill: noop, stroke: noop, setLineDash: noop, fillText: noop };
driver.render(scene, mockCtx);
return {
  scene,
  metrics: [
    { label: 'Driver', value: driver.name },
    { label: 'Số lệnh vẽ Canvas', value: String(ops) },
  ],
  data: { driver: driver.name, drawCommands: ops },
};`,
        },
        {
          id: 'renderCanvas',
          groupId: 'graphics-render',
          name: 'renderCanvas',
          title: 'Hàm renderCanvas(scene, ctx, options)',
          kind: 'function',
          subpath: './canvas',
          summary: 'Gọi CanvasDriver mặc định để vẽ SceneIR trực tiếp lên phần tử <canvas> (chuyển sang tab Canvas bên dưới để xem).',
          definition: 'Tự đồng bộ độ phân giải pixel theo dpr và màu nền từ theme.',
          modules: [{ name: 'fastmechanicdynamics/canvas', purpose: 'Canvas Driver' }],
          relatedApis: [{ name: 'CanvasDriver', targetId: 'CanvasDriver', note: 'Lớp Driver Canvas' }],
          syntax: {
            signature: 'renderCanvas(scene: SceneIR, ctx: CanvasLikeContext2D, options?: RenderCanvasOptions): void',
            parameters: [
              { name: 'scene', type: 'SceneIR', required: true, description: 'SceneIR cần vẽ' },
              { name: 'ctx', type: 'CanvasLikeContext2D', required: true, description: 'Context 2D của canvas' },
            ],
            returnType: 'void',
          },
          exampleCode: `import { solveInclinedPlane } from 'fastmechanicdynamics';
import { buildInclinedPlaneScene } from 'fastmechanicdynamics/ir';
import { renderCanvas } from 'fastmechanicdynamics/canvas';
const scene = buildInclinedPlaneScene(solveInclinedPlane({ mass: 4, angleDeg: 28, muKinetic: 0.15 }), { theme: 'risograph-studio' });
let drawCalls = 0;
const count = () => { drawCalls += 1; };
const mockCtx = { fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1, font: '', textAlign: 'left', textBaseline: 'alphabetic', save: count, restore: count, scale: count, translate: count, rotate: count, clearRect: count, fillRect: count, strokeRect: count, beginPath: count, closePath: count, moveTo: count, lineTo: count, arc: count, fill: count, stroke: count, setLineDash: count, fillText: count };
renderCanvas(scene, mockCtx);
return { scene, metrics: [{ label: 'Canvas draw calls', value: String(drawCalls) }], data: { rendered: true, drawCalls } };`,
        },
      ],
    },
    {
      id: 'graphics-tables-exports',
      name: 'Bảng Dữ liệu & Xuất CSV (./serialization)',
      description: 'Tạo đối tượng DataTable chuẩn bất biến và xuất CSV chuẩn RFC 4180.',
      items: [
        {
          id: 'toTable',
          groupId: 'graphics-tables-exports',
          name: 'toTable',
          title: 'Khởi tạo Bảng Dữ liệu (DataTable)',
          kind: 'function',
          subpath: './serialization',
          summary: 'Đóng gói tiêu đề, cột và các dòng dữ liệu đo/tính toán cơ học thành bảng DataTable bất biến.',
          definition: 'Hiển thị trực tiếp trên tab Table của JsLiveRunner.',
          modules: [{ name: 'fastmechanicdynamics/serialization', purpose: 'Bảng biểu dữ liệu' }],
          relatedApis: [{ name: 'toCsv', targetId: 'toCsv', note: 'Xuất bảng sang chuỗi CSV' }],
          syntax: {
            signature: 'toTable(title: string, columns: readonly string[], rows: readonly (readonly Cell[])[]): DataTable',
            parameters: [
              { name: 'title', type: 'string', required: true, description: 'Tiêu đề bảng' },
              { name: 'columns', type: 'readonly string[]', required: true, description: 'Danh sách tên cột' },
              { name: 'rows', type: 'readonly (readonly Cell[])[]', required: true, description: 'Dữ liệu từng hàng' },
            ],
            returnType: 'DataTable',
          },
          exampleCode: `import { solveFreeFall } from 'fastmechanicdynamics';
import { toTable } from 'fastmechanicdynamics/serialization';
const fall = solveFreeFall({ height: 45, gravity: 10, steps: 6 });
const table = toTable('Bảng tọa độ & vận tốc rơi tự do (h = 45 m)', ['t (s)', 'h(t) (m)', 'v(t) (m/s)', 'a (m/s²)'], fall.samples.map((s) => [
  Number(s.t.toFixed(2)), Number(s.x.toFixed(2)), Number(s.v.toFixed(2)), s.a
]));
return { table, data: table };`,
        },
        {
          id: 'toCsv',
          groupId: 'graphics-tables-exports',
          name: 'toCsv',
          title: 'Xuất Bảng DataTable sang CSV',
          kind: 'function',
          subpath: './serialization',
          summary: 'Chuyển đổi DataTable sang chuỗi CSV có tự động thoát dấu phẩy, ngoặc kép và xuống dòng.',
          definition: 'Đảm bảo xuất dữ liệu sạch vào Excel hoặc các công cụ phân tích.',
          modules: [{ name: 'fastmechanicdynamics/serialization', purpose: 'Xuất dữ liệu CSV' }],
          relatedApis: [{ name: 'toTable', targetId: 'toTable', note: 'Tạo đối tượng bảng nguồn' }],
          syntax: {
            signature: 'toCsv(table: DataTable): string',
            parameters: [{ name: 'table', type: 'DataTable', required: true, description: 'Bảng dữ liệu nguồn tạo từ toTable' }],
            returnType: 'string',
          },
          exampleCode: `import { toTable, toCsv } from 'fastmechanicdynamics/serialization';
const table = toTable('So sánh Va chạm 1D', ['Chế độ', 'e', 'ΔW (J)'], [
  ['Đàn hồi', 1, 0],
  ['Không hoàn toàn', 0.5, 13.5],
  ['Va chạm mềm', 0, 18],
]);
const csv = toCsv(table);
return { table, metrics: [{ label: 'Số dòng CSV', value: String(csv.split('\\n').length) }], data: { csv } };`,
        },
      ],
    },
  ],
};

export const PILLAR_6_ERRORS: JsMajorGroup = {
  id: 'pillar-6-errors',
  scope: 'public',
  name: '6. Lỗi, Kiểm định & Chẩn đoán',
  description: 'Hệ thống 12 mã ErrorCode chuẩn hóa, lớp FastMechanicDynamicsError và tuần tự hóa bảo toàn BigInt / số đặc biệt.',
  groups: [
    {
      id: 'errors-serialization',
      name: 'Hệ thống Lỗi 12 Mã & Tuần tự hóa JSON',
      description: 'Fail-fast với ngữ cảnh chi tiết và mã hóa/giải mã không mất kiểu dữ liệu.',
      items: [
        {
          id: 'FASTMECHANICDYNAMICS_ERROR_CODES',
          groupId: 'errors-serialization',
          name: 'FASTMECHANICDYNAMICS_ERROR_CODES',
          title: 'Danh sách 12 Mã Lỗi Chuẩn',
          kind: 'const',
          subpath: './errors',
          summary: 'Tập 12 mã lỗi bất biến chuẩn chung hệ sinh thái js-compute-packages.',
          definition: 'INVALID_OPTION, INVALID_ID, MISSING_FIELD, NOT_FOUND, DUPLICATE_ID, WRONG_KIND, INVALID_INPUT, PARSE_ERROR, COMPUTATION_FAILED, LIMIT_EXCEEDED, ABORTED, IO_ERROR.',
          modules: [{ name: 'fastmechanicdynamics/errors', purpose: 'Mã lỗi chuẩn' }],
          relatedApis: [{ name: 'isFastMechanicDynamicsErrorCode', targetId: 'isFastMechanicDynamicsErrorCode', note: 'Type guard kiểm tra mã lỗi' }],
          syntax: { signature: 'const FASTMECHANICDYNAMICS_ERROR_CODES: readonly ErrorCode[]', parameters: [] },
          exampleCode: `import { FASTMECHANICDYNAMICS_ERROR_CODES } from 'fastmechanicdynamics/errors';
import { toTable } from 'fastmechanicdynamics/serialization';
const table = toTable('12 Mã lỗi chuẩn của fastmechanicdynamics', ['#', 'ErrorCode'], FASTMECHANICDYNAMICS_ERROR_CODES.map((c, i) => [i + 1, c]));
return { table, metrics: [{ label: 'Số mã lỗi chuẩn', value: String(FASTMECHANICDYNAMICS_ERROR_CODES.length) }], data: FASTMECHANICDYNAMICS_ERROR_CODES };`,
        },
        {
          id: 'FastMechanicDynamicsError',
          groupId: 'errors-serialization',
          name: 'FastMechanicDynamicsError',
          title: 'Lớp Lỗi Chuẩn hóa FastMechanicDynamicsError',
          kind: 'class',
          subpath: './errors',
          summary: 'Lớp Error mang code, operation và details đã đóng băng với thông báo dạng [CODE] operation: message.',
          definition: 'Giúp các ứng dụng và test phân nhánh xử lý lỗi chính xác theo mã.',
          modules: [{ name: 'fastmechanicdynamics/errors', purpose: 'Xử lý lỗi' }],
          relatedApis: [{ name: 'isFastMechanicDynamicsError', targetId: 'isFastMechanicDynamicsError', note: 'Type guard kiểm tra instance' }],
          syntax: {
            signature: 'new FastMechanicDynamicsError(code: ErrorCode, operation: string, message: string, details?: ErrorDetails)',
            parameters: [
              { name: 'code', type: 'ErrorCode', required: true, description: 'Một trong 12 mã ErrorCode chuẩn' },
              { name: 'operation', type: 'string', required: true, description: 'Tên hàm phát sinh lỗi' },
              { name: 'message', type: 'string', required: true, description: 'Mô tả lỗi rõ ràng' },
            ],
          },
          exampleCode: `import { FastMechanicDynamicsError, isFastMechanicDynamicsError } from 'fastmechanicdynamics/errors';
const err = new FastMechanicDynamicsError('INVALID_INPUT', 'createBody', 'Khối lượng phải lớn hơn 0.', { field: 'mass', actual: -2 });
return {
  metrics: [
    { label: 'Code', value: err.code },
    { label: 'Operation', value: err.operation },
    { label: 'Type Guard', value: String(isFastMechanicDynamicsError(err)) },
  ],
  data: { name: err.name, code: err.code, message: err.message, details: err.details },
};`,
        },
        {
          id: 'isFastMechanicDynamicsError',
          groupId: 'errors-serialization',
          name: 'isFastMechanicDynamicsError',
          title: 'Type Guard Kiểm tra FastMechanicDynamicsError',
          kind: 'function',
          subpath: './errors',
          summary: 'Xác định một đối tượng ngoại lệ bắt được trong try/catch có thuộc FastMechanicDynamicsError hay không.',
          definition: 'Giúp thu hẹp kiểu TypeScript an toàn khi bắt lỗi từ lõi tính toán.',
          modules: [{ name: 'fastmechanicdynamics/errors', purpose: 'Chẩn đoán lỗi' }],
          relatedApis: [{ name: 'FastMechanicDynamicsError', targetId: 'FastMechanicDynamicsError', note: 'Lớp lỗi chuẩn' }],
          syntax: {
            signature: 'isFastMechanicDynamicsError(value: unknown): value is FastMechanicDynamicsError',
            parameters: [{ name: 'value', type: 'unknown', required: true, description: 'Giá trị cần kiểm tra' }],
            returnType: 'boolean',
          },
          exampleCode: `import { createBody } from 'fastmechanicdynamics';
import { isFastMechanicDynamicsError } from 'fastmechanicdynamics/errors';
let caught = null;
try {
  createBody('bad-id-123!', { mass: 2 });
} catch (err) {
  if (isFastMechanicDynamicsError(err)) {
    caught = { code: err.code, operation: err.operation, message: err.message };
  }
}
return {
  metrics: [
    { label: 'Bắt đúng lỗi gói', value: String(caught !== null) },
    { label: 'ErrorCode', value: caught?.code ?? 'none' },
  ],
  data: caught,
};`,
        },
        {
          id: 'isFastMechanicDynamicsErrorCode',
          groupId: 'errors-serialization',
          name: 'isFastMechanicDynamicsErrorCode',
          title: 'Type Guard Kiểm tra Mã ErrorCode',
          kind: 'function',
          subpath: './errors',
          summary: 'Kiểm tra một chuỗi có nằm trong 12 mã ErrorCode chuẩn hay không.',
          definition: 'Dùng để xác thực mã lỗi nhận từ JSON hoặc Worker.',
          modules: [{ name: 'fastmechanicdynamics/errors', purpose: 'Chẩn đoán lỗi' }],
          relatedApis: [{ name: 'FASTMECHANICDYNAMICS_ERROR_CODES', targetId: 'FASTMECHANICDYNAMICS_ERROR_CODES', note: 'Danh sách 12 mã chuẩn' }],
          syntax: {
            signature: 'isFastMechanicDynamicsErrorCode(value: unknown): value is ErrorCode',
            parameters: [{ name: 'value', type: 'unknown', required: true, description: 'Chuỗi cần kiểm tra' }],
            returnType: 'boolean',
          },
          exampleCode: `import { isFastMechanicDynamicsErrorCode } from 'fastmechanicdynamics/errors';
const valid = isFastMechanicDynamicsErrorCode('COMPUTATION_FAILED');
const invalid = isFastMechanicDynamicsErrorCode('SOME_RANDOM_CODE');
return {
  metrics: [
    { label: 'COMPUTATION_FAILED', value: String(valid) },
    { label: 'SOME_RANDOM_CODE', value: String(invalid) },
  ],
  data: { valid, invalid },
};`,
        },
        {
          id: 'encodeJson',
          groupId: 'errors-serialization',
          name: 'encodeJson',
          title: 'Tuần tự hóa JSON Bảo toàn BigInt & Số đặc biệt',
          kind: 'function',
          subpath: './serialization',
          summary: 'Đóng gói dữ liệu vào envelope { schemaVersion: "2.0", package: "fastmechanicdynamics", data } và mã hóa an toàn BigInt, NaN, Infinity.',
          definition: 'Không bị văng TypeError khi đối tượng chứa BigRat (bigint).',
          modules: [{ name: 'fastmechanicdynamics/serialization', purpose: 'Tuần tự hóa' }],
          relatedApis: [{ name: 'decodeJson', targetId: 'decodeJson', note: 'Giải mã khôi phục nguyên vẹn kiểu' }],
          syntax: {
            signature: 'encodeJson<T>(target: T): string',
            parameters: [{ name: 'target', type: 'T', required: true, description: 'Thực thể hoặc kết quả tính toán cần mã hóa' }],
            returnType: 'string',
          },
          exampleCode: `import { encodeJson } from 'fastmechanicdynamics/serialization';
const json = encodeJson({ ratio: { num: 3n, den: 4n }, limit: Number.POSITIVE_INFINITY, mass: 5.5 });
return {
  metrics: [{ label: 'Độ dài JSON', value: String(json.length), unit: 'ký tự' }],
  data: { jsonPreview: json },
};`,
        },
        {
          id: 'decodeJson',
          groupId: 'errors-serialization',
          name: 'decodeJson',
          title: 'Giải mã JSON & Khôi phục Kiểu Bất biến',
          kind: 'function',
          subpath: './serialization',
          summary: 'Kiểm định header schemaVersion/package, khôi phục nguyên vẹn BigInt và NaN/Infinity rồi đóng băng kết quả.',
          definition: 'Ném PARSE_ERROR nếu chuỗi JSON sai cú pháp hoặc không đúng gói fastmechanicdynamics.',
          modules: [{ name: 'fastmechanicdynamics/serialization', purpose: 'Tuần tự hóa' }],
          relatedApis: [{ name: 'encodeJson', targetId: 'encodeJson', note: 'Mã hóa đối ứng' }],
          syntax: {
            signature: 'decodeJson<T = unknown>(json: string): Readonly<T>',
            parameters: [{ name: 'json', type: 'string', required: true, description: 'Chuỗi JSON sinh bởi encodeJson' }],
            returnType: 'Readonly<T>',
          },
          exampleCode: `import { encodeJson, decodeJson } from 'fastmechanicdynamics/serialization';
const encoded = encodeJson({ exactRatio: { num: 7n, den: 12n }, inf: Number.POSITIVE_INFINITY });
const restored = decodeJson(encoded);
return {
  metrics: [
    { label: 'num kiểu bigint', value: typeof restored.exactRatio.num },
    { label: 'inf === Infinity', value: String(restored.inf === Infinity) },
    { label: 'Object.isFrozen', value: String(Object.isFrozen(restored)) },
  ],
  data: restored,
};`,
        },
      ],
    },
  ],
};

export const PILLAR_7_TYPES: JsMajorGroup = {
  id: 'pillar-7-types',
  scope: 'public',
  name: '7. Hợp đồng TypeScript',
  description: 'Các interface và type chuẩn xuất từ subpath fastmechanicdynamics/types phục vụ kiểm tra kiểu nghiêm ngặt (strict + exactOptionalPropertyTypes).',
  groups: [
    {
      id: 'types-options',
      name: 'Kiểu Cấu hình & Dữ liệu Lõi',
      description: 'GlobalSetupOptions, Identifier, BaseEntity, Payload, MathValue và BigRat.',
      items: [
        {
          id: 'type-GlobalSetupOptions',
          groupId: 'types-options',
          name: 'GlobalSetupOptions',
          title: 'Hợp đồng Tùy chọn Cấu hình & BigRat / MathValue',
          kind: 'type',
          subpath: './types',
          summary: 'Định nghĩa chặt chẽ các tùy chọn toàn cục và kiểu giá trị toán học chính xác (MathValue, BigRat).',
          definition: 'Tương thích hoàn toàn với strict, noUncheckedIndexedAccess và exactOptionalPropertyTypes.',
          modules: [{ name: 'fastmechanicdynamics/types', purpose: 'Hợp đồng kiểu lõi' }],
          relatedApis: [{ name: 'configureGlobal', targetId: 'configureGlobal', note: 'Sử dụng GlobalSetupOptions' }],
          syntax: {
            signature: 'interface GlobalSetupOptions { locale?: "vi" | "en"; theme?: ThemeId; tolerance?: number; seed?: number | null; angleUnit?: AngleUnit; precision?: number; gravity?: number }',
            parameters: [],
          },
          exampleCode: `import { createContext } from 'fastmechanicdynamics';
import { encodeJson, decodeJson } from 'fastmechanicdynamics/serialization';
const ctx = createContext({ locale: 'vi', theme: 'sgk-vietnam', precision: 4, gravity: 9.81 });
const sampleRat = { num: 1n, den: 2n };
const roundTrip = decodeJson(encodeJson({ ctx, sampleRat }));
return {
  metrics: [
    { label: 'Kiểu ngữ cảnh', value: roundTrip.ctx.kind },
    { label: 'BigRat', value: roundTrip.sampleRat.num + '/' + roundTrip.sampleRat.den },
  ],
  data: roundTrip,
};`,
        },
      ],
    },
    {
      id: 'types-models-results',
      name: 'Kiểu Thực thể Cơ học & Kết quả Tính toán',
      description: 'ForceVectorEntity, BodyEntity, RigidBodyEntity, MechanicalSystemEntity và toàn bộ *Result.',
      items: [
        {
          id: 'type-ForceVectorEntity',
          groupId: 'types-models-results',
          name: 'ForceVectorEntity',
          title: 'Hợp đồng Thực thể Vector Lực',
          kind: 'type',
          subpath: './types',
          summary: 'Kế thừa BaseEntity<"force-vector">, chứa forceType, components (Vec3), magnitude, angleRad, label và latex.',
          definition: 'Mọi thuộc tính đều readonly tuyệt đối.',
          modules: [{ name: 'fastmechanicdynamics/types', purpose: 'Kiểu thực thể' }],
          relatedApis: [{ name: 'createForceVector', targetId: 'createForceVector', note: 'Factory khởi tạo' }],
          syntax: {
            signature: 'interface ForceVectorEntity extends BaseEntity<"force-vector"> { forceType: ForceCategory; components: Vec3; magnitude: number; angleRad: number; label: string; latex: string }',
            parameters: [],
          },
          exampleCode: `import { createForceVector } from 'fastmechanicdynamics';
const entity = createForceVector('T_rope', { magnitude: 35, angleDeg: 53, forceType: 'tension' });
return {
  metrics: [
    { label: 'kind', value: entity.kind },
    { label: 'forceType', value: entity.forceType },
    { label: 'latex', value: entity.latex },
  ],
  data: entity,
};`,
        },
        {
          id: 'type-MechanicalSystemEntity',
          groupId: 'types-models-results',
          name: 'MechanicalSystemEntity',
          title: 'Hợp đồng Hệ Cơ học (MechanicalSystemEntity)',
          kind: 'type',
          subpath: './types',
          summary: 'Mô tả cấu trúc bất biến của hệ gồm topology, bodies, forces, springs, inclinedPlane và gravity.',
          definition: 'Dùng để truyền mô hình hệ vật xuyên suốt giữa Compute, IR và Serialization.',
          modules: [{ name: 'fastmechanicdynamics/types', purpose: 'Kiểu mô hình hệ' }],
          relatedApis: [{ name: 'createMechanicalSystem', targetId: 'createMechanicalSystem', note: 'Factory khởi tạo' }],
          syntax: {
            signature: 'interface MechanicalSystemEntity extends BaseEntity<"mechanical-system"> { topology: MechanicalSystemTopology; bodies: readonly BodyEntity[]; forces: readonly ForceVectorEntity[]; springs: readonly SpringEntity[]; gravity: number }',
            parameters: [],
          },
          exampleCode: `import { createBody, createSpring, createMechanicalSystem } from 'fastmechanicdynamics';
const sys = createMechanicalSystem('spring_sys', {
  topology: 'spring-mass',
  bodies: [createBody('m1', { mass: 0.5 })],
  springs: [createSpring('k1', { stiffness: 80, extension: 0.04 })],
});
return {
  metrics: [
    { label: 'kind', value: sys.kind },
    { label: 'topology', value: sys.topology },
    { label: 'frozen', value: String(Object.isFrozen(sys)) },
  ],
  data: sys,
};`,
        },
      ],
    },
    {
      id: 'types-graphics-theme',
      name: 'Kiểu Đồ họa SceneIR, Theme & Bảng',
      description: 'SceneIR, SceneLayer, ScenePrimitive, ThemeSpec, CanvasLikeContext2D và DataTable.',
      items: [
        {
          id: 'type-SceneIR',
          groupId: 'types-graphics-theme',
          name: 'SceneIR',
          title: 'Hợp đồng Đồ họa Trung gian SceneIR',
          kind: 'type',
          subpath: './types',
          summary: 'Cấu trúc trung gian thống nhất giữa lõi tính toán và mọi driver hiển thị SVG, Canvas, Slidekit, Remotion.',
          definition: 'Chứa version "2.0", package, width, height, theme, viewport, layers và latexLabels.',
          modules: [{ name: 'fastmechanicdynamics/types', purpose: 'Kiểu đồ họa trung gian' }],
          relatedApis: [{ name: 'createSceneBuilder', targetId: 'createSceneBuilder', note: 'Dựng SceneIR' }],
          syntax: {
            signature: 'interface SceneIR { version: "2.0"; package: "fastmechanicdynamics"; width: number; height: number; theme: ThemeId; viewport: Viewport; layers: readonly SceneLayer[]; latexLabels: readonly LatexLabelEntry[] }',
            parameters: [],
          },
          exampleCode: `import { solveHarmonicMotion, createHarmonicOscillator } from 'fastmechanicdynamics';
import { buildPhaseCircleScene } from 'fastmechanicdynamics/ir';
const scene = buildPhaseCircleScene(solveHarmonicMotion(createHarmonicOscillator('o1', { amplitude: 0.1, omega: 4 })));
return {
  scene,
  metrics: [
    { label: 'version', value: scene.version },
    { label: 'package', value: scene.package },
    { label: 'layers', value: String(scene.layers.length) },
  ],
  data: { version: scene.version, package: scene.package, width: scene.width, height: scene.height, layers: scene.layers.map((l) => l.id) },
};`,
        },
        {
          id: 'type-ThemeSpec',
          groupId: 'types-graphics-theme',
          name: 'ThemeSpec',
          title: 'Hợp đồng ThemeSpec & ThemeSlots',
          kind: 'type',
          subpath: './types',
          summary: 'Định nghĩa đầy đủ metadata (mode, printSafe, colorblindSafe) và 10 slot màu chuẩn của một theme.',
          definition: 'Đảm bảo ánh xạ 1-1 trên toàn hệ sinh thái webdocs.',
          modules: [{ name: 'fastmechanicdynamics/types', purpose: 'Kiểu Theme' }],
          relatedApis: [{ name: 'getTheme', targetId: 'getTheme', note: 'Lấy ThemeSpec theo ID' }],
          syntax: {
            signature: 'interface ThemeSpec { id: ThemeId; meta: ThemeMeta; showBackground: boolean; slots: ThemeSlots }',
            parameters: [],
          },
          exampleCode: `import { getTheme } from 'fastmechanicdynamics/themes';
const spec = getTheme('manuscript-parchment');
return {
  swatches: [spec],
  metrics: [
    { label: 'ThemeId', value: spec.id },
    { label: 'Print Safe', value: String(spec.meta.printSafe) },
    { label: 'Colorblind Safe', value: String(spec.meta.colorblindSafe) },
  ],
  data: spec,
};`,
        },
      ],
    },
  ],
};
