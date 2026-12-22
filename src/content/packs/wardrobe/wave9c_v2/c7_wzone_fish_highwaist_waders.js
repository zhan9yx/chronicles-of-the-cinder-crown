/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_wzone_fish_highwaist_waders.js
 * Wave-9C V2 Handcrafted Lower Outfit (G-OPT1, L3): High-Waist Harbor Waders.
 * Tarred canvas chest-high waders rebuilt radially outside L3 band (0.038m) to fix 0.0556m penetration!
 * Continuous unbroken over-shoulder suspender straps meeting brass front buckles, closed crotch gusset, knee pads.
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

const WADER_ID = 'c7_wzone_fish_highwaist_waders';
const CELL = 0.01;
const L3_CLEAR = 0.038;
const W_MATS = Object.freeze(['leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WADER_ID,
  entryId: WADER_ID,
  label: 'High-Waist Harbor Waders',
  labelZh: '高腰港口防水涉水裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_CLEAR,
  clearanceM: L3_CLEAR,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['ABDOMEN', 'HIP', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function waderPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const oilskin = normalizeHexNumber(s.primary, 0x3b4d3f);
  const patch = normalizeHexNumber(s.leather, 0x2f251e);
  const brass = normalizeHexNumber(s.metal, 0xd4a246);
  return {
    primary: hexNumberToString(oilskin),
    secondary: hexNumberToString(patch),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(patch),
    v: { oilskin, oilDk: scaleLinearHex(oilskin, 0.62), patch, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = waderPalette(o);

  // Tall chest-bib + legs waders clearing HumanoidBodyCage radially at L3 (0.038m)
  const g = new VoxelCraftGrid(54, 118, 40, { voxelSizeMeters: CELL, materialKeys: W_MATS });
  const cTar = makeScaledPaint('timber', pal.v.oilskin, CELL, { blendBase: 0.44 });
  const cTarDk = makeScaledPaint('timber', pal.v.oilDk, CELL, { blendBase: 0.48 });
  const cPad = makeScaledPaint('timber', pal.v.patch, CELL, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.v.brass, CELL, { blendBase: 0.25 });

  const cx = 27;
  const cz = 20;
  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 52 && iy >= 2 && iy < 116 && iz >= 2 && iz < 38) g.set(ix, iy, iz, col, m);
  };

  // High-waist pelvis & chest bib expanded radially outside L3 band (y=63..98)
  for (let y = 63; y <= 98; y += 1) {
    const hipTap = y < 69 ? (69 - y) / 6 : 0;
    const rx = 20.6 - hipTap * 1.1;
    const rz = 15.2 - hipTap * 1.0;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        const isPocket = y >= 84 && y <= 93 && dz > 0 && Math.abs(dx) <= 6.0;
        const isBuckle = y >= 95 && y <= 98 && dz > 0 && (Math.abs(Math.abs(dx) - 8.5) <= 1.8);
        const isSeam = y >= 63 && y <= 67 && dz > 0 && Math.abs(dx) <= 1.0;
        set(x, y, z + (isPocket ? 1 : 0), isBuckle ? cBrass(x, y, z) : (isPocket ? cPad(x, y, z) : (isSeam ? cTarDk(x, y, z) : cTar(x, y, z))), isBuckle ? 2 : 1);
      }
    }
  }

  // Continuous unbroken over-shoulder suspender straps (y=97..114, arching cleanly across shoulders)
  for (const sgn of [-1, 1]) {
    const sx = cx + sgn * 8.5;
    for (let a = 0; a <= 120; a += 1) {
      const ang = (a / 120) * Math.PI;
      const py = 96.5 + Math.sin(ang) * 16.5;
      const pz = cz + Math.cos(ang) * 14.0;
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            set(sx + dx, py + dy, pz + dz, cPad(sx + dx, py + dy, pz + dz), 1);
          }
        }
      }
    }
  }

  // Reinforced wader leg tubes with knee pads & smooth hollow Y-bifurcation (y=6..69)
  for (const sgn of [-1, 1]) {
    const lx = cx + sgn * 9.8;
    for (let y = 6; y <= 69; y += 1) {
      const f = (69 - y) / 63;
      const bibJoin = y > 62 ? (y - 62) / 7 : 0;
      const rxOuter = 9.4 - f * 2.4 + bibJoin * 0.7;
      const rxInner = Math.max(5.0, 7.6 - f * 2.0 - bibJoin * 0.9);
      const rz = 9.6 - f * 2.4 + bibJoin * 3.6;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - Math.max(rxOuter, rxInner) - 1); x <= Math.ceil(lx + Math.max(rxOuter, rxInner) + 1); x += 1) {
          const dx = x - lx;
          const dz = z - cz;
          const medial = sgn * dx < 0;
          const rxUse = medial ? rxInner : rxOuter;
          if (Math.hypot(dx / rxUse, dz / rz) > 1.0) continue;
          if (Math.hypot(dx / Math.max(1.8, rxUse - 2.2), dz / Math.max(1.8, rz - 2.2)) < 1.0) continue;
          if (y >= 65 && medial && Math.abs(x - cx) <= 2.3 && Math.abs(dz) < 7.0) continue;
          const kneePad = y >= 33 && y <= 44 && dz > rz * 0.4 && Math.abs(dx) <= 4.6;
          set(x, y, z + (kneePad ? 1 : 0), kneePad ? cPad(x, y, z) : cTar(x, y, z), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(WADER_ID, g, {
    lodLevel: lod,
    id: WADER_ID,
    entryId: WADER_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: L3_CLEAR,
    clearanceM: L3_CLEAR,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: W_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
