/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/standalone/w8_atomic_c8_end_part_venomfog_plumeserpent.js
 * Wave S2W8D-AN03 Standalone Mastercraft Relic:
 * `c8_end_part_venomfog_plumeserpent` - Venomfog Plumeserpent Venom Sac.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c8_end_part_venomfog_plumeserpent';

const VS = 0.008;
const DIM_X = 76; // 0.608m wide
const DIM_Y = 64; // 0.512m tall (<= 256)
const DIM_Z = 76; // 0.608m deep

const CX = Math.floor(DIM_X / 2);
const CZ = Math.floor(DIM_Z / 2);

export const spec = Object.freeze({
  id: entryId,
  name: '飞蛇剧毒囊',
  nameEn: 'Venomfog Plumeserpent Venom Sac',
  lore: '石制标本盘上盘踞着翠绿与黑曜石色的半透明飞蛇毒囊，侧生弯刃獠牙状角刺与羽冠鳞片，散发幽绿毒雾微光。',
  category: 'relic',
  domain: 'endgame_parts',
  functionalSlotType: 'trophy_part',
  voxelSizeMeters: VS,
  widthM: Number((DIM_X * VS).toFixed(3)),
  heightM: Number((DIM_Y * VS).toFixed(3)),
  depthM: Number((DIM_Z * VS).toFixed(3)),
  tags: Object.freeze(['c8', 'endgame', 'relic', 'venom_sac', 'plumeserpent', 'w8', 'atomic']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sac_extract_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.42 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.24, z: 0.14 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.48 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'tray_label_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0, z: 0.22 }), yaw: -Math.PI * 0.75 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0.1, z: 0.22 }), yaw: -Math.PI * 0.75 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.28 }), yaw: Math.PI * 0.25 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'venom_sac_harvest',
      kind: 'resource',
      socket: 'sac_extract_front',
      at: Object.freeze([0, 0.24, 0.12]),
    }),
    Object.freeze({
      id: 'specimen_plate_clue',
      kind: 'clue',
      socket: 'tray_label_inspect',
      at: Object.freeze([0.2, 0.08, 0.22]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  slateDark: 0x3b3f45,
  slateMid: 0x565c64,
  slateRim: 0x717882,
  brass: 0xc59a3f,
  leatherPad: 0x4f3524,
  obsidianDark: 0x1d2326,
  obsidianMid: 0x2e393d,
  emeraldDeep: 0x1e6b4a,
  emeraldMid: 0x34a86e,
  emeraldGlow: 0x62f29b,
  fangIvory: 0xe6e0cf,
  fangTip: 0xc9be9f,
  plumeTeal: 0x3b968c,
  plumeGold: 0xd9c26b,
});

function buildGrid(lodLevel) {
  const hi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['stone', 'brass', 'scale', 'feather', 'glass', 'emissive_rune', 'leather'],
  });

  // 1. Octagonal carved stone specimen tray (grounded at y = 0..8)
  for (let dz = -34; dz <= 34; dz += 1) {
    for (let dx = -34; dx <= 34; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
      if (oct <= 32.5) {
        g.box(CX + dx, 0, CZ + dz, CX + dx, 4, CZ + dz, PALETTE.slateDark, 'stone');
        if (oct >= 27.5) {
          g.box(CX + dx, 5, CZ + dz, CX + dx, 8, CZ + dz, PALETTE.slateRim, 'stone');
        } else {
          g.box(CX + dx, 5, CZ + dz, CX + dx, 6, CZ + dz, PALETTE.leatherPad, 'leather');
        }
      }
    }
  }
  // Brass specimen trim lugs & front nameplate
  for (const [lx, lz] of [[30, 0], [-30, 0], [0, 30], [0, -30]]) {
    g.box(CX + lx - 3, 5, CZ + lz - 3, CX + lx + 3, 8, CZ + lz + 3, PALETTE.brass, 'brass');
  }
  g.box(CX + 10, 4, CZ + 26, CX + 22, 8, CZ + 30, PALETTE.brass, 'brass');

  // 2. Coiled obsidian-and-emerald venom gland core (y = 7..46)
  for (let dy = 0; dy <= 38; dy += 1) {
    const t = dy / 38;
    const rad = 10 + Math.sin(t * Math.PI) * 12;
    const wobbleX = Math.round(Math.sin(t * Math.PI * 2) * 3.5);
    const wobbleZ = Math.round(Math.cos(t * Math.PI * 1.5) * 2.5);
    const rMax = Math.ceil(rad);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          const x = CX + wobbleX + dx;
          const y = 7 + dy;
          const z = CZ + wobbleZ + dz;
          const ridge = ((dx + dy + dz) & 7) === 0;
          if (d >= rad - 2.2) {
            if (ridge || t < 0.25 || t > 0.85) {
              g.set(x, y, z, ridge ? PALETTE.obsidianMid : PALETTE.obsidianDark, 'scale');
            } else {
              g.set(x, y, z, (dx + dz) % 2 === 0 ? PALETTE.emeraldMid : PALETTE.emeraldDeep, 'glass');
            }
          } else if (hi && d <= rad - 5.5) {
            g.set(x, y, z, PALETTE.emeraldGlow, 'emissive_rune');
          } else {
            g.set(x, y, z, PALETTE.emeraldDeep, 'glass');
          }
        }
      }
    }
  }

  // 3. Curved fang-like ivory spurs cradling both sides of the gland
  for (const side of [-1, 1]) {
    const steps = hi ? 30 : 20;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const sx = Math.round(CX + side * (16 + Math.sin(t * Math.PI * 0.85) * 14));
      const sy = Math.round(8 + t * 42);
      const sz = Math.round(CZ + Math.sin(t * Math.PI) * 9);
      const r = Math.max(0, Math.round((1 - t) * 2.8));
      g.box(sx - r, sy - r, sz - r, sx + r, sy + r, sz + r, t > 0.72 ? PALETTE.fangTip : PALETTE.fangIvory, 'scale');
    }
  }

  // 4. Feathered plumeserpent crest scales fanning behind the gland
  const featherCount = hi ? 5 : 3;
  for (let i = 0; i < featherCount; i += 1) {
    const spread = (i - (featherCount - 1) / 2) * (hi ? 8 : 11);
    const len = 26 - Math.abs(spread) * 0.4;
    for (let k = 0; k <= len; k += 1) {
      const t = k / len;
      const fx = Math.round(CX + spread * (0.4 + t * 0.8));
      const fy = Math.round(32 + t * 28);
      const fz = Math.round(CZ - 12 - t * 10);
      const fCol = k > len * 0.7 ? PALETTE.plumeGold : (k % 3 === 0 ? PALETTE.emeraldMid : PALETTE.plumeTeal);
      g.box(fx - 1, fy, fz - 1, fx + 1, fy + 1, fz + 1, fCol, 'feather');
    }
  }

  // 5. Glowing emerald mist node at crown aperture (LOD0)
  if (hi) {
    g.box(CX - 2, 46, CZ - 2, CX + 2, 50, CZ + 2, PALETTE.emeraldGlow, 'emissive_rune');
  }

  return g;
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const safeCtx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const lodLevel = Number(safeCtx.lodLevel ?? safeCtx.lod ?? 0) >= 1 ? 1 : 0;
  const g = buildGrid(lodLevel);
  safeCtx.inspectGrid?.(g, 'root');
  const handle = buildCraftAssetHandle(resolvedId, g, { lodLevel });
  handle.spec = spec;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  return handle;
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
