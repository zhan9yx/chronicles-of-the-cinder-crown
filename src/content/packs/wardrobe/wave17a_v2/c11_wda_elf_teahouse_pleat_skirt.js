/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_elf_teahouse_pleat_skirt.js
 * Wave-17A V2 Handcrafted Lower Outfit (G-OPT12, L2): Woodland Teahouse Attendant Pleat Skirt.
 * Crisp celadon-sage fine linen accordion-pleated skirt with deep jade tea-apron front panel
 * and slender hanging ribbon waist ties.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const TEA_ID = 'c11_wda_elf_teahouse_pleat_skirt';
const CELL = 0.01;
const GAP = 0.025;
const TEA_MATS = Object.freeze(['silk', 'fabric', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TEA_ID,
  entryId: TEA_ID,
  label: 'Woodland Teahouse Attendant Pleat Skirt',
  labelZh: '茶室侍者褶裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function teaColors(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const celadon = normalizeHexNumber(s.primary, 0x8db59e);
  const jade = normalizeHexNumber(s.secondary, 0x355c4a);
  const cream = normalizeHexNumber(s.accent, 0xeae5d3);
  const sash = normalizeHexNumber(s.leather, 0x6b8c78);
  const bead = normalizeHexNumber(s.metal, 0xcab068);
  return {
    primary: hexNumberToString(celadon),
    secondary: hexNumberToString(jade),
    accent: hexNumberToString(cream),
    metal: hexNumberToString(bead),
    leather: hexNumberToString(sash),
    c: { celadon, celadonD: scaleLinearHex(celadon, 0.72), jade, cream, sash, bead },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = teaColors(cfg);
  const g = new VoxelCraftGrid(58, 46, 48, { voxelSizeMeters: CELL, materialKeys: TEA_MATS });

  const cCel = makeScaledPaint('silk', pal.c.celadon, CELL, { blendBase: 0.28 });
  const cCelD = makeScaledPaint('silk', pal.c.celadonD, CELL, { blendBase: 0.34 });
  const cJade = makeScaledPaint('silk', pal.c.jade, CELL, { blendBase: 0.36 });
  const cCream = makeScaledPaint('silk', pal.c.cream, CELL, { blendBase: 0.24 });
  const cSash = makeScaledPaint('silk', pal.c.sash, CELL, { blendBase: 0.32 });
  const cBead = makeScaledPaint('metal', pal.c.bead, CELL, { blendBase: 0.22 });

  const cx = 29;
  const cz = 24;
  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 44 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  // Graceful accordion-pleated celadon linen skirt (y=4..40)
  for (let y = 4; y <= 40; y += 1) {
    const belt = y >= 35;
    const f = belt ? 0 : (35 - y) / 31;
    const rx = 17.0 + f * 7.8;
    const rz = 12.8 + f * 5.8;
    const n = Math.ceil((2 * Math.PI * (rx + 2)) / 0.34);

    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Opt-2 lateral slits (y=4..22)
      if (!belt && y <= 22 && Math.abs(sa) <= 0.34) continue;

      const pleat = belt ? 0 : Math.sin(a * 22.0) * 1.1;
      for (let t = 0; t <= 1.9; t += 0.65) {
        const px = cx + ca * (rx + pleat - t);
        const pz = cz + sa * (rz + pleat * 0.78 - t);
        if (belt) {
          const tieBead = sa > 0.9 && Math.abs(ca) < 0.14 && y === 37;
          set(px, y, pz, tieBead ? cBead(px, y, pz) : cJade(px, y, pz), tieBead ? 3 : 1);
        } else if (y <= 6) {
          set(px, y, pz, cCream(px, y, pz), 2);
        } else {
          set(px, y, pz, pleat < 0 ? cCelD(px, y, pz) : cCel(px, y, pz), 1);
        }
      }
    }
  }

  // Front dark-jade heat-guard teahouse towel panel overlapping pleats
  for (let y = 13; y <= 35; y += 1) {
    const f = (35 - y) / 22;
    const hw = 7.2 + f * 1.4;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const px = cx + dx;
      const pz = cz + 15.2 + f * 3.8;
      const trim = y === 13 || y === 14 || Math.abs(dx) >= Math.floor(hw);
      set(px, y, pz, trim ? cCream(px, y, pz) : cJade(px, y, pz), trim ? 2 : 1);
      set(px, y, pz - 0.8, cJade(px, y, pz - 0.8), 1);
    }
  }

  // Pair of narrow hanging ribbon ties on front waist
  for (const sgn of [-1, 1]) {
    for (let y = 17; y <= 35; y += 1) {
      const sway = (35 - y) * 0.18;
      const px = cx + sgn * (2.2 + sway);
      const pz = cz + 16.0 + (35 - y) * 0.18;
      set(px, y, pz, y === 17 ? cBead(px, y, pz) : cSash(px, y, pz), y === 17 ? 3 : 1);
    }
  }

  const handle = buildCraftAssetHandle(TEA_ID, g, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: TEA_ID,
    entryId: TEA_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: TEA_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
