import type { JsMajorGroup } from '../../types/atlas';

export const PILLAR_1_CONFIG: JsMajorGroup = {
  id: 'pillar-1-config',
  scope: 'public',
  name: '1. Cấu hình, Phiên bản & Ngữ cảnh',
  description: 'Quản lý phiên bản gói, hằng số vật lý SI chuẩn, cấu hình toàn cục và ngữ cảnh tính toán bất biến.',
  groups: [
    {
      id: 'config-context',
      name: 'Phiên bản, Hằng số & Ngữ cảnh',
      description: 'Các hằng số và hàm khởi tạo ngữ cảnh thuần không trạng thái ẩn.',
      items: [
        {
          id: 'VERSION',
          groupId: 'config-context',
          name: 'VERSION',
          title: 'Phiên bản gói fastmechanicdynamics',
          kind: 'const',
          subpath: '.',
          summary: 'Chuỗi phiên bản SemVer hiện hành của gói tính toán cơ học.',
          definition: 'Hằng số bất biến dùng để kiểm tra tương thích với các studio webdocs.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Cấu hình lõi' }],
          relatedApis: [
            { name: 'VERSION_DATE', targetId: 'VERSION_DATE', note: 'Ngày phát hành phiên bản' },
            { name: 'requireVersion', targetId: 'requireVersion', note: 'Kiểm định ngưỡng phiên bản tối thiểu' },
          ],
          syntax: { signature: 'const VERSION: "2.0.0"', parameters: [], returnType: 'string' },
          exampleCode: `import { VERSION, VERSION_DATE } from 'fastmechanicdynamics';
return {
  metrics: [
    { label: 'VERSION', value: VERSION },
    { label: 'VERSION_DATE', value: VERSION_DATE },
  ],
  data: { VERSION, VERSION_DATE },
};`,
        },
        {
          id: 'VERSION_DATE',
          groupId: 'config-context',
          name: 'VERSION_DATE',
          title: 'Ngày phát hành chuẩn hóa',
          kind: 'const',
          subpath: '.',
          summary: 'Mốc thời gian phát hành (YYYY-MM-DD) đi kèm với VERSION.',
          definition: 'Dùng trong kiểm soát phiên bản tài liệu và nhật ký xuất SceneIR.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Cấu hình lõi' }],
          relatedApis: [{ name: 'VERSION', targetId: 'VERSION', note: 'Số phiên bản SemVer' }],
          syntax: { signature: 'const VERSION_DATE: string', parameters: [], returnType: 'string' },
          exampleCode: `import { VERSION, VERSION_DATE } from 'fastmechanicdynamics';
return {
  metrics: [{ label: 'Ngày phát hành', value: VERSION_DATE }, { label: 'Phiên bản', value: VERSION }],
  data: { VERSION, VERSION_DATE },
};`,
        },
        {
          id: 'requireVersion',
          groupId: 'config-context',
          name: 'requireVersion',
          title: 'Kiểm tra phiên bản tối thiểu',
          kind: 'function',
          subpath: '.',
          summary: 'Xác nhận gói hiện tại thỏa mãn phiên bản SemVer tối thiểu, ném lỗi fail-fast nếu thấp hơn.',
          definition: 'So sánh MAJOR.MINOR.PATCH và ném FastMechanicDynamicsError(INVALID_OPTION) khi không đạt.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Kiểm định tương thích' }],
          relatedApis: [{ name: 'VERSION', targetId: 'VERSION', note: 'Phiên bản hiện tại' }],
          syntax: {
            signature: 'requireVersion(minVersion: string): boolean',
            parameters: [{ name: 'minVersion', type: 'string', required: true, description: 'Chuỗi SemVer tối thiểu, ví dụ "2.0.0"' }],
            returnType: 'boolean',
          },
          exampleCode: `import { requireVersion, VERSION } from 'fastmechanicdynamics';
const compatible = requireVersion('2.0.0');
return {
  metrics: [
    { label: 'Yêu cầu tối thiểu', value: '2.0.0' },
    { label: 'Hiện tại', value: VERSION },
    { label: 'Tương thích', value: String(compatible) },
  ],
  data: { compatible, VERSION },
};`,
        },
        {
          id: 'configureGlobal',
          groupId: 'config-context',
          name: 'configureGlobal',
          title: 'Cập nhật cấu hình toàn cục',
          kind: 'function',
          subpath: '.',
          summary: 'Thiết lập ngôn ngữ, theme mặc định, sai số tolerance, đơn vị góc và gia tốc trọng trường g mặc định.',
          definition: 'Kiểm tra khóa lạ bằng rejectUnknownKeys và trả về bản sao cấu hình đã deepFreeze.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Cấu hình toàn cục' }],
          relatedApis: [
            { name: 'getGlobalSetup', targetId: 'getGlobalSetup', note: 'Đọc cấu hình hiện hành' },
            { name: 'createContext', targetId: 'createContext', note: 'Tạo ngữ cảnh cục bộ độc lập' },
          ],
          syntax: {
            signature: 'configureGlobal(options: GlobalSetupOptions): ResolvedGlobalSetup',
            parameters: [{ name: 'options', type: 'GlobalSetupOptions', required: true, description: 'Các tùy chọn locale, theme, tolerance, angleUnit, precision, gravity' }],
            returnType: 'ResolvedGlobalSetup',
          },
          exampleCode: `import { configureGlobal, getGlobalSetup } from 'fastmechanicdynamics';
const next = configureGlobal({ locale: 'vi', theme: 'sgk-vietnam', gravity: 9.81, precision: 4 });
return {
  metrics: [
    { label: 'Theme mặc định', value: next.theme },
    { label: 'g mặc định', value: String(next.gravity), unit: 'm/s²' },
    { label: 'Precision', value: String(next.precision) },
  ],
  data: { configured: next, verified: getGlobalSetup() },
};`,
        },
        {
          id: 'getGlobalSetup',
          groupId: 'config-context',
          name: 'getGlobalSetup',
          title: 'Đọc cấu hình toàn cục',
          kind: 'function',
          subpath: '.',
          summary: 'Trả về bản chụp bất biến của cấu hình toàn cục hiện tại.',
          definition: 'Đảm bảo bất biến bằng deepFreeze, không thể sửa đổi trực tiếp từ bên ngoài.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Cấu hình toàn cục' }],
          relatedApis: [{ name: 'configureGlobal', targetId: 'configureGlobal', note: 'Cập nhật thiết lập mặc định' }],
          syntax: { signature: 'getGlobalSetup(): ResolvedGlobalSetup', parameters: [], returnType: 'ResolvedGlobalSetup' },
          exampleCode: `import { getGlobalSetup } from 'fastmechanicdynamics';
const setup = getGlobalSetup();
return {
  metrics: [
    { label: 'Locale', value: setup.locale },
    { label: 'Angle Unit', value: setup.angleUnit },
    { label: 'Frozen', value: String(Object.isFrozen(setup)) },
  ],
  data: setup,
};`,
        },
        {
          id: 'createContext',
          groupId: 'config-context',
          name: 'createContext',
          title: 'Tạo ngữ cảnh tính toán cục bộ',
          kind: 'function',
          subpath: '.',
          summary: 'Khởi tạo FastMechanicDynamicsContext bất biến kế thừa từ cấu hình toàn cục và ghi đè theo nhu cầu.',
          definition: 'Tách biệt cấu hình giữa các bài toán hoặc slide mà không làm thay đổi trạng thái toàn cục.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Ngữ cảnh thuần' }],
          relatedApis: [{ name: 'defaultContext', targetId: 'defaultContext', note: 'Ngữ cảnh mặc định sẵn có' }],
          syntax: {
            signature: 'createContext(options?: GlobalSetupOptions): FastMechanicDynamicsContext',
            parameters: [{ name: 'options', type: 'GlobalSetupOptions', required: false, description: 'Tùy chọn ghi đè cho ngữ cảnh cục bộ' }],
            returnType: 'FastMechanicDynamicsContext',
          },
          exampleCode: `import { createContext } from 'fastmechanicdynamics';
const ctx = createContext({ theme: 'blueprint-cad', gravity: 9.8, angleUnit: 'deg', precision: 3 });
return {
  metrics: [
    { label: 'Theme', value: ctx.theme },
    { label: 'Gravity', value: String(ctx.gravity), unit: 'm/s²' },
    { label: 'Angle Unit', value: ctx.angleUnit },
  ],
  data: ctx,
};`,
        },
        {
          id: 'defaultContext',
          groupId: 'config-context',
          name: 'defaultContext',
          title: 'Ngữ cảnh tính toán mặc định',
          kind: 'const',
          subpath: '.',
          summary: 'Thực thể FastMechanicDynamicsContext mặc định đã đóng băng với chuẩn SI và theme sgk-vietnam.',
          definition: 'Dùng làm tham chiếu chuẩn khi không truyền ngữ cảnh tùy biến.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Ngữ cảnh thuần' }],
          relatedApis: [{ name: 'createContext', targetId: 'createContext', note: 'Tạo ngữ cảnh tùy chỉnh' }],
          syntax: { signature: 'const defaultContext: FastMechanicDynamicsContext', parameters: [], returnType: 'FastMechanicDynamicsContext' },
          exampleCode: `import { defaultContext } from 'fastmechanicdynamics';
return {
  metrics: [
    { label: 'Kind', value: defaultContext.kind },
    { label: 'Theme', value: defaultContext.theme },
    { label: 'g', value: String(defaultContext.gravity), unit: 'm/s²' },
  ],
  data: defaultContext,
};`,
        },
        {
          id: 'PHYSICS_CONSTANTS',
          groupId: 'config-context',
          name: 'PHYSICS_CONSTANTS',
          title: 'Bảng hằng số Vật lý SI chuẩn',
          kind: 'const',
          subpath: '.',
          summary: 'Tập hằng số cơ học bất biến: G, gStandard, earthMass, earthRadius, speedOfSoundAir, I0, atm.',
          definition: 'Cung cấp giá trị chuẩn CODATA/SI phục vụ tính hấp dẫn, vệ tinh và sóng âm.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Hằng số vật lý' }],
          relatedApis: [
            { name: 'solveUniversalGravitation', targetId: 'solveUniversalGravitation', note: 'Dùng G, earthMass, earthRadius' },
            { name: 'solveAcousticsDoppler', targetId: 'solveAcousticsDoppler', note: 'Dùng speedOfSoundAir, I0' },
          ],
          syntax: { signature: 'const PHYSICS_CONSTANTS: Readonly<{ G, gStandard, earthMass, earthRadius, speedOfSoundAir, I0, atm }>', parameters: [] },
          exampleCode: `import { PHYSICS_CONSTANTS } from 'fastmechanicdynamics';
import { toTable } from 'fastmechanicdynamics/serialization';
const table = toTable('Hằng số Vật lý Cơ học SI', ['Ký hiệu', 'Giá trị', 'Đơn vị SI'], [
  ['G', PHYSICS_CONSTANTS.G, 'N·m²/kg²'],
  ['g chuẩn', PHYSICS_CONSTANTS.gStandard, 'm/s²'],
  ['M Trái Đất', PHYSICS_CONSTANTS.earthMass, 'kg'],
  ['R Trái Đất', PHYSICS_CONSTANTS.earthRadius, 'm'],
  ['v âm thanh (20°C)', PHYSICS_CONSTANTS.speedOfSoundAir, 'm/s'],
  ['I₀ ngưỡng nghe', PHYSICS_CONSTANTS.I0, 'W/m²'],
]);
return { table, data: PHYSICS_CONSTANTS };`,
        },
      ],
    },
  ],
};

export const PILLAR_2_DATA: JsMajorGroup = {
  id: 'pillar-2-data',
  scope: 'public',
  name: '2. Khởi tạo & Biến đổi Dữ liệu',
  description: 'Khởi tạo thực thể vật lý bất biến (vector lực, chất điểm, vật rắn, lò xo, mặt phẳng nghiêng, hệ cơ học, dao động, sóng) và quy đổi đơn vị SI.',
  groups: [
    {
      id: 'data-create',
      name: 'Khởi tạo Thực thể Cơ học (Factories)',
      description: 'Mọi thực thể đều kiểm định ID hợp lệ, tham số hữu hạn và đóng băng bằng deepFreeze.',
      items: [
        {
          id: 'createForceVector',
          groupId: 'data-create',
          name: 'createForceVector',
          title: 'Khởi tạo Vector Lực 2D/3D',
          kind: 'function',
          subpath: '.',
          summary: 'Tạo thực thể ForceVector2D/3D (P, N, F_ms, F, T, F_đh, F_ht, F_qt) từ tọa độ (fx, fy, fz) hoặc độ lớn & góc.',
          definition: 'Tự động gắn nhãn hiển thị và ký hiệu KaTeX chuẩn theo loại lực.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Thực thể lực' }],
          relatedApis: [
            { name: 'sumForces', targetId: 'sumForces', note: 'Tổng hợp hệ vector lực' },
            { name: 'buildFreeBodyScene', targetId: 'buildFreeBodyScene', note: 'Dựng sơ đồ phân tích lực' },
          ],
          syntax: {
            signature: 'createForceVector(id: Identifier, options: CreateForceVectorOptions): ForceVectorEntity',
            parameters: [
              { name: 'id', type: 'Identifier', required: true, description: 'Mã định danh hợp lệ, ví dụ "F_keo"' },
              { name: 'options', type: 'CreateForceVectorOptions', required: true, description: 'Tọa độ fx/fy/fz hoặc magnitude + angleDeg và forceType' },
            ],
            returnType: 'ForceVectorEntity',
          },
          exampleCode: `import { createForceVector } from 'fastmechanicdynamics';
import { buildFreeBodyScene } from 'fastmechanicdynamics/ir';
const P = createForceVector('P', { fx: 0, fy: -49.05, forceType: 'gravity' });
const N = createForceVector('N', { fx: 0, fy: 49.05, forceType: 'normal' });
const F = createForceVector('F_keo', { magnitude: 40, angleDeg: 25, forceType: 'applied' });
const Fms = createForceVector('F_ms', { fx: -14, fy: 0, forceType: 'friction' });
const scene = buildFreeBodyScene([P, N, F, Fms], { theme: 'sgk-vietnam' });
return {
  scene,
  metrics: [
    { label: '|F_kéo|', value: F.magnitude.toFixed(2), unit: 'N' },
    { label: 'Fx', value: F.components.x.toFixed(2), unit: 'N' },
    { label: 'Fy', value: F.components.y.toFixed(2), unit: 'N' },
  ],
  data: { P, N, F, Fms },
};`,
        },
        {
          id: 'createBody',
          groupId: 'data-create',
          name: 'createBody',
          title: 'Khởi tạo Chất điểm (Body)',
          kind: 'function',
          subpath: '.',
          summary: 'Tạo thực thể chất điểm bất biến với khối lượng m > 0, vị trí, vận tốc và gia tốc ban đầu.',
          definition: 'Dùng làm đối tượng đầu vào cho định luật II Newton và MechanicalSystem.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Thực thể chất điểm' }],
          relatedApis: [
            { name: 'solveNewtonSecondLaw', targetId: 'solveNewtonSecondLaw', note: 'Tính gia tốc theo định luật II Newton' },
            { name: 'createMechanicalSystem', targetId: 'createMechanicalSystem', note: 'Gom vào hệ cơ học' },
          ],
          syntax: {
            signature: 'createBody(id: Identifier, options: CreateBodyOptions): BodyEntity',
            parameters: [
              { name: 'id', type: 'Identifier', required: true, description: 'Mã chất điểm, ví dụ "m1"' },
              { name: 'options', type: 'CreateBodyOptions', required: true, description: '{ mass, position?, velocity?, acceleration?, label? }' },
            ],
            returnType: 'BodyEntity',
          },
          exampleCode: `import { createBody } from 'fastmechanicdynamics';
const m1 = createBody('m1', { mass: 3.5, position: { x: 0, y: 2 }, velocity: { x: 4, y: 0 }, label: 'Vật m₁' });
return {
  metrics: [
    { label: 'Khối lượng', value: String(m1.mass), unit: 'kg' },
    { label: 'Vận tốc vx', value: String(m1.velocity.x), unit: 'm/s' },
    { label: 'Động lượng px', value: (m1.mass * m1.velocity.x).toFixed(2), unit: 'kg·m/s' },
  ],
  data: m1,
};`,
        },
        {
          id: 'createRigidBody',
          groupId: 'data-create',
          name: 'createRigidBody',
          title: 'Khởi tạo Vật rắn (RigidBody)',
          kind: 'function',
          subpath: '.',
          summary: 'Tạo vật rắn với mômen quán tính I tự tính theo hình dạng (đĩa, thanh, vành, hình cầu) cộng định lý Steiner.',
          definition: 'Hỗ trợ góc quay θ, vận tốc góc ω, gia tốc góc α và độ lệch trục quay axisOffset.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Động lực học vật rắn' }],
          relatedApis: [
            { name: 'computeMomentOfInertia', targetId: 'computeMomentOfInertia', note: 'Phân tích công thức mômen quán tính' },
            { name: 'solveRotationalDynamics', targetId: 'solveRotationalDynamics', note: 'Giải bài toán lăn không trượt & ròng rọc có khối lượng' },
          ],
          syntax: {
            signature: 'createRigidBody(id: Identifier, options: CreateRigidBodyOptions): RigidBodyEntity',
            parameters: [
              { name: 'id', type: 'Identifier', required: true, description: 'Mã vật rắn' },
              { name: 'options', type: 'CreateRigidBodyOptions', required: true, description: '{ mass, shape?, radius?, length?, axisOffset?, momentOfInertia? }' },
            ],
            returnType: 'RigidBodyEntity',
          },
          exampleCode: `import { createRigidBody } from 'fastmechanicdynamics';
const disk = createRigidBody('wheel_1', { mass: 4, shape: 'solid-disk', radius: 0.25, angularVelocity: 12 });
return {
  metrics: [
    { label: 'Hình dạng', value: disk.shape },
    { label: 'Mômen quán tính I', value: disk.momentOfInertia.toFixed(4), unit: 'kg·m²' },
    { label: 'Động năng quay', value: (0.5 * disk.momentOfInertia * disk.angularVelocity ** 2).toFixed(2), unit: 'J' },
  ],
  data: disk,
};`,
        },
        {
          id: 'createSpring',
          groupId: 'data-create',
          name: 'createSpring',
          title: 'Khởi tạo Lò xo Đàn hồi (Spring)',
          kind: 'function',
          subpath: '.',
          summary: 'Tạo thực thể lò xo bất biến với độ cứng k (N/m), chiều dài tự nhiên l₀, độ biến dạng Δl và hệ số cản.',
          definition: 'Dùng trong bài toán Hooke, hệ ghép lò xo và con lắc lò xo.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Lực đàn hồi & Dao động' }],
          relatedApis: [{ name: 'solveHookeSpring', targetId: 'solveHookeSpring', note: 'Tính lực đàn hồi và ghép lò xo' }],
          syntax: {
            signature: 'createSpring(id: Identifier, options: CreateSpringOptions): SpringEntity',
            parameters: [
              { name: 'id', type: 'Identifier', required: true, description: 'Mã lò xo' },
              { name: 'options', type: 'CreateSpringOptions', required: true, description: '{ stiffness, naturalLength?, extension?, damping? }' },
            ],
            returnType: 'SpringEntity',
          },
          exampleCode: `import { createSpring } from 'fastmechanicdynamics';
const sp = createSpring('spring_A', { stiffness: 120, naturalLength: 0.3, extension: 0.05 });
return {
  metrics: [
    { label: 'Độ cứng k', value: String(sp.stiffness), unit: 'N/m' },
    { label: 'Độ dãn Δl', value: String(sp.extension), unit: 'm' },
    { label: 'Lực đàn hồi', value: (-sp.stiffness * sp.extension).toFixed(2), unit: 'N' },
  ],
  data: sp,
};`,
        },
        {
          id: 'createInclinedPlane',
          groupId: 'data-create',
          name: 'createInclinedPlane',
          title: 'Khởi tạo Mặt phẳng Nghiêng',
          kind: 'function',
          subpath: '.',
          summary: 'Tạo thực thể mặt phẳng nghiêng góc α với chiều dài dốc và hệ số ma sát nghỉ μ_s, ma sát trượt μ_k.',
          definition: 'Tự chuyển đổi góc độ sang radian và đóng băng tham số hình học.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Hệ cơ học mặt nghiêng' }],
          relatedApis: [{ name: 'solveInclinedPlane', targetId: 'solveInclinedPlane', note: 'Giải động lực học trên mặt nghiêng' }],
          syntax: {
            signature: 'createInclinedPlane(id: Identifier, options: CreateInclinedPlaneOptions): InclinedPlaneEntity',
            parameters: [
              { name: 'id', type: 'Identifier', required: true, description: 'Mã mặt nghiêng' },
              { name: 'options', type: 'CreateInclinedPlaneOptions', required: true, description: '{ angleDeg, length?, muStatic?, muKinetic? }' },
            ],
            returnType: 'InclinedPlaneEntity',
          },
          exampleCode: `import { createInclinedPlane } from 'fastmechanicdynamics';
const ramp = createInclinedPlane('ramp_30', { angleDeg: 30, length: 6, muStatic: 0.25, muKinetic: 0.18 });
return {
  metrics: [
    { label: 'Góc nghiêng α', value: String(ramp.angleDeg), unit: '°' },
    { label: 'μ_s / μ_k', value: ramp.muStatic + ' / ' + ramp.muKinetic },
    { label: 'Chiều dài', value: String(ramp.length), unit: 'm' },
  ],
  data: ramp,
};`,
        },
        {
          id: 'createMechanicalSystem',
          groupId: 'data-create',
          name: 'createMechanicalSystem',
          title: 'Khởi tạo Hệ Cơ học Tổng hợp',
          kind: 'function',
          subpath: '.',
          summary: 'Đóng gói một hệ vật nối dây/lò xo/mặt phẳng nghiêng gồm danh sách Body, Force, Spring và kiểm tra trùng ID.',
          definition: 'Phát hiện lỗi DUPLICATE_ID ngay lúc khởi tạo nếu hai vật có cùng mã định danh.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Mô hình hóa hệ cơ học' }],
          relatedApis: [
            { name: 'createBody', targetId: 'createBody', note: 'Tạo các chất điểm thành phần' },
            { name: 'createInclinedPlane', targetId: 'createInclinedPlane', note: 'Gắn mặt phẳng nghiêng' },
          ],
          syntax: {
            signature: 'createMechanicalSystem(id: Identifier, options: CreateMechanicalSystemOptions): MechanicalSystemEntity',
            parameters: [
              { name: 'id', type: 'Identifier', required: true, description: 'Mã hệ cơ học' },
              { name: 'options', type: 'CreateMechanicalSystemOptions', required: true, description: '{ topology?, bodies, forces?, springs?, inclinedPlane?, gravity? }' },
            ],
            returnType: 'MechanicalSystemEntity',
          },
          exampleCode: `import { createBody, createForceVector, createInclinedPlane, createMechanicalSystem } from 'fastmechanicdynamics';
const m1 = createBody('m1', { mass: 2 });
const m2 = createBody('m2', { mass: 3.5 });
const ramp = createInclinedPlane('ramp1', { angleDeg: 30, muKinetic: 0.15 });
const F = createForceVector('F_ext', { magnitude: 15, angleDeg: 30, forceType: 'applied' });
const sys = createMechanicalSystem('sys_pulley', {
  topology: 'inclined-pulley',
  bodies: [m1, m2],
  forces: [F],
  inclinedPlane: ramp,
  gravity: 9.81,
});
return {
  metrics: [
    { label: 'Topology', value: sys.topology },
    { label: 'Số vật', value: String(sys.bodies.length) },
    { label: 'Tổng khối lượng', value: (m1.mass + m2.mass).toFixed(1), unit: 'kg' },
  ],
  data: sys,
};`,
        },
      ],
    },
    {
      id: 'data-special',
      name: 'Thực thể Dao động & Sóng cơ',
      description: 'Khởi tạo bộ dao động điều hòa và sóng cơ truyền với tự động đồng bộ ω, T, f, λ, k.',
      items: [
        {
          id: 'createHarmonicOscillator',
          groupId: 'data-special',
          name: 'createHarmonicOscillator',
          title: 'Khởi tạo Bộ Dao động Điều hòa',
          kind: 'function',
          subpath: '.',
          summary: 'Tạo thực thể dao động điều hòa x(t) = A·cos(ωt + φ), tự động tính chu kỳ T và tần số f.',
          definition: 'Hỗ trợ kèm tham số khối lượng, hệ số tắt dần và ngoại lực cưỡng bức.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Dao động cơ' }],
          relatedApis: [
            { name: 'solveHarmonicMotion', targetId: 'solveHarmonicMotion', note: 'Tính x(t), v(t), a(t), năng lượng' },
            { name: 'buildPhaseCircleScene', targetId: 'buildPhaseCircleScene', note: 'Dựng đường tròn pha' },
          ],
          syntax: {
            signature: 'createHarmonicOscillator(id: Identifier, options: CreateHarmonicOscillatorOptions): HarmonicOscillatorEntity',
            parameters: [
              { name: 'id', type: 'Identifier', required: true, description: 'Mã bộ dao động' },
              { name: 'options', type: 'CreateHarmonicOscillatorOptions', required: true, description: '{ amplitude, omega, initialPhase?, mass?, damping? }' },
            ],
            returnType: 'HarmonicOscillatorEntity',
          },
          exampleCode: `import { createHarmonicOscillator } from 'fastmechanicdynamics';
const osc = createHarmonicOscillator('osc_1', { amplitude: 0.08, omega: 4 * Math.PI, initialPhase: -Math.PI / 3, mass: 0.25 });
return {
  metrics: [
    { label: 'Biên độ A', value: (osc.amplitude * 100).toFixed(1), unit: 'cm' },
    { label: 'Chu kỳ T', value: osc.period.toFixed(3), unit: 's' },
    { label: 'Tần số f', value: osc.frequency.toFixed(2), unit: 'Hz' },
  ],
  data: osc,
};`,
        },
        {
          id: 'createMechanicalWave',
          groupId: 'data-special',
          name: 'createMechanicalWave',
          title: 'Khởi tạo Sóng Cơ lan truyền',
          kind: 'function',
          subpath: '.',
          summary: 'Tạo thực thể sóng cơ u(x, t) khi biết bất kỳ 2 trong 3 đại lượng (f, v, λ).',
          definition: 'Tự tính số sóng k = 2π/λ, tần số góc ω = 2πf và chiều truyền sóng.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Sóng cơ' }],
          relatedApis: [
            { name: 'solveMechanicalWave', targetId: 'solveMechanicalWave', note: 'Tính phương trình sóng & độ lệch pha' },
            { name: 'buildWaveScene', targetId: 'buildWaveScene', note: 'Vẽ đồ thị sóng u(x, t)' },
          ],
          syntax: {
            signature: 'createMechanicalWave(id: Identifier, options: CreateMechanicalWaveOptions): MechanicalWaveEntity',
            parameters: [
              { name: 'id', type: 'Identifier', required: true, description: 'Mã sóng cơ' },
              { name: 'options', type: 'CreateMechanicalWaveOptions', required: true, description: '{ amplitude, frequency?, waveSpeed?, wavelength?, direction? }' },
            ],
            returnType: 'MechanicalWaveEntity',
          },
          exampleCode: `import { createMechanicalWave } from 'fastmechanicdynamics';
const wave = createMechanicalWave('wave_1', { amplitude: 0.04, frequency: 10, waveSpeed: 6 });
return {
  metrics: [
    { label: 'Bước sóng λ', value: wave.wavelength.toFixed(2), unit: 'm' },
    { label: 'Số sóng k', value: wave.waveNumber.toFixed(2), unit: 'rad/m' },
    { label: 'Tốc độ v', value: wave.waveSpeed.toFixed(2), unit: 'm/s' },
  ],
  data: wave,
};`,
        },
      ],
    },
    {
      id: 'data-transform',
      name: 'Quy đổi Đơn vị SI & Phân tích Vector',
      description: 'Chuyển đổi hệ đơn vị SI chuẩn (N, J, W, kg·m², rad/s) và phân tích vector lực lên trục nghiêng góc α.',
      items: [
        {
          id: 'convertUnit',
          groupId: 'data-transform',
          name: 'convertUnit',
          title: 'Quy đổi Đơn vị Cơ học SI',
          kind: 'function',
          subpath: '.',
          summary: 'Chuyển đổi giữa các đơn vị cùng thứ nguyên: lực (N, kN, dyn), năng lượng (J, kJ, cal, kWh), công suất (W, kW, hp), tốc độ (m/s, km/h), tốc độ góc (rad/s, rpm).',
          definition: 'Ném FastMechanicDynamicsError(INVALID_INPUT) nếu hai đơn vị khác thứ nguyên vật lý.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Hệ đơn vị SI' }],
          relatedApis: [{ name: 'PHYSICS_CONSTANTS', targetId: 'PHYSICS_CONSTANTS', note: 'Các hằng số SI chuẩn' }],
          syntax: {
            signature: 'convertUnit(value: number, fromUnit: string, toUnit: string): UnitConversionResult',
            parameters: [
              { name: 'value', type: 'number', required: true, description: 'Giá trị số cần quy đổi' },
              { name: 'fromUnit', type: 'string', required: true, description: 'Đơn vị nguồn, ví dụ "km/h", "rpm", "kWh"' },
              { name: 'toUnit', type: 'string', required: true, description: 'Đơn vị đích cùng thứ nguyên, ví dụ "m/s", "rad/s", "J"' },
            ],
            returnType: 'UnitConversionResult',
          },
          exampleCode: `import { convertUnit } from 'fastmechanicdynamics';
import { toTable } from 'fastmechanicdynamics/serialization';
const c1 = convertUnit(72, 'km/h', 'm/s');
const c2 = convertUnit(1200, 'rpm', 'rad/s');
const c3 = convertUnit(2.5, 'hp', 'W');
const c4 = convertUnit(500, 'cal', 'J');
const table = toTable('Bảng quy đổi đơn vị SI', ['Đầu vào', 'Kết quả SI', 'Đại lượng'], [
  ['72 km/h', c1.display, c1.quantity],
  ['1200 rpm', c2.display, c2.quantity],
  ['2.5 hp', c3.display, c3.quantity],
  ['500 cal', c4.display, c4.quantity],
]);
return { table, data: { c1, c2, c3, c4 } };`,
        },
        {
          id: 'decomposeForce',
          groupId: 'data-transform',
          name: 'decomposeForce',
          title: 'Phân tích Lực lên Hệ trục Chuẩn / Nghiêng α',
          kind: 'function',
          subpath: '.',
          summary: 'Chiếu một vector lực thành hai thành phần song song (∥) và vuông góc (⊥) với trục nghiêng góc α.',
          definition: 'Ứng dụng trực tiếp để phân tích trọng lực P = Px + Py trên mặt phẳng nghiêng.',
          modules: [{ name: 'fastmechanicdynamics', purpose: 'Phân tích lực' }],
          relatedApis: [
            { name: 'sumForces', targetId: 'sumForces', note: 'Tổng hợp nhiều vector lực' },
            { name: 'solveInclinedPlane', targetId: 'solveInclinedPlane', note: 'Giải đầy đủ mặt phẳng nghiêng' },
          ],
          syntax: {
            signature: 'decomposeForce(force: ForceVectorEntity, options?: DecomposeForceOptions): ForceDecompositionResult',
            parameters: [
              { name: 'force', type: 'ForceVectorEntity', required: true, description: 'Vector lực cần phân tích' },
              { name: 'options', type: 'DecomposeForceOptions', required: false, description: '{ axisAngleDeg?, axisAngleRad? }' },
            ],
            returnType: 'ForceDecompositionResult',
          },
          exampleCode: `import { createForceVector, decomposeForce } from 'fastmechanicdynamics';
const P = createForceVector('P', { fx: 0, fy: -98.1, forceType: 'gravity' });
const res = decomposeForce(P, { axisAngleDeg: 30 });
return {
  metrics: [
    { label: 'Góc trục α', value: res.axisAngleDeg.toFixed(1), unit: '°' },
    { label: 'Thành phần song song Px', value: res.parallelComponent.toFixed(2), unit: 'N' },
    { label: 'Thành phần vuông góc Py', value: res.perpendicularComponent.toFixed(2), unit: 'N' },
  ],
  data: res,
};`,
        },
      ],
    },
  ],
};

export const PILLAR_3_PART_A_GROUPS = [
  {
    id: 'compute-metrics',
    name: 'Tổng hợp Lực, Mômen & Công cơ học',
    description: 'Tính tổng hợp lực F_hl, mômen quán tính I, mômen lực M = r × F và công cơ học A.',
    items: [
      {
        id: 'sumForces',
        groupId: 'compute-metrics',
        name: 'sumForces',
        title: 'Tổng hợp Hệ Vector Lực (F_hl = ∑F_i)',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Cộng vector hệ nhiều lực 2D/3D, tính độ lớn hợp lực, phương góc và kiểm tra trạng thái cân bằng.',
        definition: 'Trả về ForceSumResult bất biến kèm thực thể ForceVectorEntity cho hợp lực.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Vector lực' }],
        relatedApis: [
          { name: 'isInStaticEquilibrium', targetId: 'isInStaticEquilibrium', note: 'Vị từ kiểm tra cân bằng tĩnh học' },
          { name: 'buildFreeBodyScene', targetId: 'buildFreeBodyScene', note: 'Vẽ sơ đồ các lực và hợp lực' },
        ],
        syntax: {
          signature: 'sumForces(forces: readonly ForceVectorEntity[], options?: SumForcesOptions): ForceSumResult',
          parameters: [
            { name: 'forces', type: 'readonly ForceVectorEntity[]', required: true, description: 'Danh sách các vector lực tác dụng đồng quy' },
            { name: 'options', type: 'SumForcesOptions', required: false, description: '{ id?, tolerance? }' },
          ],
          returnType: 'ForceSumResult',
        },
        exampleCode: `import { createForceVector, sumForces } from 'fastmechanicdynamics';
import { buildFreeBodyScene } from 'fastmechanicdynamics/ir';
const F1 = createForceVector('F1', { magnitude: 30, angleDeg: 0, forceType: 'applied' });
const F2 = createForceVector('F2', { magnitude: 40, angleDeg: 60, forceType: 'tension' });
const sum = sumForces([F1, F2]);
const scene = buildFreeBodyScene([F1, F2, sum.resultant], { showSurface: false, title: 'Tổng hợp lực F₁ + F₂ = F_hl' });
return {
  scene,
  metrics: [
    { label: '|F_hl|', value: sum.magnitude.toFixed(2), unit: 'N' },
    { label: 'Góc hợp lực', value: sum.angleDeg.toFixed(1), unit: '°' },
    { label: 'Cân bằng', value: String(sum.isEquilibrium) },
  ],
  data: sum,
};`,
      },
      {
        id: 'computeMomentOfInertia',
        groupId: 'compute-metrics',
        name: 'computeMomentOfInertia',
        title: 'Tính Mômen Quán tính & Định lý Steiner',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tính mômen quán tính I cho chất điểm, thanh mảnh (tâm/đầu), đĩa tròn, vành, hình trụ, hình cầu đặc/rỗng kèm dời trục song song md².',
        definition: 'Trả về I_G, phần dời trục md², tổng I, bán kính quán tính và công thức KaTeX.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Động lực học vật rắn' }],
        relatedApis: [{ name: 'solveRotationalDynamics', targetId: 'solveRotationalDynamics', note: 'Áp dụng I vào phương trình M = I·α' }],
        syntax: {
          signature: 'computeMomentOfInertia(options: ComputeMomentOfInertiaOptions): MomentOfInertiaResult',
          parameters: [{ name: 'options', type: 'ComputeMomentOfInertiaOptions', required: true, description: '{ shape, mass, radius?, length?, axisOffset? }' }],
          returnType: 'MomentOfInertiaResult',
        },
        exampleCode: `import { computeMomentOfInertia } from 'fastmechanicdynamics';
import { toTable } from 'fastmechanicdynamics/serialization';
const rod = computeMomentOfInertia({ shape: 'thin-rod-center', mass: 3, length: 2, axisOffset: 0.5 });
const disk = computeMomentOfInertia({ shape: 'solid-disk', mass: 3, radius: 0.4 });
const sphere = computeMomentOfInertia({ shape: 'solid-sphere', mass: 3, radius: 0.4 });
const table = toTable('So sánh Mômen quán tính (m = 3 kg)', ['Vật rắn', 'I tổng (kg·m²)', 'Công thức LaTeX'], [
  ['Thanh mảnh (dời trục 0.5m)', Number(rod.totalInertia.toFixed(4)), rod.formulaLatex],
  ['Đĩa tròn đặc (R=0.4m)', Number(disk.totalInertia.toFixed(4)), disk.formulaLatex],
  ['Hình cầu đặc (R=0.4m)', Number(sphere.totalInertia.toFixed(4)), sphere.formulaLatex],
]);
return { table, data: { rod, disk, sphere } };`,
      },
      {
        id: 'computeMechanicalWork',
        groupId: 'compute-metrics',
        name: 'computeMechanicalWork',
        title: 'Công cơ học & Công suất (Lực không đổi / biến đổi)',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tính công A = F·s·cos(θ), công của lực biến đổi tuyến tính hoặc theo tập điểm (x, F) bằng tích phân hình thang, cùng công suất trung bình và tức thời.',
        definition: 'Hỗ trợ 3 chế độ: constant, variable-linear và variable-samples.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Công & Công suất' }],
        relatedApis: [{ name: 'solveEnergyConservation', targetId: 'solveEnergyConservation', note: 'Định lý động năng & bảo toàn cơ năng' }],
        syntax: {
          signature: 'computeMechanicalWork(options: ComputeMechanicalWorkOptions): MechanicalWorkResult',
          parameters: [{ name: 'options', type: 'ComputeMechanicalWorkOptions', required: true, description: '{ mode?, force?, forceSamples?, displacement?, angleDeg?, duration? }' }],
          returnType: 'MechanicalWorkResult',
        },
        exampleCode: `import { computeMechanicalWork } from 'fastmechanicdynamics';
import { buildKinematicsGraphScene } from 'fastmechanicdynamics/ir';
const samples = [{ x: 0, f: 10 }, { x: 2, f: 25 }, { x: 4, f: 30 }, { x: 6, f: 15 }, { x: 8, f: 0 }];
const res = computeMechanicalWork({ mode: 'variable-samples', forceSamples: samples, duration: 4 });
const scene = buildKinematicsGraphScene(
  [{ id: 'fx', label: 'F(x)', points: samples.map((p) => [p.x, p.f]) }],
  { xLabel: 'x (m)', yLabel: 'F (N)', title: 'Đồ thị lực biến đổi F(x) — Công A = ' + res.work.toFixed(1) + ' J' }
);
return {
  scene,
  metrics: [
    { label: 'Công A', value: res.work.toFixed(2), unit: 'J' },
    { label: 'Công suất TB', value: res.averagePower.toFixed(2), unit: 'W' },
    { label: 'Quãng đường s', value: res.displacement.toFixed(1), unit: 'm' },
  ],
  data: res,
};`,
      },
      {
        id: 'computeTorque',
        groupId: 'compute-metrics',
        name: 'computeTorque',
        title: 'Mômen Lực (M = r × F = F·d)',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tính mômen lực theo tích có hướng 3D M = r × F hoặc theo cánh tay đòn r·F·sin(θ) kèm chiều quay (cw/ccw).',
        definition: 'Hỗ trợ đầu vào dạng vector 3D (r, force) hoặc dạng vô hướng (radius, forceMagnitude, angleDeg).',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Vật rắn' }],
        relatedApis: [{ name: 'solveRigidEquilibrium', targetId: 'solveRigidEquilibrium', note: 'Quy tắc mômen cân bằng vật rắn' }],
        syntax: {
          signature: 'computeTorque(options: ComputeTorqueOptions): TorqueResult',
          parameters: [{ name: 'options', type: 'ComputeTorqueOptions', required: true, description: '{ r?, force?, radius?, forceMagnitude?, angleDeg? }' }],
          returnType: 'TorqueResult',
        },
        exampleCode: `import { computeTorque } from 'fastmechanicdynamics';
const res = computeTorque({ radius: 0.6, forceMagnitude: 45, angleDeg: 60 });
return {
  metrics: [
    { label: 'Cánh tay đòn d', value: res.leverArm.toFixed(3), unit: 'm' },
    { label: 'Mômen M', value: res.torque.toFixed(2), unit: 'N·m' },
    { label: 'Chiều quay', value: res.rotationSense },
  ],
  data: res,
};`,
      },
    ],
  },
  {
    id: 'compute-algorithms-kin-dyn',
    name: 'Giải thuật Động học & Động lực học Chất điểm',
    description: 'Chuyển động 1D/2D, ném xiên, chuyển động tròn, Định luật Newton, ma sát, lò xo, hấp dẫn, mặt nghiêng, ròng rọc, lực hướng tâm và hệ quy chiếu phi quán tính.',
    items: [
      {
        id: 'solveLinearMotion',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveLinearMotion',
        title: 'Chuyển động Thẳng đều & Thẳng biến đổi đều',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Giải x(t), v(t), độ dời, quãng đường thực tế (kể cả khi đổi chiều chuyển động) và xuất bảng mẫu thời gian.',
        definition: 'Tự xác định thời điểm đổi chiều t_đổi = -v₀/a khi a·v₀ < 0 để tính đúng quãng đường.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Động học 1D' }],
        relatedApis: [{ name: 'buildKinematicsGraphScene', targetId: 'buildKinematicsGraphScene', note: 'Vẽ đồ thị x(t) và v(t)' }],
        syntax: {
          signature: 'solveLinearMotion(options: SolveLinearMotionOptions): LinearMotionResult',
          parameters: [{ name: 'options', type: 'SolveLinearMotionOptions', required: true, description: '{ x0?, v0, a?, time, steps? }' }],
          returnType: 'LinearMotionResult',
        },
        exampleCode: `import { solveLinearMotion } from 'fastmechanicdynamics';
import { buildKinematicsGraphScene } from 'fastmechanicdynamics/ir';
const res = solveLinearMotion({ x0: 0, v0: 12, a: -3, time: 7, steps: 50 });
const scene = buildKinematicsGraphScene([
  { id: 'x', label: 'x(t) (m)', points: res.samples.map((s) => [s.t, s.x]) },
  { id: 'v', label: 'v(t) (m/s)', points: res.samples.map((s) => [s.t, s.v]), dash: [5, 3] },
], { xLabel: 't (s)', yLabel: 'x, v', title: 'Chuyển động thẳng biến đổi đều có đổi chiều' });
return {
  scene,
  metrics: [
    { label: 'Tọa độ cuối x', value: res.position.toFixed(2), unit: 'm' },
    { label: 'Quãng đường đi được', value: res.distanceTraveled.toFixed(2), unit: 'm' },
    { label: 'Thời điểm đổi chiều', value: String(res.turningTime), unit: 's' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveFreeFall',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveFreeFall',
        title: 'Sự Rơi tự do & Ném thẳng đứng xuống',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tính thời gian rơi, vận tốc chạm đất và quãng đường vật đi được trong giây cuối cùng.',
        definition: 'Hỗ trợ cả rơi không vận tốc đầu (v₀ = 0) và ném thẳng đứng xuống với v₀ > 0.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Động học 1D' }],
        relatedApis: [{ name: 'solveProjectileMotion', targetId: 'solveProjectileMotion', note: 'Ném ngang & ném xiên 2D' }],
        syntax: {
          signature: 'solveFreeFall(options: SolveFreeFallOptions): FreeFallResult',
          parameters: [{ name: 'options', type: 'SolveFreeFallOptions', required: true, description: '{ height, v0?, gravity?, steps? }' }],
          returnType: 'FreeFallResult',
        },
        exampleCode: `import { solveFreeFall } from 'fastmechanicdynamics';
import { buildKinematicsGraphScene } from 'fastmechanicdynamics/ir';
const res = solveFreeFall({ height: 80, gravity: 9.81 });
const scene = buildKinematicsGraphScene([
  { id: 'h', label: 'Độ cao h(t) (m)', points: res.samples.map((s) => [s.t, s.x]) },
], { xLabel: 't (s)', yLabel: 'h (m)', title: 'Đồ thị độ cao sự rơi tự do từ h = 80 m' });
return {
  scene,
  metrics: [
    { label: 'Thời gian rơi', value: res.fallTime.toFixed(2), unit: 's' },
    { label: 'Vận tốc chạm đất', value: res.impactVelocity.toFixed(2), unit: 'm/s' },
    { label: 'Quãng đường giây cuối', value: res.lastSecondDistance.toFixed(2), unit: 'm' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveProjectileMotion',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveProjectileMotion',
        title: 'Chuyển động Ném ngang & Ném xiên',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tính tầm xa L, độ cao cực đại H_max, thời gian bay T, vận tốc chạm đất và dựng quỹ đạo parabol kèm vector v, g.',
        definition: 'Hỗ trợ độ cao ném ban đầu h₀ ≥ 0 và góc ném α ∈ (-90°, 90°).',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Động học 2D' }],
        relatedApis: [{ name: 'buildProjectileScene', targetId: 'buildProjectileScene', note: 'Dựng hình quỹ đạo ném xiên' }],
        syntax: {
          signature: 'solveProjectileMotion(options: SolveProjectileMotionOptions): ProjectileMotionResult',
          parameters: [{ name: 'options', type: 'SolveProjectileMotionOptions', required: true, description: '{ v0, angleDeg?, initialHeight?, gravity?, queryTime? }' }],
          returnType: 'ProjectileMotionResult',
        },
        exampleCode: `import { solveProjectileMotion } from 'fastmechanicdynamics';
import { buildProjectileScene } from 'fastmechanicdynamics/ir';
const res = solveProjectileMotion({ v0: 28, angleDeg: 42, initialHeight: 4, queryTime: 1.2 });
const scene = buildProjectileScene(res, { theme: 'sgk-vietnam' });
return {
  scene,
  metrics: [
    { label: 'Tầm bay xa L', value: res.range.toFixed(2), unit: 'm' },
    { label: 'Độ cao cực đại H', value: res.maxHeight.toFixed(2), unit: 'm' },
    { label: 'Thời gian bay T', value: res.flightTime.toFixed(2), unit: 's' },
    { label: 'Vận tốc chạm đất', value: res.impactSpeed.toFixed(2), unit: 'm/s' },
  ],
  data: res,
};`,
      },
      {
        id: 'addRelativeVelocity',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'addRelativeVelocity',
        title: 'Công thức Cộng Vận tốc (v₁₃ = v₁₂ + v₂₃)',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tổng hợp vận tốc tương đối và vận tốc kéo theo trong mặt phẳng 2D (bài toán thuyền qua sông, máy bay gặp gió).',
        definition: 'Trả về vector vận tốc tuyệt đối v₁₃, độ lớn và góc lệch hướng.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Tính tương đối của chuyển động' }],
        relatedApis: [{ name: 'sumForces', targetId: 'sumForces', note: 'Tổng hợp vector đồng quy' }],
        syntax: {
          signature: 'addRelativeVelocity(v12: Vec2, v23: Vec2): RelativeVelocityResult',
          parameters: [
            { name: 'v12', type: 'Vec2', required: true, description: 'Vận tốc tương đối của vật đối với hệ quy chiếu động' },
            { name: 'v23', type: 'Vec2', required: true, description: 'Vận tốc kéo theo của hệ quy chiếu động' },
          ],
          returnType: 'RelativeVelocityResult',
        },
        exampleCode: `import { addRelativeVelocity } from 'fastmechanicdynamics';
const res = addRelativeVelocity({ x: 0, y: 4.5 }, { x: 2.0, y: 0 });
return {
  metrics: [
    { label: 'Tốc độ thực |v₁₃|', value: res.speed13.toFixed(2), unit: 'm/s' },
    { label: 'Góc lệch bờ', value: res.angleDeg.toFixed(1), unit: '°' },
    { label: 'Vector v₁₃', value: '(' + res.v13.x + ', ' + res.v13.y + ')', unit: 'm/s' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveCircularMotion',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveCircularMotion',
        title: 'Chuyển động Tròn đều & Tròn biến đổi đều',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tính vận tốc góc ω, chu kỳ T, tần số f, tốc độ dài v, gia tốc hướng tâm a_ht, gia tốc tiếp tuyến a_t và gia tốc toàn phần.',
        definition: 'Thống nhất cả trường hợp tròn đều (α = 0) lẫn tròn nhanh/chậm dần đều (α ≠ 0).',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Động học chuyển động tròn' }],
        relatedApis: [{ name: 'solveCentripetalDynamics', targetId: 'solveCentripetalDynamics', note: 'Động lực học lực hướng tâm' }],
        syntax: {
          signature: 'solveCircularMotion(options: SolveCircularMotionOptions): CircularMotionResult',
          parameters: [{ name: 'options', type: 'SolveCircularMotionOptions', required: true, description: '{ radius, omega0, alpha?, time? }' }],
          returnType: 'CircularMotionResult',
        },
        exampleCode: `import { solveCircularMotion } from 'fastmechanicdynamics';
const res = solveCircularMotion({ radius: 1.5, omega0: 2, alpha: 0.8, time: 3 });
return {
  metrics: [
    { label: 'Tốc độ góc ω', value: res.omega.toFixed(2), unit: 'rad/s' },
    { label: 'Tốc độ dài v', value: res.linearSpeed.toFixed(2), unit: 'm/s' },
    { label: 'Gia tốc hướng tâm', value: res.centripetalAcceleration.toFixed(2), unit: 'm/s²' },
    { label: 'Gia tốc toàn phần', value: res.totalAcceleration.toFixed(2), unit: 'm/s²' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveNewtonSecondLaw',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveNewtonSecondLaw',
        title: 'Định luật II Newton (a = ∑F / m)',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tính vector hợp lực và vector gia tốc của một chất điểm chịu tác dụng đồng thời của nhiều lực 2D/3D.',
        definition: 'Kiểm tra cân bằng tĩnh/động và giữ tính bất biến dữ liệu.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Động lực học Newton' }],
        relatedApis: [
          { name: 'createBody', targetId: 'createBody', note: 'Khởi tạo chất điểm' },
          { name: 'sumForces', targetId: 'sumForces', note: 'Tổng hợp hệ lực' },
        ],
        syntax: {
          signature: 'solveNewtonSecondLaw(body: BodyEntity, forces: readonly ForceVectorEntity[], tolerance?: number): NewtonSecondLawResult',
          parameters: [
            { name: 'body', type: 'BodyEntity', required: true, description: 'Chất điểm chịu tác dụng lực' },
            { name: 'forces', type: 'readonly ForceVectorEntity[]', required: true, description: 'Tập hợp lực tác dụng lên chất điểm' },
          ],
          returnType: 'NewtonSecondLawResult',
        },
        exampleCode: `import { createBody, createForceVector, solveNewtonSecondLaw } from 'fastmechanicdynamics';
import { buildFreeBodyScene } from 'fastmechanicdynamics/ir';
const box = createBody('box', { mass: 5 });
const forces = [
  createForceVector('P', { fx: 0, fy: -49.05, forceType: 'gravity' }),
  createForceVector('N', { fx: 0, fy: 49.05, forceType: 'normal' }),
  createForceVector('F', { fx: 32, fy: 0, forceType: 'applied' }),
  createForceVector('Fms', { fx: -12, fy: 0, forceType: 'friction' }),
];
const res = solveNewtonSecondLaw(box, forces);
const scene = buildFreeBodyScene(forces, { bodyLabel: '5 kg' });
return {
  scene,
  metrics: [
    { label: 'Hợp lực |F_hl|', value: res.netForceMagnitude.toFixed(2), unit: 'N' },
    { label: 'Gia tốc |a|', value: res.accelerationMagnitude.toFixed(2), unit: 'm/s²' },
    { label: 'Cân bằng', value: String(res.isEquilibrium) },
  ],
  data: res,
};`,
      },
      {
        id: 'solveFrictionForce',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveFrictionForce',
        title: 'Lực Ma sát Nghỉ, Trượt & Lăn',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Phân biệt tự động chế độ ma sát nghỉ (F ≤ μ_s·N), giới hạn trượt và ma sát trượt động lực học (μ_k·N) cùng ma sát lăn.',
        definition: 'Trả về lực ma sát thực tế, trạng thái chế độ và lực tiếp tuyến tổng hợp.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Các lực cơ học' }],
        relatedApis: [{ name: 'solveInclinedPlane', targetId: 'solveInclinedPlane', note: 'Ma sát trên mặt nghiêng' }],
        syntax: {
          signature: 'solveFrictionForce(options: SolveFrictionOptions): FrictionResult',
          parameters: [{ name: 'options', type: 'SolveFrictionOptions', required: true, description: '{ normalForce, muStatic, muKinetic?, muRolling?, appliedTangentialForce }' }],
          returnType: 'FrictionResult',
        },
        exampleCode: `import { solveFrictionForce } from 'fastmechanicdynamics';
const res = solveFrictionForce({ normalForce: 80, muStatic: 0.35, muKinetic: 0.25, appliedTangentialForce: 34 });
return {
  metrics: [
    { label: 'Chế độ ma sát', value: res.regime },
    { label: 'F_ms nghỉ cực đại', value: res.maxStaticFriction.toFixed(2), unit: 'N' },
    { label: 'F_ms thực tế', value: res.actualFriction.toFixed(2), unit: 'N' },
    { label: 'Lực kéo ròng', value: res.netTangentialForce.toFixed(2), unit: 'N' },
  ],
  data: res,
};`,
      },
      {
        id: 'solveHookeSpring',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveHookeSpring',
        title: 'Định luật Hooke & Ghép Lò xo (Nối tiếp / Song song)',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tính độ cứng tương đương k_tđ cho hệ lò xo đơn, nối tiếp hoặc song song, lực đàn hồi F = -k·Δl và thế năng đàn hồi.',
        definition: 'Đảm bảo tất cả độ cứng thành phần dương và trả về cấu trúc bất biến.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Lực đàn hồi' }],
        relatedApis: [{ name: 'solvePendulumSystem', targetId: 'solvePendulumSystem', note: 'Dao động con lắc lò xo' }],
        syntax: {
          signature: 'solveHookeSpring(options: SolveHookeSpringOptions): HookeSpringResult',
          parameters: [{ name: 'options', type: 'SolveHookeSpringOptions', required: true, description: '{ stiffnesses, mode?, extension }' }],
          returnType: 'HookeSpringResult',
        },
        exampleCode: `import { solveHookeSpring } from 'fastmechanicdynamics';
const series = solveHookeSpring({ stiffnesses: [100, 150], mode: 'series', extension: 0.08 });
const parallel = solveHookeSpring({ stiffnesses: [100, 150], mode: 'parallel', extension: 0.08 });
return {
  metrics: [
    { label: 'k nối tiếp', value: series.equivalentStiffness.toFixed(2), unit: 'N/m' },
    { label: 'k song song', value: parallel.equivalentStiffness.toFixed(2), unit: 'N/m' },
    { label: 'Thế năng (song song)', value: parallel.elasticPotentialEnergy.toFixed(3), unit: 'J' },
  ],
  data: { series, parallel },
};`,
      },
      {
        id: 'solveUniversalGravitation',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveUniversalGravitation',
        title: 'Vạn vật Hấp dẫn, g(h) & Quỹ đạo Vệ tinh',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tính lực hấp dẫn Newton, gia tốc trọng trường theo độ cao h, tốc độ quỹ đạo vệ tinh, chu kỳ quay và vận tốc vũ trụ cấp I, II.',
        definition: 'Mặc định dùng thông số Trái Đất chuẩn SI và cho phép truyền hành tinh tùy ý.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Lực hấp dẫn & Thiên văn cơ học' }],
        relatedApis: [{ name: 'PHYSICS_CONSTANTS', targetId: 'PHYSICS_CONSTANTS', note: 'Hằng số G, M_Earth, R_Earth' }],
        syntax: {
          signature: 'solveUniversalGravitation(options: SolveUniversalGravitationOptions): GravitationResult',
          parameters: [{ name: 'options', type: 'SolveUniversalGravitationOptions', required: true, description: '{ m1?, m2?, distance?, planetMass?, planetRadius?, altitude? }' }],
          returnType: 'GravitationResult',
        },
        exampleCode: `import { solveUniversalGravitation } from 'fastmechanicdynamics';
const iss = solveUniversalGravitation({ altitude: 408_000, m2: 420_000 });
return {
  metrics: [
    { label: 'g tại độ cao ISS', value: iss.gravityAtAltitude.toFixed(3), unit: 'm/s²' },
    { label: 'Tốc độ quỹ đạo', value: (iss.orbitalSpeed / 1000).toFixed(2), unit: 'km/s' },
    { label: 'Chu kỳ quỹ đạo', value: (iss.orbitalPeriod / 60).toFixed(1), unit: 'phút' },
    { label: 'Vận tốc vũ trụ I', value: (iss.firstCosmicVelocity / 1000).toFixed(2), unit: 'km/s' },
  ],
  data: iss,
};`,
      },
      {
        id: 'solveInclinedPlane',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveInclinedPlane',
        title: 'Động lực học Mặt phẳng Nghiêng & Lực kéo tối ưu',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Giải trọn vẹn vật trên mặt nghiêng góc α có ma sát và lực kéo nghiêng góc β, đồng thời tính góc kéo tối ưu θ_opt = arctan(μ) và lực kéo nhỏ nhất.',
        definition: 'Trả về đủ P_x, P_y, N, F_ms, gia tốc a, trạng thái trượt và lực kéo tối ưu.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Động lực học chất điểm' }],
        relatedApis: [{ name: 'buildInclinedPlaneScene', targetId: 'buildInclinedPlaneScene', note: 'Dựng hình mặt nghiêng tách lớp' }],
        syntax: {
          signature: 'solveInclinedPlane(options: SolveInclinedPlaneOptions): InclinedPlaneResult',
          parameters: [{ name: 'options', type: 'SolveInclinedPlaneOptions', required: true, description: '{ mass, angleDeg, muStatic?, muKinetic?, appliedForce?, pullAngleDeg?, gravity? }' }],
          returnType: 'InclinedPlaneResult',
        },
        exampleCode: `import { solveInclinedPlane } from 'fastmechanicdynamics';
import { buildInclinedPlaneScene } from 'fastmechanicdynamics/ir';
const res = solveInclinedPlane({
  mass: 4,
  angleDeg: 30,
  muStatic: 0.25,
  muKinetic: 0.18,
  appliedForce: 36,
  pullAngleDeg: 10,
});
const scene = buildInclinedPlaneScene(res, { theme: 'sgk-vietnam' });
return {
  scene,
  metrics: [
    { label: 'Gia tốc a', value: res.acceleration.toFixed(2), unit: 'm/s²' },
    { label: 'Phản lực N', value: res.normalForce.toFixed(2), unit: 'N' },
    { label: 'Góc kéo tối ưu', value: res.optimalPullAngleDeg.toFixed(2), unit: '°' },
    { label: 'F_min kéo lên dốc', value: res.minForceToMoveUp.toFixed(2), unit: 'N' },
  ],
  data: res,
};`,
      },
      {
        id: 'solvePulleySystem',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solvePulleySystem',
        title: 'Hệ Vật nối dây qua Ròng rọc (Atwood / Bàn / Nghiêng / Động)',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Giải 4 mô hình ròng rọc kinh điển: máy Atwood, vật trên bàn ngang, vật trên mặt nghiêng và ròng rọc động.',
        definition: 'Tính gia tốc chung a, lực căng dây T, phản lực lên trục ròng rọc và ma sát.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Hệ vật nối dây' }],
        relatedApis: [{ name: 'buildPulleyScene', targetId: 'buildPulleyScene', note: 'Dựng sơ đồ hệ ròng rọc' }],
        syntax: {
          signature: 'solvePulleySystem(options: SolvePulleySystemOptions): PulleySystemResult',
          parameters: [{ name: 'options', type: 'SolvePulleySystemOptions', required: true, description: '{ mode: "atwood" | "table" | "inclined" | "movable", m1, m2, angleDeg?, muKinetic?, gravity? }' }],
          returnType: 'PulleySystemResult',
        },
        exampleCode: `import { solvePulleySystem } from 'fastmechanicdynamics';
import { buildPulleyScene } from 'fastmechanicdynamics/ir';
const res = solvePulleySystem({ mode: 'atwood', m1: 2.5, m2: 4.5, gravity: 9.81 });
const scene = buildPulleyScene(res, { theme: 'sgk-vietnam' });
return {
  scene,
  metrics: [
    { label: 'Gia tốc chung a', value: res.acceleration.toFixed(2), unit: 'm/s²' },
    { label: 'Lực căng dây T', value: res.tension.toFixed(2), unit: 'N' },
    { label: 'Phản lực trục RR', value: res.pulleyReactionForce.toFixed(2), unit: 'N' },
    { label: 'Chiều chuyển động', value: res.direction },
  ],
  data: res,
};`,
      },
      {
        id: 'solveCentripetalDynamics',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveCentripetalDynamics',
        title: 'Lực Hướng tâm (Cầu vồng/lõm, Con lắc nón, Đường nghiêng)',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Giải 4 bài toán lực hướng tâm tiêu biểu THPT/HSG: xe qua cầu vồng, cầu lõm, con lắc nón và khúc cua nghiêng không trượt.',
        definition: 'Tính F_ht, áp lực/lực căng dây, vận tốc tới hạn mất tiếp xúc và góc nghiêng mặt đường tối ưu.',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Động lực học chuyển động tròn' }],
        relatedApis: [{ name: 'solveCircularMotion', targetId: 'solveCircularMotion', note: 'Động học chuyển động tròn' }],
        syntax: {
          signature: 'solveCentripetalDynamics(options: SolveCentripetalDynamicsOptions): CentripetalDynamicsResult',
          parameters: [{ name: 'options', type: 'SolveCentripetalDynamicsOptions', required: true, description: '{ scenario, mass, radius, speed?, stringLength?, angleDeg?, gravity? }' }],
          returnType: 'CentripetalDynamicsResult',
        },
        exampleCode: `import { solveCentripetalDynamics } from 'fastmechanicdynamics';
const bridge = solveCentripetalDynamics({ scenario: 'convex-bridge', mass: 1200, radius: 50, speed: 15 });
const banked = solveCentripetalDynamics({ scenario: 'banked-curve', mass: 1200, radius: 80, speed: 20 });
return {
  metrics: [
    { label: 'Áp lực đỉnh cầu vồng', value: bridge.normalOrTensionForce.toFixed(1), unit: 'N' },
    { label: 'Tốc độ tới hạn bay khỏi cầu', value: bridge.criticalSpeed.toFixed(2), unit: 'm/s' },
    { label: 'Góc cua nghiêng tối ưu', value: banked.optimalBankAngleDeg.toFixed(2), unit: '°' },
  ],
  data: { bridge, banked },
};`,
      },
      {
        id: 'solveNonInertialFrame',
        groupId: 'compute-algorithms-kin-dyn',
        name: 'solveNonInertialFrame',
        title: 'Hệ quy chiếu Phi quán tính & Lực Quán tính',
        kind: 'function' as const,
        subpath: '.',
        summary: 'Tính lực quán tính F_qt = -m·a_hqc, trọng lượng biểu kiến trong thang máy và góc lệch dây treo con lắc trên xe có gia tốc.',
        definition: 'Phát hiện tự động trạng thái không trọng lượng khi thang máy rơi tự do (a = -g).',
        modules: [{ name: 'fastmechanicdynamics', purpose: 'Hệ quy chiếu phi quán tính' }],
        relatedApis: [{ name: 'solveNewtonSecondLaw', targetId: 'solveNewtonSecondLaw', note: 'Định luật II Newton' }],
        syntax: {
          signature: 'solveNonInertialFrame(options: SolveNonInertialFrameOptions): NonInertialFrameResult',
          parameters: [{ name: 'options', type: 'SolveNonInertialFrameOptions', required: true, description: '{ scenario: "elevator" | "accelerating-vehicle", mass, frameAcceleration, gravity? }' }],
          returnType: 'NonInertialFrameResult',
        },
        exampleCode: `import { solveNonInertialFrame } from 'fastmechanicdynamics';
const elev = solveNonInertialFrame({ scenario: 'elevator', mass: 60, frameAcceleration: 2.2 });
const car = solveNonInertialFrame({ scenario: 'accelerating-vehicle', mass: 2, frameAcceleration: 3.5 });
return {
  metrics: [
    { label: 'Trọng lượng biểu kiến (thang máy)', value: elev.apparentWeight.toFixed(1), unit: 'N' },
    { label: 'Lực quán tính (thang máy)', value: elev.inertialForce.toFixed(1), unit: 'N' },
    { label: 'Góc lệch con lắc trên xe', value: car.pendulumTiltAngleDeg.toFixed(2), unit: '°' },
  ],
  data: { elev, car },
};`,
      },
    ],
  },
];
