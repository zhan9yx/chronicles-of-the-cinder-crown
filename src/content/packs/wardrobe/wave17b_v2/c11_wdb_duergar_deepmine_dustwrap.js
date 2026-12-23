/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_duergar_deepmine_dustwrap.js
 * Wave-27C Hero Wearable v3 Face Accessory (L2, mask): Duergar Deepmine Sootfilter Nosewrap.
 * Lower-face pleated charcoal respirator wrap with sculpted protruding brass soot-filter snout,
 * slotted iron intake grille, side exhaust valves, and snug lower neck collar flap.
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

const MODULE_ID = 'c11_wdb_duergar_deepmine_dustwrap';
const UNIT_M = 0.01;
const OFFSET_M = 0.025;
const MATERIALS = Object.freeze(['fabric', 'brass', 'iron']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MODULE_ID,
  entryId: MODULE_ID,
  label: 'Duergar Deepmine Sootfilter Nosewrap',
  labelZh: '灰矮人深矿滤烟护鼻巾',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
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

function resolveSootColors(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const fabricBase = normalizeHexNumber(dp.primary, 0x3b3532);
  const fabricDk = scaleLinearHex(fabricBase, 0.58);
  const fabricAsh = scaleLinearHex(fabricBase, 1.38);
  const brassBase = normalizeHexNumber(dp.metal, 0xc78f3c);
  const brassBright = scaleLinearHex(brassBase, 1.30);
  const brassTarnish = scaleLinearHex(brassBase, 0.65);
  const ironBase = normalizeHexNumber(dp.secondary, 0x4b5159);
  const ironDark = scaleLinearHex(ironBase, 0.60);
  const ironEdge = scaleLinearHex(ironBase, 1.32);
  return {
    primary: hexNumberToString(fabricBase),
    secondary: hexNumberToString(ironBase),
    accent: hexNumberToString(brassBase),
    metal: hexNumberToString(brassBase),
    swatches: {
      fabricBase, fabricDk, fabricAsh,
      brassBase, brassBright, brassTarnish,
      ironBase, ironDark, ironEdge,
    },
  };
}

function tint(hex, seed) {
  const wave = ((seed * 37) % 11) / 10;
  return scaleLinearHex(hex, 0.92 + wave * 0.16) & 0xffffff;
}

function sculptDustwrap(pal) {
  const headMap = new Map();
  const neckMap = new Map();
  const sw = pal.swatches;

  const setHead = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    headMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };
  const setNeck = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    neckMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'neck', region: 'NECK' });
  };

  // Lower-face pleated respirator wrap (head bone, y=158..165) clearing chin/jaw/nose/back skull
  const cx = -0.5;
  const cz = -1.0;
  for (let y = 158; y <= 165; y += 1) {
    for (let z = -14; z <= 12; z += 1) {
      for (let x = -12; x <= 11; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        // Narrower near bottom chin/neck, wider at cheekbones
        const rx = y <= 160 ? 9.6 : 11.2;
        const rz = y <= 160 ? 11.2 : 12.6;
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.04 || d < 0.88) continue;
        // Taper rear strap height
        if (dz < 1.5 && (y < 161 || y > 163)) continue;
        // Guarantee zero overlap with HeroBody chin/jaw/head
        if (y <= 162 && x >= -7 && x <= 6 && z >= -10 && z <= 9) continue;
        if (y >= 163 && x >= -10 && x <= 9 && z >= -11 && z <= 10) continue;

        const isPleat = (y & 1) === 0;
        const isRearBuckle = dz <= -9.5 && Math.abs(dx) <= 2.2;
        const isStitch = y === 165 && dz > 3 && ((x & 1) === 0);
        if (isRearBuckle) {
          setHead(x, y, z, tint(Math.abs(dx) < 1 ? sw.ironEdge : sw.ironBase, x + y), 'iron');
        } else if (isStitch) {
          setHead(x, y, z, tint(sw.fabricAsh, x * 3 + y), 'fabric');
        } else {
          setHead(x, y, z, tint(isPleat ? sw.fabricDk : sw.fabricBase, x * 2 + y * 5 + z), 'fabric');
        }
      }
    }
  }

  // Front respirator bridge & main cylindrical brass-rimmed soot-filter canister
  for (let y = 158; y <= 165; y += 1) {
    for (let dx = -4; dx <= 3; dx += 1) {
      const dist = Math.hypot(dx + 0.5, y - 161.2);
      if (dist > 3.9) continue;
      for (let dz = 0; dz <= 4; dz += 1) {
        const z = 11 + dz;
        if (dz === 4 && (y === 160 || y === 162) && Math.abs(dx + 0.5) <= 2.0) continue; // Intake slits
        const isOuterRim = dist >= 2.75;
        const isBacking = dz === 0;
        if (isOuterRim || isBacking) {
          const isRivet = dz === 3 && (Math.abs(dx + 0.5) > 2.4 && (y === 161 || y === 162));
          setHead(dx, y, z, tint(isRivet ? sw.brassBright : (isBacking ? sw.brassTarnish : sw.brassBase), dx + y + dz), 'brass');
        } else {
          setHead(dx, y, z, tint(dz === 4 ? sw.ironEdge : sw.ironDark, dx * 3 + dz), 'iron');
        }
      }
    }
  }

  // Twin compact side exhaust valve pods connecting smoothly into cheek wrap
  for (const sgn of [-1, 1]) {
    const vx = sgn < 0 ? -6 : 5;
    for (let y = 159; y <= 163; y += 1) {
      for (let z = 8; z <= 11; z += 1) {
        const isCap = z === 11 && y >= 160 && y <= 162;
        setHead(vx + sgn, y, z, tint(isCap ? sw.brassBright : sw.ironBase, y + z), isCap ? 'brass' : 'iron');
        if (y === 161) {
          setHead(vx + sgn * 2, y, z - 1, tint(sw.brassTarnish, z), 'brass');
        }
      }
    }
  }

  // Lower neck dust-bib flap attached cleanly under chin (neck bone, y=153..157)
  for (let y = 153; y <= 157; y += 1) {
    const halfW = y === 153 ? 2 : (y === 154 ? 4 : 6);
    const zFront = y <= 154 ? 4 : (y === 155 ? 5 : (y === 156 ? 8 : 9));
    for (let x = -halfW; x <= halfW - 1; x += 1) {
      const zCurve = Math.round(zFront - (x * x) / 16);
      const isTrim = y === 153 || Math.abs(x + 0.5) >= halfW - 1.2;
      setNeck(x, y, zCurve, tint(isTrim ? sw.brassTarnish : (y % 2 === 0 ? sw.fabricBase : sw.fabricDk), x + y), isTrim ? 'brass' : 'fabric');
    }
  }

  // Solid front stepped bridge uniting neck bib into lower rim of head mask (y=155..158)
  for (let x = -3; x <= 2; x += 1) {
    setNeck(x, 155, 5, tint(sw.fabricDk, x + 1), 'fabric');
    setNeck(x, 155, 6, tint(sw.fabricBase, x + 3), 'fabric');
    setNeck(x, 156, 8, tint(sw.fabricDk, x + 4), 'fabric');
    setHead(x, 157, 8, tint(sw.fabricDk, x + 5), 'fabric');
    setHead(x, 158, 9, tint(sw.fabricDk, x + 2), 'fabric');
    setHead(x, 158, 10, tint(sw.fabricDk, x), 'fabric');
  }

  return {
    headVoxels: Array.from(headMap.values()),
    neckVoxels: Array.from(neckMap.values()),
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const pal = resolveSootColors(o);
  const { headVoxels, neckVoxels } = sculptDustwrap(pal);

  const wearable = {
    id: MODULE_ID,
    name: MODULE_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [
      { bone: 'head', voxels: headVoxels },
      { bone: 'neck', voxels: neckVoxels },
    ],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const all = headVoxels.concat(neckVoxels);
  const lookup = new Map(MATERIALS.map((k, idx) => [k, idx + 1]));
  const grid = new VoxelCraftGrid(30, 22, 34, { voxelSizeMeters: UNIT_M, materialKeys: MATERIALS });
  for (const v of all) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x + 15, v.y - 150, v.z + 16, v.color, lookup.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(MODULE_ID, grid, {
    lodLevel,
    id: MODULE_ID,
    entryId: MODULE_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATERIALS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default ASSET_ENTRY;
