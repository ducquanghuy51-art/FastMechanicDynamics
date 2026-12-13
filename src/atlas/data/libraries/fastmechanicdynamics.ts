import type { JsLibrary, JsMajorGroup } from '../../types/atlas';
import { PILLAR_1_CONFIG, PILLAR_2_DATA, PILLAR_3_PART_A_GROUPS } from './pillars123a';
import { PILLAR_3_PART_B_GROUPS, PILLAR_4_THEMES } from './pillars3b4';
import { PILLAR_5_GRAPHICS, PILLAR_6_ERRORS, PILLAR_7_TYPES } from './pillars567';

const PILLAR_3_COMPUTE: JsMajorGroup = {
  id: 'pillar-3-compute',
  scope: 'public',
  name: '3. Tính toán, Giải thuật & Kiểm tra',
  description: 'Toàn bộ lõi tính toán thuần cho Cơ học: Động học, Động lực học chất điểm & vật rắn, Năng lượng–Va chạm, Dao động & Sóng cơ.',
  groups: [...PILLAR_3_PART_A_GROUPS, ...PILLAR_3_PART_B_GROUPS],
};

const majorGroups: JsMajorGroup[] = [
  PILLAR_1_CONFIG,
  PILLAR_2_DATA,
  PILLAR_3_COMPUTE,
  PILLAR_4_THEMES,
  PILLAR_5_GRAPHICS,
  PILLAR_6_ERRORS,
  PILLAR_7_TYPES,
];

const groupCount = majorGroups.reduce((acc, mg) => acc + mg.groups.length, 0);
const itemCount = majorGroups.reduce(
  (acc, mg) => acc + mg.groups.reduce((gAcc, g) => gAcc + g.items.length, 0),
  0,
);

export const fastMechanicDynamicsLibrary: JsLibrary = {
  id: 'fastmechanicdynamics',
  name: 'FastMechanicDynamics',
  packageName: 'fastmechanicdynamics',
  version: '2.0.0',
  description:
    'Thư viện tính toán thuần (pure functional, zero dependencies, deepFreeze) và dựng hình SceneIR đa lớp cho toàn bộ Cơ học, Động lực học, Dao động & Sóng cơ.',
  majorGroups,
  groupCount,
  itemCount,
};
