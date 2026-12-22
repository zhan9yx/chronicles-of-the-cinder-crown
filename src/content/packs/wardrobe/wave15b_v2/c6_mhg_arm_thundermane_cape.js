/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_mhg_arm_thundermane_cape.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Thundermane Cape.
 * Storm-forged indigo beast-pelt mantle with bristling lightning-gold mane spikes and crackling cyan spine runes.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const THUNDER_ID = 'c6_mhg_arm_thundermane_cape';
const CELL = 0.01;
const OFF = 0.064;
const MAT_KEYS = Object.freeze(['fur', 'emissive_rune', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const THUNDER_CLOTH = Object.freeze([
  Object.freeze({
    id: 'thundermane_storm_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.0, -0.095]),
    widthM: 0.52,
    heightM: 0.56,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.02,
    minClearanceM: 0.06,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.72,
    damping: 0.24,
    windDrag: 0.4,
    materialId: 'fur',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: THUNDER_ID,
  entryId: THUNDER_ID,
  label: 'Thundermane Cape',
  labelZh: '雷鬃披风',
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
  voxelSizeMeters: CELL,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: THUNDER_CLOTH,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const storm = normalizeHexNumber(dp.primary, 0x263452);
  const maneGold = normalizeHexNumber(dp.secondary, 0xe3b838);
  const arcCyan = normalizeHexNumber(dp.accent, 0x5ce8ff);
  const strap = normalizeHexNumber(dp.leather, 0x302936);

  const pal = {
    primary: hexNumberToString(storm),
    secondary: hexNumberToString(maneGold),
    accent: hexNumberToString(arcCyan),
    metal: hexNumberToString(maneGold),
    leather: hexNumberToString(strap),
  };

  const vg = new VoxelCraftGrid(64, 68, 42, { voxelSizeMeters: CELL, materialKeys: MAT_KEYS });
  const cStorm = makeScaledPaint('fur', storm, CELL, { blendBase: 0.42 });
  const cStormD = makeScaledPaint('fur', scaleLinearHex(storm, 0.6), CELL, { blendBase: 0.46 });
  const cGold = makeScaledPaint('fur', maneGold, CELL, { blendBase: 0.34 });
  const cArc = makeScaledPaint('glaze', arcCyan, CELL, { blendBase: 0.2 });
  const cStrap = makeScaledPaint('timber', strap, CELL, { blendBase: 0.4 });

  const cx = 32;
  const cz = 22;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 62 && iy >= 2 && iy < 66 && iz >= 2 && iz < 40) vg.set(ix, iy, iz, col, m);
  };

  // Bolt-tailed storm-pelt cape body (y=6..52) with zig-zag lightning silhouette
  for (let y = 6; y <= 52; y += 1) {
    const f = (52 - y) / 46;
    const halfW = 20.0 + f * 5.0 - (y < 20 ? (20 - y) * 0.55 : 0);
    const zBack = cz - 10.0 - f * 5.0;
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const nx = dx / Math.max(1, halfW);
      // Twin lightning-bolt side notches
      const boltFloor = 6 + (Math.abs(nx) > 0.35 && Math.abs(nx) < 0.72 ? 8 : 0);
      if (y < boltFloor) continue;

      const zCurve = zBack + nx * nx * 8.5;
      // Zig-zag crackling cyan lightning vein down center spine
      const zigX = Math.sin(y * 0.45) * 3.5;
      for (let t = 0; t < 3; t += 1) {
        const px = cx + dx;
        const pz = zCurve - t * 0.9;
        const isBolt = Math.abs(dx - zigX) <= 1.3 && t === 0;
        const isGoldEdge = Math.abs(Math.abs(dx) - halfW) <= 1.8 || y <= boltFloor + 2;
        put(px, y, pz, isBolt ? cArc(px, y, pz) : (isGoldEdge ? cGold(px, y, pz) : (t === 2 ? cStormD(px, y, pz) : cStorm(px, y, pz))), isBolt ? 2 : 1);
      }
    }
  }

  // Bristling golden thunder-mane collar & radiating upward lightning-tuft spikes (y=47..63)
  for (let y = 47; y <= 63; y += 1) {
    const f = (y - 47) / 16;
    const rx = 24.0 - f * 6.0;
    const rz = 15.2 - f * 3.5;
    const steps = Math.ceil((Math.PI * 2) / (0.35 / rx));
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      if (sa > 0.55 && y > 53 && Math.abs(ca) < 0.4) continue;
      // High bristling triangular mane tufts around back & shoulders
      const spikeWave = Math.abs(Math.sin(th * 7));
      if (y > 55 && spikeWave < (y - 55) / 9) continue;
      const radOut = spikeWave * 3.2;
      for (let t = 0; t < 3; t += 1) {
        const px = cx + ca * (rx + radOut - t * 0.9);
        const pz = cz + sa * (rz + radOut * 0.7 - t * 0.9);
        const isTip = y >= 60 || (radOut > 2.6 && t === 0);
        const isClasp = sa > 0.7 && y >= 49 && y <= 53;
        put(px, y, pz, isClasp ? cStrap(px, y, pz) : (isTip ? cArc(px, y, pz) : cGold(px, y, pz)), isClasp ? 3 : isTip ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(THUNDER_ID, vg, {
    lodLevel: lod,
    id: THUNDER_ID,
    entryId: THUNDER_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'fur',
    clothParts: THUNDER_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: THUNDER_CLOTH,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
