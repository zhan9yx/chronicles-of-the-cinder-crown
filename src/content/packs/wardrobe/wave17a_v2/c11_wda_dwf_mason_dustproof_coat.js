/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_dwf_mason_dustproof_coat.js
 * Wave-17A V2 Handcrafted Upper Outfit (G-OPT1, L3): Quarry Mason Stand-Collar Dustcoat.
 * Heavy slate-grey canvas dwarf stonecutter coat with high stand-up dust collar, concealed
 * fly placket, and gusseted lower tool pockets carrying chalk sticks and flat chisel heads.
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

const MASON_ID = 'c11_wda_dwf_mason_dustproof_coat';
const STEP = 0.01;
const OFF = 0.032;
const MASON_MATS = Object.freeze(['fabric', 'leather', 'iron', 'bone']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MASON_ID,
  entryId: MASON_ID,
  label: 'Quarry Mason Stand-Collar Dustcoat',
  labelZh: '石匠防尘帆服',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function masonTones(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const canvas = normalizeHexNumber(s.primary, 0x6c7275);
  const dust = normalizeHexNumber(s.secondary, 0x9aa0a2);
  const belt = normalizeHexNumber(s.leather, 0x4f3d2f);
  const iron = normalizeHexNumber(s.metal, 0x3b4046);
  const chalk = normalizeHexNumber(s.accent, 0xe8e4d8);
  return {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(dust),
    accent: hexNumberToString(chalk),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(belt),
    c: { canvas, canvasDk: scaleLinearHex(canvas, 0.68), dust, belt, iron, chalk },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = masonTones(cfg);
  const g = new VoxelCraftGrid(78, 70, 50, { voxelSizeMeters: STEP, materialKeys: MASON_MATS });

  const cCan = makeScaledPaint('silk', pal.c.canvas, STEP, { blendBase: 0.42 });
  const cCanD = makeScaledPaint('silk', pal.c.canvasDk, STEP, { blendBase: 0.46 });
  const cDust = makeScaledPaint('silk', pal.c.dust, STEP, { blendBase: 0.36 });
  const cBelt = makeScaledPaint('timber', pal.c.belt, STEP, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', pal.c.iron, STEP, { blendBase: 0.28 });
  const cChalk = makeScaledPaint('glaze', pal.c.chalk, STEP, { blendBase: 0.22 });

  const cx = 39;
  const cz = 25;
  const putV = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 68 && iz >= 2 && iz < 48) g.set(ix, iy, iz, col, m);
  };

  // Straight heavy-duty canvas dustcoat shell with stand-up neck collar (y=6..62)
  for (let y = 6; y <= 62; y += 1) {
    const collar = y >= 57;
    const shoulder = y >= 50 && y < 57;
    const belt = y >= 26 && y <= 29;
    let rx = 17.6;
    let rz = 13.0;
    if (collar) {
      rx = 10.6;
      rz = 9.0;
    } else if (shoulder) {
      const f = (y - 50) / 7;
      rx = 19.6 - f * 7.8;
      rz = 14.0 - f * 4.2;
    } else if (y < 26) {
      const f = (26 - y) / 20;
      rx = 17.6 + f * 2.2;
      rz = 13.0 + f * 1.4;
    }

    const nA = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
    for (let i = 0; i < nA; i += 1) {
      const a = (i / nA) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Slight front notch for concealed placket seam
      const placket = sa > 0.85 && Math.abs(ca) < 0.14 && !collar;
      for (let d = 0; d <= 2.3; d += 0.65) {
        const px = cx + ca * (rx - d);
        const pz = cz + sa * (rz - d);
        if (belt) {
          const clasp = sa > 0.85 && Math.abs(ca) < 0.22;
          putV(px, y, pz, clasp ? cIron(px, y, pz) : cBelt(px, y, pz), clasp ? 3 : 2);
        } else if (placket) {
          putV(px, y, pz, y % 6 === 0 ? cIron(px, y, pz) : cCanD(px, y, pz), y % 6 === 0 ? 3 : 1);
        } else if (y <= 14) {
          // Quarry limestone dust accumulation gradient along lower hem
          putV(px, y, pz, (y + i) % 3 === 0 ? cDust(px, y, pz) : cCan(px, y, pz), 1);
        } else if (collar && y === 62) {
          putV(px, y, pz, cBelt(px, y, pz), 2);
        } else {
          putV(px, y, pz, sa < -0.25 ? cCanD(px, y, pz) : cCan(px, y, pz), 1);
        }
      }
    }
  }

  // Twin gusseted lower hip tool pockets with chalk stick & iron chisel handles peeking out
  for (const side of [-1, 1]) {
    for (let y = 13; y <= 23; y += 1) {
      for (let dx = 6; dx <= 14; dx += 1) {
        const px = cx + side * dx;
        const pz = cz + 14.8;
        putV(px, y, pz, y === 23 ? cBelt(px, y, pz) : cCanD(px, y, pz), y === 23 ? 2 : 1);
        putV(px, y, pz + 0.8, cCan(px, y, pz + 0.8), 1);
      }
    }
    const tx = cx + side * 10;
    for (let y = 22; y <= 26; y += 1) {
      putV(tx, y, cz + 15.2, side === -1 ? cChalk(tx, y, cz + 15.2) : cIron(tx, y, cz + 15.2), side === -1 ? 4 : 3);
    }
  }

  // Straight symmetric hollow work-canvas sleeves with buttoned cuff bands & open armholes
  const clrV = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 68 && iz >= 2 && iz < 48) g.clear(ix, iy, iz);
  };
  for (const side of [-1, 1]) {
    const dxS = side * 14.6;
    const dyS = -19.4;
    const dzS = 3.5;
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
      const sx = cx + side * (17.8 + f * 14.6);
      const sy = 50.0 - f * 19.4;
      const sz = cz + f * 3.5;
      const rOuter = 5.5 - f * 1.25;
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
          putV(px, py, pz, f > 0.86 ? cBelt(px, py, pz) : cCan(px, py, pz), f > 0.86 ? 2 : 1);
        }
      }
    }

    // Carve clean oval armhole aperture connecting torso interior straight into sleeve bore
    for (let xOff = 10; xOff <= 21; xOff += 0.75) {
      const px = cx + side * xOff;
      for (let oy = -4.2; oy <= 3.6; oy += 0.65) {
        for (let oz = -4.0; oz <= 4.0; oz += 0.65) {
          if ((oy / 4.0) ** 2 + (oz / 4.0) ** 2 <= 1.0) {
            clrV(px, 47.6 + oy, cz + 0.2 + oz);
          }
        }
      }
    }

    // Carve full open sleeve bore straight out past buttoned cuff band
    for (let s = -4; s <= 44; s += 0.6) {
      const f = s / 40;
      const sx = cx + side * (17.8 + f * 14.6);
      const sy = 50.0 - f * 19.4;
      const sz = cz + f * 3.5;
      const rOuter = 5.5 - Math.max(0, f) * 1.25;
      const rBore = Math.max(2.35, rOuter - 1.75);
      for (let a = -rBore; a <= rBore; a += 0.6) {
        for (let b = -rBore; b <= rBore; b += 0.6) {
          if (a * a + b * b <= rBore * rBore) {
            clrV(sx + u1x * a + u2x * b, sy + u1y * a + u2y * b, sz + u1z * a + u2z * b);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MASON_ID, g, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: MASON_ID,
    entryId: MASON_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MASON_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
