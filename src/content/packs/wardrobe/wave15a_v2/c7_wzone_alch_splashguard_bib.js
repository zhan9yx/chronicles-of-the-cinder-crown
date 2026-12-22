/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_wzone_alch_splashguard_bib.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT1, L3): Alchemist Splashguard Bib.
 * Heavy waxed-oilskin splashguard apron-bib over linen work-smock with reagent vial rack,
 * copper grommets, cross-back leather harness, and wide clearance across all stature tiers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BIB_ID = 'c7_wzone_alch_splashguard_bib';
const GRID_STEP = 0.01;
const SHELL_M = 0.036;
const BIB_MATS = Object.freeze(['leather', 'fabric', 'brass', 'glaze']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BIB_ID,
  entryId: BIB_ID,
  label: 'Alchemist Splashguard Bib',
  labelZh: '炼金防溅围兜工装',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: SHELL_M,
  clearanceM: SHELL_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: GRID_STEP,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function splashguardTones(options) {
  const d = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const oilskin = normalizeHexNumber(d.primary, 0x5c412c);
  const linen = normalizeHexNumber(d.secondary, 0xc9bfa8);
  const vial = normalizeHexNumber(d.accent, 0x3ba87a);
  const copper = normalizeHexNumber(d.metal, 0xc47942);
  const darkHide = normalizeHexNumber(d.leather, 0x3b271a);
  return {
    primary: hexNumberToString(oilskin),
    secondary: hexNumberToString(linen),
    accent: hexNumberToString(vial),
    metal: hexNumberToString(copper),
    leather: hexNumberToString(darkHide),
    v: { oilskin, oilDk: scaleLinearHex(oilskin, 0.72), linen, vial, copper, darkHide },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = splashguardTones(o);

  const g = new VoxelCraftGrid(64, 62, 44, { voxelSizeMeters: GRID_STEP, materialKeys: BIB_MATS });
  const pOil = makeScaledPaint('timber', pal.v.oilskin, GRID_STEP, { blendBase: 0.44 });
  const pOilDk = makeScaledPaint('timber', pal.v.oilDk, GRID_STEP, { blendBase: 0.46 });
  const pLin = makeScaledPaint('silk', pal.v.linen, GRID_STEP, { blendBase: 0.40 });
  const pCop = makeScaledPaint('metal', pal.v.copper, GRID_STEP, { blendBase: 0.25 });
  const pVial = makeScaledPaint('glaze', pal.v.vial, GRID_STEP, { blendBase: 0.26 });

  const cx = 32;
  const cz = 22;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 62 && iy >= 2 && iy < 60 && iz >= 2 && iz < 42) g.set(ix, iy, iz, col, m);
  };

  // Sleeveless alchemist work-smock base shell (y=12..54) with generous 1.14 cage clearance (rx>=18.5, rz>=14.2)
  for (let y = 12; y <= 54; y += 1) {
    const yn = (y - 12) / 42;
    const rx = y >= 48 ? 19.2 - ((y - 48) / 6) * 7.5 : 18.4 + Math.sin(yn * Math.PI) * 1.4;
    const rz = y >= 48 ? 14.5 - ((y - 48) / 6) * 4.5 : 14.2 + Math.sin(yn * Math.PI) * 1.0;
    const wall = 2.4;
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        const isBackStrap = dz < -4 && (Math.abs((y - 34) - dx * 0.9) <= 2.2 || Math.abs((y - 34) + dx * 0.9) <= 2.2);
        const isWaistTie = y >= 25 && y <= 28;
        const isCollar = y >= 50;
        if (isBackStrap || isWaistTie) {
          const isBuckle = isWaistTie && dz < -10 && Math.abs(dx) <= 2;
          put(x, y, z, isBuckle ? pCop(x, y, z) : pOilDk(x, y, z), isBuckle ? 3 : 1);
        } else if (isCollar) {
          put(x, y, z, pOil(x, y, z), 1);
        } else {
          put(x, y, z, pLin(x, y, z), 2);
        }
      }
    }
  }

  // Thick protruding waxed-leather front splashguard bib shield (y=5..48, front +Z)
  for (let y = 5; y <= 48; y += 1) {
    const halfSpan = y > 36 ? 12.5 - (y - 36) * 0.25 : 13.5 + (36 - y) * 0.08;
    for (let dx = -16; dx <= 16; dx += 1) {
      if (Math.abs(dx) > halfSpan) continue;
      const arch = Math.sqrt(Math.max(0.05, 1 - (dx / 19.5) ** 2));
      const baseZ = cz + arch * 15.2;
      for (let d = 0; d < 2; d += 1) {
        const px = cx + dx;
        const pz = baseZ + d;
        const isPocket = y >= 14 && y <= 23 && Math.abs(dx) <= 9.5;
        const isGrommet = (y === 46 && Math.abs(Math.abs(dx) - 8) <= 1) || (y === 23 && Math.abs(dx) % 5 === 0);
        const isEdge = Math.abs(Math.abs(dx) - halfSpan) < 1.2 || y <= 6 || y === 48;
        const col = isGrommet ? pCop(px, y, pz) : isEdge ? pOilDk(px, y, pz) : (isPocket && d === 1 ? pOilDk(px, y, pz) : pOil(px, y, pz));
        put(px, y, pz, col, isGrommet ? 3 : 1);
      }
    }
  }

  // Three green glass reagent vials seated in copper chest loops (y=32..39)
  for (const vxOff of [-5, 0, 5]) {
    for (let dy = 0; dy <= 6; dy += 1) {
      const py = 32 + dy;
      const px = cx + vxOff;
      const pz = cz + 16.5;
      const isBand = dy === 0 || dy === 3 || dy === 6;
      put(px, py, pz, isBand ? pCop(px, py, pz) : pVial(px, py, pz), isBand ? 3 : 4);
      put(px + 1, py, pz, isBand ? pCop(px + 1, py, pz) : pVial(px + 1, py, pz), isBand ? 3 : 4);
    }
  }

  // Short rolled linen work-sleeves (connected cleanly to smock shoulders)
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const sx = cx + sgn * (18.2 + t * 8.2);
      const sy = 46.5 - t * 6.0;
      const sz = cz;
      const rad = 5.2 - t * 0.5;
      const ringN = Math.ceil((2 * Math.PI * rad) / 0.35);
      for (let i = 0; i < ringN; i += 1) {
        const a = (i / ringN) * Math.PI * 2;
        const px = sx + sgn * Math.cos(a) * rad * 0.55;
        const py = sy + Math.cos(a) * rad * 0.8;
        const pz = sz + Math.sin(a) * rad;
        put(px, py, pz, s >= 10 ? pOilDk(px, py, pz) : pLin(px, py, pz), s >= 10 ? 1 : 2);
      }
    }
  }

  // Carve hollow armhole bores connecting smock torso interior directly into both short sleeves (preserving shoulder collar)
  for (const sgn of [-1, 1]) {
    for (let s = -6; s <= 4; s += 0.5) {
      const t = s / 12;
      const sx = cx + sgn * (18.2 + t * 8.2);
      const sy = 44.0 - t * 6.0;
      const bore = 2.6;
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dy, dz) <= bore) {
              const ix = Math.round(sx + dx);
              const iy = Math.round(sy + dy);
              const iz = Math.round(cz + dz);
              if (ix >= 2 && ix < 62 && iy >= 2 && iy <= 45 && iz >= 2 && iz < 42) g.clear(ix, iy, iz);
            }
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(BIB_ID, g, {
    lodLevel: lod,
    id: BIB_ID,
    entryId: BIB_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: SHELL_M,
    clearanceM: SHELL_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_STEP },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: BIB_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
