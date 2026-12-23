/**
 * @file src/content/packs/wardrobe/wave15b_v2/c2_ward_face_emerald_moonveil_halfmask.js
 * Wave-27C Hero Wearable v3 Face Accessory (L1, mask): Emerald Moonveil Half-Mask.
 * Delicate emerald-jade silk half-veil draping in a pointed V over nose, cheeks, and chin,
 * with crescent forged_metal nose-bridge clasp, emissive moonstone gem, gilded brass filigree,
 * and a rear silk bow with twin pleated tie tails.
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

const VEIL_NAME = 'c2_ward_face_emerald_moonveil_halfmask';
const VOX_SIZE = 0.01;
const STANDOFF = 0.016;
const VEIL_MATS = Object.freeze(['silk', 'forged_metal', 'brass', 'emissive_rune']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: VEIL_NAME,
  entryId: VEIL_NAME,
  label: 'Emerald Moonveil Half-Mask',
  labelZh: '翠环月丝刺绣半面纱',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: STANDOFF,
  clearanceM: STANDOFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_interior', 'eye_window']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickMoonveilDyes(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const jade = normalizeHexNumber(dp.primary, 0x1f6e55);
  const jadeDeep = scaleLinearHex(jade, 0.56);
  const seafoam = normalizeHexNumber(dp.secondary, 0x5ab898);
  const seafoamHi = scaleLinearHex(seafoam, 1.24);
  const moonMetal = normalizeHexNumber(dp.metal, 0xd4e4ec);
  const moonShade = scaleLinearHex(moonMetal, 0.72);
  const gilt = normalizeHexNumber(dp.accent, 0xdfb962);
  const giltDk = scaleLinearHex(gilt, 0.68);
  const runeGlow = 0x8ef7d8;
  return {
    primary: hexNumberToString(jade),
    secondary: hexNumberToString(seafoam),
    accent: hexNumberToString(gilt),
    metal: hexNumberToString(moonMetal),
    raw: { jade, jadeDeep, seafoam, seafoamHi, moonMetal, moonShade, gilt, giltDk, runeGlow },
  };
}

function weaveShimmer(hex, x, y, z) {
  const t = Math.cos(x * 1.4 - y * 1.9 + z * 0.8);
  return scaleLinearHex(hex, 1 + t * 0.08) & 0xffffff;
}

function buildMoonveilCloud(pal) {
  const r = pal.raw;
  const cells = new Map();
  const drop = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };

  // Continuous silk tie-band wrapping cleanly around skull outside ears (y=163..165)
  const cx = -0.5;
  const cz = -1.5;
  const bandRx = 11.9;
  const bandRz = 14.8;
  const segCount = 160;
  for (let i = 0; i < segCount; i += 1) {
    const a = (i / segCount) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let y = 163; y <= 165; y += 1) {
      const px = Math.round(cx + ca * bandRx);
      const pz = Math.round(cz + sa * bandRz);
      const isTopTrim = y === 165 && sa > 0.05;
      const isBotTrim = y === 163 && sa < -0.2;
      if (isTopTrim) {
        drop(px, y, pz, weaveShimmer(r.gilt, px, y, pz), 'brass');
      } else if (isBotTrim) {
        drop(px, y, pz, weaveShimmer(r.seafoam, px, y, pz), 'silk');
      } else {
        drop(px, y, pz, weaveShimmer(y === 164 ? r.jade : r.jadeDeep, px, y, pz), 'silk');
      }
    }
  }

  // Draped pointed V-shaped silk half-veil covering nose, cheeks, and chin (y=154..166)
  for (let x = -11; x <= 10; x += 1) {
    const dx = x - cx;
    const norm = Math.min(1, Math.abs(dx) / 11.0);
    const vDrop = Math.pow(1 - norm, 1.35);
    const yBot = Math.round(162 - vDrop * 8.0);
    const yTop = Math.round(165 + (Math.abs(dx) <= 2.4 ? 1 : 0));
    for (let y = yBot; y <= yTop; y += 1) {
      // Gentle outward drape along front face curve
      const zCurve = 11.8 - (dx * dx) / 28.0 + (165 - y) * 0.14;
      const zPleat = Math.sin(dx * 1.15) * 0.35;
      const pz = Math.max(11, Math.round(zCurve + zPleat));
      const isLowerEdge = y === yBot;
      const isUpperEdge = y === yTop;
      const isMoonClasp = Math.abs(dx) <= 1.6 && y >= 165;
      const isFiligree = (y === yBot + 2) && (Math.abs(x) % 3 === 1);
      const isDiamond = y === 159 && Math.abs(dx) <= 1.2;

      if (isMoonClasp) {
        if (Math.abs(dx) <= 0.6 && y === 166) {
          drop(x, y, pz + 1, r.runeGlow, 'emissive_rune');
          drop(x, y, pz, r.moonMetal, 'forged_metal');
        } else {
          drop(x, y, pz, weaveShimmer(y === 166 ? r.moonMetal : r.moonShade, x, y, pz), 'forged_metal');
        }
      } else if (isLowerEdge || isUpperEdge) {
        drop(x, y, pz, weaveShimmer(isLowerEdge ? r.gilt : r.giltDk, x, y, pz), 'brass');
      } else if (isFiligree || isDiamond) {
        drop(x, y, pz, isDiamond ? r.seafoamHi : r.gilt, isDiamond ? 'silk' : 'brass');
      } else {
        const useFoam = (y === yBot + 1) || (Math.abs(dx) < 2.2 && y === 162);
        drop(x, y, pz, weaveShimmer(useFoam ? r.seafoam : (y % 2 === 0 ? r.jade : r.jadeDeep), x, y, pz), 'silk');
      }
    }
  }

  // Cheek connector wings tying front veil solidly into side wrap band
  for (const sgn of [-1, 1]) {
    const wx = sgn < 0 ? -11 : 10;
    for (let y = 162; y <= 165; y += 1) {
      for (let z = 6; z <= 10; z += 1) {
        const isEdge = y === 165 || y === 162;
        drop(wx, y, z, weaveShimmer(isEdge ? r.giltDk : r.jadeDeep, wx, y, z), isEdge ? 'brass' : 'silk');
      }
    }
  }

  // Rear silk knot bow and twin cascading ribbon tails (z=-15..-16)
  for (let x = -2; x <= 1; x += 1) {
    drop(x, 164, -15, r.gilt, 'brass');
    drop(x, 165, -15, r.seafoam, 'silk');
  }
  for (const side of [-1, 1]) {
    // Bow loop ears
    drop(cx + side * 2.5, 165, -15, r.seafoamHi, 'silk');
    drop(cx + side * 3.5, 164, -15, r.seafoam, 'silk');
    drop(cx + side * 2.5, 163, -15, r.jade, 'silk');
    // Flowing pleated tails
    for (let i = 0; i <= 10; i += 1) {
      const ty = 163 - i;
      const tx = Math.round(cx + side * (1.2 + i * 0.25));
      const tz = i <= 4 ? -15 : -16;
      const col = i === 10 ? r.gilt : (i % 3 === 0 ? r.seafoam : r.jadeDeep);
      drop(tx, ty, tz, weaveShimmer(col, tx, ty, tz), i === 10 ? 'brass' : 'silk');
    }
  }

  return Array.from(cells.values());
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const pal = pickMoonveilDyes(o);
  const voxels = buildMoonveilCloud(pal);

  const wearable = {
    id: VEIL_NAME,
    name: VEIL_NAME,
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const keyToId = new Map();
  VEIL_MATS.forEach((m, idx) => keyToId.set(m, idx + 1));
  const grid = new VoxelCraftGrid(28, 20, 32, { voxelSizeMeters: VOX_SIZE, materialKeys: VEIL_MATS });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x + 14, v.y - 151, v.z + 17, v.color, keyToId.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(VEIL_NAME, grid, {
    lodLevel,
    id: VEIL_NAME,
    entryId: VEIL_NAME,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 1,
    shellOffsetMeters: STANDOFF,
    clearanceM: STANDOFF,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: VEIL_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  };
}

export const buildVisual = build;
export default ASSET_ENTRY;
