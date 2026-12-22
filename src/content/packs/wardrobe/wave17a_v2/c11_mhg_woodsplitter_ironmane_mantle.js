/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_woodsplitter_ironmane_mantle.js
 * Wave-17A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Woodsplitter Ironmane Shoulder Mantle.
 * Thick bristling charcoal-grey boar mane woven onto a heavy cowhide shoulder mantle,
 * flanked by short curved ivory boar-tusk shoulder clasps.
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

const MANE_ID = 'c11_mhg_woodsplitter_ironmane_mantle';
const CELL = 0.01;
const GAP = 0.058;
const BOAR_MATS = Object.freeze(['fur', 'leather', 'bone', 'iron']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const BOAR_CLOTH = Object.freeze([Object.freeze({
  id: 'ironmane_shoulder_drape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.105]),
  widthM: 0.54,
  heightM: 0.36,
  pinnedEdge: 'top',
  gridSize: Object.freeze([9, 8]),
  thicknessM: 0.018,
  minClearanceM: 0.054,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso']),
  stiffness: 0.78,
  damping: 0.30,
  windDrag: 0.25,
  materialId: 'fur',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MANE_ID,
  entryId: MANE_ID,
  label: 'Woodsplitter Ironmane Shoulder Mantle',
  labelZh: '裂木铁鬃披肩',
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
  voxelSizeMeters: CELL,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: BOAR_CLOTH,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function boarPalette(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const bristle = normalizeHexNumber(s.primary, 0x2f3136);
  const ash = normalizeHexNumber(s.secondary, 0x5c5f68);
  const hide = normalizeHexNumber(s.leather, 0x5a3b26);
  const tusk = normalizeHexNumber(s.accent, 0xe8dfc8);
  const iron = normalizeHexNumber(s.metal, 0x45494f);
  return {
    primary: hexNumberToString(bristle),
    secondary: hexNumberToString(ash),
    accent: hexNumberToString(tusk),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(hide),
    c: { bristle, bristleHi: ash, hide, hideDk: scaleLinearHex(hide, 0.62), tusk, iron },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = boarPalette(cfg);
  const vg = new VoxelCraftGrid(68, 44, 38, { voxelSizeMeters: CELL, materialKeys: BOAR_MATS });

  const pBris = makeScaledPaint('silk', pal.c.bristle, CELL, { blendBase: 0.42 });
  const pAsh = makeScaledPaint('silk', pal.c.bristleHi, CELL, { blendBase: 0.36 });
  const pHide = makeScaledPaint('timber', pal.c.hide, CELL, { blendBase: 0.44 });
  const pHideD = makeScaledPaint('timber', pal.c.hideDk, CELL, { blendBase: 0.48 });
  const pTusk = makeScaledPaint('glaze', pal.c.tusk, CELL, { blendBase: 0.22 });
  const pIron = makeScaledPaint('metal', pal.c.iron, CELL, { blendBase: 0.28 });

  const ox = 34;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 66 && iy >= 2 && iy < 42 && iz >= 2 && iz < 36) vg.set(ix, iy, iz, col, m);
  };

  // Compact heavy cowhide shoulder mantle with bristling spiked boar-mane rows (y=12..36)
  for (let y = 12; y <= 36; y += 1) {
    const u = (36 - y) / 24;
    const hw = 20.0 + Math.sin(u * Math.PI * 0.78) * 6.5;
    const backZ = 20.5 - u * 2.8;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const xn = dx / hw;
      const spikeCut = Math.abs(Math.sin(xn * Math.PI * 7.0)) * 4.2;
      if (y < 12 + spikeCut) continue;

      const ridge = Math.sin(xn * 20.0 + y * 0.45) > 0.25;
      const pzOuter = backZ + xn * xn * 7.2;
      const thick = 2.0 + (ridge ? 1.4 : 0);
      for (let d = 0; d <= thick; d += 0.7) {
        const px = ox + dx;
        const pz = pzOuter - d;
        if (y >= 33) {
          put(px, y, pz, dx % 4 === 0 ? pIron(px, y, pz) : pHide(px, y, pz), dx % 4 === 0 ? 4 : 2);
        } else if (d < 1.1) {
          put(px, y, pz, pHideD(px, y, pz), 2);
        } else {
          put(px, y, pz, ridge ? pAsh(px, y, pz) : pBris(px, y, pz), 1);
        }
      }
    }
  }

  // Paired short curved ivory boar tusks mounting from shoulder iron brackets
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 18; s += 1) {
      const f = s / 18;
      const tx = ox + side * (17.5 + f * 6.2);
      const ty = 32.0 + Math.pow(f, 1.35) * 6.5;
      const tz = 24.0 - f * 2.5;
      const rad = Math.max(0.75, 2.2 * (1 - f * 0.72));
      for (let oy = -1; oy <= 1; oy += 1) {
        for (let oz = -1; oz <= 1; oz += 1) {
          if (oy * oy + oz * oz <= rad * rad) {
            put(tx, ty + oy * 0.65, tz + oz * 0.65, s < 4 ? pIron(tx, ty, tz) : pTusk(tx, ty, tz), s < 4 ? 4 : 3);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MANE_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: MANE_ID,
    entryId: MANE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: BOAR_CLOTH,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: BOAR_MATS,
    dyePalette: pal,
    clothParts: BOAR_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
