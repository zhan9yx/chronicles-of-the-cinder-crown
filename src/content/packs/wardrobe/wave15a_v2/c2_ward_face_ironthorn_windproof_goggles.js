/**
 * @file src/content/packs/wardrobe/wave15a_v2/c2_ward_face_ironthorn_windproof_goggles.js
 * Wave-15A V2 Handcrafted Face Accessory (G-OPT1, L3): Ironthorn Windproof Goggles.
 * Riveted iron-brass twin lens cups, beveled amber-teal glass, thorny brow bridge, continuous rear leather strap.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c2_ward_face_ironthorn_windproof_goggles';
const VS = 0.01;
const CLEAR_M = 0.036;
const MAT_LIST = Object.freeze(['iron', 'brass', 'leather', 'glass']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Ironthorn Windproof Goggles',
  labelZh: '铁棘防风护目镜',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['rear_band_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveGoggleSwatches(options) {
  const dp = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const iron = normalizeHexNumber(dp.primary, 0x3b4046);
  const lens = normalizeHexNumber(dp.accent, 0x4ca69a);
  const brass = normalizeHexNumber(dp.metal, 0xc29340);
  const strap = normalizeHexNumber(dp.leather, 0x4d3122);
  const ironDark = scaleLinearHex(iron, 0.65);
  return {
    primary: hexNumberToString(iron),
    secondary: hexNumberToString(strap),
    accent: hexNumberToString(lens),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(strap),
    hex: { iron, ironDark, lens, brass, strap },
  };
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const lodLevel = opt.lod === 1 ? 1 : 0;
  const pal = resolveGoggleSwatches(opt);

  const vg = new VoxelCraftGrid(32, 18, 30, { voxelSizeMeters: VS, materialKeys: MAT_LIST });
  const pIron = makeScaledPaint('metal', pal.hex.iron, VS, { blendBase: 0.34 });
  const pIronDk = makeScaledPaint('metal', pal.hex.ironDark, VS, { blendBase: 0.38 });
  const pBrass = makeScaledPaint('metal', pal.hex.brass, VS, { blendBase: 0.25 });
  const pStrap = makeScaledPaint('timber', pal.hex.strap, VS, { blendBase: 0.44 });
  const pLens = makeScaledPaint('glaze', pal.hex.lens, VS, { blendBase: 0.28 });

  const cx = 16;
  const cy = 9;
  const cz = 14;
  const plot = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 30 && iy >= 2 && iy < 16 && iz >= 2 && iz < 28) vg.set(ix, iy, iz, col, m);
  };

  // Continuous wraparound leather head strap (elliptical shell around head, rear buckle at z_min)
  const rxStrap = 11.4;
  const rzStrap = 10.6;
  const steps = Math.ceil((2 * Math.PI * 12) / 0.35);
  for (let i = 0; i < steps; i += 1) {
    const th = (i / steps) * Math.PI * 2;
    const bx = cx + Math.cos(th) * rxStrap;
    const bz = cz + Math.sin(th) * rzStrap;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let t = 0; t <= 1; t += 1) {
        const px = cx + Math.cos(th) * (rxStrap - t * 1.1);
        const pz = cz + Math.sin(th) * (rzStrap - t * 1.1);
        const isBuckle = pz < cz - 8.5 && Math.abs(px - cx) <= 2.4;
        const isRivet = Math.abs(Math.abs(px - cx) - rxStrap * 0.92) < 1.2 && Math.abs(pz - cz) < 1.5;
        if (isBuckle || isRivet) {
          plot(px, cy + dy, pz, pBrass(px, cy + dy, pz), 2);
        } else {
          plot(px, cy + dy, pz, pStrap(px, cy + dy, pz), 3);
        }
      }
    }
  }

  // Twin protruding iron-brass lens barrels on front face (+Z side)
  for (const side of [-1, 1]) {
    const lx = cx + side * 4.6;
    const lzBase = cz + 8.6;
    for (let dz = 0; dz <= 4; dz += 1) {
      const z = lzBase + dz;
      const outerR = dz === 4 ? 3.5 : 3.9 - dz * 0.08;
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const dist = Math.hypot(dx, dy);
          if (dist > outerR) continue;
          const x = lx + dx;
          const y = cy + dy;
          if (dz === 0) {
            plot(x, y, z, pStrap(x, y, z), 3);
          } else if (dist >= outerR - 1.25) {
            const isBrassRim = dz === 4 || (dz === 2 && (Math.abs(dx) < 1 || Math.abs(dy) < 1));
            plot(x, y, z, isBrassRim ? pBrass(x, y, z) : (dy < 0 ? pIronDk(x, y, z) : pIron(x, y, z)), isBrassRim ? 2 : 1);
          } else if (dz === 3) {
            plot(x, y, z, pLens(x, y, z), 4);
          }
        }
      }
    }
    // Ironthorn brow spike ridge above each lens barrel
    for (let s = 0; s <= 3; s += 1) {
      const tx = lx + side * (s * 0.7 - 1.0);
      const ty = cy + 3.6 + (s === 1 || s === 2 ? 1.4 : 0.4);
      const tz = lzBase + 1.5 + (s % 2) * 0.8;
      plot(tx, ty, tz, pIron(tx, ty, tz), 1);
      plot(tx, ty - 1, tz, pIronDk(tx, ty - 1, tz), 1);
    }
  }

  // Solid nose bridge connecting left and right barrels + cheek strap hinges
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = 0; dz <= 2; dz += 1) {
        const px = cx + dx;
        const py = cy + dy - 0.5;
        const pz = cz + 9.2 + dz;
        plot(px, py, pz, dy === 2 ? pBrass(px, py, pz) : pIron(px, py, pz), dy === 2 ? 2 : 1);
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let k = 0; k <= 4; k += 1) {
      const hx = cx + side * (8.0 + k * 0.75);
      const hz = cz + 8.6 - k * 1.1;
      for (let dy = -2; dy <= 2; dy += 1) {
        plot(hx, cy + dy, hz, k === 2 ? pBrass(hx, cy + dy, hz) : pIron(hx, cy + dy, hz), k === 2 ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(ITEM_ID, vg, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
