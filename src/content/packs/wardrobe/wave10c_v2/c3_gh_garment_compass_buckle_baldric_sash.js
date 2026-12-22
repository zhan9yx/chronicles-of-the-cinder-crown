/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_gh_garment_compass_buckle_baldric_sash.js
 * Wave-10C V2 Handcrafted Waist Ornament (G-OPT1, L3): Compass-Buckle Baldric Sash.
 * Naval waist belt welded to a bold circular brass compass buckle and diagonal maritime baldric strap.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CBB_ID = 'c3_gh_garment_compass_buckle_baldric_sash';
const VS = 0.01;
const OFF = 0.042;
const MATS = Object.freeze(['leather', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CBB_ID,
  entryId: CBB_ID,
  label: 'Compass-Buckle Baldric Sash',
  labelZh: '罗盘扣斜挎武装带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/kingdom_greyharbor_south/greyharborEntries.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function compassColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const strap = normalizeHexNumber(s.leather, 0x38281d);
  const sash = normalizeHexNumber(s.primary, 0x1d3f59);
  const brass = normalizeHexNumber(s.metal, 0xe0b64e);
  return {
    primary: hexNumberToString(sash),
    secondary: hexNumberToString(strap),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(strap),
    c: { strap, sash, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = compassColors(o);
  const g = new VoxelCraftGrid(44, 48, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const cStrap = makeScaledPaint('timber', pal.c.strap, VS, { blendBase: 0.42 });
  const cSash = makeScaledPaint('silk', pal.c.sash, VS, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, VS, { blendBase: 0.20 });

  const mx = 22;
  const mz = 18;
  for (let y = 5; y <= 43; y += 1) {
    const f = (y - 5) / 38;
    const rx = 18.4;
    const rz = 14.0;
    for (let z = 3; z <= 33; z += 1) {
      for (let x = 2; x <= 42; x += 1) {
        const dx = x - mx;
        const dz = z - czClamp(mz);
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.4)) ** 2 + (dz / (rz - 2.4)) ** 2 < 1.0) continue;
        const onBelt = y >= 5 && y <= 13;
        const targetDx = -14 + f * 28;
        const onBaldric = Math.abs(dx - targetDx) <= 2.8;
        if (!onBelt && !onBaldric) continue;
        const isCompass = dz > 11 && Math.hypot(dx, y - 9) <= 4.0;
        const isNeedle = isCompass && (dx === 0 || y === 9);
        const col = isCompass ? (isNeedle ? cSash(x, y, z) : cBrass(x, y, z)) : (onBelt && (y === 5 || y === 13) ? cSash(x, y, z) : cStrap(x, y, z));
        g.set(x, y, z, col, isCompass && !isNeedle ? 2 : (onBelt && (y === 5 || y === 13) ? 3 : 1));
      }
    }
  }
  function czClamp(v) { return v; }

  const handle = buildCraftAssetHandle(CBB_ID, g, {
    lodLevel: lod,
    id: CBB_ID,
    entryId: CBB_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
