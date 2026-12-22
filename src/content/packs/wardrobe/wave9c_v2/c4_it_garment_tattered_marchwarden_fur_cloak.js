/**
 * @file src/content/packs/wardrobe/wave9c_v2/c4_it_garment_tattered_marchwarden_fur_cloak.js
 * Wave-9C V2 Handcrafted Cloak (G-OPT13, L4): Tattered Marchwarden Fur Cloak.
 * Heavy asymmetric wolf-pelt shoulder mantle, iron chain-clasp across sternum, organic fur ridges + 16-field XPBD panel.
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

const FUR_CLOAK_ID = 'c4_it_garment_tattered_marchwarden_fur_cloak';
const RES = 0.01;
const L4_M = 0.066;
const F_MATS = Object.freeze(['fur', 'iron', 'leather', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'marchwarden_fur_cloak_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, -0.02, -0.16]),
    widthM: 0.48,
    heightM: 0.96,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.009,
    minClearanceM: 0.038,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.80,
    damping: 0.24,
    windDrag: 0.34,
    materialId: 'fur',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FUR_CLOAK_ID,
  entryId: FUR_CLOAK_ID,
  label: 'Tattered Marchwarden Fur Cloak',
  labelZh: '残破戍边狼皮披风',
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
  voxelSizeMeters: RES,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_PARTS,
  sourceRefPath: 'src/content/packs/cultures/ironthorn_frostpass_garrison/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function furPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const pelt = normalizeHexNumber(s.primary, 0x62676b);
  const tips = normalizeHexNumber(s.secondary, 0xa8aeb2);
  const iron = normalizeHexNumber(s.metal, 0x4f565c);
  const leather = normalizeHexNumber(s.leather, 0x3b2a20);
  return {
    primary: hexNumberToString(pelt),
    secondary: hexNumberToString(tips),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(leather),
    h: { pelt, peltDk: scaleLinearHex(pelt, 0.56), tips, iron, leather },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = furPalette(o);

  const g = new VoxelCraftGrid(68, 42, 46, { voxelSizeMeters: RES, materialKeys: F_MATS });
  const cPelt = makeScaledPaint('fur', pal.h.pelt, RES, { blendBase: 0.42 });
  const cPeltDk = makeScaledPaint('fur', pal.h.peltDk, RES, { blendBase: 0.48 });
  const cTips = makeScaledPaint('fur', pal.h.tips, RES, { blendBase: 0.36 });
  const cIron = makeScaledPaint('metal', pal.h.iron, RES, { blendBase: 0.28 });
  const cHide = makeScaledPaint('timber', pal.h.leather, RES, { blendBase: 0.44 });

  const cx = 34;
  const cz = 22;
  const stamp = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 66 && iy >= 2 && iy < 40 && iz >= 2 && iz < 44) g.set(ix, iy, iz, col, m);
  };

  // Broad, thick jagged wolf-pelt shoulder mantle with organic directional fur lock ridges
  for (let y = 10; y <= 36; y += 1) {
    const f = (36 - y) / 26;
    const rx = 18.0 + f * 13.0;
    const rz = 13.0 + f * 6.8;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const jagged = Math.sin(ang * 13 + y * 0.4) * 1.4;
        if ((dx / (rx + jagged)) ** 2 + (dz / (rz + jagged * 0.6)) ** 2 > 1.0) continue;
        if ((dx / (rx - 3.6)) ** 2 + (dz / (rz - 3.4)) ** 2 < 1.0) continue;

        // Wide open front exposing chest beneath iron chain clasp
        if (dz > 3 && y < 27 && Math.abs(dx) < 8.0 + f * 5.0) continue;
        if (y < 14 && jagged < -0.25) continue;

        const isTip = y <= 16 && jagged > 0.35;
        const isHideInner = dz < 0 && y < 20 && Math.abs(dx) < 10;
        stamp(x, y, z, isTip ? cTips(x, y, z) : (isHideInner ? cHide(x, y, z) : (jagged > 0.2 ? cPelt(x, y, z) : cPeltDk(x, y, z))), isHideInner ? 3 : 1);
      }
    }
  }

  // Heavy forged iron chain-clasp & shoulder rings welded across upper sternum
  for (let dx = -9; dx <= 9; dx += 1) {
    const dip = Math.round((1 - (dx / 9) ** 2) * -3);
    const cy = 29 + dip;
    const czPos = cz + 14.2 - Math.abs(dx) * 0.22;
    stamp(cx + dx, cy, czPos, cIron(cx + dx, cy, czPos), 2);
    stamp(cx + dx, cy + 1, czPos, cIron(cx + dx, cy + 1, czPos), 2);
  }

  const handle = buildCraftAssetHandle(FUR_CLOAK_ID, g, {
    lodLevel: lod,
    id: FUR_CLOAK_ID,
    entryId: FUR_CLOAK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: L4_M,
    clearanceM: L4_M,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: CLOTH_PARTS,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: F_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
