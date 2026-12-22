/**
 * @file src/content/packs/settlement_layouts/standalone/w8_atomic_c1_settle_polity_steppe_khanate.js
 * Standalone Wave S2W8D-AN04 polity prop module:
 * `c1_settle_polity_steppe_khanate` (草原游牧金帐汗庭 / Steppe Khanate Tug Standard).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_polity_steppe_khanate';

const VOXEL_SIZE = 0.016;
const DIM_X = 72; // 1.152m
const DIM_Y = 148; // 2.368m
const DIM_Z = 72; // 1.152m

export const spec = Object.freeze({
  id: entryId,
  name: '草原游牧金帐汗庭',
  nameZh: '草原游牧金帐汗庭',
  nameEn: 'Steppe Khanate Tug Standard',
  lore: '草原汗庭以雕花木鼓为基座，高竖包铜狼毫苏鲁锭长杆，顶端铸圆环三叉金戟，垂挂黑白相间的马鬃长穗。',
  category: 'prop',
  familyId: 'settlement_polities',
  variantId: 'steppe_khanate',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.152,
  footprintD: 1.152,
  totalHeightM: 2.368,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['polity', 'steppe', 'khanate', 'tug_standard', 'nomadic', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_khanate_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.72, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.76 }) }),
  }),
  Object.freeze({
    id: 'sock_khanate_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.34, z: 0.28 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.7 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clue_tug_trident',
      kind: 'clue',
      socket: 'sock_khanate_clue',
      at: Object.freeze([0.0, 1.72, 0.0]),
    }),
    Object.freeze({
      id: 'text_drum_glyphs',
      kind: 'text',
      socket: 'sock_khanate_text',
      at: Object.freeze([0.0, 0.34, 0.28]),
    }),
  ]),
});

function boxS(g, step, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.min(x0, x1) / step)));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1) / step)));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.min(y0, y1) / step)));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1) / step)));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.min(z0, z1) / step)));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1) / step)));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['timber', 'brass', 'leather', 'fur', 'fabric'],
  });

  const drumRed = 0x7c261f;
  const drumDark = 0x4b1a14;
  const woodPole = 0x5c3c22;
  const brassBright = 0xe0b246;
  const brassDeep = 0xb0842c;
  const hideCream = 0xd6c096;
  const hairWhite = 0xebe8e0;
  const hairBlack = 0x26262a;
  const feltBlue = 0x2b5078;

  const cx = 36;
  const cz = 36;

  // 1. Carved circular timber drum base grounded at y = 0 (distinct from milestone & tripod!)
  for (let y = 0; y <= 24; y += step) {
    const t = y / 24;
    const r = 15 + Math.sin(t * Math.PI) * 3.5; // barrel-shaped steppe war drum
    const isBand = y <= 3 || (y >= 11 && y <= 13) || y >= 21;
    for (let z = cz - 20; z <= cz + 20; z += step) {
      for (let x = cx - 20; x <= cx + 20; x += step) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        let col = drumRed;
        let mat = 'timber';
        if (y >= 22) {
          col = hideCream;
          mat = 'leather';
        } else if (isBand) {
          col = brassDeep;
          mat = 'brass';
        } else if (d > r - 1.4 && (Math.round(Math.atan2(z - cz, x - cx) * 4) % 2 === 0)) {
          col = drumDark;
        }
        boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, col, mat);
      }
    }
  }
  // Leather lacing straps zig-zagging around drum rim
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 18);
    const rz = Math.round(cz + Math.sin(a) * 18);
    boxS(g, step, rx - 1, 4, rz - 1, rx + 1, 20, rz + 1, hideCream, 'leather');
  }

  // 2. Tall timber tug standard pole rising from drum center (y = 24..122)
  boxS(g, step, cx - 2, 24, cz - 2, cx + 2, 122, cz + 2, woodPole, 'timber');
  for (const by of [30, 56, 84, 108]) {
    boxS(g, step, cx - 3, by, cz - 3, cx + 3, by + 3, cz + 3, brassDeep, 'brass');
  }
  // Wrapped blue felt & gold sash collar mid-pole
  boxS(g, step, cx - 3, 60, cz - 3, cx + 3, 76, cz + 3, feltBlue, 'fabric');

  // 3. Circular brass ring crown holding cascading white/black horsehair tassels (y = 104..116)
  const ringY = 108;
  const ringR = 16;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * ringR);
    const rz = Math.round(cz + Math.sin(a) * ringR);
    boxS(g, step, rx - 1, ringY - 2, rz - 1, rx + 1, ringY + 2, rz + 1, brassBright, 'brass');
    // Spokes connecting ring to central pole
    if (i % 6 === 0) {
      const steps = 8;
      for (let s = 1; s < steps; s++) {
        const sx = Math.round(cx + (rx - cx) * (s / steps));
        const sz = Math.round(cz + (rz - cz) * (s / steps));
        boxS(g, step, sx - 1, ringY - 1, sz - 1, sx + 1, ringY + 1, sz + 1, brassDeep, 'brass');
      }
    }
    // Cascading alternating white & black horsehair tassel tails
    if (i % 2 === 0) {
      const isWhite = (i / 2) % 2 === 0;
      const tailCol = isWhite ? hairWhite : hairBlack;
      const tailLen = isWhite ? 38 : 30;
      for (let dy = 0; dy < tailLen; dy += step) {
        const t = dy / tailLen;
        const flare = Math.round(t * 4);
        const tx = Math.round(cx + Math.cos(a) * (ringR + flare));
        const tz = Math.round(cz + Math.sin(a) * (ringR + flare));
        boxS(g, step, tx - 1, ringY - 2 - dy, tz - 1, tx + 1, ringY - 2 - dy + step - 1, tz + 1, tailCol, 'fur');
      }
    }
  }

  // 4. Circular brass trident finial crown atop the pole (y = 116..145)
  // Center spear blade
  for (let y = 122; y <= 145; y += step) {
    const t = (y - 122) / 23;
    const w = Math.max(1, Math.round(3 * (1 - t)));
    boxS(g, step, cx - w, y, cz - 1, cx + w, y + step - 1, cz + 1, brassBright, 'brass');
  }
  // Curved outer trident prongs
  for (const dir of [-1, 1]) {
    for (let i = 0; i <= 18; i += step) {
      const t = i / 18;
      const px = Math.round(cx + dir * (4 + Math.sin(t * Math.PI * 0.72) * 8));
      const py = Math.round(118 + t * 22);
      boxS(g, step, px - 1, py, cz - 1, px + 1, py + step - 1, cz + 1, t > 0.6 ? brassBright : brassDeep, 'brass');
    }
  }
  // Lower crescent collar under trident
  boxS(g, step, cx - 5, 117, cz - 2, cx + 5, 121, cz + 2, brassDeep, 'brass');

  opts?.inspectGrid?.(g, 'root');

  const h = finish(resolvedId, g, { ...opts, lodLevel: lod, lod, lodStep: step }, {
    spec,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
  if (h && typeof h === 'object') {
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
