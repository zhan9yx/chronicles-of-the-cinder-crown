/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_tigershark_volt_kiltskirt.js
 * Wave-17A V2 Handcrafted Lower Outfit (G-OPT12, L2): Voltfin Tigershark Battle-Kilt.
 * Four-panel split battle-kilt cut from tiger-striped slate sharkskin, banded with brass
 * rivets and luminous cyan conductive dorsal fin spines.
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

const KILT_ID = 'c11_mhg_tigershark_volt_kiltskirt';
const G_STEP = 0.01;
const G_OFF = 0.025;
const SHARK_MATS = Object.freeze(['scale', 'leather', 'crystal', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: KILT_ID,
  entryId: KILT_ID,
  label: 'Voltfin Tigershark Battle-Kilt',
  labelZh: '虎纹鲨皮战裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: G_OFF,
  clearanceM: G_OFF,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: G_STEP,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sharkColors(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const skin = normalizeHexNumber(s.primary, 0x3b5064);
  const stripe = normalizeHexNumber(s.secondary, 0x1c252f);
  const volt = normalizeHexNumber(s.accent, 0x4ae0f2);
  const brass = normalizeHexNumber(s.metal, 0xc49c48);
  const hide = normalizeHexNumber(s.leather, 0x2f353d);
  return {
    primary: hexNumberToString(skin),
    secondary: hexNumberToString(stripe),
    accent: hexNumberToString(volt),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    c: { skin, skinD: scaleLinearHex(skin, 0.65), stripe, volt, brass, hide },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = sharkColors(cfg);
  const vg = new VoxelCraftGrid(58, 44, 46, { voxelSizeMeters: G_STEP, materialKeys: SHARK_MATS });

  const pSkin = makeScaledPaint('scale', pal.c.skin, G_STEP, { blendBase: 0.34 });
  const pSkinD = makeScaledPaint('scale', pal.c.skinD, G_STEP, { blendBase: 0.40 });
  const pStripe = makeScaledPaint('scale', pal.c.stripe, G_STEP, { blendBase: 0.42 });
  const pVolt = makeScaledPaint('glaze', pal.c.volt, G_STEP, { blendBase: 0.16 });
  const pBrass = makeScaledPaint('metal', pal.c.brass, G_STEP, { blendBase: 0.22 });
  const pHide = makeScaledPaint('timber', pal.c.hide, G_STEP, { blendBase: 0.44 });

  const cx = 29;
  const cz = 23;
  const emit = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 42 && iz >= 2 && iz < 44) vg.set(ix, iy, iz, col, m);
  };

  // Four-panel split tiger-shark battle-kilt (y=4..38) with wide side & subtle front/back slits
  for (let y = 4; y <= 38; y += 1) {
    const isBelt = y >= 32;
    const f = isBelt ? 0 : (32 - y) / 28;
    const rx = 17.8 + f * 6.2;
    const rz = 13.4 + f * 4.4;
    const nA = Math.ceil((2 * Math.PI * (rx + 1.5)) / 0.35);

    for (let i = 0; i < nA; i += 1) {
      const a = (i / nA) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);

      // Required generous lateral splits (y=4..22 => 64% of skirt height)
      if (!isBelt && y <= 22 && Math.abs(sa) <= 0.38) continue;
      // Shorter diagonal shark-fin notch at front/back center
      if (!isBelt && y <= 14 && Math.abs(ca) <= 0.18) continue;

      for (let t = 0; t <= 2.1; t += 0.65) {
        const px = cx + ca * (rx - t);
        const pz = cz + sa * (rz - t);
        if (isBelt) {
          const buckle = sa > 0.85 && Math.abs(ca) < 0.22 && y >= 33 && y <= 37;
          const voltLine = y === 35 && Math.abs(ca) > 0.28;
          if (buckle) {
            emit(px, y, pz, pBrass(px, y, pz), 4);
          } else if (voltLine) {
            emit(px, y, pz, pVolt(px, y, pz), 3);
          } else {
            emit(px, y, pz, pHide(px, y, pz), 2);
          }
          continue;
        }
        // Angled dark tiger-shark stripes
        const tiger = Math.sin(y * 0.62 + a * 6.0) > 0.35;
        const hemTrim = y <= 6;
        if (hemTrim) {
          emit(px, y, pz, pBrass(px, y, pz), 4);
        } else if (tiger) {
          emit(px, y, pz, pStripe(px, y, pz), 1);
        } else {
          emit(px, y, pz, sa < -0.25 ? pSkinD(px, y, pz) : pSkin(px, y, pz), 1);
        }
      }
    }
  }

  // Luminous cyan conductive fin-spine ribs mounted on outer hip plates
  for (const side of [-1, 1]) {
    for (const angOff of [-0.62, 0.62]) {
      const baseA = (side === 1 ? 0 : Math.PI) + angOff;
      for (let y = 10; y <= 31; y += 1) {
        const f = (32 - y) / 28;
        const px = cx + Math.cos(baseA) * (18.4 + f * 6.2);
        const pz = cz + Math.sin(baseA) * (13.9 + f * 4.4);
        emit(px, y, pz, y % 4 === 0 ? pBrass(px, y, pz) : pVolt(px, y, pz), y % 4 === 0 ? 4 : 3);
      }
    }
  }

  const handle = buildCraftAssetHandle(KILT_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: KILT_ID,
    entryId: KILT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: G_OFF,
    clearanceM: G_OFF,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: G_STEP },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: SHARK_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: G_STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: G_STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
