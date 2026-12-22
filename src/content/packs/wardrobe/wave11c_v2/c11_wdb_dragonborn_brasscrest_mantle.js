/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_dragonborn_brasscrest_mantle.js
 * Wave-11C V2 Handcrafted Cloak (G-OPT13, L4): Dragonborn Brasscrest Mantle.
 * Ceremonial scaled battle mantle crowned by ridged brass shoulder crests and crimson lining.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DBM_ID = 'c11_wdb_dragonborn_brasscrest_mantle';
const U = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['scale', 'brass', 'silk']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'brasscrest_cape_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.10]),
  widthM: 0.46,
  heightM: 0.76,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 11]),
  thicknessM: 0.018,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.76,
  damping: 0.26,
  windDrag: 0.30,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DBM_ID,
  entryId: DBM_ID,
  label: 'Dragonborn Brasscrest Mantle',
  labelZh: '龙裔铜冠鳞甲斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function applyCrestShoulders(g, cx, cz, cBrass) {
  for (const s of [-1, 1]) {
    for (let k = 0; k < 10; k += 1) {
      const px = cx + s * (16 + k);
      const py = 74 + (k < 5 ? k : 9 - k);
      for (let dz = -5; dz <= 5; dz += 1) {
        g.set(px, py, cz + dz, cBrass(px, py, cz + dz), 2);
        g.set(px, py - 1, cz + dz, cBrass(px, py - 1, cz + dz), 2);
        g.set(px, py - 2, cz + dz, cBrass(px, py - 2, cz + dz), 2);
      }
    }
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const scale = normalizeHexNumber(s.primary, 0x264840);
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  const lining = normalizeHexNumber(s.secondary, 0x7d2525);
  const pal = {
    primary: hexNumberToString(scale),
    secondary: hexNumberToString(lining),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(0x3a261c),
  };
  const g = new VoxelCraftGrid(62, 82, 42, { voxelSizeMeters: U, materialKeys: MATS });
  const cScale = makeScaledPaint('scale', scale, U, { blendBase: 0.34 });
  const cBrass = makeScaledPaint('metal', brass, U, { blendBase: 0.22 });
  const cSilk = makeScaledPaint('silk', lining, U, { blendBase: 0.38 });
  const cx = 31;
  const cz = 21;

  for (let y = 4; y <= 74; y += 1) {
    const f = (74 - y) / 70;
    const rx = 16.5 + f * 8.0;
    const rz = 12.2 + f * 4.2;
    for (let x = 4; x <= 58; x += 1) {
      for (let z = 3; z <= 39; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 4 && y < 64 && Math.abs(dx) < 9.0) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;
        const isTrim = y <= 8 || y >= 70 || (y >= 46 && y <= 49);
        const col = isTrim ? cBrass(x, y, z) : (dz < -2 ? cScale(x, y, z) : cSilk(x, y, z));
        g.set(x, y, z, col, isTrim ? 2 : 1);
      }
    }
  }
  applyCrestShoulders(g, cx, cz, cBrass);

  const handle = buildCraftAssetHandle(DBM_ID, g, {
    lodLevel: lod, id: DBM_ID, entryId: DBM_ID, slot: 'cloak_backpiece', hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'], layer: 4, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT13',
    materialId: 'scale', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
