/**
 * @file src/content/packs/wardrobe/wave11c_v2/c6_mhg_arm_prism_greaves.js
 * Hero Wearable v3 Paired Leg Armor (greaves, L3): Prism-Forged Greaves.
 * Independent left/right faceted armor plates spanning shin guards, winged knee poleyns,
 * and overlapping thigh cuisses with glass prism ridges and glowing emissive_rune veins.
 * Strictly canonical materials: forged_metal, glass, emissive_rune, fabric.
 * Zero three imports. Zero U+00B7/emoji. Zero top-level build().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const PG_ID = 'c6_mhg_arm_prism_greaves';
const CELL_M = 0.01;
const ARMOR_MATS = Object.freeze(['forged_metal', 'glass', 'emissive_rune', 'fabric']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PG_ID,
  entryId: PG_ID,
  label: 'Prism-Forged Greaves',
  labelZh: '棱晶锻造重装护腿',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['greaves']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'forged_metal',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['thigh.L', 'thigh.R', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildPrismPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const steelHex = normalizeHexNumber(s.metal, 0x7b8ea3);
  const prismHex = normalizeHexNumber(s.accent, 0x4fd5f0);
  return {
    primary: hexNumberToString(steelHex),
    secondary: '#2d313d',
    accent: hexNumberToString(prismHex),
    metal: hexNumberToString(steelHex),
    steel: [0x7b8ea3, 0x687a8f, 0x92a5b8, 0x526173],
    glassPrism: [0x4fd5f0, 0x7ae6f8, 0x2daecc, 0x9ff0fc],
    runeGlow: [0x98fbff, 0x62f2ff, 0xc9fdff],
    strapFabric: [0x2e2a36, 0x3b3545, 0x221f29],
  };
}

function facetTone(tones, x, y, z) {
  const k = Math.abs((x >> 1) * 31 + (y >> 1) * 11 + (z >> 1) * 23);
  return tones[k % tones.length];
}

function legEnvelopeCenter(y, isLeft) {
  if (y >= 45) {
    const f = (y - 45) / 33;
    return {
      cx: isLeft ? (-11.5 + f * 2.0) : (10.5 - f * 2.0),
      cz: 1.0 - f * 1.6,
      rx: 5.4 + f * 2.4,
      rz: 5.5 + f * 3.0,
    };
  }
  if (y >= 28) {
    const f = (y - 28) / 17;
    return {
      cx: isLeft ? (-12.5 + f * 1.0) : (11.5 - f * 1.0),
      cz: -4.0 + f * 5.0,
      rx: 5.2 + f * 0.4,
      rz: 5.6 + f * 0.2,
    };
  }
  const f = (y - 14) / 14;
  return {
    cx: isLeft ? (-12.0 - f * 0.5) : (11.0 + f * 0.5),
    cz: -2.8 - f * 1.2,
    rx: 4.1 + f * 1.1,
    rz: 4.3 + f * 1.3,
  };
}

function superMetric(dx, dz, rx, rz) {
  return (Math.abs(dx) / Math.max(0.5, rx)) ** 3 + (Math.abs(dz) / Math.max(0.5, rz)) ** 3;
}

function sculptGreavePair(pal) {
  const voxels = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxels.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  for (const isLeft of [true, false]) {
    const side = isLeft ? 'L' : 'R';
    const sgn = isLeft ? -1 : 1;
    const thighBone = `thigh.${side}`;
    const shinBone = `shin.${side}`;
    const thighRegion = isLeft ? 'thigh_l' : 'thigh_r';
    const shinRegion = isLeft ? 'shin_l' : 'shin_r';

    for (let y = 14; y <= 76; y += 1) {
      const env = legEnvelopeCenter(y, isLeft);
      const isKnee = y >= 39 && y <= 51;
      const isThighCuisse = y >= 52;
      const kneeFlare = isKnee ? Math.sin(((y - 39) / 12) * Math.PI) * 2.8 : 0;
      const cuisseTier = isThighCuisse ? ((y - 52) % 8 === 0 ? -0.4 : ((y - 52) % 8 <= 4 ? 0.9 : 0.3)) : 0;
      const bone = y >= 45 ? thighBone : shinBone;
      const region = y >= 45 ? thighRegion : shinRegion;

      const rxIn = env.rx + 1.6;
      const rzIn = env.rz + (y >= 45 ? 2.5 : 1.7);

      for (let z = Math.floor(env.cz - rzIn - 4); z <= Math.ceil(env.cz + rzIn + 7); z += 1) {
        for (let x = Math.floor(env.cx - rxIn - 6); x <= Math.ceil(env.cx + rxIn + 6); x += 1) {
          if (isLeft && x > -2) continue;
          if (!isLeft && x < 1) continue;

          const dx = x - env.cx;
          const dz = z - env.cz;
          const isFront = dz >= -0.5;
          const isOuter = sgn * dx > 0;

          const ridgeBoost = (dz > 2.0 && Math.abs(dx) <= 2.4)
            ? (2.4 - Math.abs(dx) * 0.7) + (isKnee ? 1.5 : 0)
            : 0;
          const wingBoost = (isKnee && isOuter && Math.abs(dz) <= 4.0) ? 2.0 : 0;

          const rxUse = rxIn + 2.0 + kneeFlare * 0.55 + cuisseTier + wingBoost;
          const rzUse = rzIn + 2.0 + (isFront ? (kneeFlare + ridgeBoost + cuisseTier) : 0.0);

          if (superMetric(dx, dz, rxUse, rzUse) > 1.0) continue;
          if (superMetric(dx, dz, rxIn, rzIn) < 1.0) continue;

          const onCentralCrest = dz > rzIn * 0.65 && Math.abs(dx) <= 2.2 && y >= 17 && y <= 73;
          const onRuneVein = onCentralCrest && Math.abs(dx) <= 0.9 && (y % 4 === 0 || (isKnee && y >= 43 && y <= 47));
          const onSideFin = isOuter && Math.abs(dx) > rxUse * 0.72 && Math.abs(dz) <= 2.6 && (isKnee || (y >= 20 && y <= 34));
          const onRearStrap = !isFront && y >= 18 && y <= 72 && ((y >= 54 && y <= 70 && (y % 8 === 1 || y % 8 === 2 || y % 8 === 6)) || (y <= 34 && y % 9 >= 3 && y % 9 <= 5));
          const isOpenRearGap = isThighCuisse && !isFront && sgn * dx < -1.5 && !onRearStrap && (y > 54 && y < 74);
          if (isOpenRearGap) continue;

          if (onRuneVein) {
            plot(x, y, z, facetTone(pal.runeGlow, x, y, z), 'emissive_rune', bone, region);
          } else if (onCentralCrest || onSideFin) {
            plot(x, y, z, facetTone(pal.glassPrism, x, y, z), 'glass', bone, region);
          } else if (onRearStrap) {
            plot(x, y, z, facetTone(pal.strapFabric, x, y, z), 'fabric', bone, region);
          } else {
            plot(x, y, z, facetTone(pal.steel, x, y, z), 'forged_metal', bone, region);
          }
        }
      }
    }
  }

  return [...voxels.values()];
}

function splitByBone(voxels) {
  const map = new Map();
  for (const v of voxels) {
    if (!map.has(v.bone)) map.set(v.bone, []);
    map.get(v.bone).push(v);
  }
  return [...map.entries()].map(([bone, list]) => ({ bone, voxels: list }));
}

function buildArmorGrid(voxels, lodLevel) {
  let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
  let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < mnX) mnX = v.x;
    if (v.y < mnY) mnY = v.y;
    if (v.z < mnZ) mnZ = v.z;
    if (v.x > mxX) mxX = v.x;
    if (v.y > mxY) mxY = v.y;
    if (v.z > mxZ) mxZ = v.z;
  }
  const grid = new VoxelCraftGrid((mxX - mnX) + 5, (mxY - mnY) + 5, (mxZ - mnZ) + 5, {
    voxelSizeMeters: CELL_M,
    materialKeys: ARMOR_MATS,
  });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const matIdx = ARMOR_MATS.indexOf(v.material) + 1;
    grid.set(v.x - mnX + 2, v.y - mnY + 2, v.z - mnZ + 2, v.color, matIdx > 0 ? matIdx : 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = buildPrismPalette(o);
  const voxels = sculptGreavePair(pal);
  const wearable = {
    id: PG_ID,
    name: 'Prism-Forged Greaves',
    voxelSizeMeters: CELL_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: splitByBone(voxels),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = (o.lodLevel >= 1 || o.lod === 1) ? 1 : 0;
  const grid = buildArmorGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(PG_ID, grid, {
    lodLevel,
    id: PG_ID,
    entryId: PG_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['greaves'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: ARMOR_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
