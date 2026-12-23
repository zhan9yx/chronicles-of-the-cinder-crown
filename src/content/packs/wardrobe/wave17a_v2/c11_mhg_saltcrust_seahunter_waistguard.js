/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_saltcrust_seahunter_waistguard.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Saltcrust Spoutbeast Hunter Tassets.
 * Deep-sea tarred canvas waistguard riveted with crystalline salt-white and aqua fishscale
 * hip tassets, scalloped rear tail flap, octagonal nautical brass buckle, and twin spout-tube
 * pressure charms on the right back hip.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const ITEM_ID = 'c11_mhg_saltcrust_seahunter_waistguard';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['fabric', 'scale', 'glaze', 'brass']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Saltcrust Spoutbeast Hunter Tassets',
  labelZh: '盐壳海猎护腰',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveSeaPalette(opt) {
  const dp = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const hull = normalizeHexNumber(dp.primary, 0x263e52);
  const aqua = normalizeHexNumber(dp.secondary, 0x4a7b94);
  const salt = normalizeHexNumber(dp.accent, 0xdce4e8);
  const brass = normalizeHexNumber(dp.metal, 0xc29a48);
  const tube = 0xcabfa2;
  return {
    primary: hexNumberToString(hull),
    secondary: hexNumberToString(aqua),
    accent: hexNumberToString(salt),
    metal: hexNumberToString(brass),
    shades: {
      hullMid: hull,
      hullDark: scaleLinearHex(hull, 0.72),
      hullLit: scaleLinearHex(hull, 1.22),
      aquaMid: aqua,
      aquaLight: scaleLinearHex(aqua, 1.24),
      aquaDeep: scaleLinearHex(aqua, 0.74),
      saltBright: 0xeef3f5,
      saltMid: salt,
      saltDim: scaleLinearHex(salt, 0.84),
      tubeIvory: tube,
      tubeAged: scaleLinearHex(tube, 0.82),
      brassBright: scaleLinearHex(brass, 1.22),
      brassMid: brass,
      brassDark: scaleLinearHex(brass, 0.68),
    },
  };
}

function quantShade(x, y, z, light, mid, dark) {
  const block = (Math.floor(x / 3) + Math.floor(y / 2) + Math.floor(z / 3)) & 3;
  if (block === 0) return light;
  if (block === 3) return dark;
  return mid;
}

function buildWearableVoxels(pal) {
  const s = pal.shades;
  const store = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // HeroBody pelvis/thigh center
  const cx = -0.5;
  const cz = -1.0;

  // 1. Sturdy sea-hunter belt ring (pelvis, y=90..98)
  for (let y = 90; y <= 98; y += 1) {
    const isRim = y === 90 || y === 98;
    const isGroove = y === 94;
    const rxBase = isRim ? 19.3 : 18.8;
    const rzBase = isRim ? 12.6 : 12.2;
    const steps = 160;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const isBuckle = sa > 0.84 && Math.abs(ca) < 0.24 && y >= 91 && y <= 97;
      const isRivet = !isRim && !isBuckle && y === 92 && (i % 16 === 0);
      const isSaltTrim = isRim && ((Math.floor(i / 4) % 2) === 0);
      const thickness = isBuckle ? 2.4 : 1.5;
      for (let t = 0; t <= thickness; t += 0.6) {
        const px = cx + ca * (rxBase + t);
        const pz = cz + sa * (rzBase + t);
        if (isBuckle) {
          const innerHole = Math.abs(ca) < 0.11 && y >= 93 && y <= 95 && t > 1.0;
          const bCol = innerHole ? s.hullDark : (t > 1.6 ? s.brassBright : s.brassMid);
          put(px, y, pz, bCol, innerHole ? 'fabric' : 'brass', 'pelvis', 'WAIST');
        } else if (isRivet && t >= 0.9) {
          put(px, y, pz, s.brassBright, 'brass', 'pelvis', 'WAIST');
        } else if (isRim) {
          const rCol = isSaltTrim ? s.saltBright : s.saltDim;
          put(px, y, pz, rCol, 'glaze', 'pelvis', 'WAIST');
        } else if (isGroove && t >= 0.9) {
          put(px, y, pz, s.hullDark, 'fabric', 'pelvis', 'WAIST');
        } else {
          const col = quantShade(px, y, pz, s.hullLit, s.hullMid, s.hullDark);
          put(px, y, pz, col, 'fabric', 'pelvis', 'WAIST');
        }
      }
    }
  }

  // Octagonal raised buckle clasp prongs on front (+Z)
  for (let y = 92; y <= 96; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const edge = Math.abs(dx) === 3 || y === 92 || y === 96;
      const bCol = edge ? s.brassBright : s.brassDark;
      put(dx, y, 14, bCol, 'brass', 'pelvis', 'WAIST');
    }
    put(0, y, 15, s.brassBright, 'brass', 'pelvis', 'WAIST');
  }

  // 2. Layered fishscale salt-crystal hip tassets (split cleanly to thigh.L / thigh.R, joined at y=90)
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'thigh.L' : 'thigh.R';
    const region = side < 0 ? 'THIGH_L' : 'THIGH_R';
    const centerAng = side < 0 ? Math.PI : 0;
    for (let y = 72; y <= 90; y += 1) {
      const drop = (90 - y) / 18;
      const halfSpan = 0.68 - drop * 0.14;
      const flare = 1.6 * drop;
      const rx = 19.3 + flare;
      const rz = 12.6 + flare * 0.65;
      const rowBand = Math.floor((90 - y) / 3);
      for (let dA = -halfSpan; dA <= halfSpan; dA += 0.04) {
        const ang = centerAng + dA;
        const scallopDip = Math.cos(((dA + halfSpan) / (2 * halfSpan)) * Math.PI * 3);
        if (y <= 75 && scallopDip < -0.15) continue;
        const isEdge = y <= 76 || Math.abs(Math.abs(dA) - halfSpan) < 0.06;
        for (let t = 0; t <= 1.2; t += 0.6) {
          const px = cx + Math.cos(ang) * (rx + t);
          const pz = cz + Math.sin(ang) * (rz + t);
          if ((side < 0 && Math.round(px) > -1) || (side > 0 && Math.round(px) < 0)) continue;
          let col;
          let mat = 'scale';
          if (isEdge && (rowBand % 2 === 0)) {
            col = s.saltBright;
            mat = 'glaze';
          } else if (rowBand % 3 === 0) {
            col = quantShade(px, y, pz, s.saltBright, s.saltMid, s.saltDim);
            mat = 'glaze';
          } else if ((rowBand === 2 || rowBand === 5) && Math.abs(dA) < 0.08 && t >= 0.6) {
            col = s.brassMid;
            mat = 'brass';
          } else {
            col = quantShade(px, y, pz, s.aquaLight, s.aquaMid, s.aquaDeep);
            mat = 'scale';
          }
          put(px, y, pz, col, mat, bone, region);
        }
      }
    }
  }

  // 3. Rear scalloped sea-blue tail flap split cleanly across x=-1 | x=0
  for (let y = 74; y <= 90; y += 1) {
    const drop = (90 - y) / 16;
    const hw = Math.round(10.0 - drop * 2.2);
    const zBack = Math.round(-12.2 - drop * 2.0);
    for (let ix = -hw; ix <= hw; ix += 1) {
      if (y === 74 && (Math.abs(ix) % 3 === 1)) continue;
      const bone = ix <= -1 ? 'thigh.L' : 'thigh.R';
      const region = ix <= -1 ? 'THIGH_L' : 'THIGH_R';
      const isBorder = y <= 76 || Math.abs(ix) >= hw - 1;
      const col = isBorder
        ? quantShade(ix, y, zBack, s.saltBright, s.saltMid, s.saltDim)
        : quantShade(ix, y, zBack, s.aquaLight, s.aquaMid, s.aquaDeep);
      const mat = isBorder ? 'glaze' : 'scale';
      put(ix, y, zBack, col, mat, bone, region);
      put(ix, y, zBack - 1, isBorder ? s.saltDim : s.hullDark, isBorder ? 'glaze' : 'fabric', bone, region);
    }
  }

  // 4. Twin vertical spout-tube pressure charms mounted on right back hip (pelvis)
  const tubeCoords = [
    { x: 11, z: -14 },
    { x: 15, z: -12 },
  ];
  for (const tc of tubeCoords) {
    // Connecting brass strap into belt at y=94..96
    for (let sx = tc.x - 1; sx <= tc.x + 1; sx += 1) {
      put(sx, 95, tc.z + 2, s.brassMid, 'brass', 'pelvis', 'WAIST');
      put(sx, 95, tc.z + 3, s.brassDark, 'brass', 'pelvis', 'WAIST');
      put(sx, 94, tc.z + 2, s.hullDark, 'fabric', 'pelvis', 'WAIST');
    }
    for (let y = 89; y <= 98; y += 1) {
      const cap = y === 89 || y === 93 || y === 98;
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const col = cap
            ? (y === 98 ? s.brassBright : s.brassMid)
            : (dx === -1 ? s.tubeAged : s.tubeIvory);
          put(tc.x + dx, y, tc.z + dz, col, cap ? 'brass' : 'glaze', 'pelvis', 'WAIST');
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of store.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const [bone, voxels] of byBone.entries()) {
    wearableParts.push({ bone, voxels });
  }
  return wearableParts;
}

function buildWearableSpec(opt) {
  const pal = resolveSeaPalette(opt);
  const wearableParts = buildWearableVoxels(pal);
  return {
    wearable: {
      id: ITEM_ID,
      name: ITEM_ID,
      voxelSizeMeters: VOXEL_M,
      hostSlot: 'waist_ornament',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'belt',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
    pal,
  };
}

function rasterizeToGrid(wearableParts, lodLevel) {
  const matIndex = new Map();
  for (let i = 0; i < MAT_KEYS.length; i += 1) matIndex.set(MAT_KEYS[i], i + 1);
  const all = [];
  for (const p of wearableParts) {
    for (const v of p.voxels) all.push(v);
  }
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of all) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const sx = Math.floor((maxX - minX) / step) + 3;
  const sy = Math.floor((maxY - minY) / step) + 3;
  const sz = Math.floor((maxZ - minZ) / step) + 3;
  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: VOXEL_M * step,
    materialKeys: MAT_KEYS,
  });
  for (const v of all) {
    const gx = Math.floor((v.x - minX) / step) + 1;
    const gy = Math.floor((v.y - minY) / step) + 1;
    const gz = Math.floor((v.z - minZ) / step) + 1;
    grid.set(gx, gy, gz, v.color, matIndex.get(v.material) || 1);
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = buildWearableSpec(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel >= 1 || cfg.lod === 1) ? 1 : 0;
  const grid = rasterizeToGrid(wearable.wearableParts, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlot: 'belt',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_KEYS.length,
    },
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
