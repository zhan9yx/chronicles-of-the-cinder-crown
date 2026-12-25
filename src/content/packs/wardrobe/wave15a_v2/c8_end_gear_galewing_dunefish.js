/**
 * @file src/content/packs/wardrobe/wave15a_v2/c8_end_gear_galewing_dunefish.js
 * Hero Wearable v3 Lower Outfit (L2, outer_bottom): Galewing Dunefish Scale Legguards.
 * Endgame desert-ray scaled armored legguards with layered hip tasset plates,
 * swept lateral turquoise fin crests on thighs and calves, and brass articulated kneecaps.
 * Zero three imports. Zero U+00B7. Zero emojis. Zero top-level build().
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

const DUNE_ID = 'c8_end_gear_galewing_dunefish';
const DUNE_TITLE = 'Galewing Dunefish Scale Legguards';
const UNIT_M = 0.01;
const DUNE_MATS = Object.freeze(['scale', 'glaze', 'brass', 'fabric']);
const EXCLUDED_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DUNE_ID,
  entryId: DUNE_ID,
  label: DUNE_TITLE,
  labelZh: '疾翼沙鳐鳞甲下装',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: UNIT_M,
  materialId: 'scale',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  expectedConnectedComponents: 1,
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  preserveMask: EXCLUDED_MASK,
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function fetchDunePalette(opts) {
  const p = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const sand = normalizeHexNumber(p.primary, 0xb89660);
  const teal = normalizeHexNumber(p.accent, 0x2c988e);
  const bronze = normalizeHexNumber(p.metal, 0xc8983e);
  const lining = normalizeHexNumber(p.secondary, 0x4e3926);
  return {
    primary: hexNumberToString(sand),
    secondary: hexNumberToString(lining),
    accent: hexNumberToString(teal),
    metal: hexNumberToString(bronze),
    t: {
      sand,
      sandDk: scaleLinearHex(sand, 0.72),
      sandLt: scaleLinearHex(sand, 1.18),
      sandShade: scaleLinearHex(sand, 0.85),
      teal,
      tealDk: scaleLinearHex(teal, 0.70),
      tealLt: scaleLinearHex(teal, 1.24),
      bronze,
      bronzeDk: scaleLinearHex(bronze, 0.74),
      bronzeLt: scaleLinearHex(bronze, 1.16),
      lining,
      liningDk: scaleLinearHex(lining, 0.72),
      liningLt: scaleLinearHex(lining, 1.22),
    },
  };
}

function scalePattern(x, y, z, base, dk, lt) {
  const diag = ((x >> 1) + (y >> 1)) & 3;
  if (diag === 0) return dk;
  if (diag === 3) return lt;
  return base;
}

function forgeDunefishVoxels(opts) {
  const { t } = fetchDunePalette(opts);
  const map = new Map();

  const put = (x, y, z, color, material, bone, _region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (bone === 'pelvis' && iy === 92 && iz >= 8 && Math.abs(ix) >= 11) return;
    const canonRegion = bone === 'pelvis' ? 'PELVIS'
      : bone === 'thigh.L' ? 'THIGH_L'
      : bone === 'thigh.R' ? 'THIGH_R'
      : bone === 'shin.L' ? 'SHIN_L'
      : 'SHIN_R';
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: canonRegion });
  };

  // Scale-plated pelvic girdle with smoothly tapered hip tassets (y=88..98)
  for (let y = 88; y <= 98; y += 1) {
    const flare = (98 - y) * 0.14;
    const innerRx = 18.8 + flare;
    const innerRz = 11.4 + flare * 0.5;
    const rx = innerRx + 2.0;
    const rz = innerRz + 2.0;
    for (let z = -17; z <= 17; z += 1) {
      for (let x = -25; x <= 24; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const qOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qIn = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (qOut > 1.0 || qIn < 1.0) continue;

        const isGirdleTop = y >= 96;
        const isFrontCrest = dz > innerRz - 0.5 && Math.abs(dx) <= 3.6 && y >= 92;
        const isHipWing = Math.abs(dx) >= innerRx - 0.5 && Math.abs(dz) <= 3.4 && y >= 89 && y <= 95;
        if (isFrontCrest) {
          put(x, y, z + 1, scalePattern(x, y, z, t.bronze, t.bronzeDk, t.bronzeLt), 'brass', 'pelvis', 'girdle_crest');
        } else if (isHipWing) {
          put(x, y, z, scalePattern(x, y, z, t.teal, t.tealDk, t.tealLt), 'glaze', 'pelvis', 'hip_fin_plate');
        } else if (isGirdleTop) {
          put(x, y, z, scalePattern(x, y, z, t.lining, t.liningDk, t.liningLt), 'fabric', 'pelvis', 'girdle_belt');
        } else {
          put(x, y, z, scalePattern(x, y, z, t.sand, t.sandDk, t.sandLt), 'scale', 'pelvis', 'pelvis_scale');
        }
      }
    }
  }

  // Front & rear groin/pelvis centerline bridge closing the seam below the belt buckle (y=83..89)
  for (let y = 83; y <= 89; y += 1) {
    const halfW = y >= 86 ? 4 : 3;
    for (let x = -halfW; x <= halfW - 1; x += 1) {
      const isBuckleTip = y >= 88 && Math.abs(x + 0.5) <= 1.8;
      // Front bridge outer scale plate + inner lining backing strip
      for (let z = 10; z <= 13; z += 1) {
        const outer = z >= 12;
        const col = isBuckleTip && outer
          ? scalePattern(x, y, z, t.bronze, t.bronzeDk, t.bronzeLt)
          : outer
            ? scalePattern(x, y, z, t.sand, t.sandDk, t.sandLt)
            : t.liningDk;
        const mat = isBuckleTip && outer ? 'brass' : (outer ? 'scale' : 'fabric');
        put(x, y, z, col, mat, 'pelvis', 'pelvis_scale');
      }
      // Rear bridge seam closure + inner backing strip
      for (let z = -15; z <= -12; z += 1) {
        const outer = z <= -14;
        const col = outer ? scalePattern(x, y, z, t.sand, t.sandDk, t.sandLt) : t.liningDk;
        put(x, y, z, col, outer ? 'scale' : 'fabric', 'pelvis', 'pelvis_scale');
      }
    }
  }

  // Articulated scaled thigh & shin armor with swept lateral turquoise fins
  for (const dir of [-1, 1]) {
    const bThigh = dir < 0 ? 'thigh.L' : 'thigh.R';
    const bShin = dir < 0 ? 'shin.L' : 'shin.R';

    for (let y = 45; y <= 89; y += 1) {
      const f = (89 - y) / 44;
      const cx = dir < 0 ? (-9.5 - f * 2.0) : (8.5 + f * 2.0);
      const cz = -1.0 + f * 1.4;
      const innerRx = 9.6 - f * 2.4;
      const innerRz = 12.0 - f * 3.4;
      const rx = innerRx + 2.0;
      const rz = innerRz + 2.0;

      for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
          if (y < 88 && ((dir < 0 && x > -1) || (dir > 0 && x < 0))) continue;
          if (y >= 86 && Math.abs(x + 0.5) < 17.5 && z >= -11 && z <= 9) {
            if (((x + 0.5) / 18.8) ** 2 + ((z + 1.0) / 11.4) ** 2 < 1.0) continue;
          }
          const dx = x - cx;
          const dz = z - cz;
          const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
          const qi = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
          if (qo > 1.0 || qi < 1.0) continue;

          const isKneeBoss = y >= 45 && y <= 55 && dz > 3.5 && Math.abs(dx) <= 4.0;
          const isOuterStripe = Math.sign(dx) === dir && Math.abs(dz) <= 2.4;
          const isLayerBand = ((y - 45) % 9) === 0;
          if (isKneeBoss) {
            put(x, y, z + 1, scalePattern(x, y, z, t.bronze, t.bronzeDk, t.bronzeLt), 'brass', bThigh, 'knee_boss');
          } else if (isOuterStripe) {
            put(x, y, z, scalePattern(x, y, z, t.teal, t.tealDk, t.tealLt), 'glaze', bThigh, 'fin_stripe');
          } else if (isLayerBand) {
            put(x, y, z, t.sandShade, 'scale', bThigh, 'scale_ridge');
          } else {
            put(x, y, z, scalePattern(x, y, z, t.sand, t.sandDk, t.sandLt), 'scale', bThigh, 'thigh_scale');
          }
        }
      }

      // Swept lateral dunefish thigh fin blade (attached directly to outer thigh wall)
      if (y >= 58 && y <= 84) {
        const finLen = Math.round(Math.sin(((y - 58) / 26) * Math.PI) * 5.0) + 1;
        const fxBase = Math.round(cx + dir * (rx - 1));
        const fz = Math.round(cz - 1.0);
        for (let step = 0; step <= finLen; step += 1) {
          const fx = fxBase + dir * step;
          const sweptZ = fz - Math.floor(step * 0.6);
          const finCol = step >= finLen - 1 ? t.tealLt : scalePattern(fx, y, sweptZ, t.teal, t.tealDk, t.tealLt);
          put(fx, y, sweptZ, finCol, 'glaze', bThigh, 'thigh_fin');
          put(fx, y, sweptZ - 1, finCol, 'glaze', bThigh, 'thigh_fin');
        }
      }
    }

    for (let y = 14; y <= 44; y += 1) {
      const f = (44 - y) / 30;
      const cx = dir < 0 ? (-12.0 - f * 0.2) : (11.0 + f * 0.2);
      const cz = -1.2 - f * 1.4;
      const innerRx = 6.8 - f * 1.6;
      const innerRz = 8.4 - f * 2.2;
      const rx = innerRx + 2.0;
      const rz = innerRz + 2.0;

      for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
          if ((dir < 0 && x > -2) || (dir > 0 && x < 1)) continue;
          const dx = x - cx;
          const dz = z - cz;
          const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
          const qi = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
          if (qo > 1.0 || qi < 1.0) continue;

          const isKneeTip = y >= 40 && dz > 3.5 && Math.abs(dx) <= 3.8;
          const isShinSpine = dz > innerRz - 0.5 && Math.abs(dx) <= 1.4;
          const isAnkleTrim = y <= 17;
          if (isKneeTip || isShinSpine) {
            put(x, y, z + 1, scalePattern(x, y, z, t.bronze, t.bronzeDk, t.bronzeLt), 'brass', bShin, 'shin_ridge');
          } else if (isAnkleTrim) {
            put(x, y, z, scalePattern(x, y, z, t.lining, t.liningDk, t.liningLt), 'fabric', bShin, 'ankle_wrap');
          } else {
            put(x, y, z, scalePattern(x, y, z, t.sand, t.sandDk, t.sandLt), 'scale', bShin, 'shin_scale');
          }
        }
      }

      // Calf lateral fin crest (6-connected Z-stepped sweep)
      if (y >= 22 && y <= 38) {
        const len = Math.round(Math.sin(((y - 22) / 16) * Math.PI) * 3.5) + 1;
        const bx = Math.round(cx + dir * (rx - 1));
        const bz = Math.round(cz - 1.5);
        for (let s = 0; s <= len; s += 1) {
          const fx = bx + dir * s;
          const sz = bz - Math.floor(s * 0.5);
          const col = scalePattern(fx, y, bz, t.teal, t.tealDk, t.tealLt);
          put(fx, y, sz, col, 'glaze', bShin, 'calf_fin');
          put(fx, y, sz - 1, col, 'glaze', bShin, 'calf_fin');
        }
      }
    }
  }

  return [...map.values()];
}

function buildWearable(opts) {
  const voxels = forgeDunefishVoxels(opts);
  const buckets = new Map();
  for (const v of voxels) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  return {
    id: DUNE_ID,
    name: DUNE_TITLE,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...buckets.entries()].map(([bone, list]) => ({ bone, voxels: list })),
  };
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const wearable = buildWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const pal = fetchDunePalette(opts);
  const voxels = wearable.wearableParts.flatMap((p) => p.voxels);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    minZ = Math.min(minZ, v.z); maxZ = Math.max(maxZ, v.z);
  }

  const grid = new VoxelCraftGrid(
    Math.max(8, maxX - minX + 5),
    Math.max(8, maxY - minY + 5),
    Math.max(8, maxZ - minZ + 5),
    { voxelSizeMeters: UNIT_M, materialKeys: DUNE_MATS },
  );

  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const mi = DUNE_MATS.indexOf(v.material) + 1;
    grid.set(v.x - minX + 2, v.y - minY + 2, v.z - minZ + 2, v.color, mi > 0 ? mi : 1);
  }
  grid.pruneFloatingVoxels?.({ policy: 'largest_component' });

  const handle = buildCraftAssetHandle(DUNE_ID, grid, {
    lodLevel,
    id: DUNE_ID,
    entryId: DUNE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    voxelSizeMeters: UNIT_M,
    materialKeys: DUNE_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: DUNE_MATS,
    dyePalette: handle.dyePalette,
    garmentMeta: ASSET_ENTRY,
    meta: ASSET_ENTRY,
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default buildVisual;
