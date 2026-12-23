/**
 * @file src/content/packs/wardrobe/wave10c_v2/c6_rc_hat_widebrim_travel.js
 * Wave-27C Hero Wearable v3 Handcrafted Headwear (L2, mountSlot: hat):
 * Widebrim Travel Hat.
 * Weathered umber felt wayfarer hat with wide drooping undulating brim,
 * hollow pinched crown, stitched woven band, timber toggle beads, and brass front buckle.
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

const WBT_ID = 'c6_rc_hat_widebrim_travel';
const STEP_M = 0.01;
const CLEARANCE = 0.022;
const WBT_MATS = Object.freeze(['fabric', 'timber', 'brass']);
const PRESERVE_SET = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WBT_ID,
  entryId: WBT_ID,
  label: 'Widebrim Travel Hat',
  labelZh: '宽檐旅人毡帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEARANCE,
  clearanceM: CLEARANCE,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PRESERVE_SET,
  declaredOpenings: Object.freeze(['head_cavity']),
  coexistsWith: Object.freeze(['hair.under_hat']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function getWayfarerPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const felt = normalizeHexNumber(src.primary, 0x564638);
  const wood = normalizeHexNumber(src.secondary, 0x3b261a);
  const brass = normalizeHexNumber(src.metal, 0xd8a842);
  return {
    primary: hexNumberToString(felt),
    secondary: hexNumberToString(wood),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    c: {
      felt,
      feltSun: scaleLinearHex(felt, 1.24),
      feltShade: scaleLinearHex(felt, 0.74),
      feltEdge: scaleLinearHex(felt, 0.64),
      wood,
      woodGrain: scaleLinearHex(wood, 1.35),
      brass,
      brassHi: scaleLinearHex(brass, 1.22),
    },
  };
}

function grainTint(hex, x, y, z) {
  const idx = Math.abs((x * 11 ^ y * 19 ^ z * 23)) % 5;
  const mul = 0.92 + idx * 0.04;
  return scaleLinearHex(hex, mul);
}

function compileWayfarerVoxels(opts) {
  const pal = getWayfarerPalette(opts);
  const col = pal.c;
  const ox = -0.5;
  const oz = -1.0;
  const buf = new Map();

  const setVox = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    buf.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Wide drooping undulating brim with hollow head aperture clearing HeroBody
  for (let z = -23; z <= 21; z += 1) {
    for (let x = -22; x <= 21; x += 1) {
      const dx = x - ox;
      const dz = z - oz;
      const dist = Math.hypot(dx, dz);
      const qHole = (dx / 11.7) ** 2 + (dz / 13.9) ** 2;
      if (dist > 20.4 || qHole < 1.0) continue;
      const droop = Math.max(0, (dist - 12.2) * 0.24);
      const wave = Math.cos(Math.atan2(dx, dz) * 2) * 0.85;
      const by = Math.round(175.0 - droop + wave);
      const isOuterHem = dist >= 19.0;
      setVox(x, by, z, grainTint(isOuterHem ? col.feltEdge : col.felt, x, by, z), 'fabric');
      setVox(x, by + 1, z, grainTint(isOuterHem ? col.feltShade : col.feltSun, x, by + 1, z), 'fabric');
    }
  }

  // Hollow pinched traveler crown (y=175..190)
  for (let y = 175; y <= 190; y += 1) {
    const t = (y - 175) / 15;
    const rx = 13.6 - t * 2.1;
    const rz = 15.8 - t * 2.2;
    const isBand = y >= 177 && y <= 179;
    const isTop = y >= 188;
    for (let z = -18; z <= 16; z += 1) {
      for (let x = -16; x <= 15; x += 1) {
        const dx = x - ox;
        const dz = z - oz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (!isTop && (dx / (rx - 1.9)) ** 2 + (dz / (rz - 1.9)) ** 2 < 1.0) continue;
        // Center teardrop crease
        if (y === 190 && Math.abs(dx) < 2.2 && Math.abs(dz) < 6.0) continue;
        const isBuckle = isBand && dz > 11.2 && Math.abs(dx) <= 2.2;
        if (isBuckle) {
          setVox(x, y, z, grainTint(col.brassHi, x, y, z), 'brass');
        } else if (isBand) {
          const bead = dx > 10.0 && Math.abs(dz) <= 2.4 && y === 178;
          setVox(
            x,
            y,
            z,
            grainTint(bead ? col.woodGrain : col.wood, x, y, z),
            'timber',
          );
        } else {
          const base = y >= 187 ? col.feltSun : (y <= 176 ? col.feltShade : col.felt);
          setVox(x, y, z, grainTint(base, x, y, z), 'fabric');
        }
      }
    }
  }

  return { voxels: Array.from(buf.values()), palette: pal };
}

function voxelsToCraftGrid(voxels, lodLevel) {
  const stride = lodLevel >= 1 ? 2 : 1;
  const dedup = new Map();
  let loX = Infinity, hiX = -Infinity;
  let loY = Infinity, hiY = -Infinity;
  let loZ = Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    const cx = Math.floor(v.x / stride);
    const cy = Math.floor(v.y / stride);
    const cz = Math.floor(v.z / stride);
    const k = `${cx},${cy},${cz}`;
    if (!dedup.has(k)) {
      dedup.set(k, { cx, cy, cz, color: v.color, material: v.material });
      if (cx < loX) loX = cx;
      if (cx > hiX) hiX = cx;
      if (cy < loY) loY = cy;
      if (cy > hiY) hiY = cy;
      if (cz < loZ) loZ = cz;
      if (cz > hiZ) hiZ = cz;
    }
  }
  const g = new VoxelCraftGrid(hiX - loX + 3, hiY - loY + 3, hiZ - loZ + 3, {
    voxelSizeMeters: STEP_M * stride,
    materialKeys: WBT_MATS,
  });
  for (const d of dedup.values()) {
    const m = WBT_MATS.indexOf(d.material) + 1;
    g.set(d.cx - loX + 1, d.cy - loY + 1, d.cz - loZ + 1, d.color, m > 0 ? m : 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, palette } = compileWayfarerVoxels(opts);
  const wearable = {
    id: WBT_ID,
    name: WBT_ID,
    voxelSizeMeters: STEP_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lod = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = voxelsToCraftGrid(voxels, lod);
  const handle = buildCraftAssetHandle(WBT_ID, grid, {
    lodLevel: lod,
    id: WBT_ID,
    entryId: WBT_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: CLEARANCE,
    clearanceM: CLEARANCE,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: WBT_MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
