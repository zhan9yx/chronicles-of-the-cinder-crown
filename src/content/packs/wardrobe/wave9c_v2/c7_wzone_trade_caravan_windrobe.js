/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_wzone_trade_caravan_windrobe.js
 * Wave-9C V2 Handcrafted Cloak (G-OPT13, L4): Caravan Windrobe.
 * Layered dust-guard hood cowl/shoulder yoke, woven desert trim, brass toggles + 16-field XPBD flowing back wind-panel.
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

const WIND_ID = 'c7_wzone_trade_caravan_windrobe';
const CELL = 0.01;
const L4_OFF = 0.064;
const W_MATS = Object.freeze(['fabric', 'silk', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'caravan_windrobe_drape_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.42,
    heightM: 0.92,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 12]),
    thicknessM: 0.006,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.62,
    damping: 0.14,
    windDrag: 0.56,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WIND_ID,
  entryId: WIND_ID,
  label: 'Caravan Windrobe',
  labelZh: '商队防风斗篷袍',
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
  voxelSizeMeters: CELL,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['face_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_PARTS,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function windColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const dune = normalizeHexNumber(s.primary, 0xb89a6f);
  const trim = normalizeHexNumber(s.secondary, 0x8b3a2b);
  const indigo = normalizeHexNumber(s.accent, 0x26415c);
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  return {
    primary: hexNumberToString(dune),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(indigo),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(normalizeHexNumber(s.leather, 0x4b3120)),
    h: { dune, duneDk: scaleLinearHex(dune, 0.72), trim, indigo, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = windColors(o);

  const g = new VoxelCraftGrid(58, 66, 48, { voxelSizeMeters: CELL, materialKeys: W_MATS });
  const cDune = makeScaledPaint('silk', pal.h.dune, CELL, { blendBase: 0.44 });
  const cDuneDk = makeScaledPaint('silk', pal.h.duneDk, CELL, { blendBase: 0.48 });
  const cTrim = makeScaledPaint('silk', pal.h.trim, CELL, { blendBase: 0.38 });
  const cIndigo = makeScaledPaint('silk', pal.h.indigo, CELL, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.h.brass, CELL, { blendBase: 0.25 });

  const cx = 29;
  const cz = 22;
  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 64 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  // Distinct tall hooded caravan windrobe: dust-guard cowl + draped shoulder yoke + brass toggle clasps
  for (let y = 10; y <= 60; y += 1) {
    const isHood = y >= 36;
    const f = isHood ? (y - 36) / 24 : (36 - y) / 26;
    const rx = isHood ? 13.6 * Math.sqrt(Math.max(0.08, 1 - (f * 0.94) ** 2)) : 14.8 + f * 11.4;
    const rz = isHood ? 14.2 * Math.sqrt(Math.max(0.08, 1 - (f * 0.94) ** 2)) : 13.4 + f * 5.8;
    const backShift = isHood ? -f * 4.5 : 0;

    for (let z = Math.floor(cz + backShift - rz - 1); z <= Math.ceil(cz + backShift + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - (cz + backShift);
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(1.8, rx - 2.3)) ** 2 + (dz / Math.max(1.8, rz - 2.3)) ** 2 < 1.0) continue;

        if (isHood && dz > 2.0 && y <= 53 && Math.abs(dx) < 8.4) continue;
        if (!isHood && dz > 3.0 && y < 29 && Math.abs(dx) < 6.0 + f * 4.0) continue;

        const isWovenBand = y === 12 || y === 14 || y === 34;
        const isToggle = !isHood && dz > 0 && y >= 29 && y <= 33 && Math.abs(dx) <= 4.5;
        if (isToggle) set(x, y, z + 1, Math.abs(dx) <= 2.0 ? cBrass(x, y, z) : cIndigo(x, y, z), Math.abs(dx) <= 2.0 ? 3 : 2);
        else if (isWovenBand) set(x, y, z, y === 14 ? cIndigo(x, y, z) : cTrim(x, y, z), 2);
        else set(x, y, z, dz < 0 ? cDuneDk(x, y, z) : cDune(x, y, z), 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(WIND_ID, g, {
    lodLevel: lod,
    id: WIND_ID,
    entryId: WIND_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: L4_OFF,
    clearanceM: L4_OFF,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: CLOTH_PARTS,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: W_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
