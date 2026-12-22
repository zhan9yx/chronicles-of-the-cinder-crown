/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_cw_garment_oilcloth_gear_pocket_coat.js
 * Wave-10C V2 Handcrafted Cloak (G-OPT13, L4): Clockwork Oilcloth Gear-Pocket Coat.
 * Structured oilcloth artisan mantle with dorsal brass gear harness, riveted cargo pockets + XPBD lower coat panel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CWC_ID = 'c4_cw_garment_oilcloth_gear_pocket_coat';
const V = 0.01;
const CLEAR_L4 = 0.064;
const CW_MATS = Object.freeze(['leather', 'brass', 'fabric']);
const KEEP_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const COAT_DRAPE = Object.freeze([
  Object.freeze({
    id: 'clockwork_oilcloth_tail',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, -0.05, -0.15]),
    widthM: 0.44,
    heightM: 0.84,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 11]),
    thicknessM: 0.008,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.80,
    damping: 0.25,
    windDrag: 0.32,
    materialId: 'leather',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CWC_ID,
  entryId: CWC_ID,
  label: 'Oilcloth Gear-Pocket Coat',
  labelZh: '发条油布齿轮袋大衣披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: CLEAR_L4,
  clearanceM: CLEAR_L4,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: V,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_MASK,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: COAT_DRAPE,
  sourceRefPath: 'src/content/packs/cultures/clockwork_grand_orrery_foundry/attireToolsDishesAndQuest.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function clockColors(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const oil = normalizeHexNumber(d.leather, 0x3d3027);
  const canvas = normalizeHexNumber(d.secondary, 0x5c5347);
  const brass = normalizeHexNumber(d.metal, 0xd9a13b);
  return {
    primary: hexNumberToString(oil),
    secondary: hexNumberToString(canvas),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(oil),
    t: { oil, dark: scaleLinearHex(oil, 0.56), canvas, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = clockColors(o);
  const g = new VoxelCraftGrid(60, 56, 48, { voxelSizeMeters: V, materialKeys: CW_MATS });
  const cOil = makeScaledPaint('timber', pal.t.oil, V, { blendBase: 0.42 });
  const cDark = makeScaledPaint('timber', pal.t.dark, V, { blendBase: 0.48 });
  const cCanvas = makeScaledPaint('silk', pal.t.canvas, V, { blendBase: 0.46 });
  const cBrass = makeScaledPaint('metal', pal.t.brass, V, { blendBase: 0.22 });

  const cx = 30;
  const cz = 23;
  for (let y = 6; y <= 48; y += 1) {
    const f = (48 - y) / 42;
    const rx = 12.8 + f * 12.4;
    const rz = 11.4 + f * 5.2;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - 2.6)) ** 2 + (dz / Math.max(2, rz - 2.6)) ** 2 < 1.0) continue;
        if (dz > 3 && y < 40 && Math.abs(dx) < 6.8 + f * 2.2) continue;
        const isDorsalBelt = dz < 0 && y >= 24 && y <= 27;
        const isBrassGear = dz < -6 && Math.abs(dx) <= 4 && y >= 32 && y <= 40 && (Math.hypot(dx, y - 36) <= 3.6);
        const col = isBrassGear ? cBrass(x, y, z) : isDorsalBelt ? cDark(x, y, z) : (y <= 10 ? cCanvas(x, y, z) : cOil(x, y, z));
        const mat = isBrassGear ? 2 : y <= 10 ? 3 : 1;
        if (x >= 2 && x < 58 && y >= 2 && y < 54 && z >= 2 && z < 46) g.set(x, y, z, col, mat);
      }
    }
  }
  // Twin side riveted gear pockets welded flush onto outer hips
  for (const s of [-1, 1]) {
    for (let y = 14; y <= 23; y += 1) {
      for (let z = 18; z <= 27; z += 1) {
        const x0 = cx + s * 20;
        for (let k = 0; k < 3; k += 1) {
          const px = x0 + s * k;
          const isRivet = (y === 22 && (z === 19 || z === 26)) && k === 2;
          g.set(px, y, z, isRivet ? cBrass(px, y, z) : cDark(px, y, z), isRivet ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(CWC_ID, g, {
    lodLevel: lod,
    id: CWC_ID,
    entryId: CWC_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: CLEAR_L4,
    clearanceM: CLEAR_L4,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: COAT_DRAPE,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });
  return { ...handle, grid: g, materialKeys: CW_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V }, meta: { ...ASSET_ENTRY, voxelSizeMeters: V } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
