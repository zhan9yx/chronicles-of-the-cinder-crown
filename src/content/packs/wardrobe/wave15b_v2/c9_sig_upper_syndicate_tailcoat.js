/**
 * @file src/content/packs/wardrobe/wave15b_v2/c9_sig_upper_syndicate_tailcoat.js
 * Wave-15B V2 Handcrafted Upper Outfit (G-OPT1, L3): Syndicate Tailcoat.
 * Tailored navy-slate aristocratic tailcoat with gilded peaked lapels, double-breasted vest, and twin swallowtail coattails.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TAILCOAT_ID = 'c9_sig_upper_syndicate_tailcoat';
const V = 0.01;
const OFF = 0.036;
const MATS = Object.freeze(['fabric', 'silk', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TAILCOAT_ID,
  entryId: TAILCOAT_ID,
  label: 'Syndicate Tailcoat',
  labelZh: '辛迪加燕尾礼服外套',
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
  voxelSizeMeters: V,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const navy = normalizeHexNumber(dp.primary, 0x233654);
  const gold = normalizeHexNumber(dp.metal ?? dp.accent, 0xcfa349);
  const cream = normalizeHexNumber(dp.secondary, 0xded8c8);
  const leather = normalizeHexNumber(dp.leather, 0x3d2619);

  const pal = {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(leather),
  };

  const g = new VoxelCraftGrid(78, 76, 46, { voxelSizeMeters: V, materialKeys: MATS });
  const cNavy = makeScaledPaint('silk', navy, V, { blendBase: 0.44 });
  const cNavyD = makeScaledPaint('silk', scaleLinearHex(navy, 0.62), V, { blendBase: 0.46 });
  const cLapel = makeScaledPaint('silk', scaleLinearHex(navy, 1.24), V, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', gold, V, { blendBase: 0.22 });
  const cCream = makeScaledPaint('silk', cream, V, { blendBase: 0.35 });
  const cLeather = makeScaledPaint('timber', leather, V, { blendBase: 0.42 });

  const cx = 39;
  const cz = 23;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 74 && iz >= 2 && iz < 44) g.set(ix, iy, iz, col, m);
  };

  // Tailcoat bodice (y=28..68) + twin swallowtail coattails hanging cleanly at back (y=4..27)
  for (let y = 4; y <= 68; y += 1) {
    const isTail = y < 28;
    const isWaist = y >= 28 && y <= 33;
    const isCollar = y >= 63;

    let rx = 17.5;
    let rz = 13.4;
    if (isTail) {
      const f = (28 - y) / 24;
      rx = 17.5 + f * 2.5;
      rz = 13.4 + f * 3.8;
    } else if (isWaist) {
      rx = 17.0;
      rz = 13.0;
    } else if (isCollar) {
      const f = (y - 63) / 5;
      rx = 12.0 - f * 0.8;
      rz = 10.2 - f * 0.6;
    } else if (y >= 57) {
      const f = (y - 57) / 6;
      rx = 20.5 * (1 - f * 0.42);
      rz = 14.4 * (1 - f * 0.30);
    } else {
      const f = (y - 33) / 24;
      rx = 17.0 + f * 3.5;
      rz = 13.0 + f * 1.4;
    }

    const thick = 2.4;
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - thick)) ** 2 + (dz / (rz - thick)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Swallowtail cutaway: open front below waist, central rear vent split between twin tails
        if (isTail) {
          if (dz > -2.5) continue;
          if (Math.abs(dx) < 2.2) continue;
          // Tapered swallowtail points near bottom
          const tailDrop = (28 - y) / 24;
          if (y < 14 && Math.abs(dx) > 13.5 - tailDrop * 4.5) continue;
        }
        // Open front collar throat
        if (isCollar && dz > 4.0 && Math.abs(dx) < 5.5) continue;

        // Open shoulder armholes cleanly through torso flank walls to match hollow sleeve bore
        const ahDy = (y - 55.2) / 3.2;
        const ahDz = (z - (cz + 0.4)) / 4.0;
        if (Math.abs(dx) >= 13.5 && ahDy * ahDy + ahDz * ahDz <= 1.0) continue;

        // Double-breasted gold buttons + cream waistcoat peek on front
        const isFrontVest = !isTail && !isCollar && dz > 8 && Math.abs(dx) < 4.0 && y >= 48;
        const isLapel = !isTail && !isCollar && dz > 6 && Math.abs(Math.abs(dx) - (4.5 + (y - 34) * 0.14)) <= 1.8 && y >= 34 && y <= 58;
        const isButton = !isTail && dz > 8 && Math.abs(Math.abs(dx) - 5.0) <= 0.9 && (y === 35 || y === 41 || y === 47 || y === 53);
        const isGoldTrim = (isTail && (Math.abs(dx) <= 3.2 || y === 4 || y === 5)) || (isWaist && dz < -6 && Math.abs(dx) <= 4);

        if (isButton || isGoldTrim) {
          put(x, y, z, cGold(x, y, z), 3);
        } else if (isFrontVest) {
          put(x, y, z, cCream(x, y, z), 2);
        } else if (isLapel) {
          put(x, y, z, cLapel(x, y, z), 2);
        } else {
          put(x, y, z, dz < 0 ? cNavyD(x, y, z) : cNavy(x, y, z), 1);
        }
      }
    }
  }

  // Structured gilded shoulder epaulets (kept above armhole opening)
  for (const sgn of [-1, 1]) {
    for (let dx = 12; dx <= 21; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const edge = Math.abs(dz) === 4 || dx === 21;
        put(cx + sgn * dx, 61 - (dx - 12) * 0.14, cz + dz, edge ? cGold(cx + sgn * dx, 61, cz + dz) : cLeather(cx + sgn * dx, 61, cz + dz), edge ? 3 : 4);
      }
    }
  }

  // Tailored long sleeves with cream dress-shirt cuffs and brass cufflinks (widened cuff lip stays open)
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 32; s += 1) {
      const f = s / 32;
      const sx = cx + sgn * (19.0 + f * 13.6);
      const sy = 57.5 - Math.pow(f, 1.04) * 23.0;
      const sz = cz + f * 3.0;
      const rad = 5.1 - f * 0.7;
      const aCount = Math.ceil((Math.PI * 2) / (0.38 / rad));
      for (let a = 0; a < aCount; a += 1) {
        const ang = (a / aCount) * Math.PI * 2;
        const px = sx + sgn * Math.cos(ang) * rad * 0.65;
        const py = sy + Math.cos(ang) * rad * 0.78;
        const pz = sz + Math.sin(ang) * rad;
        const isShirtCuff = s >= 29;
        const isGoldBand = s === 27 || s === 28;
        put(px, py, pz, isShirtCuff ? cCream(px, py, pz) : (isGoldBand ? cGold(px, py, pz) : cNavy(px, py, pz)), isGoldBand ? 3 : isShirtCuff ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(TAILCOAT_ID, g, {
    lodLevel: lod,
    id: TAILCOAT_ID,
    entryId: TAILCOAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
