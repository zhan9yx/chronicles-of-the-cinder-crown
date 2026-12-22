/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_pi_garment_shell_beaded_voyager_tunic.js
 * Wave-10C V2 Handcrafted Upper Outfit (G-OPT1, L2): Shell-Beaded Voyager Tunic.
 * Sea-teal sleeveless islander tunic adorned with a concentric mother-of-pearl shell bead collar and coral waist tie.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SVT_ID = 'c3_pi_garment_shell_beaded_voyager_tunic';
const U = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['fabric', 'bone', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SVT_ID,
  entryId: SVT_ID,
  label: 'Shell-Beaded Voyager Tunic',
  labelZh: '贝珠航海者短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/pelagic_eight_isles/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function voyagerPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const teal = normalizeHexNumber(s.primary, 0x1e6b78);
  const shell = normalizeHexNumber(s.accent, 0xf2ece1);
  const coral = normalizeHexNumber(s.secondary, 0xd96b52);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(coral),
    accent: hexNumberToString(shell),
    metal: hexNumberToString(shell),
    leather: hexNumberToString(scaleLinearHex(coral, 0.60)),
    v: { teal, shell, coral },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = voyagerPalette(o);
  const g = new VoxelCraftGrid(42, 50, 34, { voxelSizeMeters: U, materialKeys: MATS });
  const cTeal = makeScaledPaint('silk', pal.v.teal, U, { blendBase: 0.42 });
  const cShell = makeScaledPaint('glaze', pal.v.shell, U, { blendBase: 0.30 });
  const cCoral = makeScaledPaint('timber', pal.v.coral, U, { blendBase: 0.38 });

  const cx = 21;
  const cz = 17;
  for (let y = 4; y <= 46; y += 1) {
    const f = (46 - y) / 42;
    const rx = 15.2 + f * 1.4;
    const rz = 11.8 + f * 1.2;
    for (let z = 2; z <= 32; z += 1) {
      for (let x = 2; x <= 40; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        if (y >= 43 && Math.hypot(dx, dz) < 7.5) continue;
        if (y >= 26 && y <= 40 && Math.abs(dx) > rx - 3.0 && Math.abs(dz) < 6.0) continue;
        const isShellRing = (y === 38 || y === 41) && (Math.abs(dx) % 3 === 0);
        const isCoralTie = y >= 15 && y <= 17;
        const isWaveHem = y <= 7 && ((x + z) % 4 < 2);
        const col = isShellRing || isWaveHem ? cShell(x, y, z) : (isCoralTie ? cCoral(x, y, z) : cTeal(x, y, z));
        g.set(x, y, z, col, isShellRing || isWaveHem ? 2 : isCoralTie ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(SVT_ID, g, {
    lodLevel: lod,
    id: SVT_ID,
    entryId: SVT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
