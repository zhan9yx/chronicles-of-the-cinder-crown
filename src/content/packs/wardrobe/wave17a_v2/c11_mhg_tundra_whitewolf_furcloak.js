/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_tundra_whitewolf_furcloak.js
 * Wave-17A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Tundra Whitewolf Pelage Greatcloak.
 * Knee-length silver-white winter wolf pelt greatcloak crowned by a plush standing fur ruff
 * and frost-blue wolf-fang pendant beads along the collar.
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

const WOLF_ID = 'c11_mhg_tundra_whitewolf_furcloak';
const PX = 0.01;
const GAP = 0.060;
const WOLF_MATS = Object.freeze(['fur', 'leather', 'bone', 'silver']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const WOLF_CLOTH = Object.freeze([Object.freeze({
  id: 'whitewolf_pelage_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.112]),
  widthM: 0.56,
  heightM: 0.66,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.022,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.74,
  damping: 0.30,
  windDrag: 0.32,
  materialId: 'fur',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WOLF_ID,
  entryId: WOLF_ID,
  label: 'Tundra Whitewolf Pelage Greatcloak',
  labelZh: '雪原白狼毛氅',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: PX,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: WOLF_CLOTH,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function wolfPalette(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const snow = normalizeHexNumber(s.primary, 0xe4e9ef);
  const silver = normalizeHexNumber(s.secondary, 0xb2beca);
  const ice = normalizeHexNumber(s.accent, 0x8ccce8);
  const leather = normalizeHexNumber(s.leather, 0x5c626c);
  const fang = normalizeHexNumber(s.metal, 0xf2f5f7);
  return {
    primary: hexNumberToString(snow),
    secondary: hexNumberToString(silver),
    accent: hexNumberToString(ice),
    metal: hexNumberToString(fang),
    leather: hexNumberToString(leather),
    sw: { snow, snowShade: scaleLinearHex(snow, 0.80), silver, ice, leather, fang },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = wolfPalette(cfg);
  const g = new VoxelCraftGrid(68, 76, 40, { voxelSizeMeters: PX, materialKeys: WOLF_MATS });

  const cSnow = makeScaledPaint('silk', pal.sw.snow, PX, { blendBase: 0.24 });
  const cShade = makeScaledPaint('silk', pal.sw.snowShade, PX, { blendBase: 0.30 });
  const cSil = makeScaledPaint('silk', pal.sw.silver, PX, { blendBase: 0.34 });
  const cIce = makeScaledPaint('glaze', pal.sw.ice, PX, { blendBase: 0.20 });
  const cStrap = makeScaledPaint('timber', pal.sw.leather, PX, { blendBase: 0.42 });
  const cFang = makeScaledPaint('glaze', pal.sw.fang, PX, { blendBase: 0.16 });

  const cx = 34;
  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 66 && iy >= 2 && iy < 74 && iz >= 2 && iz < 38) g.set(ix, iy, iz, col, m);
  };

  // Long full-pelage tundra wolf back drape (y=5..62) with central dorsal silver stripe
  for (let y = 5; y <= 62; y += 1) {
    const f = (62 - y) / 57;
    const hw = 19.2 + Math.sin(f * Math.PI * 0.72) * 7.4;
    const baseZ = 20.5 - f * 3.8;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const xn = dx / hw;
      const tuft = Math.sin(xn * 22.0 + y * 0.38) * 1.1;
      if (y < 7 + Math.abs(Math.sin(xn * 12)) * 3.2) continue;
      const thick = 2.6 + (Math.abs(xn) < 0.25 ? 1.2 : 0) + (tuft > 0.4 ? 0.8 : 0);
      const pzOuter = baseZ + xn * xn * 7.0;
      for (let d = 0; d <= thick; d += 0.7) {
        const px = cx + dx;
        const pz = pzOuter - d;
        const dorsal = Math.abs(dx) <= 4.0;
        const col = dorsal ? cSil(px, y, pz) : (d > 1.8 ? cSnow(px, y, pz) : cShade(px, y, pz));
        set(px, y, pz, col, 1);
      }
    }
  }

  // Thick high standing white-wolf shoulder ruff collar (y=58..71)
  for (let y = 58; y <= 71; y += 1) {
    const u = (y - 58) / 13;
    const rx = 20.5 - u * 5.2;
    const rz = 9.0 - u * 2.0;
    const nSeg = Math.ceil((2 * Math.PI * (rx + 1)) / 0.4);
    for (let i = 0; i < nSeg; i += 1) {
      const a = (i / nSeg) * Math.PI;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const puff = Math.sin(a * 11 + y * 0.6) * 1.4;
      for (let d = 0; d <= 3.6; d += 0.75) {
        const px = cx + ca * (rx + puff - d * 0.4);
        const pz = 23.0 - sa * (rz + puff * 0.6) - d * 0.5;
        set(px, y, pz, u > 0.65 ? cSnow(px, y, pz) : cSil(px, y, pz), 1);
      }
    }
  }

  // Leather collar strap & ice-blue wolf-fang pendant beads across upper back yoke
  for (let dx = -17; dx <= 17; dx += 1) {
    const pz = 21.0 + (dx / 17) ** 2 * 3.8;
    set(cx + dx, 57, pz - 1.5, cStrap(cx + dx, 57, pz - 1.5), 2);
    if (dx % 5 === 0) {
      set(cx + dx, 56, pz - 2.2, cIce(cx + dx, 56, pz - 2.2), 4);
      set(cx + dx, 54, pz - 2.2, cFang(cx + dx, 54, pz - 2.2), 3);
    }
  }

  const handle = buildCraftAssetHandle(WOLF_ID, g, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: WOLF_ID,
    entryId: WOLF_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: WOLF_CLOTH,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: WOLF_MATS,
    dyePalette: pal,
    clothParts: WOLF_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: PX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
