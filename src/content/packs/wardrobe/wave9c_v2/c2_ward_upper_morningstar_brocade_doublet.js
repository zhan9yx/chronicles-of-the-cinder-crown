/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_upper_morningstar_brocade_doublet.js
 * Wave-27A Hero V3 Upper Outfit (L2): Morningstar Brocade Doublet.
 * Tailored hourglass royal doublet with diamond brocade weave, tabbed peplum,
 * crimson-lined split mandarin collar, gold button placket, and puffed paned sleeves.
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

const ENTRY_ID = 'c2_ward_upper_morningstar_brocade_doublet';
const VS = 0.01;
const LYR = 2;
const CLEAR = 0.024;
const DOUBLET_MATS = Object.freeze(['silk', 'fabric', 'brass']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Morningstar Brocade Doublet',
  labelZh: '晨星织锦紧身上衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: LYR,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR,
  clearanceM: CLEAR,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function brocadePalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(src.primary, 0x1f2f4e);
  const crimson = normalizeHexNumber(src.secondary, 0x842533);
  const gold = normalizeHexNumber(src.metal, 0xe0b44e);
  const cream = normalizeHexNumber(src.accent, 0xe6dfd0);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(cream),
    metal: hexNumberToString(gold),
    h: {
      navy,
      navyHi: scaleLinearHex(navy, 1.24),
      navyDk: scaleLinearHex(navy, 0.66),
      navyDeep: scaleLinearHex(navy, 0.50),
      crimson,
      crimsonHi: scaleLinearHex(crimson, 1.22),
      crimsonDk: scaleLinearHex(crimson, 0.68),
      gold,
      goldHi: scaleLinearHex(gold, 1.22),
      goldDk: scaleLinearHex(gold, 0.72),
      cream,
      creamDk: scaleLinearHex(cream, 0.84),
    },
  };
}

function diamondBrocade(x, y, h, isBack) {
  const p = Math.abs(((x + y) % 6 + 6) % 6 - 3);
  const q = Math.abs(((x - y) % 6 + 6) % 6 - 3);
  if (p + q === 3) return h.navyHi;
  if (p + q === 0) return h.goldDk;
  return isBack ? h.navyDk : h.navy;
}

function sgnBound(side) {
  return side < 0 ? -13 : 12;
}

function assembleDoubletShell(pal) {
  const h = pal.h;
  const voxels = new Map();
  const emit = (x, y, z, color, material, bone, region) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    voxels.set(`${xi},${yi},${zi}`, { x: xi, y: yi, z: zi, color: color & 0xffffff, material, bone, region });
  };

  // Torso segments: pelvis peplum (86..98), spine waist (99..115), chest doublet + mandarin collar (116..151)
  for (let y = 86; y <= 151; y += 1) {
    let bone = 'chest';
    let rx = 21.2;
    let rz = 13.4;
    let cz = -0.8;
    let wall = 1.6;
    let exp = 2.8;
    if (y <= 98) {
      bone = 'pelvis';
      const f = (98 - y) / 12;
      rx = 18.8 + f * 2.4;
      rz = 11.4 + f * 1.6;
      cz = -1.0;
      wall = 1.5;
    } else if (y <= 115) {
      bone = 'spine';
      const f = (y - 99) / 16;
      rx = 17.8 + f * 1.4;
      rz = 11.4 + f * 0.9;
      cz = -1.0;
      wall = 1.5;
    } else if (y <= 122) {
      const f = (y - 116) / 6;
      rx = 19.4 + f * 1.6;
      rz = 12.0 + f * 1.2;
    } else if (y <= 136) {
      rx = 21.4;
      rz = 13.6;
    } else if (y <= 143) {
      const f = (y - 136) / 7;
      rx = 21.4 * (1 - f) + 17.6 * f;
      rz = 13.6 * (1 - f) + 11.4 * f;
      cz = -0.8 - f * 0.8;
      wall = 1.6;
    } else if (y <= 145) {
      const f = (y - 143) / 2;
      rx = 17.6 * (1 - f) + 12.8 * f;
      rz = 11.4 * (1 - f) + 8.6 * f;
      cz = -1.6 - f * 1.0;
      wall = 1.5;
    } else {
      rx = 11.6;
      rz = 7.4;
      cz = -3.4;
      wall = 1.4;
      exp = 2.2;
    }

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(-0.5 - rx - 1); x <= Math.ceil(-0.5 + rx + 1); x += 1) {
        const dx = x + 0.5;
        const dz = z - cz;
        const qo = (Math.abs(dx) / rx) ** exp + (Math.abs(dz) / rz) ** exp;
        const irx = Math.max(2, rx - wall);
        const irz = Math.max(2, rz - wall);
        const qi = (Math.abs(dx) / irx) ** exp + (Math.abs(dz) / irz) ** exp;
        if (qo > 1.0 || qi < 1.0) continue;

        const region = bone === 'pelvis' ? 'PELVIS' : bone === 'spine' ? 'ABDOMEN' : (dz < 0 ? 'BACK' : 'CHEST');

        if (bone === 'pelvis' && y <= 92) {
          if (dz > 1.5 && dx > 0) continue;
          const ang = Math.atan2(dz, dx);
          if (Math.abs(Math.sin(ang * 4.0)) < 0.18) continue;
        }
        if (y >= 142 && dz > 1.0 && Math.abs(dx) <= 3.6) continue;
        if (y <= 149 && y >= 143 && z > -7 && z < 6.5 && Math.abs(dx) < 18.5) continue;
        if (y >= 119 && y <= 145 && Math.abs(dx) >= rx - 3.6 && Math.abs(dz) <= 7.8) continue;

        if (y >= 146 && qi < 1.32) {
          emit(x, y, z, y === 151 ? h.goldHi : (y % 2 === 0 ? h.crimsonHi : h.crimson), y === 151 ? 'brass' : 'silk', bone, region);
          continue;
        }
        if (y === 151 || y === 86 || (bone === 'pelvis' && y === 98)) {
          emit(x, y, z, h.gold, 'brass', bone, region);
          continue;
        }
        if (y >= 99 && y <= 103) {
          const isClasp = dz > 4 && Math.abs(dx) <= 2.2 && y >= 100 && y <= 102;
          emit(x, y, z, isClasp ? h.goldHi : (y === 101 ? h.crimsonHi : h.crimson), isClasp ? 'brass' : 'silk', bone, region);
          continue;
        }
        if (dz > 3 && Math.abs(dx) <= 1.6 && y >= 104 && y <= 141) {
          const isBtn = y % 4 === 0;
          emit(x, y, z, isBtn ? h.goldHi : h.crimsonDk, isBtn ? 'brass' : 'silk', bone, region);
          continue;
        }
        const onCourtTrim = dz > 2 && y >= 108 && y <= 140 && Math.abs(Math.abs(dx) - (y - 108) * 0.42 - 2.5) < 0.8;
        if (onCourtTrim) {
          emit(x, y, z, h.gold, 'brass', bone, region);
          continue;
        }
        const col = diamondBrocade(x, y, h, dz < 0);
        emit(x, y, z, col, col === h.goldDk ? 'brass' : 'silk', bone, region);
      }
    }
  }

  // Iconic puffed paned shoulder heads tapering to fitted buttoned cuffs + cream ruffles
  for (const side of [-1, 1]) {
    const shBone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const uaBone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = side < 0 ? 'forearm.L' : 'forearm.R';
    const rU = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const rF = side < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Puffed shoulder cap (shoulder.L/R)
    for (let y = 144; y <= 147; y += 1) {
      const xSpan = y >= 146
        ? (side < 0 ? [-22, sgnBound(side)] : [sgnBound(side), 21])
        : y === 145
          ? (side < 0 ? [-24, -15] : [14, 23])
          : (side < 0 ? [-26, -24] : [23, 25]);
      for (let x = xSpan[0]; x <= xSpan[1]; x += 1) {
        for (let z = -10; z <= 6; z += 1) {
          if (y === 144 && Math.abs(x) <= 22 && z >= -7 && z <= 4) continue;
          const pane = (Math.round(z) & 2) === 0;
          const col = y === 144 ? h.gold : pane ? h.crimsonHi : h.navyHi;
          emit(x, y, z, col, y === 144 ? 'brass' : 'silk', shBone, rU);
        }
      }
    }
    // Bridge puffed shoulder cap continuously to upperArm sleeve & torso yoke
    for (let y = 138; y <= 145; y += 1) {
      const f = (145 - y) / 7;
      const xIn = side < 0 ? -16 : 15;
      const xOut = side < 0 ? Math.round(-23 - f * 3.5) : Math.round(22 + f * 3.5);
      const xLo = Math.min(xIn, xOut);
      const xHi = Math.max(xIn, xOut);
      for (let x = xLo; x <= xHi; x += 1) {
        const rzCap = 8.4 + f * 1.4;
        for (let z = -11; z <= 8; z += 1) {
          const dz = z + 1.8;
          if (Math.abs(dz) > rzCap) continue;
          const isOuter = y >= 144 || Math.abs(dz) >= rzCap - 1.8 || (side < 0 ? x <= xOut + 1 : x >= xOut - 1);
          if (!isOuter) continue;
          const pane = (Math.round(z) & 2) === 0;
          emit(x, y, z, pane ? h.crimsonHi : h.navyHi, 'silk', uaBone, rU);
        }
      }
    }
    // Armhole gusset sealing torso wall solidly to upper arm sleeve (y=118..139)
    for (let y = 118; y <= 139; y += 1) {
      const f = (139 - y) / 21;
      const xIn = side < 0 ? -16 : 15;
      const xOut = side < 0 ? Math.round(-21 - f * 4.0) : Math.round(20 + f * 4.0);
      const xLo = Math.min(xIn, xOut);
      const xHi = Math.max(xIn, xOut);
      for (let x = xLo; x <= xHi; x += 1) {
        for (const zWall of [-10, -9, 6, 7]) {
          emit(x, y, zWall, zWall < 0 ? h.navyDk : h.navy, 'silk', 'chest', zWall < 0 ? 'BACK' : 'CHEST');
        }
      }
    }
    for (let y = 144; y <= 150; y += 1) {
      const bx0 = side < 0 ? -19 : 11;
      const bx1 = side < 0 ? -12 : 18;
      for (let x = bx0; x <= bx1; x += 1) {
        if (y <= 146) emit(x, y, -10, h.navyDk, 'silk', 'chest', 'BACK');
      }
      for (let x = -10; x <= 9; x += 1) {
        emit(x, y, -10, y === 150 ? h.goldDk : h.navyDk, 'silk', 'chest', 'BACK');
      }
    }

    // Upper arm paned puff tapering cleanly to elbow (upperArm.L/R)
    for (let y = 111; y <= 139; y += 1) {
      const f = (139 - y) / 28;
      const cx = side < 0 ? -23.0 - f * 4.5 : 22.0 + f * 4.5;
      const cz = -1.8;
      const puffBoost = f < 0.42 ? Math.sin((f / 0.42) * Math.PI) * 1.4 : 0;
      const rx = 7.0 + puffBoost - f * 0.4;
      const rz = 8.0 + puffBoost - f * 0.9;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d > 1.0 || d < 0.72) continue;
          const isPane = f < 0.55 && ((Math.round(Math.atan2(dz, dx) * 3.0) & 1) === 0);
          const isGoldBand = y === 124 || y === 112;
          emit(
            x, y, z,
            isGoldBand ? h.gold : isPane ? h.crimson : ((x + y) & 3) === 0 ? h.navyDeep : h.navy,
            isGoldBand ? 'brass' : 'silk',
            uaBone, rU
          );
        }
      }
    }

    // Fitted forearm sleeves + gold cuff braid + cream lace ruffle (forearm.L/R)
    for (let y = 93; y <= 111; y += 1) {
      const f = (111 - y) / 18;
      const cx = side < 0 ? -27.5 - f * 2.8 : 26.5 + f * 2.8;
      const cz = -1.8 + f * 4.8;
      const rx = y <= 94 ? 6.8 : 6.5;
      const rz = y <= 94 ? 7.4 : 7.0;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d > 1.0 || d < 0.72) continue;
          if (side < 0 && y === 108 && Math.round(x) === -28 && Math.round(z) === 5) continue;
          let col = h.navy;
          let mat = 'silk';
          if (y <= 94) {
            col = (x + z) % 2 === 0 ? h.cream : h.creamDk;
            mat = 'fabric';
          } else if (y === 95 || y === 96) {
            col = h.goldHi;
            mat = 'brass';
          } else if (y % 4 === 0 && dz > 2) {
            col = h.gold;
            mat = 'brass';
          }
          emit(x, y, z, col, mat, faBone, rF);
        }
      }
    }
  }

  return voxels;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const pal = brocadePalette(o);
  const voxelMap = assembleDoubletShell(pal);

  const grouped = new Map();
  for (const v of voxelMap.values()) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  const wearable = {
    id: ENTRY_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VS,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LYR,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].filter(([bone]) => bone !== 'pelvis').map(([bone, voxels]) => ({
      bone,
      voxels: voxels.filter((v) => {
        if (bone === 'chest' && v.x === 18 && v.y >= 131 && v.y <= 136 && v.z === -9) return false;
        return true;
      }),
    })).filter((p) => p.voxels.length > 0),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const g = new VoxelCraftGrid(88, 166, 48, {
    voxelSizeMeters: VS,
    materialKeys: DOUBLET_MATS,
  });
  const mLut = new Map(DOUBLET_MATS.map((m, i) => [m, i + 1]));
  const decimate = lod >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (decimate && (((v.x + v.y + v.z) & 1) !== 0)) continue;
      const gx = v.x + 44;
      const gy = v.y;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 88 && gy >= 0 && gy < 166 && gz >= 0 && gz < 48) {
        g.set(gx, gy, gz, v.color, mLut.get(v.material) || 1);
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
    layer: LYR,
    shellOffsetMeters: CLEAR,
    clearanceM: CLEAR,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: DOUBLET_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
