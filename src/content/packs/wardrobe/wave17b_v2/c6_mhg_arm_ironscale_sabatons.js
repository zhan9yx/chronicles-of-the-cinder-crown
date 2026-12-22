/**
 * @file src/content/packs/wardrobe/wave17b_v2/c6_mhg_arm_ironscale_sabatons.js
 * Wave-17B V2 Handcrafted Paired Footwear (G-OPT1, L2): Ironscale Pangolin Armored Sabatons.
 * Layered overlapping monster-scale sabaton lames, solid closed heel counter with rear spur fin,
 * articulated side ankle rondels, flared winged knee poleyn greaves, and splayed clawed toe silhouette.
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

const SAB_ID = 'c6_mhg_arm_ironscale_sabatons';
const U_M = 0.01;
const GAP = 0.025;
const SAB_MATS = Object.freeze(['steel', 'brass', 'leather']);
const PROT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SAB_ID,
  entryId: SAB_ID,
  label: 'Ironscale Pangolin Armored Sabatons',
  labelZh: '铁鳞穿山甲重装战靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U_M,
  materialId: 'steel',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: PROT,
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sabatonPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const steel = normalizeHexNumber(s.metal, 0x5c6670);
  const dark = scaleLinearHex(steel, 0.62);
  const bronze = normalizeHexNumber(s.accent, 0xb88940);
  const strap = normalizeHexNumber(s.leather, 0x3b2a1f);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(bronze),
    accent: hexNumberToString(bronze),
    metal: hexNumberToString(steel),
    leather: hexNumberToString(strap),
    s: { steel, steelHi: scaleLinearHex(steel, 1.32), dark, bronze, strap },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = sabatonPalette(o);

  const g = new VoxelCraftGrid(56, 48, 46, { voxelSizeMeters: U_M, materialKeys: SAB_MATS });
  const cSt = makeScaledPaint('metal', pal.s.steel, U_M, { blendBase: 0.24 });
  const cHi = makeScaledPaint('metal', pal.s.steelHi, U_M, { blendBase: 0.20 });
  const cDk = makeScaledPaint('metal', pal.s.dark, U_M, { blendBase: 0.30 });
  const cBr = makeScaledPaint('metal', pal.s.bronze, U_M, { blendBase: 0.22 });
  const cStrap = makeScaledPaint('timber', pal.s.strap, U_M, { blendBase: 0.42 });

  const mark = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 55 && iy >= 0 && iy < 47 && iz >= 1 && iz < 45) g.set(ix, iy, iz, col, m);
  };

  for (const sgn of [-1, 1]) {
    const cx = 28 + sgn * 11.6;
    // Flat armored plate sole grounded at y=0..1
    for (let z = 6; z <= 34; z += 1) {
      const f = (z - 6) / 28;
      const hw = f < 0.72 ? 4.8 : Math.max(2.4, 4.8 - (f - 0.72) * 8.2);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
        mark(x, 0, z, cDk(x, 0, z), 1);
        mark(x, 1, z, cStrap(x, 1, z), 3);
      }
    }

    // Layered overlapping pangolin-scale sabaton lames + solidly closed heel counter (&& z > 8)
    for (let z = 6; z <= 34; z += 1) {
      const f = (z - 6) / 28;
      const lameIdx = Math.floor((z - 6) / 4);
      const lameSub = (z - 6) % 4;
      const flare = (lameSub === 0 ? 1.2 : (lameSub === 1 ? 0.5 : 0.0));
      const hw = (f < 0.70 ? 4.8 : Math.max(2.2, 4.8 - (f - 0.70) * 8.6)) + flare * 0.85;
      const topY = f > 0.58
        ? Math.round(8.6 * (1 - ((f - 0.58) / 0.42) ** 1.25) + 2 + flare)
        : Math.round(12.0 + flare);
      for (let y = 2; y <= topY; y += 1) {
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
          // Close heel counter cleanly: hollow interior only when z > 8 && z < 31
          if (Math.abs(x - cx) < hw - 1.7 && y < topY - 1 && z > 8 && z < 31) continue;
          const isEdge = lameSub === 0;
          const isRidge = Math.abs(x - cx) <= 0.9 && y >= topY - 1;
          const isScaleTip = lameSub === 0 && (lameIdx % 2 === 0 ? Math.abs(x - cx) >= hw - 1.0 : Math.abs(x - cx) <= 1.2);
          mark(
            x,
            y,
            z,
            isRidge || isScaleTip ? cBr(x, y, z) : (isEdge ? cHi(x, y, z) : cSt(x, y, z)),
            isRidge || isScaleTip ? 2 : 1
          );
        }
      }
    }

    // Splayed armored monster-claw sabaton toes (3 distinct curving armored talons at z=32..40)
    const clawOffsets = [-3.0, 0.0, 3.0];
    for (let ci = 0; ci < clawOffsets.length; ci += 1) {
      const ox = clawOffsets[ci];
      const len = ci === 1 ? 8 : 6;
      for (let t = 0; t <= len; t += 1) {
        const px = cx + ox + (ci === 0 ? -t * 0.22 : (ci === 2 ? t * 0.22 : 0));
        const pz = 32 + t;
        const maxH = Math.max(1, 4 - Math.floor(t * 0.48));
        for (let y = 0; y <= maxH; y += 1) {
          const isTip = t >= len - 1 || y === maxH;
          mark(px, y, pz, isTip ? cBr(px, y, pz) : cDk(px, y, pz), isTip ? 2 : 1);
          if (t > 0 && y === 0) mark(px, 0, pz - 1, cDk(px, 0, pz - 1), 1);
          if (t < len - 1) mark(px + (ox >= 0 ? 0.5 : -0.5), Math.min(y, 1), pz, cSt(px, Math.min(y, 1), pz), 1);
        }
      }
    }

    // Articulated armored heel spur fin projecting cleanly aft (z=2..6, y=3..11)
    for (let t = 0; t <= 4; t += 1) {
      const pz = 6 - t;
      const py = 5 + t * 1.1;
      for (let dx = -1; dx <= 1; dx += 1) {
        mark(cx + dx, py, pz, t >= 3 ? cBr(cx + dx, py, pz) : cHi(cx + dx, py, pz), t >= 3 ? 2 : 1);
        mark(cx + dx, py - 1, pz, cDk(cx + dx, py - 1, pz), 1);
      }
    }

    // Articulated armored side ankle rondels / guards (y=7..15 on +-X)
    for (const sideDir of [-1, 1]) {
      const ax = cx + sideDir * 6.4;
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          const d2 = dy * dy + dz * dz;
          if (d2 > 10.5) continue;
          const isRim = d2 >= 6.0;
          const isBoss = d2 <= 1.2;
          mark(ax, 11 + dy, 13 + dz, isRim || isBoss ? cBr(ax, 11 + dy, 13 + dz) : cHi(ax, 11 + dy, 13 + dz), isRim || isBoss ? 2 : 1);
          mark(ax - sideDir, 11 + dy, 13 + dz, cDk(ax - sideDir, 11 + dy, 13 + dz), 1);
        }
      }
    }

    // Tall overlapping scale greave shaft (y=10..41) with bronze dorsal fin spine & leather straps
    for (let y = 10; y <= 41; y += 1) {
      const u = (y - 10) / 31;
      const lameStep = ((y - 10) % 5);
      const lame = lameStep === 0 ? 0.9 : (lameStep === 1 ? 0.4 : 0);
      const rx = 5.0 + u * 1.4 + lame;
      const rz = 5.4 + u * 1.1 + lame;
      for (let z = Math.floor(13 - rz - 1); z <= Math.ceil(13 + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - 13;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 1.9)) ** 2 + (dz / (rz - 1.9)) ** 2 < 1.0) continue;
          const keel = dz > 2 && Math.abs(dx) <= 1.1;
          const band = lameStep === 0;
          const isRearStrap = dz < -2 && (y % 6 < 2);
          mark(
            x,
            y,
            z,
            keel || y >= 40 ? cBr(x, y, z) : (band ? cHi(x, y, z) : (isRearStrap ? cStrap(x, y, z) : cSt(x, y, z))),
            keel || y >= 40 ? 2 : (isRearStrap ? 3 : 1)
          );
        }
      }
    }

    // Flared winged monster-scale knee poleyn crest rising on front & outer calf (y=32..46)
    for (let y = 32; y <= 45; y += 1) {
      const p = (y - 32) / 13;
      const wSpan = 6.2 - Math.abs(p - 0.55) * 4.5;
      const prowZ = Math.round(19.5 + Math.sin(p * Math.PI) * 3.0);
      for (let x = Math.floor(cx - wSpan); x <= Math.ceil(cx + wSpan); x += 1) {
        const dx = Math.abs(x - cx);
        if (dx < 2.8 && y > 43 && dx > 1.0) continue;
        const zOff = Math.round(prowZ - dx * 0.55);
        const isTrim = y >= 43 || y === 32 || dx >= wSpan - 1.0 || dx <= 0.9;
        mark(x, y, zOff, isTrim ? cBr(x, y, zOff) : cHi(x, y, zOff), isTrim ? 2 : 1);
        mark(x, y, zOff - 1, cSt(x, y, zOff - 1), 1);
      }
    }

    // Dramatic sweeping dorsal pangolin spine fins running up the rear outer greave (y=16..42)
    for (const fy of [18, 25, 32, 39]) {
      for (let s = 0; s <= 4; s += 1) {
        const px = cx + sgn * 1.0;
        const py = fy + s;
        const pz = 7 - s;
        mark(px, py, pz, s >= 3 ? cBr(px, py, pz) : cHi(px, py, pz), s >= 3 ? 2 : 1);
        mark(px, py - 1, pz, cDk(px, py - 1, pz), 1);
        mark(px, py, pz + 1, cSt(px, py, pz + 1), 1);
      }
    }
  }

  const h = buildCraftAssetHandle(SAB_ID, g, {
    lodLevel: lod,
    id: SAB_ID,
    entryId: SAB_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'steel',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U_M },
  });
  return { ...h, grid: g, materialKeys: SAB_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U_M }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U_M } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
