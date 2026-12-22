/**
 * @file src/content/packs/wardrobe/wave9c_v2/c5_wrd_lower_buckled_knee_riding_breeches.js
 * Wave-9C V2 Handcrafted Lower Outfit (G-OPT1, L2): Buckled Knee Riding Breeches.
 * Curved waist yoke, ballooned upper thighs tapering sharply to snug knee cuffs, twin brass calf buckles, closed gusset.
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

const BREECH_ID = 'c5_wrd_lower_buckled_knee_riding_breeches';
const V_UNIT = 0.01;
const OFF_M = 0.022;
const B_MATS = Object.freeze(['fabric', 'leather', 'brass']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BREECH_ID,
  entryId: BREECH_ID,
  label: 'Buckled Knee Riding Breeches',
  labelZh: '束扣及膝骑马裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R']),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['waist', 'knee.L', 'knee.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function breechPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const buff = normalizeHexNumber(d.primary, 0x8f7a5b);
  const strap = normalizeHexNumber(d.leather, 0x3f291c);
  const brass = normalizeHexNumber(d.metal, 0xd1a249);
  return {
    primary: hexNumberToString(buff),
    secondary: hexNumberToString(strap),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(strap),
    h: { buff, buffDk: scaleLinearHex(buff, 0.65), strap, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = breechPalette(o);

  // Shorter knee-length breeches (y=24..80) clearly distinct from full-length trousers
  const grid = new VoxelCraftGrid(52, 66, 42, { voxelSizeMeters: V_UNIT, materialKeys: B_MATS });
  const cBuff = makeScaledPaint('silk', pal.h.buff, V_UNIT, { blendBase: 0.44 });
  const cBuffDk = makeScaledPaint('silk', pal.h.buffDk, V_UNIT, { blendBase: 0.48 });
  const cStrap = makeScaledPaint('timber', pal.h.strap, V_UNIT, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.h.brass, V_UNIT, { blendBase: 0.25 });

  const cx = 26;
  const cz = 21;
  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 50 && iy >= 2 && iy < 64 && iz >= 2 && iz < 40) grid.set(ix, iy, iz, col, m);
  };

  // Curved pelvis yoke with belt loops transitioning smoothly to thigh join (y=39..58)
  for (let y = 39; y <= 58; y += 1) {
    const f = (y - 39) / 19;
    const swell = Math.sin(f * Math.PI) * 1.1;
    const rx = 18.4 + swell - f * 1.4;
    const rz = 14.2 + swell * 0.8 - f * 0.6;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;
        const loop = y >= 54 && Math.abs(dx) % 7 === 0;
        const fly = y >= 43 && y <= 55 && dz > rz - 3.2 && Math.abs(dx) <= 1.0;
        set(x, y, z, loop ? cStrap(x, y, z) : (fly ? cBuffDk(x, y, z) : cBuff(x, y, z)), loop ? 2 : 1);
      }
    }
  }

  // Ballooned riding thighs tapering sharply into twin-buckled knee cuffs (y=6..44)
  for (const sgn of [-1, 1]) {
    const lx = cx + sgn * 9.2;
    for (let y = 6; y <= 44; y += 1) {
      const f = (44 - y) / 38;
      const balloon = Math.sin(f * Math.PI * 0.72) * 2.1;
      const yokeBlend = y > 37 ? (y - 37) / 7 : 0;
      const rxOuter = 9.0 + balloon - f * 4.4 + yokeBlend * 0.8;
      const rxInner = Math.max(4.4, Math.min(7.0, 6.8 + balloon * 0.25 - f * 3.2 - yokeBlend * 0.6));
      const rz = 9.2 + balloon * 0.65 - f * 4.1 + yokeBlend * 2.4;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - Math.max(rxOuter, rxInner) - 1); x <= Math.ceil(lx + Math.max(rxOuter, rxInner) + 1); x += 1) {
          const dx = x - lx;
          const dz = z - cz;
          const medial = sgn * dx < 0;
          const rxUse = medial ? rxInner : rxOuter;
          const rOut = Math.hypot(dx / rxUse, dz / rz);
          if (rOut > 1.0) continue;
          if (Math.hypot(dx / Math.max(1.8, rxUse - 2.1), dz / Math.max(1.8, rz - 2.1)) < 1.0) continue;
          if (y >= 40 && medial && Math.hypot((x - cx) / 2.2, dz / 10.0) < 1.0) continue;
          const isBuckleBand = y === 8 || y === 12;
          const isBuckle = isBuckleBand && !medial && Math.abs(dx) > rxUse * 0.55 && Math.abs(dz) <= 1.8;
          if (isBuckle) set(x, y, z, cBrass(x, y, z), 3);
          else if (isBuckleBand) set(x, y, z, cStrap(x, y, z), 2);
          else set(x, y, z, cBuff(x, y, z), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(BREECH_ID, grid, {
    lodLevel: lod,
    id: BREECH_ID,
    entryId: BREECH_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_UNIT },
  });
  return {
    ...handle,
    grid,
    materialKeys: B_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
