/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_gh_garment_plumed_cocked_bicorne_hat.js
 * Wave-27C V3 Hero Wearable Headwear (L2): Plumed Cocked Bicorne Hat.
 * Naval fore-and-aft cocked wool bicorne with gilded brass braid, cockade pin, and crimson feather plume.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BICORNE_ID = 'c4_gh_garment_plumed_cocked_bicorne_hat';
const VOX_SIZE = 0.01;
const OFFSET_M = 0.022;
const MAT_LIST = Object.freeze(['fabric', 'brass', 'feather']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BICORNE_ID,
  entryId: BICORNE_ID,
  label: 'Plumed Cocked Bicorne Hat',
  labelZh: '羽饰双角海军礼帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['head_cavity']),
  coexistsWith: Object.freeze(['hair.under_hat']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyEntries.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeAdmiraltyColors(options) {
  const input = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const navy = normalizeHexNumber(input.primary, 0x1a2840);
  const braid = normalizeHexNumber(input.metal ?? input.secondary, 0xe2b749);
  const scarlet = normalizeHexNumber(input.accent, 0xc83236);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(braid),
    accent: hexNumberToString(scarlet),
    metal: hexNumberToString(braid),
    navyRamp: [
      scaleLinearHex(navy, 0.70),
      scaleLinearHex(navy, 0.86),
      navy,
      scaleLinearHex(navy, 1.18),
      scaleLinearHex(navy, 1.32),
    ],
    brassRamp: [
      scaleLinearHex(braid, 0.76),
      scaleLinearHex(braid, 0.90),
      braid,
      scaleLinearHex(braid, 1.10),
    ],
    plumeRamp: [
      scaleLinearHex(scarlet, 0.68),
      scaleLinearHex(scarlet, 0.84),
      scarlet,
      scaleLinearHex(scarlet, 1.14),
      scaleLinearHex(scarlet, 1.28),
    ],
  };
}

function plotBicorne(store, x, y, z, color, material) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  store.set(`${xi},${yi},${zi}`, {
    x: xi,
    y: yi,
    z: zi,
    color,
    material,
    bone: 'head',
    region: 'HEAD',
  });
}

function sculptCockedBicorne(colors) {
  const cells = new Map();
  const pick = (ramp, a, b, c) => ramp[Math.abs((a * 11 + b * 23 + c * 7) % ramp.length)];
  const midX = -0.5;
  const midZ = -1.0;

  // Inner crown dome resting cleanly on skull top (y=174..186; skull maxY=183, x=[-10,9], z=[-13,11])
  for (let y = 174; y <= 186; y += 1) {
    const frac = (y - 174) / 12;
    const rx = 11.8 - frac * 1.4;
    const rz = 13.0 - frac * 1.6;
    const solidTop = y >= 184;
    for (let z = -16; z <= 14; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - midX;
        const dz = z - midZ;
        const dOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (dOut > 1.0) continue;
        if (!solidTop) {
          const dIn = (dx / (rx - 1.9)) ** 2 + (dz / (rz - 1.9)) ** 2;
          if (dIn < 1.0) continue;
          if (y <= 183 && x >= -10 && x <= 9 && z >= -13 && z <= 11) continue;
        }
        plotBicorne(cells, x, y, z, pick(colors.navyRamp, x, y, z), 'fabric');
      }
    }
  }

  // Wide sweeping crescent brim walls cocked fore (+Z) and aft (-Z) into sharp side horns
  for (const side of [-1, 1]) {
    for (let x = -23; x <= 22; x += 1) {
      const dx = x - midX;
      const absDx = Math.abs(dx);
      const wingT = Math.min(1, absDx / 22.5);
      const archTop = Math.round(192 - Math.pow(wingT, 1.35) * 14);
      const baseY = Math.round(175 + wingT * 2.2);
      const zCurve = midZ + side * (12.8 * (1 - wingT * wingT * 0.88));
      const thickness = side > 0 ? [0, 1, 2] : [0, -1, -2];
      for (let y = baseY; y <= archTop; y += 1) {
        for (const dz of thickness) {
          const gz = Math.round(zCurve + dz);
          const isUpperBraid = y >= archTop - 1;
          const isLowerTrim = y === baseY && Math.abs(dz) >= 1;
          const isLaceLoop = side === 1 && Math.abs(dx) <= 1.2 && y >= 179 && y <= archTop - 2;
          if (isUpperBraid || isLowerTrim || isLaceLoop) {
            plotBicorne(cells, x, y, gz, pick(colors.brassRamp, x, y, gz), 'brass');
          } else {
            plotBicorne(cells, x, y, gz, pick(colors.navyRamp, x, y, gz), 'fabric');
          }
        }
      }
    }
  }

  // Connect inner crown base to outer flared side horn bridges so components26 === 1
  for (const side of [-1, 1]) {
    for (let y = 175; y <= 179; y += 1) {
      for (let z = -11; z <= 9; z += 1) {
        const edgeX = side > 0 ? 11 : -12;
        for (let k = 0; k <= 4; k += 1) {
          const px = edgeX + side * k;
          if (Math.abs(z - midZ) <= 10 - k * 1.6) {
            plotBicorne(cells, px, y, z, pick(colors.navyRamp, px, y, z), 'fabric');
          }
        }
      }
    }
  }

  // Admiralty cockade rosette on front brim (+Z)
  const ckx = 0;
  const cky = 185;
  const ckz = 14;
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > 3.2) continue;
      if (dist <= 1.5) {
        plotBicorne(cells, ckx + dx, cky + dy, ckz + 1, pick(colors.brassRamp, dx, dy, 1), 'brass');
        plotBicorne(cells, ckx + dx, cky + dy, ckz, pick(colors.brassRamp, dx, dy, 0), 'brass');
      } else {
        plotBicorne(cells, ckx + dx, cky + dy, ckz, pick(colors.plumeRamp, dx, dy, 0), 'feather');
      }
    }
  }

  // Sweeping layered crimson feather plume arching up and rightward across front horn
  for (let i = 0; i <= 44; i += 1) {
    const t = i / 44;
    const fx = 0.5 + t * 15.5;
    const fy = 186 + Math.sin(t * Math.PI * 0.92) * 11.5 - t * 2.5;
    const fz = 13.8 - t * 6.5;
    const thickness = Math.max(1.0, 2.2 * Math.sin(t * Math.PI) + 0.7);
    for (let dy = -Math.ceil(thickness); dy <= Math.ceil(thickness); dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.hypot(dy, dz * 1.2) > thickness) continue;
        const shade = dy > 0 ? colors.plumeRamp[4] : (dy < 0 ? colors.plumeRamp[0] : pick(colors.plumeRamp, i, dy, dz));
        plotBicorne(cells, fx, fy + dy, fz + dz, shade, 'feather');
      }
    }
  }

  return [...cells.values()];
}

function packGrid(voxels, lodLevel) {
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
  const factor = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((hiX - loX + 1) / factor) + 2),
    Math.max(4, Math.ceil((hiY - loY + 1) / factor) + 2),
    Math.max(4, Math.ceil((hiZ - loZ + 1) / factor) + 2),
    { voxelSizeMeters: VOX_SIZE * factor, materialKeys: MAT_LIST },
  );
  for (const v of voxels) {
    const idx = MAT_LIST.indexOf(v.material) + 1;
    g.set(
      Math.floor((v.x - loX) / factor) + 1,
      Math.floor((v.y - loY) / factor) + 1,
      Math.floor((v.z - loZ) / factor) + 1,
      v.color,
      idx > 0 ? idx : 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const colors = makeAdmiraltyColors(opts);
  const voxList = sculptCockedBicorne(colors);
  const wearable = {
    id: BICORNE_ID,
    name: BICORNE_ID,
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels: voxList }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packGrid(voxList, lod);
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE };
  const handle = buildCraftAssetHandle(BICORNE_ID, grid, {
    lodLevel: lod,
    id: BICORNE_ID,
    entryId: BICORNE_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: meta,
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: {
      primary: colors.primary,
      secondary: colors.secondary,
      accent: colors.accent,
      metal: colors.metal,
    },
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
