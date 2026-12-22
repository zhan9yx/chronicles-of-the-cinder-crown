/**
 * @file src/content/packs/wardrobe/wave15c_v2/c4_ms_garment_harvest_wheat_ribbon_breeches.js
 * Wave-15C V2 Handcrafted Lower Outfit (G-OPT1, L2): Harvest Wheat Ribbon Breeches.
 * Morningstar Harvest Tourney puffed riding breeches with wheat-gold braided waistband,
 * reinforced trouser crotch gusset, crimson festival knee-ribbon garters, and laced cuffs.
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

const BREECHES_ID = 'c4_ms_garment_harvest_wheat_ribbon_breeches';
const VOX = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['fabric', 'silk', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BREECHES_ID,
  entryId: BREECHES_ID,
  label: 'Harvest Wheat Ribbon Breeches',
  labelZh: '麦穗丝带马裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/morningstar_harvest_tourney/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function harvestPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const wheat = normalizeHexNumber(s.primary, 0xc8a355);
  const cream = normalizeHexNumber(s.secondary, 0xe5d8b8);
  const ribbon = normalizeHexNumber(s.accent, 0xa8282b);
  const leather = normalizeHexNumber(s.leather, 0x5d3d24);
  const brass = normalizeHexNumber(s.metal, 0xdeb44c);
  return {
    primary: hexNumberToString(wheat),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(ribbon),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(leather),
    c: { wheat, wheatDk: scaleLinearHex(wheat, 0.66), cream, ribbon, leather, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = harvestPalette(o);

  const g = new VoxelCraftGrid(58, 56, 42, { voxelSizeMeters: VOX, materialKeys: MATS });
  const cWheat = makeScaledPaint('silk', pal.c.wheat, VOX, { blendBase: 0.42 });
  const cWheatDk = makeScaledPaint('silk', pal.c.wheatDk, VOX, { blendBase: 0.48 });
  const cCream = makeScaledPaint('silk', pal.c.cream, VOX, { blendBase: 0.36 });
  const cRib = makeScaledPaint('silk', pal.c.ribbon, VOX, { blendBase: 0.34 });
  const cHide = makeScaledPaint('timber', pal.c.leather, VOX, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, VOX, { blendBase: 0.24 });

  const cx = 29;
  const cz = 21;

  for (let y = 30; y <= 50; y += 1) {
    const isBelt = y >= 45;
    const f = Math.max(0, (45 - y) / 15);
    const rx = 19.8 + Math.sin(f * Math.PI * 0.7) * 2.2;
    const rz = 15.0 + Math.sin(f * Math.PI * 0.7) * 1.4;
    const wall = isBelt ? 2.7 : 2.3;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        if (isBelt) {
          const buckle = dz > 6 && Math.abs(dx) <= 2.4 && y >= 46 && y <= 49;
          const trim = y === 45 || y === 50;
          g.set(x, y, z, buckle ? cBrass(x, y, z) : (trim ? cRib(x, y, z) : cHide(x, y, z)), buckle ? 4 : (trim ? 2 : 3));
        } else {
          const stripe = (Math.abs(dx) % 5 === 0);
          g.set(x, y, z, stripe ? cCream(x, y, z) : (dz < 0 ? cWheatDk(x, y, z) : cWheat(x, y, z)), 1);
        }
      }
    }
  }

  // Smooth curved outer hip-to-leg Y-bifurcation shell (y=24..34) with genuinely hollow open waist cavity
  for (const side of [-1, 1]) {
    for (let y = 5; y <= 34; y += 1) {
      const f = Math.max(0, Math.min(1, (31 - y) / 26));
      const legCX = cx + side * (y >= 31 ? 9.8 : 9.8 + f * 1.4);
      const puff = y >= 14 && y <= 31 ? Math.sin(((y - 14) / 17) * Math.PI) * 2.4 : 0;
      const hipFlare = y > 31 ? (y - 31) * 0.65 : 0;
      const rx = (y >= 31 ? 8.0 : 8.0 - f * 1.8) + puff + hipFlare;
      const rz = (y >= 31 ? 8.4 : 8.4 - f * 1.8) + puff + hipFlare * 0.85;
      const wall = 2.1;

      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(legCX - rx - 1); x <= Math.ceil(legCX + rx + 1); x += 1) {
          const dx = x - legCX;
          const dz = z - cz;
          const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
          const qi = (dx / Math.max(2.5, rx - wall)) ** 2 + (dz / Math.max(2.5, rz - wall)) ** 2;
          if (qo > 1.0 || qi < 1.0) continue;

          // Carve inner thigh overlap above y=28 so legs merge into an open arched saddle cavity
          const innerOverlap = side * (x - cx) < -0.5;
          if (innerOverlap && y >= 29) continue;

          const isGarter = y >= 10 && y <= 13;
          const isCuff = y <= 7;
          const isStripe = Math.abs(Math.round(dx)) % 4 === 0;
          if (isGarter) {
            const bow = Math.abs(dx - side * rx * 0.85) <= 2.2 && (y === 11 || y === 12);
            g.set(x, y, z, bow ? cBrass(x, y, z) : cRib(x, y, z), bow ? 4 : 2);
          } else if (isCuff) {
            g.set(x, y, z, cHide(x, y, z), 3);
          } else {
            g.set(x, y, z, isStripe ? cCream(x, y, z) : cWheat(x, y, z), 1);
          }
        }
      }
    }
    const bowX = Math.round(cx + side * 18.2);
    for (let y = 6; y <= 12; y += 1) {
      g.set(bowX, y, cz, cRib(bowX, y, cz), 2);
      g.set(bowX, y, cz + 1, cRib(bowX, y, cz + 1), 2);
    }
  }

  // Hollow arched front/back crotch gusset bridge connecting the two thighs without a solid floor slab
  for (let y = 25; y <= 31; y += 1) {
    const t = (y - 25) / 6;
    const gussetHalfX = Math.max(2, Math.round(4.5 - t * 1.2));
    const gussetOuterZ = 14.5 - (1 - t) * 3.8;
    const gussetInnerZ = Math.max(6.5, gussetOuterZ - 2.6);
    for (let dx = -gussetHalfX; dx <= gussetHalfX; dx += 1) {
      const archCurve = 1.0 - (dx / (gussetHalfX + 1.5)) ** 2 * 0.16;
      const zOut = Math.round(gussetOuterZ * archCurve);
      const zIn = Math.round(gussetInnerZ * archCurve);
      for (const zSign of [-1, 1]) {
        for (let zAbs = zIn; zAbs <= zOut; zAbs += 1) {
          const gz = cz + zSign * zAbs;
          const gx = cx + dx;
          if (y === 25 && Math.abs(dx) > 2) continue;
          const isSeam = Math.abs(dx) === 0;
          g.set(gx, y, gz, isSeam ? cCream(gx, y, gz) : cWheatDk(gx, y, gz), 1);
        }
      }
    }
  }

  // Open Y-bifurcation: inner leg walls meet smoothly on front/back saddle while central disk stays genuinely hollow
  for (let y = 24; y <= 31; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (dx * dx + dz * dz <= 12) {
          const gx = cx + dx;
          const gz = cz + dz;
          if (g.inBounds(gx, y, gz)) g.clear(gx, y, gz);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(BREECHES_ID, g, {
    lodLevel: lod,
    id: BREECHES_ID,
    entryId: BREECHES_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
