/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_dwf_miner_buckle_jacket.js
 * Wave-17A V2 Handcrafted Upper Outfit (G-OPT1, L3): Copper-Buckled Tunnel Miner Work Jacket.
 * Short rugged brown-canvas dwarf miner jacket with thick felt rock-guard shoulder pads,
 * three horizontal brass buckle straps across the chest, and a lantern hook ring.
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

const MINER_ID = 'c11_wda_dwf_miner_buckle_jacket';
const U = 0.01;
const GAP = 0.032;
const MINER_MATS = Object.freeze(['fabric', 'leather', 'copper', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MINER_ID,
  entryId: MINER_ID,
  label: 'Copper-Buckled Tunnel Miner Work Jacket',
  labelZh: '矿工铜扣肩衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function minerPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const canvas = normalizeHexNumber(s.primary, 0x5c422f);
  const felt = normalizeHexNumber(s.secondary, 0x3b3532);
  const leather = normalizeHexNumber(s.leather, 0x452b1c);
  const copper = normalizeHexNumber(s.metal, 0xc2703e);
  const brass = normalizeHexNumber(s.accent, 0xd4ad4c);
  return {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(felt),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(copper),
    leather: hexNumberToString(leather),
    c: { canvas, canvasDk: scaleLinearHex(canvas, 0.65), felt, leather, copper, brass },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = minerPalette(cfg);
  const vg = new VoxelCraftGrid(78, 60, 48, { voxelSizeMeters: U, materialKeys: MINER_MATS });

  const cCan = makeScaledPaint('timber', pal.c.canvas, U, { blendBase: 0.44 });
  const cCanD = makeScaledPaint('timber', pal.c.canvasDk, U, { blendBase: 0.48 });
  const cFelt = makeScaledPaint('silk', pal.c.felt, U, { blendBase: 0.42 });
  const cLea = makeScaledPaint('timber', pal.c.leather, U, { blendBase: 0.44 });
  const cCop = makeScaledPaint('metal', pal.c.copper, U, { blendBase: 0.22 });
  const cBr = makeScaledPaint('metal', pal.c.brass, U, { blendBase: 0.20 });

  const cx = 39;
  const cz = 24;
  const emit = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 58 && iz >= 2 && iz < 46) vg.set(ix, iy, iz, col, m);
  };

  // Cropped sturdy dwarf miner torso jacket (y=12..52)
  for (let y = 12; y <= 52; y += 1) {
    const top = y >= 45;
    let rx = 17.8;
    let rz = 13.2;
    if (top) {
      const f = (y - 45) / 7;
      rx = 19.6 - f * 8.2;
      rz = 14.2 - f * 4.4;
    }
    const strapBand = y === 21 || y === 22 || y === 30 || y === 31 || y === 39 || y === 40;
    const nSeg = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);

    for (let i = 0; i < nSeg; i += 1) {
      const a = (i / nSeg) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      for (let d = 0; d <= 2.3; d += 0.65) {
        const px = cx + ca * (rx - d);
        const pz = cz + sa * (rz - d);
        if (strapBand && sa > 0.45 && Math.abs(ca) < 0.72) {
          const buckle = Math.abs(ca) < 0.16;
          emit(px, y, pz, buckle ? cCop(px, y, pz) : cLea(px, y, pz), buckle ? 3 : 2);
        } else if (y === 12 || y === 13) {
          emit(px, y, pz, cLea(px, y, pz), 2);
        } else {
          emit(px, y, pz, sa < -0.25 ? cCanD(px, y, pz) : cCan(px, y, pz), 1);
        }
      }
    }
  }

  // Thick rock-guard felt shoulder pads studded with copper rivets
  for (const side of [-1, 1]) {
    for (let y = 43; y <= 51; y += 1) {
      for (let dx = 10; dx <= 22; dx += 1) {
        for (let dz = -9; dz <= 9; dz += 1) {
          const ell = ((dx - 16) / 6.2) ** 2 + ((y - 47) / 4.2) ** 2 + (dz / 9.2) ** 2;
          if (ell > 1.0 || ell < 0.56) continue;
          const rivet = (dx === 14 || dx === 19) && Math.abs(dz) === 5 && y === 47;
          emit(cx + side * dx, y, cz + dz, rivet ? cCop(cx + side * dx, y, cz + dz) : cFelt(cx + side * dx, y, cz + dz), rivet ? 3 : 1);
        }
      }
    }
  }

  // Brass lantern hook ring mounted on left chest
  for (let a = 0; a < 16; a += 1) {
    const th = (a / 16) * Math.PI * 2;
    emit(cx - 8 + Math.cos(th) * 1.8, 35 + Math.sin(th) * 1.8, cz + 13.0, cBr(cx - 8, 35, cz + 13.0), 4);
    emit(cx - 8, 36.5, cz + 12.2, cBr(cx - 8, 36.5, cz + 12.2), 4);
    emit(cx - 8, 36.5, cz + 11.4, cBr(cx - 8, 36.5, cz + 11.4), 4);
  }

  // Rolled-cuff symmetric hollow canvas sleeves with open armholes
  const unEmit = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 58 && iz >= 2 && iz < 46) vg.clear(ix, iy, iz);
  };
  for (const side of [-1, 1]) {
    const dxS = side * 14.2;
    const dyS = -18.0;
    const dzS = 3.2;
    const lenS = Math.hypot(dxS, dyS, dzS);
    const tx = dxS / lenS;
    const ty = dyS / lenS;
    const tz = dzS / lenS;
    let u1x = ty;
    let u1y = -tx;
    let u1z = 0;
    const u1L = Math.hypot(u1x, u1y, u1z) || 1;
    u1x /= u1L;
    u1y /= u1L;
    const u2x = ty * u1z - tz * u1y;
    const u2y = tz * u1x - tx * u1z;
    const u2z = tx * u1y - ty * u1x;

    for (let s = 0; s <= 40; s += 1) {
      const f = s / 40;
      const sx = cx + side * (17.6 + f * 14.2);
      const sy = 44.5 - f * 18.0;
      const sz = cz + f * 3.2;
      const rOuter = f > 0.80 ? 5.4 : 5.5 - f * 1.1;
      const nR = Math.ceil((2 * Math.PI * (rOuter + 1)) / 0.34);
      for (let k = 0; k < nR; k += 1) {
        const ang = (k / nR) * Math.PI * 2;
        const cs = Math.cos(ang);
        const sn = Math.sin(ang);
        const rx = u1x * cs + u2x * sn;
        const ry = u1y * cs + u2y * sn;
        const rz = u1z * cs + u2z * sn;
        for (let w = 0; w <= 1.35; w += 0.65) {
          const rr = rOuter - w;
          const px = sx + rx * rr;
          const py = sy + ry * rr;
          const pz = sz + rz * rr;
          emit(px, py, pz, f > 0.82 ? cFelt(px, py, pz) : cCan(px, py, pz), 1);
        }
      }
    }

    // Carve clean oval armhole aperture connecting torso interior straight into sleeve bore
    for (let xOff = 10; xOff <= 21; xOff += 0.75) {
      const px = cx + side * xOff;
      for (let oy = -3.8; oy <= 3.4; oy += 0.65) {
        for (let oz = -3.8; oz <= 3.8; oz += 0.65) {
          if ((oy / 3.8) ** 2 + (oz / 3.8) ** 2 <= 1.0) {
            unEmit(px, 42.5 + oy, cz + 0.2 + oz);
          }
        }
      }
    }

    // Carve full open sleeve bore straight out past rolled cuff
    for (let s = -4; s <= 44; s += 0.6) {
      const f = s / 40;
      const sx = cx + side * (17.6 + f * 14.2);
      const sy = 44.5 - f * 18.0;
      const sz = cz + f * 3.2;
      const rOuter = f > 0.80 ? 5.4 : 5.5 - Math.max(0, f) * 1.1;
      const rBore = Math.max(2.4, rOuter - 1.75);
      for (let a = -rBore; a <= rBore; a += 0.6) {
        for (let b = -rBore; b <= rBore; b += 0.6) {
          if (a * a + b * b <= rBore * rBore) {
            unEmit(sx + u1x * a + u2x * b, sy + u1y * a + u2y * b, sz + u1z * a + u2z * b);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MINER_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: MINER_ID,
    entryId: MINER_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: MINER_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
