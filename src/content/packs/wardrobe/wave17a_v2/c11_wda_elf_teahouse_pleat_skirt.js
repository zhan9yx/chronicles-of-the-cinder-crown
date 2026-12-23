/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_elf_teahouse_pleat_skirt.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Woodland Teahouse Attendant Pleat Skirt.
 * Flowing calf-length celadon-sage accordion-pleated silk skirt with cream linen border,
 * deep-jade front tea-towel half-apron, and twin hanging sash ribbons tipped with brass beads.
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

const SKIRT_ID = 'c11_wda_elf_teahouse_pleat_skirt';
const UNIT_M = 0.01;
const SKIRT_MATS = Object.freeze(['silk', 'fabric', 'brass']);
const SAFE_PARTS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  id: SKIRT_ID,
  entryId: SKIRT_ID,
  label: 'Woodland Teahouse Attendant Pleat Skirt',
  labelZh: '茶室侍者褶裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.026,
  clearanceM: 0.026,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: SAFE_PARTS,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function loadTeaPalette(options) {
  const d = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const celadon = normalizeHexNumber(d.primary, 0x8cb59c);
  const jade = normalizeHexNumber(d.secondary, 0x335b49);
  const cream = normalizeHexNumber(d.accent, 0xebe5d2);
  const bead = normalizeHexNumber(d.metal, 0xcab068);
  const sash = 0x5c7e6a;
  return {
    primary: hexNumberToString(celadon),
    secondary: hexNumberToString(jade),
    accent: hexNumberToString(cream),
    metal: hexNumberToString(bead),
    celadon,
    celadonHi: scaleLinearHex(celadon, 1.15),
    celadonMid: scaleLinearHex(celadon, 0.88),
    celadonDeep: scaleLinearHex(celadon, 0.72),
    jade,
    jadeHi: scaleLinearHex(jade, 1.24),
    jadeDeep: scaleLinearHex(jade, 0.72),
    cream,
    creamShade: scaleLinearHex(cream, 0.86),
    sash,
    sashHi: scaleLinearHex(sash, 1.18),
    bead,
    beadHi: scaleLinearHex(bead, 1.18),
    beadLo: scaleLinearHex(bead, 0.72),
  };
}

function segmentTeaBone(x, y) {
  if (y >= 90) return { bone: 'pelvis', region: 'PELVIS' };
  if (y >= 45) {
    return x < 0
      ? { bone: 'thigh.L', region: 'THIGH_L' }
      : { bone: 'thigh.R', region: 'THIGH_R' };
  }
  return x < 0
    ? { bone: 'shin.L', region: 'SHIN_L' }
    : { bone: 'shin.R', region: 'SHIN_R' };
}

function weaveTeahouseSkirt(pal) {
  const map = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const { bone, region } = segmentTeaBone(ix, iy);
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Calf-length accordion-pleated A-line skirt (y=30..98)
  for (let y = 30; y <= 98; y += 1) {
    const inBelt = y >= 90;
    const f = inBelt ? 0 : (90 - y) / 60;
    const rx = 21.2 + f * 6.8;
    const rz = 13.8 + f * 4.8;
    const count = 192;

    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.78);
      const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.78);

      // Generous lateral stride slits below y=68
      if (!inBelt && y <= 68 && Math.abs(sa) <= 0.30) continue;

      const pleatWave = inBelt ? 0 : Math.sin(a * 20.0) * 0.95;
      const px = cx + sx * (rx + pleatWave);
      const pz = cz + sz * (rz + pleatWave * 0.72);
      const ix = Math.round(px);

      // Clean centerline split for leg animation below y=85
      if (y <= 84 && (ix === -1 || ix === 0) && Math.abs(sa) > 0.25) {
        if (y <= 78) continue;
      }

      if (inBelt) {
        const clasp = sa > 0.92 && Math.abs(ca) < 0.14 && y >= 93 && y <= 95;
        const border = y === 90 || y === 98;
        plot(px, y, pz, clasp ? pal.beadHi : (border ? pal.jadeDeep : pal.jade), clasp ? 'brass' : 'silk');
        plot(cx + sx * (rx - 0.9), y, cz + sz * (rz - 0.9), pal.jadeDeep, 'silk');
      } else if (y <= 34) {
        const stitch = (y === 34) || ((ix >> 1) & 1);
        plot(px, y, pz, stitch ? pal.cream : pal.creamShade, 'fabric');
        plot(cx + sx * (rx - 0.9), y, cz + sz * (rz - 0.9), pal.creamShade, 'fabric');
      } else {
        let col = pal.celadon;
        if (pleatWave > 0.35) col = pal.celadonHi;
        else if (pleatWave < -0.35) col = pal.celadonDeep;
        else if (((y >> 2) + (ix >> 1)) & 1) col = pal.celadonMid;
        plot(px, y, pz, col, 'silk');
        plot(cx + sx * (rx - 0.9), y, cz + sz * (rz - 0.9), pal.celadonDeep, 'silk');
      }
    }
  }

  // Deep-jade front tea-towel half-apron overlapping front pleats (y=56..90)
  for (let y = 56; y <= 90; y += 1) {
    const f = (90 - y) / 60;
    const hw = 7.4 + f * 2.2;
    const zBase = cz + 11.8 + f * 5.0 + 1.05;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const ix = Math.round(cx + dx);
      if (y <= 82 && (ix === -1 || ix === 0)) continue;
      const onTrim = y <= 58 || Math.abs(dx) >= Math.floor(hw);
      const stripe = ((dx >> 1) + (y >> 2)) & 1;
      const col = onTrim ? pal.cream : (stripe ? pal.jade : pal.jadeHi);
      const mat = onTrim ? 'fabric' : 'silk';
      plot(ix, y, zBase, col, mat);
      plot(ix, y, zBase - 1.0, pal.jadeDeep, 'silk');
    }
  }

  // Twin slender hanging sash ribbons tipped with golden brass beads (y=66..92)
  for (const side of [-1, 1]) {
    for (let y = 66; y <= 92; y += 1) {
      const drop = 92 - y;
      const f = Math.max(0, (90 - y) / 60);
      const rx = side * (2.6 + drop * 0.16);
      const rz = cz + 11.8 + f * 5.0 + 1.9 + drop * 0.03;
      const tip = y <= 67;
      plot(cx + rx, y, rz, tip ? pal.beadHi : (drop & 2 ? pal.sash : pal.sashHi), tip ? 'brass' : 'silk');
      plot(cx + rx, y, rz - 0.9, tip ? pal.beadLo : pal.sash, tip ? 'brass' : 'silk');
    }
  }

  return [...map.values()];
}

function buildTeaWearable(options) {
  const pal = loadTeaPalette(options);
  const vox = weaveTeahouseSkirt(pal);
  const partsMap = new Map();
  for (const v of vox) {
    if (!partsMap.has(v.bone)) partsMap.set(v.bone, []);
    partsMap.get(v.bone).push(v);
  }
  return {
    id: SKIRT_ID,
    name: 'Woodland Teahouse Attendant Pleat Skirt',
    voxelSizeMeters: UNIT_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...partsMap.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function fillVoxelGrid(vox, lod) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of vox) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const grid = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: UNIT_M,
    materialKeys: SKIRT_MATS,
  });
  for (const v of vox) {
    if (lod >= 1 && (v.y & 1)) continue;
    const mi = SKIRT_MATS.indexOf(v.material) + 1;
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mi > 0 ? mi : 1);
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const wearable = buildTeaWearable(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const flatVox = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = fillVoxelGrid(flatVox, lodLevel);
  const pal = loadTeaPalette(cfg);
  const gMeta = { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M };
  const handle = buildCraftAssetHandle(SKIRT_ID, grid, {
    lodLevel,
    id: SKIRT_ID,
    entryId: SKIRT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.026,
    clearanceM: 0.026,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: gMeta,
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: SKIRT_MATS,
    dyePalette: pal,
    garmentMeta: gMeta,
    meta: gMeta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
