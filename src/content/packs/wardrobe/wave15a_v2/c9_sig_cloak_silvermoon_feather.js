/**
 * @file src/content/packs/wardrobe/wave15a_v2/c9_sig_cloak_silvermoon_feather.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Silvermoon Feather Cloak.
 * Ceremonial pearl-white and starlight-silver swan-feather mantle with sweeping curved wing-crests,
 * sapphire crescent medallion clasp, and tapered moon-petal train.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MOON_ID = 'c9_sig_cloak_silvermoon_feather';
const U = 0.01;
const OFF_M = 0.064;
const MOON_MATS = Object.freeze(['feather', 'silk', 'metal', 'glaze']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const MOON_CLOTH = Object.freeze([Object.freeze({
  id: 'silvermoon_petal_train',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.01, -0.095]),
  widthM: 0.46,
  heightM: 0.62,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 11]),
  thicknessM: 0.013,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.60,
  damping: 0.22,
  windDrag: 0.46,
  materialId: 'feather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MOON_ID,
  entryId: MOON_ID,
  label: 'Silvermoon Feather Cloak',
  labelZh: '银月羽织礼仪披风',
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
  voxelSizeMeters: U,
  materialId: 'feather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_arc', 'front_open', 'petal_hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: MOON_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function moonPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const pearl = normalizeHexNumber(s.primary, 0xe2e6ee);
  const silver = normalizeHexNumber(s.metal, 0xb6c4d8);
  const sapphire = normalizeHexNumber(s.accent, 0x2c5698);
  const twilight = normalizeHexNumber(s.secondary, 0x5d6e92);
  return {
    primary: hexNumberToString(pearl),
    secondary: hexNumberToString(twilight),
    accent: hexNumberToString(sapphire),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x4a5264),
    raw: { pearl, pearlSh: scaleLinearHex(pearl, 0.80), silver, sapphire, twilight },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = moonPalette(o);
  const vg = new VoxelCraftGrid(58, 68, 44, { voxelSizeMeters: U, materialKeys: MOON_MATS });

  const cPearl = makeScaledPaint('feather', pal.raw.pearl, U, { blendBase: 0.34 });
  const cPearlSh = makeScaledPaint('silk', pal.raw.pearlSh, U, { blendBase: 0.38 });
  const cSilv = makeScaledPaint('metal', pal.raw.silver, U, { blendBase: 0.22 });
  const cSapph = makeScaledPaint('glaze', pal.raw.sapphire, U, { blendBase: 0.24 });
  const cTwil = makeScaledPaint('silk', pal.raw.twilight, U, { blendBase: 0.42 });

  const cx = 29;
  const cz = 23;

  // Tapered moon-petal ceremonial train: widens at mid-back, tapers to pointed lotus-petal tip at bottom
  for (let y = 4; y <= 56; y += 1) {
    const t = (56 - y) / 52;
    // Petal envelope: wide across upper/mid back, gracefully narrowing toward bottom point
    const halfSpan = 16.5 + t * 9.5;
    const backR = 12.2 + Math.sin(t * Math.PI * 0.85) * 6.2;
    for (let dx = -25; dx <= 25; dx += 1) {
      if (Math.abs(dx) > Math.max(2, halfSpan)) continue;
      const u = dx / Math.max(2, halfSpan);
      const zCurve = -Math.sqrt(Math.max(0.02, 1 - u * u)) * backR;
      const flute = Math.cos(u * Math.PI * 4) * 0.75;
      for (let d = 0; d < 3; d += 1) {
        const px = cx + dx;
        const pz = Math.round(cz + zCurve + flute + d);
        if (px < 2 || px >= 56 || pz < 2 || pz >= 42) continue;
        const isBorder = Math.abs(u) > 0.84 || y <= 8;
        const isCenterMoon = Math.abs(dx) <= 4 && y >= 22 && y <= 34 && Math.hypot(dx, y - 28) <= 4.2 && Math.hypot(dx - 1.8, y - 28) >= 2.8;
        const isLining = d === 1 && y < 44;
        if (isCenterMoon) {
          vg.set(px, y, pz, cSapph(px, y, pz), 4);
        } else if (isBorder) {
          vg.set(px, y, pz, cSilv(px, y, pz), 3);
        } else if (isLining) {
          vg.set(px, y, pz, cTwil(px, y, pz), 2);
        } else {
          vg.set(px, y, pz, (y + Math.abs(dx)) % 6 === 0 ? cPearlSh(px, y, pz) : cPearl(px, y, pz), 1);
        }
      }
    }
  }

  // Sweeping swan-wing shoulder collar & front sapphire medallion clasp (y=49..63)
  for (let y = 49; y <= 63; y += 1) {
    const f = (y - 49) / 14;
    const rx = 17.5 + Math.sin(f * Math.PI) * 2.2;
    const rz = 13.0 - f * 2.4;
    const steps = Math.ceil((2 * Math.PI * rx) / 0.35);
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const sa = Math.sin(a);
      const ca = Math.cos(a);
      if (y > 54 && sa > 0.25) continue;
      if (y > 58 && Math.abs(ca) < 0.30) continue; // Twin lateral wing-tips rising on left & right shoulders
      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(cx + ca * (rx - w));
        const pz = Math.round(cz + sa * (rz - w));
        if (px < 2 || px >= 56 || pz < 2 || pz >= 42) continue;
        const isGem = sa > 0.72 && y >= 50 && y <= 53 && Math.abs(px - cx) <= 2;
        const isBezel = sa > 0.68 && y >= 49 && y <= 54 && Math.abs(px - cx) <= 4;
        vg.set(px, y, pz, isGem ? cSapph(px, y, pz) : isBezel ? cSilv(px, y, pz) : cPearl(px, y, pz), isGem ? 4 : isBezel ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(MOON_ID, vg, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: MOON_ID,
    entryId: MOON_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'feather',
    clothParts: MOON_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: MOON_CLOTH,
    materialKeys: MOON_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
