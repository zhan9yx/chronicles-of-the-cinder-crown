/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_ironfeather_eagle_plumecloak.js
 * Wave-17A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Ironfeather Swoop-Eagle Plume Cloak.
 * Layered cold-steel eagle primary feathers fanning across the back from a gilded eagle-beak collar clasp.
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

const PLUME_ID = 'c11_mhg_ironfeather_eagle_plumecloak';
const GRID_M = 0.01;
const CLEAR = 0.062;
const EAGLE_MATS = Object.freeze(['feather', 'iron', 'gold', 'leather']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const EAGLE_CLOTH = Object.freeze([Object.freeze({
  id: 'ironfeather_plume_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.11]),
  widthM: 0.54,
  heightM: 0.62,
  pinnedEdge: 'top',
  gridSize: Object.freeze([9, 10]),
  thicknessM: 0.016,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.72,
  damping: 0.28,
  windDrag: 0.34,
  materialId: 'feather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PLUME_ID,
  entryId: PLUME_ID,
  label: 'Ironfeather Swoop-Eagle Plume Cloak',
  labelZh: '铁羽雕翎披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: CLEAR,
  clearanceM: CLEAR,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: GRID_M,
  materialId: 'feather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: EAGLE_CLOTH,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function eagleTones(opt) {
  const src = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const steel = normalizeHexNumber(src.primary, 0x73818f);
  const slate = normalizeHexNumber(src.secondary, 0x3b444f);
  const gold = normalizeHexNumber(src.metal, 0xd4a448);
  const edge = normalizeHexNumber(src.accent, 0xc9d4de);
  const strap = normalizeHexNumber(src.leather, 0x473326);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(slate),
    accent: hexNumberToString(edge),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(strap),
    raw: { steel, steelD: scaleLinearHex(steel, 0.65), slate, gold, edge, strap },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = eagleTones(cfg);
  const vg = new VoxelCraftGrid(68, 70, 38, { voxelSizeMeters: GRID_M, materialKeys: EAGLE_MATS });

  const pSteel = makeScaledPaint('metal', pal.raw.steel, GRID_M, { blendBase: 0.28 });
  const pSteelD = makeScaledPaint('metal', pal.raw.steelD, GRID_M, { blendBase: 0.34 });
  const pSlate = makeScaledPaint('timber', pal.raw.slate, GRID_M, { blendBase: 0.40 });
  const pEdge = makeScaledPaint('metal', pal.raw.edge, GRID_M, { blendBase: 0.20 });
  const pGold = makeScaledPaint('metal', pal.raw.gold, GRID_M, { blendBase: 0.22 });
  const pStrap = makeScaledPaint('timber', pal.raw.strap, GRID_M, { blendBase: 0.44 });

  const mid = 34;
  const mark = (x, y, z, c, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 66 && iy >= 2 && iy < 68 && iz >= 2 && iz < 36) vg.set(ix, iy, iz, c, m);
  };

  // Three overlapping shingled tiers of metallic raptor feathers fanning across the back
  const tiers = [
    { topY: 62, botY: 42, spanTop: 18, spanBot: 26, zOff: 21.0, count: 9 },
    { topY: 46, botY: 22, spanTop: 21, spanBot: 28, zOff: 18.0, count: 11 },
    { topY: 28, botY: 6, spanTop: 22, spanBot: 26, zOff: 15.0, count: 11 },
  ];

  for (let ti = 0; ti < tiers.length; ti += 1) {
    const t = tiers[ti];
    for (let y = t.botY; y <= t.topY; y += 1) {
      const f = (t.topY - y) / Math.max(1, t.topY - t.botY);
      const span = t.spanTop + f * (t.spanBot - t.spanTop);
      for (let dx = -Math.ceil(span); dx <= Math.ceil(span); dx += 1) {
        const xn = dx / span;
        // Serrated individual feather tips along bottom edge
        const featherPhase = Math.abs(Math.sin(xn * Math.PI * t.count * 0.5));
        const tipCut = featherPhase * 5.8 + (Math.abs(xn) > 0.72 ? (Math.abs(xn) - 0.72) * 16.0 : 0);
        if (y < t.botY + tipCut) continue;

        const spineZ = t.zOff - f * 2.8 + xn * xn * 7.2 - (ti * 0.6);
        const ridge = featherPhase < 0.16;
        for (let w = 0; w <= (ridge ? 2.4 : 1.7); w += 0.65) {
          const px = mid + dx;
          const pz = spineZ - w;
          const isGold = ti === 0 && y >= 59;
          if (isGold) {
            mark(px, y, pz, pGold(px, y, pz), 3);
          } else if (ridge) {
            mark(px, y, pz, pEdge(px, y, pz), 2);
          } else {
            const alt = ((Math.floor((xn + 1) * t.count * 0.5)) % 2 === 0);
            mark(px, y, pz, alt ? (f > 0.55 ? pSteelD(px, y, pz) : pSteel(px, y, pz)) : pSlate(px, y, pz), alt ? 2 : 1);
          }
        }
      }
    }
  }

  // Leather & gold eagle-beak collar mantle across upper shoulders
  for (let a = 0; a < 44; a += 1) {
    const th = (a / 43) * Math.PI;
    const px = mid + Math.cos(th) * 16.5;
    const pz = 23.0 - Math.sin(th) * 5.8;
    for (let y = 58; y <= 63; y += 1) {
      const beak = y === 61 && Math.abs(Math.cos(th)) < 0.18;
      mark(px, y, pz, beak || y === 63 ? pGold(px, y, pz) : pStrap(px, y, pz), beak || y === 63 ? 3 : 4);
    }
  }

  const handle = buildCraftAssetHandle(PLUME_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: PLUME_ID,
    entryId: PLUME_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: CLEAR,
    clearanceM: CLEAR,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: EAGLE_CLOTH,
    materialId: 'feather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_M },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: EAGLE_MATS,
    dyePalette: pal,
    clothParts: EAGLE_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
