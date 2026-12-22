/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_mask_ironmesh_guard.js
 * Wave-15C V2 Handcrafted Face Accessory (G-OPT1, L3): Ironmesh Lower Face Guard.
 * Forged steel ventilated jaw-and-cheek respirator mask with riveted dark-leather side plates,
 * brass breather vents, and continuous rear head harness strap.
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

const MASK_ID = 'c6_rc_mask_ironmesh_guard';
const STEP = 0.01;
const GAP = 0.032;
const MASK_MATS = Object.freeze(['iron', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MASK_ID,
  entryId: MASK_ID,
  label: 'Ironmesh Lower Face Guard',
  labelZh: '铁网护颌面甲',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function ironmeshColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const steel = normalizeHexNumber(s.primary, 0x6f7882);
  const darkIron = scaleLinearHex(steel, 0.56);
  const leather = normalizeHexNumber(s.leather, 0x3b2c24);
  const brass = normalizeHexNumber(s.metal, 0xc99c4a);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(darkIron),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(steel),
    leather: hexNumberToString(leather),
    h: { steel, darkIron, leather, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = ironmeshColors(o);

  const vg = new VoxelCraftGrid(34, 22, 34, { voxelSizeMeters: STEP, materialKeys: MASK_MATS });
  const cSteel = makeScaledPaint('metal', pal.h.steel, STEP, { blendBase: 0.28 });
  const cDark = makeScaledPaint('metal', pal.h.darkIron, STEP, { blendBase: 0.36 });
  const cHide = makeScaledPaint('timber', pal.h.leather, STEP, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', pal.h.brass, STEP, { blendBase: 0.24 });

  const cx = 17;
  const cz = 17;

  // Lower jaw & cheekbone forged ironmesh shield (y=3..14) + continuous rear nape strap (y=8..11)
  for (let y = 3; y <= 14; y += 1) {
    const f = (y - 3) / 11;
    const rxOut = 12.2 + Math.sin(f * Math.PI * 0.7) * 1.1;
    const rzOut = 12.8 + (y <= 7 ? (7 - y) * 0.35 : 0);
    const rxIn = rxOut - 1.9;
    const rzIn = rzOut - 1.9;

    for (let z = 2; z <= 32; z += 1) {
      for (let x = 2; x <= 32; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const qi = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        const isFrontMask = dz >= 3;
        if (!isFrontMask) {
          // Continuous nape leather strap (y=8..11) keeping top of head free
          if (y < 8 || y > 11) continue;
          const isBuckle = dz < -10 && Math.abs(dx) <= 2;
          vg.set(x, y, z, isBuckle ? cBrass(x, y, z) : cHide(x, y, z), isBuckle ? 3 : 2);
          continue;
        }

        // Tapered chin drop & high nose-bridge crest on front
        if (y >= 13 && Math.abs(dx) > 3) continue;
        if (y <= 4 && Math.abs(dx) > 6) continue;

        const isMeshGrill = Math.abs(dx) <= 6 && y >= 5 && y <= 11;
        const isGrillBar = isMeshGrill && ((Math.abs(dx) % 2 === 0) || (y % 2 === 1));
        const isCheekRivet = Math.abs(dx) >= 8 && Math.abs(dx) <= 10 && (y === 7 || y === 10);
        const isRim = y === 3 || y === 12 || (y >= 13 && Math.abs(dx) <= 3);

        if (isCheekRivet) {
          vg.set(x, y, z, cBrass(x, y, z), 3);
        } else if (isMeshGrill) {
          vg.set(x, y, z, isGrillBar ? cSteel(x, y, z) : cDark(x, y, z), 1);
        } else if (isRim) {
          vg.set(x, y, z, cSteel(x, y, z), 1);
        } else {
          vg.set(x, y, z, cHide(x, y, z), 2);
        }
      }
    }
  }

  // Forward-protruding forged steel nose-and-chin breather ridge
  for (let y = 4; y <= 12; y += 1) {
    const hw = y >= 6 && y <= 10 ? 2 : 1;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const pz = cz + 14;
      const vent = (y % 2 === 0) && Math.abs(dx) <= 1;
      vg.set(cx + dx, y, pz, vent ? cDark(cx + dx, y, pz) : cSteel(cx + dx, y, pz), 1);
    }
  }

  const handle = buildCraftAssetHandle(MASK_ID, vg, {
    lodLevel: lod,
    id: MASK_ID,
    entryId: MASK_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MASK_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
