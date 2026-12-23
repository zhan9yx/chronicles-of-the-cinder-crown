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

  // Hollow brass forehead circlet base band (y=6..8) with smooth beveled rim
  const bandRx = 12.2;
  const bandRz = 12.6;
  for (let a = 0; a < 360; a += 1) {
    const th = (a / 360) * Math.PI * 2;
    const x = cx + Math.cos(th) * bandRx;
    const z = cz + Math.sin(th) * bandRz;
    const isNotch = a % 30 === 0;
    for (let y = 6; y <= 8; y += 1) {
      put(x, y, z, isNotch ? mHi(x, y, z) : (y === 6 ? mBronze(x, y, z) : mGold(x, y, z)), y === 6 ? 3 : 1);
      put(cx + Math.cos(th) * (bandRx - 1.0), y, cz + Math.sin(th) * (bandRz - 1.0), mBronze(x, y, z), 3);
    }
    if (isNotch) {
      put(x, 8.8, z, mHi(x, 9, z), 1);
    }
  }

  // Smooth thickened helper to stamp a rounded forged-brass cross-section along an arc
  const stampArcPoint = (hx, hy, hz, primaryFn, secondaryFn, r = 1.05, isNode = false) => {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r + 0.12) {
            const isTop = dy > 0;
            const useHi = isNode && isTop;
            put(
              hx + dx,
              hy + dy,
              hz + dz,
              useHi ? mHi(hx + dx, hy + dy, hz + dz) : (isTop ? primaryFn(hx + dx, hy + dy, hz + dz) : secondaryFn(hx + dx, hy + dy, hz + dz)),
              isTop ? 1 : 3
            );
          }
        }
      }
    }
  };

  // Tilted astrolabe meridian halo rising over crown (smooth thickened forged brass arch)
  for (let a = 0; a <= 360; a += 1) {
    const th = (a / 360) * Math.PI;
    const hx = cx + Math.cos(th) * 12.2;
    const hy = 8.0 + Math.sin(th) * 14.5;
    const hz = cz - Math.sin(th) * 2.2;
    const isDegreeTick = a % 45 === 0 && a > 0 && a < 360;
    stampArcPoint(hx, hy, hz, mGold, mBronze, isDegreeTick ? 1.2 : 0.98, isDegreeTick);
  }

  // Secondary slanted equatorial ring intersecting halo smoothly
  for (let a = 0; a <= 360; a += 1) {
    const th = (a / 360) * Math.PI;
    const hx = cx + Math.cos(th) * 12.0;
    const hy = 8.0 + Math.sin(th) * 9.6;
    const hz = cz + Math.sin(th) * 5.6;
    const isNode = a % 40 === 0 && a > 0 && a < 360;
    stampArcPoint(hx, hy, hz, mGold, mBronze, isNode ? 1.12 : 0.92, isNode);
  }

  // Beveled brass bezel collar cradling the central sky-blue crystal compass diamond
  const gemCy = 22;
  const gemCz = cz - 1;
  for (let a = 0; a < 120; a += 1) {
    const th = (a / 120) * Math.PI * 2;
    const bx = cx + Math.cos(th) * 3.1;
    const bz = gemCz + Math.sin(th) * 3.1;
    put(bx, gemCy - 1, bz, mBronze(bx, gemCy - 1, bz), 3);
    put(bx, gemCy, bz, mGold(bx, gemCy, bz), 1);
  }
  // Four corner bevel prongs gripping the diamond's equatorial points
  for (const [px, pz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) {
    put(cx + px, gemCy - 2, gemCz + pz, mBronze(cx + px, gemCy - 2, gemCz + pz), 3);
    put(cx + px, gemCy - 1, gemCz + pz, mGold(cx + px, gemCy - 1, gemCz + pz), 1);
    put(cx + px, gemCy + 1, gemCz + pz, mHi(cx + px, gemCy + 1, gemCz + pz), 1);
  }
  // Brass lower cradle seat & upper finial cap
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 1) {
        put(cx + dx, gemCy - 3, gemCz + dz, mBronze(cx + dx, gemCy - 3, gemCz + dz), 3);
        put(cx + dx, gemCy + 3, gemCz + dz, mHi(cx + dx, gemCy + 3, gemCz + dz), 1);
      }
    }
  }
  // Central sky-blue crystal compass diamond suspended at apex (y=19..25)
  for (let dy = -3; dy <= 3; dy += 1) {
    const span = 3 - Math.abs(dy);
    for (let dx = -span; dx <= span; dx += 1) {
      for (let dz = -span; dz <= span; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= span) {
          const inner = Math.abs(dy) <= 1 && Math.abs(dx) + Math.abs(dz) <= 1;
          const isEdge = Math.abs(dx) + Math.abs(dz) === span;
          put(
            cx + dx,
            gemCy + dy,
            gemCz + dz,
            inner || dy >= 2 ? mAz(cx + dx, gemCy + dy, gemCz + dz) : (isEdge ? mAzD(cx + dx, gemCy + dy, gemCz + dz) : mAz(cx + dx, gemCy + dy, gemCz + dz)),
            2
          );
        }
      }
    }
  }

  // Front forehead pointer crest linking circlet to brow diamond with beveled gold frame
  for (let y = 7; y <= 14; y += 1) {
    const w = y >= 11 && y <= 12 ? 2 : (y >= 9 && y <= 13 ? 1 : 0);
    for (let dx = -w; dx <= w; dx += 1) {
      const isGem = y === 11 && dx === 0;
      const isRim = Math.abs(dx) === w || y === 14;
      put(
        cx + dx,
        y,
        cz + 12.6,
        isGem ? mAz(cx, y, cz + 13) : (isRim ? mHi(cx + dx, y, cz + 13) : mGold(cx + dx, y, cz + 13)),
        isGem ? 2 : 1
      );
      if (Math.abs(dx) <= 1 && y >= 8 && y <= 12) {
        put(cx + dx, y, cz + 11.7, mBronze(cx + dx, y, cz + 12), 3);
      }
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
