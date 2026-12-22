/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_lower_steppe_embroidered_riding_trousers.js
 * Wave-9C V2 Handcrafted Lower Outfit (G-OPT1, L2): Steppe Embroidered Riding Trousers.
 * Tailored riding thighs, closed crotch gusset, suede inner-thigh patches, outer stripe, mid-calf tucked boot cuffs.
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

const PANTS_ID = 'c2_ward_lower_steppe_embroidered_riding_trousers';
const UNIT = 0.01;
const GAP = 0.022;
const MAT_LIST = Object.freeze(['fabric', 'leather', 'silk', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PANTS_ID,
  entryId: PANTS_ID,
  label: 'Steppe Embroidered Riding Trousers',
  labelZh: '草原绣纹骑行长裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pantsPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x2c3b54);
  const suede = normalizeHexNumber(s.leather, 0x6b4a32);
  const red = normalizeHexNumber(s.secondary, 0xb83c2f);
  const gold = normalizeHexNumber(s.accent, 0xe0b24e);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(red),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(suede),
    raw: { indigo, indigoDk: scaleLinearHex(indigo, 0.62), suede, red, gold },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = pantsPalette(o);

  const g = new VoxelCraftGrid(46, 78, 36, { voxelSizeMeters: UNIT, materialKeys: MAT_LIST });
  const cMain = makeScaledPaint('silk', pal.raw.indigo, UNIT, { blendBase: 0.45 });
  const cDark = makeScaledPaint('silk', pal.raw.indigoDk, UNIT, { blendBase: 0.48 });
  const cSuede = makeScaledPaint('timber', pal.raw.suede, UNIT, { blendBase: 0.42 });
  const cRed = makeScaledPaint('silk', pal.raw.red, UNIT, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', pal.raw.gold, UNIT, { blendBase: 0.30 });

  const cx = 23;
  const cz = 18;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 44 && iy >= 2 && iy < 76 && iz >= 2 && iz < 34) g.set(ix, iy, iz, col, m);
  };

  // Pelvis waistband & CLOSED continuous crotch gusset (y = 54..72)
  for (let y = 54; y <= 72; y += 1) {
    const f = (y - 54) / 18;
    const rx = 17.0 - f * 1.4;
    const rz = 12.0 - f * 1.0;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (y <= 57 && Math.abs(dx) <= 6.5 && Math.abs(dz) <= 7.0) {
          put(x, y, z, cSuede(x, y, z), 2);
          continue;
        }
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        const isCord = y >= 70;
        put(x, y, z, isCord ? cGold(x, y, z) : (dz < 0 ? cDark(x, y, z) : cMain(x, y, z)), isCord ? 4 : 1);
      }
    }
  }

  // Tapered mid-calf tucked-for-boots riding legs (width <= 0.39m)
  for (const sgn of [-1, 1]) {
    const legX = cx + sgn * 8.4;
    for (let y = 6; y <= 57; y += 1) {
      const u = (57 - y) / 51;
      const billow = u < 0.5 ? Math.sin((u / 0.5) * Math.PI) * 1.4 : 0;
      const rx = 8.0 + billow - u * 3.1;
      const rz = 8.2 + billow * 0.6 - u * 3.0;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(legX - rx - 1); x <= Math.ceil(legX + rx + 1); x += 1) {
          const dx = x - legX;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2 < 1.0) continue;
          const isInnerSuede = sgn * dx < -rx * 0.35 && y >= 24 && y <= 56;
          const isOuterStripe = sgn * dx > rx * 0.65 && Math.abs(dz) <= 1.6;
          const isCuff = y <= 10;
          if (isCuff) put(x, y, z, cRed(x, y, z), 3);
          else if (isInnerSuede) put(x, y, z, cSuede(x, y, z), 2);
          else if (isOuterStripe) put(x, y, z, (y % 4 < 2) ? cRed(x, y, z) : cGold(x, y, z), (y % 4 < 2) ? 3 : 4);
          else put(x, y, z, cMain(x, y, z), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(PANTS_ID, g, {
    lodLevel: lod,
    id: PANTS_ID,
    entryId: PANTS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
