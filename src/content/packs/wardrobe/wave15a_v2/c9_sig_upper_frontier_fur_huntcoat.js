/**
 * @file src/content/packs/wardrobe/wave15a_v2/c9_sig_upper_frontier_fur_huntcoat.js
 * Wave-27A V3 Wearable Upper Outfit (G-OPT1, L3): Frontier Fur Huntcoat.
 * Rugged steppe-frontier fur-trimmed hunting parka featuring a plush wolf-pelt capelet,
 * raised resting rear hood, ivory toggle placket, diagonal quiver crossbelt, and thick fur cuffs.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HUNT_ID = 'c9_sig_upper_frontier_fur_huntcoat';
const UNIT_M = 0.01;
const SHELL_GAP = 0.034;
const HUNT_MATS = Object.freeze(['fabric', 'fur', 'brass', 'glaze']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const RIG_BONES = Object.freeze([
  'pelvis', 'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HUNT_ID,
  entryId: HUNT_ID,
  label: 'Frontier Fur Huntcoat',
  labelZh: '边疆毛领猎装大衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: SHELL_GAP,
  clearanceM: SHELL_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([
    'CHEST', 'BACK', 'ABDOMEN', 'PELVIS',
    'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R',
  ]),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickHuntPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const chestnut = normalizeHexNumber(dp.primary, 0x6e4328);
  const pelt = normalizeHexNumber(dp.secondary, 0xd8cbb8);
  const ivory = normalizeHexNumber(dp.accent, 0xe8dec8);
  const bronze = normalizeHexNumber(dp.metal, 0xb8893c);
  return {
    primary: hexNumberToString(chestnut),
    secondary: hexNumberToString(pelt),
    accent: hexNumberToString(ivory),
    metal: hexNumberToString(bronze),
    tones: {
      hideBright: scaleLinearHex(chestnut, 1.18),
      hideBase: chestnut,
      hideMid: scaleLinearHex(chestnut, 0.78),
      hideDark: scaleLinearHex(chestnut, 0.56),
      beltBrown: 0x3b2214,
      beltTrim: 0x52311d,
      peltLight: scaleLinearHex(pelt, 1.07),
      peltBase: pelt,
      peltMid: scaleLinearHex(pelt, 0.86),
      peltDark: scaleLinearHex(pelt, 0.69),
      toggleIvory: ivory,
      toggleShade: scaleLinearHex(ivory, 0.82),
      bronzeHi: scaleLinearHex(bronze, 1.16),
      bronzeBase: bronze,
      bronzeDark: scaleLinearHex(bronze, 0.74),
    },
  };
}

function buildPeltNoise(x, y, z) {
  const h = Math.sin(x * 1.7 + y * 2.3 + z * 3.1) * 43758.5453;
  return h - Math.floor(h);
}

function createStore() {
  const cells = new Map();
  return {
    put(x, y, z, color, material, bone, region) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
    },
    all() {
      return [...cells.values()];
    },
  };
}

function traceParkaShell(store, t) {
  const ox = -0.5;
  const oz = -0.5;
  const yStart = 88;
  const yEnd = 148;
  let y = yStart;

  while (y <= yEnd) {
    const isPelvis = y <= 98;
    const isSpine = y >= 99 && y <= 115;
    const bone = (isPelvis || isSpine) ? 'spine' : 'chest';
    const u = (y - yStart) / (yEnd - yStart);

    // Parka silhouette: flared fur hem, cinched waist, sturdy barrel chest
    let rx = 21.0;
    let rzF = 12.2;
    let rzB = 13.0;
    if (isPelvis) {
      const pf = (98 - y) / 10;
      rx = 20.8 + pf * 2.0;
      rzF = 12.0 + pf * 2.2;
      rzB = 12.8 + pf * 2.2;
    } else if (isSpine) {
      rx = 19.6 + Math.abs(y - 106) * 0.14;
      rzF = 11.4 + (y - 99) * 0.08;
      rzB = 12.4 + (y - 99) * 0.06;
    } else if (y <= 139) {
      rx = 21.8 + Math.sin(((y - 116) / 23) * Math.PI) * 1.4;
      rzF = 13.2 + (u - 0.4) * 1.4;
      rzB = 14.0 + (u - 0.4) * 1.2;
    } else {
      const yf = (y - 139) / 9;
      rx = 21.2 - yf * 7.4;
      rzF = 12.4 - yf * 3.8;
      rzB = 13.4 - yf * 2.8;
    }

    const nSamples = 160;
    for (let k = 0; k < nSamples; k += 1) {
      const ang = (k / nSamples) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const rz = sa >= 0 ? rzF : rzB;
      const sc = Math.max(Math.abs(ca), Math.abs(sa));
      const sq = 1 / Math.pow(Math.abs(ca) ** 2.8 + Math.abs(sa) ** 2.8, 1 / 2.8);

      // Open riding split at lower front center
      if (y <= 92 && sa > 0.88 && Math.abs(ca) < 0.14) continue;

      for (let d = 0; d < 2; d += 1) {
        const x = Math.round(ox + ca * sq * (rx - d));
        const z = Math.round(oz + sa * sq * (rz - d));
        const dx = x - ox;

        // Open front collar throat above y=140
        if (y >= 141 && z >= 2 && Math.abs(dx) <= 6.5) continue;
        if (y >= 145 && z >= -4 && Math.abs(dx) <= 7.0) continue;

        // Open armhole bays on chest side walls
        if (y >= 115 && y <= 145 && Math.abs(dx) >= 15.0 && z >= -10 && z <= 7) continue;

        // Keep clear of swinging thigh volume in step pose
        if (y <= 91 && Math.abs(dx) >= 11 && z >= -8 && z <= 7) continue;
        if (y <= 89 && x >= 5 && x <= 14 && z >= 9) continue;

        const region = bone === 'chest' ? (sa < 0 ? 'BACK' : 'CHEST') : 'ABDOMEN';
        const noise = buildPeltNoise(x, y, z);

        let color = sa < -0.25 ? t.hideMid : (noise > 0.7 ? t.hideBright : t.hideBase);
        let material = 'fabric';

        // Thick wolf-pelt fur hem along bottom edge
        if (y <= 93) {
          color = noise > 0.68 ? t.peltLight : (noise < 0.28 ? t.peltDark : t.peltBase);
          material = 'fur';
        } else if (y >= 99 && y <= 104) {
          // Heavy frontier waist belt & bronze buckle
          const isBuckle = sa > 0.82 && Math.abs(dx) <= 3.0;
          color = isBuckle ? (y === 101 || y === 102 ? t.bronzeHi : t.bronzeBase) : (y === 99 || y === 104 ? t.beltTrim : t.beltBrown);
          material = isBuckle ? 'brass' : 'fabric';
        } else if (Math.abs((y - 122) + dx * 0.72) <= 2.3) {
          // Diagonal quiver-strap crossbelt
          const rivet = Math.abs(dx % 6) < 0.8 && sa > 0.3;
          color = rivet ? t.bronzeHi : t.beltBrown;
          material = rivet ? 'brass' : 'fabric';
        } else if (sa > 0.84 && Math.abs(dx) <= 2.8 && (y === 112 || y === 120 || y === 128 || y === 136)) {
          // Carved ivory toggle clasps down front placket
          color = Math.abs(dx) <= 1 ? t.toggleIvory : t.toggleShade;
          material = 'glaze';
        } else if (sa > 0.88 && Math.abs(dx) <= 1.4 && y >= 105 && y <= 139) {
          color = t.hideDark;
          material = 'fabric';
        } else if (d === 1 && y >= 136) {
          // Visible plush fur collar lining
          color = noise > 0.5 ? t.peltLight : t.peltBase;
          material = 'fur';
        }

        store.put(x, y, z, color, material, bone, region);
      }
    }
    y += 1;
  }
}

function drapeWolfHood(store, t) {
  const ox = -0.5;
  const oz = -0.5;

  // Plush broad wolf-pelt shoulder capelet & raised resting rear hood (y=144..152)
  for (let y = 144; y <= 152; y += 1) {
    const isHood = y >= 146;
    const f = isHood ? (y - 146) / 6 : (y - 144) / 2;
    const rx = isHood ? 13.4 - f * 2.4 : 25.0 - f * 3.8;
    const rz = isHood ? 12.6 + f * 1.4 : 16.4 - f * 2.0;
    const steps = 144;

    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      if (isHood && sa > -0.15) continue;
      if (!isHood && sa > 0.72 && Math.abs(ca) < 0.35) continue;
      for (let w = 0; w < 2; w += 1) {
        const x = Math.round(ox + ca * (rx - w));
        const z = Math.round(oz + sa * (rz - w) - (isHood ? 3.8 : 0));
        if (!isHood && y <= 144 && Math.abs(x - ox) < 23 && z > -10 && z < 7) continue;
        if (!isHood && y === 144 && x >= 22 && z >= -3 && z <= 2) continue;
        const n = buildPeltNoise(x, y, z);
        const col = n > 0.72 ? t.peltLight : (n > 0.38 ? t.peltBase : (n > 0.16 ? t.peltMid : t.peltDark));
        const bone = (!isHood && Math.abs(x - ox) >= 18) ? (x < ox ? 'shoulder.L' : 'shoulder.R') : 'chest';
        const reg = bone === 'chest' ? (sa < 0 ? 'BACK' : 'CHEST') : (x < ox ? 'UPPER_ARM_L' : 'UPPER_ARM_R');
        store.put(x, y, z, col, 'fur', bone, reg);
      }
    }
  }
}

function bindHuntSleeve(store, side, t) {
  const isL = side < 0;
  const uaBone = isL ? 'upperArm.L' : 'upperArm.R';
  const faBone = isL ? 'forearm.L' : 'forearm.R';
  const uaReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const faReg = isL ? 'FOREARM_L' : 'FOREARM_R';

  for (let y = 112; y <= 144; y += 1) {
    const f = (144 - y) / 32;
    const cx = isL ? (-22.6 - f * 4.8) : (21.6 + f * 4.8);
    const cz = -2.0 - f * 0.6;
    const rx = 6.9 + (f < 0.2 ? (0.2 - f) * 3.0 : 0);
    const rz = 8.4;
    const ring = 56;
    for (let i = 0; i < ring; i += 1) {
      const th = (i / ring) * Math.PI * 2;
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      const sq = 1 / Math.pow(Math.abs(ca) ** 2.6 + Math.abs(sa) ** 2.6, 1 / 2.6);
      for (let d = 0; d < 2; d += 1) {
        const x = Math.round(cx + ca * sq * (rx - d));
        const z = Math.round(cz + sa * sq * (rz - d));
        if (y >= 114 && y <= 144 && (isL ? x > -23 : x < 22)) continue;
        if (!isL && y === 112 && z >= 2) continue;
        if (!isL && x === 22 && y >= 140 && z >= 5) continue;
        const n = buildPeltNoise(x, y, z);
        let col = n > 0.62 ? t.hideBright : (n < 0.25 ? t.hideDark : t.hideBase);
        let mat = 'fabric';
        if (y >= 140) {
          col = n > 0.5 ? t.peltLight : t.peltMid;
          mat = 'fur';
        } else if (y === 120 || y === 121) {
          col = t.beltBrown;
        }
        store.put(x, y, z, col, mat, uaBone, uaReg);
      }
    }
  }

  for (let y = 93; y <= 111; y += 1) {
    const f = (111 - y) / 18;
    const cx = isL ? (-27.8 - f * 2.8) : (26.8 + f * 2.8);
    const cz = -1.2 + f * 3.8;
    const isFurCuff = y <= 101;
    const rx = isFurCuff ? 7.2 : 6.7;
    const rz = isFurCuff ? 7.6 : 7.2;
    const ring = 56;
    for (let i = 0; i < ring; i += 1) {
      const th = (i / ring) * Math.PI * 2;
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      const sq = 1 / Math.pow(Math.abs(ca) ** 2.6 + Math.abs(sa) ** 2.6, 1 / 2.6);
      for (let d = 0; d < 2; d += 1) {
        const x = Math.round(cx + ca * sq * (rx - d));
        const z = Math.round(cz + sa * sq * (rz - d));
        const n = buildPeltNoise(x, y, z);
        const col = isFurCuff
          ? (n > 0.68 ? t.peltLight : (n < 0.25 ? t.peltDark : t.peltBase))
          : (y === 102 ? t.bronzeBase : t.hideMid);
        const mat = isFurCuff ? 'fur' : (y === 102 ? 'brass' : 'fabric');
        store.put(x, y, z, col, mat, faBone, faReg);
      }
    }
  }
}

function emitVoxelBundle(opts) {
  const pal = pickHuntPalette(opts);
  const store = createStore();
  traceParkaShell(store, pal.tones);
  drapeWolfHood(store, pal.tones);
  bindHuntSleeve(store, -1, pal.tones);
  bindHuntSleeve(store, 1, pal.tones);

  const allVoxels = store.all();
  const byBone = new Map(RIG_BONES.map((b) => [b, []]));
  for (const v of allVoxels) {
    if (byBone.has(v.bone)) byBone.get(v.bone).push(v);
  }
  const wearableParts = RIG_BONES
    .map((bone) => ({ bone, voxels: byBone.get(bone) || [] }))
    .filter((p) => p.voxels.length > 0);

  return {
    pal,
    allVoxels,
    wearable: {
      id: HUNT_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: UNIT_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
  };
}

function buildDisplayVoxelGrid(allVoxels, lodLevel) {
  const matMap = new Map(HUNT_MATS.map((m, idx) => [m, idx + 1]));
  const half = lodLevel >= 1;
  let x0 = Infinity;
  let y0 = Infinity;
  let z0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  let z1 = -Infinity;
  for (const v of allVoxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const w = half ? Math.ceil((x1 - x0 + 1) / 2) + 2 : (x1 - x0 + 3);
  const h = half ? Math.ceil((y1 - y0 + 1) / 2) + 2 : (y1 - y0 + 3);
  const d = half ? Math.ceil((z1 - z0 + 1) / 2) + 2 : (z1 - z0 + 3);
  const grid = new VoxelCraftGrid(w, h, d, {
    voxelSizeMeters: half ? UNIT_M * 2 : UNIT_M,
    materialKeys: HUNT_MATS,
  });
  for (const v of allVoxels) {
    const rx = v.x - x0;
    const ry = v.y - y0;
    const rz = v.z - z0;
    if (half && ((rx & 1) || (ry & 1) || (rz & 1))) continue;
    grid.set(
      half ? (rx >> 1) + 1 : rx + 1,
      half ? (ry >> 1) + 1 : ry + 1,
      half ? (rz >> 1) + 1 : rz + 1,
      v.color,
      matMap.get(v.material) || 1,
    );
  }
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { pal, allVoxels, wearable } = emitVoxelBundle(cfg);
  if (cfg.mode === 'wearable') return wearable;
  const lodLevel = (cfg.lodLevel >= 1 || cfg.lod === 1) ? 1 : 0;
  const grid = buildDisplayVoxelGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(HUNT_ID, grid, {
    lodLevel,
    id: HUNT_ID,
    entryId: HUNT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: SHELL_GAP,
    clearanceM: SHELL_GAP,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: HUNT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
