/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_lower_forestweave_shimmer_skirt.js
 * Hero Wearable v3 Lower Outfit (L2, skirt): Forestweave Shimmer Skirt.
 * Flowing elven tiered silk split-skirt with braided gold-leaf waist girdle,
 * iridescent viridian-teal shimmer bands, scalloped petal hem, and clean L/R split below y=88.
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

const SKIRT_ID = 'c9_sig_lower_forestweave_shimmer_skirt';
const SKIRT_LABEL = 'Forestweave Shimmer Skirt';
const SCALE_M = 0.01;
const SKIRT_MATS = Object.freeze(['silk', 'glaze', 'brass', 'foliage']);
const KEEP_PARTS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SKIRT_ID,
  entryId: SKIRT_ID,
  label: SKIRT_LABEL,
  labelZh: '森织微光分片长裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['skirt']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: SCALE_M,
  materialId: 'silk',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  expectedConnectedComponents: 1,
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  preserveMask: KEEP_PARTS,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveForestColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const vir = normalizeHexNumber(s.primary, 0x1e6b58);
  const mist = normalizeHexNumber(s.secondary, 0x45a68e);
  const gold = normalizeHexNumber(s.metal, 0xdfb85a);
  const leaf = normalizeHexNumber(s.accent, 0x3f6e34);
  return {
    primary: hexNumberToString(vir),
    secondary: hexNumberToString(mist),
    accent: hexNumberToString(leaf),
    metal: hexNumberToString(gold),
    p: {
      vir,
      virDk: scaleLinearHex(vir, 0.62),
      virLt: scaleLinearHex(vir, 1.24),
      mist,
      mistDk: scaleLinearHex(mist, 0.72),
      mistLt: scaleLinearHex(mist, 1.20),
      gold,
      goldDk: scaleLinearHex(gold, 0.76),
      goldLt: scaleLinearHex(gold, 1.16),
      leaf,
      leafDk: scaleLinearHex(leaf, 0.70),
      leafLt: scaleLinearHex(leaf, 1.22),
    },
  };
}

function shimmerTone(x, y, z, base, dk, lt) {
  const n = (((x >> 1) * 29) + ((y >> 2) * 13) + ((z >> 1) * 41)) & 7;
  if (n === 0 || n === 1) return dk;
  if (n === 7) return lt;
  return base;
}

function weaveForestSkirt(opts) {
  const { p } = resolveForestColors(opts);
  const store = new Map();

  const add = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const canonicalRegion = bone === 'pelvis' ? 'PELVIS'
      : bone === 'thigh.L' ? 'THIGH_L'
      : bone === 'thigh.R' ? 'THIGH_R'
      : bone === 'shin.L' ? 'SHIN_L'
      : bone === 'shin.R' ? 'SHIN_R'
      : region;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: canonicalRegion });
  };

  // Braided gold-leaf waist girdle on pelvis (y=93..97)
  for (let y = 93; y <= 97; y += 1) {
    const swing = y <= 92 ? (93 - y) * 0.70 : 0;
    const innerRx = 18.8 + (97 - y) * 0.14 + swing * 0.25;
    const innerRz = 11.4 + (97 - y) * 0.10 + swing;
    const rx = innerRx + 2.0;
    const rz = innerRz + 2.0;
    for (let z = -17; z <= 18; z += 1) {
      for (let x = -25; x <= 24; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        const isGoldBraid = y >= 94 && y <= 96;
        const isLeafClasp = y >= 93 && y <= 97 && dz > innerRz - 0.5 && Math.abs(dx) <= 2.8;
        if (isLeafClasp) {
          add(x, y, z + 1, shimmerTone(x, y, z, p.gold, p.goldDk, p.goldLt), 'brass', 'pelvis', 'girdle_clasp');
        } else if (isGoldBraid) {
          add(x, y, z, shimmerTone(x, y, z, p.leaf, p.leafDk, p.leafLt), 'foliage', 'pelvis', 'vine_braid');
        } else {
          add(x, y, z, shimmerTone(x, y, z, p.vir, p.virDk, p.virLt), 'silk', 'pelvis', 'waist_sash');
        }
      }
    }
  }

  // Upper skirt waist bridge on pelvis (y=88..92) using wider flared outer shell so step pose clears legs
  for (let y = 88; y <= 92; y += 1) {
    const innerRx = 20.6 + (92 - y) * 0.25;
    const innerRz = 15.2 + (92 - y) * 0.35;
    const rx = innerRx + 2.0;
    const rz = innerRz + 2.0;
    for (let z = -21; z <= 22; z += 1) {
      for (let x = -26; x <= 25; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;
        add(x, y, z, shimmerTone(x, y, z, y === 89 ? p.gold : p.vir, y === 89 ? p.goldDk : p.virDk, y === 89 ? p.goldLt : p.virLt), y === 89 ? 'brass' : 'silk', 'pelvis', 'waist_bridge');
      }
    }
  }

  // Split petal-hem panels bound cleanly to thigh.L/R (y=45..88) and shin.L/R (y=22..44)
  for (const isLeft of [true, false]) {
    const sgn = isLeft ? -1 : 1;
    const thighBone = isLeft ? 'thigh.L' : 'thigh.R';
    const shinBone = isLeft ? 'shin.L' : 'shin.R';

    for (let y = 22; y <= 88; y += 1) {
      const f = (88 - y) / 66;
      const isShin = y <= 44;
      const bone = isShin ? shinBone : thighBone;

      const cx = isShin
        ? (isLeft ? (-11.5 - ((44 - y) / 22) * 0.5) : (10.5 + ((44 - y) / 22) * 0.5))
        : (isLeft ? (-9.5 - ((88 - y) / 43) * 2.0) : (8.5 + ((88 - y) / 43) * 2.0));
      const cz = isShin
        ? (1.0 - ((44 - y) / 22) * 3.5)
        : (-0.8 + ((88 - y) / 43) * 1.8);

      const innerRxBase = isShin ? (6.8 + f * 2.4) : (9.2 + f * 0.6);
      const innerRzBase = isShin ? (7.8 + f * 3.0) : (10.6 + f * 0.6);

      for (let z = Math.floor(cz - innerRzBase - 5); z <= Math.ceil(cz + innerRzBase + 5); z += 1) {
        for (let x = Math.floor(cx - innerRxBase - 5); x <= Math.ceil(cx + innerRxBase + 5); x += 1) {
          if (y < 88 && ((isLeft && x > -1) || (!isLeft && x < 0))) continue;
          if (y <= 86 && Math.abs(x + 0.5) <= 1.2 && z >= 2 && z <= 7) continue;
          if (y >= 86 && (((x + 0.5) / 18.8) ** 2 + ((z + 1.0) / 11.4) ** 2 < 1.0)) continue;
          if (y >= 82 && z >= 4 && z <= 10 && Math.abs(x + 0.5) <= 3.5) continue;
          const dx = x - cx;
          const dz = z - cz;
          const ang = Math.atan2(dz, dx);
          const flute = Math.max(0, Math.sin(ang * 6)) * (1.1 * f);
          const innerRx = innerRxBase;
          const innerRz = innerRzBase;
          const rx = innerRx + 2.0 + flute;
          const rz = innerRz + 2.0 + flute * 0.7;
          const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
          const qi = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
          if (qo > 1.0 || qi < 1.0) continue;

          const petalFloor = 22 + (dz > 2 ? 7 : 0) + Math.round((Math.cos(ang * 4) * 0.5 + 0.5) * 3.0);
          if (y < petalFloor) continue;

          const isHemGold = y <= petalFloor + 2;
          const isShimmerBand = (y >= 40 && y <= 46) || (y >= 62 && y <= 67);
          const isLeafEdge = Math.sign(dx) === sgn && Math.abs(dz) <= 1.8 && y <= 76 && y >= petalFloor + 3;

          if (isHemGold) {
            add(x, y, z, shimmerTone(x, y, z, p.gold, p.goldDk, p.goldLt), 'brass', bone, 'petal_gold_hem');
          } else if (isShimmerBand) {
            add(x, y, z, shimmerTone(x, y, z, p.mist, p.mistDk, p.mistLt), 'glaze', bone, 'shimmer_tier');
          } else if (isLeafEdge) {
            add(x, y, z, shimmerTone(x, y, z, p.leaf, p.leafDk, p.leafLt), 'foliage', bone, 'side_vine_trim');
          } else {
            add(x, y, z, shimmerTone(x, y, z, p.vir, p.virDk, p.virLt), 'silk', bone, 'skirt_panel');
          }
        }
      }
    }
  }

  return [...store.values()];
}

function buildWearablePayload(opts) {
  const voxels = weaveForestSkirt(opts);
  const grouped = new Map();
  for (const v of voxels) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  return {
    id: SKIRT_ID,
    name: SKIRT_LABEL,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, list]) => ({ bone, voxels: list })),
  };
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const wearable = buildWearablePayload(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const pal = resolveForestColors(opts);
  const all = wearable.wearableParts.flatMap((part) => part.voxels);

  let loX = Infinity, hiX = -Infinity, loY = Infinity, hiY = -Infinity, loZ = Infinity, hiZ = -Infinity;
  for (const v of all) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }

  const grid = new VoxelCraftGrid(
    Math.max(8, hiX - loX + 5),
    Math.max(8, hiY - loY + 5),
    Math.max(8, hiZ - loZ + 5),
    { voxelSizeMeters: SCALE_M, materialKeys: SKIRT_MATS },
  );

  for (const v of all) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const matIndex = SKIRT_MATS.indexOf(v.material) + 1;
    grid.set(v.x - loX + 2, v.y - loY + 2, v.z - loZ + 2, v.color, matIndex > 0 ? matIndex : 1);
  }

  const handle = buildCraftAssetHandle(SKIRT_ID, grid, {
    lodLevel,
    id: SKIRT_ID,
    entryId: SKIRT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['skirt'],
    layer: 2,
    voxelSizeMeters: SCALE_M,
    materialKeys: SKIRT_MATS,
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
    materialKeys: SKIRT_MATS,
    dyePalette: handle.dyePalette,
    garmentMeta: ASSET_ENTRY,
    meta: ASSET_ENTRY,
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default buildVisual;
