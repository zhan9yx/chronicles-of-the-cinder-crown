/**
 * @file src/content/packs/wardrobe/wave17b_v2/c3_cw_garment_artificer_brass_buckle_vest.js
 * Wave-27D Hero Wearable v3 Upper Outfit (outer_top, L2): Artificer Multi-Pocket Copper-Buckle Work Vest.
 * Sleeveless riveted canvas and dark hide-toned work waistcoat with triple brass front buckles,
 * twin protruding chest utility pockets, open lined collar, and deep armholes.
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

const VEST_ID = 'c3_cw_garment_artificer_brass_buckle_vest';
const SCALE_M = 0.01;
const VEST_LAYER = 2;
const VEST_MATS = Object.freeze(['fabric', 'brass', 'forged_metal']);
const VEST_MAT_MAP = Object.freeze({ fabric: 1, brass: 2, forged_metal: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: VEST_ID,
  entryId: VEST_ID,
  label: 'Artificer Multi-Pocket Copper-Buckle Work Vest',
  labelZh: '工匠多袋铜扣皮背心',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: VEST_LAYER,
  layerToken: 'L2',
  shellOffsetMeters: 0.023,
  clearanceM: 0.023,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function artificerToneMap(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const slate = normalizeHexNumber(d.primary, 0x3b4856);
  const hide = normalizeHexNumber(d.secondary, 0x623b24);
  const brass = normalizeHexNumber(d.metal, 0xd0893e);
  return {
    primary: hexNumberToString(slate),
    secondary: hexNumberToString(hide),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    tones: {
      canvasLight: scaleLinearHex(slate, 1.22),
      canvasBase: slate,
      canvasShadow: scaleLinearHex(slate, 0.72),
      hideLight: scaleLinearHex(hide, 1.18),
      hideBase: hide,
      hideDark: scaleLinearHex(hide, 0.60),
      liner: 0xbfb29d,
      brassBright: scaleLinearHex(brass, 1.22),
      brassBase: brass,
      brassAged: scaleLinearHex(brass, 0.68),
      ironPin: 0x454a52,
      ironEdge: 0x2d3138,
    },
  };
}

function vestRegionTag(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  return z < -1 ? 'BACK' : 'CHEST';
}

function checkerTone(x, y, z, cell, a, b) {
  const k = (Math.floor((x + 64) / cell) ^ Math.floor((y + 64) / cell) ^ Math.floor((z + 64) / cell)) & 1;
  return k === 0 ? a : b;
}

function sqOval(dx, dz, rx, rz) {
  return Math.pow(Math.abs(dx) / rx, 3.0) + Math.pow(Math.abs(dz) / rz, 3.0);
}

function assembleVestData(opts) {
  const pal = artificerToneMap(opts);
  const t = pal.tones;
  const cells = new Map();
  const stamp = (x, y, z, color, material, bone, regionOverride) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: regionOverride || vestRegionTag(bone, iz) });
  };

  // Fitted sleeveless work vest spanning y=89..145 centered on (-0.5, -0.5)
  for (let y = 89; y <= 145; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    let rx = 20.0;
    let rzF = 11.8;
    let rzB = 13.0;
    if (y <= 98) {
      const f = (y - 89) / 9;
      rx = 20.0 - f * 1.4;
      rzF = 11.4 - f * 0.4;
      rzB = 12.6 - f * 0.4;
    } else if (y <= 115) {
      const f = (y - 98) / 17;
      rx = 18.6 + f * 1.6;
      rzF = 11.0 + f * 1.4;
      rzB = 12.2 + f * 1.2;
    } else if (y <= 139) {
      const f = (y - 115) / 24;
      const arch = Math.sin(f * Math.PI * 0.85) * 1.2;
      rx = 20.6 + arch;
      rzF = 12.6 + arch * 0.7;
      rzB = 13.6 + arch * 0.5;
    } else {
      const f = (y - 139) / 6;
      rx = 21.2 - f * 2.0;
      rzF = 12.2 - f * 1.2;
      rzB = 13.4 - f * 1.2;
    }
    const thick = y >= 140 ? 1.8 : 1.7;

    for (let z = -17; z <= 17; z += 1) {
      const dz = z + 0.5;
      const rz = dz >= 0 ? rzF : rzB;
      for (let x = -23; x <= 22; x += 1) {
        const dx = x + 0.5;
        const outer = sqOval(dx, dz, rx, rz);
        const inner = sqOval(dx, dz, Math.max(2, rx - thick), Math.max(2, rz - thick));
        if (outer > 1.0 || inner < 1.0) continue;

        // Clear front hem for thigh swing in step/stride poses
        if (y <= 95 && dz > -2) continue;
        // Deep sleeveless armholes clear of arms in step pose
        if (y >= 117 && y <= 144 && Math.abs(dx) > rx - 4.4 && dz >= -10.5 && dz <= 7.5) continue;
        // Open U-shaped collar opening
        if (y >= 142 && Math.abs(dx) < 8.4 && dz > -7.5 && dz < 4.5) continue;
        if (y >= 136 && dz > 3.0 && Math.abs(dx) < (y - 135) * 0.92) continue;

        const isYoke = y >= 135;
        const isHem = y <= 92;
        const isStrap = dz > 4 && (y === 99 || y === 100 || y === 110 || y === 111 || y === 121 || y === 122);
        const isCenterSeam = dz > 4 && Math.abs(dx) <= 1.2;
        const isBackStrap = dz < -4 && (y === 106 || y === 107);

        let col = checkerTone(x, y, z, 3, t.canvasBase, t.canvasLight);
        let mat = 'fabric';

        if (y >= 143 && Math.abs(dx) <= 14.0 && inner < 2.2) {
          col = t.liner;
          mat = 'fabric';
        } else if (isStrap && Math.abs(dx) <= 2.6) {
          col = checkerTone(x, y, z, 2, t.brassBright, t.brassBase);
          mat = 'brass';
        } else if (isStrap || isCenterSeam || isBackStrap) {
          col = isBackStrap && Math.abs(dx) <= 2.0 ? (y === 106 ? t.ironEdge : t.ironPin) : t.hideDark;
          mat = isBackStrap && Math.abs(dx) <= 2.0 ? 'forged_metal' : 'fabric';
        } else if (isYoke || isHem) {
          col = checkerTone(x, y, z, 2, t.hideBase, t.hideLight);
          mat = 'fabric';
        } else if (dz < -4 && Math.abs(dx) <= 1.2) {
          col = t.canvasShadow;
          mat = 'fabric';
        }

        stamp(x, y, z, col, mat, bone);
        if (isStrap && Math.abs(dx) <= 2.2) {
          stamp(x, y, z + 1, y === 100 ? t.brassAged : t.brassBright, 'brass', bone);
        }
        if (isHem && dz > 5 && (x === -10 || x === -5 || x === 5 || x === 10)) {
          stamp(x, y, z, y === 91 ? t.brassAged : (y === 90 ? t.ironEdge : t.hideDark), y === 91 ? 'brass' : (y === 90 ? 'forged_metal' : 'fabric'), bone);
        }
      }
    }
  }

  // Twin protruding riveted chest utility pockets (attached directly to front shell)
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -12 : 5;
    const x1 = side < 0 ? -6 : 11;
    for (let y = 123; y <= 132; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const zBase = 13;
        const isFlap = y >= 130;
        const isRivet = y === 130 && (x === x0 + 1 || x === x1 - 1);
        const col = isRivet ? (side < 0 ? t.brassBright : t.brassAged) : (isFlap ? (y === 132 ? t.ironEdge : t.hideDark) : checkerTone(x, y, zBase, 2, t.hideBase, t.hideLight));
        const mat = isRivet ? 'brass' : (y === 132 ? 'forged_metal' : 'fabric');
        stamp(x, y, zBase, col, mat, 'chest');
        stamp(x, y, zBase - 1, t.hideDark, 'fabric', 'chest');
      }
    }
  }

  // Fitted inner work-shirt sleeves on upperArm.L/R (y=114..136) and forearm.L/R (y=96..109)
  for (const sgn of [-1, 1]) {
    const uaBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const uaReg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faBone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const faReg = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';
    // Rounded continuous shoulder cap dome bridging vest armhole (y=144) down into upper sleeve (y=132)
    for (let y = 132; y <= 144; y += 1) {
      const f = (144 - y) / 12;
      const cxL = -19.2 - f * 3.3;
      const cx = sgn < 0 ? cxL : (-cxL - 1.0);
      const cz = -1.6;
      const rx = 7.4 + Math.sin(f * Math.PI * 0.5) * 0.8;
      const rz = 8.4 + Math.sin(f * Math.PI * 0.5) * 0.8;
      const isTopCap = y >= 142;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          if (sgn < 0 ? x > -15 : x < 14) continue;
          const dx = x - cx;
          const dz = z - cz;
          const o = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          if (o > 1.0) continue;
          const i = (dx * dx) / ((rx - 1.7) * (rx - 1.7)) + (dz * dz) / ((rz - 1.7) * (rz - 1.7));
          if (!isTopCap && i < 1.0) continue;
          const isTrim = y === 132 || y >= 143;
          stamp(x, y, z, isTrim ? t.hideBase : checkerTone(x, y, z, 2, t.liner, t.canvasLight), 'fabric', uaBone, uaReg);
        }
      }
    }
    // Upper sleeve y=114..132
    for (let y = 114; y <= 132; y += 1) {
      const frac = (y - 112) / 24;
      const cxL = -27.0 + frac * 4.5;
      const cx = sgn < 0 ? cxL : (-cxL - 1.0);
      const cz = -2.2 + frac * 0.6;
      const rx = 7.4;
      const rz = 8.2;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const o = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          const i = (dx * dx) / ((rx - 1.6) * (rx - 1.6)) + (dz * dz) / ((rz - 1.6) * (rz - 1.6));
          if (o > 1.0 || i < 1.0) continue;
          if (y >= 118 && Math.abs(x + 0.5) < 17.5) continue;
          const isTrim = y === 132;
          stamp(x, y, z, isTrim ? t.hideBase : checkerTone(x, y, z, 2, t.liner, t.canvasLight), 'fabric', uaBone, uaReg);
        }
      }
    }
    // Continuous tapered elbow bridge connecting upper sleeve (y=114) to forearm sleeve (y=109)
    for (let y = 109; y <= 114; y += 1) {
      const f = (114 - y) / 5;
      const cx0 = sgn < 0 ? -26.6 : 25.6;
      const cx1 = sgn < 0 ? -27.8 : 26.8;
      const bx = cx0 + (cx1 - cx0) * f;
      const bz = -2.1 + (-0.2 - (-2.1)) * f;
      const rx = 7.4 + (6.4 - 7.4) * f;
      const rz = 8.2 + (7.4 - 8.2) * f;
      const bone = y >= 112 ? uaBone : faBone;
      const reg = y >= 112 ? uaReg : faReg;
      for (let z = Math.floor(bz - rz - 1); z <= Math.ceil(bz + rz + 1); z += 1) {
        for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x += 1) {
          const dx = x - bx;
          const dz = z - bz;
          const o = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          const i = (dx * dx) / ((rx - 1.6) * (rx - 1.6)) + (dz * dz) / ((rz - 1.6) * (rz - 1.6));
          if (o > 1.0 || i < 1.0) continue;
          stamp(x, y, z, checkerTone(x, y, z, 2, t.liner, t.canvasLight), 'fabric', bone, reg);
        }
      }
    }
    // Forearm sleeve y=96..109
    for (let y = 96; y <= 109; y += 1) {
      const f = (109 - y) / 13;
      const fx = sgn < 0 ? (-27.8 - f * 1.4) : (26.8 + f * 1.4);
      const fz = -0.2 + f * 2.0;
      const rx = 6.4;
      const rz = 7.4;
      for (let z = Math.floor(fz - rz - 1); z <= Math.ceil(fz + rz + 1); z += 1) {
        for (let x = Math.floor(fx - rx - 1); x <= Math.ceil(fx + rx + 1); x += 1) {
          const dx = x - fx;
          const dz = z - fz;
          const o = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          const i = (dx * dx) / ((rx - 1.5) * (rx - 1.5)) + (dz * dz) / ((rz - 1.5) * (rz - 1.5));
          if (o > 1.0 || i < 1.0) continue;
          const isCuff = y === 96;
          stamp(x, y, z, isCuff ? t.hideBase : checkerTone(x, y, z, 2, t.liner, t.canvasLight), 'fabric', faBone, faReg);
        }
      }
    }
  }

  const grouped = new Map();
  for (const v of cells.values()) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  const wearable = {
    id: VEST_ID,
    name: VEST_ID,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: VEST_LAYER,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...cells.values()] };
}

function toCraftGrid(voxels, lodLevel) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((hiX - loX + 1) / stride) + 2,
    Math.ceil((hiY - loY + 1) / stride) + 2,
    Math.ceil((hiZ - loZ + 1) / stride) + 2,
    { voxelSizeMeters: SCALE_M * stride, materialKeys: VEST_MATS }
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - loX) / stride) + 1,
      Math.floor((v.y - loY) / stride) + 1,
      Math.floor((v.z - loZ) / stride) + 1,
      v.color,
      VEST_MAT_MAP[v.material] || 1
    );
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = assembleVestData(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = toCraftGrid(voxels, lod);
  const handle = buildCraftAssetHandle(VEST_ID, grid, {
    lodLevel: lod,
    id: VEST_ID,
    entryId: VEST_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: VEST_LAYER,
    shellOffsetMeters: 0.023,
    clearanceM: 0.023,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: Math.min(4, Math.max(1, handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? VEST_MATS.length)),
    },
    wearable,
    grid,
    materialKeys: VEST_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
