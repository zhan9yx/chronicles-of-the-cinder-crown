/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_cloak_greyharbor_storm_oilskin_cape.js
 * Wave-9C V2 Handcrafted Cloak (G-OPT13, L4): Greyharbor Storm Oilskin Cape.
 * Buckled shoulder yoke, high upturned rain collar, brass storm clasps + 16-field XPBD oilskin cape panel.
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

const CAPE_ID = 'c2_ward_cloak_greyharbor_storm_oilskin_cape';
const VS = 0.01;
const L4_M = 0.064;
const C_MATS = Object.freeze(['leather', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'greyharbor_oilskin_cape_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.44,
    heightM: 0.88,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 12]),
    thicknessM: 0.008,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.78,
    damping: 0.22,
    windDrag: 0.36,
    materialId: 'leather',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CAPE_ID,
  entryId: CAPE_ID,
  label: 'Greyharbor Storm Oilskin Cape',
  labelZh: '灰港风暴油布披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: L4_M,
  clearanceM: L4_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_PARTS,
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function stormPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const oil = normalizeHexNumber(s.leather, 0x2c373c);
  const lining = normalizeHexNumber(s.secondary, 0x4b5659);
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  return {
    primary: hexNumberToString(oil),
    secondary: hexNumberToString(lining),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(oil),
    v: { oil, oilDk: scaleLinearHex(oil, 0.58), lining, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = stormPalette(o);

  const g = new VoxelCraftGrid(62, 54, 48, { voxelSizeMeters: VS, materialKeys: C_MATS });
  const cOil = makeScaledPaint('timber', pal.v.oil, VS, { blendBase: 0.44 });
  const cOilDk = makeScaledPaint('timber', pal.v.oilDk, VS, { blendBase: 0.48 });
  const cLining = makeScaledPaint('silk', pal.v.lining, VS, { blendBase: 0.46 });
  const cBrass = makeScaledPaint('metal', pal.v.brass, VS, { blendBase: 0.25 });

  const cx = 31;
  const cz = 22;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 60 && iy >= 2 && iy < 52 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  // High upturned storm rain collar & wide structured buckled shoulder yoke (y=12..46)
  for (let y = 12; y <= 46; y += 1) {
    const isCollar = y >= 37;
    const f = isCollar ? (y - 37) / 9 : (37 - y) / 25;
    const rx = isCollar ? 12.6 + f * 3.8 : 13.8 + f * 15.2;
    const rz = isCollar ? 11.4 + f * 2.8 : 12.2 + f * 7.8;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - 2.6)) ** 2 + (dz / Math.max(2, rz - 2.6)) ** 2 < 1.0) continue;

        // Open front storm slit leaving face/sternum clear below clasps
        if (dz > 2 && isCollar && Math.abs(dx) < 5.0) continue;
        if (dz > 4 && !isCollar && y < 31 && Math.abs(dx) < 7.0 + f * 5.0) continue;

        const isClasp = dz > 0 && y >= 31 && y <= 35 && Math.abs(dx) <= 6.5;
        const isEdge = y <= 14;
        if (isClasp) {
          put(x, y, z + 1, Math.abs(dx) <= 2.4 ? cBrass(x, y, z) : cOilDk(x, y, z), Math.abs(dx) <= 2.4 ? 2 : 1);
        } else if (isEdge) {
          put(x, y, z, cOilDk(x, y, z), 1);
        } else {
          put(x, y, z, dz < 0 && y < 28 && Math.abs(dx) % 8 === 0 ? cLining(x, y, z) : cOil(x, y, z), dz < 0 && y < 28 && Math.abs(dx) % 8 === 0 ? 3 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(CAPE_ID, g, {
    lodLevel: lod,
    id: CAPE_ID,
    entryId: CAPE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: L4_M,
    clearanceM: L4_M,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: CLOTH_PARTS,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: C_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
