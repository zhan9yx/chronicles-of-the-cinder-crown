/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_hlf_orchard_floral_apron.js
 * Wave-17A V2 Handcrafted Waist Ornament (G-OPT1, L3): Orchard Pouch-Hem Gathering Apron.
 * Rounded floral-printed cotton half-waist apron whose lower edge folds upward into a
 * generous fruit-gathering pouch secured by carved wooden toggle buttons.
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

const APRON_ID = 'c11_wda_hlf_orchard_floral_apron';
const STEP = 0.01;
const GAP = 0.034;
const ORCH_MATS = Object.freeze(['fabric', 'silk', 'timber']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: APRON_ID,
  entryId: APRON_ID,
  label: 'Orchard Pouch-Hem Gathering Apron',
  labelZh: '果园采摘围裙',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function orchardColors(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const linen = normalizeHexNumber(s.primary, 0xeadfc6);
  const sage = normalizeHexNumber(s.secondary, 0x6f8c5e);
  const blossom = normalizeHexNumber(s.accent, 0xd46a5c);
  const wood = normalizeHexNumber(s.leather, 0x7a5130);
  const ribbon = normalizeHexNumber(s.metal, 0xa84f48);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(sage),
    accent: hexNumberToString(blossom),
    metal: hexNumberToString(ribbon),
    leather: hexNumberToString(wood),
    c: { linen, linenD: scaleLinearHex(linen, 0.78), sage, blossom, wood, ribbon },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = orchardColors(cfg);
  const g = new VoxelCraftGrid(52, 34, 42, { voxelSizeMeters: STEP, materialKeys: ORCH_MATS });

  const cLin = makeScaledPaint('silk', pal.c.linen, STEP, { blendBase: 0.28 });
  const cLinD = makeScaledPaint('silk', pal.c.linenD, STEP, { blendBase: 0.34 });
  const cSage = makeScaledPaint('silk', pal.c.sage, STEP, { blendBase: 0.34 });
  const cBlos = makeScaledPaint('silk', pal.c.blossom, STEP, { blendBase: 0.26 });
  const cWood = makeScaledPaint('timber', pal.c.wood, STEP, { blendBase: 0.42 });
  const cRib = makeScaledPaint('silk', pal.c.ribbon, STEP, { blendBase: 0.30 });

  const cx = 26;
  const cz = 21;
  const setP = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 50 && iy >= 2 && iy < 32 && iz >= 2 && iz < 40) g.set(ix, iy, iz, col, m);
  };

  // Tied waist ribbon encircling waist (y=24..28) with rear bow knot
  for (let y = 24; y <= 28; y += 1) {
    const rx = 17.8;
    const rz = 13.2;
    const n = Math.ceil((2 * Math.PI * (rx + 1)) / 0.36);
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const px = cx + Math.cos(a) * rx;
      const pz = cz + Math.sin(a) * rz;
      setP(px, y, pz, y === 26 ? cRib(px, y, pz) : cSage(px, y, pz), 2);
      setP(cx + Math.cos(a) * (rx - 1.0), y, cz + Math.sin(a) * (rz - 1.0), cSage(px, y, pz), 1);
    }
  }

  // Front rounded floral half-apron dropping to y=6 with bulging fruit-gathering pouch fold
  for (let y = 6; y <= 24; y += 1) {
    const f = (24 - y) / 18;
    const roundW = Math.sin(Math.min(1, (1 - f) * 1.45) * Math.PI * 0.5);
    const halfArc = 1.05 * Math.max(0.42, roundW);
    const pouchBulge = y >= 7 && y <= 16 ? Math.sin(((y - 7) / 9) * Math.PI) * 3.8 : 0;

    for (let dA = -halfArc; dA <= halfArc; dA += 0.045) {
      const ang = Math.PI * 0.5 + dA;
      const rx = 18.2 + f * 1.8;
      const rz = 13.8 + f * 1.2 + pouchBulge;
      const px = cx + Math.cos(ang) * rx;
      const pz = cz + Math.sin(ang) * rz;
      const isTrim = y <= 7 || Math.abs(Math.abs(dA) - halfArc) < 0.06;
      const isFlower = !isTrim && ((Math.round(dA * 10) + Math.floor(y / 3)) % 4 === 0) && (y % 3 === 1);
      const isButton = y === 15 && Math.abs(Math.abs(dA) - 0.62) < 0.07;

      if (isButton) {
        setP(px, y, pz + 0.6, cWood(px, y, pz), 3);
      } else if (isTrim) {
        setP(px, y, pz, cSage(px, y, pz), 1);
      } else if (isFlower) {
        setP(px, y, pz, cBlos(px, y, pz), 2);
      } else {
        setP(px, y, pz, pouchBulge > 1.5 ? cLin(px, y, pz) : cLinD(px, y, pz), 1);
      }
      setP(px, y, pz - 0.9, cLinD(px, y, pz - 0.9), 1);
    }
  }

  // Rear ribbon bow tails hanging from center back waist
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 11; s += 1) {
      const f = s / 11;
      setP(cx + sgn * (1.5 + f * 2.8), 25 - f * 8.5, cz - 14.0 - f * 1.2, cRib(cx, 20, cz - 14), 2);
    }
  }

  const handle = buildCraftAssetHandle(APRON_ID, g, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: APRON_ID,
    entryId: APRON_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: ORCH_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
