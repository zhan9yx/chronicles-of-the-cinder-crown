import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_node_silver_ore_vein';

const VS = 0.02;
const SX = 98;
const SY = 70;
const SZ = 88;

const MATERIAL_KEYS = ['stone', 'ashlar', 'metal', 'iron', 'soil'];

function hash3(x, y, z, seed = 151) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

export const harvestSocket = {
  id: 'harvest_main',
  kind: 'resource',
  approachLocal: { position: { x: 0.0, y: 0.0, z: 0.96 }, yawRad: Math.PI },
  contactLocal: { position: { x: 0.0, y: 0.54, z: 0.52 }, yawRad: Math.PI },
  exitLocal: { position: { x: 0.0, y: 0.0, z: 1.02 }, yawRad: Math.PI },
};

export const interactionSockets = [harvestSocket];

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'harvest_silver_ore',
      kind: 'resource',
      socket: 'harvest_main',
      at: [0.0, 0.54, 0.52],
    },
  ],
};

export const spec = {
  id: entryId,
  name: '白银石英矿脉',
  nameEn: 'Silver Quartz Ore Vein',
  category: 'prop',
  voxelSizeMeters: VS,
  bounds: {
    min: { x: -0.925, y: 0, z: -0.825 },
    max: { x: 0.925, y: 1.3, z: 0.825 },
  },
  footprintMeters: { width: 1.85, depth: 1.65, height: 1.3 },
  tags: ['node', 'silver', 'ore', 'quartz', 'vein', 'mining', 'prop', 'wave25a'],
  harvestSocket,
  interactionSockets,
  atomicSpec,
};

function buildGrid() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const paintSlateXY = paint('ashlar', 0x4c5664, { plane: 'xy', blockW: 11, courseH: 5, mortar: false, seed: 31 });
  const paintSlateZY = paint('ashlar', 0x434c58, { plane: 'zy', blockW: 10, courseH: 5, mortar: false, seed: 37 });
  const paintQuartz = paint('ashlar', 0xd6d9de, { plane: 'xy', blockW: 8, courseH: 4, mortar: false, seed: 41 });
  const paintSilver = paint('metal', 0xdde5f0);

  const cx = 49;
  const cz = 44;

  // Multi-lobe craggy faceted quartz-slate host boulder
  const lobes = [
    { x: 48, y: 19, z: 43, rx: 30, ry: 38, rz: 26, shearX: -0.14, shearZ: 0.10 },
    { x: 30, y: 13, z: 47, rx: 20, ry: 24, rz: 19, shearX: 0.18, shearZ: -0.12 },
    { x: 67, y: 15, z: 44, rx: 20, ry: 29, rz: 19, shearX: -0.14, shearZ: 0.14 },
    { x: 49, y: 11, z: 27, rx: 22, ry: 25, rz: 16, shearX: 0.10, shearZ: -0.16 },
    { x: 56, y: 28, z: 37, rx: 16, ry: 26, rz: 15, shearX: -0.06, shearZ: 0.08 },
  ];

  // Bright faceted metallic silver ore nodules (also anchor organic quartz pockets)
  const nodules = [
    { x: 46, y: 29, z: 64, rx: 5.8, ry: 5.8, rz: 4.8, metal: true },
    { x: 56, y: 20, z: 63, rx: 5.0, ry: 4.8, rz: 4.2, metal: true },
    { x: 35, y: 24, z: 58, rx: 4.8, ry: 5.0, rz: 4.2, metal: false },
    { x: 52, y: 42, z: 51, rx: 5.5, ry: 5.8, rz: 4.6, metal: true },
    { x: 65, y: 28, z: 53, rx: 4.8, ry: 4.8, rz: 4.2, metal: true },
    { x: 40, y: 38, z: 35, rx: 5.0, ry: 5.0, rz: 4.4, metal: false },
    { x: 59, y: 34, z: 33, rx: 4.8, ry: 4.8, rz: 4.0, metal: true },
  ];

  for (let y = 0; y <= 63; y += 1) {
    for (let z = 6; z <= SZ - 7; z += 1) {
      for (let x = 6; x <= SX - 7; x += 1) {
        let best = 999;
        const crag = (
          Math.sin(x * 0.22 - z * 0.15) * 0.09 +
          Math.cos(z * 0.24 + y * 0.18) * 0.07 +
          (Math.floor(z / 6) % 2 === 0 ? 0.02 : -0.02)
        );
        for (const lb of lobes) {
          const strata = Math.cos(y * 0.20 + lb.z * 0.11) * 0.06;
          const dx = ((x - lb.x) - (y - lb.y) * lb.shearX) / lb.rx + strata;
          const dy = (y - lb.y) / (lb.ry * 1.05);
          const dz = ((z - lb.z) - (y - lb.y) * lb.shearZ) / lb.rz;
          const l2 = Math.hypot(dx, dy, dz);
          const linf = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
          const d = l2 * 0.48 + linf * 0.52 + crag * 0.65;
          if (d < best) best = d;
        }
        if (best > 1.0) continue;

        // Organic broken quartz pockets & veinlets clustered around silver nodules
        let minNoduleD = 999;
        for (const nd of nodules) {
          const d = Math.hypot((x - nd.x) / (nd.rx * 2.1), (y - nd.y) / (nd.ry * 2.1), (z - nd.z) / (nd.rz * 2.5));
          if (d < minNoduleD) minNoduleD = d;
        }
        const warp = Math.sin(x * 0.24 - y * 0.18) * 0.22 + Math.cos(z * 0.26 + y * 0.16) * 0.20 + (hash3(x >> 1, y >> 1, z >> 1, 91) - 0.5) * 0.18;
        const veinNoise = Math.sin(x * 0.17 + z * 0.13 + warp * 3.0) * Math.cos(y * 0.16 - warp * 2.1);
        const isQuartz = (minNoduleD + warp * 0.38 < 0.80) || (veinNoise > 0.77 && y >= 6 && y <= 52);
        const isBaseSoil = y <= 2 && best > 0.82;

        if (isBaseSoil) {
          g.set(x, y, z, mixHex(0x3a322a, 0x4b4137, hash3(x, y, z, 19)), 'soil');
        } else if (isQuartz) {
          const h = hash3(x, y, z, 53);
          const col = mixHex(0xbcc4ce, paintQuartz(x, y, z), 0.45 + h * 0.45);
          g.set(x, y, z, col, 'ashlar');
        } else {
          const base = (Math.abs(x - cx) > Math.abs(z - cz)) ? paintSlateZY(x, y, z) : paintSlateXY(x, y, z);
          const col = mixHex(0x343c47, base, 0.55 + (y / 64) * 0.35);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  for (const nd of nodules) {
    for (let y = Math.floor(nd.y - nd.ry); y <= Math.ceil(nd.y + nd.ry); y += 1) {
      for (let z = Math.floor(nd.z - nd.rz); z <= Math.ceil(nd.z + nd.rz); z += 1) {
        for (let x = Math.floor(nd.x - nd.rx); x <= Math.ceil(nd.x + nd.rx); x += 1) {
          const dx = Math.abs(x - nd.x) / nd.rx;
          const dy = Math.abs(y - nd.y) / nd.ry;
          const dz = Math.abs(z - nd.z) / nd.rz;
          if (dx + dy + dz > 1.28) continue;
          const facet = (x >= nd.x ? 1 : 0) + (y >= nd.y ? 2 : 0) + (z >= nd.z ? 4 : 0);
          if (nd.metal) {
            const col = facet >= 5 ? 0xf2f6fc : facet >= 3 ? paintSilver(x, y, z) : 0xaab6c6;
            g.set(x, y, z, col, 'metal');
          } else {
            const col = facet >= 5 ? 0xcfd7e3 : facet >= 3 ? 0x9aa4b4 : 0x76808f;
            g.set(x, y, z, col, 'iron');
          }
        }
      }
    }
  }

  // Naturally clustered base scree stones & silver-flecked chips hugging the rock skirt
  const scree = [
    { x: 26, z: 62, r: 5.0, silver: false },
    { x: 37, z: 67, r: 4.0, silver: true },
    { x: 58, z: 66, r: 5.2, silver: false },
    { x: 69, z: 61, r: 4.2, silver: true },
    { x: 21, z: 42, r: 4.5, silver: false },
    { x: 76, z: 39, r: 4.8, silver: false },
    { x: 48, z: 18, r: 4.4, silver: true },
    { x: 36, z: 22, r: 3.8, silver: false },
  ];
  for (const sc of scree) {
    const h = Math.max(3, Math.round(sc.r * 0.85));
    for (let y = 0; y <= h; y += 1) {
      const shrink = 1 - (y / (h + 1)) * 0.45;
      for (let dz = -Math.ceil(sc.r); dz <= Math.ceil(sc.r); dz += 1) {
        for (let dx = -Math.ceil(sc.r); dx <= Math.ceil(sc.r); dx += 1) {
          if (Math.hypot(dx, dz) > sc.r * shrink) continue;
          if (sc.silver && y === h && hash3(sc.x + dx, y, sc.z + dz, 89) > 0.55) {
            g.set(sc.x + dx, y, sc.z + dz, 0xe1e8f2, 'metal');
          } else {
            g.set(sc.x + dx, y, sc.z + dz, y === h ? 0x5c6674 : 0x3b434e, 'stone');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : entryId;
  const g = buildGrid();
  return finish(id, g, ctx, { category: spec.category, voxelSizeMeters: VS });
}

export function buildVisual(idOrOpts = entryId, maybeOpts = {}) {
  return build(idOrOpts, maybeOpts);
}

export default {
  id: entryId,
  ...spec,
  build,
  buildVisual,
};
