/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_apex_gear_gloomfungus_scythebug.js
 * Wave-11C V2 Handcrafted Lower Outfit (G-OPT1, L2): Gloomfungus Scythebug Tassets & Leggings.
 * Chitin-ribbed bioluminescent fungal hunter trousers with scalloped armored outer hip plates.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const GFS_ID = 'c7_apex_gear_gloomfungus_scythebug';
const VS = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['scale', 'emissive_rune', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: GFS_ID,
  entryId: GFS_ID,
  label: 'Gloomfungus Scythebug Leggings',
  labelZh: '幽蕈镰甲猎装下裳',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildChitinLegs(grid, cx, cz, cShell, cGlow, cHide) {
  for (const side of [-1, 1]) {
    const legCenter = cx + side * 8.4;
    for (let y = 4; y <= 52; y += 1) {
      const rib = (y % 7 < 2) ? 1.2 : 0;
      const topJoin = y > 45 ? (y - 45) / 7 : 0;
      const rxOuter = 5.4 + (y > 28 ? 1.0 : 0) + rib + topJoin * 1.1;
      const rxInner = Math.max(4.4, 5.0 + (y > 28 ? 0.6 : 0) + rib * 0.45 - topJoin * 0.4);
      const rz = 5.4 + (y > 28 ? 1.0 : 0) + rib * 0.9 + topJoin * 3.0;
      for (let dz = -12; dz <= 12; dz += 1) {
        for (let dx = -10; dx <= 10; dx += 1) {
          const medial = side * dx < 0;
          const rxUse = medial ? rxInner : rxOuter;
          const d = Math.hypot(dx / rxUse, dz / rz);
          const dIn = Math.hypot(dx / Math.max(1.8, rxUse - 2.3), dz / Math.max(1.8, rz - 2.3));
          if (d > 1.0 || dIn < 1.0) continue;
          const px = Math.round(legCenter + dx);
          const pz = cz + dz;
          if (y >= 47 && medial && Math.hypot((px - cx) / 2.2, dz / 9.5) < 1.0) continue;
          if (px < 1 || px >= 51 || pz < 1 || pz >= 35) continue;
          const isSpore = rib > 0 && !medial && Math.abs(dx) > 4.5 && y <= 46;
          grid.set(px, y, pz, isSpore ? cGlow(legCenter + dx, y, pz) : (rib > 0 ? cShell(legCenter + dx, y, pz) : cHide(legCenter + dx, y, pz)), isSpore ? 2 : (rib > 0 ? 1 : 3));
        }
      }
    }
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const shell = normalizeHexNumber(s.primary, 0x2c4239);
  const glow = normalizeHexNumber(s.accent, 0x7ef2a6);
  const hide = normalizeHexNumber(s.leather, 0x242029);
  const pal = {
    primary: hexNumberToString(shell),
    secondary: hexNumberToString(hide),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(0x526b5c),
    leather: hexNumberToString(hide),
  };
  const grid = new VoxelCraftGrid(52, 72, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const cShell = makeScaledPaint('scale', shell, VS, { blendBase: 0.34 });
  const cGlow = makeScaledPaint('glaze', glow, VS, { blendBase: 0.22 });
  const cHide = makeScaledPaint('timber', hide, VS, { blendBase: 0.44 });
  const cx = 26;
  const cz = 18;

  for (let y = 44; y <= 68; y += 1) {
    const flare = y < 56 ? (56 - y) * 0.42 : 0;
    const rx = 15.8 + flare;
    const rz = 12.2 + flare * 0.35;
    for (let z = 3; z <= 33; z += 1) {
      for (let x = 3; x <= 49; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;
        const rimGlow = y === 45 && Math.abs(dx) > 13;
        grid.set(x, y, z, rimGlow ? cGlow(x, y, z) : (y >= 54 ? cShell(x, y, z) : cHide(x, y, z)), rimGlow ? 2 : 1);
      }
    }
  }
  buildChitinLegs(grid, cx, cz, cShell, cGlow, cHide);

  const handle = buildCraftAssetHandle(GFS_ID, grid, {
    lodLevel: lod,
    id: GFS_ID,
    entryId: GFS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
