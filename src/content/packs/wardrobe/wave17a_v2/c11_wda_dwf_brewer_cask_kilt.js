/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_dwf_brewer_cask_kilt.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Oak-Stave Pleated Brewer Cask Kilt.
 * Barrel-bowed coopered oak-stave kilt bound by three hammered iron cask hoops,
 * a folded unbleached linen wipe towel at front-left, and a sculpted brass bung-key charm on right hip.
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

const CASK_KILT_ID = 'c11_wda_dwf_brewer_cask_kilt';
const STEP_M = 0.01;
const BREWER_MATERIALS = Object.freeze(['timber', 'fabric', 'iron', 'brass']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  id: CASK_KILT_ID,
  entryId: CASK_KILT_ID,
  label: 'Oak-Stave Pleated Brewer Cask Kilt',
  labelZh: '酿酒橡木桶裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.028,
  clearanceM: 0.028,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'timber',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: PROTECTED,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixBrewerTones(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const oak = normalizeHexNumber(src.primary, 0x70492b);
  const grain = normalizeHexNumber(src.secondary, 0x91633d);
  const linen = normalizeHexNumber(src.accent, 0xe0d7bf);
  const iron = normalizeHexNumber(src.metal, 0x3b4047);
  const brass = 0xcba142;
  return {
    primary: hexNumberToString(oak),
    secondary: hexNumberToString(grain),
    accent: hexNumberToString(linen),
    metal: hexNumberToString(iron),
    oak,
    oakWarm: scaleLinearHex(oak, 1.18),
    oakShade: scaleLinearHex(oak, 0.72),
    grain,
    grainHi: scaleLinearHex(grain, 1.16),
    linen,
    linenFold: scaleLinearHex(linen, 0.84),
    linenEdge: scaleLinearHex(linen, 0.72),
    iron,
    ironHi: scaleLinearHex(iron, 1.32),
    ironLo: scaleLinearHex(iron, 0.72),
    brass,
    brassHi: scaleLinearHex(brass, 1.2),
    brassLo: scaleLinearHex(brass, 0.74),
  };
}

function stavePaint(pal, x, y, theta) {
  const seam = Math.abs(Math.sin(theta * 8.0)) < 0.14;
  const wave = ((x >> 1) + (y >> 2)) & 3;
  if (seam) return pal.oakShade;
  if (wave === 0) return pal.grainHi;
  if (wave === 1) return pal.grain;
  if (wave === 2) return pal.oakWarm;
  return pal.oak;
}

function generateBrewerKilt(pal) {
  const cells = new Map();
  const centerX = -0.5;
  const centerZ = -1.0;

  const stamp = (rx, ry, rz, color, material, forcedBone, forcedRegion) => {
    const x = Math.round(rx);
    const y = Math.round(ry);
    const z = Math.round(rz);
    let bone = forcedBone;
    let region = forcedRegion;
    if (!bone) {
      if (y >= 89) {
        bone = 'pelvis';
        region = 'PELVIS';
      } else if (x < 0) {
        bone = 'thigh.L';
        region = 'THIGH_L';
      } else {
        bone = 'thigh.R';
        region = 'THIGH_R';
      }
    }
    cells.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  // Barrel-bowed coopered cask kilt from y=49..97
  for (let y = 49; y <= 97; y += 1) {
    const u = (y - 49) / 48;
    const barrelBow = Math.sin(u * Math.PI) * 3.8;
    const radX = 21.0 + barrelBow;
    const radZ = 13.4 + barrelBow * 0.72;
    const onHoop = (y >= 54 && y <= 56) || (y >= 76 && y <= 78) || (y >= 92 && y <= 95);
    const isWaist = y >= 89;
    const arcCount = 240;

    for (let k = 0; k < arcCount; k += 1) {
      const th = (k / arcCount) * Math.PI * 2;
      const cs = Math.cos(th);
      const sn = Math.sin(th);
      const sx = Math.sign(cs) * Math.pow(Math.abs(cs), 0.8);
      const sz = Math.sign(sn) * Math.pow(Math.abs(sn), 0.8);

      // Sturdy stride slits on sides (y=49..73)
      if (!isWaist && y <= 73 && Math.abs(sn) <= 0.34) continue;

      const staveBump = onHoop ? 0.4 : Math.sin(th * 16.0) * 0.65;
      const px = centerX + sx * (radX + staveBump);
      const pz = centerZ + sz * (radZ + staveBump * 0.72);
      const ix = Math.round(px);

      // Split front/back neatly at centerline below y=84 for clean leg articulation
      if (y <= 82 && (ix === -1 || ix === 0) && Math.abs(sn) > 0.25) {
        if (y <= 74) continue;
      }

      if (onHoop) {
        const rivet = (k % 18 === 0) && (y === 55 || y === 77 || y === 93);
        const hCol = rivet ? pal.brassHi : ((k >> 2) & 1 ? pal.iron : pal.ironHi);
        stamp(px, y, pz, hCol, rivet ? 'brass' : 'iron');
        stamp(centerX + sx * (radX - 0.9), y, centerZ + sz * (radZ - 0.9), pal.ironLo, 'iron');
      } else {
        const wCol = stavePaint(pal, ix, y, th);
        stamp(px, y, pz, wCol, 'timber');
        stamp(centerX + sx * (radX - 0.9), y, centerZ + sz * (radZ - 0.9), pal.oakShade, 'timber');
      }
    }
    // Weld waist centerline front & back for guaranteed 26-connectivity
    if (y >= 90) {
      const fz = Math.round(centerZ + radZ);
      const bz = Math.round(centerZ - radZ);
      const wMat = onHoop ? 'iron' : 'timber';
      const wCol = onHoop ? pal.iron : pal.oak;
      stamp(-1, y, fz, wCol, wMat, 'pelvis', 'PELVIS');
      stamp(0, y, fz, wCol, wMat, 'pelvis', 'PELVIS');
      stamp(-1, y, bz, wCol, wMat, 'pelvis', 'PELVIS');
      stamp(0, y, bz, wCol, wMat, 'pelvis', 'PELVIS');
    }
  }

  // Front-left folded unbleached linen wipe towel tucked beneath upper iron hoop (x=-12..-5, y=68..93)
  for (let y = 68; y <= 93; y += 1) {
    const u = (y - 49) / 48;
    const bowZ = Math.sin(u * Math.PI) * 3.8 * 0.72;
    const baseZ = centerZ + 11.8 + bowZ;
    for (let dx = -12; dx <= -5; dx += 1) {
      const sway = (93 - y) * 0.08;
      const hem = y <= 70 || dx === -12 || dx === -5;
      const fold = ((dx + 12) & 1) === 0;
      const col = hem ? pal.linenEdge : (fold ? pal.linen : pal.linenFold);
      stamp(dx, y, baseZ + 0.8 + sway, col, 'fabric');
      // Inner bridging layer so towel is fully attached to kilt body
      stamp(dx, y, baseZ - 0.2 + sway, pal.linenFold, 'fabric');
    }
  }

  // Brass bung-key charm dangling on right hip (attached at upper hoop y=92..94)
  for (let y = 76; y <= 93; y += 1) {
    const u = (y - 49) / 48;
    const bowX = Math.sin(u * Math.PI) * 3.8;
    const anchorX = Math.round(19.6 + bowX + 0.5);
    const keyZ = 2;
    const isBit = y <= 80;
    const isBow = y >= 89;
    // Key shaft attached into outer cask wall
    stamp(anchorX, y, keyZ, (y & 1) ? pal.brass : pal.brassLo, 'brass');
    stamp(anchorX - 1, y, keyZ, pal.brassLo, 'brass');
    if (isBit) {
      stamp(anchorX + 1, y, keyZ, pal.brassHi, 'brass');
    }
    if (isBow) {
      stamp(anchorX, y, keyZ + 1, pal.brassHi, 'brass');
      stamp(anchorX, y, keyZ - 1, pal.brassHi, 'brass');
    }
  }

  return [...cells.values()];
}

function makeWearablePayload(opts) {
  const pal = mixBrewerTones(opts);
  const voxelList = generateBrewerKilt(pal);
  const buckets = new Map();
  for (const v of voxelList) {
    let arr = buckets.get(v.bone);
    if (!arr) {
      arr = [];
      buckets.set(v.bone, arr);
    }
    arr.push(v);
  }
  return {
    id: CASK_KILT_ID,
    name: 'Oak-Stave Pleated Brewer Cask Kilt',
    voxelSizeMeters: STEP_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function rasterizeGrid(voxelList, lod) {
  let lx = Infinity, ly = Infinity, lz = Infinity;
  let hx = -Infinity, hy = -Infinity, hz = -Infinity;
  for (const p of voxelList) {
    if (p.x < lx) lx = p.x;
    if (p.y < ly) ly = p.y;
    if (p.z < lz) lz = p.z;
    if (p.x > hx) hx = p.x;
    if (p.y > hy) hy = p.y;
    if (p.z > hz) hz = p.z;
  }
  const g = new VoxelCraftGrid(hx - lx + 3, hy - ly + 3, hz - lz + 3, {
    voxelSizeMeters: STEP_M,
    materialKeys: BREWER_MATERIALS,
  });
  for (const p of voxelList) {
    if (lod >= 1 && (p.y & 1)) continue;
    const matIdx = BREWER_MATERIALS.indexOf(p.material) + 1;
    g.set(p.x - lx + 1, p.y - ly + 1, p.z - lz + 1, p.color, matIdx > 0 ? matIdx : 1);
  }
  return g;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const wearable = makeWearablePayload(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const flat = [];
  for (const part of wearable.wearableParts) flat.push(...part.voxels);
  const grid = rasterizeGrid(flat, lodLevel);
  const pal = mixBrewerTones(cfg);
  const metaObj = { ...ASSET_ENTRY, voxelSizeMeters: STEP_M };
  const handle = buildCraftAssetHandle(CASK_KILT_ID, grid, {
    lodLevel,
    id: CASK_KILT_ID,
    entryId: CASK_KILT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.028,
    clearanceM: 0.028,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'timber',
    garmentMeta: metaObj,
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: BREWER_MATERIALS,
    dyePalette: pal,
    garmentMeta: metaObj,
    meta: metaObj,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
