/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_upper_dawncrest_regalia.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT1, L3): Dawncrest Sunburst Regalia.
 * Radiant paladin ceremonial surcoat in alabaster-ivory and burnished sun-gold with a
 * radiating amber sunburst breastplate crest, winged-sun pauldrons, and crimson-trimmed sleeves.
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

const DAWN_ID = 'c9_sig_upper_dawncrest_regalia';
const STEP = 0.01;
const GAP = 0.032;
const MATS = Object.freeze(['silk', 'brass', 'emissive_rune']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DAWN_ID,
  entryId: DAWN_ID,
  label: 'Dawncrest Sunburst Regalia',
  labelZh: '晨曦纹章礼服战袍',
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
  voxelSizeMeters: STEP,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function dawnPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ivory = normalizeHexNumber(s.primary, 0xeae2d0);
  const crimson = normalizeHexNumber(s.secondary, 0x9e242a);
  const amber = normalizeHexNumber(s.accent, 0xffaa2b);
  const gold = normalizeHexNumber(s.metal, 0xebbd4a);
  return {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(crimson, 0.55)),
    h: { ivory, ivorySh: scaleLinearHex(ivory, 0.78), crimson, amber, gold },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = dawnPalette(o);

  const vg = new VoxelCraftGrid(82, 68, 48, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cIvr = makeScaledPaint('silk', pal.h.ivory, STEP, { blendBase: 0.36 });
  const cIvrSh = makeScaledPaint('silk', pal.h.ivorySh, STEP, { blendBase: 0.42 });
  const cCrim = makeScaledPaint('silk', pal.h.crimson, STEP, { blendBase: 0.38 });
  const cAmb = makeScaledPaint('glaze', pal.h.amber, STEP, { blendBase: 0.22 });
  const cGold = makeScaledPaint('metal', pal.h.gold, STEP, { blendBase: 0.22 });

  const cx = 41;
  const cz = 24;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 80 && iy >= 2 && iy < 66 && iz >= 2 && iz < 46) vg.set(ix, iy, iz, col, m);
  };

  // Sculpted paladin regalia surcoat (y=6..61) with flared sunburst collar & twin pointed tabards
  for (let y = 6; y <= 61; y += 1) {
    let rx = 18.8;
    let rz = 14.5;
    let wall = 2.6;
    if (y <= 21) {
      const f = (21 - y) / 15;
      rx = 18.8 + f * 3.2;
      rz = 14.5 + f * 2.4;
    } else if (y <= 27) {
      rx = 18.2;
      rz = 14.0;
    } else if (y <= 53) {
      const f = (y - 27) / 26;
      rx = 18.2 + f * 3.4;
      rz = 14.0 + f * 2.0;
    } else if (y <= 56) {
      const f = (y - 53) / 3;
      rx = 21.6 * (1 - f * 0.40);
      rz = 16.0 * (1 - f * 0.30);
      wall = 3.0;
    } else {
      const f = (y - 56) / 5;
      rx = 13.0 + f * 3.6;
      rz = 11.4 + f * 2.4;
    }

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Open front collar throat above y=56 & dramatic pointed heraldic tabard hem below y=16
        if (y > 56 && dz > 2 && Math.abs(dx) < 5.0) continue;
        if (y <= 15 && Math.abs(dz) < 7 && Math.abs(dx) > 10) continue;

        // Radiating sunburst emblem centered at chest (dx=0, y=40, dz>6)
        const sunDist = Math.hypot(dx, y - 40);
        const sunAng = Math.atan2(y - 40, dx);
        const isSunCore = dz > 6 && sunDist <= 3.6;
        const isSunRay = dz > 6 && sunDist > 3.6 && sunDist <= 9.5 && Math.abs(Math.sin(sunAng * 6)) > 0.78;
        const isBelt = y >= 22 && y <= 26;
        const isTrim = y <= 8 || y === 61;

        if (isSunCore) {
          put(x, y, z, sunDist <= 1.8 ? cAmb(x, y, z) : cGold(x, y, z), sunDist <= 1.8 ? 3 : 2);
        } else if (isSunRay || isTrim) {
          put(x, y, z, cGold(x, y, z), 2);
        } else if (isBelt) {
          const buckle = dz > 6 && Math.abs(dx) <= 2.6;
          put(x, y, z, buckle ? cGold(x, y, z) : cCrim(x, y, z), buckle ? 2 : 1);
        } else if (Math.abs(dx) <= 6 && y <= 21) {
          put(x, y, z, cCrim(x, y, z), 1);
        } else {
          put(x, y, z, dz < 0 ? cIvrSh(x, y, z) : cIvr(x, y, z), 1);
        }
      }
    }
  }

  // Carve genuine open armhole apertures through torso flank walls aligned with sleeve bores
  for (const sgn of [-1, 1]) {
    for (let y = 42; y <= 54; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dy = (y - 48.0) / 3.6;
        const dz = (z - cz) / 3.8;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 13; xOff <= 24; xOff += 1) {
          const gx = cx + sgn * xOff;
          if (vg.inBounds(gx, y, z)) vg.clear(gx, y, z);
        }
      }
    }
  }

  // Winged-sun gilded shoulder flanges + fitted ceremonial vambrace sleeves
  for (const sgn of [-1, 1]) {
    // Winged sun-crest shoulder flanges curving upward & outward
    for (let i = 0; i <= 11; i += 1) {
      const f = i / 11;
      const wx = cx + sgn * (17.5 + f * 9.5);
      const wy = 51.0 + Math.sin(f * Math.PI * 0.75) * 6.5;
      const zSpan = 7.5 - f * 3.8;
      for (let dz = -Math.ceil(zSpan); dz <= Math.ceil(zSpan); dz += 1) {
        for (let dy = -2; dy <= 1; dy += 1) {
          const tip = i >= 8 || dy === 1;
          put(wx, wy + dy, cz + dz, tip ? cGold(wx, wy + dy, cz + dz) : cCrim(wx, wy + dy, cz + dz), tip ? 2 : 1);
        }
      }
    }
    // Ceremonial sleeves with burnished gold vambrace cuffs
    for (let s = 0; s <= 24; s += 1) {
      const f = s / 24;
      const sx = cx + sgn * (18.6 + f * 14.2);
      const sy = 48.0 - f * 18.5;
      const sz = cz + f * 2.5;
      const r = 5.0 - f * 0.7;
      for (let a = 0; a < 48; a += 1) {
        const ang = (a / 48) * Math.PI * 2;
        const px = sx + sgn * Math.cos(ang) * r * 0.62;
        const py = sy + Math.cos(ang) * r * 0.78;
        const pz = sz + Math.sin(ang) * r;
        const isVambrace = s >= 17;
        put(px, py, pz, isVambrace ? cGold(px, py, pz) : (s < 7 ? cCrim(px, py, pz) : cIvr(px, py, pz)), isVambrace ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(DAWN_ID, vg, {
    lodLevel: lod,
    id: DAWN_ID,
    entryId: DAWN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
