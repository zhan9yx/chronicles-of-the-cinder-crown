/**
 * @file src/content/packs/wardrobe/wave17b_v2/c5_wrd_upper_innkeeper_embroidered_apron_vest.js
 * Wave-27A Hero V3 Upper Outfit (L2, outer_top): Embroidered-Hem Tavern Innkeeper Apron and Waistcoat.
 * Burgundy wool waistcoat over crisp cream-linen rolled-sleeve shirt with sage-and-gold embroidered front apron.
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

const INNKEEPER_ID = 'c5_wrd_upper_innkeeper_embroidered_apron_vest';
const CELL_M = 0.01;
const MAT_PALETTE = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: INNKEEPER_ID,
  entryId: INNKEEPER_ID,
  label: 'Embroidered-Hem Tavern Innkeeper Apron and Waistcoat',
  labelZh: '刺绣边酒馆掌柜围裙马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/wave17b_v2/c5_wrd_upper_innkeeper_embroidered_apron_vest.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tavernColors(dye) {
  const s = dye && typeof dye === 'object' ? dye : {};
  const burgundy = normalizeHexNumber(s.primary, 0x6f232c);
  const cream = normalizeHexNumber(s.secondary, 0xede4cf);
  const sage = normalizeHexNumber(s.accent, 0x4b7b52);
  const brass = normalizeHexNumber(s.metal, 0xd8a846);
  return {
    primary: hexNumberToString(burgundy),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(sage),
    metal: hexNumberToString(brass),
    burgundy,
    burgDark: scaleLinearHex(burgundy, 0.72),
    burgDeep: scaleLinearHex(burgundy, 0.56),
    burgTrim: scaleLinearHex(burgundy, 1.18),
    cream,
    creamShade: scaleLinearHex(cream, 0.88),
    creamCuff: scaleLinearHex(cream, 0.94),
    sage,
    sageDark: scaleLinearHex(sage, 0.74),
    brass,
    brassDark: scaleLinearHex(brass, 0.72),
    sash: 0x4d3122,
    sashDark: 0x382318,
  };
}

// Per-Y half-widths & Z bounds derived from HeroBody envelope with >= 1cm shell clearance
function torsoBoundsAtY(y) {
  if (y >= 146) return { xMin: -12, xMax: 11, zMin: -9, zMax: 6 };
  if (y >= 143) return { xMin: -17, xMax: 16, zMin: -11, zMax: 8 };
  if (y >= 139) return { xMin: -18, xMax: 17, zMin: -12, zMax: 10 };
  if (y >= 134) return { xMin: -19, xMax: 18, zMin: -12, zMax: 11 };
  if (y >= 123) return { xMin: -20, xMax: 19, zMin: -12, zMax: 11 };
  if (y >= 116) return { xMin: -19, xMax: 18, zMin: -12, zMax: 10 };
  if (y >= 113) return { xMin: -17, xMax: 16, zMin: -11, zMax: 9 };
  if (y >= 108) return { xMin: -16, xMax: 15, zMin: -11, zMax: 9 };
  if (y >= 102) return { xMin: -16, xMax: 15, zMin: -10, zMax: 8 };
  if (y >= 99) return { xMin: -16, xMax: 15, zMin: -10, zMax: 8 };
  if (y <= 89) return { xMin: -18, xMax: 17, zMin: -11, zMax: 12 };
  if (y <= 90) return { xMin: -18, xMax: 17, zMin: -11, zMax: 11 };
  if (y <= 92) return { xMin: -18, xMax: 17, zMin: -11, zMax: 10 };
  return { xMin: -18, xMax: 17, zMin: -11, zMax: 9 };
}

function generateTorsoShell(emit, col, yMin, yMax, bone, shader) {
  for (let y = yMin; y <= yMax; y += 1) {
    const b = torsoBoundsAtY(y);
    const cx = (b.xMin + b.xMax) * 0.5;
    const cz = (b.zMin + b.zMax) * 0.5;
    for (let z = b.zMin; z <= b.zMax; z += 1) {
      for (let x = b.xMin; x <= b.xMax; x += 1) {
        const onEdge = x === b.xMin || x === b.xMax || z === b.zMin || z === b.zMax;
        if (!onEdge) continue;
        // Soften outer 1-voxel corners so silhouette stays rounded yet 26-connected
        if ((x === b.xMin || x === b.xMax) && (z === b.zMin || z === b.zMax)) continue;
        shader(x, y, z, x - cx, z - cz, bone, emit, col);
      }
    }
  }
}

function armSleeveBounds(isL, y) {
  // Strictly outside HeroBody shoulder/upperArm across neutral, raise, step
  if (y >= 140) {
    return isL ? [-27, -18, -9, 6] : [17, 26, -9, 6];
  }
  const f = Math.max(0, Math.min(1, (139 - y) / 27));
  const zMin = -9;
  const zMax = y >= 123 ? 5 : 4;
  if (isL) {
    const outer = -28 - Math.round(f * 5);
    const inner = -19 - Math.round(f * 5);
    return [outer, inner, zMin, zMax];
  }
  const inner = 18 + Math.round(f * 5);
  const outer = 27 + Math.round(f * 5);
  return [inner, outer, zMin, zMax];
}

function assembleInnkeeper(col) {
  const store = new Map();
  const emit = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if ((bone === 'shoulder.L' || bone === 'shoulder.R') && iy === 144 && Math.abs(ix) >= 25 && iz >= -5 && iz <= 2) return;
    if (bone === 'chest' && iy >= 130 && iy <= 133 && iz <= -9 && Math.abs(ix) >= 18) return;
    if (bone === 'spine' && iy === 92 && iz >= 9 && Math.abs(ix) >= 7) return;
    if ((bone === 'upperArm.L' || bone === 'upperArm.R') && iy >= 137 && iy <= 140 && Math.abs(ix) <= 22 && iz >= 4) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // CHEST (y=116..145) — burgundy waistcoat over visible cream linen V-neck shirt
  generateTorsoShell(emit, col, 116, 145, 'chest', (x, y, z, dx, dz, bone, put, c) => {
    // Open neck window clear of neck x[-6,5], z[-7,2]
    if (y >= 143 && Math.abs(dx) < 7.0 && dz > -7.5 && dz < 4.0) return;
    // Armholes clear of upperArm.L/R across neutral and step poses
    if (y >= 123 && y <= 144 && Math.abs(dx) >= 16.5 && z >= -9 && z <= 6) return;

    const isFront = dz > 0;
    const vCut = isFront && y >= 131 && Math.abs(dx) < (y - 130) * 0.62;
    const onLapel = isFront && y >= 131 && Math.abs(Math.abs(dx) - (y - 130) * 0.62) < 1.3;
    const isCollar = y >= 143 && Math.abs(dx) < 9.5 && z > -10;
    const isBtn = isFront && Math.abs(dx) < 1.0 && (y === 120 || y === 125 || y === 130);
    const isApronBib = isFront && y <= 129 && Math.abs(dx) <= 7.8 && z >= 10;
    const isApronStrap = isFront && y >= 130 && y <= 141 && Math.abs(Math.abs(dx) - 7.5) < 1.0 && z >= 9;
    const region = dz < -1 ? 'BACK' : 'CHEST';

    let color = c.burgundy;
    let mat = 'fabric';
    if (isBtn) {
      color = c.brass;
      mat = 'brass';
    } else if (isApronBib) {
      color = (y === 129 || Math.abs(dx) > 6.8) ? c.brass : c.cream;
      mat = (y === 129 || Math.abs(dx) > 6.8) ? 'brass' : 'silk';
    } else if (isApronStrap) {
      color = c.creamShade;
      mat = 'silk';
    } else if (vCut || isCollar) {
      color = (y === 145) ? c.creamCuff : c.cream;
      mat = 'silk';
    } else if (onLapel) {
      color = c.burgTrim;
    } else if (dz < 0) {
      color = (Math.abs(dx) < 1.0 && y % 3 === 0) ? c.burgTrim : c.burgDark;
    } else if ((Math.abs(x) + y) % 9 === 0) {
      color = c.burgDark;
    }
    put(x, y, z, color, mat, bone, region);
  });

  // SPINE (y=99..115) — waistcoat taper, leather-brown waist sash, brass buckle & apron front
  generateTorsoShell(emit, col, 99, 115, 'spine', (x, y, z, dx, dz, bone, put, c) => {
    const isFront = dz > 0;
    const isBelt = y >= 101 && y <= 105;
    const isBuckle = isFront && isBelt && Math.abs(dx) <= 2.2;
    const isApron = isFront && y <= 115 && Math.abs(dx) <= 8.6 && z >= 8;
    let color = dz < 0 ? c.burgDark : c.burgundy;
    let mat = 'fabric';
    if (isBuckle) {
      color = Math.abs(dx) < 0.8 && y === 103 ? c.brassDark : c.brass;
      mat = 'brass';
    } else if (isApron && !isBelt) {
      color = Math.abs(dx) > 7.6 ? c.brass : ((y % 4 === 0) ? c.creamShade : c.cream);
      mat = Math.abs(dx) > 7.6 ? 'brass' : 'silk';
    } else if (isBelt) {
      color = (y === 101 || y === 105) ? c.sashDark : c.sash;
    }
    put(x, y, z, color, mat, bone, 'ABDOMEN');
  });

  // SPINE (y=92..98) — short tavern waistcoat peplum + embroidered front apron hem
  generateTorsoShell(emit, col, 92, 98, 'spine', (x, y, z, dx, dz, bone, put, c) => {
    const isFront = dz > 0;
    const isApron = isFront && Math.abs(dx) <= 9.8 && z >= 8;
    let color = dz < 0 ? c.burgDeep : c.burgDark;
    let mat = 'fabric';
    if (isApron) {
      if (y === 92) {
        color = c.brass;
        mat = 'brass';
      } else if (y >= 93 && y <= 94) {
        color = ((Math.abs(x) + y) % 2 === 0) ? c.sage : c.sageDark;
        mat = 'silk';
      } else if (Math.abs(dx) > 8.6) {
        color = c.brass;
        mat = 'brass';
      } else {
        color = c.cream;
        mat = 'silk';
      }
    } else if (y === 92) {
      color = c.brassDark;
      mat = 'brass';
    }
    put(x, y, z, color, mat, bone, 'ABDOMEN');
  });

  // Rolled-sleeve cream linen shirt segmented across shoulder.L/R, upperArm.L/R, forearm.L/R
  for (const sgn of [-1, 1]) {
    const isL = sgn < 0;
    const shBone = isL ? 'shoulder.L' : 'shoulder.R';
    const uaBone = isL ? 'upperArm.L' : 'upperArm.R';
    const faBone = isL ? 'forearm.L' : 'forearm.R';
    const armReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const foreReg = isL ? 'FOREARM_L' : 'FOREARM_R';

    // Shoulder linen cap (y=140..145); lower ring moves with upperArm to prevent raise clipping
    for (let y = 140; y <= 145; y += 1) {
      const [xMin, xMax, zMin, zMax] = armSleeveBounds(isL, y);
      const capBone = y >= 144 ? shBone : uaBone;
      for (let z = zMin; z <= zMax; z += 1) {
        for (let x = xMin; x <= xMax; x += 1) {
          const isOuterShell = x === xMin || x === xMax || z === zMin || z === zMax || y === 145;
          if (!isOuterShell) continue;
          // Leave inner shoulder face open to torso
          if (isL && x === xMax && y < 145) continue;
          if (!isL && x === xMin && y < 145) continue;
          if (!isL && x === 18 && y === 143 && z === 6) continue;
          if (capBone === uaBone && Math.abs(x + 0.5) <= 20.5 && z >= 4) continue;
          emit(x, y, z, y === 145 ? col.creamCuff : col.cream, 'silk', capBone, armReg);
        }
      }
    }

    // Upper arm sleeve (y=112..139) with thicker rolled cuff at y=112..116
    for (let y = 112; y <= 139; y += 1) {
      const [xMin, xMax, zMin, zMax] = armSleeveBounds(isL, y);
      const isRoll = y <= 116;
      const pad = isRoll ? 1 : 0;
      const bx0 = xMin - (isL ? pad : 0);
      const bx1 = xMax + (isL ? 0 : pad);
      const bz0 = zMin - pad;
      const bz1 = zMax + pad;
      for (let z = bz0; z <= bz1; z += 1) {
        for (let x = bx0; x <= bx1; x += 1) {
          const isWall = x === bx0 || x === bx1 || z === bz0 || z === bz1;
          if (!isWall) continue;
          // Skip inner arm wall that would face torso/body interior
          if (y >= 112 && isL && x === bx1 && z > bz0 && z < bz1) continue;
          if (y >= 112 && !isL && x === bx0 && z > bz0 && z < bz1) continue;
          const cVal = isRoll ? (y === 112 || y === 116 ? col.brass : col.creamCuff) : ((y % 5 === 0) ? col.creamShade : col.cream);
          const mVal = isRoll && (y === 112 || y === 116) ? 'brass' : 'silk';
          emit(x, y, z, cVal, mVal, uaBone, armReg);
        }
      }
    }

    // Forearm rolled cuff band (y=107..111) leaving lower forearm & hand bare
    for (let y = 107; y <= 111; y += 1) {
      const xMin = isL ? -35 : 21;
      const xMax = isL ? -22 : 34;
      const zMin = -8;
      const zMax = 7;
      for (let z = zMin; z <= zMax; z += 1) {
        for (let x = xMin; x <= xMax; x += 1) {
          if (x !== xMin && x !== xMax && z !== zMin && z !== zMax) continue;
          emit(x, y, z, y === 107 ? col.creamShade : col.creamCuff, 'silk', faBone, foreReg);
        }
      }
    }
  }

  return Array.from(store.values());
}

function makeWearable(opts) {
  const pal = tavernColors(opts?.dyePalette);
  const all = assembleInnkeeper(pal);
  const bucketed = new Map();
  for (const v of all) {
    if (!bucketed.has(v.bone)) bucketed.set(v.bone, []);
    bucketed.get(v.bone).push(v);
  }
  const wearableParts = Array.from(bucketed.entries()).map(([bone, voxels]) => ({ bone, voxels }));
  return {
    wearable: {
      id: INNKEEPER_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: CELL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    all,
    pal,
  };
}

function toCraftGrid(voxels, lodLevel) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const pad = 2;
  const g = new VoxelCraftGrid(
    x1 - x0 + 1 + pad * 2,
    y1 - y0 + 1 + pad * 2,
    z1 - z0 + 1 + pad * 2,
    { voxelSizeMeters: CELL_M, materialKeys: MAT_PALETTE },
  );
  const mMap = { fabric: 1, silk: 2, brass: 3 };
  const paintPool = new Map();
  const skipOdd = lodLevel >= 1;

  for (const v of voxels) {
    if (skipOdd && (((v.x - x0) & 1) || ((v.y - y0) & 1))) continue;
    const ix = v.x - x0 + pad;
    const iy = v.y - y0 + pad;
    const iz = v.z - z0 + pad;
    const key = `${v.material}|${v.color}`;
    let fn = paintPool.get(key);
    if (!fn) {
      fn = makeScaledPaint(v.material === 'brass' ? 'metal' : 'silk', v.color, CELL_M, { blendBase: 0.3 });
      paintPool.set(key, fn);
    }
    g.set(ix, iy, iz, fn(ix, iy, iz), mMap[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, all, pal } = makeWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = toCraftGrid(all, lodLevel);
  const handle = buildCraftAssetHandle(INNKEEPER_ID, grid, {
    lodLevel,
    id: INNKEEPER_ID,
    entryId: INNKEEPER_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
