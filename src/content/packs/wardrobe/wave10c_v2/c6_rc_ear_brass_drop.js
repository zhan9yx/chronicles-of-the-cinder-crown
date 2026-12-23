/**
 * @file src/content/packs/wardrobe/wave10c_v2/c6_rc_ear_brass_drop.js
 * Wave-27C Hero Wearable v3 Face Accessory (L2): Brass Drop Ear Ornament.
 * Twin ornate brass teardrop chandelier ear drops suspended at left and right lobes, linked by
 * a sleek rear-nape filigree brass ear-chain keeping the front face 100% open and 26-connected.
 * Zero three imports. Zero U+00B7/emoji. Zero top-level build().
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const EBD_ID = 'c6_rc_ear_brass_drop';
const VS = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['brass', 'glass', 'emissive_rune']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: EBD_ID,
  entryId: EBD_ID,
  label: 'Brass Drop Ear Ornament',
  labelZh: '黄铜垂坠耳饰环',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function earPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const brass = normalizeHexNumber(s.metal ?? s.primary, 0xe0b24b);
  const gem = normalizeHexNumber(s.accent, 0x3eb8c9);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(gem),
    accent: hexNumberToString(gem),
    metal: hexNumberToString(brass),
    e: {
      brass,
      bright: scaleLinearHex(brass, 1.24),
      deep: scaleLinearHex(brass, 0.62),
      gem,
      gemCore: scaleLinearHex(gem, 1.32),
      gemDeep: scaleLinearHex(gem, 0.66),
    },
  };
}

function forgeEarDrops(pal) {
  const cBr = makeScaledPaint('metal', pal.e.brass, VS, { blendBase: 0.18 });
  const cHi = makeScaledPaint('metal', pal.e.bright, VS, { blendBase: 0.12 });
  const cDp = makeScaledPaint('metal', pal.e.deep, VS, { blendBase: 0.26 });
  const cGem = makeScaledPaint('glaze', pal.e.gem, VS, { blendBase: 0.18 });
  const cCore = makeScaledPaint('glaze', pal.e.gemCore, VS, { blendBase: 0.10 });
  const cGemDp = makeScaledPaint('glaze', pal.e.gemDeep, VS, { blendBase: 0.24 });

  const pool = new Map();
  const mark = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    pool.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };

  const cx = -0.5;
  const cz = -1.5;

  // Rear filigree brass temple/occiput arch connecting left (x=-11) & right (x=10) ear cuffs
  // Keeps front of face/eyes 100% open & clears head occiput (z=-13)
  const archRx = 11.9;
  const archRz = 13.0;
  const samples = 96;
  for (let i = 0; i <= samples; i += 1) {
    const ang = Math.PI + (i / samples) * Math.PI; // rear semicircle only (sin <= 0)
    const bx = Math.round(cx + Math.cos(ang) * archRx);
    const bz = Math.round(cz + Math.sin(ang) * archRz);
    const yDip = Math.round(Math.sin(ang) * 1.5);
    const isBead = i % 12 === 0;
    mark(bx, 166 + yDip, bz, isBead ? cHi(bx, 166 + yDip, bz) : cBr(bx, 166 + yDip, bz), 'brass');
    mark(bx, 167 + yDip, bz, cDp(bx, 167 + yDip, bz), 'brass');
    if (isBead && i > 0 && i < samples) {
      // Tiny dangling filigree bead at intervals along rear chain
      mark(bx, 165 + yDip, bz, cGem(bx, 165 + yDip, bz), 'glass');
    }
  }

  // Twin sculpted brass ear-cuffs + ornate teardrop chandelier pendants at left (-11) and right (10) ears
  const ears = [
    { x: -12, sgn: -1 },
    { x: 11, sgn: 1 },
  ];
  for (const { x: ex, sgn } of ears) {
    // Cuff bridge connecting rear arch into lobe stud at z=-2
    mark(ex - sgn, 166, -2, cDp(ex - sgn, 166, -2), 'brass');
    mark(ex, 166, -2, cHi(ex, 166, -2), 'brass');
    mark(ex, 167, -2, cBr(ex, 167, -2), 'brass');
    mark(ex, 166, -1, cBr(ex, 166, -1), 'brass');

    // Upper ear-lobe hoop stud
    mark(ex, 165, -2, cHi(ex, 165, -2), 'brass');
    mark(ex, 164, -2, cDp(ex, 164, -2), 'brass');

    // Sculpted chandelier teardrop frame (y=157..163, centered at z=-2)
    for (let y = 157; y <= 163; y += 1) {
      const hw = (y >= 159 && y <= 161) ? 2 : (y === 158 || y === 162 ? 1 : 0);
      for (let dz = -hw; dz <= hw; dz += 1) {
        const pz = -2 + dz;
        const isEdge = Math.abs(dz) === hw || y === 157 || y === 163;
        if (isEdge) {
          const isTip = y === 157 && dz === 0;
          mark(ex, y, pz, isTip ? cHi(ex, y, pz) : (y % 2 === 0 ? cBr(ex, y, pz) : cDp(ex, y, pz)), 'brass');
        } else {
          const isRune = y === 160 && dz === 0;
          const col = isRune ? cCore(ex, y, pz) : (y === 159 ? cGemDp(ex, y, pz) : cGem(ex, y, pz));
          mark(ex, y, pz, col, isRune ? 'emissive_rune' : 'glass');
        }
      }
      // Subtle outer brass bevel on core bulge
      if (y === 160) {
        mark(ex + sgn, y, -2, cHi(ex + sgn, y, -2), 'brass');
        mark(ex + sgn, y - 1, -2, cCore(ex + sgn, y - 1, -2), 'emissive_rune');
      }
    }
    // Lower finial pearl/droplet
    mark(ex, 156, -2, cGemDp(ex, 156, -2), 'glass');
  }

  return Array.from(pool.values());
}

function produceWearable(opts) {
  const pal = earPalette(opts);
  const voxels = forgeEarDrops(pal);
  return {
    id: EBD_ID,
    name: EBD_ID,
    voxelSizeMeters: VS,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
}

function voxelsToCraftGrid(voxels) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });
  for (const v of voxels) {
    const mi = MATS.indexOf(v.material) + 1;
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mi > 0 ? mi : 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const wearable = produceWearable(o);
  const lod = o.lodLevel ?? o.lod ?? 0;
  const pal = earPalette(o);
  const g = voxelsToCraftGrid(wearable.wearableParts[0].voxels);

  const handle = buildCraftAssetHandle(EBD_ID, g, {
    lodLevel: lod,
    id: EBD_ID,
    entryId: EBD_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlot: 'mask',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  if (o.mode === 'wearable') return produceWearable(o);
  return build(o);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
