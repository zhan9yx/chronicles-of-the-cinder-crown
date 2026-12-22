/**
 * @file src/content/packs/wardrobe/wave9c_v2/c11_wda_hum_harbor_striped_shirt.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT1): Freeport Striped Sailor Smock.
 * Rolled 3/4 contoured downward-sloping sleeves, wide boatneck, rope-laced placket.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ENTRY_ID = 'c11_wda_hum_harbor_striped_shirt';
const VS = 0.01;
const SHELL_OFFSET_M = 0.022;
const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'brass']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Freeport Striped Sailor Shirt',
  labelZh: '自由港条纹水手衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sailorPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ivory = normalizeHexNumber(d.primary, 0xe8e0cf);
  const indigo = normalizeHexNumber(d.secondary, 0x223b5e);
  const rope = normalizeHexNumber(d.accent, 0xc7a774);
  const brass = normalizeHexNumber(d.metal, 0xd8aa4c);
  return {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(indigo),
    accent: hexNumberToString(rope),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(scaleLinearHex(rope, 0.55)),
    hex: { ivory, indigo, rope, brass, indigoDeep: scaleLinearHex(indigo, 0.65) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = sailorPalette(o);

  const g = new VoxelCraftGrid(64, 62, 42, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pIvory = makeScaledPaint('silk', pal.hex.ivory, VS, { blendBase: 0.48 });
  const pIndigo = makeScaledPaint('silk', pal.hex.indigo, VS, { blendBase: 0.46 });
  const pIndigoDeep = makeScaledPaint('silk', pal.hex.indigoDeep, VS, { blendBase: 0.50 });
  const pRope = makeScaledPaint('silk', pal.hex.rope, VS, { blendBase: 0.42 });
  const pBrass = makeScaledPaint('metal', pal.hex.brass, VS, { blendBase: 0.30 });

  const cx = 32;
  const cz = 21;
  const setS = (x, y, z, col, m = 1) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 62 && iy >= 2 && iy < 60 && iz >= 2 && iz < 40) g.set(ix, iy, iz, col, m);
  };

  // Sculpt relaxed sailor torso with boatneck opening and horizontal indigo-ivory stripes
  const yBot = 6;
  const yTop = 53;
  for (let y = yBot; y <= yTop; y += 1) {
    const t = (y - yBot) / (yTop - yBot);
    const rxOut = 15.6 + Math.sin(t * Math.PI * 0.85) * 2.2 + (t > 0.72 ? (t - 0.72) * 8.0 : 0);
    const rzOut = 11.4 + Math.sin(t * Math.PI * 0.8) * 1.9 - (t > 0.82 ? (t - 0.82) * 9.0 : 0);
    const thickness = 2.1;
    const isStripe = Math.floor(y / 4) % 2 === 0;
    const isHemStitch = y <= yBot + 2;

    for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
      for (let x = Math.floor(cx - rxOut - 1); x <= Math.ceil(cx + rxOut + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qOut = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const qIn = (dx / Math.max(1, rxOut - thickness)) ** 2 + (dz / Math.max(1, rzOut - thickness)) ** 2;
        if (qOut > 1.0 || qIn < 1.0) continue;

        // Wide boatneck opening at shoulder line
        if (y >= yTop - 3 && Math.abs(dx) < 10.5 && Math.abs(dz) < 7.8) continue;
        // Rope-laced chest placket down front center
        if (dz > 0 && y >= 34 && y <= 51 && Math.abs(dx) <= 2.1) {
          const isLace = (y % 4 === 0) && Math.abs(dx) <= 1.2;
          setS(x, y, z, isLace ? pRope(x, y, z) : (Math.abs(dx) === 2 && y % 4 === 0 ? pBrass(x, y, z) : pIndigoDeep(x, y, z)), isLace ? 2 : 3);
          continue;
        }
        const col = isHemStitch ? pIndigoDeep(x, y, z) : (isStripe ? pIndigo(x, y, z) : pIvory(x, y, z));
        setS(x, y, z, col, 1);
      }
    }
  }

  // Contoured downward-sloping 3/4 sleeves with rolled cuffs (no rigid horizontal pipes)
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 26; s += 1) {
      const f = s / 26;
      const sx = cx + sgn * (16.8 + f * 9.8);
      const sy = 48.0 - (f ** 1.1) * 23.0;
      const sz = cz + Math.sin(f * Math.PI * 0.6) * 2.2;
      const isRolledCuff = f > 0.85;
      const rad = (isRolledCuff ? 5.6 : 5.4 - f * 1.1);
      const isStripe = Math.floor(s / 4) % 2 === 0;
      for (let a = 0; a < 36; a += 1) {
        const phi = (a / 36) * Math.PI * 2;
        const px = sx + Math.cos(phi) * rad * 0.72;
        const py = sy + Math.cos(phi) * rad * 0.68;
        const pz = sz + Math.sin(phi) * rad;
        const col = isRolledCuff ? pIndigoDeep(px, py, pz) : (isStripe ? pIndigo(px, py, pz) : pIvory(px, py, pz));
        setS(px, py, pz, col, 1);
        setS(px - sgn * 0.9, py + 0.5, pz, col, 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, g, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: SHELL_OFFSET_M,
    clearanceM: SHELL_OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
