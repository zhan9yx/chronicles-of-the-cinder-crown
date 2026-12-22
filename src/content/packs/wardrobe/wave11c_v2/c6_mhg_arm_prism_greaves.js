/**
 * @file src/content/packs/wardrobe/wave11c_v2/c6_mhg_arm_prism_greaves.js
 * Wave-11C V2 Handcrafted Lower Outfit (G-OPT1, L3): Prism-Forged Crystal Greaves.
 * Heavy articulated crystal-plated leg armor with faceted knee cops, waist tasset belt, closed gusset.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PG_ID = 'c6_mhg_arm_prism_greaves';
const U = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['forged_metal', 'glass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PG_ID,
  entryId: PG_ID,
  label: 'Prism-Forged Greaves',
  labelZh: '棱晶锻造重装护腿',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sculptPlateHipBelt(g, cx, cz, cSteel, cPrism, cLeather) {
  for (let y = 44; y <= 70; y += 1) {
    const rx = 16.5 + (y >= 63 ? 1.0 : 0);
    const rz = 12.6 + (y >= 63 ? 0.8 : 0);
    for (let x = 4; x <= 44; x += 1) {
      for (let z = 3; z <= 33; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        const gusset = y <= 49 && Math.abs(dx) <= 6.5 && Math.abs(dz) <= 7.2;
        if (!gusset && (dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;
        const isBelt = y >= 64;
        const isGem = isBelt && dz > 9 && Math.abs(dx) <= 2;
        g.set(x, y, z, isGem ? cPrism(x, y, z) : (isBelt ? cSteel(x, y, z) : cLeather(x, y, z)), isGem ? 2 : isBelt ? 1 : 3);
      }
    }
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const steel = normalizeHexNumber(s.metal, 0x8ea0b5);
  const prism = normalizeHexNumber(s.accent, 0x62d9f2);
  const leather = normalizeHexNumber(s.leather, 0x2f282c);
  const pal = {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(leather),
    accent: hexNumberToString(prism),
    metal: hexNumberToString(steel),
    leather: hexNumberToString(leather),
  };
  const g = new VoxelCraftGrid(48, 74, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cSteel = makeScaledPaint('metal', steel, U, { blendBase: 0.24 });
  const cPrism = makeScaledPaint('glaze', prism, U, { blendBase: 0.20 });
  const cLeather = makeScaledPaint('timber', leather, U, { blendBase: 0.44 });
  const cx = 24;
  const cz = 18;

  sculptPlateHipBelt(g, cx, cz, cSteel, cPrism, cLeather);
  // Angular prism-plated shin/thigh greaves with sharp forward knee ridges
  for (const dir of [-1, 1]) {
    const lx = cx + dir * 9.0;
    for (let y = 3; y <= 46; y += 1) {
      const knee = Math.max(0, 1 - Math.abs(y - 28) / 7) * 3.0;
      const rx = 6.2 + (y > 28 ? 0.8 : 0);
      const rz = 6.0 + knee;
      for (let dz = -11; dz <= 11; dz += 1) {
        for (let dx = -9; dx <= 9; dx += 1) {
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d > 1.0 || d < 0.40) continue;
          const isPrismRidge = dz > 4 && Math.abs(dx) <= 1.2 && (y >= 20 && y <= 36);
          g.set(Math.round(lx + dx), y, cz + dz, isPrismRidge ? cPrism(lx + dx, y, cz + dz) : cSteel(lx + dx, y, cz + dz), isPrismRidge ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(PG_ID, g, {
    lodLevel: lod,
    id: PG_ID,
    entryId: PG_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
