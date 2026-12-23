/**
 * @file src/content/packs/wardrobe/wave17b_v2/c9_sig_face_copperanvil_visor_crest.js
 * Wave-27C Hero Wearable v3 Face Accessory (G-OPT1, L2): Copperanvil Forge Visor Crest.
 * Burnished copper-toned brass smithing brow visor with stepped anvil emblem,
 * flared nasal guard, ember rune slits, smoked glass lenses, and iron temple hinges.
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

const VISOR_ID = 'c9_sig_face_copperanvil_visor_crest';
const UNIT = 0.01;
const MATS = Object.freeze(['brass', 'iron', 'glass', 'emissive_rune']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: VISOR_ID,
  entryId: VISOR_ID,
  label: 'Copperanvil Forge Visor Crest',
  labelZh: '铜砧锻炉护目额徽',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeVisorSwatches(input) {
  const m = input?.dyePalette && typeof input.dyePalette === 'object' ? input.dyePalette : {};
  const copper = normalizeHexNumber(m.primary, 0xbc6a3e);
  const copperHi = scaleLinearHex(copper, 1.24);
  const copperShade = scaleLinearHex(copper, 0.70);
  const iron = normalizeHexNumber(m.metal, 0x474c55);
  const ember = normalizeHexNumber(m.accent, 0xf28b2c);
  const lens = 0x3b2c22;
  return {
    primary: hexNumberToString(copper),
    secondary: hexNumberToString(copperShade),
    accent: hexNumberToString(ember),
    metal: hexNumberToString(iron),
    swatches: { copper, copperHi, copperShade, iron, ember, lens },
  };
}

function overlapsSkull(vx, vy, vz) {
  if (vy < 156 || vy > 183) return false;
  if (vx < -10 || vx > 9 || vz < -13 || vz > 11) return false;
  if (vy <= 162) return vx >= -7 && vx <= 6 && vz >= -10 && vz <= 9;
  if (vy <= 167) return vx >= -10 && vx <= 9 && vz >= -12 && vz <= 10;
  if (vy <= 174) {
    return ((vx + 0.5) / 11.4) ** 2 + ((vz + 1.0) / 13.4) ** 2 <= 1.0;
  }
  if (vy <= 178) {
    return ((vx + 0.5) / 11.4) ** 2 + ((vz + 1.0) / 13.4) ** 2 <= 1.0;
  }
  return vx >= -8 && vx <= 7 && vz >= -10 && vz <= 10;
}

function sculptVisorVoxels(sw) {
  const pCop = makeScaledPaint('metal', sw.copper, UNIT, { blendBase: 0.22 });
  const pCopHi = makeScaledPaint('metal', sw.copperHi, UNIT, { blendBase: 0.16 });
  const pCopDk = makeScaledPaint('metal', sw.copperShade, UNIT, { blendBase: 0.28 });
  const pIron = makeScaledPaint('metal', sw.iron, UNIT, { blendBase: 0.26 });
  const pLens = makeScaledPaint('glaze', sw.lens, UNIT, { blendBase: 0.18 });
  const pEmber = makeScaledPaint('glaze', sw.ember, UNIT, { blendBase: 0.14 });

  const table = new Map();
  const stamp = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (overlapsSkull(ix, iy, iz)) return;
    table.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Full-wrap riveted brow band (y=170..173) with smooth continuous radius and thicker front visor
  for (let angle = 0; angle < 360; angle += 1) {
    const r = (angle * Math.PI) / 180;
    const sa = Math.sin(r);
    const ca = Math.cos(r);
    const frontFace = ca > 0.3;
    const blend = (1 - ca) * 0.5;
    const radX = 11.9 + (Math.abs(sa) > 0.7 ? 0.3 : 0);
    const radZ = 13.3 + blend * 1.3;
    const px = cx + sa * radX;
    const pz = cz + ca * radZ;
    const hinge = Math.abs(Math.abs(sa) - 1.0) < 0.16;

    stamp(px, 171, pz, hinge ? pIron(px, 171, pz) : pCop(px, 171, pz), hinge ? 'iron' : 'brass');
    stamp(px, 172, pz, hinge ? pIron(px, 172, pz) : pCopDk(px, 172, pz), hinge ? 'iron' : 'brass');
    stamp(cx + sa * (radX - 0.5), 171, cz + ca * (radZ - 0.5), pIron(px, 171, pz), 'iron');

    if (frontFace) {
      stamp(px, 173, pz, pCopHi(px, 173, pz), 'brass');
      // Subtle visor overhang lip
      stamp(cx + sa * (radX + 0.6), 170, cz + ca * (radZ + 0.9), pCopDk(px, 170, pz + 1), 'brass');
      if (Math.abs(sa) <= 0.72) {
        // Inspection slit & glowing ember rune pips
        const emberHit = Math.abs(Math.round(sa * 12)) % 3 === 1;
        stamp(
          cx + sa * (radX + 0.5),
          169,
          cz + ca * (radZ + 0.8),
          emberHit ? pEmber(px, 169, pz) : pLens(px, 169, pz),
          emberHit ? 'emissive_rune' : 'glass'
        );
        stamp(
          cx + sa * (radX + 0.5),
          168,
          cz + ca * (radZ + 0.8),
          pIron(px, 168, pz),
          'iron'
        );
      }
    }
    // Rear fastening clasp
    if (ca < -0.94) {
      stamp(px, 170, pz, pIron(px, 170, pz), 'iron');
      stamp(px, 171, pz - 1, pCopHi(px, 171, pz - 1), 'brass');
    }
  }

  // Forward-jutting stepped anvil crest rising above center brow (y=172..180)
  const crestZ = 12;
  for (let y = 172; y <= 180; y += 1) {
    const half = y >= 178 ? 4 : y === 177 ? 3 : y === 176 ? 1 : y === 175 ? 1 : y === 174 ? 2 : 3;
    for (let dx = -half; dx <= half; dx += 1) {
      const edge = y === 180 || Math.abs(dx) === half;
      stamp(
        cx + dx,
        y,
        crestZ,
        edge ? pCopHi(cx + dx, y, crestZ) : pCop(cx + dx, y, crestZ),
        'brass'
      );
      if (y === 178 || y === 179) {
        stamp(cx + dx, y, crestZ + 1, edge ? pCopHi(cx + dx, y, crestZ + 1) : pCopDk(cx + dx, y, crestZ + 1), 'brass');
      }
    }
  }
  // Glowing ember forge heart inside anvil center
  stamp(cx, 176, crestZ + 1, pEmber(cx, 176, crestZ + 1), 'emissive_rune');
  stamp(cx - 1, 176, crestZ + 1, pEmber(cx - 1, 176, crestZ + 1), 'emissive_rune');
  stamp(cx, 177, crestZ + 1, pEmber(cx, 177, crestZ + 1), 'emissive_rune');

  // Flared iron-and-copper nasal bridge guard descending between eyes (y=163..170)
  for (let y = 163; y <= 170; y += 1) {
    const hw = y <= 165 ? 2 : 1;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const rim = y === 163 || Math.abs(dx) === hw;
      stamp(
        cx + dx,
        y,
        11,
        rim ? pCopHi(cx + dx, y, 11) : pIron(cx + dx, y, 11),
        rim ? 'brass' : 'iron'
      );
      if (Math.abs(dx) <= 1 && y >= 164 && y <= 169) {
        stamp(cx + dx, y, 12, rim ? pCop(cx + dx, y, 12) : pIron(cx + dx, y, 12), rim ? 'brass' : 'iron');
      }
    }
  }

  // Twin side rivets on temple hinges
  for (const side of [-1, 1]) {
    stamp(cx + side * 12, 171, 0, pCopHi(cx + side * 12, 171, 0), 'brass');
    stamp(cx + side * 12, 172, 0, pCopHi(cx + side * 12, 172, 0), 'brass');
    stamp(cx + side * 12, 171, -1, pEmber(cx + side * 12, 171, -1), 'emissive_rune');
  }

  return [...table.values()];
}

function packToGrid(voxels, decimate) {
  const lut = new Map();
  for (let i = 0; i < MATS.length; i += 1) lut.set(MATS[i], i + 1);
  const f = decimate ? 0.5 : 1;
  const vs = decimate ? 0.02 : UNIT;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    const px = Math.floor(v.x * f);
    const py = Math.floor(v.y * f);
    const pz = Math.floor(v.z * f);
    x0 = Math.min(x0, px); y0 = Math.min(y0, py); z0 = Math.min(z0, pz);
    x1 = Math.max(x1, px); y1 = Math.max(y1, py); z1 = Math.max(z1, pz);
  }
  const grid = new VoxelCraftGrid(
    Math.max(2, x1 - x0 + 3),
    Math.max(2, y1 - y0 + 3),
    Math.max(2, z1 - z0 + 3),
    { voxelSizeMeters: vs, materialKeys: MATS }
  );
  for (const v of voxels) {
    grid.set(
      Math.floor(v.x * f) - x0 + 1,
      Math.floor(v.y * f) - y0 + 1,
      Math.floor(v.z * f) - z0 + 1,
      v.color,
      lut.get(v.material) || 1
    );
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = makeVisorSwatches(cfg);
  const voxels = sculptVisorVoxels(pal.swatches);

  const wearable = {
    id: VISOR_ID,
    name: VISOR_ID,
    voxelSizeMeters: UNIT,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const isLod1 = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1;
  const grid = packToGrid(voxels, isLod1);
  const out = buildCraftAssetHandle(VISOR_ID, grid, {
    lodLevel: 0,
    id: VISOR_ID,
    entryId: VISOR_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlot: 'mask',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return {
    ...out,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
