/**
 * @file src/content/packs/wardrobe/wave15a_v2/c2_ward_face_ironthorn_windproof_goggles.js
 * Wave-27C Hero Wearable v3 Face Accessory (L3, mask): Ironthorn Windproof Goggles.
 * Riveted forged iron and brass twin-barrel lens cups, beveled teal-amber glass lenses,
 * thorn-spiked brow crests, solid nose bridge clasp, and wide ribbed woven fabric head strap.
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

const GOGGLE_ID = 'c2_ward_face_ironthorn_windproof_goggles';
const VSIZE = 0.01;
const CLEAR_GAP = 0.036;
const GOGGLE_MATS = Object.freeze(['iron', 'brass', 'fabric', 'glass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GOGGLE_ID,
  entryId: GOGGLE_ID,
  label: 'Ironthorn Windproof Goggles',
  labelZh: '铁棘防风护目镜',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR_GAP,
  clearanceM: CLEAR_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VSIZE,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['rear_band_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveIronthornSwatches(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const iron = normalizeHexNumber(dp.primary, 0x3f454d);
  const ironDark = scaleLinearHex(iron, 0.58);
  const ironTip = scaleLinearHex(iron, 1.48);
  const brass = normalizeHexNumber(dp.metal, 0xc29340);
  const brassHi = scaleLinearHex(brass, 1.30);
  const brassLo = scaleLinearHex(brass, 0.62);
  const strap = normalizeHexNumber(dp.secondary, 0x523424);
  const strapDk = scaleLinearHex(strap, 0.62);
  const strapEdge = scaleLinearHex(strap, 1.28);
  const lens = normalizeHexNumber(dp.accent, 0x4ca69a);
  const lensHi = scaleLinearHex(lens, 1.35);
  const lensDeep = scaleLinearHex(lens, 0.54);
  return {
    primary: hexNumberToString(iron),
    secondary: hexNumberToString(strap),
    accent: hexNumberToString(lens),
    metal: hexNumberToString(brass),
    p: { iron, ironDark, ironTip, brass, brassHi, brassLo, strap, strapDk, strapEdge, lens, lensHi, lensDeep },
  };
}

function hashTone(hex, x, y, z) {
  const h = Math.abs((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) % 9;
  return scaleLinearHex(hex, 0.92 + h * 0.02) & 0xffffff;
}

function assembleGoggles(pal) {
  const p = pal.p;
  const out = new Map();
  const mark = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    out.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };

  // Continuous ribbed woven fabric strap wrapping outside HeroBody skull (y=166..170)
  const cx = -0.5;
  const cz = -1.5;
  const rxOut = 12.6;
  const rzOut = 15.2;
  const rxIn = 11.3;
  const rzIn = 13.8;
  for (let y = 166; y <= 170; y += 1) {
    for (let z = -17; z <= 10; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (Math.hypot(dx / rxOut, dz / rzOut) > 1.0) continue;
        if (Math.hypot(dx / rxIn, dz / rzIn) < 1.0) continue;

        const isBuckle = dz <= -12.5 && Math.abs(dx) <= 2.4;
        const isSideRivet = Math.abs(z - cz) <= 1.2 && y === 168;
        const isEdge = y === 166 || y === 170;
        if (isBuckle) {
          const pin = Math.abs(dx) < 0.8 && y >= 167 && y <= 169;
          mark(x, y, z, pin ? p.ironTip : hashTone(p.brass, x, y, z), pin ? 'iron' : 'brass');
        } else if (isSideRivet) {
          mark(x, y, z, p.brassHi, 'brass');
        } else if (isEdge) {
          mark(x, y, z, hashTone(p.strapDk, x, y, z), 'fabric');
        } else {
          mark(x, y, z, hashTone(y === 168 ? p.strapEdge : p.strap, x, y, z), 'fabric');
        }
      }
    }
  }

  // Twin protruding riveted iron-brass lens barrels over left and right eyes
  const eyeCenters = [-5, 4];
  for (const ex of eyeCenters) {
    const sgn = ex < 0 ? -1 : 1;
    for (let dz = 0; dz <= 4; dz += 1) {
      const z = 11 + dz;
      const rad = dz === 4 ? 3.5 : 3.9 - dz * 0.08;
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const x = ex + dx;
          const y = 168 + dy;
          if (dz === 0) {
            mark(x, y, z, hashTone(p.strapDk, x, y, z), 'fabric');
          } else if (d >= rad - 1.25) {
            const isBrassTrim = dz === 4 || (dz === 2 && (Math.abs(dx) <= 0.5 || Math.abs(dy) <= 0.5));
            if (isBrassTrim) {
              mark(x, y, z, hashTone(dy >= 1 ? p.brassHi : p.brassLo, x, y, z), 'brass');
            } else {
              mark(x, y, z, hashTone(dy < 0 ? p.ironDark : p.iron, x, y, z), 'iron');
            }
          } else if (dz === 3) {
            const glint = (dx === -1 && dy === 1) || (dx === 0 && dy === 1);
            mark(x, y, z, glint ? p.lensHi : (dy < 0 ? p.lensDeep : p.lens), 'glass');
          }
        }
      }
    }

    // Ironthorn spiked brow crest rising above each barrel
    const spikes = [
      [ex - 2, 172, 12, 0],
      [ex - 1, 172, 12, 1],
      [ex - 1, 173, 12, 2],
      [ex + 1, 172, 12, 1],
      [ex + 1, 173, 13, 2],
      [ex + 2, 172, 12, 0],
    ];
    for (const [sx, sy, sz, tier] of spikes) {
      mark(sx, sy, sz, tier === 2 ? p.ironTip : (tier === 1 ? p.iron : p.ironDark), 'iron');
    }

    // Side brass strap hinge block connecting barrel outer rim to side strap
    for (let k = 0; k <= 3; k += 1) {
      const hx = ex + sgn * (3 + k);
      const hz = 11 - Math.floor(k * 0.8);
      for (let y = 166; y <= 170; y += 1) {
        const isPin = y === 168 && (k === 1 || k === 2);
        mark(hx, y, hz, isPin ? p.brassHi : hashTone(p.iron, hx, y, hz), isPin ? 'brass' : 'iron');
      }
    }
  }

  // Heavy solid nose bridge connecting left and right barrels cleanly
  for (let x = -2; x <= 1; x += 1) {
    for (let y = 167; y <= 170; y += 1) {
      for (let z = 11; z <= 13; z += 1) {
        const isTop = y === 170;
        mark(x, y, z, hashTone(isTop ? p.brass : p.ironDark, x, y, z), isTop ? 'brass' : 'iron');
      }
    }
  }

  return Array.from(out.values());
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const lodLevel = opt.lodLevel >= 1 || opt.lod === 1 ? 1 : 0;
  const pal = resolveIronthornSwatches(opt);
  const voxels = assembleGoggles(pal);

  const wearable = {
    id: GOGGLE_ID,
    name: GOGGLE_ID,
    voxelSizeMeters: VSIZE,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (opt.mode === 'wearable') {
    return wearable;
  }

  const mMap = new Map(GOGGLE_MATS.map((name, i) => [name, i + 1]));
  const grid = new VoxelCraftGrid(30, 16, 36, { voxelSizeMeters: VSIZE, materialKeys: GOGGLE_MATS });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x + 15, v.y - 162, v.z + 18, v.color, mMap.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(GOGGLE_ID, grid, {
    lodLevel,
    id: GOGGLE_ID,
    entryId: GOGGLE_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: CLEAR_GAP,
    clearanceM: CLEAR_GAP,
    optTier: 'G-OPT1',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VSIZE },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: GOGGLE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VSIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VSIZE },
  };
}

export const buildVisual = build;
export default ASSET_ENTRY;
