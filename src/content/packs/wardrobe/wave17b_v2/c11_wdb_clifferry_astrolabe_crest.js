/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_clifferry_astrolabe_crest.js
 * Wave-17B V2 Handcrafted Headwear (G-OPT1, L2): Clifferry Folk Brass Astrolabe Hair Crest.
 * Open filigree brass circlet halo with twin intersecting star-rings and hanging azure wind-prism.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const CREST_ID = 'c11_wdb_clifferry_astrolabe_crest';
const U = 0.01;
const GAP_M = 0.024;
const CREST_MATS = Object.freeze(['brass', 'glass', 'metal']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CREST_ID,
  entryId: CREST_ID,
  label: 'Clifferry Folk Brass Astrolabe Hair Crest',
  labelZh: '崖渡民黄铜星盘发冠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function astroPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const gold = normalizeHexNumber(s.metal, 0xd8a845);
  const bronze = normalizeHexNumber(s.secondary, 0x8f6228);
  const azure = normalizeHexNumber(s.accent, 0x4fb6d8);
  return {
    primary: hexNumberToString(gold),
    secondary: hexNumberToString(bronze),
    accent: hexNumberToString(azure),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(bronze, 0.72)),
    c: { gold, goldHi: scaleLinearHex(gold, 1.24), bronze, azure, azureDk: scaleLinearHex(azure, 0.65) },
  };
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const lod = opt.lod === 1 ? 1 : 0;
  const pal = astroPalette(opt);

  const grid = new VoxelCraftGrid(38, 30, 38, { voxelSizeMeters: U, materialKeys: CREST_MATS });
  const mGold = makeScaledPaint('metal', pal.c.gold, U, { blendBase: 0.22 });
  const mHi = makeScaledPaint('metal', pal.c.goldHi, U, { blendBase: 0.18 });
  const mBronze = makeScaledPaint('metal', pal.c.bronze, U, { blendBase: 0.30 });
  const mAz = makeScaledPaint('glaze', pal.c.azure, U, { blendBase: 0.20 });
  const mAzD = makeScaledPaint('glaze', pal.c.azureDk, U, { blendBase: 0.28 });

  const cx = 19;
  const cz = 19;
  const put = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 36 && iy >= 2 && iy < 28 && iz >= 2 && iz < 36) grid.set(ix, iy, iz, col, mat);
  };

  // Hollow brass forehead circlet base band (y=6..9)
  const bandRx = 12.2;
  const bandRz = 12.6;
  for (let a = 0; a < 180; a += 1) {
    const th = (a / 180) * Math.PI * 2;
    const x = cx + Math.cos(th) * bandRx;
    const z = cz + Math.sin(th) * bandRz;
    const isNotch = a % 15 === 0;
    for (let y = 6; y <= 8; y += 1) {
      put(x, y, z, isNotch ? mHi(x, y, z) : (y === 6 ? mBronze(x, y, z) : mGold(x, y, z)), y === 6 ? 3 : 1);
      put(cx + Math.cos(th) * (bandRx - 1.1), y, cz + Math.sin(th) * (bandRz - 1.1), mBronze(x, y, z), 3);
    }
  }

  // Tilted astrolabe meridian halo rising over crown (connected to circlet at +-X)
  for (let a = 0; a <= 180; a += 1) {
    const th = (a / 180) * Math.PI;
    const hx = cx + Math.cos(th) * 12.2;
    const hy = 8.0 + Math.sin(th) * 14.5;
    const hz = cz - Math.sin(th) * 2.2;
    put(hx, hy, hz, mGold(hx, hy, hz), 1);
    put(hx, hy - 0.8, hz, mBronze(hx, hy, hz), 3);
    if (a % 30 === 0) {
      put(hx, hy + 1.0, hz, mHi(hx, hy, hz), 1);
    }
  }

  // Secondary slanted equatorial ring intersecting halo
  for (let a = 0; a <= 180; a += 1) {
    const th = (a / 180) * Math.PI;
    const hx = cx + Math.cos(th) * 12.0;
    const hy = 8.0 + Math.sin(th) * 9.2;
    const hz = cz + Math.sin(th) * 5.8;
    put(hx, hy, hz, a % 20 === 0 ? mHi(hx, hy, hz) : mBronze(hx, hy, hz), a % 20 === 0 ? 1 : 3);
  }

  // Central sky-blue crystal compass diamond suspended at apex (y=19..26)
  for (let dy = -3; dy <= 3; dy += 1) {
    const span = 3 - Math.abs(dy);
    for (let dx = -span; dx <= span; dx += 1) {
      for (let dz = -span; dz <= span; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= span) {
          const inner = Math.abs(dy) <= 1 && Math.abs(dx) + Math.abs(dz) <= 1;
          put(cx + dx, 22 + dy, cz - 1 + dz, inner ? mAz(cx + dx, 22 + dy, cz + dz) : mAzD(cx + dx, 22 + dy, cz + dz), 2);
        }
      }
    }
  }
  // Front forehead pointer crest linking circlet to brow diamond
  for (let y = 7; y <= 14; y += 1) {
    const w = y >= 11 && y <= 12 ? 2 : (y >= 9 ? 1 : 0);
    for (let dx = -w; dx <= w; dx += 1) {
      put(cx + dx, y, cz + 12.6, (y === 11 && dx === 0) ? mAz(cx, y, cz) : mGold(cx + dx, y, cz), (y === 11 && dx === 0) ? 2 : 1);
    }
  }

  const h = buildCraftAssetHandle(CREST_ID, grid, {
    lodLevel: lod,
    id: CREST_ID,
    entryId: CREST_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...h,
    grid,
    materialKeys: CREST_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default ASSET_ENTRY;
