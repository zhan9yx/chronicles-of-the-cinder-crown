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
  const g = new VoxelCraftGrid(46, 62, 42, { voxelSizeMeters: VS, materialKeys: MATS });
  const cNavy = makeScaledPaint('silk', pal.c.navy, VS, { blendBase: 0.42 });
  const cPleat = makeScaledPaint('silk', pal.c.pleat, VS, { blendBase: 0.48 });
  const cBelt = makeScaledPaint('timber', pal.c.belt, VS, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.c.gold, VS, { blendBase: 0.22 });

  const cx = 23;
  const cz = 21;
  // Tailored waist & flared hip seat smoothly tapering into riding thighs (y=38..59)
  for (let y = 38; y <= 59; y += 1) {
    const u = (59 - y) / 21;
    const lowBlend = y < 44 ? (44 - y) / 6 : 0;
    const rx = 16.0 + Math.sin(u * Math.PI) * 3.8 - lowBlend * 1.0;
    const rz = 14.0 + Math.sin(u * Math.PI) * 1.7 - lowBlend * 1.2;
    for (let z = 2; z <= 40; z += 1) {
      for (let x = 2; x <= 44; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        const isWaist = y >= 56;
        const isPleat = Math.abs(dx) % 4 === 0 && !isWaist;
        g.set(x, y, z, isWaist ? cBelt(x, y, z) : (isPleat ? cPleat(x, y, z) : cNavy(x, y, z)), isWaist ? 2 : 1);
      }
    }
  }
  // Tapered riding breech legs with smooth curved Y-bifurcation & brass-buckled knee garters (y=12..44)
  for (const s of [-1, 1]) {
    const lx = cx + s * 8.6;
    for (let y = 12; y <= 44; y += 1) {
      const t = Math.min(1, (y - 12) / 30);
      const seatJoin = y > 36 ? (y - 36) / 8 : 0;
      const rxOuter = 5.4 + Math.pow(t, 0.85) * 3.0 + seatJoin * 0.9;
      const rxInner = Math.max(4.4, 4.9 + Math.pow(t, 0.85) * 1.8 - seatJoin * 0.4);
      const rz = 5.6 + Math.pow(t, 0.85) * 2.4 + seatJoin * 3.0;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - Math.max(rxOuter, rxInner) - 1); x <= Math.ceil(lx + Math.max(rxOuter, rxInner) + 1); x += 1) {
          const dx = x - lx;
          const dz = z - cz;
          const medial = s * dx < 0;
          const rxUse = medial ? rxInner : rxOuter;
          if (Math.hypot(dx / rxUse, dz / rz) > 1.0) continue;
          if (Math.hypot(dx / Math.max(1.8, rxUse - 2.0), dz / Math.max(1.8, rz - 2.0)) < 1.0) continue;
          if (y >= 40 && medial && Math.hypot((x - cx) / 2.2, dz / 10.0) < 1.0) continue;
          if (x < 1 || x >= 45 || z < 1 || z >= 41) continue;
          const isStripe = !medial && Math.abs(dx) > rxUse - 2.0 && Math.abs(dz) <= 1.2;
          const isGarter = y >= 13 && y <= 15;
          const isBuckle = isGarter && !medial && Math.abs(dx) > rxUse - 2.2 && Math.abs(dz) <= 1.4;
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
