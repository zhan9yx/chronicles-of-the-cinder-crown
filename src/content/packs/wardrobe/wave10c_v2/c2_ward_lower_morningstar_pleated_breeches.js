/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_lower_morningstar_pleated_breeches.js
 * Wave-10C V2 Handcrafted Lower Outfit (G-OPT1, L2): Morningstar Pleated Breeches.
 * Tailored aristocratic flared-hip riding breeches with vertical gold piping, closed crotch gusset, buckled knee garters.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MPB_ID = 'c2_ward_lower_morningstar_pleated_breeches';
const VS = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['silk', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MPB_ID,
  entryId: MPB_ID,
  label: 'Morningstar Pleated Breeches',
  labelZh: '晨星百褶骑士马裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function breechPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const navy = normalizeHexNumber(s.primary, 0x22304f);
  const gold = normalizeHexNumber(s.metal, 0xdcb44c);
  const belt = normalizeHexNumber(s.leather, 0x452b1b);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(scaleLinearHex(navy, 1.25)),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(belt),
    c: { navy, pleat: scaleLinearHex(navy, 0.72), gold, belt },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = breechPalette(o);
  const g = new VoxelCraftGrid(42, 62, 34, { voxelSizeMeters: VS, materialKeys: MATS });
  const cNavy = makeScaledPaint('silk', pal.c.navy, VS, { blendBase: 0.42 });
  const cPleat = makeScaledPaint('silk', pal.c.pleat, VS, { blendBase: 0.48 });
  const cBelt = makeScaledPaint('timber', pal.c.belt, VS, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.c.gold, VS, { blendBase: 0.22 });

  const cx = 21;
  const cz = 17;
  // Tailored waist & flared hip seat with closed crotch gusset (y=40..59)
  for (let y = 40; y <= 59; y += 1) {
    const u = (59 - y) / 19;
    const rx = 14.5 + Math.sin(u * Math.PI) * 3.8;
    const rz = 11.4 + Math.sin(u * Math.PI) * 1.6;
    for (let z = 3; z <= 31; z += 1) {
      for (let x = 2; x <= 40; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (y > 44 && (dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        const isWaist = y >= 56;
        const isPleat = Math.abs(dx) % 4 === 0 && !isWaist;
        g.set(x, y, z, isWaist ? cBelt(x, y, z) : (isPleat ? cPleat(x, y, z) : cNavy(x, y, z)), isWaist ? 2 : 1);
      }
    }
  }
  // Tapered riding breech legs stopping below knee with brass-buckled leather garters (y=12..41)
  for (const s of [-1, 1]) {
    const lx = cx + s * 8.4;
    for (let y = 12; y <= 41; y += 1) {
      const t = (y - 12) / 29;
      const rx = 5.4 + Math.pow(t, 0.85) * 3.0;
      const rz = 5.6 + Math.pow(t, 0.85) * 2.2;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - rx - 1); x <= Math.ceil(lx + rx + 1); x += 1) {
          const dx = x - lx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2 < 1.0) continue;
          const isStripe = s * dx > rx - 2.0 && Math.abs(dz) <= 1.2;
          const isGarter = y >= 13 && y <= 15;
          const isBuckle = isGarter && s * dx > rx - 2.2 && Math.abs(dz) <= 1.4;
          g.set(x, y, z, isBuckle || isStripe ? cGold(x, y, z) : (isGarter ? cBelt(x, y, z) : cNavy(x, y, z)), isBuckle || isStripe ? 3 : isGarter ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MPB_ID, g, {
    lodLevel: lod,
    id: MPB_ID,
    entryId: MPB_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
