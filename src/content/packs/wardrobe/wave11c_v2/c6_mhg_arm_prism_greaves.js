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
  for (let y = 43; y <= 70; y += 1) {
    // Smooth continuous thigh taper starting at y=58 down to y=43 to eliminate flat cylinder bottom
    const lowTap = y < 58 ? Math.pow((58 - y) / 15, 1.35) : 0;
    const rimFlare = y >= 64 ? 0.8 : 0;
    const rx = 18.2 + rimFlare - lowTap * 2.5;
    const rz = 15.0 + rimFlare - lowTap * 2.7;
    for (let x = 2; x <= 48; x += 1) {
      for (let z = 2; z <= 40; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;
        const isBelt = y >= 64;
        const isGem = isBelt && dz > 9 && Math.abs(dx) <= 2;
        const isRim = y === 44 && Math.abs(dx) > 4;
        const isStrap = !isBelt && y >= 50 && (Math.abs(Math.abs(dx) - 12) <= 1 && Math.abs(dz) < 7);
        const isBeltPlate = isBelt && (y === 64 || y === 70 || (Math.abs(dx) % 8 === 0 && dz > 0));
        g.set(
          x, y, z,
          isGem ? cPrism(x, y, z) : ((isBelt || isRim || isStrap || isBeltPlate) ? cSteel(x, y, z) : cLeather(x, y, z)),
          isGem ? 2 : (isBelt || isRim || isStrap || isBeltPlate) ? 1 : 3
        );
      }
    }
  }
  // Subtle proud front buckle frame & side hip clasps on the waist rim
  for (let y = 64; y <= 70; y += 1) {
    for (const dx of [-3, 3]) {
      g.set(cx + dx, y, cz + 16, cSteel(cx + dx, y, cz + 16), 1);
    }
  }
  for (let dx = -3; dx <= 3; dx += 1) {
    g.set(cx + dx, 64, cz + 16, cSteel(cx + dx, 64, cz + 16), 1);
    g.set(cx + dx, 70, cz + 16, cSteel(cx + dx, 70, cz + 16), 1);
  }
  for (const sx of [-1, 1]) {
    for (let y = 65; y <= 69; y += 1) {
      g.set(cx + sx * 19, y, cz, cSteel(cx + sx * 19, y, cz), 1);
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
  const g = new VoxelCraftGrid(50, 74, 42, { voxelSizeMeters: U, materialKeys: MATS });
  const cSteel = makeScaledPaint('metal', steel, U, { blendBase: 0.24 });
  const cPrism = makeScaledPaint('glaze', prism, U, { blendBase: 0.20 });
  const cLeather = makeScaledPaint('timber', leather, U, { blendBase: 0.44 });
  const cx = 25;
  const cz = 21;

  sculptPlateHipBelt(g, cx, cz, cSteel, cPrism, cLeather);
  // Angular prism-plated thigh/shin greaves with smoothly flared hip-to-thigh tasset bridge
  for (const dir of [-1, 1]) {
    const lx = cx + dir * 9.0;
    for (let y = 3; y <= 50; y += 1) {
      const knee = Math.max(0, 1 - Math.abs(y - 28) / 7) * 3.0;
      const tassetJoin = y > 33 ? Math.pow((y - 33) / 17, 1.15) : 0;
      const rxOuter = 6.2 + (y > 28 ? 0.8 : 0) + tassetJoin * 2.1;
      const rxInner = Math.max(4.6, 5.8 + (y > 28 ? 0.4 : 0) - tassetJoin * 0.2);
      const rz = 6.0 + knee + tassetJoin * 5.2;
      for (let dz = -14; dz <= 14; dz += 1) {
        for (let dx = -10; dx <= 10; dx += 1) {
          const medial = dir * dx < 0;
          const rxUse = medial ? rxInner : rxOuter;
          const d = (dx / rxUse) ** 2 + (dz / rz) ** 2;
          const dIn = (dx / Math.max(1.8, rxUse - 2.3)) ** 2 + (dz / Math.max(1.8, rz - 2.3)) ** 2;
          if (d > 1.0 || dIn < 1.0) continue;
          const px = Math.round(lx + dx);
          const pz = cz + dz;
          if (y >= 44 && medial && Math.hypot((px - cx) / 2.2, dz / 11.5) < 1.0) continue;
          if (px < 1 || px >= 49 || pz < 1 || pz >= 41) continue;
          const isPrismRidge = dz > 4 && Math.abs(dx) <= 1.2 && (y >= 20 && y <= 36);
          const isTassetLeather = y >= 45 && !isPrismRidge;
          g.set(px, y, pz, isPrismRidge ? cPrism(lx + dx, y, pz) : (isTassetLeather ? cLeather(lx + dx, y, pz) : cSteel(lx + dx, y, pz)), isPrismRidge ? 2 : (isTassetLeather ? 3 : 1));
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
