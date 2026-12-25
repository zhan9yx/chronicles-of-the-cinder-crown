/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hum_coachman_oilskin_cape.js
 * Wave-27E Hero Wearable v3 Cloak (L4): Human Coachman Oilskin Cape.
 * Classic triple-tiered buttoned waxed oilskin storm greatcape built for heavy rain.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const COC_ID = 'c11_wda_hum_coachman_oilskin_cape';
const SCALE = 0.01;
const OIL_MATS = Object.freeze(['silk', 'fabric', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COC_ID,
  entryId: COC_ID,
  label: 'Coachman Oilskin Storm Cape',
  labelZh: '车夫油布三叠雨披',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  voxelSizeMeters: SCALE,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'silk',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/wave11c_v2/c11_wda_hum_coachman_oilskin_cape.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function lum(hex, f) {
  return (
    (Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * f))) << 16) |
    (Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * f))) << 8) |
    Math.min(255, Math.max(0, Math.round((hex & 255) * f)))
  );
}

function assembleOilskinVoxels(oilHex, trimHex, brassHex) {
  const oilTones = [
    lum(oilHex, 1.24),
    lum(oilHex, 1.12),
    lum(oilHex, 1.02),
    oilHex,
    lum(oilHex, 0.86),
    lum(oilHex, 0.72),
  ];
  const trimTones = [lum(trimHex, 1.22), lum(trimHex, 1.08), trimHex, lum(trimHex, 0.80)];
  const brassTones = [lum(brassHex, 1.16), lum(brassHex, 1.04), brassHex, lum(brassHex, 0.76)];
  const dict = new Map();

  const write = (x, y, z, color, material, region, isCloth) => {
    const row = { x, y, z, color, material, bone: 'chest', region };
    if (isCloth) row.cloth = true;
    dict.set(`${x},${y},${z}`, row);
  };

  // High storm stand-up collar & shoulder cap (y 149..153)
  for (let y = 149; y <= 153; y += 1) {
    const maxZ = y >= 151 ? -8 : 11;
    const minW = y >= 152 ? -9 : -15;
    const maxW = y >= 152 ? 8 : 14;
    const rx = 14.5 - (y - 149) * 0.8;
    const rz = 12.2;
    for (let x = minW; x <= maxW; x += 1) {
      const ax = Math.abs(x + 0.5);
      for (let z = -14; z <= maxZ; z += 1) {
        if (z > -8 && z < 4 && ax < 7.4) continue;
        if (y === 149 && z > -12 && z < 11) continue;
        if (y >= 151 && z < -13 && ax > 9.5) continue;
        if (z > -3 && ((ax / rx) ** 2 + ((z + 1) / rz) ** 2) > 1.0) continue;
        const seam = Math.abs(Math.floor(x / 3) + y) % 5;
        if (y === 153 || (y === 150 && ax >= 12.2)) {
          write(x, y, z, trimTones[seam % trimTones.length], 'fabric', z > 0 ? 'CHEST' : 'BACK', false);
        } else {
          write(x, y, z, oilTones[seam], 'silk', z > 0 ? 'CHEST' : 'BACK', false);
        }
      }
    }
  }

  // Front double-breasted buttoned throat placket (y 140..149, z 11..12)
  for (let y = 140; y <= 149; y += 1) {
    const half = y >= 146 ? 7 : 5;
    for (let x = -half; x < half; x += 1) {
      const ax = Math.abs(x + 0.5);
      const isBtn = (y === 142 || y === 145 || y === 148) && (ax >= 1.5 && ax <= 2.6);
      const isTrim = y === 140 || ax >= half - 1;
      if (isBtn) {
        write(x, y, 11, brassTones[0], 'brass', 'CHEST', false);
        write(x, y, 12, brassTones[1], 'brass', 'CHEST', false);
      } else if (isTrim) {
        write(x, y, 11, trimTones[Math.abs(x + y) % trimTones.length], 'fabric', 'CHEST', false);
      } else {
        write(x, y, 11, oilTones[Math.abs(x + y) % oilTones.length], 'silk', 'CHEST', false);
      }
    }
  }

  // Rigid back yoke bridging cleanly from z=-12 to z=-14 (y 136..149)
  for (let y = 136; y <= 149; y += 1) {
    for (let x = -16; x <= 15; x += 1) {
      const ax = Math.abs(x + 0.5);
      if (ax > 14.5 + (149 - y) * 0.12) continue;
      for (let z = -14; z <= -12; z += 1) {
        const isEdge = y === 136 || y === 149;
        const k = Math.abs(Math.floor(x / 4) + Math.floor(y / 3)) % 5;
        write(
          x, y, z,
          isEdge ? trimTones[k % trimTones.length] : oilTones[k],
          isEdge ? 'fabric' : 'silk',
          'BACK',
          z <= -14 && y <= 146,
        );
      }
    }
  }

  // Main long storm greatcape body (y 64..146, cloth: true, z <= -14)
  for (let y = 64; y <= 146; y += 1) {
    const f = (146 - y) / 82;
    const halfW = 15.0 + f * 7.2;
    const zBase = -14.0 - f * 5.2;
    for (let x = -23; x <= 22; x += 1) {
      const dx = x + 0.5;
      const ax = Math.abs(dx);
      if (ax > halfW) continue;
      const arch = Math.cos((dx / halfW) * Math.PI * 0.5) * 1.4;
      const z = Math.min(-14, Math.round(zBase - arch * 0.4));
      const zInner = Math.min(-14, z + 1);
      const shade = Math.abs(Math.floor((x + 24) / 3) + Math.floor(y / 5)) % 5;
      const isBottomBorder = y <= 67;
      const isSideBorder = ax >= halfW - 1.2;
      const isVentPiping = ax <= 0.8 && y <= 92;
      const col = (isBottomBorder || isSideBorder || isVentPiping) ? trimTones[shade % trimTones.length] : oilTones[shade];
      const mat = (isBottomBorder || isSideBorder || isVentPiping) ? 'fabric' : 'silk';
      write(x, y, z, col, mat, 'BACK', true);
      if (zInner !== z) {
        write(x, y, zInner, col, mat, 'BACK', true);
      }
      // Guarantee 6-connected weld at top edge directly into rigid back yoke (z=-14)
      if (y >= 145) {
        write(x, y, -14, trimTones[shade % trimTones.length], 'fabric', 'BACK', false);
      }
    }
  }

  // Two distinct stepped rain-shedding coachman capelet tiers overlapping the main drape
  const rainTiers = [
    { top: 146, bot: 132, w0: 15.5, w1: 18.0, zOff: -1.6 },
    { top: 134, bot: 118, w0: 16.5, w1: 19.6, zOff: -2.4 },
  ];
  for (const rt of rainTiers) {
    for (let y = rt.bot; y <= rt.top; y += 1) {
      const p = (rt.top - y) / (rt.top - rt.bot);
      const halfW = rt.w0 + p * (rt.w1 - rt.w0);
      const baseZ = -14.0 - ((146 - y) / 82) * 5.2 + rt.zOff;
      for (let x = -21; x <= 20; x += 1) {
        const ax = Math.abs(x + 0.5);
        if (ax > halfW) continue;
        const z = Math.min(-14, Math.round(baseZ));
        const zAnchor = Math.min(-14, Math.round(baseZ - rt.zOff));
        const isTopJoin = y >= rt.top - 1;
        const b = Math.abs(Math.floor((x + 22) / 3) + Math.floor(y / 3)) % 5;
        const isTrim = y <= rt.bot + 1 || ax >= halfW - 1.2;
        const isRivet = y === rt.bot + 2 && (Math.abs(x) === 5 || Math.abs(x) === 11);
        const zStart = isTopJoin ? Math.min(z, zAnchor) : z;
        const zEnd = isTopJoin ? Math.max(z, zAnchor) : Math.min(-14, z + 1);
        for (let zz = zStart; zz <= zEnd; zz += 1) {
          if (isRivet && zz === z) {
            write(x, y, zz, brassTones[b % brassTones.length], 'brass', 'BACK', true);
          } else if (isTrim) {
            write(x, y, zz, trimTones[b % trimTones.length], 'fabric', 'BACK', true);
          } else {
            write(x, y, zz, oilTones[b], 'silk', 'BACK', true);
          }
        }
      }
    }
  }

  return [...dict.values()];
}

function buildGrid(voxels, matList, lodLevel) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const s = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((hiX - loX + 1) / s) + 2,
    Math.ceil((hiY - loY + 1) / s) + 2,
    Math.ceil((hiZ - loZ + 1) / s) + 2,
    { voxelSizeMeters: SCALE * s, materialKeys: matList },
  );
  const mMap = new Map(matList.map((k, i) => [k, i + 1]));
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - loX) / s) + 1,
      Math.floor((v.y - loY) / s) + 1,
      Math.floor((v.z - loZ) / s) + 1,
      v.color,
      mMap.get(v.material) || 1,
    );
  }
  g.pruneFloatingVoxels();
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const oil = normalizeHexNumber(s.primary, 0x262e36);
  const trim = normalizeHexNumber(s.secondary, 0x4b3b2c);
  const brass = normalizeHexNumber(s.metal, 0xc7a04a);
  const dyePalette = {
    primary: hexNumberToString(oil),
    secondary: hexNumberToString(trim),
    metal: hexNumberToString(brass),
  };

  const voxels = assembleOilskinVoxels(oil, trim, brass);
  const wearable = {
    id: COC_ID,
    name: COC_ID,
    voxelSizeMeters: SCALE,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (opts.mode === 'wearable') return wearable;

  const grid = buildGrid(voxels, OIL_MATS, lod);
  const handle = buildCraftAssetHandle(COC_ID, grid, {
    lodLevel: lod,
    id: COC_ID,
    entryId: COC_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlot: 'cape',
    mountSlots: ['cape'],
    layer: 4,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY },
  });
  const stats = {
    ...handle.stats,
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? OIL_MATS.length,
  };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: OIL_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
