/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_alch_forager_light_tunic.js
 * Wave-10C V2 Handcrafted Upper Outfit (G-OPT1, L2): Alchemist Forager Light Tunic.
 * Short-sleeved herb-dyed linen tunic with contoured sloping shoulder sleeves, cross-laced collar, hip herb-belt trim.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const AFT_ID = 'c7_wzone_alch_forager_light_tunic';
const VS = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['fabric', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: AFT_ID,
  entryId: AFT_ID,
  label: 'Alchemist Forager Light Tunic',
  labelZh: '采药人轻便亚麻短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function foragerPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const linen = normalizeHexNumber(s.primary, 0x627352);
  const leaf = normalizeHexNumber(s.secondary, 0x414f36);
  const strap = normalizeHexNumber(s.leather, 0x5c3e26);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(leaf),
    accent: hexNumberToString(scaleLinearHex(linen, 1.25)),
    metal: hexNumberToString(0xb8a378),
    leather: hexNumberToString(strap),
    f: { linen, leaf, strap },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = foragerPalette(o);
  const g = new VoxelCraftGrid(62, 62, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cLinen = makeScaledPaint('silk', pal.f.linen, VS, { blendBase: 0.44 });
  const cLeaf = makeScaledPaint('silk', pal.f.leaf, VS, { blendBase: 0.46 });
  const cStrap = makeScaledPaint('timber', pal.f.strap, VS, { blendBase: 0.42 });

  const cx = 29;
  const cz = 17;
  for (let y = 5; y <= 47; y += 1) {
    const f = (y - 5) / 42;
    const rx = 16.0 - Math.abs(f - 0.5) * 1.4;
    const rz = 12.2 + Math.sin(f * Math.PI * 0.85) * 1.2;
    for (let z = 2; z <= 32; z += 1) {
      for (let x = 10; x <= 48; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        if (y >= 44 && Math.hypot(dx, dz) < 7.2) continue;
        const isLace = dz > 8 && y >= 33 && y <= 44 && Math.abs(dx) <= 1.8 && (y % 2 === 0);
        const isBelt = y >= 15 && y <= 17;
        const isHem = y <= 7;
        g.set(x, y, z, isBelt || isLace ? cStrap(x, y, z) : (isHem ? cLeaf(x, y, z) : cLinen(x, y, z)), isBelt || isLace ? 2 : 1);
      }
    }
  }
  // Contoured short sloping sleeves welded flush to shoulders
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 10; k += 1) {
      const sx = cx + s * (14.5 + k * 0.85);
      const sy = 40.5 - k * 0.75;
      const rr = 6.2 - k * 0.08;
      for (let dy = -7; dy <= 7; dy += 1) {
        for (let dz = -7; dz <= 7; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > rr || d < rr - 2.0) continue;
          const isCuff = k >= 9;
          g.set(Math.round(sx), Math.round(sy + dy), Math.round(cz + dz), isCuff ? cLeaf(sx, sy + dy, cz + dz) : cLinen(sx, sy + dy, cz + dz), 1);
        }
      }
    }
  }

  // Extended herbalist hip pack flaps and flared draped back leaf-tail
  for (let y = 2; y <= 14; y += 1) {
    const spread = (14 - y) * 0.55;
    for (let x = 10; x <= 48; x += 1) {
      const dx = x - 29;
      if (Math.abs(dx) <= 13 + spread) {
        for (let z = 3; z <= 10; z += 1) {
          g.set(x, y, z, y <= 4 ? cLeaf(x, y, z) : cLinen(x, y, z), 1);
        }
      }
    }
  }
  // Sculpted diagonal satchel hip pouch on right side
  for (let y = 6; y <= 18; y += 1) {
    for (let z = 14; z <= 26; z += 1) {
      for (let x = 44; x <= 51; x += 1) {
        g.set(x, y, z, y === 18 ? cLeaf(x, y, z) : cStrap(x, y, z), 2);
      }
    }
  }
  const handle = buildCraftAssetHandle(AFT_ID, g, {
    lodLevel: lod,
    id: AFT_ID,
    entryId: AFT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
