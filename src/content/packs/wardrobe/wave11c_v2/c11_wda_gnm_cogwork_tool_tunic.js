/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_gnm_cogwork_tool_tunic.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L2): Gnome Cogwork Tool Tunic.
 * Utilitarian slate-blue engineer tunic with rolled short sleeves, diagonal riveted
 * cross-chest tool harness, front gear emblem, utility pocket, and rear cogwork satchel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CTT_ID = 'c11_wda_gnm_cogwork_tool_tunic';
const VS = 0.01;
const LAYER = 2;
const MATS = Object.freeze(['fabric', 'brass', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CTT_ID,
  entryId: CTT_ID,
  name: CTT_ID,
  label: 'Gnome Cogwork Tool Tunic',
  labelZh: '侏儒齿轮工匠短衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: LAYER,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeHex(hex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function buildPaletteRamps(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const primary = normalizeHexNumber(src.primary, 0x365a70);
  const secondary = normalizeHexNumber(src.secondary ?? src.leather, 0x6b4528);
  const accent = normalizeHexNumber(src.metal ?? src.accent, 0xd49c3f);
  const factors = [0.76, 0.88, 1.0, 1.12];
  return {
    fabric: factors.map((f) => shadeHex(primary, f)),
    timber: factors.map((f) => shadeHex(secondary, f)),
    brass: factors.map((f) => shadeHex(accent, f)),
    dyePalette: {
      primary: hexNumberToString(primary),
      secondary: hexNumberToString(secondary),
      accent: hexNumberToString(accent),
      metal: hexNumberToString(accent),
    },
  };
}

function blockTone(ramp, x, y, z, step = 3) {
  const bx = Math.floor((x + 128) / step);
  const by = Math.floor((y + 128) / step);
  const bz = Math.floor((z + 128) / step);
  const idx = Math.abs(bx * 7 + by * 13 + bz * 5) % ramp.length;
  return ramp[idx];
}

function regionForTorsoBone(bone, z) {
  if (bone === 'pelvis') return 'PELVIS';
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'neck') return 'NECK';
  return z < -1 ? 'BACK' : 'CHEST';
}

function torsoRadiiForY(y) {
  if (y <= 98) {
    // Pelvis band: clear of x=[-17,16], z=[-10,8] and swinging thigh at y=90..91
    return { rxIn: 18.8, rzIn: 12.2, thick: 2.2 };
  }
  if (y <= 115) {
    // Spine band: clear of x=[-16,15], z=[-10,8]
    return { rxIn: 18.2, rzIn: 11.4, thick: 2.2 };
  }
  if (y <= 143) {
    // Chest band: widest at y=128 (x=[-19,18], z=[-11,10])
    const swell = Math.exp(-((y - 128) ** 2) / 140);
    return {
      rxIn: 19.2 + swell * 2.0,
      rzIn: 12.0 + swell * 1.1,
      thick: 2.2,
    };
  }
  if (y <= 146) {
    // Upper shoulder cap clearance above chest y=144..146
    return {
      rxIn: 16.4,
      rzIn: 9.8,
      thick: 2.2,
    };
  }
  // Collar ring y=147..149 clear of chest/neck
  return {
    rxIn: 9.8,
    rzIn: 8.6,
    thick: 2.0,
  };
}

function generateTunicVoxels(ramps) {
  const store = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const k = `${x},${y},${z}`;
    store.set(k, { x, y, z, color, material, bone, region });
  };

  const cx = -0.5;
  const cz = -1.0;

  // 1. Torso shell (y=93..149; spine/chest only for outer_top)
  for (let y = 93; y <= 149; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    const { rxIn, rzIn, thick } = torsoRadiiForY(y);
    const rxOut = rxIn + thick;
    const rzOut = rzIn + thick;
    const xMin = Math.floor(cx - rxOut - 1);
    const xMax = Math.ceil(cx + rxOut + 1);
    const zMin = Math.floor(cz - rzOut - 1);
    const zMax = Math.ceil(cz + rzOut + 1);

    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const eOut = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const eIn = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (eOut > 1.0 || eIn < 1.0) continue;

        // Open throat V-notch at upper front
        if (y >= 141 && dz > 3 && Math.abs(dx) < (y - 138) * 0.72) continue;
        // Keep side torso clear of armhole and shoulder pivot in all poses
        if (y >= 115 && y <= 144 && Math.abs(dx) > 15.2 && dz > -9.2 && dz < 7.6) continue;
        // Trim very top rear neck/chest seam
        if (y >= 147 && dz < -6 && Math.abs(dx) < 8) continue;

        const isBelt = y >= 99 && y <= 103;
        const isHem = y <= 94;
        const isCollar = y >= 146;
        const isHarness = dz > 5 && y >= 104 && y <= 144 && Math.abs(dx - (y - 122) * 0.48) <= 2.1;
        const isBuckle = isBelt && dz > 8 && Math.abs(dx) <= 2.5;
        const isGearBadge = dz > 9 && Math.hypot(dx + 6.5, y - 131) <= 3.1;
        const isPocket = dz > 9 && y >= 106 && y <= 116 && dx >= 4 && dx <= 12;
        const isPocketFlap = isPocket && y >= 114;
        const isRivet = (isHarness && (y % 6 === 0) && Math.abs(dx - (y - 122) * 0.48) <= 0.9)
          || (isPocket && y === 113 && Math.abs(dx - 8) <= 0.8);

        let material = 'fabric';
        let color = blockTone(ramps.fabric, x, y, z, 3);

        if (isGearBadge || isBuckle || isRivet) {
          material = 'brass';
          color = blockTone(ramps.brass, x, y, z, 2);
        } else if (isBelt || isHem || isHarness || isPocketFlap || isCollar) {
          material = 'timber';
          color = blockTone(ramps.timber, x, y, z, 3);
        } else if (isPocket) {
          material = 'fabric';
          color = blockTone(ramps.fabric, x + 2, y, z, 2);
        }

        put(x, y, z, color, material, bone, regionForTorsoBone(bone, z));
      }
    }
  }

  // 2. Rolled short sleeves attached to upperArm.L/R via shoulder bridge (clear of body bounds)
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const armBone = isLeft ? 'upperArm.L' : 'upperArm.R';
    const armReg = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faBone = isLeft ? 'forearm.L' : 'forearm.R';
    const faReg = isLeft ? 'FOREARM_L' : 'FOREARM_R';
    const shBone = isLeft ? 'shoulder.L' : 'shoulder.R';

    // Shoulder bridge sits at y=145..146 (above body shoulder.L/R maxY=144)
    const sxInner = isLeft ? -16 : 15;
    const sxOuter = isLeft ? -25 : 24;
    for (let x = Math.min(sxInner, sxOuter); x <= Math.max(sxInner, sxOuter); x += 1) {
      for (let z = -7; z <= 4; z += 1) {
        for (let y = 145; y <= 146; y += 1) {
          const isTrim = Math.abs(x - sxOuter) <= 1;
          put(
            x,
            y,
            z,
            blockTone(isTrim ? ramps.brass : ramps.timber, x, y, z, 2),
            isTrim ? 'brass' : 'timber',
            shBone,
            armReg
          );
        }
      }
    }

    // Outer shoulder rim tab dropping down to connect to upperArm sleeve at y=144
    const dropX = isLeft ? -25 : 24;
    for (let z = -7; z <= 4; z += 1) {
      put(dropX, 144, z, blockTone(ramps.timber, dropX, 144, z, 2), 'timber', shBone, armReg);
    }

    // Short sleeve tube on upperArm (y=124..143) with generous radius clear of upperArm
    const armCx = isLeft ? -25.0 : 24.0;
    const armCz = -2.0;
    for (let y = 124; y <= 143; y += 1) {
      const rIn = 8.4;
      const rOut = y <= 127 ? rIn + 2.8 : rIn + 2.0;
      const isCuff = y <= 127;
      for (let x = Math.floor(armCx - rOut - 1); x <= Math.ceil(armCx + rOut + 1); x += 1) {
        // Keep medial sleeve side open so it never collides into chest/shoulder
        if (isLeft && x > -21) continue;
        if (!isLeft && x < 20) continue;
        for (let z = Math.floor(armCz - rOut - 1); z <= Math.ceil(armCz + rOut + 1); z += 1) {
          if (!isLeft && x <= 20 && y >= 143 && z >= 6) continue;
          const d = Math.hypot((x - armCx) * 0.96, z - armCz);
          if (d > rOut || d < rIn) continue;
          const mat = isCuff ? 'timber' : 'fabric';
          const ramp = isCuff ? ramps.timber : ramps.fabric;
          put(x, y, z, blockTone(ramp, x, y, z, 2), mat, armBone, armReg);
        }
      }
    }

    // Engineer wrist bracer cuffs (forearm.L / forearm.R, y=95..101)
    const fx = isLeft ? -28.5 : 27.5;
    const fz = 0.0;
    for (let y = 95; y <= 101; y += 1) {
      for (let z = -9; z <= 9; z += 1) {
        for (let x = Math.floor(fx - 8); x <= Math.ceil(fx + 8); x += 1) {
          const dx = x - fx;
          const dz = z - fz;
          const d = Math.hypot(dx / 6.0, dz / 7.2);
          const dOut = Math.hypot(dx / 7.5, dz / 8.7);
          if (d < 1.0 || dOut > 1.0) continue;
          const isStud = y === 98 && (Math.abs(dx) > 5.0);
          const mat = isStud ? 'brass' : (y === 95 || y === 101 ? 'timber' : 'fabric');
          const ramp = isStud ? ramps.brass : (y === 95 || y === 101 ? ramps.timber : ramps.fabric);
          put(x, y, z, blockTone(ramp, x, y, z, 2), mat, faBone, faReg);
        }
      }
    }
  }

  // 3. Rear brass-framed cogwork field satchel welded directly onto back shell (chest bone)
  for (let y = 108; y <= 134; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    for (let x = -11; x <= 10; x += 1) {
      for (let z = -18; z <= -13; z += 1) {
        const dx = x + 0.5;
        const dy = y - 121;
        const isFrame = Math.abs(dx) >= 9.5 || y <= 109 || y >= 133;
        const cogDist = Math.hypot(dx, dy);
        const cogAngle = Math.atan2(dy, dx);
        const onGearTeeth = z === -18 && cogDist >= 4.2 && cogDist <= 6.2 && Math.cos(cogAngle * 8) > 0.15;
        const onGearRing = z === -18 && cogDist >= 2.2 && cogDist <= 4.4;
        const onGearHub = z <= -17 && cogDist < 1.8;

        let material = 'timber';
        let color = blockTone(ramps.timber, x, y, z, 3);
        if (onGearTeeth || onGearRing || isFrame || onGearHub) {
          material = 'brass';
          color = blockTone(ramps.brass, x, y, z, 2);
        }
        put(x, y, z, color, material, bone, bone === 'spine' ? 'ABDOMEN' : 'BACK');
      }
    }
  }

  // 4. Front sculpted waist pouch protruding at right hip
  for (let y = 102; y <= 112; y += 1) {
    for (let x = 5; x <= 13; x += 1) {
      for (let z = 11; z <= 15; z += 1) {
        const clasp = z === 15 && y === 107 && x >= 8 && x <= 10;
        put(
          x,
          y,
          z,
          blockTone(clasp ? ramps.brass : ramps.timber, x, y, z, 2),
          clasp ? 'brass' : 'timber',
          'spine',
          'ABDOMEN'
        );
      }
    }
  }

  return Array.from(store.values());
}

function groupByBone(voxels) {
  const map = new Map();
  for (const v of voxels) {
    if (!map.has(v.bone)) map.set(v.bone, []);
    map.get(v.bone).push(v);
  }
  return Array.from(map.entries()).map(([bone, list]) => ({ bone, voxels: list }));
}

function buildWearable(options = {}) {
  const ramps = buildPaletteRamps(options);
  const voxels = generateTunicVoxels(ramps);
  return {
    id: CTT_ID,
    name: CTT_ID,
    voxelSizeMeters: VS,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LAYER,
    occludesBodyRegions: [],
    wearableParts: groupByBone(voxels),
  };
}

function populateGridFromVoxels(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  const matIndex = (m) => {
    const i = MATS.indexOf(m);
    return i >= 0 ? i + 1 : 1;
  };

  if (lodLevel >= 1) {
    const step = 2;
    const w = Math.floor((maxX - minX) / step) + 3;
    const h = Math.floor((maxY - minY) / step) + 3;
    const d = Math.floor((maxZ - minZ) / step) + 3;
    const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VS * step, materialKeys: MATS });
    const seen = new Set();
    for (const v of voxels) {
      const gx = Math.floor((v.x - minX) / step) + 1;
      const gy = Math.floor((v.y - minY) / step) + 1;
      const gz = Math.floor((v.z - minZ) / step) + 1;
      const key = `${gx},${gy},${gz}`;
      if (seen.has(key)) continue;
      seen.add(key);
      grid.set(gx, gy, gz, v.color, matIndex(v.material));
    }
    return grid;
  }

  const w = maxX - minX + 3;
  const h = maxY - minY + 3;
  const d = maxZ - minZ + 3;
  const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VS, materialKeys: MATS });
  for (const v of voxels) {
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIndex(v.material));
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const wearable = buildWearable(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }
  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const ramps = buildPaletteRamps(opts);
  const allVoxels = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = populateGridFromVoxels(allVoxels, lod);
  const handle = buildCraftAssetHandle(CTT_ID, grid, {
    lodLevel: lod,
    id: CTT_ID,
    entryId: CTT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: ramps.dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
