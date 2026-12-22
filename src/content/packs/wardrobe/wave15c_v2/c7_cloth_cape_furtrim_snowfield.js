/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_cape_furtrim_snowfield.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Snowfield Fur-Trimmed Cape.
 * Arctic glacier-blue winter expedition cloak edged all around with thick snow-fox fur,
 * plush fur-lined hood-collar, braided silver frog clasps, and 16-field XPBD winter cape.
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

const SNOW_ID = 'c7_cloth_cape_furtrim_snowfield';
const VOX = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['fabric', 'fur', 'forged_metal']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SNOW_CLOTH = Object.freeze([
  Object.freeze({
    id: 'snowfield_furtrim_cape_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.52,
    heightM: 0.88,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 11]),
    thicknessM: 0.015,
    minClearanceM: 0.044,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.74,
    damping: 0.25,
    windDrag: 0.34,
    materialId: 'fur',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SNOW_ID,
  entryId: SNOW_ID,
  label: 'Snowfield Fur-Trimmed Cape',
  labelZh: '雪原毛边御寒披风',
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
  voxelSizeMeters: VOX,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: SNOW_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function arcticPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const glacier = normalizeHexNumber(s.primary, 0x3b6384);
  const snowFur = normalizeHexNumber(s.secondary, 0xeaeff2);
  const frost = normalizeHexNumber(s.accent, 0x9ac8e0);
  const silver = normalizeHexNumber(s.metal, 0xc8d4de);
  return {
    primary: hexNumberToString(glacier),
    secondary: hexNumberToString(snowFur),
    accent: hexNumberToString(frost),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(scaleLinearHex(glacier, 0.50)),
    c: { glacier, glacierDk: scaleLinearHex(glacier, 0.58), snowFur, furSh: scaleLinearHex(snowFur, 0.80), frost, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = arcticPalette(o);

  const g = new VoxelCraftGrid(68, 60, 48, { voxelSizeMeters: VOX, materialKeys: MATS });
  const cGlac = makeScaledPaint('silk', pal.c.glacier, VOX, { blendBase: 0.44 });
  const cGlacDk = makeScaledPaint('silk', pal.c.glacierDk, VOX, { blendBase: 0.50 });
  const cSnow = makeScaledPaint('fur', pal.c.snowFur, VOX, { blendBase: 0.30 });
  const cFurSh = makeScaledPaint('fur', pal.c.furSh, VOX, { blendBase: 0.38 });
  const cFrost = makeScaledPaint('silk', pal.c.frost, VOX, { blendBase: 0.36 });
  const cSilv = makeScaledPaint('metal', pal.c.silver, VOX, { blendBase: 0.24 });

  const cx = 34;
  const cz = 24;

  // Full winter expedition wrap cape with wide plush snow-fox fur border & hooded-nape cowl (y=4..54)
  for (let y = 4; y <= 54; y += 1) {
    const isHoodRim = y >= 45;
    const f = Math.max(0, (45 - y) / 41);
    const rx = isHoodRim ? 14.2 + (y - 45) * 0.45 : 15.2 + f * 15.2;
    const rz = isHoodRim ? 13.0 + (y - 45) * 0.50 : 13.5 + f * 7.8;
    const wall = y <= 10 || isHoodRim ? 3.5 : 2.6;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Open front walkway slit widening gradually below chest clasps
        const openHalf = isHoodRim ? 6.0 : (y >= 34 ? 4.5 : 5.0 + (34 - y) * 0.44);
        if (dz > 3 && Math.abs(dx) < openHalf) continue;

        const isFurEdge = y <= 10 || isHoodRim || (dz > 2 && Math.abs(Math.abs(dx) - openHalf) <= 2.8);
        const isSnowflakeBand = !isFurEdge && y >= 14 && y <= 18 && ((Math.abs(dx) + y) % 4 === 0);

        if (isFurEdge) {
          const tuft = ((x + y + z) % 3 === 0);
          g.set(x, y, z, tuft ? cFurSh(x, y, z) : cSnow(x, y, z), 2);
        } else if (isSnowflakeBand) {
          g.set(x, y, z, cFrost(x, y, z), 1);
        } else {
          g.set(x, y, z, dz < 0 ? cGlacDk(x, y, z) : cGlac(x, y, z), 1);
        }
      }
    }
  }

  // Three horizontal silver braided winter frog-clasp closures across front chest (+Z)
  for (const cy of [36, 40, 44]) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const knot = Math.abs(dx) <= 1 || Math.abs(dx) === 5;
      g.set(cx + dx, cy, cz + 14, knot ? cSilv(cx + dx, cy, cz + 14) : cFrost(cx + dx, cy, cz + 14), knot ? 3 : 1);
    }
  }

  const handle = buildCraftAssetHandle(SNOW_ID, g, {
    lodLevel: lod,
    id: SNOW_ID,
    entryId: SNOW_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: SNOW_CLOTH,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid: g,
    clothParts: SNOW_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
