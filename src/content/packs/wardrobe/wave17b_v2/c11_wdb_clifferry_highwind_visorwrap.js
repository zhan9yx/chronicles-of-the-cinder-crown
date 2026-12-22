/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_clifferry_highwind_visorwrap.js
 * Wave-17B V2 Handcrafted Face Accessory (G-OPT1, L2): Clifferry Folk Highwind Crystal Visorwrap.
 * Wrap-around woven wind-cloth brow band with tilted translucent azure crystal wind-visor shield.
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

const VW_ID = 'c11_wdb_clifferry_highwind_visorwrap';
const VS = 0.01;
const GAP = 0.023;
const VW_MATS = Object.freeze(['fabric', 'glass', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: VW_ID,
  entryId: VW_ID,
  label: 'Clifferry Folk Highwind Crystal Visorwrap',
  labelZh: '崖渡民高风晶镜护面巾',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function visorPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cloth = normalizeHexNumber(s.primary, 0x35546e);
  const crystal = normalizeHexNumber(s.accent, 0x62cbe8);
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  return {
    primary: hexNumberToString(cloth),
    secondary: hexNumberToString(crystal),
    accent: hexNumberToString(crystal),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(scaleLinearHex(cloth, 0.58)),
    v: { cloth, clothDk: scaleLinearHex(cloth, 0.65), crystal, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = visorPalette(o);

  const g = new VoxelCraftGrid(34, 18, 34, { voxelSizeMeters: VS, materialKeys: VW_MATS });
  const cCl = makeScaledPaint('silk', pal.v.cloth, VS, { blendBase: 0.44 });
  const cDk = makeScaledPaint('silk', pal.v.clothDk, VS, { blendBase: 0.48 });
  const cCr = makeScaledPaint('glaze', pal.v.crystal, VS, { blendBase: 0.18 });
  const cBr = makeScaledPaint('metal', pal.v.brass, VS, { blendBase: 0.22 });

  const cx = 17;
  const cz = 17;
  // Hollow wind-cloth strap circling head (y=8..13)
  for (let y = 8; y <= 13; y += 1) {
    for (let z = 3; z <= 31; z += 1) {
      for (let x = 3; x <= 31; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx / 12.6, dz / 13.0);
        if (d > 1.0 || d < 0.85) continue;
        const isEdge = y === 8 || y === 13;
        const clasp = dz < -10 && Math.abs(dx) <= 2;
        g.set(x, y, z, clasp ? cBr(x, y, z) : (isEdge ? cDk(x, y, z) : cCl(x, y, z)), clasp ? 3 : 1);
      }
    }
  }
  // Curved azure crystal highwind visor shield across front (y=5..12, z=27..31)
  for (let y = 5; y <= 11; y += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const zCurve = Math.round(cz + 13.2 - (dx * dx) / 28);
      const isFrame = y === 11 || Math.abs(dx) === 8 || (y === 5 && Math.abs(dx) >= 6);
      g.set(cx + dx, y, zCurve, isFrame ? cBr(cx + dx, y, zCurve) : cCr(cx + dx, y, zCurve), isFrame ? 3 : 2);
    }
  }
  // Trailing knot tails at back of head
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 5; i += 1) {
      g.set(cx + sgn * (1 + Math.floor(i / 2)), 9 - i, 3, cDk(cx, 9 - i, 3), 1);
    }
  }

  const h = buildCraftAssetHandle(VW_ID, g, {
    lodLevel: lod,
    id: VW_ID,
    entryId: VW_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...h, grid: g, materialKeys: VW_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
