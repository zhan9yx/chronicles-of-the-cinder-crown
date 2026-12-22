/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_it_garment_ironthorn_brigandine_greaves.js
 * Wave-9C V2 Handcrafted Paired Lower Armor (G-OPT1, L3): Ironthorn Brigandine Greaves.
 * Balanced 2-component L/R greaves (mountSlots: ["greaves"]), fluted iron shin plates, domed poleyns, leather backing.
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

const GREAVE_ID = 'c3_it_garment_ironthorn_brigandine_greaves';
const RES_M = 0.01;
const L3_OFF = 0.04;
const G_MATS = Object.freeze(['forged_metal', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: GREAVE_ID,
  entryId: GREAVE_ID,
  label: 'Ironthorn Brigandine Greaves',
  labelZh: '铁棘锁子胫甲',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['greaves']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_OFF,
  clearanceM: L3_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: RES_M,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CALF_L', 'CALF_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['knee.L', 'knee.R', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/marches_ironthorn/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function greaveColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const iron = normalizeHexNumber(s.metal, 0x5c6670);
  const leather = normalizeHexNumber(s.leather, 0x3b2a20);
  const rivet = normalizeHexNumber(s.accent, 0xc79a49);
  return {
    primary: hexNumberToString(iron),
    secondary: hexNumberToString(leather),
    accent: hexNumberToString(rivet),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(leather),
    v: { iron, ironDk: scaleLinearHex(iron, 0.62), leather, rivet },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = greaveColors(o);

  const g = new VoxelCraftGrid(48, 52, 28, { voxelSizeMeters: RES_M, materialKeys: G_MATS });
  const cIron = makeScaledPaint('metal', pal.v.iron, RES_M, { blendBase: 0.28 });
  const cIronDk = makeScaledPaint('metal', pal.v.ironDk, RES_M, { blendBase: 0.34 });
  const cHide = makeScaledPaint('timber', pal.v.leather, RES_M, { blendBase: 0.44 });
  const cRivet = makeScaledPaint('metal', pal.v.rivet, RES_M, { blendBase: 0.25 });

  const cz = 14;
  const draw = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 46 && iy >= 2 && iy < 50 && iz >= 2 && iz < 26) g.set(ix, iy, iz, col, m);
  };

  // Paired balanced L/R greaves hugging shin radially outside L3 band (0.04m)
  for (const sgn of [-1, 1]) {
    const cx = 24 + sgn * 11.2;
    for (let y = 6; y <= 44; y += 1) {
      const f = (44 - y) / 38;
      const isKnee = y >= 34;
      const rx = (isKnee ? 7.8 + Math.sin(((y - 34) / 10) * Math.PI) * 1.4 : 7.4 - f * 1.8);
      const rz = (isKnee ? 8.0 + Math.sin(((y - 34) / 10) * Math.PI) * 1.6 : 7.6 - f * 1.9);

      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2 < 1.0) continue;

          // Fluted iron front plates & domed poleyns, leather strap backing hugging calf cleanly
          const isFrontPlate = dz >= -1.0;
          const isStrap = !isFrontPlate && (y === 14 || y === 26 || y === 36);
          const isFlute = isFrontPlate && !isKnee && Math.abs(dx) === 2;
          const isRivet = isFrontPlate && (y % 7 === 0) && (Math.abs(dx) === 4 || (isKnee && Math.abs(dx) === 0));
          if (!isFrontPlate && !isStrap) continue;

          if (isRivet) draw(x, y, z + 1, cRivet(x, y, z), 3);
          draw(x, y, z, isStrap ? cHide(x, y, z) : (isFlute ? cIronDk(x, y, z) : cIron(x, y, z)), isStrap ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(GREAVE_ID, g, {
    lodLevel: lod,
    id: GREAVE_ID,
    entryId: GREAVE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['greaves'],
    layer: 3,
    shellOffsetMeters: L3_OFF,
    clearanceM: L3_OFF,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES_M },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: G_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
