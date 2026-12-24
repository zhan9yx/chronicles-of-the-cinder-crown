/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_choppy_bangs_long.js
 * Hero Wearable v3 Hair: Choppy Bangs Waist-Skimming Hair (c7_cloth_hair_choppy_bangs_long).
 * Warm chestnut-espresso layered hair featuring five asymmetric tapered choppy
 * bangs curving strictly above the browline, face-framing cheek locks, and a
 * tiered feathery back curtain cascading down the spine.
 * Pure-data v3 wearable schema, zero three imports.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const MODULE_KEY = 'c7_cloth_hair_choppy_bangs_long';
const SCALE_M = 0.01;
const MATS = Object.freeze(['silk', 'fabric']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const VARIANT_LIST = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MODULE_KEY,
  entryId: MODULE_KEY,
  label: 'Choppy Bangs Long Hair',
  labelZh: '碎刘海及腰长发',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: SCALE_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze(['head.crown']),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: VARIANT_LIST,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_choppy_bangs_long.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function blendHex(c0, c1, frac) {
  const f = clamp(frac, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - f) + ((c1 >> 16) & 255) * f);
  const g = Math.round(((c0 >> 8) & 255) * (1 - f) + ((c1 >> 8) & 255) * f);
  const b = Math.round((c0 & 255) * (1 - f) + (c1 & 255) * f);
  return ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
}

function makeChestnutRamp(opts) {
  const raw = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const baseHex = normalizeHexNumber(raw.primary, 0x3b251c);
  const warmHi = normalizeHexNumber(raw.secondary, 0x825136);
  const deepUmber = scaleLinearHex(baseHex, 0.54);
  const tipAmber = blendHex(warmHi, 0xc28a58, 0.35);

  const silkRamp = [];
  for (let i = 0; i < 10; i += 1) {
    const t = i / 9;
    silkRamp.push(t < 0.45 ? blendHex(deepUmber, baseHex, t / 0.45) : blendHex(baseHex, warmHi, (t - 0.45) / 0.55));
  }
  silkRamp.push(tipAmber);

  const underLayerRamp = [
    scaleLinearHex(deepUmber, 0.85),
    deepUmber,
    blendHex(deepUmber, baseHex, 0.65),
    blendHex(baseHex, warmHi, 0.2),
  ];

  return {
    primary: hexNumberToString(baseHex),
    secondary: hexNumberToString(warmHi),
    accent: hexNumberToString(tipAmber),
    silkRamp,
    underLayerRamp,
  };
}

function hitsBodyVolume(x, y, z) {
  if (y >= 157 && y <= 183) {
    const nx = (x + 0.5) / 11.7;
    const ny = (y - 170.2) / 13.7;
    const nz = (z + 0.9) / 13.8;
    if (nx * nx + ny * ny + nz * nz < 1.0) return true;
    const fx = (x + 0.5) / 11.2;
    const fy = (y - 173.0) / 11.2;
    const fz = (z + 1.0) / 13.4;
    if (fx * fx + fy * fy + fz * fz < 1.12) return true;
    if (y === 181 && x >= -2 && x <= 0 && z >= 7 && z <= 9) return true;
  }
  // Clear feline ear tips so ears emerge cleanly without bind conflicts (covers y=175..187)
  if (y >= 175 && y <= 187 && z >= -6 && z <= 1 && x >= -14 && x <= 13 && Math.abs(x + 0.5) >= 5.5) return true;
  if (y >= 144 && y <= 159) {
    const tx = (x + 0.5) / 6.7;
    const tz = (z + 2.5) / 5.7;
    if (tx * tx + tz * tz < 1.0) return true;
  }
  if (y >= 115 && y <= 149) {
    if (x >= -19 && x <= 18 && z >= -11.5 && z <= 10.5) return true;
  }
  if (y >= 98 && y <= 115) {
    if (x >= -16 && x <= 15 && z >= -10.5 && z <= 8.5) return true;
  }
  return false;
}

function boneTag() {
  return ['head', 'HEAD'];
}

function generateCurtainHair(ramp, hatFlatten) {
  const cells = new Map();
  const stamp = (x, y, z, color, mat) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    if (ry < 0 || hitsBodyVolume(rx, ry, rz)) return;
    const [bone, region] = boneTag(ry);
    cells.set(`${rx},${ry},${rz}`, { x: rx, y: ry, z: rz, color, material: mat, bone, region });
  };

  const midX = -0.5;
  const midY = 171.5;
  const midZ = -1.2;
  const capTop = hatFlatten ? 14.5 : 16.2;

  // Voluminous rounded outer hair dome
  for (let y = 160; y <= Math.ceil(midY + capTop + 1); y += 1) {
    for (let z = -18; z <= 16; z += 1) {
      for (let x = -16; x <= 15; x += 1) {
        const dx = x - midX;
        const dy = y - midY;
        const dz = z - midZ;
        if ((dx / 10.9) ** 2 + (dy / 12.6) ** 2 + (dz / 12.4) ** 2 < 1.0) continue;
        if ((dx / 14.8) ** 2 + (dy / capTop) ** 2 + (dz / 15.8) ** 2 > 1.0) continue;
        // Clear entire face below forehead line
        if (dz > 2.4 && dy < 6.0 - 0.03 * dx * dx) continue;
        if (y < 163 && z > 0) continue;

        const stripe = Math.abs(Math.floor(dx / 2)) % 3;
        const vBand = Math.round(clamp((y - 160) / 24, 0, 1) * 7);
        const ci = clamp(vBand + stripe, 0, ramp.silkRamp.length - 1);
        stamp(x, y, z, ramp.silkRamp[ci], 'silk');
      }
    }
  }

  // Five choppy asymmetric forehead bang clumps (ALL stay strictly >= y=172 above brows!)
  const bangSpecs = [
    { offsetX: -8.6, drop: 8.8, halfW: 2.3, sway: -0.7 },
    { offsetX: -4.4, drop: 6.4, halfW: 2.1, sway: 0.4 },
    { offsetX: -0.3, drop: 7.4, halfW: 2.3, sway: -0.5 },
    { offsetX: 3.9, drop: 6.1, halfW: 2.0, sway: 0.6 },
    { offsetX: 8.1, drop: 8.6, halfW: 2.2, sway: 0.8 },
  ];
  for (let bi = 0; bi < bangSpecs.length; bi += 1) {
    const b = bangSpecs[bi];
    for (let s = 0; s <= 14; s += 1) {
      const f = s / 14;
      const by = 181.2 - f * b.drop;
      if (by < 172) continue;
      const bx = midX + b.offsetX + Math.sin(f * Math.PI * 0.9) * b.sway;
      const bz = 10.6 + Math.sin(f * Math.PI * 0.55) * 2.0;
      const wNow = Math.max(0.7, b.halfW * (1 - f * 0.68));
      for (let ox = -2; ox <= 2; ox += 1) {
        if (Math.abs(ox) > wNow) continue;
        const cOuter = ramp.silkRamp[clamp(4 + Math.round(f * 5) + (bi % 2), 0, ramp.silkRamp.length - 1)];
        stamp(bx + ox, by, bz, cOuter, 'silk');
        stamp(bx + ox, by, bz - 1, ramp.underLayerRamp[2], 'fabric');
      }
    }
  }

  // Face-framing layered side locks curving down outside the jaw and cheekbones
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= 34; k += 1) {
      const u = k / 34;
      const lx = midX + sgn * (12.2 + Math.sin(u * Math.PI * 0.8) * 1.4 - u * 0.8);
      const ly = 174.0 - u * 28.0;
      const lz = 3.8 - u * 10.5;
      const thickness = u > 0.78 ? 1.1 : 2.1;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oz = -1; oz <= 1; oz += 1) {
          if (Math.abs(ox) > thickness || Math.abs(oz) > thickness) continue;
          const ci = clamp(3 + Math.round(u * 5) + (ox === 0 ? 1 : 0), 0, ramp.silkRamp.length - 1);
          stamp(lx + ox, ly, lz + oz, ramp.silkRamp[ci], 'silk');
        }
      }
    }
  }

  // Multi-tiered curved back mantle with V-tapered feathery ends (stays >= y=134 for head bone reach)
  const rows = hatFlatten ? 28 : 31;
  for (let r = 0; r <= rows; r += 1) {
    const u = r / rows;
    const y = 165.0 - r;
    const span = 12.8 + Math.sin(u * Math.PI * 0.65) * 3.8 - (u ** 2.1) * 4.2;
    const zBack = -13.2 - Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * 1.8 - u * 0.6;
    for (let col = -Math.ceil(span); col <= Math.ceil(span); col += 1) {
      const edgeFrac = Math.abs(col) / Math.max(1, span);
      // Feathered V-tip silhouette
      const wingCutoff = 1.0 - edgeFrac * 0.34 - (Math.abs(Math.sin(col * 0.7)) * 0.08);
      if (u > wingCutoff) continue;

      const zCurve = zBack + edgeFrac * edgeFrac * 2.8;
      const strandBand = Math.floor(Math.abs(col) / 2) % 3;
      const hi = clamp(Math.round(u * 6) + strandBand + 1, 0, ramp.silkRamp.length - 1);
      stamp(midX + col, y, zCurve, ramp.silkRamp[hi], 'silk');

      const ui = clamp(1 + (Math.floor(Math.abs(col) / 3) % 2), 0, ramp.underLayerRamp.length - 1);
      stamp(midX + col, y, zCurve + 1, ramp.underLayerRamp[ui], 'fabric');
      if (u < 0.72) {
        stamp(midX + col, y, zCurve - 1, ramp.silkRamp[clamp(hi + 1, 0, ramp.silkRamp.length - 1)], 'silk');
      }
    }
  }

  return pruneFloatingSpecks(cells);
}

function pruneFloatingSpecks(cellMap) {
  const all = [...cellMap.values()];
  if (all.length === 0) return all;
  const idxOf = new Map();
  for (let i = 0; i < all.length; i += 1) {
    idxOf.set(`${all[i].x},${all[i].y},${all[i].z}`, i);
  }
  const seen = new Uint8Array(all.length);
  let best = [];
  for (let i = 0; i < all.length; i += 1) {
    if (seen[i]) continue;
    const queue = [i];
    seen[i] = 1;
    const comp = [];
    while (queue.length > 0) {
      const curIdx = queue.pop();
      const v = all[curIdx];
      comp.push(v);
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const ni = idxOf.get(`${v.x + dx},${v.y + dy},${v.z + dz}`);
            if (ni !== undefined && !seen[ni]) {
              seen[ni] = 1;
              queue.push(ni);
            }
          }
        }
      }
    }
    if (comp.length > best.length) best = comp;
  }
  return best;
}

function packWearable(voxels) {
  const buckets = { head: [], neck: [], chest: [] };
  for (const v of voxels) {
    if (buckets[v.bone]) buckets[v.bone].push(v);
  }
  const wearableParts = [];
  for (const bone of ['head', 'neck', 'chest']) {
    if (buckets[bone].length) wearableParts.push({ bone, voxels: buckets[bone] });
  }
  return {
    id: MODULE_KEY,
    name: MODULE_KEY,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function gridFromVoxels(voxels, lodLevel) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const div = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((x1 - x0 + 1) / div) + 2),
    Math.max(4, Math.ceil((y1 - y0 + 1) / div) + 2),
    Math.max(4, Math.ceil((z1 - z0 + 1) / div) + 2),
    { voxelSizeMeters: SCALE_M * div, materialKeys: MATS }
  );
  for (const v of voxels) {
    const m = MATS.indexOf(v.material) + 1;
    if (m >= 1) {
      g.set(
        Math.floor((v.x - x0) / div) + 1,
        Math.floor((v.y - y0) / div) + 1,
        Math.floor((v.z - z0) / div) + 1,
        v.color,
        m
      );
    }
  }
  return g;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const variant = VARIANT_LIST.includes(cfg.hairVariant) ? cfg.hairVariant : 'hair.default';
  const hatFlatten = variant !== 'hair.default';
  const palette = makeChestnutRamp(cfg);
  const voxList = generateCurtainHair(palette, hatFlatten);
  const wearable = packWearable(voxList);

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod >= 1 ? 1 : 0;
  const grid = gridFromVoxels(voxList, lodLevel);
  const handle = buildCraftAssetHandle(MODULE_KEY, grid, {
    lodLevel,
    id: MODULE_KEY,
    entryId: MODULE_KEY,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    hairVariant: variant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: SCALE_M },
  });

  return {
    ...handle,
    stats: {
      ...(handle.stats || {}),
      drawBatches: Math.max(1, Math.min(4, handle.stats?.drawCalls || MATS.length)),
    },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: SCALE_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
