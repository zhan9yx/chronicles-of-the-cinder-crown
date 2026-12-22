/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_catfolk_softsole_nightboots.js
 * Wave-17B V2 Handcrafted Footwear (G-OPT1, L2): Catfolk Softsole Nightboots.
 * Low-cut stealth ankle slippers with flexible padded paw-soles, diagonal wrap straps,
 * tapered upturned toe tips, and swept rear heel tabs.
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

const NIGHT_ID = 'c11_wdb_catfolk_softsole_nightboots';
const PX_M = 0.01;
const CLEAR_GAP = 0.022;
const NIGHT_KEYS = Object.freeze(['leather', 'felt', 'silver']);
const HOLD_CLEAR = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: NIGHT_ID,
  entryId: NIGHT_ID,
  label: 'Catfolk Softsole Nightboots',
  labelZh: '猫族软底夜行短靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_GAP,
  clearanceM: CLEAR_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: PX_M,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: HOLD_CLEAR,
  declaredOpenings: Object.freeze(['ankle_opening']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveNightColors(cfg) {
  const src = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const hide = normalizeHexNumber(src.primary, 0x262936);
  const felt = normalizeHexNumber(src.secondary, 0x454e63);
  const clasp = normalizeHexNumber(src.metal, 0xc9d2de);
  const sole = normalizeHexNumber(src.leather, 0x161821);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(felt),
    accent: hexNumberToString(clasp),
    metal: hexNumberToString(clasp),
    leather: hexNumberToString(sole),
    sw: { hide, felt, clasp, sole },
  };
}

function carvePawSole(grid, footX, paintSole) {
  for (let z = 6; z <= 27; z += 1) {
    const t = (z - 6) / 21;
    const width = t < 0.30 ? 3.2 : (t < 0.70 ? 4.4 : Math.max(1.5, 4.4 - (t - 0.70) * 9.5));
    const lift = t > 0.82 ? 1 : 0;
    for (let x = Math.floor(footX - width); x <= Math.ceil(footX + width); x += 1) {
      grid.set(x, lift, z, paintSole(x, lift, z), 2);
      grid.set(x, lift + 1, z, paintSole(x, lift + 1, z), 2);
    }
  }
}

function sculptSlipVamp(grid, footX, side, paintHide, paintFelt, paintClasp) {
  for (let z = 6; z <= 27; z += 1) {
    const t = (z - 6) / 21;
    const w = t < 0.30 ? 3.2 : (t < 0.70 ? 4.2 : Math.max(1.4, 4.2 - (t - 0.70) * 9.5));
    const hMax = t > 0.56 ? Math.round(6.0 * (1 - (t - 0.56) / 0.44) + 2) : 8;
    for (let y = 2; y <= hMax; y += 1) {
      for (let x = Math.floor(footX - w); x <= Math.ceil(footX + w); x += 1) {
        if (Math.abs(x - footX) < w - 1.5 && y < hMax - 1 && z > 8 && z < 25) continue;
        const stripe = Math.abs((z - 14) + (y - 5)) <= 1;
        grid.set(x, y, z, stripe ? paintFelt(x, y, z) : paintHide(x, y, z), stripe ? 2 : 1);
      }
    }
  }
  // Low turned-down ankle rim + swept rear heel tab (y=7..14)
  for (let y = 7; y <= 14; y += 1) {
    const flare = y >= 12 ? 0.9 : 0;
    const rx = 4.2 + flare;
    const rz = 4.5 + flare;
    for (let deg = 0; deg < 360; deg += 4) {
      const th = (deg * Math.PI) / 180;
      const px = Math.round(footX + Math.sin(th) * rx);
      const pz = Math.round(12 + Math.cos(th) * rz);
      const isBuckle = y === 10 && Math.abs(px - (footX + side * 4)) <= 1 && Math.abs(pz - 12) <= 1;
      grid.set(px, y, pz, isBuckle ? paintClasp(px, y, pz) : (y >= 13 ? paintFelt(px, y, pz) : paintHide(px, y, pz)), isBuckle ? 3 : (y >= 13 ? 2 : 1));
    }
  }
  // Swept cat-tail heel pull tab extending aft
  for (let i = 0; i <= 4; i += 1) {
    grid.set(Math.round(footX), 11 + i, 7 - i, i === 4 ? paintClasp(Math.round(footX), 11 + i, 7 - i) : paintFelt(Math.round(footX), 11 + i, 7 - i), i === 4 ? 3 : 2);
    grid.set(Math.round(footX) + side, 11 + i, 7 - i, paintHide(Math.round(footX) + side, 11 + i, 7 - i), 1);
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = resolveNightColors(o);

  const canvas = new VoxelCraftGrid(44, 20, 34, { voxelSizeMeters: PX_M, materialKeys: NIGHT_KEYS });
  const pHide = makeScaledPaint('fur', pal.sw.hide, PX_M, { blendBase: 0.44 });
  const pSole = makeScaledPaint('silk', pal.sw.sole, PX_M, { blendBase: 0.50 });
  const pFelt = makeScaledPaint('silk', pal.sw.felt, PX_M, { blendBase: 0.40 });
  const pClasp = makeScaledPaint('metal', pal.sw.clasp, PX_M, { blendBase: 0.20 });

  for (const side of [-1, 1]) {
    const cx = 22 + side * 11;
    carvePawSole(canvas, cx, pSole);
    sculptSlipVamp(canvas, cx, side, pHide, pFelt, pClasp);
  }

  const res = buildCraftAssetHandle(NIGHT_ID, canvas, {
    lodLevel: lod,
    id: NIGHT_ID,
    entryId: NIGHT_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 2,
    shellOffsetMeters: CLEAR_GAP,
    clearanceM: CLEAR_GAP,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX_M },
  });
  return { ...res, grid: canvas, materialKeys: NIGHT_KEYS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX_M }, meta: { ...ASSET_ENTRY, voxelSizeMeters: PX_M } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
