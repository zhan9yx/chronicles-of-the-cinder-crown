/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_bonespike_salamander_jerkin.js
 * Wave-17A V2 Handcrafted Upper Outfit (G-OPT12, L2): Bonespike Salamander Hunter Jerkin.
 * Deep plum-obsidian salamander hide jerkin with pale curved shoulder/cuff bone spikes,
 * asymmetric bone-clasp chest placket, and split lower hunting tails.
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

const JERKIN_ID = 'c11_mhg_bonespike_salamander_jerkin';
const VOX = 0.01;
const GAP = 0.024;
const MATS = Object.freeze(['leather', 'bone', 'scale', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: JERKIN_ID,
  entryId: JERKIN_ID,
  label: 'Bonespike Salamander Hunter Jerkin',
  labelZh: '骨刺鲵皮猎裳',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'skirt_F', 'skirt_B', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveSalamanderPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(src.primary, 0x2a1f31);
  const scale = normalizeHexNumber(src.secondary, 0x4b3354);
  const bone = normalizeHexNumber(src.accent, 0xd8d1bf);
  const toxin = normalizeHexNumber(src.leather, 0x62436c);
  const brass = normalizeHexNumber(src.metal, 0x9f854d);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(scale),
    accent: hexNumberToString(bone),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(toxin),
    c: { hide, hideDk: scaleLinearHex(hide, 0.58), scale, bone, boneTip: 0xede8da, toxin, brass },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lod = cfg.lod === 1 ? 1 : 0;
  const pal = resolveSalamanderPalette(cfg);

  const g = new VoxelCraftGrid(78, 70, 50, { voxelSizeMeters: VOX, materialKeys: MATS });
  const pHide = makeScaledPaint('timber', pal.c.hide, VOX, { blendBase: 0.44 });
  const pHideDk = makeScaledPaint('timber', pal.c.hideDk, VOX, { blendBase: 0.48 });
  const pScale = makeScaledPaint('scale', pal.c.scale, VOX, { blendBase: 0.36 });
  const pBone = makeScaledPaint('glaze', pal.c.bone, VOX, { blendBase: 0.28 });
  const pBoneTip = makeScaledPaint('glaze', pal.c.boneTip, VOX, { blendBase: 0.22 });
  const pToxin = makeScaledPaint('scale', pal.c.toxin, VOX, { blendBase: 0.38 });
  const pBrass = makeScaledPaint('metal', pal.c.brass, VOX, { blendBase: 0.26 });

  const midX = 39;
  const midZ = 25;
  const plot = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 68 && iz >= 2 && iz < 48) {
      g.set(ix, iy, iz, col, mat);
    }
  };

  // Fitted salamander torso shell with high split hunting skirts and diagonal bone placket
  for (let h = 6; h <= 59; h += 1) {
    const inTail = h <= 24;
    const inBelt = h >= 25 && h <= 28;
    const inShoulder = h >= 51;

    let rx = 16.4;
    let rz = 12.2;
    if (inTail) {
      const drop = (24 - h) / 18;
      rx = 16.2 + drop * 3.8;
      rz = 12.0 + drop * 3.4;
    } else if (inBelt) {
      rx = 15.6;
      rz = 11.6;
    } else if (inShoulder) {
      const up = (h - 51) / 8;
      rx = 19.2 - up * 8.4;
      rz = 13.8 - up * 4.8;
    } else {
      const up = (h - 28) / 23;
      rx = 15.8 + Math.sin(up * Math.PI * 0.72) * 3.4;
      rz = 11.6 + Math.sin(up * Math.PI * 0.65) * 2.2;
    }

    const wall = inShoulder ? 3.0 : 2.1;
    const nAng = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
    for (let a = 0; a < nAng; a += 1) {
      const th = (a / nAng) * Math.PI * 2;
      const cs = Math.cos(th);
      const sn = Math.sin(th);
      // Opt-2 wide lateral splits spanning y=6..19
      if (inTail && h <= 19 && Math.abs(sn) <= 0.34) continue;
      // Swallowtail front/back notch
      if (inTail && h <= 10 && Math.abs(cs) <= 0.22 && sn > 0) continue;

      for (let t = 0; t <= wall; t += 0.65) {
        const x = midX + cs * (rx - t);
        const z = midZ + sn * (rz - t);
        const dx = x - midX;
        const dz = z - midZ;

        if (inBelt) {
          const isBuckle = dz > 0 && Math.abs(dx) <= 2.4;
          plot(x, h, z, isBuckle ? pBrass(x, h, z) : pBone(x, h, z), isBuckle ? 4 : 2);
          continue;
        }
        // Dorsal spine ridge down the back
        if (dz < -rz * 0.78 && Math.abs(dx) <= 1.8 && h >= 18 && h <= 54) {
          plot(x, h, z, h % 4 < 2 ? pBone(x, h, z) : pScale(x, h, z), h % 4 < 2 ? 2 : 3);
          continue;
        }
        // Diagonal bone-laced front placket
        if (!inTail && dz > rz * 0.65 && Math.abs(dx - (h - 42) * 0.28) <= 1.6) {
          const knot = h % 5 === 0;
          plot(x, h, z, knot ? pBoneTip(x, h, z) : pBrass(x, h, z), knot ? 2 : 4);
          continue;
        }
        // Scaled mottled flanks
        const mottle = Math.sin(h * 0.55 + th * 5.0) > 0.42;
        if (mottle && !inShoulder) {
          plot(x, h, z, pToxin(x, h, z), 3);
        } else if (dz < 0) {
          plot(x, h, z, pHideDk(x, h, z), 1);
        } else {
          plot(x, h, z, pHide(x, h, z), 1);
        }
      }
    }
  }

  // Curved pale salamander bone spikes sprouting from both shoulders and upper spine
  for (const side of [-1, 1]) {
    const spikeRows = [
      { bx: 15.2, by: 53.0, bz: 1.5, len: 8.5, rise: 5.5, sweep: -2.2 },
      { bx: 17.5, by: 50.5, bz: -1.8, len: 7.4, rise: 4.2, sweep: -3.2 },
      { bx: 14.0, by: 55.2, bz: -2.5, len: 6.2, rise: 4.8, sweep: -1.5 },
    ];
    for (const sp of spikeRows) {
      for (let i = 0; i <= 20; i += 1) {
        const u = i / 20;
        const px = midX + side * (sp.bx + u * sp.len);
        const py = sp.by + Math.sin(u * Math.PI * 0.72) * sp.rise;
        const pz = midZ + sp.bz + u * u * sp.sweep;
        const rad = Math.max(0.75, 2.1 * (1 - u * 0.74));
        const col = u > 0.62 ? pBoneTip(px, py, pz) : pBone(px, py, pz);
        for (let oy = -1; oy <= 1; oy += 1) {
          for (let oz = -1; oz <= 1; oz += 1) {
            if (oy * oy + oz * oz <= rad * rad) {
              plot(px, py + oy * 0.65, pz + oz * 0.65, col, 2);
            }
          }
        }
      }
    }
  }

  // Tapered symmetric hollow sleeves with bone-spike flared wrist gauntlets & open armholes
  const clearV = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 68 && iz >= 2 && iz < 48) {
      g.clear(ix, iy, iz);
    }
  };
  for (const side of [-1, 1]) {
    const dxS = side * 15.6;
    const dyS = -19.4;
    const dzS = 3.8;
    const lenS = Math.hypot(dxS, dyS, dzS);
    const tx = dxS / lenS;
    const ty = dyS / lenS;
    const tz = dzS / lenS;
    // Orthonormal ring frame strictly perpendicular to sleeve axis, mirrored across X
    let u1x = ty;
    let u1y = -tx;
    let u1z = 0;
    const u1L = Math.hypot(u1x, u1y, u1z) || 1;
    u1x /= u1L;
    u1y /= u1L;
    const u2x = ty * u1z - tz * u1y;
    const u2y = tz * u1x - tx * u1z;
    const u2z = tx * u1y - ty * u1x;

    // Paint symmetric thick-walled hollow cylindrical sleeve tubes
    for (let s = 0; s <= 40; s += 1) {
      const f = s / 40;
      const sx = midX + side * (17.0 + f * 15.6);
      const sy = 50.2 - Math.pow(f, 1.08) * 19.4;
      const sz = midZ + f * 3.8;
      const rOuter = f > 0.78 ? 4.6 + (f - 0.78) * 3.8 : 5.4 - f * 1.3;
      const nT = Math.ceil((2 * Math.PI * (rOuter + 1)) / 0.34);
      for (let k = 0; k < nT; k += 1) {
        const ang = (k / nT) * Math.PI * 2;
        const cs = Math.cos(ang);
        const sn = Math.sin(ang);
        const rx = u1x * cs + u2x * sn;
        const ry = u1y * cs + u2y * sn;
        const rz = u1z * cs + u2z * sn;
        const band = f > 0.84;
        const spine = f > 0.62 && f < 0.94 && Math.abs(sn) < 0.24 && cs * side > 0.45;
        for (let w = 0; w <= 1.35; w += 0.65) {
          const rr = rOuter - w;
          const px = sx + rx * rr;
          const py = sy + ry * rr;
          const pz = sz + rz * rr;
          if (w === 0 && spine) {
            plot(px + side * 1.1, py + 0.7, pz, pBoneTip(px, py, pz), 2);
          }
          plot(px, py, pz, band ? pScale(px, py, pz) : pHide(px, py, pz), band ? 3 : 1);
        }
      }
    }

    // Carve clean oval armhole aperture connecting torso interior straight into sleeve bore
    for (let xOff = 10; xOff <= 20; xOff += 0.75) {
      const px = midX + side * xOff;
      for (let oy = -4.2; oy <= 3.6; oy += 0.65) {
        for (let oz = -4.0; oz <= 4.0; oz += 0.65) {
          if ((oy / 4.0) ** 2 + (oz / 4.0) ** 2 <= 1.0) {
            clearV(px, 47.6 + oy, midZ + 0.2 + oz);
          }
        }
      }
    }

    // Carve full open sleeve bore from shoulder entry straight out past wrist cuff
    for (let s = -4; s <= 44; s += 0.6) {
      const f = s / 40;
      const sx = midX + side * (17.0 + f * 15.6);
      const sy = 50.2 - Math.sign(f) * Math.pow(Math.abs(f), 1.08) * 19.4;
      const sz = midZ + f * 3.8;
      const rOuter = f > 0.78 ? 4.6 + (f - 0.78) * 3.8 : 5.4 - Math.max(0, f) * 1.3;
      const rBore = Math.max(2.3, rOuter - 1.75);
      for (let a = -rBore; a <= rBore; a += 0.6) {
        for (let b = -rBore; b <= rBore; b += 0.6) {
          if (a * a + b * b <= rBore * rBore) {
            clearV(sx + u1x * a + u2x * b, sy + u1y * a + u2y * b, sz + u1z * a + u2z * b);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(JERKIN_ID, g, {
    lodLevel: lod,
    id: JERKIN_ID,
    entryId: JERKIN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
