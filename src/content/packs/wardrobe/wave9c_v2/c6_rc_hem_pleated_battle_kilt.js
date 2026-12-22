/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hem_pleated_battle_kilt.js
 * Wave-9C V2 Handcrafted Lower Outfit (G-OPT12, L3): Pleated Battle Kilt.
 * Compact wide-flared above-the-knee box-pleat battle kilt with Opt-2 open side slits and brass-studded belt rim.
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

const KILT_ID = 'c6_rc_hem_pleated_battle_kilt';
const V_M = 0.01;
const L3_M = 0.036;
const K_MATS = Object.freeze(['fabric', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: KILT_ID,
  entryId: KILT_ID,
  label: 'Pleated Battle Kilt',
  labelZh: '百褶战裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['skirt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_M,
  clearanceM: L3_M,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: V_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function kiltPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const tartan = normalizeHexNumber(s.primary, 0x6e2426);
  const belt = normalizeHexNumber(s.leather, 0x3b261a);
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  return {
    primary: hexNumberToString(tartan),
    secondary: hexNumberToString(belt),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(belt),
    v: { tartan, tartanLo: scaleLinearHex(tartan, 0.58), belt, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = kiltPalette(o);

  // Shorter wide-flared battle kilt (y=4..32) clearly distinct from long robe skirt
  const g = new VoxelCraftGrid(64, 38, 52, { voxelSizeMeters: V_M, materialKeys: K_MATS });
  const cTartan = makeScaledPaint('silk', pal.v.tartan, V_M, { blendBase: 0.45 });
  const cTartanLo = makeScaledPaint('silk', pal.v.tartanLo, V_M, { blendBase: 0.50 });
  const cBelt = makeScaledPaint('timber', pal.v.belt, V_M, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.v.brass, V_M, { blendBase: 0.25 });

  const cx = 32;
  const cz = 26;
  const draw = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 62 && iy >= 2 && iy < 36 && iz >= 2 && iz < 50) g.set(ix, iy, iz, col, m);
  };

  for (let y = 4; y <= 31; y += 1) {
    const isBelt = y >= 25;
    const f = (25 - Math.min(25, y)) / 21;
    const rxBase = 18.8 + f * 9.8;
    const rzBase = 14.2 + f * 7.6;

    // Wave-19C: dense angular sampling (360 steps, dTheta*r <= 0.50 vox) removes all ragged hem holes
    for (let a = 0; a < 360; a += 1) {
      const ang = (a / 360) * Math.PI * 2;
      const pleatWave = isBelt ? 0 : Math.tanh(Math.sin(ang * 14) * 2.5) * 1.35;
      const rx = rxBase + pleatWave;
      const rz = rzBase + pleatWave;
      const dzTest = Math.sin(ang) * rz;
      // Wide open lateral Opt-2 slits spanning y=4..18 (~66% of pleated skirt panel)
      if (y <= 18 && Math.abs(dzTest) <= 4.6) continue;

      for (let t = 0; t <= 2; t += 1) {
        const px = cx + Math.cos(ang) * (rx - t * 0.9);
        const pz = cz + Math.sin(ang) * (rz - t * 0.9);
        if (isBelt) {
          const stud = t === 0 && y === 28 && (a % 24 === 0);
          draw(px, y, pz, stud ? cBrass(px, y, pz) : cBelt(px, y, pz), stud ? 3 : 2);
        } else {
          const isStripe = y <= 7 || (a % 48 < 8);
          draw(px, y, pz, pleatWave < 0 ? cTartanLo(px, y, pz) : (isStripe ? cBelt(px, y, pz) : cTartan(px, y, pz)), isStripe ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(KILT_ID, g, {
    lodLevel: lod,
    id: KILT_ID,
    entryId: KILT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['skirt'],
    layer: 3,
    shellOffsetMeters: L3_M,
    clearanceM: L3_M,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: K_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
