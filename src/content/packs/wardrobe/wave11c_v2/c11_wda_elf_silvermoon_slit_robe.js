/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_elf_silvermoon_slit_robe.js
 * Wave-11C V2 Handcrafted Upper Outfit (G-OPT1, L3): Elf Silvermoon Slit Robe.
 * Ceremonial midnight-blue moon-embroidered long robe with welded mandarin collar and flowing sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ESR_ID = 'c11_wda_elf_silvermoon_slit_robe';
const VS = 0.01;
const GAP = 0.038;
const MATS = Object.freeze(['silk', 'forged_metal', 'emissive_rune']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ESR_ID,
  entryId: ESR_ID,
  label: 'Elf Silvermoon Slit Robe',
  labelZh: '精灵银月绣纹长袍',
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
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'PELVIS']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sculptMoonSleeves(g, cx, cz, cNavy, cSilver, cMoon) {
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 19; k += 1) {
      const f = k / 19;
      const sx = cx + s * (14.8 + f * 14.5);
      const sy = 76 - f * 19;
      const r = 5.0 + f * 3.4;
      for (let dy = -9; dy <= 9; dy += 1) {
        for (let dz = -9; dz <= 9; dz += 1) {
          const d = Math.hypot(dy, dz);
          if (d > r || d < r - 2.1) continue;
          const gx = Math.round(sx);
          const gy = Math.round(sy + dy);
          if (gx < 1 || gx >= 67 || gy < 1 || gy >= 91) continue;
          g.set(gx, gy, cz + dz, k >= 17 ? cSilver(gx, gy, cz + dz) : (k === 15 ? cMoon(gx, gy, cz + dz) : cNavy(gx, gy, cz + dz)), k >= 17 ? 2 : 1);
        }
      }
    }
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const navy = normalizeHexNumber(s.primary, 0x1d2b4f);
  const silver = normalizeHexNumber(s.metal, 0xd4dfeb);
  const moon = normalizeHexNumber(s.accent, 0xa8e6ff);
  const pal = {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(silver),
    accent: hexNumberToString(moon),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x2d3345),
  };
  const g = new VoxelCraftGrid(68, 92, 40, { voxelSizeMeters: VS, materialKeys: MATS });
  const cNavy = makeScaledPaint('silk', navy, VS, { blendBase: 0.40 });
  const cSilver = makeScaledPaint('metal', silver, VS, { blendBase: 0.22 });
  const cMoon = makeScaledPaint('glaze', moon, VS, { blendBase: 0.20 });
  const cx = 34;
  const cz = 20;

  for (let y = 4; y <= 84; y += 1) {
    const skirtF = y < 44 ? (44 - y) / 40 : 0;
    const rx = 15.0 + skirtF * 6.5;
    const rz = 11.6 + skirtF * 4.5;
    for (let x = 8; x <= 60; x += 1) {
      for (let z = 3; z <= 37; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (y <= 30 && dz > 5 && Math.abs(dx) <= 3.0) continue;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        const isTrim = y <= 7 || (y >= 44 && y <= 46) || (dz > 8 && Math.abs(dx) <= 1.2 && y >= 44);
        const isRune = y === 16 && Math.abs(dx) % 6 === 0;
        g.set(x, y, z, isRune ? cMoon(x, y, z) : (isTrim ? cSilver(x, y, z) : cNavy(x, y, z)), isRune ? 3 : isTrim ? 2 : 1);
      }
    }
  }
  // Welded collar yoke + standing moon collar (y=83..89)
  for (let y = 83; y <= 89; y += 1) {
    const rOut = y <= 84 ? 14.8 : 9.4;
    for (let x = 18; x <= 50; x += 1) {
      for (let z = 8; z <= 32; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 3 && Math.abs(dx) < 3.0) continue;
        if ((dx / rOut) ** 2 + (dz / (rOut * 0.85)) ** 2 <= 1.0 && (dx / 7.0) ** 2 + (dz / 6.2) ** 2 >= 1.0) {
          g.set(x, y, z, y >= 88 ? cMoon(x, y, z) : cSilver(x, y, z), 2);
        }
      }
    }
  }
  sculptMoonSleeves(g, cx, cz, cNavy, cSilver, cMoon);

  const handle = buildCraftAssetHandle(ESR_ID, g, {
    lodLevel: lod, id: ESR_ID, entryId: ESR_ID, slot: 'upper_outfit', hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'], layer: 3, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT1',
    materialId: 'silk', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
