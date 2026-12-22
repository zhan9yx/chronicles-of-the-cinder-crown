/**
 * @file src/content/packs/wardrobe/wave17b_v2/c3_cw_garment_artificer_brass_buckle_vest.js
 * Wave-17B V2 Handcrafted Upper Outfit (G-OPT1, L2): Artificer Multi-Pocket Copper-Buckle Work Vest.
 * Sleeveless riveted leather work waistcoat with triple brass front buckles, chest tool pockets, open neck/waist.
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

const AV_ID = 'c3_cw_garment_artificer_brass_buckle_vest';
const U = 0.01;
const GAP = 0.023;
const AV_MATS = Object.freeze(['leather', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: AV_ID,
  entryId: AV_ID,
  label: 'Artificer Multi-Pocket Copper-Buckle Work Vest',
  labelZh: '工匠多袋铜扣皮背心',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function artificerPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x5c3822);
  const canvas = normalizeHexNumber(s.primary, 0x3b444f);
  const copper = normalizeHexNumber(s.metal, 0xc97b3c);
  return {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(hide),
    accent: hexNumberToString(copper),
    metal: hexNumberToString(copper),
    leather: hexNumberToString(hide),
    r: { hide, hideDk: scaleLinearHex(hide, 0.62), canvas, copper },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = artificerPalette(o);

  const g = new VoxelCraftGrid(46, 56, 38, { voxelSizeMeters: U, materialKeys: AV_MATS });
  const cHide = makeScaledPaint('timber', pal.r.hide, U, { blendBase: 0.42 });
  const cDk = makeScaledPaint('timber', pal.r.hideDk, U, { blendBase: 0.48 });
  const cCanv = makeScaledPaint('silk', pal.r.canvas, U, { blendBase: 0.45 });
  const cCop = makeScaledPaint('metal', pal.r.copper, U, { blendBase: 0.22 });

  const cx = 23;
  const cz = 19;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 44 && iy >= 2 && iy < 54 && iz >= 2 && iz < 36) g.set(ix, iy, iz, col, m);
  };

  // Sleeveless open-neck / open-hem leather & canvas artificer vest (y=6..51)
  for (let y = 6; y <= 51; y += 1) {
    const f = (y - 6) / 45;
    const rx = 16.0 + Math.sin(f * Math.PI * 0.85) * 1.6;
    const rz = 11.4 + Math.sin(f * Math.PI * 0.8) * 1.6 - (f > 0.85 ? (f - 0.85) * 8 : 0);
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / Math.max(1.2, rx - 2.3)) ** 2 + (dz / Math.max(1.2, rz - 2.3)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        // Deep sleeveless armholes
        if (y >= 33 && y <= 49 && Math.abs(dx) > rx - 3.6 && Math.abs(dz) < 6.4) continue;
        // Wide collar opening
        if (y >= 47 && Math.abs(dx) < 8.8 && Math.abs(dz) < 7.5) continue;
        // Front leather yoke & triple copper buckle straps
        const isYoke = y >= 41;
        const isStrap = dz > 0 && (y === 16 || y === 25 || y === 34);
        const isBuckle = isStrap && Math.abs(dx) <= 2.2;
        const isSeam = dz > 0 && Math.abs(dx) <= 0.8;
        if (isBuckle) put(x, y, z + 1, cCop(x, y, z), 2);
        else if (isStrap || isSeam) put(x, y, z, cDk(x, y, z), 1);
        else if (isYoke || y <= 8) put(x, y, z, cHide(x, y, z), 1);
        else put(x, y, z, cCanv(x, y, z), 3);
      }
    }
  }

  // Twin protruding chest utility pockets with copper rivets (y=28..37)
  for (const sgn of [-1, 1]) {
    for (let y = 28; y <= 37; y += 1) {
      for (let dx = 4; dx <= 10; dx += 1) {
        const px = cx + sgn * dx;
        const pz = cz + 12.2;
        const flap = y >= 35;
        const rivet = y === 35 && (dx === 5 || dx === 9);
        put(px, y, pz, rivet ? cCop(px, y, pz) : (flap ? cDk(px, y, pz) : cHide(px, y, pz)), rivet ? 2 : 1);
      }
    }
  }

  const out = buildCraftAssetHandle(AV_ID, g, {
    lodLevel: lod,
    id: AV_ID,
    entryId: AV_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...out, grid: g, materialKeys: AV_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
