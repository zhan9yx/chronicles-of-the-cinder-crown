/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_cloak_rainproof_oilskin.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Rainproof Oilskin Cloak.
 * Waxed ochre-amber oilskin storm cloak with raised peaked rain hood, teal storm-flap shoulder yoke, and brass toggles.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const OILSKIN_ID = 'c7_cloth_cloak_rainproof_oilskin';
const RES = 0.01;
const OFF = 0.064;
const MAT_KEYS = Object.freeze(['leather', 'fabric', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const OILSKIN_CLOTH = Object.freeze([
  Object.freeze({
    id: 'oilskin_rain_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.01, -0.09]),
    widthM: 0.48,
    heightM: 0.56,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.014,
    minClearanceM: 0.056,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.78,
    damping: 0.28,
    windDrag: 0.32,
    materialId: 'leather',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: OILSKIN_ID,
  entryId: OILSKIN_ID,
  label: 'Rainproof Oilskin Cloak',
  labelZh: '防雨油布斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: RES,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: OILSKIN_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const ochre = normalizeHexNumber(dp.primary, 0x8b6e38);
  const teal = normalizeHexNumber(dp.secondary, 0x2f4d52);
  const brass = normalizeHexNumber(dp.metal ?? dp.accent, 0xd4a84b);

  const pal = {
    primary: hexNumberToString(ochre),
    secondary: hexNumberToString(teal),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(scaleLinearHex(ochre, 0.72)),
  };

  const g = new VoxelCraftGrid(60, 76, 44, { voxelSizeMeters: RES, materialKeys: MAT_KEYS });
  const cWax = makeScaledPaint('glaze', ochre, RES, { blendBase: 0.42 });
  const cWaxD = makeScaledPaint('glaze', scaleLinearHex(ochre, 0.68), RES, { blendBase: 0.45 });
  const cTeal = makeScaledPaint('silk', teal, RES, { blendBase: 0.42 });
  const cTealD = makeScaledPaint('silk', scaleLinearHex(teal, 0.7), RES, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', brass, RES, { blendBase: 0.24 });

  const cx = 30;
  const cz = 22;

  // Main rainproof oilskin body (y=6..52) with welded seam ribs
  for (let y = 6; y <= 52; y += 1) {
    const f = (52 - y) / 46;
    const rx = 18.5 + f * 8.2;
    const rz = 13.0 + f * 5.4;
    for (let z = 3; z <= 39; z += 1) {
      for (let x = 2; x <= 57; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 5.0 && Math.abs(dx) < 8.5) continue;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        const isSeam = (Math.abs(dx) % 10 === 0) || y <= 8;
        const isToggle = dz > 4 && Math.abs(Math.abs(dx) - 9.0) <= 1.2 && (y === 44 || y === 36 || y === 28);
        if (isToggle) {
          g.set(x, y, z, cBrass(x, y, z), 3);
        } else if (isSeam) {
          g.set(x, y, z, cTealD(x, y, z), 2);
        } else {
          g.set(x, y, z, dz < 0 ? cWaxD(x, y, z) : cWax(x, y, z), 1);
        }
      }
    }
  }

  // Broad overlapping storm-flap rain capelet over shoulders (y=40..55)
  for (let y = 40; y <= 55; y += 1) {
    const f = (55 - y) / 15;
    const rx = 15.0 + f * 12.0;
    const rz = 11.8 + f * 5.2;
    for (let z = 3; z <= 40; z += 1) {
      for (let x = 2; x <= 57; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 7.5 && y < 48 && Math.abs(dx) < 5.5) continue;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;
        const isRim = y === 40 || y === 41;
        g.set(x, y, z, isRim ? cWax(x, y, z) : cTeal(x, y, z), isRim ? 1 : 2);
      }
    }
  }

  // Raised peaked storm hood arching over back of head (y=54..73)
  for (let y = 54; y <= 73; y += 1) {
    const hf = (y - 54) / 19;
    const hRx = 11.8 * (1 - Math.pow(hf, 1.5) * 0.85);
    const hRz = 11.2 * (1 - Math.pow(hf, 1.8) * 0.72);
    const zShift = -hf * 4.2;
    const maxR = Math.max(2, hRx, hRz);
    const steps = Math.ceil((Math.PI * 1.65) / (0.35 / maxR));
    for (let i = 0; i <= steps; i += 1) {
      const th = Math.PI * 0.68 + (i / steps) * Math.PI * 1.64;
      for (let dr = 0; dr <= 2; dr += 1) {
        const px = Math.round(cx + Math.cos(th) * Math.max(0.5, hRx - dr * 0.75));
        const pz = Math.round(cz + zShift + Math.sin(th) * Math.max(0.5, hRz - dr * 0.75));
        if (px >= 2 && px < 58 && pz >= 2 && pz < 42) {
          const isBrim = i <= 3 || i >= steps - 3;
          g.set(px, y, pz, isBrim ? cTeal(px, y, pz) : cWax(px, y, pz), isBrim ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(OILSKIN_ID, g, {
    lodLevel: lod,
    id: OILSKIN_ID,
    entryId: OILSKIN_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'leather',
    clothParts: OILSKIN_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });

  return {
    ...handle,
    grid: g,
    clothParts: OILSKIN_CLOTH,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
