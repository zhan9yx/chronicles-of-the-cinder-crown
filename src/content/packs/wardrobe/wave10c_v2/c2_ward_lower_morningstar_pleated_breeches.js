/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_lower_morningstar_pleated_breeches.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Morningstar Pleated Breeches.
 * Tailored aristocratic flared-hip riding breeches with pleated thighs, buckled knee garters,
 * espresso riding belt, and crisp morningstar gold outer piping.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BREECHES_ID = 'c2_ward_lower_morningstar_pleated_breeches';
const CELL_M = 0.01;
const MAT_PALETTE = Object.freeze(['silk', 'fabric', 'brass']);
const MAT_SLOT = Object.freeze({ silk: 1, fabric: 2, brass: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BREECHES_ID,
  entryId: BREECHES_ID,
  label: 'Morningstar Pleated Breeches',
  labelZh: '晨星百褶骑士马裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: CELL_M,
  materialId: 'silk',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function offsetHex(hex, shift) {
  const r = Math.min(255, Math.max(0, ((hex >> 16) & 255) + shift));
  const g = Math.min(255, Math.max(0, ((hex >> 8) & 255) + shift));
  const b = Math.min(255, Math.max(0, (hex & 255) + shift));
  return (r << 16) | (g << 8) | b;
}

function clothGrain(x, y, z) {
  return ((((x >> 1) * 17 + (y >> 1) * 31 + (z >> 1) * 43) & 7) - 3) * 3;
}

function roundedTube(dx, dz, rx, rz, p = 3.8) {
  return Math.pow(Math.abs(dx / rx), p) + Math.pow(Math.abs(dz / rz), p);
}

function buildBreechesVoxels(palette) {
  const store = new Map();
  const CANON_REGION = {
    pelvis: 'PELVIS',
    'thigh.L': 'THIGH_L',
    'thigh.R': 'THIGH_R',
    'shin.L': 'SHIN_L',
    'shin.R': 'SHIN_R',
  };
  const put = (x, y, z, color, material, bone, region) => {
    const key = `${x},${y},${z}`;
    if (!store.has(key)) {
      store.set(key, { x, y, z, color: color & 0xffffff, material, bone, region: CANON_REGION[bone] || region });
    }
  };

  const pcx = -0.5;
  const pcz = -1.0;

  // Fitted aristocratic waistband & hip seat (y = 89..99) clearing body [-17..16, -10..8]
  for (let y = 89; y <= 99; y += 1) {
    const rxI = 20.4;
    const rzI = 13.0;
    const rxO = 22.4;
    const rzO = 14.8;
    for (let x = -24; x <= 23; x += 1) {
      for (let z = -17; z <= 15; z += 1) {
        const dx = x - pcx;
        const dz = z - pcz;
        if (roundedTube(dx, dz, rxO, rzO, 4.0) > 1.0) continue;
        if (roundedTube(dx, dz, rxI, rzI, 4.0) < 1.0) continue;
        if (y === 89 && z >= 12 && x >= 6 && x <= 11) continue;

        const gr = clothGrain(x, y, z);
        const isBelt = y >= 95 && y <= 98;
        const isBuckle = isBelt && dz > 11.8 && Math.abs(dx) <= 2.4;
        const isSeam = Math.abs(dx) < 0.8 && dz > 11.3;

        if (isBuckle || isSeam) {
          put(x, y, z, offsetHex(palette.gold, gr), 'brass', 'pelvis', 'belt_buckle');
        } else if (isBelt) {
          put(x, y, z, offsetHex(palette.espresso, gr), 'fabric', 'pelvis', 'riding_belt');
        } else {
          put(x, y, z, offsetHex(palette.navy, gr), 'silk', 'pelvis', 'hip_seat');
        }
      }
    }
  }

  // Bifurcated flared-thigh riding legs tapering into buckled knee garters (y = 32..88)
  for (const side of ['L', 'R']) {
    const left = side === 'L';
    const xDir = left ? -1 : 1;

    // Upper hip-to-crotch flared pleated seat (y = 70..88) splitting cleanly left/right
    for (let y = 70; y <= 88; y += 1) {
      const u = (88 - y) / 18;
      const rxO = 22.4 + Math.sin(u * Math.PI) * 1.4;
      const rzO = 14.8 + Math.sin(u * Math.PI) * 0.5;
      const rxI = rxO - 2.0;
      const rzI = rzO - 2.0;
      const xMin = left ? -26 : 0;
      const xMax = left ? -1 : 25;
      for (let x = xMin; x <= xMax; x += 1) {
        for (let z = -17; z <= 16; z += 1) {
          const dx = x - pcx;
          const dz = z - pcz;
          if (roundedTube(dx, dz, rxO, rzO, 3.8) > 1.0) continue;
          if (roundedTube(dx, dz, rxI, rzI, 3.8) < 1.0) continue;
          const gr = clothGrain(x, y, z);
          const isOuterStripe = Math.abs(dx) > rxO - 2.2 && Math.abs(dz) <= 1.2;
          const isPleat = ((Math.abs(Math.round(dx)) % 4) === 0);
          if (isOuterStripe) {
            put(x, y, z, offsetHex(palette.gold, gr), 'brass', `thigh.${side}`, 'brass_piping');
          } else {
            put(x, y, z, offsetHex(isPleat ? palette.navyPleat : palette.navy, gr), 'silk', `thigh.${side}`, 'breeches_hip');
          }
        }
      }
    }

    // Distinct tubular riding legs below the hip bifurcation (y = 32..69)
    for (let y = 32; y <= 69; y += 1) {
      const isThigh = y >= 45;
      const bone = isThigh ? `thigh.${side}` : `shin.${side}`;
      const cx = left ? -11.5 : 10.5;
      const cz = isThigh ? -0.5 : (y >= 38 ? -1.4 : -2.6);
      const t = isThigh ? (y - 45) / 24 : (y - 32) / 13;

      const jodhpurBulge = isThigh ? Math.sin(t * Math.PI) * 1.6 : 0;
      const rxI = isThigh ? (7.8 + t * 2.4) : (7.0 + t * 0.6);
      const rzI = isThigh ? (8.6 + t * 2.2) : (7.0 + t * 0.8);
      const rxO = rxI + 1.8 + jodhpurBulge;
      const rzO = rzI + 1.8 + jodhpurBulge * 0.35;

      const xMin = left ? -26 : 0;
      const xMax = left ? -1 : 25;

      for (let x = xMin; x <= xMax; x += 1) {
        for (let z = Math.floor(cz - rzO - 1); z <= Math.ceil(cz + rzO + 1); z += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if (roundedTube(dx, dz, rxO, rzO, 3.8) > 1.0) continue;
          if (roundedTube(dx, dz, rxI, rzI, 3.8) < 1.0) continue;
          // At top junction y=67..69 ensure smooth overlap with the flared hip seat above
          const gr = clothGrain(x, y, z);
          const outer = left ? dx < 0 : dx >= 0;
          const isOuterStripe = outer && Math.abs(dx) > rxO - 2.4 && Math.abs(dz) <= 1.2;
          const isGarter = y >= 33 && y <= 36;
          const isGarterBuckle = isGarter && outer && Math.abs(dx) > rxO - 2.6 && Math.abs(dz) <= 1.6;
          const isPleat = isThigh && y >= 58 && ((Math.abs(Math.round(dx)) % 3) === 0);

          if (isGarterBuckle || isOuterStripe) {
            put(x, y, z, offsetHex(palette.gold, gr), 'brass', bone, 'brass_piping');
          } else if (isGarter) {
            put(x, y, z, offsetHex(palette.espresso, gr), 'fabric', bone, 'knee_garter');
          } else if (y === 32) {
            put(x, y, z, offsetHex(palette.navyDark, gr), 'fabric', bone, 'cuff_hem');
          } else {
            const col = isPleat ? palette.navyPleat : (y < 45 ? palette.navyDark : palette.navy);
            put(x, y, z, offsetHex(col, gr), 'silk', bone, isThigh ? 'breeches_thigh' : 'breeches_calf');
          }
        }
      }
    }

    // Small decorative side-pocket button row at outer hip
    const hipX = left ? -22 : 21;
    for (let y = 80; y <= 84; y += 2) {
      put(hipX + xDir, y, 1, palette.gold, 'brass', `thigh.${side}`, 'hip_button');
    }
  }

  return [...store.values()];
}

function wrapWearable(palette) {
  const list = buildBreechesVoxels(palette);
  const grouped = new Map();
  for (const v of list) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  return {
    id: BREECHES_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: CELL_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function packGrid(wearable, lodLevel) {
  let loX = Infinity; let hiX = -Infinity;
  let loY = Infinity; let hiY = -Infinity;
  let loZ = Infinity; let hiZ = -Infinity;
  const kept = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (v.y & 1)) continue;
      if (v.x < loX) loX = v.x;
      if (v.x > hiX) hiX = v.x;
      if (v.y < loY) loY = v.y;
      if (v.y > hiY) hiY = v.y;
      if (v.z < loZ) loZ = v.z;
      if (v.z > hiZ) hiZ = v.z;
      kept.push(v);
    }
  }
  const grid = new VoxelCraftGrid(
    Math.max(1, hiX - loX + 1),
    Math.max(1, hiY - loY + 1),
    Math.max(1, hiZ - loZ + 1),
    { voxelSizeMeters: CELL_M, materialKeys: MAT_PALETTE },
  );
  for (const v of kept) {
    grid.set(v.x - loX, v.y - loY, v.z - loZ, v.color, MAT_SLOT[v.material] || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(src.primary, 0x223354);
  const espresso = normalizeHexNumber(src.secondary, 0x472d1d);
  const gold = normalizeHexNumber(src.accent ?? src.metal, 0xdcb44c);

  const palette = {
    navy,
    navyPleat: offsetHex(navy, -16),
    navyDark: offsetHex(navy, -26),
    espresso,
    gold,
  };
  const dyePalette = {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(espresso),
    accent: hexNumberToString(gold),
  };

  const wearable = wrapWearable(palette);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(BREECHES_ID, grid, {
    lodLevel,
    id: BREECHES_ID,
    entryId: BREECHES_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlot: 'outer_bottom',
    mountSlots: ['outer_bottom'],
    layer: 2,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
