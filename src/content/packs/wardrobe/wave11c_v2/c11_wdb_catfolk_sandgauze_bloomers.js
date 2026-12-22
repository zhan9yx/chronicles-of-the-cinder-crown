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
const MATS = Object.freeze(['silk', 'brass', 'leather']);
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
  const g = new VoxelCraftGrid(48, 70, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const cGauze = makeScaledPaint('silk', pal.k.gauze, VS, { blendBase: 0.36 });
  const cDeep = makeScaledPaint('silk', pal.k.deep, VS, { blendBase: 0.42 });
  const cSash = makeScaledPaint('silk', pal.k.sash, VS, { blendBase: 0.34 });
  const cBrass = makeScaledPaint('metal', pal.k.brass, VS, { blendBase: 0.22 });

  const cx = 24;
  const cz = 18;
  // Hip waist yoke + closed crotch gusset (y=42..66)
  for (let y = 42; y <= 66; y += 1) {
    const f = (y - 42) / 24;
    const rx = 18.2 - f * 3.4;
    const rz = 13.0 - f * 2.2;
    for (let z = 3; z <= 33; z += 1) {
      for (let x = 4; x <= 44; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2;
        if (out > 1.0) continue;
        // Solid closed crotch bridge rows (y=42..47)
        const inGusset = y <= 47 && Math.abs(dx) <= 6.2 && Math.abs(dz) <= 7.0;
        if (!inGusset && inn < 1.0) continue;
        const isSash = y >= 61;
        const isStud = isSash && dz > 7 && (Math.abs(dx) % 5 === 0);
        g.set(x, y, z, isStud ? cBrass(x, y, z) : (isSash ? cSash(x, y, z) : cGauze(x, y, z)), isStud ? 2 : 1);
      }
    }
  }
  // Billowing balloon legs tapering sharply to tight brass-cuffed ankles (y=4..44)
  for (const side of [-1, 1]) {
    const legX = cx + side * 9.5;
    for (let y = 4; y <= 44; y += 1) {
      const p = (y - 4) / 40;
      const puff = Math.sin(p * Math.PI) * 4.8;
      const rad = 5.0 + puff;
      const cuff = y <= 9;
      for (let dz = -11; dz <= 11; dz += 1) {
        for (let dx = -11; dx <= 11; dx += 1) {
          const d = Math.hypot(dx, dz * 1.05);
          if (d > rad || d < rad - 2.2) continue;
          const px = Math.round(legX + dx);
          const pz = cz + dz;
          if (px < 1 || px >= 47 || pz < 1 || pz >= 35) continue;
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
