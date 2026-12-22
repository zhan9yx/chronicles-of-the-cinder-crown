/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_cloak_ironclasp_travel.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Ironclasp Travel Cloak.
 * Forest-bark rugged traveler's cloak with reinforced saddle-leather shoulder yoke,
 * forged twin-ring iron chain clasp, stitched wind-swept hem, and hoisted 16-field clothParts.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TRV_ID = 'c6_rc_cloak_ironclasp_travel';
const STEP = 0.01;
const OFF_M = 0.064;
const TRV_MATS = Object.freeze(['fabric', 'leather', 'iron']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const TRV_CLOTH = Object.freeze([Object.freeze({
  id: 'ironclasp_travel_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.095]),
  widthM: 0.48,
  heightM: 0.58,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.014,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.68,
  damping: 0.26,
  windDrag: 0.38,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TRV_ID,
  entryId: TRV_ID,
  label: 'Ironclasp Travel Cloak',
  labelZh: '铁扣旅人披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: TRV_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function travelSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const moss = normalizeHexNumber(s.primary, 0x354d38);
  const saddle = normalizeHexNumber(s.leather, 0x5c3b24);
  const iron = normalizeHexNumber(s.metal, 0x626a74);
  const lining = normalizeHexNumber(s.secondary, 0x7a6a54);
  return {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(lining),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(saddle),
    raw: { moss, mossDk: scaleLinearHex(moss, 0.70), saddle, iron, lining },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = travelSwatches(cfg);
  const g = new VoxelCraftGrid(58, 64, 44, { voxelSizeMeters: STEP, materialKeys: TRV_MATS });

  const cMoss = makeScaledPaint('silk', pal.raw.moss, STEP, { blendBase: 0.44 });
  const cMossDk = makeScaledPaint('silk', pal.raw.mossDk, STEP, { blendBase: 0.46 });
  const cSad = makeScaledPaint('timber', pal.raw.saddle, STEP, { blendBase: 0.42 });
  const cIron = makeScaledPaint('metal', pal.raw.iron, STEP, { blendBase: 0.28 });
  const cLin = makeScaledPaint('silk', pal.raw.lining, STEP, { blendBase: 0.42 });

  const ox = 29;
  const oz = 23;

  // Sweeping road-cloak with asymmetric wind-blown right-side fold (y=5..58)
  for (let y = 5; y <= 58; y += 1) {
    const f = (58 - y) / 53;
    const isYoke = y >= 47;
    const rx = isYoke ? 18.8 + (58 - y) * 0.25 : 17.5 + f * 9.5;
    const rz = isYoke ? 14.0 : 12.6 + f * 5.8;
    const steps = Math.ceil((2 * Math.PI * rx) / 0.35);

    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      if (!isYoke && sa > 0.22) continue;
      // Subtle wind drift sweeping cloak gently toward -X at bottom
      const windX = -Math.pow(f, 1.4) * 3.0;
      const fold = Math.sin(a * 6 + f * 1.5) * (f * 1.1);
      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(ox + windX + ca * (rx + fold - w));
        const pz = Math.round(oz + sa * (rz + fold - w));
        if (px < 2 || px >= 56 || pz < 2 || pz >= 42) continue;

        const isClasp = isYoke && sa > 0.72 && y >= 50 && y <= 54 && Math.abs(px - ox) <= 5;
        const isRing = isClasp && (Math.abs(Math.abs(px - ox) - 3) <= 1.2 || y === 52);
        const isPatch = y >= 10 && y <= 17 && px >= ox + 4 && px <= ox + 11 && sa < -0.5;
        const isHem = y <= 7;

        if (isRing) {
          g.set(px, y, pz, cIron(px, y, pz), 3);
        } else if (isYoke || isPatch) {
          g.set(px, y, pz, cSad(px, y, pz), 2);
        } else if (w === 1) {
          g.set(px, y, pz, cLin(px, y, pz), 1);
        } else {
          g.set(px, y, pz, isHem || fold < -0.2 ? cMossDk(px, y, pz) : cMoss(px, y, pz), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(TRV_ID, g, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: TRV_ID,
    entryId: TRV_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    clothParts: TRV_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: g,
    clothParts: TRV_CLOTH,
    materialKeys: TRV_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
