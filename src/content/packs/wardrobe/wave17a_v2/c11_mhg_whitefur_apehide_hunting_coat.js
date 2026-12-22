/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_whitefur_apehide_hunting_coat.js
 * Wave-17A V2 Handcrafted Upper Outfit (G-OPT12, L2): Frostcrest Apehide Hunter Coat.
 * Dense frost-grey apehide hunting coat bound by dark crimson leather chest straps,
 * bone shoulder caps, and agile split climbing tails.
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

const APE_ID = 'c11_mhg_whitefur_apehide_hunting_coat';
const STEP = 0.01;
const OFF = 0.026;
const APE_MATS = Object.freeze(['fur', 'leather', 'bone', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: APE_ID,
  entryId: APE_ID,
  label: 'Frostcrest Apehide Hunter Coat',
  labelZh: '白毛猿皮猎衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'skirt_F', 'skirt_B', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function apeTones(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const fur = normalizeHexNumber(s.primary, 0xcfd6de);
  const slate = normalizeHexNumber(s.secondary, 0x7e8a99);
  const crimson = normalizeHexNumber(s.leather, 0x7a2626);
  const bone = normalizeHexNumber(s.accent, 0xe6e0cf);
  const brass = normalizeHexNumber(s.metal, 0xb89448);
  return {
    primary: hexNumberToString(fur),
    secondary: hexNumberToString(slate),
    accent: hexNumberToString(bone),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(crimson),
    c: { fur, furShade: scaleLinearHex(fur, 0.78), slate, crimson, bone, brass },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = apeTones(cfg);
  const g = new VoxelCraftGrid(82, 74, 54, { voxelSizeMeters: STEP, materialKeys: APE_MATS });

  const cFur = makeScaledPaint('silk', pal.c.fur, STEP, { blendBase: 0.28 });
  const cFurS = makeScaledPaint('silk', pal.c.furShade, STEP, { blendBase: 0.34 });
  const cSlate = makeScaledPaint('silk', pal.c.slate, STEP, { blendBase: 0.36 });
  const cCrim = makeScaledPaint('timber', pal.c.crimson, STEP, { blendBase: 0.38 });
  const cBone = makeScaledPaint('glaze', pal.c.bone, STEP, { blendBase: 0.22 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, STEP, { blendBase: 0.22 });

  const midX = 41;
  const midZ = 27;
  const vset = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 80 && iy >= 2 && iy < 72 && iz >= 2 && iz < 52) g.set(ix, iy, iz, col, m);
  };

  // Broad-shouldered thick white-fur hunting coat with crimson harness straps
  for (let y = 6; y <= 58; y += 1) {
    const tail = y <= 24;
    const belt = y >= 25 && y <= 29;
    const yoke = y >= 49;

    let rx = 16.8;
    let rz = 12.6;
    if (tail) {
      const f = (24 - y) / 18;
      rx = 16.8 + f * 6.4;
      rz = 12.6 + f * 5.0;
    } else if (belt) {
      rx = 15.8;
      rz = 11.8;
    } else if (yoke) {
      const f = (y - 49) / 9;
      rx = 20.4 - f * 9.0;
      rz = 14.6 - f * 5.0;
    } else {
      const f = (y - 29) / 20;
      rx = 16.2 + f * 4.2;
      rz = 12.0 + f * 2.6;
    }

    const wall = yoke ? 3.2 : 2.5;
    const n = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      if (tail && y <= 19 && Math.abs(sa) <= 0.36) continue;

      const puff = Math.sin(a * 12 + y * 0.65) * 0.65;
      for (let d = 0; d <= wall; d += 0.65) {
        const px = midX + ca * (rx + puff - d);
        const pz = midZ + sa * (rz + puff * 0.7 - d);
        if (belt) {
          const clasp = sa > 0.85 && Math.abs(ca) < 0.22;
          vset(px, y, pz, clasp ? cBrass(px, y, pz) : cCrim(px, y, pz), clasp ? 4 : 2);
          continue;
        }
        // Crossed crimson chest harness straps
        const cross = !tail && (Math.abs((y - 38) - (px - midX) * 0.75) < 1.8 || Math.abs((y - 38) + (px - midX) * 0.75) < 1.8) && sa > 0.2;
        if (cross) {
          vset(px, y, pz, cCrim(px, y, pz), 2);
          continue;
        }
        const stripe = Math.abs(Math.sin(y * 0.42)) > 0.78 && !tail;
        vset(px, y, pz, stripe ? cSlate(px, y, pz) : (sa < -0.25 ? cFurS(px, y, pz) : cFur(px, y, pz)), 1);
      }
    }
  }

  // Bone shoulder armor caps on both sides
  for (const side of [-1, 1]) {
    for (let y = 47; y <= 55; y += 1) {
      for (let dx = 12; dx <= 22; dx += 1) {
        for (let dz = -7; dz <= 7; dz += 1) {
          const ell = ((dx - 17) / 5.2) ** 2 + ((y - 51) / 4.2) ** 2 + (dz / 7.2) ** 2;
          if (ell > 1.0 || ell < 0.55) continue;
          vset(midX + side * dx, y, midZ + dz, cBone(midX + side * dx, y, midZ + dz), 3);
        }
      }
    }
  }

  // Fluffy symmetric hollow fur-trimmed climbing sleeves with crimson wrist wraps & open armholes
  const vclr = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 80 && iy >= 2 && iy < 72 && iz >= 2 && iz < 52) g.clear(ix, iy, iz);
  };
  for (const side of [-1, 1]) {
    const dxS = side * 16.8;
    const dyS = -11.2;
    const dzS = 3.6;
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
      const sx = midX + side * (17.8 + f * 16.8);
      const sy = 50.0 - f * 11.2;
      const sz = midZ + f * 3.6;
      const rOuter = 5.6 - f * 1.35;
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
          if (f > 0.78) {
            vset(px, py, pz, cCrim(px, py, pz), 2);
          } else {
            vset(px, py, pz, cFur(px, py, pz), 1);
          }
        }
      }
    }

    // Carve clean oval armhole aperture connecting torso interior straight into sleeve bore
    for (let xOff = 10; xOff <= 22; xOff += 0.65) {
      const px = midX + side * xOff;
      for (let oy = -4.2; oy <= 3.6; oy += 0.65) {
        for (let oz = -4.0; oz <= 4.0; oz += 0.65) {
          if ((oy / 4.0) ** 2 + (oz / 4.0) ** 2 <= 1.0) {
            vclr(px, 47.8 + oy, midZ + 0.2 + oz);
          }
        }
      }
    }

    // Carve full open sleeve bore straight out past the crimson cuff
    for (let s = -4; s <= 48; s += 0.55) {
      const f = s / 40;
      const sx = midX + side * (17.8 + f * 16.8);
      const sy = 50.0 - f * 11.2;
      const sz = midZ + f * 3.6;
      const rOuter = 5.6 - Math.max(0, Math.min(1, f)) * 1.35;
      const rBore = Math.max(2.65, rOuter - 1.55);
      for (let a = -rBore; a <= rBore; a += 0.55) {
        for (let b = -rBore; b <= rBore; b += 0.55) {
          if (a * a + b * b <= rBore * rBore) {
            vclr(sx + u1x * a + u2x * b, sy + u1y * a + u2y * b, sz + u1z * a + u2z * b);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(APE_ID, g, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: APE_ID,
    entryId: APE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: APE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
