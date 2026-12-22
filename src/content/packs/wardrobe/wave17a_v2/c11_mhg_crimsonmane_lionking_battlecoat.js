/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_crimsonmane_lionking_battlecoat.js
 * Wave-17A V2 Handcrafted Upper Outfit (G-OPT12, L3): Crimsonmane Crag-Lion Battlecoat.
 * Regally flared slate-grey lionhide battlecoat crowned by a blazing crimson layered mane ruff,
 * dark iron gorget clasps, and gold-ochre cracked-rock hem embroidery.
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

const COAT_ID = 'c11_mhg_crimsonmane_lionking_battlecoat';
const CELL = 0.01;
const SHELL = 0.032;
const LION_MATS = Object.freeze(['fur', 'leather', 'iron', 'gold']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Crimsonmane Crag-Lion Battlecoat',
  labelZh: '赤鬃狮王战袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: SHELL,
  clearanceM: SHELL,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'skirt_F', 'skirt_B', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function lionPalette(opt) {
  const d = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const hide = normalizeHexNumber(d.primary, 0x4b4c50);
  const mane = normalizeHexNumber(d.secondary, 0xa82820);
  const gold = normalizeHexNumber(d.accent, 0xc9963e);
  const iron = normalizeHexNumber(d.metal, 0x2f343c);
  const leather = normalizeHexNumber(d.leather, 0x5c3624);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(mane),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(leather),
    sw: { hide, hideLo: scaleLinearHex(hide, 0.64), mane, maneHi: 0xd9482b, maneLo: scaleLinearHex(mane, 0.62), gold, iron, leather },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = lionPalette(opts);
  const grid = new VoxelCraftGrid(80, 74, 54, { voxelSizeMeters: CELL, materialKeys: LION_MATS });

  const cHide = makeScaledPaint('timber', pal.sw.hide, CELL, { blendBase: 0.42 });
  const cHideLo = makeScaledPaint('timber', pal.sw.hideLo, CELL, { blendBase: 0.46 });
  const cMane = makeScaledPaint('silk', pal.sw.mane, CELL, { blendBase: 0.36 });
  const cManeHi = makeScaledPaint('silk', pal.sw.maneHi, CELL, { blendBase: 0.30 });
  const cManeLo = makeScaledPaint('silk', pal.sw.maneLo, CELL, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.sw.gold, CELL, { blendBase: 0.24 });
  const cIron = makeScaledPaint('metal', pal.sw.iron, CELL, { blendBase: 0.28 });
  const cBelt = makeScaledPaint('timber', pal.sw.leather, CELL, { blendBase: 0.44 });

  const cx = 40;
  const cz = 27;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 78 && iy >= 2 && iy < 72 && iz >= 2 && iz < 52) grid.set(ix, iy, iz, col, m);
  };

  // Dramatic flaring great-battlecoat shell (y=4..60) with crag-gold hem trim
  for (let y = 4; y <= 60; y += 1) {
    const skirtZone = y <= 26;
    const beltZone = y >= 27 && y <= 31;
    const shoulderZone = y >= 50;

    let rx = 17.2;
    let rz = 13.0;
    if (skirtZone) {
      const f = (26 - y) / 22;
      rx = 16.8 + f * 6.8;
      rz = 12.6 + f * 5.2;
    } else if (beltZone) {
      rx = 16.2;
      rz = 12.2;
    } else if (shoulderZone) {
      const f = (y - 50) / 10;
      rx = 20.6 - f * 9.0;
      rz = 14.8 - f * 4.8;
    } else {
      const f = (y - 31) / 19;
      rx = 16.6 + f * 4.0;
      rz = 12.4 + f * 2.4;
    }

    const wall = shoulderZone ? 3.2 : 2.3;
    const nSeg = Math.ceil((2 * Math.PI * (rx + 1.5)) / 0.35);
    for (let i = 0; i < nSeg; i += 1) {
      const a = (i / nSeg) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Generous royal side slits for stride clearance
      if (skirtZone && y <= 20 && Math.abs(sa) <= 0.36) continue;
      // Wide open front surcoat V-part
      if (skirtZone && y <= 14 && sa > 0.72 && Math.abs(ca) < 0.28) continue;

      for (let d = 0; d <= wall; d += 0.65) {
        const x = cx + ca * (rx - d);
        const z = cz + sa * (rz - d);
        const dx = x - cx;
        const dz = z - cz;

        if (beltZone) {
          const clasp = dz > 0 && Math.abs(dx) <= 3.0;
          put(x, y, z, clasp ? cGold(x, y, z) : cBelt(x, y, z), clasp ? 4 : 2);
          continue;
        }
        // Cracked-rock gold hem border
        if (y <= 9) {
          const crack = Math.sin(a * 14 + y * 0.9) > 0.15;
          put(x, y, z, crack ? cGold(x, y, z) : cHideLo(x, y, z), crack ? 4 : 2);
          continue;
        }
        // Dark iron chest gorget plate
        if (y >= 46 && y <= 55 && dz > 4.0 && Math.abs(dx) <= 9.5) {
          const trim = y === 46 || y === 55 || Math.abs(dx) > 8.2;
          put(x, y, z, trim ? cGold(x, y, z) : cIron(x, y, z), trim ? 4 : 3);
          continue;
        }
        put(x, y, z, dz < 0 ? cHideLo(x, y, z) : cHide(x, y, z), 2);
      }
    }
  }

  // Thick blazing crimson crag-lion mane ruff wrapping collar and cascading over upper back & shoulders
  for (let y = 44; y <= 63; y += 1) {
    const t = (y - 44) / 19;
    const ruffRx = 22.8 - t * 6.5;
    const ruffRz = 16.4 - t * 4.2;
    const nM = Math.ceil((2 * Math.PI * (ruffRx + 2)) / 0.36);
    for (let k = 0; k < nM; k += 1) {
      const ang = (k / nM) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      // Leave front neck clear so head & iron gorget read sharply
      if (sa > 0.65 && y > 54) continue;
      // Organic tufted mane fringe
      const tuft = Math.sin(ang * 11 + y * 0.45) * 1.8 + Math.cos(ang * 7 - y * 0.3) * 1.1;
      if (y < 48 && tuft < -0.2 && sa > 0) continue;
      const outer = ruffRx + tuft;
      const outerZ = ruffRz + tuft * 0.78;
      for (let w = 0; w <= 3.4; w += 0.7) {
        const px = cx + ca * (outer - w);
        const pz = cz + sa * (outerZ - w);
        const col = tuft > 1.2 ? cManeHi(px, y, pz) : (sa < -0.35 ? cManeLo(px, y, pz) : cMane(px, y, pz));
        put(px, y, pz, col, 1);
      }
    }
  }

  // Armored symmetric hollow iron-cuffed battlecoat sleeves with open armholes
  const eraseV = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 78 && iy >= 2 && iy < 72 && iz >= 2 && iz < 52) grid.clear(ix, iy, iz);
  };
  for (const sgn of [-1, 1]) {
    const dxS = sgn * 15.0;
    const dyS = -19.6;
    const dzS = 3.4;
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
      const ax = cx + sgn * (18.2 + f * 15.0);
      const ay = 50.0 - f * 19.6;
      const az = cz + f * 3.4;
      const rOuter = 5.6 - f * 1.25;
      const nR = Math.ceil((2 * Math.PI * (rOuter + 1)) / 0.34);
      for (let j = 0; j < nR; j += 1) {
        const th = (j / nR) * Math.PI * 2;
        const cs = Math.cos(th);
        const sn = Math.sin(th);
        const rx = u1x * cs + u2x * sn;
        const ry = u1y * cs + u2y * sn;
        const rz = u1z * cs + u2z * sn;
        for (let w = 0; w <= 1.35; w += 0.65) {
          const rr = rOuter - w;
          const px = ax + rx * rr;
          const py = ay + ry * rr;
          const pz = az + rz * rr;
          if (f > 0.76) {
            put(px, py, pz, f > 0.90 ? cGold(px, py, pz) : cIron(px, py, pz), f > 0.90 ? 4 : 3);
          } else {
            put(px, py, pz, cHide(px, py, pz), 2);
          }
        }
      }
    }

    // Carve clean oval armhole aperture connecting torso interior straight through mane/flank into sleeve bore
    for (let xOff = 10; xOff <= 22; xOff += 0.75) {
      const px = cx + sgn * xOff;
      for (let oy = -4.2; oy <= 3.6; oy += 0.65) {
        for (let oz = -4.0; oz <= 4.0; oz += 0.65) {
          if ((oy / 4.0) ** 2 + (oz / 4.0) ** 2 <= 1.0) {
            eraseV(px, 47.6 + oy, cz + 0.2 + oz);
          }
        }
      }
    }

    // Carve open cylindrical bore through sleeve straight out past the iron cuff
    for (let s = -4; s <= 44; s += 0.6) {
      const f = s / 40;
      const ax = cx + sgn * (18.2 + f * 15.0);
      const ay = 50.0 - f * 19.6;
      const az = cz + f * 3.4;
      const rOuter = 5.6 - Math.max(0, f) * 1.25;
      const rBore = Math.max(2.4, rOuter - 1.75);
      for (let a = -rBore; a <= rBore; a += 0.6) {
        for (let b = -rBore; b <= rBore; b += 0.6) {
          if (a * a + b * b <= rBore * rBore) {
            eraseV(ax + u1x * a + u2x * b, ay + u1y * a + u2y * b, az + u1z * a + u2z * b);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: opts.lod === 1 ? 1 : 0,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: SHELL,
    clearanceM: SHELL,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    grid,
    materialKeys: LION_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
