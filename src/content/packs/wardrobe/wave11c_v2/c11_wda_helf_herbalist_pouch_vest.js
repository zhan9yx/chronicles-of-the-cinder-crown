/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_helf_herbalist_pouch_vest.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L3): High-Elf Herbalist Pouch Vest.
 * Sleeveless tailored moss-green vest fitted with dual embossed specimen pouches and brass clasps.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HPV_ID = 'c11_wda_helf_herbalist_pouch_vest';
const VS = 0.01;
const GAP = 0.038;
const MATS = Object.freeze(['leather', 'fabric', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HPV_ID,
  entryId: HPV_ID,
  label: 'Herbalist Pouch Vest',
  labelZh: '高精采药双袋马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const moss = normalizeHexNumber(s.primary, 0x3b5941);
  const leather = normalizeHexNumber(s.leather, 0x5c3c28);
  const brass = normalizeHexNumber(s.metal, 0xc9a04a);
  const pal = {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(leather),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(leather),
  };
  const g = new VoxelCraftGrid(46, 54, 42, { voxelSizeMeters: VS, materialKeys: MATS });
  const cMoss = makeScaledPaint('silk', moss, VS, { blendBase: 0.40 });
  const cHide = makeScaledPaint('timber', leather, VS, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', brass, VS, { blendBase: 0.24 });
  const cx = 23;
  const cz = 21;

  const cHideTrim = makeScaledPaint('timber', 0x7a5134, VS, { blendBase: 0.36 });
  for (let y = 3; y <= 49; y += 1) {
    // Organic waist taper (nip at y=16..22), gentle chest swell (y=32..40), shoulder flare (y=44..49)
    const waistNip = -1.35 * Math.exp(-(((y - 19) / 8.5) ** 2));
    const chestSwell = 0.85 * Math.exp(-(((y - 35) / 7.5) ** 2));
    const shoulderFlare = y >= 43 ? (y - 42) * 0.24 - 1.1 : 0;
    const rx = 16.0 + waistNip + chestSwell + shoulderFlare;
    const rz = 13.4 + waistNip * 0.65 + chestSwell * 0.85 + (y >= 42 ? -0.9 : 0);
    for (let x = 2; x <= 44; x += 1) {
      for (let z = 2; z <= 40; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        if (y >= 26 && y <= 43 && Math.abs(dx) > rx - 3.0 && Math.abs(dz) < 5.6) continue;
        if (y >= 43 && dz > 5 && Math.abs(dx) < (y - 42) * 1.1) continue;
        const isHem = y <= 5;
        const isPlacket = dz > 8 && Math.abs(dx) <= 1 && y >= 6 && y <= 42;
        const isButton = dz > 9 && dx === 0 && (y === 12 || y === 20 || y === 28 || y === 36);
        const isCollarTrim = y === 43 && dz > 4 && Math.abs(dx) <= 4;
        let col = cMoss(x, y, z);
        let mat = 2;
        if (isButton) {
          col = cBrass(x, y, z);
          mat = 3;
        } else if (isHem || isPlacket || isCollarTrim) {
          col = cHide(x, y, z);
          mat = 1;
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Dual organically rounded front specimen pouches with overlapping flaps and brass clasps
  for (const dir of [-1, 1]) {
    const pxCenter = cx + dir * 7.5;
    for (let y = 7; y <= 19; y += 1) {
      for (let dx = -3.8; dx <= 3.8; dx += 0.5) {
        const x = Math.round(pxCenter + dx);
        const ny = (y - 13) / 6.0;
        const nx = dx / 3.8;
        const r2 = nx * nx * 0.85 + ny * ny * 0.72;
        if (r2 > 1.08) continue;
        const belly = Math.max(0, 1 - r2);
        const isFlap = y >= 15;
        const isClasp = y >= 13 && y <= 15 && Math.abs(dx) <= 1.0;
        const isPiping = y === 15 && !isClasp;
        const maxOff = isFlap ? 2 : (belly > 0.35 ? 2 : 1);
        for (let t = 0; t <= maxOff; t += 1) {
          const z = cz + 12 + t;
          if (z >= 41) continue;
          const col = (isClasp && t === maxOff) ? cBrass(x, y, z) : ((isFlap || isPiping) && t >= 1 ? cHideTrim(x, y, z) : cHide(x, y, z));
          const mat = (isClasp && t === maxOff) ? 3 : 1;
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(HPV_ID, g, {
    lodLevel: lod, id: HPV_ID, entryId: HPV_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 3, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT1',
    materialId: 'leather', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
