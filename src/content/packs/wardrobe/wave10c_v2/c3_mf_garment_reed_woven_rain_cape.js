/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_mf_garment_reed_woven_rain_cape.js
 * Wave-10C V2 Handcrafted Cloak (G-OPT13, L4): Reed-Woven Mistfen Rain Cape.
 * Tiered thatched-reed shingle cape with braided hemp shoulder yoke, wooden toggle pin + XPBD back drape.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const RWC_ID = 'c3_mf_garment_reed_woven_rain_cape';
const SZ = 0.01;
const L4_OFF = 0.066;
const R_MATS = Object.freeze(['fabric', 'timber', 'leather']);
const MASK_SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const REED_PANEL = Object.freeze([
  Object.freeze({
    id: 'reed_rain_cape_shingles',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, -0.02, -0.16]),
    widthM: 0.46,
    heightM: 0.72,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.011,
    minClearanceM: 0.038,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.88,
    damping: 0.28,
    windDrag: 0.26,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: RWC_ID,
  entryId: RWC_ID,
  label: 'Reed-Woven Rain Cape',
  labelZh: '苇编雾泽蓑衣披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: L4_OFF,
  clearanceM: L4_OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: SZ,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: MASK_SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: REED_PANEL,
  sourceRefPath: 'src/content/packs/cultures/neutral_mistfen_apothecary_coven/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function reedPalette(opt) {
  const p = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const straw = normalizeHexNumber(p.primary, 0x9c8b56);
  const moss = normalizeHexNumber(p.secondary, 0x4b5c3d);
  const cord = normalizeHexNumber(p.leather, 0x5c4028);
  return {
    primary: hexNumberToString(straw),
    secondary: hexNumberToString(moss),
    accent: hexNumberToString(scaleLinearHex(straw, 1.18)),
    metal: hexNumberToString(cord),
    leather: hexNumberToString(cord),
    rgb: { straw, strawDk: scaleLinearHex(straw, 0.72), moss, cord },
  };
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const lod = opt.lod === 1 ? 1 : 0;
  const pal = reedPalette(opt);
  const g = new VoxelCraftGrid(62, 48, 44, { voxelSizeMeters: SZ, materialKeys: R_MATS });
  const pStraw = makeScaledPaint('timber', pal.rgb.straw, SZ, { blendBase: 0.44 });
  const pDark = makeScaledPaint('timber', pal.rgb.strawDk, SZ, { blendBase: 0.48 });
  const pMoss = makeScaledPaint('silk', pal.rgb.moss, SZ, { blendBase: 0.46 });
  const pCord = makeScaledPaint('timber', pal.rgb.cord, SZ, { blendBase: 0.42 });

  const hx = 31;
  const hz = 21;
  for (let y = 5; y <= 41; y += 1) {
    // 4 overlapping thatched reed tiers stepping outward toward the hem
    const tier = Math.floor((41 - y) / 9);
    const tierFlare = ((41 - y) % 9) * 0.35;
    const rx = 12.2 + tier * 3.8 + tierFlare;
    const rz = 11.4 + tier * 1.9 + tierFlare * 0.5;
    for (let z = Math.floor(hz - rz - 1); z <= Math.ceil(hz + rz + 1); z += 1) {
      for (let x = Math.floor(hx - rx - 1); x <= Math.ceil(hx + rx + 1); x += 1) {
        const dx = x - hx;
        const dz = z - hz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - 2.6)) ** 2 + (dz / Math.max(2, rz - 2.6)) ** 2 < 1.0) continue;
        if (dz > 3 && y < 34 && Math.abs(dx) < 6.0 + tier * 2.1) continue;

        const isCordRing = y === 38 || y === 39 || (y % 9 === 5 && dz < 4);
        const isTogglePin = dz > 0 && y >= 35 && y <= 37 && Math.abs(dx) <= 6.5;
        const isReedTip = (41 - y) % 9 === 8 && (x + z) % 2 === 0;
        let col = isReedTip ? pDark(x, y, z) : (x % 3 === 0 ? pMoss(x, y, z) : pStraw(x, y, z));
        let mat = 1;
        if (isTogglePin || isCordRing) { col = pCord(x, y, z); mat = isTogglePin ? 2 : 3; }
        if (x >= 2 && x < 60 && y >= 2 && y < 46 && z >= 2 && z < 42) g.set(x, y, z, col, mat);
      }
    }
  }

  const handle = buildCraftAssetHandle(RWC_ID, g, {
    lodLevel: lod,
    id: RWC_ID,
    entryId: RWC_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: L4_OFF,
    clearanceM: L4_OFF,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: REED_PANEL,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SZ },
  });
  return { ...handle, grid: g, materialKeys: R_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SZ }, meta: { ...ASSET_ENTRY, voxelSizeMeters: SZ } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
