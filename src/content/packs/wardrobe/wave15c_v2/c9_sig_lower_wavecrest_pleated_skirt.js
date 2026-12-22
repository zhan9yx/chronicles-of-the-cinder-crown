/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_lower_wavecrest_pleated_skirt.js
 * Wave-15C V2 Handcrafted Lower Outfit (G-OPT12, L2): Wavecrest Pleated Skirt.
 * High-low asymmetric ocean-wave pleated silk skirt with shorter sculpted front apron,
 * sweeping rear surf-foam train, diagonal pearl-clasp hip sash, and wide lateral slits.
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

const WAVE_ID = 'c9_sig_lower_wavecrest_pleated_skirt';
const STEP = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['silk', 'fabric', 'glaze', 'forged_metal']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WAVE_ID,
  entryId: WAVE_ID,
  label: 'Wavecrest Pleated Skirt',
  labelZh: '浪冠百褶长裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function oceanPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cerulean = normalizeHexNumber(s.primary, 0x1c5d8c);
  const seafoam = normalizeHexNumber(s.secondary, 0x72d4c8);
  const surfWhite = normalizeHexNumber(s.accent, 0xe8f5f7);
  const silver = normalizeHexNumber(s.metal, 0xcad6e0);
  return {
    primary: hexNumberToString(cerulean),
    secondary: hexNumberToString(seafoam),
    accent: hexNumberToString(surfWhite),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(scaleLinearHex(cerulean, 0.52)),
    v: { cerulean, deepSea: scaleLinearHex(cerulean, 0.52), seafoam, surfWhite, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = oceanPalette(o);

  const vg = new VoxelCraftGrid(66, 52, 62, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cCer = makeScaledPaint('silk', pal.v.cerulean, STEP, { blendBase: 0.40 });
  const cDeep = makeScaledPaint('silk', pal.v.deepSea, STEP, { blendBase: 0.46 });
  const cFoam = makeScaledPaint('glaze', pal.v.seafoam, STEP, { blendBase: 0.30 });
  const cSurf = makeScaledPaint('glaze', pal.v.surfWhite, STEP, { blendBase: 0.22 });
  const cSilv = makeScaledPaint('metal', pal.v.silver, STEP, { blendBase: 0.24 });

  const cx = 33;
  const cz = 34;

  // High-low ocean-wave split skirt (y=4..46) with wide open lateral slits aligned across Z midpoint
  for (let y = 4; y <= 46; y += 1) {
    const isWaist = y >= 41;
    const f = Math.max(0, (41 - y) / 37);
    const rxBase = 19.6 + f * 8.4;
    const rzFront = 15.0 + f * 3.8;
    const rzBack = 15.6 + (f ** 1.1) * 13.5;

    for (let z = Math.floor(cz - rzBack - 3); z <= Math.ceil(cz + rzFront + 3); z += 1) {
      for (let x = Math.floor(cx - rxBase - 3); x <= Math.ceil(cx + rxBase + 3); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const pleat = isWaist ? 0 : Math.sin(ang * 14) * (1.25 * (0.3 + 0.7 * f));
        const rx = rxBase + pleat;
        const rzUse = (dz < 0 ? rzBack : rzFront) + pleat * 0.7;
        const wall = isWaist ? 2.6 : 2.1;

        const qo = (dx / rx) ** 2 + (dz / rzUse) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rzUse - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        const hemFloor = dz > 0
          ? 16 + Math.round(Math.sin(ang * 3) * 2.0)
          : 4 + Math.round((1 - Math.abs(dz) / Math.max(1, rzBack)) * 5.0);
        if (y < hemFloor) continue;

        // Wide open lateral G-OPT12 slits spanning y=4..32 across both pelvis & bbox Z midpoints
        if (y <= 32 && dz >= -11.5 && dz <= 6.5) continue;

        const isDiagSash = y >= 34 && y <= 42 && Math.abs((y - 38) - dx * 0.16) <= 2.2;
        const isSurfCrest = y <= hemFloor + 2;
        const isFoamBand = y <= hemFloor + 6 && y > hemFloor + 2;

        if (isWaist) {
          const pearl = dz > 6 && Math.abs(dx) <= 2.4;
          vg.set(x, y, z, pearl ? cSurf(x, y, z) : cSilv(x, y, z), pearl ? 3 : 4);
        } else if (isDiagSash) {
          vg.set(x, y, z, cFoam(x, y, z), 2);
        } else if (isSurfCrest) {
          vg.set(x, y, z, cSurf(x, y, z), 3);
        } else if (isFoamBand) {
          vg.set(x, y, z, cFoam(x, y, z), 3);
        } else {
          vg.set(x, y, z, pleat < 0 ? cDeep(x, y, z) : cCer(x, y, z), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(WAVE_ID, vg, {
    lodLevel: lod,
    id: WAVE_ID,
    entryId: WAVE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
