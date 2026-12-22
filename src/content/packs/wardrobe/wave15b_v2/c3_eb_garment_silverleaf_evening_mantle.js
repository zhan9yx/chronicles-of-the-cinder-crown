/**
 * @file src/content/packs/wardrobe/wave15b_v2/c3_eb_garment_silverleaf_evening_mantle.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Silverleaf Evening Mantle.
 * Moon-emerald gossamer evening mantle with tiered leaf-petal shoulder capelet, crescent collar, and pointed train.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MANTLE_ID = 'c3_eb_garment_silverleaf_evening_mantle';
const RES = 0.01;
const OFF = 0.064;
const MAT_KEYS = Object.freeze(['silk', 'fabric', 'forged_metal', 'emissive_rune']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CLOTH_SPEC = Object.freeze([
  Object.freeze({
    id: 'silverleaf_evening_train',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.01, -0.085]),
    widthM: 0.46,
    heightM: 0.66,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 12]),
    thicknessM: 0.012,
    minClearanceM: 0.058,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.54,
    damping: 0.18,
    windDrag: 0.52,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MANTLE_ID,
  entryId: MANTLE_ID,
  label: 'Silverleaf Evening Mantle',
  labelZh: '翠环银叶织月披肩长披风',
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
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_SPEC,
  sourceRefPath: 'src/content/packs/cultures/concord_emerald_bough/emeraldBoughAssets.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const emerald = normalizeHexNumber(dp.primary, 0x1e5c45);
  const mist = normalizeHexNumber(dp.secondary, 0x4ca181);
  const silver = normalizeHexNumber(dp.metal ?? dp.accent, 0xd4e2e8);
  const moon = normalizeHexNumber(dp.accent, 0x9ef0d8);

  const pal = {
    primary: hexNumberToString(emerald),
    secondary: hexNumberToString(mist),
    accent: hexNumberToString(moon),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x1f362d),
  };

  const vg = new VoxelCraftGrid(56, 74, 40, { voxelSizeMeters: RES, materialKeys: MAT_KEYS });
  const cEm = makeScaledPaint('silk', emerald, RES, { blendBase: 0.42 });
  const cEmD = makeScaledPaint('silk', scaleLinearHex(emerald, 0.6), RES, { blendBase: 0.45 });
  const cMist = makeScaledPaint('silk', mist, RES, { blendBase: 0.36 });
  const cSilver = makeScaledPaint('metal', silver, RES, { blendBase: 0.22 });
  const cMoon = makeScaledPaint('glaze', moon, RES, { blendBase: 0.25 });

  const cx = 28;
  const cz = 22;

  // Pointed evening train draping gracefully down the back (y=4..60)
  for (let y = 4; y <= 60; y += 1) {
    const drop = (60 - y) / 56;
    // Taper to a dramatic diamond leaf-tip below y=18
    const halfSpanX = y >= 18 ? 16.5 + Math.sin(drop * Math.PI * 0.7) * 7.5 : 3.5 + ((y - 4) / 14) * 18.0;
    const zBack = cz - 9.5 - drop * 6.5;

    for (let dx = -Math.ceil(halfSpanX); dx <= Math.ceil(halfSpanX); dx += 1) {
      const nx = dx / Math.max(1, halfSpanX);
      const curveZ = zBack + nx * nx * (7.2 - drop * 2.5);
      const ripple = Math.sin(nx * Math.PI * 4) * (0.4 + drop * 0.8);
      for (let t = 0; t < 2; t += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(curveZ + ripple - t);
        if (px < 2 || px >= 54 || pz < 2 || pz >= 38) continue;
        const isEdge = Math.abs(Math.abs(dx) - halfSpanX) <= 1.4 || y <= 6;
        const isLeafVein = Math.abs(dx) <= 1 || Math.abs(Math.abs(dx) - ((60 - y) % 14)) <= 0.8;
        let col = t === 0 ? cEm(px, y, pz) : cEmD(px, y, pz);
        let mat = 1;
        if (isEdge) {
          col = cSilver(px, y, pz);
          mat = 3;
        } else if (isLeafVein && y > 10 && y < 56) {
          col = cMoon(px, y, pz);
          mat = 4;
        }
        vg.set(px, y, pz, col, mat);
      }
    }
  }

  // Tiered scalloped leaf-petal shoulder capelet (y=46..63) wrapping over shoulders to front clasp
  for (let y = 46; y <= 63; y += 1) {
    const f = (63 - y) / 17;
    const rx = 14.5 + f * 9.8;
    const rz = 11.5 + f * 3.8;
    for (let z = 5; z <= 35; z += 1) {
      for (let x = 3; x <= 53; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const petalWave = Math.abs(Math.sin(ang * 5)) * 2.2;
        const rxe = rx + petalWave;
        const rze = rz + petalWave * 0.7;
        const out = (dx / rxe) ** 2 + (dz / rze) ** 2;
        const inn = (dx / (rxe - 2.4)) ** 2 + (dz / (rze - 2.4)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;
        if (dz > 5.5 && y < 58 && Math.abs(dx) < 6.5) continue;

        const isClasp = dz > 8 && y >= 57 && y <= 61 && Math.abs(dx) <= 3.0;
        const isRim = y === 46 || y === 63;
        vg.set(x, y, z, isClasp ? cMoon(x, y, z) : (isRim ? cSilver(x, y, z) : cMist(x, y, z)), isClasp ? 4 : isRim ? 3 : 2);
      }
    }
  }

  // High crescent stand collar rising behind nape (y=63..70)
  for (let y = 63; y <= 70; y += 1) {
    const f = (y - 63) / 7;
    const rx = 11.2 + f * 2.6;
    const rz = 9.5 + f * 1.8;
    const steps = Math.ceil((Math.PI * 1.35) / (0.35 / rx));
    for (let i = 0; i <= steps; i += 1) {
      const th = Math.PI * 0.82 + (i / steps) * Math.PI * 1.36;
      for (let dr = 0; dr <= 1; dr += 1) {
        const px = Math.round(cx + Math.cos(th) * (rx + dr));
        const pz = Math.round(cz + Math.sin(th) * (rz + dr));
        if (px >= 2 && px < 54 && pz >= 2 && pz < 38) {
          vg.set(px, y, pz, y === 70 ? cSilver(px, y, pz) : cEm(px, y, pz), y === 70 ? 3 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MANTLE_ID, vg, {
    lodLevel: lod,
    id: MANTLE_ID,
    entryId: MANTLE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'silk',
    clothParts: CLOTH_SPEC,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: CLOTH_SPEC,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
