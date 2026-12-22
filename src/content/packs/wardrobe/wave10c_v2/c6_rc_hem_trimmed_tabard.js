/**
 * @file src/content/packs/wardrobe/wave10c_v2/c6_rc_hem_trimmed_tabard.js
 * Wave-10C V2 Handcrafted Waist Ornament (G-OPT13, L3): Hem-Trimmed Waist Tabard.
 * Heraldic belt hoop with symmetrical front & rear embroidered waist tabard banners + 16-field XPBD cloth panel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HTT_ID = 'c6_rc_hem_trimmed_tabard';
const VS = 0.01;
const OFF = 0.042;
const MATS = Object.freeze(['silk', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const TABARD_CLOTH = Object.freeze([
  Object.freeze({
    id: 'hem_trimmed_tabard_banner',
    socketId: 'pelvis',
    anchorBones: Object.freeze(['pelvis']),
    anchorOffset: Object.freeze([0, -0.02, 0.16]),
    widthM: 0.24,
    heightM: 0.52,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 10]),
    thicknessM: 0.006,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
    stiffness: 0.76,
    damping: 0.22,
    windDrag: 0.34,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HTT_ID,
  entryId: HTT_ID,
  label: 'Hem-Trimmed Waist Tabard',
  labelZh: '镶边纹章腰旗围带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: TABARD_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tabardPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const banner = normalizeHexNumber(s.primary, 0x264863);
  const gold = normalizeHexNumber(s.metal, 0xdcb44a);
  const belt = normalizeHexNumber(s.leather, 0x452b1b);
  return {
    primary: hexNumberToString(banner),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(belt),
    t: { banner, gold, belt },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = tabardPalette(o);
  const g = new VoxelCraftGrid(44, 48, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cBanner = makeScaledPaint('silk', pal.t.banner, VS, { blendBase: 0.40 });
  const cGold = makeScaledPaint('metal', pal.t.gold, VS, { blendBase: 0.22 });
  const cBelt = makeScaledPaint('timber', pal.t.belt, VS, { blendBase: 0.42 });

  const cx = 22;
  const cz = 19;
  for (let y = 37; y <= 44; y += 1) {
    for (let z = 3; z <= 35; z += 1) {
      for (let x = 2; x <= 42; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 18.6) ** 2 + (dz / 14.4) ** 2 > 1.0) continue;
        if ((dx / 16.0) ** 2 + (dz / 11.8) ** 2 < 1.0) continue;
        const isBuckle = dz > 12 && Math.abs(dx) <= 2.4 && y >= 38 && y <= 43;
        g.set(x, y, z, isBuckle ? cGold(x, y, z) : cBelt(x, y, z), isBuckle ? 2 : 3);
      }
    }
  }
  // Symmetrical front & back narrow gold-trimmed heraldic tabard drops (y=4..38)
  for (const s of [-1, 1]) {
    for (let y = 4; y <= 38; y += 1) {
      const hw = 7.2 + (y < 10 ? 0.8 : 0);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
        const dx = x - cx;
        const zPos = cz + s * 13;
        const isTrim = y <= 6 || Math.abs(Math.abs(dx) - hw) < 1.3;
        const isCrest = y >= 18 && y <= 24 && Math.abs(dx) <= 2.4;
        g.set(x, y, zPos, isTrim || isCrest ? cGold(x, y, zPos) : cBanner(x, y, zPos), isTrim || isCrest ? 2 : 1);
        g.set(x, y, zPos + s, isTrim || isCrest ? cGold(x, y, zPos + s) : cBanner(x, y, zPos + s), isTrim || isCrest ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(HTT_ID, g, {
    lodLevel: lod,
    id: HTT_ID,
    entryId: HTT_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: TABARD_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
