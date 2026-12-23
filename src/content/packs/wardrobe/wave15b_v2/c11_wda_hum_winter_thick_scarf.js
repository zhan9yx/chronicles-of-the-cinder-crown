/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wda_hum_winter_thick_scarf.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L3): Winter Thick Scarf.
 * Chunky cable-knit rust-red, oatmeal-cream, and ochre striped scarf coiled around collar
 * and shoulders with fringed front and back tails.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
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

const SCARF_ID = 'c11_wda_hum_winter_thick_scarf';
const CELL_M = 0.01;
const MAT_KEYS = Object.freeze(['fabric', 'fur']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SCARF_ID,
  entryId: SCARF_ID,
  label: 'Winter Thick Scarf',
  labelZh: '冬日厚织围巾',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'neck']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function knitShade(base, x, y, z) {
  const hash = ((((x >> 1) * 2654435761) ^ ((y >> 1) * 1597334677) ^ ((z >> 1) * 3812015801)) >>> 0) % 6;
  return scaleLinearHex(base, 0.9 + hash * 0.04) & 0xffffff;
}

function scarfPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const rust = normalizeHexNumber(dp.primary, 0x9c452f);
  const cream = normalizeHexNumber(dp.secondary, 0xdfd6c3);
  const ochre = normalizeHexNumber(dp.accent, 0xc78942);
  return {
    primary: hexNumberToString(rust),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(ochre),
    raw: {
      rust,
      rustDeep: scaleLinearHex(rust, 0.7),
      cream,
      ochre,
    },
  };
}

function synthesizeScarf(options = {}) {
  const pal = scarfPalette(options);
  const map = new Map();

  const stamp = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const cx = -0.5;
  const cz = -2.0;

  // Plush multi-coil knit collar draped across upper collarbone and neck (y=145..155)
  for (let y = 145; y <= 155; y += 1) {
    let rx = 18.8;
    let rz = 12.2;
    let czY = -1.8;
    if (y <= 147) {
      const g = (y - 145) / 2;
      rx = 16.8 - g * 2.8;
      rz = 11.4 - g * 1.4;
    } else if (y <= 151) {
      const g = (y - 148) / 3;
      rx = 12.8 - g * 1.8;
      rz = 9.8 - g * 0.8;
      czY = -2.2;
    } else {
      const g = (y - 152) / 4;
      rx = 10.6 - g * 1.2;
      rz = 8.6 - g * 0.6;
      czY = -2.4;
    }
    const bone = y >= 149 ? 'neck' : 'chest';
    const steps = 112;
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const c = Math.cos(th);
      const s = Math.sin(th);
      const rib = Math.sin(th * 14 + y * 0.45) * 0.35;
      for (let t = 0; t < 2; t += 1) {
        const px = Math.round(cx + Math.sign(c) * Math.pow(Math.abs(c), 0.78) * (rx + rib - t * 0.85));
        const pz = Math.round(czY + Math.sign(s) * Math.pow(Math.abs(s), 0.78) * (rz + rib - t * 0.85));
        const stripe = (y + Math.floor(th * 2)) % 6;
        const mat = stripe === 0 ? 'fur' : 'fabric';
        const base = stripe === 0 ? pal.raw.cream : (stripe === 3 ? pal.raw.ochre : (rib < 0 ? pal.raw.rustDeep : pal.raw.rust));
        stamp(px, y, pz, knitShade(base, px, y, pz), mat, bone, bone === 'neck' ? 'NECK' : (pz < -1 ? 'BACK' : 'CHEST'));
      }
    }
  }

  // Front knitted scarf tail hanging down left chest (y=106..144, z=+11..13)
  for (let y = 106; y <= 144; y += 1) {
    const f = (144 - y) / 38;
    const tx = -8.0 - Math.sin(f * Math.PI) * 1.2;
    const tz = 11.4 + Math.sin(f * Math.PI * 1.2) * 0.9;
    const isFringe = y <= 109;
    const bone = y >= 116 ? 'chest' : 'spine';
    for (let dx = -3; dx <= 3; dx += 1) {
      if (isFringe && (Math.abs(dx) % 2 === 1)) continue;
      for (let dz = 0; dz <= 1; dz += 1) {
        const px = Math.round(tx + dx);
        const pz = Math.round(tz + dz);
        const creamBand = (y >= 113 && y <= 116) || (y >= 125 && y <= 127);
        const ochreBand = y === 117 || y === 124;
        const base = (isFringe || creamBand) ? pal.raw.cream : (ochreBand ? pal.raw.ochre : pal.raw.rust);
        stamp(px, y, pz, knitShade(base, px, y, pz), (isFringe || creamBand) ? 'fur' : 'fabric', bone, bone === 'chest' ? 'CHEST' : 'ABDOMEN');
      }
    }
  }

  // Shorter back knitted scarf tail over right shoulder blade (y=114..144, z=-14..-12)
  for (let y = 114; y <= 144; y += 1) {
    const f = (144 - y) / 30;
    const bx = 7.2 + f * 1.4;
    const bz = -13.2 - Math.sin(f * Math.PI) * 0.8;
    const isFringe = y <= 117;
    const bone = y >= 116 ? 'chest' : 'spine';
    for (let dx = -3; dx <= 3; dx += 1) {
      if (isFringe && (Math.abs(dx) % 2 === 0)) continue;
      for (let dz = -1; dz <= 0; dz += 1) {
        const px = Math.round(bx + dx);
        const pz = Math.round(bz + dz);
        const creamBand = y >= 120 && y <= 123;
        const base = (isFringe || creamBand) ? pal.raw.cream : pal.raw.rustDeep;
        stamp(px, y, pz, knitShade(base, px, y, pz), (isFringe || creamBand) ? 'fur' : 'fabric', bone, 'BACK');
      }
    }
  }

  // Solid front/back collar connectors so 26-connectivity binds tails tightly to coil
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let y = 143; y <= 146; y += 1) {
      stamp(-8 + dx, y, 10, knitShade(pal.raw.rust, -8 + dx, y, 10), 'fabric', 'chest', 'CHEST');
      stamp(7 + dx, y, -12, knitShade(pal.raw.rustDeep, 7 + dx, y, -12), 'fabric', 'chest', 'BACK');
    }
  }

  const buckets = new Map();
  for (const v of map.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const wearableParts = [...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    wearable: {
      id: SCARF_ID,
      name: SCARF_ID,
      voxelSizeMeters: CELL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
    allVoxels: [...map.values()],
    pal,
  };
}

function makeGrid(voxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const cells = new Map();
  for (const v of voxels) {
    const x = step > 1 ? Math.floor(v.x / step) : v.x;
    const y = step > 1 ? Math.floor(v.y / step) : v.y;
    const z = step > 1 ? Math.floor(v.z / step) : v.z;
    const k = `${x},${y},${z}`;
    if (cells.has(k)) continue;
    cells.set(k, { x, y, z, color: v.color, material: v.material });
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  const vg = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: CELL_M * step, materialKeys: MAT_KEYS },
  );
  for (const v of cells.values()) {
    vg.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, Math.max(1, MAT_KEYS.indexOf(v.material) + 1));
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, allVoxels, pal } = synthesizeScarf(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const vg = makeGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(SCARF_ID, vg, {
    lodLevel,
    id: SCARF_ID,
    entryId: SCARF_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_KEYS.length },
    wearable,
    grid: vg,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
