/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_gh_garment_tarred_canvas_deck_turnboots.js
 * Wave-10C V2 Handcrafted Paired Footwear (G-OPT1, L2): Tarred Canvas Deck Turnboots.
 * Low-profile sea-dog turnboots with rolled tarred-canvas ankle cuffs, flexible thin deck soles, rope pull loops.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DTB_ID = 'c4_gh_garment_tarred_canvas_deck_turnboots';
const STEP = 0.01;
const GAP = 0.022;
const D_MATS = Object.freeze(['fabric', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DTB_ID,
  entryId: DTB_ID,
  label: 'Tarred Canvas Deck Turnboots',
  labelZh: '沥青帆布甲板翻筒靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyEntries.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function deckColors(opt) {
  const p = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const tar = normalizeHexNumber(p.primary, 0x26292e);
  const canvas = normalizeHexNumber(p.secondary, 0x6b6759);
  const brass = normalizeHexNumber(p.metal, 0xcba14a);
  return {
    primary: hexNumberToString(tar),
    secondary: hexNumberToString(canvas),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(scaleLinearHex(tar, 0.72)),
    raw: { tar, sole: 0x1b1918, canvas, brass },
  };
}

export function build(options = {}) {
  const req = options && typeof options === 'object' ? options : {};
  const lod = req.lod === 1 ? 1 : 0;
  const pal = deckColors(req);
  const g = new VoxelCraftGrid(46, 30, 36, { voxelSizeMeters: STEP, materialKeys: D_MATS });
  const pTar = makeScaledPaint('silk', pal.raw.tar, STEP, { blendBase: 0.45 });
  const pSole = makeScaledPaint('timber', pal.raw.sole, STEP, { blendBase: 0.50 });
  const pCanvas = makeScaledPaint('silk', pal.raw.canvas, STEP, { blendBase: 0.42 });
  const pBrass = makeScaledPaint('metal', pal.raw.brass, STEP, { blendBase: 0.25 });

  for (const sgn of [-1, 1]) {
    const bx = 23 + sgn * 10.6;
    // Flat non-slip flexible deck sole grounded flush at y=0
    for (let z = 6; z <= 30; z += 1) {
      const f = (z - 6) / 24;
      const hw = f < 0.26 ? 3.5 : f < 0.54 ? 3.3 : f < 0.76 ? 4.1 : Math.max(1.8, 4.1 - (f - 0.76) * 9.5);
      for (let x = Math.floor(bx - hw); x <= Math.ceil(bx + hw); x += 1) {
        g.set(x, 0, z, pSole(x, 0, z), 2);
        g.set(x, 1, z, pSole(x, 1, z), 2);
      }
    }
    // Rounded deck vamp
    for (let z = 6; z <= 30; z += 1) {
      const f = (z - 6) / 24;
      const hw = f < 0.26 ? 3.4 : f < 0.54 ? 3.2 : f < 0.76 ? 4.0 : Math.max(1.6, 4.0 - (f - 0.76) * 9.5);
      const topY = f > 0.60 ? Math.round(7.5 * (1 - ((f - 0.60) / 0.40) ** 1.35) + 2) : 10;
      for (let y = 1; y <= topY; y += 1) {
        for (let x = Math.floor(bx - hw); x <= Math.ceil(bx + hw); x += 1) {
          if (Math.abs(x - bx) < hw - 1.5 && y < topY - 1 && z < 27) continue;
          g.set(x, y, z, pTar(x, y, z), 1);
        }
      }
    }
    // Short ankle shaft + outward turned-down canvas cuff (y=9..24)
    for (let y = 9; y <= 24; y += 1) {
      const turned = y >= 18;
      const rx = turned ? 5.6 + (y === 21 ? 0.6 : 0) : 4.3;
      const rz = turned ? 6.0 + (y === 21 ? 0.6 : 0) : 4.8;
      const bz = 12.5;
      for (let z = Math.floor(bz - rz - 1); z <= Math.ceil(bz + rz + 1); z += 1) {
        for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x += 1) {
          const dx = x - bx;
          const dz = z - bz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 1.8)) ** 2 + (dz / (rz - 1.8)) ** 2 < 1.0) continue;
          const isEyelet = !turned && dz > 3 && (y === 12 || y === 15) && Math.abs(dx) <= 1.2;
          g.set(x, y, z, isEyelet ? pBrass(x, y, z) : (turned ? pCanvas(x, y, z) : pTar(x, y, z)), isEyelet ? 3 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(DTB_ID, g, {
    lodLevel: lod,
    id: DTB_ID,
    entryId: DTB_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return { ...handle, grid: g, materialKeys: D_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP }, meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
