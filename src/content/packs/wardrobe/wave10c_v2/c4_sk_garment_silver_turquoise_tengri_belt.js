/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_sk_garment_silver_turquoise_tengri_belt.js
 * Wave-10C V2 Handcrafted Waist Ornament (G-OPT1, L3): Silver & Turquoise Tengri Belt.
 * Steppe ceremonial leather belt studded with hammered silver concho plaques and glowing turquoise cabochons.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const STB_ID = 'c4_sk_garment_silver_turquoise_tengri_belt';
const U = 0.01;
const GAP = 0.042;
const MATS = Object.freeze(['leather', 'forged_metal', 'glaze']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: STB_ID,
  entryId: STB_ID,
  label: 'Silver & Turquoise Tengri Belt',
  labelZh: '银饰松石长生天腰带',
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
  voxelSizeMeters: U,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/steppe_naadam_caravan_bazaar/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tengriPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x3b2419);
  const silver = normalizeHexNumber(s.metal, 0xd4dbe8);
  const turq = normalizeHexNumber(s.accent, 0x2ec4b6);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(turq),
    accent: hexNumberToString(turq),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(hide),
    t: { hide, silver, turq },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = tengriPalette(o);
  const g = new VoxelCraftGrid(48, 30, 40, { voxelSizeMeters: U, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', pal.t.hide, U, { blendBase: 0.42 });
  const cSilver = makeScaledPaint('metal', pal.t.silver, U, { blendBase: 0.20 });
  const cTurq = makeScaledPaint('glaze', pal.t.turq, U, { blendBase: 0.24 });

  const cx = 22;
  const cz = 18;
  for (let y = 4; y <= 13; y += 1) {
    for (let z = 3; z <= 33; z += 1) {
      for (let x = 2; x <= 42; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 18.6) ** 2 + (dz / 14.2) ** 2 > 1.0) continue;
        if ((dx / 16.0) ** 2 + (dz / 11.6) ** 2 < 1.0) continue;
        const ang = Math.atan2(dz, dx);
        const onConcho = Math.cos(ang * 10) > 0.65 && y >= 5 && y <= 12;
        const onGem = Math.cos(ang * 10) > 0.90 && y >= 7 && y <= 10;
        const isEdge = y === 4 || y === 13;
        g.set(x, y, z, onGem ? cTurq(x, y, z) : (onConcho || isEdge ? cSilver(x, y, z) : cHide(x, y, z)), onGem ? 3 : (onConcho || isEdge ? 2 : 1));
      }
    }
  }

  // Prominent Tengri hanging silver-and-turquoise steppe side plaques (y=0..11) + raised sun clasp
  for (const side of [-1, 1]) {
    const px0 = 22 + side * 16;
    for (let y = 1; y <= 10; y += 1) {
      const pw = y < 4 ? 1 : 2;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oz = -pw; oz <= pw; oz += 1) {
          const isGem = y >= 4 && y <= 6 && oz === 0;
          const vx = px0 + ox;
          const vz = 18 + oz;
          if (vx >= 1 && vx < 47 && vz >= 1 && vz < 39) {
            g.set(vx, y, vz, isGem ? cTurq(vx, y, vz) : cSilver(vx, y, vz), isGem ? 3 : 2);
          }
        }
      }
    }
  }
  for (let y = 5; y <= 16; y += 1) {
    for (let x = 16; x <= 28; x += 1) {
      const r = Math.hypot(x - 22, y - 10.5);
      if (r <= 5.5) {
        g.set(x, y, 33, r <= 2.4 ? cTurq(x, y, 33) : cSilver(x, y, 33), r <= 2.4 ? 3 : 2);
        g.set(x, y, 34, r <= 2.0 ? cTurq(x, y, 34) : cSilver(x, y, 34), r <= 2.0 ? 3 : 2);
      }
    }
  }
  const handle = buildCraftAssetHandle(STB_ID, g, {
    lodLevel: lod,
    id: STB_ID,
    entryId: STB_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
