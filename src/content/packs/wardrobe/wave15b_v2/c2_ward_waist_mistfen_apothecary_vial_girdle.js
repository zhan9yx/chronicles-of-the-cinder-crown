/**
 * @file src/content/packs/wardrobe/wave15b_v2/c2_ward_waist_mistfen_apothecary_vial_girdle.js
 * Wave-15B V2 Handcrafted Waist Ornament (G-OPT1, L3): Mistfen Apothecary Vial Girdle.
 * Wide peat-leather apothecary utility girdle ringed with 6 glowing glass alchemy vials, herb satchel, and rear scroll case.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const GIRDLE_ID = 'c2_ward_waist_mistfen_apothecary_vial_girdle';
const U = 0.01;
const OFF = 0.036;
const MATS = Object.freeze(['leather', 'glass', 'brass', 'emissive_rune', 'fabric']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: GIRDLE_ID,
  entryId: GIRDLE_ID,
  label: 'Mistfen Apothecary Vial Girdle',
  labelZh: '雾沼百草琉璃药瓶皮腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['waist_interior']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const peat = normalizeHexNumber(dp.primary ?? dp.leather, 0x453224);
  const elixir = normalizeHexNumber(dp.accent, 0x3ec98c);
  const amber = normalizeHexNumber(dp.secondary, 0xd99b38);
  const brass = normalizeHexNumber(dp.metal, 0xc9a350);

  const pal = {
    primary: hexNumberToString(peat),
    secondary: hexNumberToString(amber),
    accent: hexNumberToString(elixir),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(peat),
  };

  // Pelvis at 1.14: rx=0.1782m, rz=0.1339m -> belt outer rx=19.8, rz=15.4 -> grid 52x26x44
  const vg = new VoxelCraftGrid(52, 26, 44, { voxelSizeMeters: U, materialKeys: MATS });
  const cPeat = makeScaledPaint('timber', peat, U, { blendBase: 0.42 });
  const cPeatD = makeScaledPaint('timber', scaleLinearHex(peat, 0.68), U, { blendBase: 0.45 });
  const cBrass = makeScaledPaint('metal', brass, U, { blendBase: 0.24 });
  const cGreen = makeScaledPaint('glaze', elixir, U, { blendBase: 0.24 });
  const cAmber = makeScaledPaint('glaze', amber, U, { blendBase: 0.26 });
  const cViolet = makeScaledPaint('glaze', 0x9b62d4, U, { blendBase: 0.26 });
  const cCork = makeScaledPaint('timber', 0xb38a5b, U, { blendBase: 0.36 });
  const cCloth = makeScaledPaint('silk', 0x425c48, U, { blendBase: 0.4 });

  const cx = 26;
  const cz = 22;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 51 && iy >= 1 && iy < 25 && iz >= 1 && iz < 43) vg.set(ix, iy, iz, col, m);
  };

  // Broad stitched double-layer leather girdle band (y=12..19)
  const rx = 19.8;
  const rz = 15.4;
  const steps = Math.ceil((Math.PI * 2) / (0.35 / rx));
  for (let i = 0; i < steps; i += 1) {
    const th = (i / steps) * Math.PI * 2;
    const ca = Math.cos(th);
    const sa = Math.sin(th);
    for (let y = 12; y <= 19; y += 1) {
      for (let t = 0; t < 2; t += 1) {
        const px = cx + ca * (rx - t * 0.9);
        const pz = cz + sa * (rz - t * 0.9);
        const isTrim = y === 12 || y === 19;
        const isBuckle = sa > 0.85 && Math.abs(ca) < 0.22;
        put(px, y, pz, isBuckle ? cBrass(px, y, pz) : (isTrim ? cPeatD(px, y, pz) : cPeat(px, y, pz)), isBuckle ? 3 : 1);
      }
    }
  }

  // 6 hanging glass alchemy vials in brass loops around front-left and front-right arcs
  const vialAngles = [0.42, 0.72, 1.02, Math.PI - 1.02, Math.PI - 0.72, Math.PI - 0.42];
  const vialPaints = [cGreen, cAmber, cViolet, cGreen, cViolet, cAmber];
  for (let idx = 0; idx < vialAngles.length; idx += 1) {
    const th = vialAngles[idx];
    const ca = Math.cos(th);
    const sa = Math.sin(th);
    const vx = cx + ca * (rx + 1.8);
    const vz = cz + sa * (rz + 1.8);
    // Leather strap bridging vial to belt
    for (let y = 13; y <= 18; y += 1) {
      put(cx + ca * (rx + 0.6), y, cz + sa * (rz + 0.6), cBrass(vx, y, vz), 3);
    }
    // Cork stopper (y=16..17), brass collar (y=15), bulbous liquid flask (y=7..14)
    for (let y = 7; y <= 17; y += 1) {
      const rad = y >= 15 ? 1.0 : (y <= 12 ? 1.8 : 1.3);
      const ir = Math.ceil(rad);
      for (let ox = -ir; ox <= ir; ox += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          if (ox * ox + oz * oz > rad * rad + 0.15) continue;
          const col = y >= 16 ? cCork(vx + ox, y, vz + oz) : (y === 15 ? cBrass(vx + ox, y, vz + oz) : vialPaints[idx](vx + ox, y, vz + oz));
          const mat = y >= 16 ? 1 : (y === 15 ? 3 : (y <= 11 ? 4 : 2));
          put(vx + ox, y, vz + oz, col, mat);
        }
      }
    }
  }

  // Hanging herb-forager satchel pouch on right hip (+x, y=5..16)
  for (let y = 5; y <= 16; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = 0; dx <= 4; dx += 1) {
        if (y === 5 && (Math.abs(dz) === 4 || dx === 4)) continue;
        const px = cx + 19.6 + dx;
        const pz = cz + dz;
        const isFlap = y >= 12 && y <= 15 && dx >= 3;
        const isButton = y === 12 && Math.abs(dz) <= 1 && dx === 4;
        put(px, y, pz, isButton ? cBrass(px, y, pz) : (isFlap ? cCloth(px, y, pz) : cPeat(px, y, pz)), isButton ? 3 : isFlap ? 5 : 1);
      }
    }
  }

  // Horizontal rolled botanical scroll case strapped across rear lower back (z = cz - rz - 2)
  for (let dx = -8; dx <= 8; dx += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (dy * dy + dz * dz > 5) continue;
        const px = cx + dx;
        const py = 14 + dy;
        const pz = cz - 16.8 + dz;
        const isCap = Math.abs(dx) >= 7;
        const isBand = Math.abs(dx) === 4;
        put(px, py, pz, (isCap || isBand) ? cBrass(px, py, pz) : cPeatD(px, py, pz), (isCap || isBand) ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(GIRDLE_ID, vg, {
    lodLevel: lod,
    id: GIRDLE_ID,
    entryId: GIRDLE_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
