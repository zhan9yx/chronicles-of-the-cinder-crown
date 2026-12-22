/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_head_pleated_linen_traveler_hood.js
 * Wave-9C V2 Handcrafted Headwear (G-OPT1, L2): Pleated Linen Traveler Hood.
 * Real HOLLOW head cavity clearing skull + folded cowl rim framing brow + pleated shoulder capelet.
 * hair.under_hat coexistence. Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const HOOD_ID = 'c5_wrd_head_pleated_linen_traveler_hood';
const VS = 0.01;
const GAP = 0.024;
const H_MATS = Object.freeze(['fabric', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HOOD_ID,
  entryId: HOOD_ID,
  label: 'Pleated Linen Traveler Hood',
  labelZh: '百褶亚麻旅人兜帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['face_window', 'neck_base']),
  hairCoexistence: Object.freeze({
    supportedVariants: Object.freeze(['hair.under_hat']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function hoodPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linen = normalizeHexNumber(s.primary, 0x6f6452);
  const trim = normalizeHexNumber(s.leather, 0x453122);
  const clasp = normalizeHexNumber(s.metal, 0xcfa049);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(clasp),
    metal: hexNumberToString(clasp),
    leather: hexNumberToString(trim),
    v: { linen, linenDk: scaleLinearHex(linen, 0.65), trim, clasp },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = hoodPalette(o);

  const g = new VoxelCraftGrid(44, 42, 44, { voxelSizeMeters: VS, materialKeys: H_MATS });
  const cLinen = makeScaledPaint('silk', pal.v.linen, VS, { blendBase: 0.44 });
  const cLinenDk = makeScaledPaint('silk', pal.v.linenDk, VS, { blendBase: 0.48 });
  const cTrim = makeScaledPaint('timber', pal.v.trim, VS, { blendBase: 0.42 });
  const cClasp = makeScaledPaint('metal', pal.v.clasp, VS, { blendBase: 0.25 });

  const cx = 22;
  const cz = 20;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 42 && iy >= 2 && iy < 40 && iz >= 2 && iz < 42) g.set(ix, iy, iz, col, m);
  };

  // Sculpted pleated shoulder capelet base staying outside NECK inner core (y=4..12)
  for (let y = 4; y <= 12; y += 1) {
    const f = (12 - y) / 8;
    const rx = 12.2 + f * 6.4;
    const rz = 11.4 + f * 5.2;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;
        const pleat = Math.sin(Math.atan2(dz, dx) * 10) > 0.35;
        const isClasp = y >= 9 && dz > 0 && Math.abs(dx) <= 1.8;
        put(x, y, z, isClasp ? cClasp(x, y, z) : (y <= 5 ? cTrim(x, y, z) : (pleat ? cLinenDk(x, y, z) : cLinen(x, y, z))), isClasp ? 3 : (y <= 5 ? 2 : 1));
      }
    }
  }

  // Real HOLLOW domed hood shell clearing skull with wide open front face window (y=11..36)
  for (let y = 11; y <= 36; y += 1) {
    const f = (y - 11) / 25;
    const rx = 12.4 * Math.sqrt(Math.max(0.08, 1 - (f * 0.96) ** 2));
    const rz = 13.0 * Math.sqrt(Math.max(0.08, 1 - (f * 0.96) ** 2));
    const backDrag = f * 3.8;
    const centerZ = cz - backDrag;

    for (let z = Math.floor(centerZ - rz - 1); z <= Math.ceil(centerZ + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - centerZ;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(1.5, rx - 2.2)) ** 2 + (dz / Math.max(1.5, rz - 2.2)) ** 2 < 1.0) continue;

        // Open front face window so brow/eyes/face are never blocked
        if (dz > 2.2 && y <= 28 && Math.abs(dx) < 8.4) continue;

        const isRim = dz > 0.5 && dz <= 3.8 && y <= 30 && Math.abs(dx) <= 9.2;
        const seam = Math.abs(dx) <= 0.8 && dz < 0;
        put(x, y, z, isRim ? cTrim(x, y, z) : (seam ? cLinenDk(x, y, z) : cLinen(x, y, z)), isRim ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(HOOD_ID, g, {
    lodLevel: lod,
    id: HOOD_ID,
    entryId: HOOD_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: H_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
