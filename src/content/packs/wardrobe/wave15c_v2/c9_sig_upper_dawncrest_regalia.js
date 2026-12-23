/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_upper_dawncrest_regalia.js
 * Wave-27A V3 Wearable Upper Outfit (G-OPT1, L3): Dawncrest Sunburst Regalia.
 * Radiant paladin ceremonial surcoat in alabaster-ivory and burnished sun-gold with a
 * radiating amber sunburst breastplate crest, winged-sun pauldrons, open crimson-lined
 * collar, pointed heraldic tabards, and gold-banded vambrace sleeves.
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

const DAWN_ID = 'c9_sig_upper_dawncrest_regalia';
const VOX_M = 0.01;
const CLEARANCE_M = 0.032;
const DAWN_MATS = Object.freeze(['silk', 'fabric', 'brass', 'emissive_rune']);
const DAWN_PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const BONE_ORDER = Object.freeze([
  'pelvis', 'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DAWN_ID,
  entryId: DAWN_ID,
  label: 'Dawncrest Sunburst Regalia',
  labelZh: '晨曦纹章礼服战袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEARANCE_M,
  clearanceM: CLEARANCE_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: BONE_ORDER,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([
    'CHEST', 'BACK', 'ABDOMEN', 'PELVIS',
    'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R',
  ]),
  preserveMask: DAWN_PROTECT,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveDawnSwatches(opts) {
  const dye = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ivory = normalizeHexNumber(dye.primary, 0xeae2d0);
  const crimson = normalizeHexNumber(dye.secondary, 0x9e242a);
  const amber = normalizeHexNumber(dye.accent, 0xffaa2b);
  const gold = normalizeHexNumber(dye.metal, 0xebbd4a);
  return {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(gold),
    shades: {
      ivoryLight: scaleLinearHex(ivory, 1.04),
      ivoryBase: ivory,
      ivoryMid: scaleLinearHex(ivory, 0.89),
      ivoryDark: scaleLinearHex(ivory, 0.77),
      crimsonBright: scaleLinearHex(crimson, 1.15),
      crimsonBase: crimson,
      crimsonDeep: scaleLinearHex(crimson, 0.72),
      amberCore: scaleLinearHex(amber, 1.22),
      amberGlow: amber,
      amberDeep: scaleLinearHex(amber, 0.80),
      goldHi: scaleLinearHex(gold, 1.14),
      goldBase: gold,
      goldShade: scaleLinearHex(gold, 0.78),
    },
  };
}

function createVoxelBag() {
  const map = new Map();
  return {
    set(x, y, z, color, material, bone, region) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
    },
    del(x, y, z) {
      map.delete(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
    },
    values() {
      return [...map.values()];
    },
  };
}

function dawncrestSolarMask(dx, dy) {
  const dist = Math.hypot(dx, dy);
  if (dist <= 2.2) return 'core';
  if (dist <= 3.9) return 'halo';
  const ang = Math.atan2(dy, dx);
  if (dist <= 10.2 && Math.abs(Math.sin(ang * 6)) > 0.76) return 'ray';
  return null;
}

function carveOpenThroat(x, y, z) {
  const dx = x + 0.5;
  if (y >= 145 && z >= -4 && Math.abs(dx) <= 7.0) return true;
  if (y >= 141 && z >= 8 && Math.abs(dx) <= 5.5) return true;
  return false;
}

function stampTorsoSurcoat(bag, sh) {
  const cx = -0.5;
  const cz = -0.5;
  // Torso spans pelvis (86..98), spine (99..115), chest (116..149)
  for (let y = 87; y <= 149; y += 1) {
    let rx;
    let rzFront;
    let rzBack;
    let bone;
    let baseRegion;

    if (y <= 98) {
      bone = 'pelvis';
      baseRegion = 'PELVIS';
      const f = (98 - y) / 11;
      rx = 20.6 + f * 1.4;
      rzFront = 12.2 + f * 1.4;
      rzBack = 13.0 + f * 1.4;
    } else if (y <= 115) {
      bone = 'spine';
      baseRegion = 'ABDOMEN';
      const f = (y - 99) / 16;
      rx = 19.6 + f * 1.0;
      rzFront = 11.4 + f * 0.9;
      rzBack = 12.4 + f * 0.8;
    } else if (y <= 138) {
      bone = 'chest';
      baseRegion = 'CHEST';
      const f = (y - 116) / 22;
      rx = 22.0 + Math.sin(f * Math.PI * 0.65) * 1.2;
      rzFront = 13.2 + Math.sin(f * Math.PI * 0.8) * 1.1;
      rzBack = 14.0 + Math.sin(f * Math.PI * 0.6) * 0.9;
    } else {
      bone = 'chest';
      baseRegion = 'CHEST';
      const f = (y - 139) / 10;
      rx = 21.4 - f * 7.8;
      rzFront = 12.4 - f * 4.2;
      rzBack = 13.2 - f * 2.8;
    }

    const wall = 1.9;
    for (let z = Math.floor(cz - rzBack - 2); z <= Math.ceil(cz + rzFront + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rz = dz >= 0 ? rzFront : rzBack;
        const qOut = Math.abs(dx / rx) ** 2.8 + Math.abs(dz / rz) ** 2.8;
        const qIn = Math.abs(dx / Math.max(3, rx - wall)) ** 2.8 + Math.abs(dz / Math.max(3, rz - wall)) ** 2.8;
        if (qOut > 1.0 || qIn < 1.0) continue;

        // Open neck throat & collar cutout
        if (carveOpenThroat(x, y, z)) continue;

        // Open armholes cleanly on chest flanks where upperArms and shoulders attach
        if (y >= 115 && y <= 145 && Math.abs(dx) >= 15.0 && dz >= -10 && dz <= 7) continue;

        // Avoid swinging thigh overlap in step pose near lower pelvis sides & front-right hem
        if (y <= 91 && Math.abs(dx) >= 10 && Math.abs(dx) <= 19 && dz >= -9 && dz <= 8) continue;
        if (y <= 90 && x >= 1 && x <= 14 && z >= 9) continue;

        const region = bone === 'chest' ? (dz < 0 ? 'BACK' : 'CHEST') : baseRegion;
        const isInner = qIn < 1.24;

        let color = sh.ivoryBase;
        let material = 'silk';

        // Radiating amber sunburst crest on front chest
        if (bone === 'chest' && dz >= 8) {
          const sun = dawncrestSolarMask(dx, y - 129);
          if (sun === 'core') {
            color = sh.amberCore;
            material = 'emissive_rune';
          } else if (sun === 'halo') {
            color = sh.goldHi;
            material = 'brass';
          } else if (sun === 'ray') {
            color = (Math.abs(dx) + y) % 2 === 0 ? sh.goldBase : sh.amberGlow;
            material = (Math.abs(dx) + y) % 2 === 0 ? 'brass' : 'emissive_rune';
          }
        }

        // Raised back emblem
        if (bone === 'chest' && dz <= -10 && Math.abs(dx) <= 5 && y >= 125 && y <= 135) {
          const dBack = Math.hypot(dx, y - 130);
          if (dBack <= 2.2) {
            color = sh.amberGlow;
            material = 'emissive_rune';
          } else if (dBack <= 4.5 && Math.abs(dx) <= 1.2) {
            color = sh.goldBase;
            material = 'brass';
          }
        }

        // Crimson collar lining at neck opening
        if (y >= 141 && (isInner || (y >= 146 && dz < 0))) {
          color = y >= 148 ? sh.goldHi : sh.crimsonBase;
          material = y >= 148 ? 'brass' : 'fabric';
        } else if (y >= 98 && y <= 103) {
          // Crimson & gold ceremonial waist sash
          const isBuckle = dz >= 8 && Math.abs(dx) <= 3.2;
          color = isBuckle ? sh.goldHi : (y === 98 || y === 103 ? sh.goldShade : sh.crimsonBase);
          material = (isBuckle || y === 98 || y === 103) ? 'brass' : 'fabric';
        } else if (bone === 'pelvis' && Math.abs(dx) <= 6.2) {
          color = Math.abs(dx) >= 5.0 || y === 87 ? sh.goldBase : sh.crimsonDeep;
          material = Math.abs(dx) >= 5.0 || y === 87 ? 'brass' : 'fabric';
        } else if (material === 'silk') {
          if (isInner) {
            color = sh.crimsonDeep;
            material = 'fabric';
          } else if (dz < -2) {
            color = (Math.floor(x + y) % 5 === 0) ? sh.ivoryDark : sh.ivoryMid;
          } else {
            color = (Math.abs(dx) < 2 && y > 103 && y < 120) ? sh.goldBase : ((x + y) % 6 === 0 ? sh.ivoryLight : sh.ivoryBase);
            if (Math.abs(dx) < 2 && y > 103 && y < 120) material = 'brass';
          }
        }

        bag.set(x, y, z, color, material, bone, region);
      }
    }
  }

  // Pointed heraldic rear tabard panel hanging cleanly behind pelvis (y=73..88)
  for (let y = 73; y <= 88; y += 1) {
    const f = (88 - y) / 15;
    const halfW = Math.round(6.5 * (1 - f * 0.62));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const x = Math.round(cx + dx);
      const isEdge = Math.abs(dx) === halfW || y === 73 || y === 74;
      const col = isEdge ? sh.goldBase : ((Math.abs(dx) <= 1 && y >= 78 && y <= 84) ? sh.amberGlow : sh.crimsonBase);
      const mat = isEdge ? 'brass' : ((Math.abs(dx) <= 1 && y >= 78 && y <= 84) ? 'emissive_rune' : 'fabric');
      bag.set(x, y, -13, col, mat, 'pelvis', 'PELVIS');
      bag.set(x, y, -14, isEdge ? sh.goldShade : sh.crimsonDeep, isEdge ? 'brass' : 'fabric', 'pelvis', 'PELVIS');
    }
  }
  // Short pointed front heraldic belt-tabard clear of swinging thigh.R in step pose (y=80..91, z=14)
  for (let y = 80; y <= 91; y += 1) {
    const f = (91 - y) / 11;
    const halfW = Math.round(5.0 * (1 - f * 0.58));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const x = Math.round(cx + dx);
      if (y <= 89 && x >= 2 && x <= 14) continue;
      const isEdge = Math.abs(dx) === halfW || y === 80;
      const col = isEdge ? sh.goldBase : sh.crimsonBase;
      const mat = isEdge ? 'brass' : 'fabric';
      bag.set(x, y, 13, col, mat, 'pelvis', 'PELVIS');
      bag.set(x, y, 14, isEdge ? sh.goldHi : col, mat, 'pelvis', 'PELVIS');
    }
  }
}

function sculptWingedPauldron(bag, side, sh) {
  const isLeft = side < 0;
  const bone = isLeft ? 'shoulder.L' : 'shoulder.R';
  const region = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const baseX = isLeft ? -14 : 13;

  // Inner shoulder bridge connecting chest wall cleanly to winged pauldron
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const wx = Math.round(baseX + side * (t * 13.5));
    const archY = Math.round(146 + Math.sin(t * Math.PI * 0.82) * 5.0);
    const zHalf = Math.max(2, Math.round(7.0 - t * 2.8));
    for (let dz = -zHalf; dz <= zHalf; dz += 1) {
      const z = Math.round(-1.5 + dz);
      for (let dy = -1; dy <= 1; dy += 1) {
        const y = archY + dy;
        if (i === 0 && dy === -1) {
          bag.set(wx, y, z, sh.crimsonDeep, 'fabric', 'chest', z < 0 ? 'BACK' : 'CHEST');
          continue;
        }
        const rim = dy === 1 || Math.abs(dz) === zHalf || i >= 12;
        const color = rim ? (i >= 13 ? sh.goldHi : sh.goldBase) : (dy === -1 ? sh.crimsonDeep : sh.crimsonBase);
        const material = rim ? 'brass' : 'fabric';
        bag.set(wx, y, z, color, material, i <= 2 ? 'chest' : bone, i <= 2 ? (z < 0 ? 'BACK' : 'CHEST') : region);
      }
    }
  }
}

function sculptCeremonialArm(bag, side, sh) {
  const isLeft = side < 0;
  const uaBone = isLeft ? 'upperArm.L' : 'upperArm.R';
  const faBone = isLeft ? 'forearm.L' : 'forearm.R';
  const uaRegion = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const faRegion = isLeft ? 'FOREARM_L' : 'FOREARM_R';

  // Upper arm sleeve: y = 112..144 (clear outside upperArm body bounds)
  for (let y = 112; y <= 144; y += 1) {
    const t = (144 - y) / 32;
    const cx = isLeft ? (-22.6 - t * 4.8) : (21.6 + t * 4.8);
    const cz = -2.0 - t * 0.6;
    const rx = 6.9 + (t < 0.25 ? (0.25 - t) * 4.0 : 0);
    const rz = 8.4;
    const wall = 1.6;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const qO = Math.abs((x - cx) / rx) ** 2.6 + Math.abs((z - cz) / rz) ** 2.6;
        const qI = Math.abs((x - cx) / (rx - wall)) ** 2.6 + Math.abs((z - cz) / (rz - wall)) ** 2.6;
        if (qO > 1.0 || qI < 1.0) continue;
        // Keep medial upper arm open toward chest and shoulder
        if (y >= 114 && y <= 144 && (isLeft ? x > -23 : x < 22)) continue;
        let color = sh.ivoryBase;
        let material = 'silk';
        if (y >= 136) {
          color = y >= 141 ? sh.goldBase : sh.crimsonBase;
          material = y >= 141 ? 'brass' : 'fabric';
        } else if (y <= 116) {
          color = sh.goldShade;
          material = 'brass';
        } else if (Math.abs(z - cz) <= 1.2 && (isLeft ? x < cx : x > cx)) {
          color = sh.crimsonBright;
          material = 'fabric';
        } else if (z < cz - 2) {
          color = sh.ivoryMid;
        }
        bag.set(x, y, z, color, material, uaBone, uaRegion);
      }
    }
  }

  // Forearm vambrace sleeve: y = 94..111 (connected directly to upperArm at y=112)
  for (let y = 94; y <= 111; y += 1) {
    const t = (111 - y) / 17;
    const cx = isLeft ? (-27.8 - t * 2.8) : (26.8 + t * 2.8);
    const cz = -1.2 + t * 3.8;
    const rx = 6.9 - t * 0.4;
    const rz = 7.4 - t * 0.5;
    const wall = 1.6;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const qO = Math.abs((x - cx) / rx) ** 2.6 + Math.abs((z - cz) / rz) ** 2.6;
        const qI = Math.abs((x - cx) / (rx - wall)) ** 2.6 + Math.abs((z - cz) / (rz - wall)) ** 2.6;
        if (qO > 1.0 || qI < 1.0) continue;
        const isVambrace = y <= 104;
        const isRim = y === 94 || y === 95 || y === 104 || y === 111;
        const color = isRim ? sh.goldHi : (isVambrace ? sh.goldBase : sh.crimsonBase);
        const material = (isRim || isVambrace) ? 'brass' : 'fabric';
        bag.set(x, y, z, color, material, faBone, faRegion);
      }
    }
  }
}

function assembleDawnParts(opts) {
  const pal = resolveDawnSwatches(opts);
  const bag = createVoxelBag();
  stampTorsoSurcoat(bag, pal.shades);
  sculptWingedPauldron(bag, -1, pal.shades);
  sculptWingedPauldron(bag, 1, pal.shades);
  sculptCeremonialArm(bag, -1, pal.shades);
  sculptCeremonialArm(bag, 1, pal.shades);

  const grouped = new Map();
  for (const b of BONE_ORDER) grouped.set(b, []);
  for (const v of bag.values()) {
    if (grouped.has(v.bone)) grouped.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of BONE_ORDER) {
    const voxels = grouped.get(bone);
    if (voxels && voxels.length > 0) wearableParts.push({ bone, voxels });
  }
  return {
    pal,
    allVoxels: bag.values(),
    wearable: {
      id: DAWN_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: VOX_M,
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

function packDisplayGrid(allVoxels, lodLevel) {
  const matIdxMap = new Map(DAWN_MATS.map((k, i) => [k, i + 1]));
  const decimate = lodLevel >= 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const sx = decimate ? Math.ceil((maxX - minX + 1) / 2) + 2 : (maxX - minX + 3);
  const sy = decimate ? Math.ceil((maxY - minY + 1) / 2) + 2 : (maxY - minY + 3);
  const sz = decimate ? Math.ceil((maxZ - minZ + 1) / 2) + 2 : (maxZ - minZ + 3);
  const cellM = decimate ? VOX_M * 2 : VOX_M;
  const vg = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: cellM, materialKeys: DAWN_MATS });
  for (const v of allVoxels) {
    const lx = v.x - minX;
    const ly = v.y - minY;
    const lz = v.z - minZ;
    if (decimate && (((lx & 1) !== 0) || ((ly & 1) !== 0) || ((lz & 1) !== 0))) continue;
    const gx = decimate ? (lx >> 1) + 1 : lx + 1;
    const gy = decimate ? (ly >> 1) + 1 : ly + 1;
    const gz = decimate ? (lz >> 1) + 1 : lz + 1;
    vg.set(gx, gy, gz, v.color, matIdxMap.get(v.material) || 1);
  }
  return vg;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { pal, allVoxels, wearable } = assembleDawnParts(o);
  if (o.mode === 'wearable') return wearable;
  const lodLevel = (o.lodLevel >= 1 || o.lod === 1) ? 1 : 0;
  const grid = packDisplayGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(DAWN_ID, grid, {
    lodLevel,
    id: DAWN_ID,
    entryId: DAWN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLEARANCE_M,
    clearanceM: CLEARANCE_M,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: DAWN_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
