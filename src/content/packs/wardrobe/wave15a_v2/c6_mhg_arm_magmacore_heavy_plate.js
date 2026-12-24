/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_mhg_arm_magmacore_heavy_plate.js
 * Wave-27A Hero V3 Upper Outfit (outer_top, L3): Magmacore Heavy Plate.
 * Volcanic basalt bastion cuirass with glowing molten magma fissure network,
 * twin caldera furnace-core medallion, stepped obsidian pauldrons, laminated
 * upper-arm plates, ember-vented vambraces, and charcoal fabric-lined collar.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c6_mhg_arm_magmacore_heavy_plate';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['forged_metal', 'emissive_rune', 'forged_metal', 'brass', 'fabric']);
const TARGET_BONES = Object.freeze([
  'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Magmacore Heavy Plate',
  labelZh: '熔核重型板甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOXEL_M,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: TARGET_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveMagmaTones(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const primary = normalizeHexNumber(dp.primary, 0x2b2427);
  const secondary = normalizeHexNumber(dp.secondary, 0x52474a);
  const accent = normalizeHexNumber(dp.accent, 0xf25c16);
  const metal = normalizeHexNumber(dp.metal, 0xb8893c);
  return {
    dye: {
      primary: hexNumberToString(primary),
      secondary: hexNumberToString(secondary),
      accent: hexNumberToString(accent),
      metal: hexNumberToString(metal),
    },
    basaltDeep: 0x1e191b,
    basaltMid: primary,
    basaltEdge: 0x3b3235,
    slagDark: 0x453b3e,
    slagMid: secondary,
    slagLit: 0x6b5e61,
    brassDark: 0x8a6429,
    brassMid: metal,
    brassLit: 0xd9ac57,
    lavaDeep: 0xc93412,
    lavaMid: accent,
    lavaHot: 0xffa62b,
    lavaCore: 0xffd970,
    liningDark: 0x291c1a,
    liningMid: 0x3d2925,
  };
}

function createVoxelLedger() {
  const byCoord = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (bone.startsWith('forearm.') && iy >= 112) return;
    if (bone === 'spine' && iy <= 92 && ix >= 15 && iz >= 3) return;
    if (bone === 'chest' && iy >= 130 && iy <= 133 && ix >= 18 && iz <= -9) return;
    byCoord.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };
  const del = (x, y, z) => {
    byCoord.delete(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
  };
  const list = () => [...byCoord.values()];
  return { put, del, list };
}

function basaltGrain(x, y, z, tones) {
  const h = (Math.abs(x * 13 + y * 29 + z * 7)) % 11;
  if (h < 3) return tones.basaltDeep;
  if (h < 8) return tones.basaltMid;
  return tones.basaltEdge;
}

function isMagmaCrack(dx, y, dz) {
  if (dz > 5 && y >= 120 && y <= 141) {
    const diagA = Math.abs(Math.abs(dx) - (y - 129) * 0.9);
    const diagB = Math.abs(Math.abs(dx) - (136 - y) * 0.72 - 3);
    if (diagA < 1.15 && Math.abs(dx) <= 13) return true;
    if (diagB < 0.95 && y >= 121 && y <= 133 && Math.abs(dx) >= 4 && Math.abs(dx) <= 15) return true;
  }
  if (dz < -5 && y >= 102 && y <= 142) {
    if (Math.abs(dx) <= 1.2 && y % 2 !== 0) return true;
    const rib = Math.abs(Math.abs(dx) - (y - 118) * 0.65);
    if (y >= 119 && y <= 139 && rib < 1.0 && Math.abs(dx) >= 3 && Math.abs(dx) <= 12) return true;
  }
  return false;
}

function buildMagmaTorso(ledger, tones) {
  // Pelvis armored fauld ring (y=90..98) clearing thigh flexion
  for (let y = 92; y <= 98; y += 1) {
    const t = (y - 90) / 8;
    const rxOut = 20.6 - t * 1.4;
    const rzOut = 12.6 - t * 0.6;
    const zCtr = -1.0;
    const rxIn = rxOut - 2.2;
    const rzIn = rzOut - 2.0;
    for (let z = -15; z <= 13; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x + 0.5;
        const dz = z - zCtr;
        const qO = Math.pow(Math.abs(dx) / rxOut, 2.5) + Math.pow(Math.abs(dz) / rzOut, 2.4);
        const qI = Math.pow(Math.abs(dx) / rxIn, 2.2) + Math.pow(Math.abs(dz) / rzIn, 2.2);
        if (qO > 1.0 || qI < 1.0) continue;
        // Split front and rear hem notches for forward step clearance
        if (y <= 95 && Math.abs(dx) <= 15.5 && Math.abs(dz) >= 5.5) continue;
        const isTrim = y === 92 || y === 98;
        const isRivet = y === 94 && (Math.abs(dx) === 6 || Math.abs(dx) === 12);
        const col = isRivet ? tones.brassMid : (isTrim ? tones.slagLit : basaltGrain(x, y, z, tones));
        const mat = isRivet ? 'brass' : (isTrim ? 'forged_metal' : 'forged_metal');
        ledger.put(x, y, z, col, mat, 'spine', 'ABDOMEN');
      }
    }
  }

  // Spine segmented abdominal plates + heavy furnace belt (y=99..115)
  for (let y = 99; y <= 115; y += 1) {
    const t = (y - 99) / 16;
    const rxOut = 18.8 + t * 0.8;
    const rzOut = 11.8 + t * 1.1;
    const zCtr = -0.8;
    const rxIn = rxOut - 2.2;
    const rzIn = rzOut - 2.0;
    for (let z = -14; z <= 13; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x + 0.5;
        const dz = z - zCtr;
        const qO = Math.pow(Math.abs(dx) / rxOut, 2.3) + Math.pow(Math.abs(dz) / rzOut, 2.2);
        const qI = Math.pow(Math.abs(dx) / rxIn, 2.1) + Math.pow(Math.abs(dz) / rzIn, 2.1);
        if (qO > 1.0 || qI < 1.0) continue;
        const isBelt = y >= 99 && y <= 103;
        const isBuckle = isBelt && dz > 7 && Math.abs(dx) <= 4.5;
        const isSeam = y === 107 || y === 111;
        const isBackLava = dz < -8 && Math.abs(dx) <= 1.2 && y >= 104;
        if (isBuckle) {
          const core = Math.abs(dx) <= 2 && y === 101;
          ledger.put(x, y, z, core ? tones.lavaHot : tones.brassLit, core ? 'emissive_rune' : 'brass', 'spine', 'ABDOMEN');
        } else if (isBackLava) {
          ledger.put(x, y, z, tones.lavaMid, 'emissive_rune', 'spine', 'ABDOMEN');
        } else if (isBelt) {
          ledger.put(x, y, z, y === 101 ? tones.slagMid : tones.slagDark, 'forged_metal', 'spine', 'ABDOMEN');
        } else if (isSeam) {
          ledger.put(x, y, z, tones.brassDark, 'brass', 'spine', 'ABDOMEN');
        } else {
          ledger.put(x, y, z, basaltGrain(x, y, z, tones), 'forged_metal', 'spine', 'ABDOMEN');
        }
      }
    }
  }

  // Chest massive faceted basalt cuirass with molten core & open lined collar (y=116..147)
  for (let y = 116; y <= 147; y += 1) {
    const t = (y - 116) / 31;
    const swell = Math.sin(t * Math.PI * 0.85);
    const rxOut = y <= 138 ? (22.4 + swell * 1.0) : (22.2 - (y - 138) * 0.45);
    const rzOut = y <= 138 ? (14.4 + swell * 1.0) : (14.2 - (y - 138) * 0.35);
    const zCtr = -0.6;
    const wallX = 1.8;
    const wallZ = 1.7;
    const rxIn = rxOut - wallX;
    const rzIn = rzOut - wallZ;

    for (let z = -17; z <= 17; z += 1) {
      for (let x = -25; x <= 24; x += 1) {
        const dx = x + 0.5;
        const dz = z - zCtr;
        const isCollar = y >= 143;
        if (isCollar && dz > 3.0 && Math.abs(dx) < 7.2) continue;
        // Keep neck clearance inside collar
        if (isCollar && Math.hypot(dx / 10.5, (dz + 2.5) / 8.0) < 1.0) continue;
        if (y >= 143 && Math.abs(dx) < 13.0 && dz > -9 && dz < 7) continue;
        // Carve crisp lateral armhole openings for raise-pose freedom
        if (y >= 116 && y <= 144 && Math.abs(dx) >= 16.5 && Math.abs(dz) <= 9.0) continue;

        const qO = Math.pow(Math.abs(dx) / rxOut, 2.5) + Math.pow(Math.abs(dz) / rzOut, 2.4);
        const qI = Math.pow(Math.abs(dx) / rxIn, 2.3) + Math.pow(Math.abs(dz) / rzIn, 2.2);
        if (qO > 1.0 || qI < 1.0) continue;

        const region = dz < 0 ? 'BACK' : 'CHEST';
        const coreDist = dz > 9 ? Math.hypot(dx, y - 131) : 99;
        const isOuterRim = y === 116 || y === 147 || (isCollar && dz < -5 && Math.abs(dx) < 10 && y >= 145);
        const isLining = isCollar && qI < 1.24;

        if (coreDist <= 4.4) {
          const cCol = coreDist <= 1.8 ? tones.lavaCore : (coreDist <= 3.0 ? tones.lavaHot : tones.lavaMid);
          ledger.put(x, y, z, cCol, 'emissive_rune', 'chest', region);
        } else if (coreDist <= 5.6) {
          ledger.put(x, y, z, tones.brassLit, 'brass', 'chest', region);
        } else if (isLining) {
          ledger.put(x, y, z, y % 2 === 0 ? tones.liningMid : tones.liningDark, 'fabric', 'chest', region);
        } else if (isMagmaCrack(dx, y, dz)) {
          ledger.put(x, y, z, (x + y) % 2 === 0 ? tones.lavaMid : tones.lavaDeep, 'emissive_rune', 'chest', region);
        } else if (isOuterRim) {
          ledger.put(x, y, z, tones.slagLit, 'forged_metal', 'chest', region);
        } else if (dz > 9 && Math.abs(dx) <= 1.0 && y >= 118 && y <= 125) {
          ledger.put(x, y, z, tones.brassMid, 'brass', 'chest', region);
        } else {
          ledger.put(x, y, z, basaltGrain(x, y, z, tones), 'forged_metal', 'chest', region);
        }
      }
    }
  }
}

function buildMagmaLimbs(ledger, tones) {
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const shBone = isLeft ? 'shoulder.L' : 'shoulder.R';
    const uaBone = isLeft ? 'upperArm.L' : 'upperArm.R';
    const faBone = isLeft ? 'forearm.L' : 'forearm.R';
    const uaRegion = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faRegion = isLeft ? 'FOREARM_L' : 'FOREARM_R';

    // Stepped caldera bastion pauldrons (bound to shoulder.L / shoulder.R, strictly outside arm/chest)
    const shCx = isLeft ? -23.5 : 22.5;
    for (let y = 144; y <= 150; y += 1) {
      const f = (y - 144) / 6;
      const rx = 5.4 - f * 1.1;
      const rz = 7.4 - f * 1.2;
      for (let dz = -8; dz <= 6; dz += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const px = Math.round(shCx + dx);
          const pz = Math.round(-1.5 + dz);
          if (side * px < 21 && y < 145) continue;
          const d = Math.hypot(dx / rx, dz / rz);
          if (d > 1.0 || d < 0.56) continue;
          if (y >= 146 || d >= 0.72) {
            const ridge = y === 149 || y === 145;
            const seam = y === 143 && Math.abs(dz) <= 2;
            const col = seam ? tones.lavaMid : (ridge ? tones.slagLit : basaltGrain(px, y, pz, tones));
            const mat = seam ? 'emissive_rune' : (ridge ? 'forged_metal' : 'forged_metal');
            ledger.put(px, y, pz, col, mat, shBone, uaRegion);
          }
        }
      }
    }
    // Over-shoulder arched tie connecting pauldron cap to chest collar (y=145..147)
    for (let x = 14; x <= 23; x += 1) {
      for (let z = -6; z <= 1; z += 1) {
        const px = isLeft ? -x - 1 : x;
        const py = x < 18 ? 147 : 146;
        if (Math.abs(z + 2.5) <= 2.5) {
          ledger.put(px, py, z, tones.slagLit, 'forged_metal', shBone, uaRegion);
          ledger.put(px, py + 1, z, tones.brassMid, 'brass', shBone, uaRegion);
        }
      }
    }

    // Laminated upper arm plate sleeves (y=112..139) with clean clearance
    for (let y = 112; y <= 139; y += 1) {
      const f = (139 - y) / 27;
      const ax = isLeft ? (-23.0 - f * 4.2) : (22.0 + f * 4.2);
      const az = -2.2 + f * 0.2;
      const rxO = 9.0 - f * 0.8;
      const rzO = 9.4 - f * 0.8;
      const rxI = rxO - 1.6;
      const rzI = rzO - 1.6;
      for (let z = -12; z <= 10; z += 1) {
        for (let x = -37; x <= 36; x += 1) {
          if (side * x < 22 && y > 118) continue;
          const dx = x - ax;
          const dz = z - az;
          const dO = Math.hypot(dx / rxO, dz / rzO);
          const dI = Math.hypot(dx / rxI, dz / rzI);
          if (dO > 1.0 || dI < 1.0) continue;
          const band = (y === 132 || y === 124 || y === 116);
          const vent = y === 128 && side * dx > 3.2 && Math.abs(dz) <= 1.8;
          const col = vent ? tones.lavaHot : (band ? tones.brassMid : basaltGrain(x, y, z, tones));
          const mat = vent ? 'emissive_rune' : (band ? 'brass' : 'forged_metal');
          ledger.put(x, y, z, col, mat, uaBone, uaRegion);
        }
      }
    }

    // Heavy ember-vented forearm vambraces (y=94..113) overlapping elbow at y=112..113
    for (let y = 94; y <= 113; y += 1) {
      const f = (113 - y) / 19;
      const fx = isLeft ? (-27.8 - f * 3.2) : (26.8 + f * 3.2);
      const fz = -1.2 + f * 4.2;
      const rxO = 7.8 - f * 1.3;
      const rzO = 8.0 - f * 1.3;
      const rxI = rxO - 1.6;
      const rzI = rzO - 1.6;
      for (let z = -10; z <= 12; z += 1) {
        for (let x = -39; x <= 38; x += 1) {
          if (side * x < 21) continue;
          const dx = x - fx;
          const dz = z - fz;
          const dO = Math.hypot(dx / rxO, dz / rzO);
          const dI = Math.hypot(dx / rxI, dz / rzI);
          if (dO > 1.0 || dI < 1.0) continue;
          const rim = y === 94 || y === 113;
          const emberStrip = side * dx > 2.4 && y >= 99 && y <= 106 && Math.abs(dz) <= 1.0;
          const col = emberStrip ? tones.lavaMid : (rim ? tones.slagLit : basaltGrain(x, y, z, tones));
          const mat = emberStrip ? 'emissive_rune' : (rim ? 'forged_metal' : 'forged_metal');
          ledger.put(x, y, z, col, mat, faBone, faRegion);
        }
      }
    }
  }
}

function buildWearableData(opts = {}) {
  const tones = resolveMagmaTones(opts);
  const ledger = createVoxelLedger();
  buildMagmaTorso(ledger, tones);
  buildMagmaLimbs(ledger, tones);

  const grouped = new Map();
  for (const b of TARGET_BONES) grouped.set(b, []);
  for (const v of ledger.list()) {
    const arr = grouped.get(v.bone);
    if (arr) arr.push(v);
  }

  const wearableParts = [];
  for (const bone of TARGET_BONES) {
    const voxels = grouped.get(bone);
    if (voxels && voxels.length > 0) {
      wearableParts.push({ bone, voxels });
    }
  }

  const wearable = {
    id: ITEM_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
  return { wearable, tones };
}

function populateDisplayGrid(wearable, lodLevel) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const all = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      all.push(v);
      if (v.x < minX) minX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.z < minZ) minZ = v.z;
      if (v.x > maxX) maxX = v.x;
      if (v.y > maxY) maxY = v.y;
      if (v.z > maxZ) maxZ = v.z;
    }
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const w = Math.max(4, Math.ceil((maxX - minX + 3) / stride));
  const h = Math.max(4, Math.ceil((maxY - minY + 3) / stride));
  const d = Math.max(4, Math.ceil((maxZ - minZ + 3) / stride));
  const vg = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VOXEL_M * stride, materialKeys: MAT_KEYS });
  for (const v of all) {
    const gx = Math.floor((v.x - minX + 1) / stride);
    const gy = Math.floor((v.y - minY + 1) / stride);
    const gz = Math.floor((v.z - minZ + 1) / stride);
    const mIdx = Math.max(1, MAT_KEYS.indexOf(v.material) + 1);
    vg.set(gx, gy, gz, v.color, mIdx);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, tones } = buildWearableData(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = populateDisplayGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: tones.dye,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
