/**
 * @file src/content/packs/wardrobe/wave15c_v2/c3_gh_garment_corsair_admiral_sea_coat.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT1, L3): Corsair Admiral Sea Coat.
 * Greyharbor South naval corsair longcoat with upturned storm lapels, double-breasted brass
 * anchor buttons, gilded fringed admiral epaulettes, split coattails, and wide naval cuffs.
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

const ADMIRAL_ID = 'c3_gh_garment_corsair_admiral_sea_coat';
const V_M = 0.01;
const L3_GAP = 0.032;
const MATS = Object.freeze(['fabric', 'silk', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ADMIRAL_ID,
  entryId: ADMIRAL_ID,
  label: 'Corsair Admiral Sea Coat',
  labelZh: '自由港海商提督金穗防浪长衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_GAP,
  clearanceM: L3_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_M,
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
  sourceRefPath: 'src/content/packs/cultures/kingdom_greyharbor_south/greyharborEntries.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function admiralPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(s.primary, 0x1a2d4a);
  const crimson = normalizeHexNumber(s.secondary, 0x7d232b);
  const gold = normalizeHexNumber(s.metal, 0xe5b84b);
  const leather = normalizeHexNumber(s.leather, 0x452d1d);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(leather),
    c: { navy, navyDk: scaleLinearHex(navy, 0.56), crimson, gold, leather },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = admiralPalette(o);

  const vg = new VoxelCraftGrid(82, 72, 48, { voxelSizeMeters: V_M, materialKeys: MATS });
  const cNavy = makeScaledPaint('silk', pal.c.navy, V_M, { blendBase: 0.44 });
  const cNavyDk = makeScaledPaint('silk', pal.c.navyDk, V_M, { blendBase: 0.50 });
  const cCrim = makeScaledPaint('silk', pal.c.crimson, V_M, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.c.gold, V_M, { blendBase: 0.22 });
  const cHide = makeScaledPaint('timber', pal.c.leather, V_M, { blendBase: 0.44 });

  const cx = 41;
  const cz = 24;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 80 && iy >= 2 && iy < 70 && iz >= 2 && iz < 46) vg.set(ix, iy, iz, col, m);
  };

  // Dramatic long naval sea-coat (y=4..64) with tall upturned storm collar & open front coattails
  for (let y = 4; y <= 64; y += 1) {
    let rx;
    let rz;
    let wall = 2.6;
    if (y <= 24) {
      const f = (24 - y) / 20;
      rx = 19.0 + f * 5.4;
      rz = 14.6 + f * 3.8;
    } else if (y <= 30) {
      rx = 18.4;
      rz = 14.2;
    } else if (y <= 55) {
      const f = (y - 30) / 25;
      rx = 18.4 + f * 3.4;
      rz = 14.2 + f * 1.8;
    } else if (y <= 58) {
      const f = (y - 55) / 3;
      rx = 21.8 * (1 - f * 0.42);
      rz = 16.0 * (1 - f * 0.30);
      wall = 3.0;
    } else {
      const f = (y - 58) / 6;
      rx = 13.0 + f * 2.8;
      rz = 11.4 + f * 2.0;
      wall = 2.4;
    }

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Open front coat-split below belt (y < 24) & open storm collar V-front (y > 55)
        if (y < 24 && dz > 5 && Math.abs(dx) < 3.5 + (24 - y) * 0.28) continue;
        if (y > 55 && dz > 3 && Math.abs(dx) < 5.5) continue;

        const isBelt = y >= 25 && y <= 29;
        const isLapel = dz > 7 && y >= 32 && y <= 55 && Math.abs(dx) >= 3 && Math.abs(dx) <= 9;
        const isButton = dz > 8 && (y === 34 || y === 40 || y === 46 || y === 52) && Math.abs(Math.abs(dx) - 5) <= 1;
        const isGoldTrim = y <= 6 || y === 64 || (y < 24 && dz > 5 && Math.abs(Math.abs(dx) - (3.5 + (24 - y) * 0.28)) <= 1.5);

        if (isBelt) {
          const buckle = dz > 7 && Math.abs(dx) <= 2.6;
          put(x, y, z, buckle ? cGold(x, y, z) : cHide(x, y, z), buckle ? 3 : 4);
        } else if (isButton || isGoldTrim) {
          put(x, y, z, cGold(x, y, z), 3);
        } else if (isLapel) {
          put(x, y, z, cCrim(x, y, z), 2);
        } else {
          put(x, y, z, dz < 0 ? cNavyDk(x, y, z) : cNavy(x, y, z), 1);
        }
      }
    }
  }

  // Carve genuine open armhole apertures through torso flank walls aligned with sleeve bores
  for (const sgn of [-1, 1]) {
    for (let y = 44; y <= 56; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dy = (y - 50.0) / 3.8;
        const dz = (z - cz) / 4.2;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 14; xOff <= 24; xOff += 1) {
          const gx = cx + sgn * xOff;
          if (vg.inBounds(gx, y, z)) vg.clear(gx, y, z);
        }
      }
    }
  }

  // Gilded fringed naval admiral epaulettes + broad turned-back storm cuffs
  for (const sgn of [-1, 1]) {
    // Epaulette board + gold bullion fringe
    for (let y = 52; y <= 58; y += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        for (let dx = 14; dx <= 24; dx += 1) {
          const px = cx + sgn * dx;
          const isFringe = dx >= 22 && y <= 55;
          if (y === 58 && dx > 22) continue;
          put(px, y, cz + dz, isFringe || y >= 56 ? cGold(px, y, cz + dz) : cCrim(px, y, cz + dz), isFringe || y >= 56 ? 3 : 2);
        }
      }
    }
    // Sleeves with wide crimson-and-gold turned-back admiral gauntlets
    for (let s = 0; s <= 26; s += 1) {
      const f = s / 26;
      const sx = cx + sgn * (19.0 + f * 15.0);
      const sy = 50.0 - f * 20.0;
      const sz = cz + f * 2.5;
      const isTurnback = s >= 19;
      const r = isTurnback ? 6.6 : 5.4 - f * 0.5;
      for (let a = 0; a < 54; a += 1) {
        const ang = (a / 54) * Math.PI * 2;
        const px = sx + sgn * Math.cos(ang) * r * 0.60;
        const py = sy + Math.cos(ang) * r * 0.78;
        const pz = sz + Math.sin(ang) * r;
        const goldStripe = s === 19 || s === 22 || s === 26;
        put(px, py, pz, goldStripe ? cGold(px, py, pz) : (isTurnback ? cCrim(px, py, pz) : cNavy(px, py, pz)), goldStripe ? 3 : (isTurnback ? 2 : 1));
      }
    }
  }

  const handle = buildCraftAssetHandle(ADMIRAL_ID, vg, {
    lodLevel: lod,
    id: ADMIRAL_ID,
    entryId: ADMIRAL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: L3_GAP,
    clearanceM: L3_GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
