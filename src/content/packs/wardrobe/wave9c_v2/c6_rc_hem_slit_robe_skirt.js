/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hem_slit_robe_skirt.js
 * Wave-9C V2 Handcrafted Lower Outfit (G-OPT12, L2): Slit Robe Skirt.
 * Wide open lateral slits >= 40% height exposing clean inner hem thickness, knotted waist sash, diagonal hem embroidery.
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

const SKIRT_ID = 'c6_rc_hem_slit_robe_skirt';
const VS = 0.01;
const GAP = 0.022;
const S_MATS = Object.freeze(['silk', 'fabric', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SKIRT_ID,
  entryId: SKIRT_ID,
  label: 'Slit Robe Skirt',
  labelZh: '高开叉长袍下裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['skirt']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function skirtPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const teal = normalizeHexNumber(s.primary, 0x1e5c56);
  const cream = normalizeHexNumber(s.secondary, 0xd9cfb8);
  const gold = normalizeHexNumber(s.metal, 0xd9a84c);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(normalizeHexNumber(s.leather, 0x453122)),
    raw: { teal, tealDk: scaleLinearHex(teal, 0.62), cream, gold },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = skirtPalette(o);

  const g = new VoxelCraftGrid(58, 76, 48, { voxelSizeMeters: VS, materialKeys: S_MATS });
  const cSilk = makeScaledPaint('silk', pal.raw.teal, VS, { blendBase: 0.44 });
  const cShade = makeScaledPaint('silk', pal.raw.tealDk, VS, { blendBase: 0.48 });
  const cCream = makeScaledPaint('silk', pal.raw.cream, VS, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', pal.raw.gold, VS, { blendBase: 0.28 });

  const cx = 29;
  const cz = 24;
  const plot = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 74 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  for (let y = 5; y <= 70; y += 1) {
    const f = (70 - y) / 65;
    const isSash = y >= 63;
    const rx = isSash ? 17.6 : 17.2 + f * 7.8;
    const rz = isSash ? 12.8 : 12.4 + f * 6.8;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;

        // Wide Opt-2 lateral slits spanning y=5..46 (~63% of skirt height)
        if (y <= 46 && Math.abs(dz) <= 4.4) continue;

        if (isSash) {
          const isKnot = dz > 0 && Math.abs(dx) <= 3.0 && y >= 64 && y <= 68;
          plot(x, y, z + (isKnot ? 1 : 0), isKnot ? cGold(x, y, z) : cCream(x, y, z), isKnot ? 3 : 2);
          continue;
        }
        const diagBorder = y <= 14 && ((Math.abs(dx) + y) % 5 === 0);
        const hemBand = y <= 8;
        plot(x, y, z, hemBand ? cGold(x, y, z) : (diagBorder ? cCream(x, y, z) : (dz < 0 ? cShade(x, y, z) : cSilk(x, y, z))), hemBand ? 3 : (diagBorder ? 2 : 1));
      }
    }
  }

  const handle = buildCraftAssetHandle(SKIRT_ID, g, {
    lodLevel: lod,
    id: SKIRT_ID,
    entryId: SKIRT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['skirt'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: S_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
