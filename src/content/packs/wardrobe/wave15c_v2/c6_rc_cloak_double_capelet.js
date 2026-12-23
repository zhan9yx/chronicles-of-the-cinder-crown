/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_cloak_double_capelet.js
 * Wave-27D Hero Wearable v3 Cape (G-OPT13, L4): Double-Tiered Scholar Capelet.
 * Two-tier coachman shoulder capelet: scalloped burgundy upper tier overhanging
 * a wider slate-teal pleated lower tier, high flared collar, and twin brass brooches with chain.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const DOUBLE_ID = 'c6_rc_cloak_double_capelet';
const STEP = 0.01;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DOUBLE_ID,
  entryId: DOUBLE_ID,
  label: 'Double-Tiered Scholar Capelet',
  labelZh: '双层叠檐披肩',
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
  voxelSizeMeters: STEP,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  occludesBodyRegions: Object.freeze([]),
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.03 }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tieredPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const teal = normalizeHexNumber(s.primary, 0x2a4854);
  const burg = normalizeHexNumber(s.secondary, 0x732432);
  const brass = normalizeHexNumber(s.metal, 0xdca84a);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(burg),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    shades: {
      tealHi: 0x396070,
      tealMid: teal,
      tealDeep: 0x1d343d,
      tealDark: 0x15262d,
      burgHi: 0x8f3040,
      burgMid: burg,
      burgDeep: 0x571a25,
      burgDark: 0x42121b,
      brassHi: 0xf0be5c,
      brassMid: brass,
      brassLow: 0xb08432,
      brassDark: 0x856221,
    },
  };
}

function assembleCapelet(sh) {
  const gridMap = new Map();
  const putVoxel = (x, y, z, color, material, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const obj = { x: ix, y: iy, z: iz, color, material, bone: 'chest', region };
    if (cloth) obj.cloth = true;
    gridMap.set(`${ix},${iy},${iz}`, obj);
  };

  const cellVar = (x, y, n = 3) => Math.abs((Math.floor(x / 3) * 19 + Math.floor(y / 3) * 7) % n);

  // High flared scholar stand-up collar (y=147..156, z=-14..-16)
  for (let y = 147; y <= 156; y += 1) {
    const lift = (y - 147) / 9;
    const span = Math.round(11 + lift * 2.5);
    const zBack = -14 - Math.round(lift * 1.5);
    for (let x = -span; x <= span; x += 1) {
      const topTrim = y === 156;
      const sideTrim = Math.abs(x) === span;
      const col = topTrim ? sh.brassHi : (sideTrim ? sh.brassMid : (cellVar(x, y, 2) === 0 ? sh.burgHi : sh.burgMid));
      const mat = (topTrim || sideTrim) ? 'brass' : 'silk';
      putVoxel(x, y, zBack, col, mat, 'BACK', false);
      putVoxel(x, y, zBack - 1, topTrim ? sh.brassMid : sh.burgDeep, mat, 'BACK', false);
    }
  }

  // Stepped burgundy shoulder straps connecting collar to front brooches (y=150..151)
  for (const side of [-1, 1]) {
    for (let z = -15; z <= 11; z += 1) {
      const f = (z + 15) / 26;
      const capX = Math.round(16 - f * 5);
      for (let ax = 7; ax <= capX; ax += 1) {
        const outer = ax === capX;
        putVoxel(side * ax, 150, z, outer ? sh.brassMid : sh.burgMid, outer ? 'brass' : 'silk', 'CHEST', false);
        if (!outer && z <= 8) {
          putVoxel(side * ax, 151, z, sh.burgHi, 'silk', 'CHEST', false);
        }
      }
    }
  }

  // Front collar lapels, twin brass lion brooches, and sagging brass chain (z=11..13)
  for (let y = 139; y <= 150; y += 1) {
    const hw = y >= 145 ? 11 : 9;
    for (let x = -hw; x <= hw; x += 1) {
      if (y >= 146 && Math.abs(x) <= 5) continue;
      if (y <= 141 && Math.abs(x) <= 4) continue;
      const trim = y === 139 || Math.abs(x) === hw;
      putVoxel(x, y, 11, trim ? sh.brassMid : sh.burgMid, trim ? 'brass' : 'silk', 'CHEST', false);
    }
  }
  for (let dx = -6; dx <= 6; dx += 1) {
    const sag = Math.round((1 - (dx / 6) ** 2) * 2.5);
    const cy = 143 - sag;
    putVoxel(dx, cy, 12, Math.abs(dx) % 2 === 0 ? sh.brassHi : sh.brassMid, 'brass', 'CHEST', false);
    if (Math.abs(dx) >= 5) {
      putVoxel(dx, 144, 12, sh.brassHi, 'brass', 'CHEST', false);
      putVoxel(dx, 142, 12, sh.brassLow, 'brass', 'CHEST', false);
      putVoxel(dx, 143, 13, sh.brassHi, 'brass', 'CHEST', false);
    }
  }

  // Lower tier: wide pleated slate-teal cape with 10-lobe scalloped brass hem (y=90..145)
  for (let y = 90; y <= 145; y += 1) {
    const t = (145 - y) / 55;
    const hw = Math.round(16 + t * 11.5);
    const zIn = -14 - Math.round(t * 1.5);
    for (let x = -hw; x <= hw; x += 1) {
      const lobe = Math.round((Math.sin((x / hw) * Math.PI * 5) * 0.5 + 0.5) * 4.0);
      if (y < 90 + lobe) continue;
      const hemRim = y <= 92 + lobe;
      const sideEdge = Math.abs(x) >= hw - 1;
      const pleat = Math.round(Math.cos((x / hw) * Math.PI * 4) * 1.1);
      const zOut = zIn - 1 - Math.max(0, pleat);
      const v = cellVar(x, y, 4);
      const isCloth = y <= 142;

      for (let z = zIn; z >= zOut; z -= 1) {
        let col = [sh.tealHi, sh.tealMid, sh.tealDeep, sh.tealDark][v];
        let mat = 'fabric';
        if (hemRim && z === zOut) {
          col = y === 90 + lobe ? sh.brassDark : sh.brassHi;
          mat = 'brass';
        } else if (sideEdge) {
          col = sh.brassLow;
          mat = 'brass';
        } else if (z > zOut) {
          col = sh.tealDark;
        }
        putVoxel(x, y, z, col, mat, 'BACK', isCloth);
      }
    }
  }

  // Upper tier: stepped scalloped burgundy silk capelet overhanging lower tier by 2-3cm (y=120..147)
  for (let y = 120; y <= 147; y += 1) {
    const u = (147 - y) / 27;
    const hw = Math.round(14 + u * 11.0);
    const zBack = -16 - Math.round(u * 2.5);
    for (let x = -hw; x <= hw; x += 1) {
      const scallop = Math.round((Math.cos((x / hw) * Math.PI * 4) * 0.5 + 0.5) * 3.5);
      if (y < 120 + scallop) continue;
      const rim = y <= 121 + scallop;
      const v = cellVar(x, y, 3);
      const col = rim ? sh.brassHi : [sh.burgHi, sh.burgMid, sh.burgDeep][v];
      const mat = rim ? 'brass' : 'silk';
      // Keep fused solidly down to -14 at top so components26 === 1
      const zStart = y >= 140 ? -14 : zBack + 1;
      for (let z = zStart; z >= zBack; z -= 1) {
        putVoxel(x, y, z, z === zBack ? col : sh.burgDark, z === zBack ? mat : 'silk', 'BACK', y <= 142);
      }
    }
  }

  return [...gridMap.values()];
}

function voxelsToCraftGrid(voxels) {
  let x0 = Infinity; let y0 = Infinity; let z0 = Infinity;
  let x1 = -Infinity; let y1 = -Infinity; let z1 = -Infinity;
  for (const v of voxels) {
    x0 = Math.min(x0, v.x); y0 = Math.min(y0, v.y); z0 = Math.min(z0, v.z);
    x1 = Math.max(x1, v.x); y1 = Math.max(y1, v.y); z1 = Math.max(z1, v.z);
  }
  const vg = new VoxelCraftGrid(
    Math.max(4, x1 - x0 + 3),
    Math.max(4, y1 - y0 + 3),
    Math.max(4, z1 - z0 + 3),
    { voxelSizeMeters: STEP, materialKeys: MATS },
  );
  for (const v of voxels) {
    const idx = MATS.indexOf(v.material) + 1;
    vg.set(v.x - x0 + 1, v.y - y0 + 1, v.z - z0 + 1, v.color, idx > 0 ? idx : 1);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = tieredPalette(o);
  const vox = assembleCapelet(pal.shades);
  const wearable = {
    id: DOUBLE_ID,
    name: DOUBLE_ID,
    voxelSizeMeters: STEP,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.03 },
    wearableParts: [{ bone: 'chest', voxels: vox }],
  };
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const grid = voxelsToCraftGrid(vox);
  const handle = buildCraftAssetHandle(DOUBLE_ID, grid, {
    lodLevel,
    id: DOUBLE_ID,
    entryId: DOUBLE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
