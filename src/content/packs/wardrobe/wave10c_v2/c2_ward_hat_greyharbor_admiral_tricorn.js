/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_hat_greyharbor_admiral_tricorn.js
 * Wave-10C V2 Handcrafted Headwear Hat (G-OPT1, L2): Greyharbor Admiral Tricorn.
 * Classic three-cornered upturned naval admiral hat with gilded edge braiding and sapphire cockade.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const GAT_ID = 'c2_ward_hat_greyharbor_admiral_tricorn';
const VS = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['fabric', 'brass', 'silk']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: GAT_ID,
  entryId: GAT_ID,
  label: 'Greyharbor Admiral Tricorn',
  labelZh: '灰港上将金边三角帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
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
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity']),
  coexistsWith: Object.freeze(['hair.under_hat']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tricornPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const navy = normalizeHexNumber(s.primary, 0x16243a);
  const gold = normalizeHexNumber(s.metal, 0xe3b84b);
  const cockade = normalizeHexNumber(s.accent, 0x2e64b8);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(cockade),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x281e18),
    t: { navy, gold, cockade },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = tricornPalette(o);
  const g = new VoxelCraftGrid(44, 20, 44, { voxelSizeMeters: VS, materialKeys: MATS });
  const cNavy = makeScaledPaint('silk', pal.t.navy, VS, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.t.gold, VS, { blendBase: 0.20 });
  const cCock = makeScaledPaint('silk', pal.t.cockade, VS, { blendBase: 0.34 });

  const cx = 22;
  const cz = 22;
  // Hollow round crown bowl (y=3..14)
  for (let y = 3; y <= 14; y += 1) {
    const f = (y - 3) / 11;
    const rx = 12.6 - f * 1.6;
    const rz = 12.6 - f * 1.6;
    for (let z = 8; z <= 36; z += 1) {
      for (let x = 8; x <= 36; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (y < 13 && (dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2 < 1.0) continue;
        g.set(x, y, z, cNavy(x, y, z), 1);
      }
    }
  }
  // Three-lobed upturned tricorn rim (3 cardinal peaks at 120-degree intervals)
  for (let z = 2; z <= 42; z += 1) {
    for (let x = 2; x <= 42; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const rTri = 16.0 + Math.cos(ang * 3 - Math.PI / 2) * 3.8;
      if (d > rTri || d < 11.2) continue;
      const liftWall = d > rTri - 2.2;
      const yTop = liftWall ? Math.round(9 + Math.max(0, Math.sin(ang * 3)) * 5) : 5;
      for (let y = 4; y <= yTop; y += 1) {
        const isGold = y === yTop && liftWall;
        const isCockade = y >= 7 && y <= 10 && dx > 8 && Math.abs(dz) <= 2;
        g.set(x, y, z, isCockade ? cCock(x, y, z) : (isGold ? cGold(x, y, z) : cNavy(x, y, z)), isCockade ? 3 : isGold ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(GAT_ID, g, {
    lodLevel: lod,
    id: GAT_ID,
    entryId: GAT_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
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
