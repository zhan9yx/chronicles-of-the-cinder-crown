/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_elf_herb_gauze_mantle.js
 * Wave-27E Hero Wearable v3 Cloak (L4): Elf Herb-Gauze Mantle.
 * Long slender sage-silk forest mantle with scalloped leaf hem and forged leaf clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const EHG_ID = 'c11_wda_elf_herb_gauze_mantle';
const VS = 0.01;
const MATS = Object.freeze(['silk', 'fabric', 'forged_metal']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: EHG_ID,
  entryId: EHG_ID,
  label: 'Elf Herb-Gauze Mantle',
  labelZh: '精灵草药薄纱长披',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  voxelSizeMeters: VS,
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
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/wave11c_v2/c11_wda_elf_herb_gauze_mantle.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeHex(baseHex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((baseHex >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((baseHex >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((baseHex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function buildPaletteStops(primaryHex, mossHex, claspHex) {
  return {
    gauze: [
      shadeHex(primaryHex, 1.12),
      shadeHex(primaryHex, 1.03),
      primaryHex,
      shadeHex(primaryHex, 0.90),
      shadeHex(primaryHex, 0.80),
    ],
    vein: [
      shadeHex(mossHex, 1.18),
      mossHex,
      shadeHex(mossHex, 0.84),
      shadeHex(mossHex, 0.72),
    ],
    trim: [
      shadeHex(primaryHex, 0.68),
      shadeHex(mossHex, 0.95),
      shadeHex(mossHex, 0.76),
    ],
    clasp: [
      shadeHex(claspHex, 1.08),
      claspHex,
      shadeHex(claspHex, 0.82),
    ],
  };
}

function leafMantleVoxels(stops) {
  const store = new Map();
  const put = (x, y, z, color, material, region, cloth = false) => {
    const key = `${x},${y},${z}`;
    const entry = { x, y, z, color, material, bone: 'chest', region };
    if (cloth) entry.cloth = true;
    store.set(key, entry);
  };

  // Curved gently sloping elven shoulder yoke & collar framing neck organically
  for (let z = -14; z <= 11; z += 1) {
    const zt = (z + 14) / 25;
    const yBase = Math.round(150 - Math.pow(zt, 1.35) * 4.5);
    const outerX = Math.round(14.0 - zt * 3.8);
    const innerX = z <= -8 ? 0 : (z >= 6 ? 4 : 7.5);
    for (let x = -outerX; x <= outerX; x += 1) {
      const distX = Math.abs(x + 0.5);
      if (z > -8 && z < 6 && distX < innerX) continue;
      if (z > -4 && ((distX / outerX) ** 2 + ((z + 1) / 13.0) ** 2) > 1.0) continue;
      const block = (Math.floor((x + 20) / 3) + Math.floor(yBase / 2) + Math.floor((z + 20) / 2)) % 4;
      const isEdge = distX >= outerX - 1.5 || z === 11;
      const col = isEdge ? stops.vein[block % stops.vein.length] : stops.gauze[block % stops.gauze.length];
      put(x, yBase, z, col, isEdge ? 'fabric' : 'silk', z < -2 ? 'BACK' : 'CHEST', false);
      put(x, yBase - 1, z, stops.gauze[Math.min(stops.gauze.length - 1, (block % 3) + 1)], 'silk', z < -2 ? 'BACK' : 'CHEST', false);
      if (z <= -9 && distX <= 10.2) {
        put(x, yBase + 1, z, stops.vein[block % stops.vein.length], 'fabric', 'BACK', false);
        put(x, yBase + 2, z, stops.vein[block % stops.vein.length], 'fabric', 'BACK', false);
      }
    }
  }

  // Front breastbone leaf-brooch clasp and delicate tie-ribbons (y 142..149, z 11..12)
  for (let y = 142; y <= 149; y += 1) {
    const span = y >= 146 ? 6 : (y >= 144 ? 4 : 2);
    for (let x = -span; x <= span - 1; x += 1) {
      const distX = Math.abs(x + 0.5);
      const isBrooch = y >= 143 && y <= 147 && distX <= 2.5;
      if (isBrooch) {
        const bIdx = (Math.abs(x) + y) % stops.clasp.length;
        put(x, y, 11, stops.clasp[bIdx], 'forged_metal', 'CHEST', false);
        if (distX <= 1.5 && y >= 144 && y <= 146) {
          put(x, y, 12, stops.clasp[0], 'forged_metal', 'CHEST', false);
        }
      } else if (y >= 147 || distX <= 3.5) {
        const tIdx = Math.abs(x + y) % stops.trim.length;
        put(x, y, 11, stops.trim[tIdx], 'fabric', 'CHEST', false);
      }
    }
  }

  // Connective back shoulder yoke down to z=-14 at y=136..149 (rigid bridge)
  for (let y = 136; y <= 149; y += 1) {
    const frac = (149 - y) / 13;
    const halfW = 13.5 + frac * 1.5;
    for (let x = -15; x <= 14; x += 1) {
      const distX = Math.abs(x + 0.5);
      if (distX > halfW) continue;
      for (let z = -14; z <= -12; z += 1) {
        const isPiping = y >= 147 || distX >= halfW - 1.5;
        const idx = (Math.floor((x + 20) / 3) + Math.floor(y / 3)) % 4;
        const col = isPiping ? stops.vein[idx % stops.vein.length] : stops.gauze[idx % stops.gauze.length];
        put(x, y, z, col, isPiping ? 'fabric' : 'silk', 'BACK', z <= -14 && y <= 147);
      }
    }
  }

  // Flowing rear gauze leaf-mantle drape (cloth: true, z <= -14)
  for (let y = 44; y <= 147; y += 1) {
    const t = (147 - y) / 103;
    // Slender waist pinch tapering outward to a graceful pointed leaf-hem
    const waistPinch = Math.sin(t * Math.PI * 1.15) * 1.6;
    const halfW = 14.5 - waistPinch + Math.pow(t, 1.35) * 6.5;
    const zBase = -14.8 - Math.pow(t, 0.85) * 8.2;
    for (let x = -22; x <= 21; x += 1) {
      const dx = x + 0.5;
      const adx = Math.abs(dx);
      if (adx > halfW) continue;
      // Five scalloped leaf-tip lobes at bottom hem (center tip reaches y=44)
      const lobePhase = Math.abs(Math.sin(dx * 0.24));
      const leafTipCut = 44 + Math.round(lobePhase * 9 + (adx / halfW) * 11);
      if (y < leafTipCut) continue;

      const pleat = Math.sin(dx * 0.52 + t * 0.6) * (0.7 + t * 0.9);
      const zCenter = Math.round(zBase + pleat);
      const zSafe = Math.min(-14, zCenter);
      const thick = 2;
      for (let dz = 0; dz < thick; dz += 1) {
        const z = zSafe - dz;
        const isMidrib = adx <= 1.2 && y >= 50;
        const isVein = Math.abs((Math.abs(y - 118) - adx * 2.1) % 18) < 1.3 && adx < halfW - 1.5;
        const isHemEdge = y <= leafTipCut + 2 || adx >= halfW - 1.4;
        const shadeBand = Math.floor((x + 24) / 3) + Math.floor(y / 4);
        if (isMidrib) {
          put(x, y, z, stops.vein[Math.abs(shadeBand) % stops.vein.length], 'fabric', 'BACK', true);
        } else if (isHemEdge || isVein) {
          put(x, y, z, stops.trim[Math.abs(shadeBand) % stops.trim.length], 'fabric', 'BACK', true);
        } else {
          const pleatShift = pleat > 0.35 ? 0 : (pleat < -0.35 ? 4 : 2);
          const gIdx = Math.min(stops.gauze.length - 1, (Math.abs(shadeBand) % 2) + Math.max(0, pleatShift - 1));
          put(x, y, z, stops.gauze[gIdx], 'silk', 'BACK', true);
        }
      }
    }
  }

  return [...store.values()];
}

function fillGridFromVoxels(voxels, matList, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const scale = lodLevel >= 1 ? 2 : 1;
  const w = Math.ceil((maxX - minX + 1) / scale) + 2;
  const h = Math.ceil((maxY - minY + 1) / scale) + 2;
  const d = Math.ceil((maxZ - minZ + 1) / scale) + 2;
  const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VS * scale, materialKeys: matList });
  const matIdx = new Map(matList.map((m, i) => [m, i + 1]));
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / scale) + 1;
    const gy = Math.floor((v.y - minY) / scale) + 1;
    const gz = Math.floor((v.z - minZ) / scale) + 1;
    grid.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
  }
  grid.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lod = cfg.lodLevel ?? cfg.lod ?? 0;
  const rawDye = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const sageHex = normalizeHexNumber(rawDye.primary, 0x5c8c6c);
  const mossHex = normalizeHexNumber(rawDye.secondary, 0x2f5439);
  const claspHex = normalizeHexNumber(rawDye.metal, 0xcbd8e6);
  const dyePalette = {
    primary: hexNumberToString(sageHex),
    secondary: hexNumberToString(mossHex),
    accent: hexNumberToString(claspHex),
    metal: hexNumberToString(claspHex),
  };

  const stops = buildPaletteStops(sageHex, mossHex, claspHex);
  const voxels = leafMantleVoxels(stops);

  const wearable = {
    id: EHG_ID,
    name: EHG_ID,
    voxelSizeMeters: VS,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (cfg.mode === 'wearable') return wearable;

  const grid = fillGridFromVoxels(voxels, MATS, lod);
  const handle = buildCraftAssetHandle(EHG_ID, grid, {
    lodLevel: lod,
    id: EHG_ID,
    entryId: EHG_ID,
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
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length,
  };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
