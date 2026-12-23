/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_clifferry_highwind_visorwrap.js
 * Wave-27C Hero Wearable v3 Face Accessory (L2, mask): Clifferry Folk Highwind Crystal Visorwrap.
 * Wrap-around slate woven wind-cloth brow band with tilted azure glass wind-visor shield,
 * brass side hinge rivets, back clasp, and twin swept wind-ribbons.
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

const ITEM_ID = 'c11_wdb_clifferry_highwind_visorwrap';
const VOX = 0.01;
const CLEARANCE = 0.024;
const MAT_KEYS = Object.freeze(['fabric', 'glass', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Clifferry Folk Highwind Crystal Visorwrap',
  labelZh: '崖渡民高风晶镜护面巾',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEARANCE,
  clearanceM: CLEARANCE,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeColorRamp(baseHex, x, y, z, amp = 0.08) {
  const n = Math.sin(x * 1.9 + y * 2.7 + z * 1.3) * 0.5 + 0.5;
  const f = 1 - amp + n * (amp * 2);
  return scaleLinearHex(baseHex, f) & 0xffffff;
}

function buildPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cloth = normalizeHexNumber(src.primary, 0x30506b);
  const clothDeep = scaleLinearHex(cloth, 0.62);
  const clothTrim = scaleLinearHex(cloth, 1.32);
  const glassMid = normalizeHexNumber(src.accent, 0x5cc7e8);
  const glassHi = scaleLinearHex(glassMid, 1.35);
  const glassDk = scaleLinearHex(glassMid, 0.64);
  const brass = normalizeHexNumber(src.metal, 0xd4a448);
  const brassHi = scaleLinearHex(brass, 1.28);
  const brassDk = scaleLinearHex(brass, 0.62);
  return {
    primary: hexNumberToString(cloth),
    secondary: hexNumberToString(glassMid),
    accent: hexNumberToString(glassHi),
    metal: hexNumberToString(brass),
    hex: { cloth, clothDeep, clothTrim, glassMid, glassHi, glassDk, brass, brassHi, brassDk },
  };
}

function generateVisorwrapVoxels(pal) {
  const map = new Map();
  const put = (x, y, z, color, material, bone = 'head', region = 'HEAD') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    map.set(key, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const c = pal.hex;
  // Elliptical head wrap centered around HeroBody skull (-0.5, -1.5) clearing x=[-10,9], z=[-13,11]
  const cx = -0.5;
  const cz = -1.5;
  const rxOut = 12.6;
  const rzOut = 15.2;
  const rxIn = 11.3;
  const rzIn = 13.8;

  for (let y = 166; y <= 172; y += 1) {
    for (let z = -17; z <= 14; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = Math.hypot(dx / rxOut, dz / rzOut);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut > 1.0 || dIn < 1.0) continue;
        // Front visor sits over z > 9
        if (dz > 11.8) continue;

        const isBackClasp = dz <= -12.8 && Math.abs(dx) <= 2.2 && y >= 167 && y <= 171;
        const isEdge = y === 166 || y === 172;
        const isStripe = y === 169 && ((x + z) & 1) === 0;
        if (isBackClasp) {
          const isStud = Math.abs(dx) <= 0.8 && y === 169;
          put(x, y, z, isStud ? c.brassHi : makeColorRamp(c.brass, x, y, z, 0.06), 'brass');
        } else if (isEdge) {
          put(x, y, z, makeColorRamp(c.clothDeep, x, y, z, 0.07), 'fabric');
        } else if (isStripe) {
          put(x, y, z, makeColorRamp(c.clothTrim, x, y, z, 0.06), 'fabric');
        } else {
          put(x, y, z, makeColorRamp(c.cloth, x, y, z, 0.09), 'fabric');
        }
      }
    }
  }

  // Curved translucent azure glass wind-visor shield spanning front eyes (y=164..172)
  for (let y = 164; y <= 172; y += 1) {
    for (let x = -11; x <= 10; x += 1) {
      const dx = x - cx;
      const archCurve = 12.6 - (dx * dx) / 34.0;
      const tilt = (y - 168) * 0.14;
      const zShield = Math.max(11, Math.round(archCurve + tilt));
      const isTopRim = y === 172;
      const isSideRim = x === -11 || x === 10;
      const isBotRim = y === 164 && Math.abs(dx) >= 7.5;
      const isNoseCut = y === 164 && Math.abs(dx) <= 2.0;
      if (isNoseCut) continue;

      if (isTopRim || isSideRim || isBotRim) {
        put(x, y, zShield, isTopRim && ((x & 3) === 0) ? c.brassHi : makeColorRamp(c.brass, x, y, zShield, 0.07), 'brass');
      } else {
        const glare = (y === 170 || y === 169) && (dx + y === 168 || dx + y === 169);
        const shade = y === 165 ? c.glassDk : (glare ? c.glassHi : c.glassMid);
        put(x, y, zShield, makeColorRamp(shade, x, y, zShield, 0.07), 'glass');
      }
    }
  }

  // Brass side hinge struts connecting visor edges directly into the wrap band
  for (const side of [-1, 1]) {
    const sx = side < 0 ? -11 : 10;
    for (let y = 166; y <= 172; y += 1) {
      for (let z = 6; z <= 11; z += 1) {
        const isHinge = y === 168 || y === 169;
        put(sx + (isHinge ? side : 0), y, z, isHinge ? c.brassHi : makeColorRamp(c.brassDk, sx, y, z, 0.05), 'brass');
      }
    }
  }

  // Twin swept wind-ribbon tails tied at back clasp (-Z)
  for (const side of [-1, 1]) {
    for (let t = 0; t <= 11; t += 1) {
      const rx = Math.round(cx + side * (1.2 + t * 0.28));
      const ry = 168 - t;
      const rz = -15 - (t >= 3 ? 1 : 0) - Math.floor(t / 7);
      const isTip = t >= 10;
      const col = isTip ? c.clothTrim : (t % 2 === 0 ? c.cloth : c.clothDeep);
      put(rx, ry, rz, makeColorRamp(col, rx, ry, rz, 0.06), 'fabric');
      if (t >= 2 && t <= 9) {
        put(rx + side, ry, rz, makeColorRamp(c.clothDeep, rx + side, ry, rz, 0.06), 'fabric');
      }
    }
  }

  // Small brass tie-ring bridging the ribbons cleanly to the rear clasp
  for (let x = -2; x <= 1; x += 1) {
    put(x, 168, -15, c.brass, 'brass');
    put(x, 167, -15, c.brassDk, 'brass');
  }

  return Array.from(map.values());
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const pal = buildPalette(opts);
  const voxels = generateVisorwrapVoxels(pal);

  const wearable = {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VOX,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const matIdx = new Map();
  MAT_KEYS.forEach((m, i) => matIdx.set(m, i + 1));

  const grid = new VoxelCraftGrid(32, 26, 34, { voxelSizeMeters: VOX, materialKeys: MAT_KEYS });
  const ox = 16;
  const oy = 152;
  const oz = 19;
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x + ox, v.y - oy, v.z + oz, v.color, matIdx.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: CLEARANCE,
    clearanceM: CLEARANCE,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default ASSET_ENTRY;
