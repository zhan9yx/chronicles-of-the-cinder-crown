/**
 * @file src/content/packs/wardrobe/wave15a_v2/c8_end_gear_abyssjaw_lanternwhale.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Abyssjaw Lanternwhale Mantle.
 * Endgame deep-sea leviathan manta-wing cloak in abyssal navy hide with wide sweeping pectoral fins,
 * dorsal bone ridge, asymmetric overhanging bioluminescent angler-lantern lure, and hoisted clothParts.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ABYSS_ID = 'c8_end_gear_abyssjaw_lanternwhale';
const STEP = 0.01;
const GAP = 0.064;
const ABYSS_MATS = Object.freeze(['scale', 'emissive_rune', 'bone', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const ABYSS_CLOTH = Object.freeze([Object.freeze({
  id: 'abyssjaw_fluke_mantle',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  anchorOffset: Object.freeze([0, 0.01, -0.10]),
  widthM: 0.56,
  heightM: 0.54,
  pinnedEdge: 'top',
  gridSize: Object.freeze([9, 10]),
  thicknessM: 0.018,
  minClearanceM: 0.060,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.72,
  damping: 0.28,
  windDrag: 0.36,
  materialId: 'leather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ABYSS_ID,
  entryId: ABYSS_ID,
  label: 'Abyssjaw Lanternwhale Mantle',
  labelZh: '渊颌灯鲸海兽披氅',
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
  voxelSizeMeters: STEP,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_collar', 'front_open', 'fluke_hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: ABYSS_CLOTH,
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function abyssPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const deep = normalizeHexNumber(dp.primary, 0x162438);
  const belly = normalizeHexNumber(dp.secondary, 0x2c4a64);
  const lure = normalizeHexNumber(dp.accent, 0x3ef0e0);
  const bone = normalizeHexNumber(dp.metal, 0xded6c0);
  return {
    primary: hexNumberToString(deep),
    secondary: hexNumberToString(belly),
    accent: hexNumberToString(lure),
    metal: hexNumberToString(bone),
    leather: hexNumberToString(0x1f2a36),
    raw: { deep, deepHi: scaleLinearHex(deep, 1.48), belly, lure, bone },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = abyssPalette(cfg);
  const vg = new VoxelCraftGrid(70, 66, 48, { voxelSizeMeters: STEP, materialKeys: ABYSS_MATS });

  const cDeep = makeScaledPaint('scale', pal.raw.deep, STEP, { blendBase: 0.36 });
  const cDeepHi = makeScaledPaint('scale', pal.raw.deepHi, STEP, { blendBase: 0.34 });
  const cBelly = makeScaledPaint('timber', pal.raw.belly, STEP, { blendBase: 0.40 });
  const cLure = makeScaledPaint('glaze', pal.raw.lure, STEP, { blendBase: 0.20 });
  const cBone = makeScaledPaint('glaze', pal.raw.bone, STEP, { blendBase: 0.28 });

  const cx = 35;
  const cz = 26;

  // Wide manta-fin leviathan mantle: broadest across upper-mid back (pectoral fins), tapering into forked whale fluke tail
  for (let y = 6; y <= 52; y += 1) {
    const f = (52 - y) / 46;
    const finSpread = 20.0 + Math.sin(f * Math.PI * 0.9) * 12.5;
    const backCurve = 12.5 + Math.sin(f * Math.PI * 0.75) * 7.5;
    for (let dx = -32; dx <= 32; dx += 1) {
      if (Math.abs(dx) > finSpread) continue;
      const u = dx / finSpread;
      // Deep fluke notch in center bottom
      const notch = Math.max(0, 10 - Math.abs(dx) * 0.8);
      if (y < 6 + notch) continue;

      const zArc = -Math.sqrt(Math.max(0.02, 1 - u * u)) * backCurve;
      const dorsalKeel = Math.abs(dx) <= 2 ? -3.4 * Math.sin(f * Math.PI) : 0;
      for (let d = 0; d < 3; d += 1) {
        const px = cx + dx;
        const pz = Math.round(cz + zArc + dorsalKeel + d);
        if (px < 2 || px >= 68 || pz < 2 || pz >= 46) continue;

        const isLantern = (Math.abs(Math.abs(dx) - 11) <= 1.5 || Math.abs(Math.abs(dx) - 21) <= 1.5) && (y % 8 === 0 || y % 8 === 1);
        const isDorsalBone = Math.abs(dx) <= 2 && d === 0 && (y % 5 < 3);
        const isFlukeRim = y <= 9 + notch || Math.abs(u) > 0.90;
        const isBelly = d === 2;

        if (isLantern) {
          vg.set(px, y, pz, cLure(px, y, pz), 2);
        } else if (isDorsalBone) {
          vg.set(px, y, pz, cBone(px, y, pz), 3);
        } else if (isBelly) {
          vg.set(px, y, pz, cBelly(px, y, pz), 4);
        } else {
          vg.set(px, y, pz, isFlukeRim ? cDeepHi(px, y, pz) : cDeep(px, y, pz), 1);
        }
      }
    }
  }

  // Bone-jaw throat collar ring wrapping front neck (y=46..52)
  const collarSteps = Math.ceil((2 * Math.PI * 19) / 0.35);
  for (let y = 46; y <= 52; y += 1) {
    for (let i = 0; i < collarSteps; i += 1) {
      const a = (i / collarSteps) * Math.PI * 2;
      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(cx + Math.cos(a) * (18.5 - w));
        const pz = Math.round(cz + Math.sin(a) * (13.4 - w));
        if (px < 2 || px >= 68 || pz < 2 || pz >= 46) continue;
        const isTooth = Math.sin(a) > 0.55 && (px % 4 === 0);
        vg.set(px, y, pz, isTooth ? cBone(px, y, pz) : cDeep(px, y, pz), isTooth ? 3 : 1);
      }
    }
  }

  // Single dramatic asymmetric overhanging angler-whale bioluminescent lantern stalk curving forward over right shoulder
  for (let s = 0; s <= 20; s += 1) {
    const t = s / 20;
    const lx = Math.round(cx + 14 + Math.sin(t * Math.PI * 0.65) * 6.5);
    const ly = Math.round(50 + Math.sin(t * Math.PI * 0.85) * 12.5);
    const lz = Math.round(cz - 6 + t * 20.0);
    const bulb = t > 0.82 ? 3.2 : 1.6;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          if (Math.hypot(dx, dy, dz) > bulb) continue;
          const px = lx + dx;
          const py = ly + dy;
          const pz = lz + dz;
          if (px >= 2 && px < 68 && py >= 2 && py < 64 && pz >= 2 && pz < 46) {
            vg.set(px, py, pz, t > 0.80 ? cLure(px, py, pz) : cBone(px, py, pz), t > 0.80 ? 2 : 3);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(ABYSS_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: ABYSS_ID,
    entryId: ABYSS_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'scale',
    clothParts: ABYSS_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ABYSS_CLOTH,
    materialKeys: ABYSS_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
