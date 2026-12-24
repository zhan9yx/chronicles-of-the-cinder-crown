/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_straight_back_long.js
 * Hero Wearable v3 Hair: Straight Brushed-Back Glossy Long Mantle.
 * Sleek obsidian-indigo crown swept cleanly behind the ears into a double-layered
 * straight silk mantle with horizontal sheen bands and a celadon-glaze nape clasp.
 * Zero three imports. Zero U+00B7. Zero emoji. Zero top-level build().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
  scaleLinearHex,
} from '../../../../avatar/HumanoidBodyCage.js';

const SLUG = 'c7_cloth_hair_straight_back_long';
const VOX_SIZE = 0.01;
const MATS = Object.freeze(['silk', 'fabric', 'glaze']);
const VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SLUG,
  entryId: SLUG,
  name: SLUG,
  label: 'Straight Brushed-Back Long Hair',
  labelZh: '顺滑背梳长直发',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 1,
  layerToken: 'L1',
  voxelSizeMeters: VOX_SIZE,
  materialId: 'silk',
  occludesBodyRegions: Object.freeze([]),
  requiredBones: Object.freeze(['head']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  hairCoexistence: Object.freeze({
    supportedVariants: VARIANTS,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function blendHex(c0, c1, k) {
  const s = k < 0 ? 0 : k > 1 ? 1 : k;
  const r = Math.round(((c0 >> 16) & 255) * (1 - s) + ((c1 >> 16) & 255) * s);
  const g = Math.round(((c0 >> 8) & 255) * (1 - s) + ((c1 >> 8) & 255) * s);
  const b = Math.round((c0 & 255) * (1 - s) + (c1 & 255) * s);
  return (r << 16) | (g << 8) | b;
}

function createObsidianRamp(cfg) {
  const p = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const core = normalizeHexNumber(p.primary, 0x181e2c);
  const sheen = normalizeHexNumber(p.secondary, 0x4c6085);
  const jade = normalizeHexNumber(p.accent, 0x3b807d);

  const silkTones = [
    scaleLinearHex(core, 0.50),
    scaleLinearHex(core, 0.72),
    core,
    blendHex(core, sheen, 0.20),
    blendHex(core, sheen, 0.40),
    blendHex(core, sheen, 0.60),
    blendHex(core, sheen, 0.80),
    sheen,
    blendHex(sheen, 0x89a4d4, 0.42),
    blendHex(sheen, 0xa8c0e8, 0.65),
  ];
  const claspTones = [
    scaleLinearHex(jade, 0.68),
    jade,
    blendHex(jade, 0x7fd1cc, 0.48),
  ];
  const underTones = [
    scaleLinearHex(core, 0.44),
    scaleLinearHex(core, 0.62),
  ];

  return {
    primary: hexNumberToString(core),
    secondary: hexNumberToString(sheen),
    accent: hexNumberToString(jade),
    silkTones,
    claspTones,
    underTones,
  };
}

function boneForHeight(_y) {
  return { bone: 'head', region: 'HEAD' };
}

function sculptStraightMantle(opts) {
  const ramp = createObsidianRamp(opts);
  const mode = VARIANTS.includes(opts?.hairVariant) ? opts.hairVariant : 'hair.default';
  const flatTop = mode !== 'hair.default';
  const map = new Map();

  function record(x, y, z, color, material) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 134 || yi > 191) return;
    // Leave clean openings for feline ears on HeroBody(ears: 'feline')
    if (yi >= 173 && yi <= 188 && zi >= -5 && zi <= 2 && ((xi >= -14 && xi <= -2) || (xi >= 1 && xi <= 13))) return;
    const tag = boneForHeight(yi);
    map.set(`${xi},${yi},${zi}`, { x: xi, y: yi, z: zi, color, material, bone: tag.bone, region: tag.region });
  }

  function strandColor(x, y, z, glossBoost) {
    const stripe = Math.sin(Math.floor(x / 2) * 1.15) * 0.08;
    const vert = ((y - 114) / 72) * 0.16;
    const level = Math.max(0, Math.min(0.999, 0.24 + vert + stripe + glossBoost));
    return ramp.silkTones[Math.floor(level * ramp.silkTones.length)];
  }

  // Head anchor center matching HeroBody neutral pose
  const ox = -0.5;
  const oy = 171.0;
  const oz = -1.0;

  // Phase A: sleek brushed-back crown cap with swept longitudinal ribs
  for (let y = 160; y <= (flatTop ? 185 : 187); y += 1) {
    for (let z = -19; z <= 11; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - ox;
        const dy = y - oy;
        const dz = z - oz;
        const inside = (dx / 11.4) ** 2 + (dy / 13.7) ** 2 + (dz / 13.9) ** 2;
        if (inside < 1.0) continue;
        if (y >= 175 && y <= 181 && (dx / 12.1) ** 2 + (dy / 14.1) ** 2 + (dz / 14.1) ** 2 < 1.0) continue;
        if (y >= 175 && y <= 181 && z >= 10 && Math.abs(dx) <= 8.0) continue;
        if (z === -13 && y >= 165 && y <= 178 && Math.abs(dx) <= 9.5) continue;

        const combRib = Math.sin(dx * 0.85) * 0.25;
        const outer = (dx / (13.6 + combRib)) ** 2 + (dy / (flatTop ? 14.5 : 15.8)) ** 2 + (dz / 15.8) ** 2;
        if (outer > 1.0) continue;

        // Open face and ears so brow/eyes/nose/jaw stay completely visible
        const frontCut = 174.2 + 0.04 * dx * dx;
        if (dz > 2.6 && y < frontCut) continue;
        if (dz > 0.2 && y < 166.5 && Math.abs(dx) < 11.0) continue;

        const angelRing = Math.abs(y - 180.5) < 1.8 && dz < 4;
        const boost = angelRing ? 0.42 : (combRib > 0.1 ? 0.10 : -0.05);
        record(x, y, z, strandColor(x, y, z, boost), 'silk');
      }
    }
  }

  // Phase B: long double-layered straight back mantle tapering gently toward mid-back
  const rowCount = 52;
  for (let row = 0; row <= rowCount; row += 1) {
    const v = row / rowCount;
    const y = 166 - row;
    const halfSpan = 12.2 - 3.6 * Math.pow(v, 1.55);
    const sweepBackZ = -14.8 - Math.sin(v * Math.PI * 0.6) * 2.2 - v * 1.4;
    const sheenBandA = Math.abs(v - 0.24) < 0.055;
    const sheenBandB = Math.abs(v - 0.62) < 0.05;

    for (let dx = -Math.ceil(halfSpan); dx <= Math.ceil(halfSpan); dx += 1) {
      const xr = Math.abs(dx) / Math.max(1, halfSpan);
      // Taper slightly into a soft V-shaped silk tip near the bottom hem
      if (v > 0.86 && xr > 1.0 - (v - 0.86) * 5.2) continue;

      const x = ox + dx;
      const archZ = sweepBackZ + xr * xr * 4.4;
      // Clear hero back/shoulders strictly
      const safeZ = y < 145 ? Math.min(archZ, -12.2) : Math.min(archZ, -9.8);
      const outerBoost = sheenBandA ? 0.46 : sheenBandB ? 0.34 : (xr < 0.25 ? 0.08 : -0.06);

      record(x, y, safeZ, strandColor(x, y, safeZ, outerBoost), 'silk');
      record(x, y, safeZ - 1, strandColor(x, y, safeZ - 1, outerBoost * 0.7), 'silk');
      if (row % 2 === 0 || row < 12) {
        record(x, y, safeZ + 1, ramp.underTones[(Math.floor(Math.abs(dx) / 3) & 1)], 'fabric');
      }
    }
  }

  // Phase C: sculpted upper-nape anchor bridge connecting crown cleanly to mantle
  for (let y = 160; y <= 170; y += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const x = ox + dx;
      const zFrom = -14;
      const zTo = -16 - (1 - Math.abs(dx) / 12) * 1.4;
      for (let z = zFrom; z >= Math.floor(zTo); z -= 1) {
        record(x, y, z, strandColor(x, y, z, 0.02), 'silk');
      }
    }
  }

  // Phase D: celadon-glaze horizontal barrette clasp & subtle vertical side pin
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      const x = ox + dx;
      const y = 162 + dy;
      const z = -17 - (Math.abs(dx) <= 2 ? 1 : 0);
      const tIdx = Math.abs(dx) <= 1 ? 2 : dy === -1 ? 0 : 1;
      record(x, y, z, ramp.claspTones[tIdx], 'glaze');
      record(x, y, z + 1, ramp.claspTones[Math.max(0, tIdx - 1)], 'glaze');
    }
  }

  return { voxels: [...map.values()], palette: ramp, variant: mode };
}

function toWearableSchema(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    let arr = buckets.get(v.bone);
    if (!arr) {
      arr = [];
      buckets.set(v.bone, arr);
    }
    arr.push(v);
  }
  const parts = [];
  for (const [bone, list] of buckets) {
    parts.push({ bone, voxels: list });
  }
  return {
    id: SLUG,
    name: SLUG,
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts: parts,
  };
}

function voxelsToGrid(voxels, lod) {
  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const stride = lod >= 1 ? 2 : 1;
  const margin = 2;
  const grid = new VoxelCraftGrid(
    Math.ceil((hiX - loX + 1) / stride) + margin * 2,
    Math.ceil((hiY - loY + 1) / stride) + margin * 2,
    Math.ceil((hiZ - loZ + 1) / stride) + margin * 2,
    { voxelSizeMeters: VOX_SIZE * stride, materialKeys: MATS }
  );
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - loX) / stride) + margin,
      Math.floor((v.y - loY) / stride) + margin,
      Math.floor((v.z - loZ) / stride) + margin,
      v.color,
      v.material
    );
  }
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const built = sculptStraightMantle(cfg);
  const wearable = toWearableSchema(built.voxels);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod === 1 ? 1 : 0;
  const grid = voxelsToGrid(built.voxels, lodLevel);
  const handle = buildCraftAssetHandle(SLUG, grid, {
    lodLevel: 0,
    id: SLUG,
    entryId: SLUG,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    materialId: 'silk',
    hairVariant: built.variant,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: built.variant },
  });

  const info = { ...ASSET_ENTRY, hairVariant: built.variant };
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: {
      primary: built.palette.primary,
      secondary: built.palette.secondary,
      accent: built.palette.accent,
    },
    garmentMeta: info,
    meta: info,
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
