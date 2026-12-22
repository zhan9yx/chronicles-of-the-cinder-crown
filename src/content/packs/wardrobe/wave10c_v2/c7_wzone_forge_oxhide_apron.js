/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_forge_oxhide_apron.js
 * Wave-10C V2 Handcrafted Waist Ornament (G-OPT13, L3): Forge Oxhide Waist Apron.
 * Thick riveted smithing oxhide waist belt and split lower leg flaps + 16-field XPBD heavy leather panel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FOA_ID = 'c7_wzone_forge_oxhide_apron';
const U = 0.01;
const GAP = 0.044;
const MATS = Object.freeze(['leather', 'iron', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const OXHIDE_CLOTH = Object.freeze([
  Object.freeze({
    id: 'forge_oxhide_apron_flap',
    socketId: 'pelvis',
    anchorBones: Object.freeze(['pelvis']),
    anchorOffset: Object.freeze([0, -0.02, 0.17]),
    widthM: 0.38,
    heightM: 0.56,
    pinnedEdge: 'top',
    gridSize: Object.freeze([7, 9]),
    thicknessM: 0.009,
    minClearanceM: 0.038,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
    stiffness: 0.88,
    damping: 0.28,
    windDrag: 0.20,
    materialId: 'leather',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FOA_ID,
  entryId: FOA_ID,
  label: 'Forge Oxhide Waist Apron',
  labelZh: '锻炉牛皮铆钉腰裙',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: OXHIDE_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function oxhidePalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x52311f);
  const iron = normalizeHexNumber(s.metal, 0x5e636b);
  const brass = normalizeHexNumber(s.accent, 0xd4a442);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(scaleLinearHex(hide, 0.62)),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(hide),
    x: { hide, burn: scaleLinearHex(hide, 0.56), iron, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = oxhidePalette(o);
  const g = new VoxelCraftGrid(48, 60, 40, { voxelSizeMeters: U, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', pal.x.hide, U, { blendBase: 0.42 });
  const cBurn = makeScaledPaint('timber', pal.x.burn, U, { blendBase: 0.48 });
  const cIron = makeScaledPaint('metal', pal.x.iron, U, { blendBase: 0.28 });
  const cBrass = makeScaledPaint('metal', pal.x.brass, U, { blendBase: 0.24 });

  const mx = 24;
  const mz = 19;
  // Heavy riveted oxhide smithing belt (y=37..44) with bold brass double-prong buckle
  for (let y = 37; y <= 44; y += 1) {
    for (let z = 3; z <= 36; z += 1) {
      for (let x = 3; x <= 45; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        if ((dx / 18.9) ** 2 + (dz / 14.6) ** 2 > 1.0) continue;
        if ((dx / 16.3) ** 2 + (dz / 12.1) ** 2 < 1.0) continue;
        const isBuckleFrame = dz > 12 && Math.abs(dx) <= 3.0 && y >= 37 && y <= 44;
        const isBuckleCore = dz > 12 && Math.abs(dx) <= 1.2 && y >= 39 && y <= 42;
        const isBeltStud = (Math.abs(dx) % 5 === 0) && y === 40 && Math.abs(dx) > 4;
        const col = isBuckleCore ? cBurn(x, y, z) : isBuckleFrame ? cBrass(x, y, z) : isBeltStud ? cIron(x, y, z) : cBurn(x, y, z);
        const mat = isBuckleCore ? 1 : isBuckleFrame ? 3 : isBeltStud ? 2 : 1;
        g.set(x, y, z, col, mat);
        if (isBuckleFrame && !isBuckleCore && z + 1 <= 39) g.set(x, y, z + 1, cBrass(x, y, z + 1), 3);
      }
    }
  }
  // Tall heavy riveted blacksmith chest bib (y=44..56) tapering sharply toward collar straps
  for (let y = 44; y <= 56; y += 1) {
    const u = (y - 44) / 12;
    const hw = 13.0 - u * 4.8;
    for (let x = Math.floor(mx - hw); x <= Math.ceil(mx + hw); x += 1) {
      const dx = x - mx;
      const zFace = Math.round(mz + 14.0 - (dx * dx) / 36);
      const isEdge = Math.abs(Math.abs(dx) - hw) < 1.4 || y >= 55;
      const isRivet = (y === 54 || y === 48) && (Math.abs(dx) <= hw - 1) && (Math.abs(dx) % 4 === 0);
      for (let k = 0; k < 2; k += 1) {
        const z = zFace + k;
        g.set(x, y, z, isRivet ? cIron(x, y, z) : isEdge ? cBurn(x, y, z) : cHide(x, y, z), isRivet ? 2 : 1);
      }
      if (isRivet && zFace + 2 <= 39) g.set(x, y, zFace + 2, cIron(x, y, zFace + 2), 2);
    }
  }
  // Wide twin iron-studded leather tool holsters / hammer loops on left and right hips
  for (const sgn of [-1, 1]) {
    const loopX = mx + sgn * 19;
    // Left hip: leather hammer ring loop + reinforced strap block
    // Right hip: heavy riveted tongs holster pocket
    for (let y = 26; y <= 41; y += 1) {
      for (let z = 14; z <= 24; z += 1) {
        const inRing = sgn < 0 && y >= 28 && y <= 36 && z >= 16 && z <= 22;
        if (inRing && y >= 30 && y <= 34 && z >= 18 && z <= 20) continue; // real open hammer-loop hole
        const txBase = mx + sgn * 18;
        const depth = sgn > 0 ? (y <= 38 ? 3 : 1) : (y >= 34 || inRing ? 2 : 0);
        if (depth <= 0) continue;
        for (let d = 0; d <= depth; d += 1) {
          const x = txBase + sgn * d;
          if (x < 1 || x >= 47) continue;
          const isStud = (y === 39 || y === 29) && (z === 15 || z === 23) && d === depth;
          g.set(x, y, z, isStud ? cBrass(x, y, z) : (y >= 38 ? cIron(x, y, z) : cBurn(x, y, z)), isStud ? 3 : (y >= 38 ? 2 : 1));
        }
      }
    }
  }
  // Deeply split heavy oxhide leg-guard flaps (y=3..38) with reinforced curved knee shields
  for (let y = 3; y <= 38; y += 1) {
    const f = (38 - y) / 35;
    const hw = 15.6 - f * 0.6;
    const notchHalf = y < 26 ? 2.6 + (26 - y) * 0.14 : 0;
    for (let x = Math.floor(mx - hw); x <= Math.ceil(mx + hw); x += 1) {
      const dx = x - mx;
      if (notchHalf > 0 && Math.abs(dx) <= notchHalf) continue;
      const zFace = Math.round(mz + 13.8 - (dx * dx) / 36);
      const isKneePlate = y >= 11 && y <= 20 && Math.abs(Math.abs(dx) - 9.0) <= 4.0;
      const isPlateBorder = isKneePlate && (y === 11 || y === 20 || Math.abs(Math.abs(dx) - 9.0) >= 3.2);
      const isRivet = ((y === 36 || y === 5 || y === 26) && Math.abs(dx) % 4 === 0) || (isKneePlate && (y === 12 || y === 19) && (Math.abs(dx) === 6 || Math.abs(dx) === 12));
      for (let k = 0; k < 2; k += 1) {
        const z = zFace + k;
        const col = isRivet ? cIron(x, y, z) : isPlateBorder ? cBurn(x, y, z) : (y <= 7 ? cBurn(x, y, z) : cHide(x, y, z));
        g.set(x, y, z, col, isRivet ? 2 : 1);
      }
      if (isKneePlate && !isPlateBorder && zFace + 2 <= 39) {
        g.set(x, y, zFace + 2, isRivet ? cIron(x, y, zFace + 2) : cBurn(x, y, zFace + 2), isRivet ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(FOA_ID, g, {
    lodLevel: lod,
    id: FOA_ID,
    entryId: FOA_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: OXHIDE_CLOTH,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
