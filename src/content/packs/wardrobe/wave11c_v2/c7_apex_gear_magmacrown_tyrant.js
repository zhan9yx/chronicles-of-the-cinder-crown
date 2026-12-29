/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_apex_gear_magmacrown_tyrant.js
 * Wave-27C Hero Wearable v3 Handcrafted Headwear (L3, mountSlot: hat):
 * Magmacrown Tyrant Greatcrown.
 * Towering jagged volcanic forged-metal and obsidian-scale tyrant crown bristling with
 * flared spires and glowing magma emissive rune veins.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const CROWN_ID = 'c7_apex_gear_magmacrown_tyrant';
const VOX = 0.01;
const MARGIN_M = 0.038;
const CROWN_MATS = Object.freeze(['forged_metal', 'iron', 'emissive_rune', 'scale']);
const KEEP_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const MAGMA_V7_META = Object.freeze({
  hairCoexistenceTier: 'OPEN_CROWN',
  organCutouts: Object.freeze(['horns']),
  hornReliefScale: 0.96,
  yLiftOffsetV: -0.85,
  v7Tier3Polished: true,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CROWN_ID,
  entryId: CROWN_ID,
  label: 'Magmacrown Tyrant Crown',
  labelZh: '熔冕暴君烈焰皇冠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: MARGIN_M,
  clearanceM: MARGIN_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HAIR_TOP']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP_MASK,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  hairCoexistence: 'hair.under_hat',
  v7Meta: MAGMA_V7_META,
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function magmaPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const obs = normalizeHexNumber(s.primary, 0x262027);
  const iron = normalizeHexNumber(s.secondary, 0x453b40);
  const lava = normalizeHexNumber(s.accent, 0xff6a1f);
  const bronze = normalizeHexNumber(s.metal, 0xd49635);
  return {
    primary: hexNumberToString(obs),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(lava),
    metal: hexNumberToString(bronze),
    tones: {
      obs,
      obsHi: scaleLinearHex(obs, 1.35),
      iron,
      ironRim: scaleLinearHex(iron, 1.26),
      bronze,
      bronzeDark: scaleLinearHex(bronze, 0.72),
      lava,
      lavaCore: scaleLinearHex(lava, 1.34),
      lavaEmber: scaleLinearHex(lava, 0.76),
    },
  };
}

function emberShift(hex, i, y, d) {
  const k = Math.abs((i * 7 + y * 13 + d * 29) % 6);
  const mult = [0.90, 0.96, 1.00, 1.04, 1.08, 1.12][k];
  return scaleLinearHex(hex, mult);
}

function forgeCrownVoxels(opts) {
  const pal = magmaPalette(opts);
  const t = pal.tones;
  const cx = -0.5;
  const cz = -1.0;
  const out = new Map();

  const emit = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    out.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Circlet ring + 8 flared tyrant spires strictly clearing HeroBody head (rxIn=11.4, rzIn=13.5)
  const samples = 96;
  for (let i = 0; i < samples; i += 1) {
    const ang = (i / samples) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const frontFace = sa > 0.78;
    const sideHorn = Math.abs(ca) > 0.85 && Math.abs(sa) < 0.35;
    let spireH = 0;
    const mod12 = i % 12;
    if (mod12 === 0) {
      spireH = frontFace ? 17 : (sideHorn ? 14 : 11);
    } else if (mod12 === 1 || mod12 === 11) {
      spireH = frontFace ? 11 : (sideHorn ? 9 : 7);
    } else if (mod12 === 6) {
      spireH = 5;
    } else if (mod12 === 5 || mod12 === 7) {
      spireH = 3;
    }
    const maxY = 183 + spireH;
    for (let y = 174; y <= maxY; y += 1) {
      const flare = (y - 174) * 0.16;
      const rx = 11.9 + flare;
      const rz = 14.1 + flare;
      const isSpireButtress = (mod12 === 0 || mod12 === 1 || mod12 === 11) && y <= 188;
      const thick = (y <= 182 || isSpireButtress) ? 2 : 1;
      for (let d = 0; d < thick; d += 1) {
        const px = Math.round(cx + ca * (rx + d));
        const pz = Math.round(cz + sa * (rz + d));
        const isLavaTip = spireH >= 9 && y >= maxY - 3;
        const isRuneVein = (mod12 === 0 && y >= 176 && y <= maxY - 1 && d === thick - 1)
          || (y === 178 && i % 6 === 0 && d === thick - 1);
        const isLowerRim = y <= 176;
        if (isLavaTip || isRuneVein) {
          const base = y >= maxY - 1 ? t.lavaCore : (y === 178 ? t.lava : t.lavaEmber);
          emit(px, y, pz, emberShift(base, i, y, d), 'emissive_rune');
        } else if (isLowerRim) {
          emit(px, y, pz, emberShift(y === 174 ? t.iron : t.bronze, i, y, d), y === 174 ? 'iron' : 'forged_metal');
        } else if (y <= 182 && d === thick - 1) {
          emit(px, y, pz, emberShift(t.obs, i, y, d), 'scale');
        } else {
          emit(px, y, pz, emberShift(y > 188 ? t.obsHi : t.ironRim, i, y, d), 'forged_metal');
        }
      }
    }
  }

  // Front obsidian & glowing magma diadem crest jewel
  for (let dy = -2; dy <= 3; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) > 3) continue;
      const px = Math.round(cx + dx);
      const py = 179 + dy;
      const pz = Math.round(cz + 15.6);
      const inner = Math.abs(dx) <= 1 && dy >= 0 && dy <= 2;
      emit(px, py, pz, emberShift(inner ? t.lavaCore : t.bronzeDark, dx, py, dy), inner ? 'emissive_rune' : 'forged_metal');
      emit(px, py, pz - 1, emberShift(t.obs, dx, py, dy), 'scale');
    }
  }

  return { voxels: Array.from(out.values()), palette: pal };
}

function toGrid(voxels, coarse) {
  const step = coarse ? 2 : 1;
  const seen = new Set();
  const list = [];
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    const bx = Math.floor(v.x / step);
    const by = Math.floor(v.y / step);
    const bz = Math.floor(v.z / step);
    const key = `${bx}|${by}|${bz}`;
    if (seen.has(key)) continue;
    seen.add(key);
    list.push({ bx, by, bz, color: v.color, material: v.material });
    if (bx < minX) minX = bx;
    if (bx > maxX) maxX = bx;
    if (by < minY) minY = by;
    if (by > maxY) maxY = by;
    if (bz < minZ) minZ = bz;
    if (bz > maxZ) maxZ = bz;
  }
  const grid = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: VOX * step,
    materialKeys: CROWN_MATS,
  });
  for (const item of list) {
    const idx = CROWN_MATS.indexOf(item.material) + 1;
    grid.set(item.bx - minX + 1, item.by - minY + 1, item.bz - minZ + 1, item.color, idx || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, palette } = forgeCrownVoxels(opts);
  const wearable = {
    id: CROWN_ID,
    name: CROWN_ID,
    voxelSizeMeters: VOX,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 3,
    occludesBodyRegions: [],
    v7Meta: MAGMA_V7_META,
    wearableParts: [{ bone: 'head', voxels }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lod = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = toGrid(voxels, lod === 1);
  const handle = buildCraftAssetHandle(CROWN_ID, grid, {
    lodLevel: lod,
    id: CROWN_ID,
    entryId: CROWN_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: MARGIN_M,
    clearanceM: MARGIN_M,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: CROWN_MATS,
    dyePalette: palette,
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
