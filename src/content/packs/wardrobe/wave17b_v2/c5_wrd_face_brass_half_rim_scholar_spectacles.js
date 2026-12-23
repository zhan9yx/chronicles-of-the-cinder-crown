/**
 * @file src/content/packs/wardrobe/wave17b_v2/c5_wrd_face_brass_half_rim_scholar_spectacles.js
 * Wave-27C Hero Wearable v3 Face Accessory (L2): Fine-Chained Brass Half-Rim Scholar Spectacles.
 * Delicate arched brass brow bars, crisp pale-aqua glass half-moon lenses, nose bridge, slender
 * temple arms hooking over the ears, and a draped fine metal scholar chain behind the nape.
 * Zero three imports. Zero U+00B7/emoji. Zero top-level build().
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

const SP_ID = 'c5_wrd_face_brass_half_rim_scholar_spectacles';
const U = 0.01;
const OFF = 0.022;
const SP_MATS = Object.freeze(['brass', 'glass', 'metal']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SP_ID,
  entryId: SP_ID,
  label: 'Fine-Chained Brass Half-Rim Scholar Spectacles',
  labelZh: '细链黄铜半框学者眼镜',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function scholarPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const brass = normalizeHexNumber(s.metal ?? s.primary, 0xd9ad4e);
  const lens = normalizeHexNumber(s.accent, 0xc7e6f0);
  const chain = scaleLinearHex(brass, 0.72);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(chain),
    accent: hexNumberToString(lens),
    metal: hexNumberToString(brass),
    s: {
      brass,
      brassHi: scaleLinearHex(brass, 1.24),
      brassDk: scaleLinearHex(brass, 0.62),
      lens,
      lensHi: scaleLinearHex(lens, 1.18),
      lensTint: scaleLinearHex(lens, 0.78),
      chain,
      chainDk: scaleLinearHex(chain, 0.72),
    },
  };
}

function craftSpectacleVoxels(pal) {
  const pBr = makeScaledPaint('metal', pal.s.brass, U, { blendBase: 0.18 });
  const pBrHi = makeScaledPaint('metal', pal.s.brassHi, U, { blendBase: 0.12 });
  const pBrDk = makeScaledPaint('metal', pal.s.brassDk, U, { blendBase: 0.24 });
  const pLens = makeScaledPaint('glaze', pal.s.lens, U, { blendBase: 0.12 });
  const pLensHi = makeScaledPaint('glaze', pal.s.lensHi, U, { blendBase: 0.08 });
  const pLensT = makeScaledPaint('glaze', pal.s.lensTint, U, { blendBase: 0.16 });
  const pCh = makeScaledPaint('metal', pal.s.chain, U, { blendBase: 0.22 });
  const pChDk = makeScaledPaint('metal', pal.s.chainDk, U, { blendBase: 0.26 });

  const vox = new Map();
  const add = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    vox.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };

  // Front plane z=11 clears face/eyes (z=8..9) and nose tip (z=10)
  const fz = 11;
  const browY = 170;
  const leftEyeX = -5;
  const rightEyeX = 4;

  // Twin half-rim brass brow bars & beveled half-moon translucent glass lenses
  for (const ox of [leftEyeX, rightEyeX]) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const px = ox + dx;
      const arch = Math.abs(dx) === 3 ? -1 : 0;
      add(px, browY + arch, fz, Math.abs(dx) <= 1 ? pBrHi(px, browY, fz) : pBr(px, browY, fz), 'brass');
      add(px, browY + arch, fz + 1, pBrDk(px, browY, fz + 1), 'brass');
      // Delicate side rim posts curving gently down to half-moon glass
      if (Math.abs(dx) === 3) {
        add(px, browY - 2, fz, pBr(px, browY - 2, fz), 'brass');
      }
      // Pale scholar glass lenses (y=166..169)
      for (let y = 166; y <= 169; y += 1) {
        const inside = Math.abs(dx) <= 2 && !(y === 166 && Math.abs(dx) === 2);
        if (!inside) continue;
        const shine = (y === 169 && dx <= 0) || (y === 168 && dx === -1);
        const col = shine ? pLensHi(px, y, fz) : (y === 166 ? pLensT(px, y, fz) : pLens(px, y, fz));
        add(px, y, fz, col, 'glass');
      }
    }
  }

  // Arched central brass nose bridge across x=-2..1
  for (let x = -2; x <= 1; x += 1) {
    const bridgeY = x === -1 || x === 0 ? 170 : 169;
    add(x, bridgeY, fz, pBrHi(x, bridgeY, fz), 'brass');
    add(x, bridgeY, fz + 1, pBr(x, bridgeY, fz + 1), 'brass');
  }

  // Slender temple arms wrapping outside head (x=-11, x=10) back to ear hooks at z=-3
  const armSpecs = [
    { startX: -8, armX: -11 },
    { startX: 7, armX: 10 },
  ];
  for (const { startX, armX } of armSpecs) {
    const sgn = armX < 0 ? -1 : 1;
    // Hinge flare from outer lens edge to temple arm plane
    for (let x = startX; sgn < 0 ? x >= armX : x <= armX; x += sgn) {
      add(x, 169, fz, pBrHi(x, 169, fz), 'brass');
      add(x, 169, fz - 1, pBr(x, 169, fz - 1), 'brass');
    }
    // Straight slender temple arm along side of head (z=-3..10)
    for (let z = -3; z <= 10; z += 1) {
      const yArm = z >= 8 ? 169 : 168;
      add(armX, yArm, z, z % 4 === 0 ? pBrHi(armX, yArm, z) : pBr(armX, yArm, z), 'brass');
    }
    // Curved ear hook dropping down behind the ear lobe to connect to the scholar's chain
    add(armX, 167, -3, pBrDk(armX, 167, -3), 'brass');
    add(armX, 166, -3, pBr(armX, 166, -3), 'brass');
    add(armX, 165, -3, pCh(armX, 165, -3), 'metal');
    add(armX, 164, -4, pChDk(armX, 164, -4), 'metal');
    add(armX, 163, -5, pCh(armX, 163, -5), 'metal');
  }

  // Continuous rear scholar chain draping gently in a catenary curve behind the nape (z=-5..-12)
  const chainSteps = 44;
  for (let i = 0; i <= chainSteps; i += 1) {
    const t = i / chainSteps;
    const x = -11 + t * 21;
    const u = (t - 0.5) * 2;
    const y = 163 - (1 - u * u) * 7.5;
    const z = -5 - (1 - u * u) * 6.0;
    const isBead = i % 7 === 0;
    add(x, y, z, isBead ? pBrHi(x, y, z) : (i % 2 === 0 ? pCh(x, y, z) : pChDk(x, y, z)), isBead ? 'brass' : 'metal');
    add(x, y + 1, z, pCh(x, y + 1, z), 'metal');
  }

  return Array.from(vox.values());
}

function asWearable(opts) {
  const pal = scholarPalette(opts);
  const voxels = craftSpectacleVoxels(pal);
  return {
    id: SP_ID,
    name: SP_ID,
    voxelSizeMeters: U,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
}

function gridFromVoxels(voxels) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: U,
    materialKeys: SP_MATS,
  });
  for (const v of voxels) {
    const mi = SP_MATS.indexOf(v.material) + 1;
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mi > 0 ? mi : 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const wearable = asWearable(o);
  const lod = o.lodLevel ?? o.lod ?? 0;
  const pal = scholarPalette(o);
  const g = gridFromVoxels(wearable.wearableParts[0].voxels);

  const h = buildCraftAssetHandle(SP_ID, g, {
    lodLevel: lod,
    id: SP_ID,
    entryId: SP_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlot: 'mask',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...h,
    wearable,
    grid: g,
    materialKeys: SP_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  if (o.mode === 'wearable') return asWearable(o);
  return build(o);
}

export default ASSET_ENTRY;
