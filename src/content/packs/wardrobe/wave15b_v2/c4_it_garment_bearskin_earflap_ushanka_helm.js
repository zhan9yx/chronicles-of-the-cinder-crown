/**
 * @file src/content/packs/wardrobe/wave15b_v2/c4_it_garment_bearskin_earflap_ushanka_helm.js
 * Wave-15B V2 Handcrafted Headwear (G-OPT1, L3): Bearskin Earflap Ushanka Helm.
 * Ironthorn Frostpass iron-domed winter garrison helm with plush brown bearskin visor cuff, long earflaps, and brass badge.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HELM_ID = 'c4_it_garment_bearskin_earflap_ushanka_helm';
const STEP = 0.01;
const OFF_M = 0.032;
const MAT_KEYS = Object.freeze(['fur', 'forged_metal', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HELM_ID,
  entryId: HELM_ID,
  label: 'Bearskin Earflap Ushanka Helm',
  labelZh: '霜熊皮护耳铁顶御寒军帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/ironthorn_frostpass_garrison/frostpassSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const bear = normalizeHexNumber(dp.primary, 0x5c3e2b);
  const iron = normalizeHexNumber(dp.metal ?? dp.secondary, 0x4b535c);
  const brass = normalizeHexNumber(dp.accent, 0xcba047);
  const strap = normalizeHexNumber(dp.leather, 0x3b2619);

  const pal = {
    primary: hexNumberToString(bear),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(strap),
  };

  // Clears 1.14 headRx=0.1034m, headRz=0.1132m -> outer rx >= 13v, rz >= 14v; hollow lower interior
  const vg = new VoxelCraftGrid(34, 34, 34, { voxelSizeMeters: STEP, materialKeys: MAT_KEYS });
  const cBear = makeScaledPaint('fur', bear, STEP, { blendBase: 0.42 });
  const cBearD = makeScaledPaint('fur', scaleLinearHex(bear, 0.65), STEP, { blendBase: 0.46 });
  const cBearHi = makeScaledPaint('fur', scaleLinearHex(bear, 1.28), STEP, { blendBase: 0.38 });
  const cIron = makeScaledPaint('metal', iron, STEP, { blendBase: 0.26 });
  const cBrass = makeScaledPaint('metal', brass, STEP, { blendBase: 0.22 });
  const cStrap = makeScaledPaint('timber', strap, STEP, { blendBase: 0.42 });

  const cx = 17;
  const cz = 17;

  // Closed riveted iron crown dome (y=18..30) with hollow lower head interior
  for (let y = 18; y <= 30; y += 1) {
    const f = (y - 18) / 12;
    const rx = 12.2 * Math.sqrt(Math.max(0.02, 1 - f * f * 0.94));
    const rz = 13.0 * Math.sqrt(Math.max(0.02, 1 - f * f * 0.94));
    for (let z = 2; z <= 31; z += 1) {
      for (let x = 2; x <= 31; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / Math.max(1.2, rx)) ** 2 + (dz / Math.max(1.2, rz)) ** 2;
        const inn = (dx / Math.max(0.5, rx - 2.2)) ** 2 + (dz / Math.max(0.5, rz - 2.2)) ** 2;
        if (out > 1.0) continue;
        if (y < 28 && inn < 1.0) continue;
        const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        const isFinial = y >= 29 && dx * dx + dz * dz <= 4;
        vg.set(x, y, z, isFinial ? cBrass(x, y, z) : (isRib ? cStrap(x, y, z) : cIron(x, y, z)), isFinial ? 4 : isRib ? 3 : 2);
      }
    }
  }

  // Thick plush bearskin fur headband & upturned front visor cuff (y=13..22)
  for (let y = 13; y <= 22; y += 1) {
    const isUpperVisor = y >= 19;
    const rx = 13.8;
    const rz = 14.4;
    for (let z = 1; z <= 32; z += 1) {
      for (let x = 1; x <= 32; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (isUpperVisor && dz < 4.5) continue;
        const shaggy = Math.sin(x * 1.1 + y * 0.9) * 0.65 + Math.cos(z * 1.0) * 0.5;
        const rxe = rx + shaggy;
        const rze = rz + shaggy + (dz > 6 ? 1.0 : 0);
        const out = (dx / rxe) ** 2 + (dz / rze) ** 2;
        const inn = (dx / (rx - 3.2)) ** 2 + (dz / (rz - 3.2)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        const isBadge = dz > 11 && Math.abs(dx) <= 2 && y >= 17 && y <= 20;
        const col = isBadge ? cBrass(x, y, z) : (shaggy > 0.35 ? cBearHi(x, y, z) : (shaggy < -0.25 ? cBearD(x, y, z) : cBear(x, y, z)));
        vg.set(x, y, z, col, isBadge ? 4 : 1);
      }
    }
  }

  // Long hanging bearskin earflaps flanking left & right temples (y=3..14) with leather chin-tie tabs
  for (const side of [-1, 1]) {
    for (let y = 3; y <= 14; y += 1) {
      const f = (14 - y) / 11;
      const halfZ = 5.2 - f * 1.4;
      for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz += 1) {
        if (y === 3 && Math.abs(dz) > 2) continue;
        for (let t = 0; t < 3; t += 1) {
          const px = Math.round(cx + side * (12.4 + t * 0.85 - f * 0.5));
          const pz = Math.round(cz - 0.5 + dz);
          if (px >= 1 && px < 33 && pz >= 1 && pz < 33) {
            const isTie = y <= 5 && Math.abs(dz) <= 1 && t === 0;
            vg.set(px, y, pz, isTie ? cStrap(px, y, pz) : (t === 2 ? cBearHi(px, y, pz) : cBear(px, y, pz)), isTie ? 3 : 1);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(HELM_ID, vg, {
    lodLevel: lod,
    id: HELM_ID,
    entryId: HELM_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT1',
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
