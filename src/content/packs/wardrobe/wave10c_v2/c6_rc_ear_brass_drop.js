/**
 * @file src/content/packs/wardrobe/wave10c_v2/c6_rc_ear_brass_drop.js
 * Wave-10C V2 Handcrafted Face Accessory (G-OPT1, L2): Brass Drop Ear Ornament.
 * Single-component welded ear-bridge cuff & suspended teardrop brass earring seated flush to brow/ear cage.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const EBD_ID = 'c6_rc_ear_brass_drop';
const VS = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['brass', 'glass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: EBD_ID,
  entryId: EBD_ID,
  label: 'Brass Drop Ear Ornament',
  labelZh: '黄铜垂坠耳饰环',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function earPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const brass = normalizeHexNumber(s.metal, 0xe0b24b);
  const gem = normalizeHexNumber(s.accent, 0x3eb8c9);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(gem),
    accent: hexNumberToString(gem),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(scaleLinearHex(brass, 0.55)),
    e: { brass, deep: scaleLinearHex(brass, 0.65), gem },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = earPalette(o);
  const g = new VoxelCraftGrid(32, 18, 30, { voxelSizeMeters: VS, materialKeys: MATS });
  const cBrass = makeScaledPaint('metal', pal.e.brass, VS, { blendBase: 0.20 });
  const cDeep = makeScaledPaint('metal', pal.e.deep, VS, { blendBase: 0.28 });
  const cGem = makeScaledPaint('glaze', pal.e.gem, VS, { blendBase: 0.22 });

  const cx = 16;
  const cz = 15;
  // Unbroken delicate brass ear-cuff temple arch around back of head (ensures 26-connected === 1 & zero eye clipping)
  for (let z = 3; z <= 16; z += 1) {
    for (let x = 2; x <= 30; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx, dz);
      if (d > 13.0 || d < 11.4) continue;
      if (dz > 1) continue; // Keep front of face/eyes 100% open
      g.set(x, 12, z, cBrass(x, 12, z), 1);
      g.set(x, 13, z, cDeep(x, 13, z), 1);
    }
  }
  // Welded twin sculpted brass teardrop ear pendants hanging symmetrically at ±X ear lobes
  for (const s of [-1, 1]) {
    const ex = cx + s * 13;
    for (let y = 3; y <= 13; y += 1) {
      const isStem = y >= 9;
      const isBulb = y >= 4 && y <= 8;
      if (isStem) {
        g.set(ex, y, cz, cBrass(ex, y, cz), 1);
        g.set(ex - s, y, cz, cDeep(ex - s, y, cz), 1);
      } else if (isBulb) {
        const hw = y === 6 || y === 7 ? 1 : 0;
        for (let dz = -hw; dz <= hw; dz += 1) {
          const isJewel = y === 6 && dz === 0;
          g.set(ex, y, cz + dz, isJewel ? cGem(ex, y, cz + dz) : cBrass(ex, y, cz + dz), isJewel ? 2 : 1);
        }
      }
      if (y === 3) g.set(ex, 3, cz, cDeep(ex, 3, cz), 1);
    }
  }

  const handle = buildCraftAssetHandle(EBD_ID, g, {
    lodLevel: lod,
    id: EBD_ID,
    entryId: EBD_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
