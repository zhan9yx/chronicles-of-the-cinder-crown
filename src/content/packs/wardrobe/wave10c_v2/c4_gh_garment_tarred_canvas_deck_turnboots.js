/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_gh_garment_tarred_canvas_deck_turnboots.js
 * Wave-27B Hero Wearable v3 (footwear_shoes / footwear, L2): Tarred Canvas Deck Turnboots.
 * Low-profile sea-dog turnboots with wide flared turned-down canvas cuff, tarred weatherproof vamp,
 * timber-tar deck sole welt, rope pull loops, and brass grommets.
 * Zero three imports. Zero U+00B7. Zero emojis. Lazy build export.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DTB_ID = 'c4_gh_garment_tarred_canvas_deck_turnboots';
const STEP = 0.01;
const D_MATS = Object.freeze(['fabric', 'timber', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DTB_ID,
  entryId: DTB_ID,
  label: 'Tarred Canvas Deck Turnboots',
  labelZh: '沥青帆布甲板翻筒靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 2,
  sourceRefPath: 'src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyEntries.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function deckColors(opt) {
  const p = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const tar = normalizeHexNumber(p.primary, 0x26292e);
  const canvas = normalizeHexNumber(p.secondary, 0x767060);
  const brass = normalizeHexNumber(p.accent ?? p.metal, 0xcba14a);
  return {
    primary: hexNumberToString(tar),
    secondary: hexNumberToString(canvas),
    accent: hexNumberToString(brass),
    raw: {
      tar,
      tarHi: scaleLinearHex(tar, 1.32),
      tarDk: scaleLinearHex(tar, 0.72),
      sole: 0x3b2c20,
      soleDk: 0x221912,
      soleHi: 0x523e2e,
      canvas,
      canvasHi: scaleLinearHex(canvas, 1.18),
      canvasDk: scaleLinearHex(canvas, 0.78),
      brass,
      brassHi: scaleLinearHex(brass, 1.2),
      brassDk: scaleLinearHex(brass, 0.76),
    },
  };
}

function sailorWeave(base, hi, dk, x, y, z) {
  const k = ((x >> 1) * 3 + (y >> 1) * 9 + (z >> 1) * 7) % 6;
  if (k === 0) return hi;
  if (k === 3) return dk;
  if (k === 4) return scaleLinearHex(base, 0.92);
  return base;
}

function buildDeckTurnboots(pal) {
  const r = pal.raw;
  const parts = [];

  const slices = [
    [5.5, -8, 16], [5.5, -8, 17], [5.5, -8, 17], [5.5, -8, 16],
    [5.0, -8, 15], [4.5, -8, 12], [4.5, -8, 9], [4.0, -7, 7],
    [3.5, -7, 4], [3.5, -7, 3], [3.5, -6, 2], [3.5, -6, 1],
  ];

  for (const sgn of [-1, 1]) {
    const isLeft = sgn < 0;
    const fx = isLeft ? -12.5 : 11.5;
    const footBone = isLeft ? 'foot.L' : 'foot.R';
    const shinBone = isLeft ? 'shin.L' : 'shin.R';
    const fSet = new Map();
    const sSet = new Map();

    const put = (map, bone, x, y, z, col, mat, _region) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      const canonRegion = bone === 'foot.L' ? 'FOOT_L'
        : bone === 'foot.R' ? 'FOOT_R'
        : bone === 'shin.L' ? 'SHIN_L'
        : 'SHIN_R';
      map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: col, material: mat, bone, region: canonRegion });
    };

    // Wide non-slip flat deck sole & rounded tarred storm vamp (y=0..11)
    for (let y = 0; y <= 11; y += 1) {
      const [hw, bz0, bz1] = slices[y];
      const padX = y <= 1 ? 2.8 : 2.2;
      const padZ = y <= 1 ? 2.9 : 2.4;
      for (let z = bz0 - 3; z <= bz1 + 3; z += 1) {
        const toeDrop = z > bz1 ? (z - bz1) * 0.45 : 0;
        for (let x = Math.floor(fx - hw - padX); x <= Math.ceil(fx + hw + padX); x += 1) {
          const dx = Math.abs(x - fx);
          if (dx <= hw + 1.1 && z >= bz0 - 1.1 && z <= bz1 + 1.1) continue;
          if (dx > hw + padX - toeDrop) continue;
          if (z < bz0 - padZ || z > bz1 + padZ) continue;
          if (y <= 1) {
            const col = sailorWeave(r.sole, r.soleHi, r.soleDk, x, y, z);
            put(fSet, footBone, x, y, z, col, 'timber', 'deck_sole');
          } else {
            const isGrommet = y >= 7 && y <= 10 && z >= bz1 + 1 && Math.abs(dx - 1.8) < 0.9;
            const col = isGrommet
              ? sailorWeave(r.brass, r.brassHi, r.brassDk, x, y, z)
              : sailorWeave(r.tar, r.tarHi, r.tarDk, x, y, z);
            put(fSet, footBone, x, y, z, col, isGrommet ? 'brass' : 'fabric', isGrommet ? 'grommet' : 'tar_vamp');
          }
        }
      }
    }

    // Rounded storm toe cap roof
    for (let z = 12; z <= 19; z += 1) {
      const ry = z <= 15 ? 6 : (z <= 17 ? 5 : 4);
      for (let x = Math.floor(fx - 5.2); x <= Math.ceil(fx + 5.2); x += 1) {
        if (Math.abs(x - fx) > 5.4 - Math.max(0, z - 16) * 1.1) continue;
        put(fSet, footBone, x, ry, z, sailorWeave(r.tar, r.tarHi, r.tarDk, x, ry, z), 'fabric', 'toe_cap');
      }
    }

    // Short ankle shaft (y=12..16) + thick outward turned-down sail-canvas cuff (y=17..23)
    for (let y = 12; y <= 23; y += 1) {
      const cz = y <= 15 ? -3.0 : (y <= 20 ? -3.5 : -4.0);
      const sx = isLeft ? (y >= 21 ? -12.0 : -12.5) : (y >= 21 ? 11.0 : 11.5);
      const baseRx = y <= 15 ? 3.5 : (y <= 20 ? 3.6 : 4.1);
      const baseRz = y <= 15 ? 3.5 : (y <= 20 ? 3.6 : 4.1);
      const turned = y >= 17;
      const rollBulge = turned ? (y === 19 || y === 20 ? 1.15 : 0.7) : 0;
      const aPad = y === 12 ? 0.7 : 0;
      const rxOut = baseRx + 2.4 + rollBulge + aPad;
      const rzOut = baseRz + 2.4 + rollBulge + aPad;
      const rxIn = baseRx + 1.25 + aPad;
      const rzIn = baseRz + 1.25 + aPad;

      for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
        for (let x = Math.floor(sx - rxOut - 1); x <= Math.ceil(sx + rxOut + 1); x += 1) {
          const dx = x - sx;
          const dz = z - cz;
          if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;
          if ((dx / rxIn) ** 2 + (dz / rzIn) ** 2 < 1.0) continue;

          if (turned) {
            const isBand = y === 22;
            const isOuterStud = y === 20 && sgn * dx > rxOut * 0.72 && Math.abs(dz) <= 1.2;
            const col = isOuterStud
              ? sailorWeave(r.brass, r.brassHi, r.brassDk, x, y, z)
              : (isBand ? sailorWeave(r.tar, r.tarHi, r.tarDk, x, y, z) : sailorWeave(r.canvas, r.canvasHi, r.canvasDk, x, y, z));
            put(sSet, shinBone, x, y, z, col, isOuterStud ? 'brass' : 'fabric', isOuterStud ? 'cuff_stud' : 'turned_cuff');
          } else {
            const isEyelet = dz > rzIn * 0.68 && (y === 13 || y === 15) && Math.abs(dx) <= 1.3;
            const col = isEyelet
              ? sailorWeave(r.brass, r.brassHi, r.brassDk, x, y, z)
              : sailorWeave(r.tar, r.tarHi, r.tarDk, x, y, z);
            put(sSet, shinBone, x, y, z, col, isEyelet ? 'brass' : 'fabric', isEyelet ? 'eyelet' : 'ankle_shaft');
          }
        }
      }

      // Aft rope pull loop on back of turned cuff (y=19..24)
      if (y >= 19 && y <= 23) {
        const lz = Math.floor(cz - rzOut) - (y === 21 || y === 22 ? 1 : 0);
        put(sSet, shinBone, sx, y, lz, r.canvasHi, 'fabric', 'pull_loop');
        put(sSet, shinBone, sx + sgn, y, lz, r.canvasDk, 'fabric', 'pull_loop');
      }
    }

    // Ankle transition collar (y=10..13) for 26-connectivity
    const az = -2.0;
    for (let y = 10; y <= 13; y += 1) {
      for (let z = -9; z <= 5; z += 1) {
        for (let x = Math.floor(fx - 7); x <= Math.ceil(fx + 7); x += 1) {
          const dOut = ((x - fx) / 6.3) ** 2 + ((z - az) / 6.5) ** 2;
          const dIn = ((x - fx) / 5.3) ** 2 + ((z - az) / 5.4) ** 2;
          if (dOut <= 1.0 && dIn >= 1.0) {
            const col = sailorWeave(r.tar, r.tarHi, r.tarDk, x, y, z);
            if (y <= 11) put(fSet, footBone, x, y, z, col, 'fabric', 'ankle_bridge');
            else put(sSet, shinBone, x, y, z, col, 'fabric', 'ankle_bridge');
          }
        }
      }
    }

    parts.push({ bone: footBone, voxels: [...fSet.values()] });
    parts.push({ bone: shinBone, voxels: [...sSet.values()] });
  }

  return parts;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const pal = deckColors(o);
  const wearableParts = buildDeckTurnboots(pal);

  const wearable = {
    id: DTB_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: STEP,
    hostSlot: 'footwear_shoes',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'footwear',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const g = new VoxelCraftGrid(64, 48, 48, { voxelSizeMeters: STEP, materialKeys: [...D_MATS] });
  for (const part of wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (v.y & 1)) continue;
      g.set(v.x + 32, v.y, v.z + 20, v.color, v.material);
    }
  }

  const handle = buildCraftAssetHandle(DTB_ID, g, {
    lodLevel,
    id: DTB_ID,
    entryId: DTB_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: D_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
