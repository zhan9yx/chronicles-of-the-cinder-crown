/**
 * @file src/content/packs/wardrobe/wave17b_v2/c5_wrd_head_plumed_felt_tricorn_hat.js
 * Wave-17B V2 Handcrafted Headwear (G-OPT1, L2): Plumed Brass-Buckled Upturned Felt Tricorn Hat.
 * Three-cornered upturned charcoal felt brim, gold trim piping, brass buckle cockade, swept teal plume.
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

const TRI_ID = 'c5_wrd_head_plumed_felt_tricorn_hat';
const V_M = 0.01;
const CLR = 0.023;
const TRI_MATS = Object.freeze(['fabric', 'brass', 'silk']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TRI_ID,
  entryId: TRI_ID,
  label: 'Plumed Brass-Buckled Upturned Felt Tricorn Hat',
  labelZh: '羽饰黄铜扣折边毛毡三角帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLR,
  clearanceM: CLR,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tricornPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const felt = normalizeHexNumber(s.primary, 0x262930);
  const gold = normalizeHexNumber(s.metal, 0xd9af4c);
  const plume = normalizeHexNumber(s.accent, 0x2e8a8a);
  return {
    primary: hexNumberToString(felt),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(plume),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(felt, 0.72)),
    t: { felt, feltHi: scaleLinearHex(felt, 1.32), gold, plume, plHi: scaleLinearHex(plume, 1.24) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = tricornPalette(o);

  const g = new VoxelCraftGrid(48, 30, 48, { voxelSizeMeters: V_M, materialKeys: TRI_MATS });
  const cFelt = makeScaledPaint('silk', pal.t.felt, V_M, { blendBase: 0.45 });
  const cHi = makeScaledPaint('silk', pal.t.feltHi, V_M, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.t.gold, V_M, { blendBase: 0.22 });
  const cPl = makeScaledPaint('silk', pal.t.plume, V_M, { blendBase: 0.36 });
  const cPlH = makeScaledPaint('silk', pal.t.plHi, V_M, { blendBase: 0.32 });

  const cx = 24;
  const cz = 24;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 46 && iy >= 2 && iy < 28 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  // Hollow rounded felt crown (y=6..17)
  for (let y = 6; y <= 17; y += 1) {
    const f = (y - 6) / 11;
    const rx = 11.4 - f * 2.2;
    const rz = 11.8 - f * 2.0;
    const top = y >= 15;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (!top && (dx / Math.max(1.2, rx - 2.1)) ** 2 + (dz / Math.max(1.2, rz - 2.1)) ** 2 < 1.0) continue;
        const isBand = y <= 8;
        put(x, y, z, isBand ? cGold(x, y, z) : (y >= 15 ? cHi(x, y, z) : cFelt(x, y, z)), isBand ? 2 : 1);
      }
    }
  }

  // Sculpted three-cornered upturned tricorn brim (3 crisp lobes at +Z, -X/-Z, +X/-Z)
  for (let z = 4; z <= 44; z += 1) {
    for (let x = 4; x <= 44; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r < 9.5) continue;
      const ang = Math.atan2(dx, dz); // 0 = front (+Z)
      const triR = 17.6 + 4.4 * Math.cos(ang * 3);
      if (r > triR) continue;
      const brimF = (r - 9.5) / Math.max(1, triR - 9.5);
      // Turn up edges dramatically between the three pointed corners
      const curl = Math.pow(brimF, 1.35) * (3.2 + 4.8 * Math.max(0, -Math.cos(ang * 3)));
      const y = 7 + curl;
      const isTrim = r >= triR - 1.5;
      put(x, y, z, isTrim ? cGold(x, y, z) : cFelt(x, y, z), isTrim ? 2 : 1);
      put(x, y - 1, z, cFelt(x, y - 1, z), 1);
    }
  }

  // Front brass buckle cockade
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.abs(dx) === 2 || Math.abs(dy) === 2) put(cx + dx, 11 + dy, cz + 11.4, cGold(cx + dx, 11 + dy, cz), 2);
    }
  }

  // Swept teal feather plume arcing backward off right brim
  for (let i = 0; i <= 18; i += 1) {
    const f = i / 18;
    const px = cx + 10.6 + Math.sin(f * Math.PI * 0.8) * 3.8;
    const py = 10.5 + f * 12.0;
    const pz = cz + 1.0 - f * 18.0;
    for (let dy = -1; dy <= 1; dy += 1) {
      put(px, py + dy, pz, f > 0.6 ? cPlH(px, py, pz) : cPl(px, py, pz), 3);
      put(px + 1, py + dy, pz, cPl(px + 1, py, pz), 3);
    }
  }

  const out = buildCraftAssetHandle(TRI_ID, g, {
    lodLevel: lod,
    id: TRI_ID,
    entryId: TRI_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: CLR,
    clearanceM: CLR,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });
  return {
    ...out,
    grid: g,
    materialKeys: TRI_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default ASSET_ENTRY;
