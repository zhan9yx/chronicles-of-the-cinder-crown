/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_mask_crowbeak_leather.js
 * Wave-15B V2 Handcrafted Face Accessory (G-OPT1, L3): Crowbeak Leather Mask.
 * Stitched raven-black plague apothecary mask with curved projecting beak, amber glass goggles, and riveted leather straps.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CROW_ID = 'c6_rc_mask_crowbeak_leather';
const V = 0.01;
const OFF = 0.032;
const MATS = Object.freeze(['leather', 'brass', 'glass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CROW_ID,
  entryId: CROW_ID,
  label: 'Crowbeak Leather Mask',
  labelZh: '鸦喙皮革面具',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_interior']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const raven = normalizeHexNumber(dp.primary, 0x2f3136);
  const tan = normalizeHexNumber(dp.secondary, 0x6e563d);
  const brass = normalizeHexNumber(dp.metal, 0xb88b44);
  const amber = normalizeHexNumber(dp.accent, 0xc99c38);

  const pal = {
    primary: hexNumberToString(raven),
    secondary: hexNumberToString(tan),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(tan),
  };

  const g = new VoxelCraftGrid(28, 24, 36, { voxelSizeMeters: V, materialKeys: MATS });
  const cRaven = makeScaledPaint('timber', raven, V, { blendBase: 0.44 });
  const cRavenHi = makeScaledPaint('timber', scaleLinearHex(raven, 1.35), V, { blendBase: 0.42 });
  const cTan = makeScaledPaint('timber', tan, V, { blendBase: 0.4 });
  const cBrass = makeScaledPaint('metal', brass, V, { blendBase: 0.24 });
  const cAmber = makeScaledPaint('glaze', amber, V, { blendBase: 0.28 });

  const cx = 14;
  const cy = 12;
  const cz = 14;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 27 && iy >= 1 && iy < 23 && iz >= 1 && iz < 35) g.set(ix, iy, iz, col, m);
  };

  // Continuous rear leather head harness (horizontal temple belt + over-crown strap)
  const rx = 10.8;
  const rz = 11.2;
  const ringN = Math.ceil((Math.PI * 2) / (0.35 / rz));
  for (let i = 0; i < ringN; i += 1) {
    const th = (i / ringN) * Math.PI * 2;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dr = 0; dr <= 1; dr += 1) {
        const px = cx + Math.cos(th) * (rx + dr * 0.8);
        const pz = cz + Math.sin(th) * (rz + dr * 0.8);
        const isRivet = (i % 12 === 0) && dy === 0 && dr === 1;
        put(px, cy + dy, pz, isRivet ? cBrass(px, cy, pz) : cTan(px, cy + dy, pz), isRivet ? 2 : 1);
      }
    }
  }

  // Front sculpted leather faceplate (y=6..18, front arc)
  const faceSteps = 56;
  for (let i = 0; i <= faceSteps; i += 1) {
    const th = Math.PI * 0.16 + (i / faceSteps) * Math.PI * 0.68;
    const ca = Math.cos(th);
    const sa = Math.sin(th);
    for (let y = 6; y <= 18; y += 1) {
      if ((y < 8 || y > 16) && Math.abs(ca) > 0.65) continue;
      for (let t = 0; t < 2; t += 1) {
        const px = cx + ca * (rx + 0.7 - t * 0.8);
        const pz = cz + sa * (rz + 0.7 - t * 0.8);
        const isStitch = Math.abs(ca) < 0.08 && (y % 2 === 0);
        put(px, y, pz, isStitch ? cTan(px, y, pz) : (t === 0 ? cRaven(px, y, pz) : cRavenHi(px, y, pz)), 1);
      }
    }
  }

  // Projecting curved crow beak extending forward from z=cz+11 to z=cz+20
  for (let s = 0; s <= 18; s += 1) {
    const f = s / 18;
    const bz = cz + 11.2 + f * 9.0;
    const by = cy - 1.2 - Math.pow(f, 1.55) * 4.2;
    const bw = 4.4 * (1 - f * 0.85);
    const bh = 4.2 * (1 - f * 0.84);
    const aN = Math.max(16, Math.ceil((Math.PI * 2) / (0.35 / Math.max(1, bw))));
    for (let a = 0; a < aN; a += 1) {
      const ang = (a / aN) * Math.PI * 2;
      const px = cx + Math.cos(ang) * bw;
      const py = by + Math.sin(ang) * bh;
      const isStitchRidge = Math.abs(Math.cos(ang)) < 0.22 && Math.sin(ang) > 0 && (s % 2 === 0);
      const isVent = f > 0.45 && f < 0.75 && Math.abs(Math.sin(ang)) < 0.25 && (s % 3 === 0);
      put(px, py, bz, isVent ? cBrass(px, py, bz) : (isStitchRidge ? cTan(px, py, bz) : cRaven(px, py, bz)), isVent ? 2 : 1);
    }
  }

  // Twin brass-rimmed amber glass apothecary goggles on upper faceplate
  for (const sgn of [-1, 1]) {
    const gx = cx + sgn * 4.2;
    const gy = cy + 2.4;
    const gz = cz + 11.2;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        const isRim = d >= 2.1;
        put(gx + dx, gy + dy, gz + (isRim ? 1.0 : 0.4), isRim ? cBrass(gx + dx, gy + dy, gz) : cAmber(gx + dx, gy + dy, gz), isRim ? 2 : 3);
      }
    }
  }

  const handle = buildCraftAssetHandle(CROW_ID, g, {
    lodLevel: lod,
    id: CROW_ID,
    entryId: CROW_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
