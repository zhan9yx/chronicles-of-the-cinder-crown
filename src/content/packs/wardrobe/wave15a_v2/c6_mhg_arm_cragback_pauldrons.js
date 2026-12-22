/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_mhg_arm_cragback_pauldrons.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Cragback Pauldrons & War-Banner.
 * Monster-forged crag-scale terraced granite shoulder pauldrons linked by a riveted iron yoke
 * and a heavy weathered war-banner cape draped down the back, with hoisted 16-field clothParts.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CRAG_ID = 'c6_mhg_arm_cragback_pauldrons';
const VS = 0.01;
const GAP = 0.064;
const CRAG_MATS = Object.freeze(['scale', 'iron', 'leather', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CRAG_CLOTH = Object.freeze([Object.freeze({
  id: 'cragback_war_banner',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, -0.02, -0.10]),
  widthM: 0.42,
  heightM: 0.52,
  pinnedEdge: 'top',
  gridSize: Object.freeze([7, 9]),
  thicknessM: 0.016,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.74,
  damping: 0.28,
  windDrag: 0.34,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CRAG_ID,
  entryId: CRAG_ID,
  label: 'Cragback Pauldrons & Mantle',
  labelZh: '岩背龙巨肩披氅',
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
  voxelSizeMeters: VS,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_yoke', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CRAG_CLOTH,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function cragSwatches(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crag = normalizeHexNumber(dp.primary, 0x625a52);
  const moss = normalizeHexNumber(dp.accent, 0x4b6b42);
  const iron = normalizeHexNumber(dp.metal, 0x4a5058);
  const banner = normalizeHexNumber(dp.secondary, 0x7c3424);
  const hide = normalizeHexNumber(dp.leather, 0x422d1e);
  return {
    primary: hexNumberToString(crag),
    secondary: hexNumberToString(banner),
    accent: hexNumberToString(moss),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(hide),
    c: { crag, cragDk: scaleLinearHex(crag, 0.68), moss, iron, banner, hide },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = cragSwatches(o);
  const grid = new VoxelCraftGrid(64, 62, 46, { voxelSizeMeters: VS, materialKeys: CRAG_MATS });

  const cCrag = makeScaledPaint('scale', pal.c.crag, VS, { blendBase: 0.36 });
  const cCragDk = makeScaledPaint('scale', pal.c.cragDk, VS, { blendBase: 0.40 });
  const cMoss = makeScaledPaint('fur', pal.c.moss, VS, { blendBase: 0.38 });
  const cIron = makeScaledPaint('metal', pal.c.iron, VS, { blendBase: 0.30 });
  const cBanner = makeScaledPaint('silk', pal.c.banner, VS, { blendBase: 0.44 });
  const cHide = makeScaledPaint('timber', pal.c.hide, VS, { blendBase: 0.44 });

  const cx = 32;
  const cz = 24;

  // Heavy weathered terracotta war-banner cape hanging behind iron yoke (y=6..50)
  for (let y = 6; y <= 50; y += 1) {
    const t = (50 - y) / 44;
    const halfW = 16.0 + t * 8.5;
    const zBack = cz - 11.5 - t * 5.0;
    for (let dx = -25; dx <= 25; dx += 1) {
      if (Math.abs(dx) > halfW) continue;
      // Notched battle-worn swallowtail hem
      const notch = Math.abs(Math.sin(dx * 0.4)) * 3.5;
      if (y < 6 + notch) continue;
      const bow = (1 - (dx / halfW) ** 2) * 3.2;
      for (let d = 0; d < 3; d += 1) {
        const px = cx + dx;
        const pz = Math.round(zBack - bow + d);
        if (px < 2 || px >= 62 || pz < 2 || pz >= 44) continue;
        const isStripe = Math.abs(dx) >= halfW - 3.0 || y <= 9 + notch;
        const isSpinePlate = y >= 24 && Math.abs(dx) <= 4 && (y % 6 < 4) && d === 0;
        const col = isSpinePlate ? cCrag(px, y, pz) : isStripe ? cHide(px, y, pz) : cBanner(px, y, pz);
        grid.set(px, y, pz, col, isSpinePlate ? 1 : isStripe ? 3 : 4);
      }
    }
  }

  // Riveted iron-leather collar yoke wrapping shoulders (y=44..52)
  const yokeSteps = Math.ceil((2 * Math.PI * 19) / 0.35);
  for (let y = 44; y <= 52; y += 1) {
    for (let i = 0; i < yokeSteps; i += 1) {
      const a = (i / yokeSteps) * Math.PI * 2;
      for (let w = 0; w < 3; w += 1) {
        const px = Math.round(cx + Math.cos(a) * (18.2 - w));
        const pz = Math.round(cz + Math.sin(a) * (13.6 - w));
        if (px < 2 || px >= 62 || pz < 2 || pz >= 44) continue;
        const isIron = y >= 49 || (i % 14 === 0);
        grid.set(px, y, pz, isIron ? cIron(px, y, pz) : cHide(px, y, pz), isIron ? 2 : 3);
      }
    }
  }

  // Twin massive terraced crag-rock shoulder pauldrons crowning left and right shoulders (y=42..58)
  for (const sgn of [-1, 1]) {
    const pxCenter = cx + sgn * 20;
    for (let y = 42; y <= 58; y += 1) {
      const f = (y - 42) / 16;
      const tier = Math.floor(f * 3);
      const rx = (8.8 - tier * 1.4) * (1 - f * 0.25);
      const rz = (10.5 - tier * 1.2) * (1 - f * 0.20);
      for (let dz = -11; dz <= 11; dz += 1) {
        for (let dx = -10; dx <= 10; dx += 1) {
          const q = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (q > 1.0) continue;
          const x = Math.round(pxCenter + dx);
          const z = Math.round(cz + dz);
          if (x < 2 || x >= 62 || z < 2 || z >= 44) continue;
          const isMossCap = y >= 54 && (x + z) % 3 === 0;
          const isIronRim = y === 42 || y === 47 || y === 52;
          const col = isMossCap ? cMoss(x, y, z) : isIronRim ? cIron(x, y, z) : ((x + y) % 5 === 0 ? cCragDk(x, y, z) : cCrag(x, y, z));
          grid.set(x, y, z, col, isIronRim ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(CRAG_ID, grid, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: CRAG_ID,
    entryId: CRAG_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'scale',
    clothParts: CRAG_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid,
    clothParts: CRAG_CLOTH,
    materialKeys: CRAG_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
