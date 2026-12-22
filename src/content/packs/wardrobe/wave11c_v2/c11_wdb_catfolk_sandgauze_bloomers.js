/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_catfolk_sandgauze_bloomers.js
 * Wave-11C V2 Handcrafted Lower Outfit (G-OPT1, L2): Catfolk Sandgauze Bloomers.
 * Billowing desert silk harem trousers gathered tightly at the ankle cuffs with brass bell ties.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CSB_ID = 'c11_wdb_catfolk_sandgauze_bloomers';
const VS = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CSB_ID,
  entryId: CSB_ID,
  label: 'Catfolk Sandgauze Bloomers',
  labelZh: '猫裔沙纱灯笼裤',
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
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function duneColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const gauze = normalizeHexNumber(s.primary, 0xd8b88a);
  const sash = normalizeHexNumber(s.secondary, 0xa83e2b);
  const brass = normalizeHexNumber(s.metal, 0xd8b25c);
  return {
    primary: hexNumberToString(gauze),
    secondary: hexNumberToString(sash),
    accent: hexNumberToString(scaleLinearHex(gauze, 0.80)),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(0x523523),
    k: { gauze, sash, brass, deep: scaleLinearHex(gauze, 0.78) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = duneColors(o);
  const g = new VoxelCraftGrid(52, 70, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cGauze = makeScaledPaint('silk', pal.k.gauze, VS, { blendBase: 0.36 });
  const cDeep = makeScaledPaint('silk', pal.k.deep, VS, { blendBase: 0.42 });
  const cSash = makeScaledPaint('silk', pal.k.sash, VS, { blendBase: 0.34 });
  const cBrass = makeScaledPaint('metal', pal.k.brass, VS, { blendBase: 0.22 });

  const cx = 26;
  const cz = 19;
  // Hip waist yoke with smooth curved hip taper into gathered bloomers (y=41..66)
  for (let y = 41; y <= 66; y += 1) {
    const f = (y - 41) / 25;
    const bell = Math.sin(f * Math.PI) * 1.4;
    const rx = 18.0 + bell - f * 3.0;
    const rz = 13.0 + bell * 0.6 - f * 1.8;
    for (let z = 2; z <= 36; z += 1) {
      for (let x = 3; x <= 49; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2;
        if (out > 1.0) continue;
        // Open waist shaft (zero plugged crotch slab at center cx,cz)
        if (inn < 1.0) continue;
        const isSash = y >= 61;
        const isStud = isSash && dz > 7 && (Math.abs(dx) % 5 === 0);
        g.set(x, y, z, isStud ? cBrass(x, y, z) : (isSash ? cSash(x, y, z) : cGauze(x, y, z)), isStud ? 2 : 1);
      }
    }
  }
  // Billowing balloon legs with cleanly separated medial curve (zero calf webbing!)
  for (const side of [-1, 1]) {
    const legX = cx + side * 10.6;
    for (let y = 4; y <= 46; y += 1) {
      const p = (y - 4) / 42;
      const puff = Math.sin(p * Math.PI) * 4.5;
      const hipJoin = y > 39 ? (y - 39) / 7 : 0;
      const rxOuter = 5.2 + puff + hipJoin * 0.6;
      const rxInner = Math.max(4.4, Math.min(7.8, 4.8 + puff * 0.64 - hipJoin * 0.7));
      const rz = 5.2 + puff * 0.92 + hipJoin * 3.2;
      const cuff = y <= 9;
      for (let dz = -13; dz <= 13; dz += 1) {
        for (let dx = -13; dx <= 13; dx += 1) {
          const medial = side * dx < 0;
          const rxUse = medial ? rxInner : rxOuter;
          const d = Math.hypot(dx / rxUse, dz / rz);
          const dIn = Math.hypot(dx / Math.max(1.8, rxUse - 2.2), dz / Math.max(1.8, rz - 2.2));
          if (d > 1.0 || dIn < 1.0) continue;
          const px = Math.round(legX + dx);
          const pz = cz + dz;
          // Maintain crisp separated midline gap between billowing calves
          if (y < 42 && Math.abs(px - cx) < 2) continue;
          if (y >= 42 && medial && Math.abs(px - cx) <= 2.3 && Math.abs(dz) < 6.5) continue;
          if (px < 1 || px >= 51 || pz < 1 || pz >= 37) continue;
          const col = cuff ? (y === 9 ? cBrass(px, y, pz) : cSash(px, y, pz)) : (p < 0.25 ? cDeep(px, y, pz) : cGauze(px, y, pz));
          g.set(px, y, pz, col, (cuff && y === 9) ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(CSB_ID, g, {
    lodLevel: lod,
    id: CSB_ID,
    entryId: CSB_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
