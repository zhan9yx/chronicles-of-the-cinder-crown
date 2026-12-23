/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_tundra_whitewolf_furcloak.js
 * Wave-27A V3 Hero Garment: Tundra Whitewolf Pelage Greatcloak (cloak_backpiece / cape / L4).
 * Knee-length winter wolf pelt greatcloak crowned by a plush standing fur ruff,
 * dorsal silver stripe, and frost-blue fang pendant yoke.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const CLOAK_ID = 'c11_mhg_tundra_whitewolf_furcloak';
const V_SIZE = 0.01;
const MATS = Object.freeze(['fur', 'silk', 'glaze', 'iron']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CLOAK_ID,
  entryId: CLOAK_ID,
  label: 'Tundra Whitewolf Pelage Greatcloak',
  labelZh: '雪原白狼毛氅',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: V_SIZE,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildWolfSwatches(options) {
  const dp = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const snow = normalizeHexNumber(dp.primary, 0xe4e9ef);
  const silver = normalizeHexNumber(dp.secondary, 0xb2beca);
  const frost = normalizeHexNumber(dp.accent, 0x8ccce8);
  const iron = normalizeHexNumber(dp.metal, 0x5c626c);
  return {
    primary: hexNumberToString(snow),
    secondary: hexNumberToString(silver),
    accent: hexNumberToString(frost),
    metal: hexNumberToString(iron),
    tones: {
      snowBright: scaleLinearHex(snow, 1.04),
      snowBase: snow,
      snowMid: scaleLinearHex(snow, 0.90),
      snowShade: scaleLinearHex(snow, 0.78),
      silBright: scaleLinearHex(silver, 1.08),
      silBase: silver,
      silDeep: scaleLinearHex(silver, 0.76),
      frostHi: scaleLinearHex(frost, 1.12),
      frostBase: frost,
      ironDark: scaleLinearHex(iron, 0.74),
      ironBase: iron,
      ironHi: scaleLinearHex(iron, 1.18),
      fangWhite: 0xf4f7fa,
      fangTint: 0xdde5ec,
    },
  };
}

function hashTuple(a, b, c) {
  let n = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35) ^ (c * 0x27d4eb2f);
  n ^= n >>> 15;
  return (n >>> 0) / 4294967295;
}

function appendPeltLayer(map, x, y, z, color, material, isCloth) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  const key = `${ix},${iy},${iz}`;
  if (map.has(key)) return;
  const vox = { x: ix, y: iy, z: iz, color, material, bone: 'chest', region: 'BACK' };
  if (isCloth) vox.cloth = true;
  map.set(key, vox);
}

function stageRearPelage(map, t) {
  // Full sweeping tundra wolf back pelt from shoulder yoke (y=142) down to knee level (y=46)
  for (let y = 46; y <= 142; y += 1) {
    const progress = (142 - y) / 96;
    const width = 18 + Math.sin(progress * Math.PI * 0.78) * 10;
    const zPlane = -14 - progress * 4.2;

    for (let x = -Math.ceil(width); x <= Math.ceil(width); x += 1) {
      const ratio = x / width;
      const tuftCut = Math.abs(Math.sin(ratio * 15 + y * 0.22)) * 3.8;
      if (y < 49 + tuftCut) continue;

      const arch = ratio * ratio * 3.0;
      const ripple = Math.sin(ratio * 18 + y * 0.4) > 0.35 ? 1 : 0;
      const depth = (Math.abs(x) <= 5 ? 3 : 2) + ripple;
      const zFront = Math.min(-14, Math.round(zPlane + arch));

      for (let d = 0; d < depth; d += 1) {
        const pz = zFront - d;
        const r = hashTuple(x, y, pz);
        const isDorsal = Math.abs(x) <= 4;
        const isShoulderTip = y >= 130 && Math.abs(x) >= width - 4;
        const isTrimLine = y <= 55 + tuftCut;

        let color;
        let mat = 'fur';
        if (isDorsal) {
          color = d === depth - 1 ? (r > 0.5 ? t.silBase : t.silDeep) : t.silBright;
        } else if (isTrimLine) {
          color = r > 0.5 ? t.silBase : t.snowShade;
          mat = 'silk';
        } else if (isShoulderTip) {
          color = r > 0.4 ? t.silBright : t.silBase;
        } else {
          color = d === 0
            ? (r > 0.5 ? t.snowMid : t.snowShade)
            : (r > 0.45 ? t.snowBright : t.snowBase);
        }
        appendPeltLayer(map, x, y, pz, color, mat, true);
      }
    }
  }
}

function stageFurRuffAndYoke(map, t) {
  // Structural bridge binding rear pelage to upper back yoke (y=139..145)
  for (let y = 139; y <= 145; y += 1) {
    const hw = y >= 144 ? 12 : 17;
    for (let x = -hw; x <= hw; x += 1) {
      const zMin = -14;
      const zMax = y >= 144 ? -10 : -12;
      for (let z = zMin; z <= zMax; z += 1) {
        const r = hashTuple(x, y, z);
        const isStrap = (y === 141 || y === 142) && z === -14;
        const col = isStrap ? (r > 0.5 ? t.ironBase : t.ironDark) : (r > 0.5 ? t.silBase : (r > 0.2 ? t.snowMid : t.snowShade));
        const mat = isStrap ? 'iron' : 'fur';
        appendPeltLayer(map, x, y, z, col, mat, false);
      }
    }
  }

  // Thick plush standing arctic wolf ruff arching behind neck (y=143..154)
  for (let y = 143; y <= 154; y += 1) {
    const hRatio = (y - 143) / 11;
    const rx = 18 - hRatio * 6;
    const rz = 5 + Math.sin(hRatio * Math.PI) * 2.5;
    const steps = Math.max(24, Math.ceil(rx * 3.4));
    for (let i = 0; i <= steps; i += 1) {
      const theta = (i / steps) * Math.PI;
      const cx = Math.cos(theta) * rx;
      const cz = -11 - Math.sin(theta) * rz;
      // Keep neck clear (neck x[-6,5] y[144,158] z[-7,2])
      if (Math.abs(cx) <= 8 && cz > -9) continue;
      const puff = Math.sin(theta * 9 + y * 0.7) > 0.2 ? 1 : 0;
      for (let w = 0; w <= 2 + puff; w += 1) {
        const px = Math.round(cx);
        const pz = Math.round(cz - w);
        if (pz > -10 && y >= 144 && Math.abs(px) <= 8) continue;
        const r = hashTuple(px, y, pz);
        const col = hRatio > 0.65
          ? (r > 0.5 ? t.snowBright : t.snowBase)
          : (r > 0.6 ? t.silBright : r > 0.25 ? t.silBase : t.silDeep);
        appendPeltLayer(map, px, y, pz, col, 'fur', false);
      }
    }
  }

  // Iron-and-frost wolf-fang pendant chain hanging below the rear yoke
  for (let x = -14; x <= 14; x += 1) {
    const sag = Math.round((1 - (x / 14) ** 2) * 2);
    const py = 139 - sag;
    const pz = -15;
    appendPeltLayer(map, x, py, pz, x % 2 === 0 ? t.ironHi : t.ironBase, 'iron', false);
    if (x % 4 === 0 && Math.abs(x) <= 12) {
      appendPeltLayer(map, x, py - 1, pz - 1, t.frostHi, 'glaze', false);
      appendPeltLayer(map, x, py - 2, pz - 1, t.frostBase, 'glaze', false);
      appendPeltLayer(map, x, py - 3, pz - 1, t.fangWhite, 'glaze', false);
      appendPeltLayer(map, x, py - 4, pz - 1, t.fangTint, 'glaze', false);
    }
  }
}

function assembleWearable(options) {
  const sw = buildWolfSwatches(options);
  const voxelMap = new Map();
  stageFurRuffAndYoke(voxelMap, sw.tones);
  stageRearPelage(voxelMap, sw.tones);
  return {
    id: CLOAK_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: V_SIZE,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels: Array.from(voxelMap.values()) }],
  };
}

function rasterizeGrid(wearable, lod) {
  const list = wearable.wearableParts[0].voxels;
  let loX = 999, loY = 999, loZ = 999;
  let hiX = -999, hiY = -999, hiZ = -999;
  for (let i = 0; i < list.length; i += 1) {
    const v = list[i];
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const step = lod >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.ceil((hiX - loX + 1) / step) + 2,
    Math.ceil((hiY - loY + 1) / step) + 2,
    Math.ceil((hiZ - loZ + 1) / step) + 2,
    { voxelSizeMeters: V_SIZE * step, materialKeys: MATS }
  );
  const idxMap = Object.create(null);
  MATS.forEach((m, i) => { idxMap[m] = i + 1; });
  for (let i = 0; i < list.length; i += 1) {
    const v = list[i];
    grid.set(
      Math.floor((v.x - loX) / step) + 1,
      Math.floor((v.y - loY) / step) + 1,
      Math.floor((v.z - loZ) / step) + 1,
      v.color,
      idxMap[v.material] || 1
    );
  }
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  if (cfg.mode === 'wearable') return assembleWearable(cfg);

  const pal = buildWolfSwatches(cfg);
  const wearable = assembleWearable(cfg);
  const lod = Number(cfg.lodLevel ?? cfg.lod ?? 0);
  const grid = rasterizeGrid(wearable, lod);
  const handle = buildCraftAssetHandle(CLOAK_ID, grid, {
    lodLevel: lod >= 1 ? 1 : 0,
    id: CLOAK_ID,
    entryId: CLOAK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
