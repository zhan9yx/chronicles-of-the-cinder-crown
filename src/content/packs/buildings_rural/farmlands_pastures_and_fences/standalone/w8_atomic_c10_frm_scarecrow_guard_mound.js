/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w8_atomic_c10_frm_scarecrow_guard_mound.js
 * Wave S2W8D-AN05 Standalone Mastercraft Prop:
 * `c10_frm_scarecrow_guard_mound` - Scarecrow Guard Mound.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c10_frm_scarecrow_guard_mound';

const VS = 0.02;
const DIM_X = 72;  // 1.44m wide
const DIM_Y = 124; // 2.48m tall (<= 256)
const DIM_Z = 64;  // 1.28m deep

const CX = Math.floor(DIM_X / 2);
const CZ = Math.floor(DIM_Z / 2);

export const spec = Object.freeze({
  id: entryId,
  name: '稻草人土台',
  nameEn: 'Scarecrow Guard Mound',
  lore: '田边堆石培土的矮丘上斜立木十字稻草人，身披补丁靛蓝布衣、腰系皮带，头戴宽檐草帽，横臂停栖一只黑羽乌鸦。',
  category: 'prop',
  domain: 'rural_farmland',
  functionalSlotType: 'field_scarecrow',
  voxelSizeMeters: VS,
  widthM: Number((DIM_X * VS).toFixed(3)),
  heightM: Number((DIM_Y * VS).toFixed(3)),
  depthM: Number((DIM_Z * VS).toFixed(3)),
  tags: Object.freeze(['c10', 'rural', 'farm', 'scarecrow', 'mound', 'w8', 'atomic']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'scarecrow_front_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.28, z: 0.24 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'scarecrow_hat_mount',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.62 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.04, y: 1.72, z: 0.12 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0.68 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'scarecrow_clue_inspect',
      kind: 'clue',
      socket: 'scarecrow_front_inspect',
      at: Object.freeze([0, 1.28, 0.16]),
    }),
    Object.freeze({
      id: 'scarecrow_apparel_display',
      kind: 'display',
      socket: 'scarecrow_hat_mount',
      accepts: Object.freeze(['hat', 'cloak', 'crown', 'pouch', 'lantern_small', 'herb_bundle']),
      clearanceM: Object.freeze([0.4, 0.4, 0.4]),
      at: Object.freeze([0.04, 1.72, 0.08]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  soilDark: 0x453221,
  soilMid: 0x63482f,
  stoneDark: 0x5c6066,
  stoneLight: 0x878b91,
  timberDark: 0x4f351f,
  timberMid: 0x735030,
  indigoDark: 0x263859,
  indigoMid: 0x35507a,
  patchTan: 0xb08d63,
  beltLeather: 0x3d2415,
  burlapHead: 0xb89b72,
  burlapShade: 0x8f7552,
  strawGold: 0xd4ae4f,
  strawBright: 0xe6cb73,
  crowBlack: 0x1e2024,
  crowBeak: 0x4f545c,
});

function buildGrid(lodLevel) {
  const hi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['soil', 'stone', 'timber', 'fabric', 'thatch', 'leather', 'feather'],
  });

  // 1. Grounded earth-and-stone mound (y = 0..16)
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -30; dx <= 30; dx += 1) {
      const d = Math.hypot(dx / 29, dz / 26);
      if (d <= 0.96) {
        const h = Math.round(Math.pow(1 - d, 0.72) * 15);
        g.box(CX + dx, 0, CZ + dz, CX + dx, h, CZ + dz,
          (dx + dz) % 3 === 0 ? PALETTE.soilDark : PALETTE.soilMid, 'soil');
        if (d > 0.62 && d < 0.88 && ((dx * 5 + dz * 7) & 7) < 3) {
          g.box(CX + dx, 0, CZ + dz, CX + dx, h + 1, CZ + dz,
            (dx % 2 === 0) ? PALETTE.stoneDark : PALETTE.stoneLight, 'stone');
        }
      }
    }
  }

  // 2. Tilted wooden cross-post (y = 10..98)
  for (let y = 10; y <= 98; y += 1) {
    const leanX = Math.round(((y - 10) / 88) * 3);
    g.box(CX + leanX - 2, y, CZ - 2, CX + leanX + 2, y, CZ + 2,
      y % 6 === 0 ? PALETTE.timberDark : PALETTE.timberMid, 'timber');
  }
  // Horizontal arm crossbar (y = 70..73)
  g.box(CX - 25, 70, CZ - 1, CX + 29, 73, CZ + 2, PALETTE.timberDark, 'timber');

  // 3. Patched indigo tunic & hanging sleeves (y = 40..78)
  for (let y = 40; y <= 76; y += 1) {
    const flare = y < 56 ? Math.round((56 - y) * 0.25) : 0;
    const leanX = Math.round(((y - 10) / 88) * 3);
    const hw = 9 + flare;
    const hd = 6 + (y < 52 ? 1 : 0);
    g.box(CX + leanX - hw, y, CZ - hd, CX + leanX + hw, y, CZ + hd,
      ((y >> 2) & 1) === 0 ? PALETTE.indigoMid : PALETTE.indigoDark, 'fabric');
  }
  // Tan fabric patch on chest
  g.box(CX - 4, 58, CZ + 6, CX + 3, 66, CZ + 7, PALETTE.patchTan, 'fabric');
  // Leather belt
  g.box(CX - 10, 52, CZ - 7, CX + 13, 55, CZ + 7, PALETTE.beltLeather, 'leather');
  // Indigo sleeves along crossbar
  g.box(CX - 22, 66, CZ - 4, CX - 6, 75, CZ + 4, PALETTE.indigoDark, 'fabric');
  g.box(CX + 10, 66, CZ - 4, CX + 26, 75, CZ + 4, PALETTE.indigoMid, 'fabric');
  // Straw tufts protruding from sleeves and tunic hem
  for (const sx of [-24, -23, 27, 28]) {
    g.box(CX + sx, 68, CZ - 2, CX + sx, 74, CZ + 2, PALETTE.strawGold, 'thatch');
  }
  if (hi) {
    for (let sx = -10; sx <= 12; sx += 4) {
      g.box(CX + sx, 36, CZ - 5, CX + sx + 1, 39, CZ + 5, PALETTE.strawBright, 'thatch');
    }
  }

  // 4. Stuffed burlap head (y = 78..95)
  const hx = CX + 3;
  for (let dy = -8; dy <= 8; dy += 1) {
    const r = Math.max(2, Math.round(Math.sqrt(Math.max(0, 64 - dy * dy * 0.85))));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(hx + dx, 86 + dy, CZ + dz, (dy < -4 || dx < -4) ? PALETTE.burlapShade : PALETTE.burlapHead, 'fabric');
        }
      }
    }
  }

  // 5. Wide-brim conical straw hat (y = 92..116)
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 17.5) {
        g.box(hx + dx, 92, CZ + dz, hx + dx, 94, CZ + dz,
          (dx + dz) % 3 === 0 ? PALETTE.strawBright : PALETTE.strawGold, 'thatch');
      }
      if (d <= 10.5) {
        const coneH = Math.round((1 - d / 11) * 18);
        g.box(hx + dx, 95, CZ + dz, hx + dx, 95 + coneH, CZ + dz,
          coneH > 10 ? PALETTE.strawBright : PALETTE.strawGold, 'thatch');
      }
    }
  }

  // 6. Perched black-feathered crow on right arm (x = CX + 22, y = 76..86)
  const cxCrow = CX + 21;
  g.box(cxCrow - 3, 76, CZ - 2, cxCrow + 3, 81, CZ + 2, PALETTE.crowBlack, 'feather');
  g.box(cxCrow + 1, 82, CZ - 2, cxCrow + 4, 85, CZ + 2, PALETTE.crowBlack, 'feather');
  g.box(cxCrow + 5, 83, CZ, cxCrow + 7, 84, CZ, PALETTE.crowBeak, 'feather');
  if (hi) {
    g.box(cxCrow - 6, 75, CZ - 1, cxCrow - 3, 78, CZ + 1, PALETTE.crowBlack, 'feather');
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
