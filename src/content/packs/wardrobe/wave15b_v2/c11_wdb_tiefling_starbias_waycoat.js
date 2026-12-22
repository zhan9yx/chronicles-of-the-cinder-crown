/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wdb_tiefling_starbias_waycoat.js
 * Wave-15B V2 Handcrafted Upper Outfit (G-OPT1, L2): Tiefling Starbias Waycoat.
 * Asymmetric plum-violet waycoat with diagonal gilt-piped lapel, high swept collar, and flared cuff sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WAYCOAT_ID = 'c11_wdb_tiefling_starbias_waycoat';
const VSIZE = 0.01;
const CLEAR_OFF = 0.022;
const MAT_KEYS = Object.freeze(['fabric', 'silk', 'leather', 'brass']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WAYCOAT_ID,
  entryId: WAYCOAT_ID,
  label: 'Tiefling Starbias Waycoat',
  labelZh: '提夫林星斜旅外套',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_OFF,
  clearanceM: CLEAR_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VSIZE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function starbiasTones(o) {
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const plum = normalizeHexNumber(dp.primary, 0x5c3058);
  const gold = normalizeHexNumber(dp.accent ?? dp.metal, 0xd69f3a);
  const umber = normalizeHexNumber(dp.leather, 0x42231b);
  const wine = normalizeHexNumber(dp.secondary, 0x7b3b64);
  return {
    primary: hexNumberToString(plum),
    secondary: hexNumberToString(wine),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(umber),
    raw: {
      plum,
      plumDeep: scaleLinearHex(plum, 0.64),
      wine,
      gold,
      umber,
    },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = starbiasTones(o);

  const g = new VoxelCraftGrid(76, 66, 44, { voxelSizeMeters: VSIZE, materialKeys: MAT_KEYS });
  const cPlum = makeScaledPaint('silk', pal.raw.plum, VSIZE, { blendBase: 0.44 });
  const cPlumD = makeScaledPaint('silk', pal.raw.plumDeep, VSIZE, { blendBase: 0.46 });
  const cWine = makeScaledPaint('silk', pal.raw.wine, VSIZE, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', pal.raw.gold, VSIZE, { blendBase: 0.24 });
  const cUmber = makeScaledPaint('timber', pal.raw.umber, VSIZE, { blendBase: 0.42 });

  const cx = 38;
  const cz = 22;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 74 && iy >= 2 && iy < 64 && iz >= 2 && iz < 42) g.set(ix, iy, iz, col, m);
  };

  // Sculpted torso + swept collar + asymmetric bias-cut hem (clears 1.14 upper_refRx=0.1526, refRz=0.1151)
  for (let y = 7; y <= 60; y += 1) {
    const isCollar = y >= 54;
    const isWaist = y >= 22 && y <= 26;
    const isCoatTail = y < 22;

    let rx = 16.8;
    let rz = 12.8;
    if (isCollar) {
      const f = (y - 54) / 6;
      rx = 10.6 + f * 1.4;
      rz = 9.2 + f * 1.2;
    } else if (y >= 48) {
      const f = (y - 48) / 6;
      rx = 19.2 * (1 - f * 0.42);
      rz = 13.8 * (1 - f * 0.30);
    } else if (isWaist) {
      rx = 16.4;
      rz = 12.6;
    } else if (isCoatTail) {
      const f = (22 - y) / 15;
      rx = 16.8 + f * 4.2;
      rz = 12.8 + f * 3.0;
    } else {
      const f = (y - 26) / 22;
      rx = 16.4 + f * 2.8;
      rz = 12.6 + f * 1.2;
    }

    const thick = isCollar ? 2.0 : 2.3;
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(2, rx - thick)) ** 2 + (dz / Math.max(2, rz - thick)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Open front V-notch in high collar
        if (isCollar && dz > 4.5 && Math.abs(dx) < 4.5) continue;
        // Asymmetric diagonal bias hem on front lower skirt
        if (isCoatTail && dz > 0 && y < 12 + dx * 0.22) continue;

        // Open shoulder armholes cleanly through torso flank walls to match hollow sleeve bore
        const ahDy = (y - 45.6) / 3.1;
        const ahDz = (z - (cz + 0.5)) / 4.0;
        if (Math.abs(dx) >= 13.5 && ahDy * ahDy + ahDz * ahDz <= 1.0) continue;

        // Diagonal starbias crossover seam on chest
        const diagDist = Math.abs(dx - (y - 38) * 0.38);
        if (dz > 4 && !isCollar && diagDist <= 1.2) {
          put(x, y, z, cGold(x, y, z), 4);
          continue;
        }
        if (isWaist) {
          const clasp = dz > 6 && Math.abs(dx - 2) <= 2;
          put(x, y, z, clasp ? cGold(x, y, z) : cUmber(x, y, z), clasp ? 4 : 3);
          continue;
        }
        if (isCollar) {
          const rim = y === 60;
          put(x, y, z, rim ? cGold(x, y, z) : cWine(x, y, z), rim ? 4 : 2);
          continue;
        }
        const isStarPiping = (y === 12 || y === 47) && (Math.abs(dx) % 4 < 2);
        const baseCol = isStarPiping ? cGold(x, y, z) : (dz > 2 && dx > (y - 38) * 0.38 ? cWine(x, y, z) : (dz < 0 ? cPlumD(x, y, z) : cPlum(x, y, z)));
        put(x, y, z, baseCol, isStarPiping ? 4 : 1);
      }
    }
  }

  // Contoured sleeves with turned-back wine velvet cuffs (dense polar sweep)
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 30; s += 1) {
      const t = s / 30;
      const sx = cx + sgn * (17.5 + t * 14.5);
      const sy = 48.0 - Math.pow(t, 1.08) * 21.0;
      const sz = cz + t * 3.5;
      const rad = t > 0.78 ? 4.4 + (t - 0.78) * 4.5 : 5.2 - t * 1.1;
      const aSteps = Math.ceil((Math.PI * 2) / (0.4 / rad));
      for (let a = 0; a < aSteps; a += 1) {
        const ang = (a / aSteps) * Math.PI * 2;
        const px = sx + sgn * Math.cos(ang) * rad * 0.65;
        const py = sy + Math.cos(ang) * rad * 0.75;
        const pz = sz + Math.sin(ang) * rad;
        const isCuff = t > 0.78;
        const isTrim = s === 24 || s === 30;
        put(px, py, pz, isTrim ? cGold(px, py, pz) : (isCuff ? cWine(px, py, pz) : cPlum(px, py, pz)), isTrim ? 4 : isCuff ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(WAYCOAT_ID, g, {
    lodLevel: lod,
    id: WAYCOAT_ID,
    entryId: WAYCOAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: CLEAR_OFF,
    clearanceM: CLEAR_OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VSIZE },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VSIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VSIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
