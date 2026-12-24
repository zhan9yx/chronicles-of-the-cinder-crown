/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_cook_white_chef_coat.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L2): White Double-Breasted Chef Coat.
 * Crisp ivory cotton coat with standing mandarin collar, charcoal satin piping,
 * twin rows of brass buttons, chest thermometer pocket, and turned elbow cuffs.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const COAT_ID = 'c7_wzone_cook_white_chef_coat';
const STEP = 0.01;
const GAP_M = 0.024;
const COAT_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'White Double-Breasted Chef Coat',
  labelZh: '双排扣白棉厨师服',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP_MASK,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function chefPalette(cfg) {
  const s = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const cotton = normalizeHexNumber(s.primary, 0xebe7de);
  const piping = normalizeHexNumber(s.secondary, 0x3a3530);
  const brass = normalizeHexNumber(s.metal, 0xc8a44d);
  return {
    primary: hexNumberToString(cotton),
    secondary: hexNumberToString(piping),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    cottonRamp: [
      scaleLinearHex(cotton, 0.78),
      scaleLinearHex(cotton, 0.86),
      scaleLinearHex(cotton, 0.93),
      cotton,
      scaleLinearHex(cotton, 1.04),
    ],
    pipingRamp: [
      scaleLinearHex(piping, 0.76),
      scaleLinearHex(piping, 0.92),
      piping,
      scaleLinearHex(piping, 1.25),
    ],
    brassRamp: [
      scaleLinearHex(brass, 0.76),
      scaleLinearHex(brass, 0.94),
      brass,
      scaleLinearHex(brass, 1.15),
    ],
    badge: 0x8e3b2e,
  };
}

function shadeBand(ramp, x, y, z) {
  const u = Math.floor((x + 100) / 3);
  const v = Math.floor((y + 100) / 4);
  const w = Math.floor((z + 100) / 3);
  const k = Math.abs((u * 17 + v * 31 + w * 13) ^ (v * 7));
  return ramp[k % ramp.length];
}

function chefTorsoRadii(y) {
  const stops = [
    [94, 18.6, 10.6, 11.4],
    [98, 17.6, 10.4, 10.8],
    [104, 16.2, 9.6, 10.4],
    [110, 17.0, 10.4, 10.6],
    [116, 18.4, 11.2, 11.4],
    [122, 19.6, 11.8, 12.2],
    [126, 20.6, 12.6, 12.6],
    [132, 20.0, 12.4, 12.6],
    [138, 18.8, 11.8, 12.2],
    [142, 18.6, 10.8, 11.8],
    [145, 14.8, 8.6, 10.0],
    [148, 10.6, 7.6, 9.6],
  ];
  if (y <= stops[0][0]) return { rx: stops[0][1], rzF: stops[0][2], rzB: stops[0][3] };
  if (y >= stops[stops.length - 1][0]) {
    const l = stops[stops.length - 1];
    return { rx: l[1], rzF: l[2], rzB: l[3] };
  }
  for (let i = 0; i < stops.length - 1; i += 1) {
    const a = stops[i];
    const b = stops[i + 1];
    if (y >= a[0] && y <= b[0]) {
      const t = (y - a[0]) / (b[0] - a[0]);
      return {
        rx: a[1] + (b[1] - a[1]) * t,
        rzF: a[2] + (b[2] - a[2]) * t,
        rzB: a[3] + (b[3] - a[3]) * t,
      };
    }
  }
  return { rx: 19.0, rzF: 11.5, rzB: 11.5 };
}

function seMetric(dx, dz, rx, rz, p = 2.8) {
  return (Math.abs(dx) / rx) ** p + (Math.abs(dz) / rz) ** p;
}

function boneRegion(bone, z) {
  if (bone === 'pelvis') return 'PELVIS';
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'upperArm.L' || bone === 'shoulder.L') return 'UPPER_ARM_L';
  if (bone === 'upperArm.R' || bone === 'shoulder.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function sculptChefCoat(pal) {
  const store = new Map();
  const add = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    store.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone,
      region: boneRegion(bone, iz),
    });
  };

  for (let y = 95; y <= 148; y += 1) {
    const r = chefTorsoRadii(y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const wall = 2.0;
    const isCollar = y >= 145;
    const cz = isCollar ? -2.0 : -0.5;

    for (let z = -17; z <= 17; z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? r.rzF : r.rzB;
      for (let x = -23; x <= 22; x += 1) {
        const dx = x + 0.5;
        if (seMetric(dx, dz, r.rx, rz, 2.8) < 1.0) continue;
        if (seMetric(dx, dz, r.rx + wall, rz + wall, 2.8) > 1.0) continue;

        if (isCollar && z > -1 && Math.abs(dx) < 2.8) continue;
        if (y >= 112 && y <= 145 && Math.abs(dx) >= 16.0 && z >= -10 && z <= 7) continue;

        const isHemPipe = y <= 96;
        const isCollarPipe = y === 148 || (isCollar && z > -2 && Math.abs(Math.abs(dx) - 3.0) <= 0.8);
        const isFrontOverlap = z > 8 && y >= 100 && y <= 144 && Math.abs(dx - 2.5) <= 0.9;
        const isPocketTop = z > 8 && y === 131 && dx >= -11 && dx <= -5;
        const isPocketPatch = z > 8 && y >= 125 && y <= 130 && dx >= -11 && dx <= -5;
        const isBackBelt = z < -9 && y >= 108 && y <= 110 && Math.abs(dx) <= 10;

        if (isHemPipe || isCollarPipe || isFrontOverlap || isPocketTop) {
          add(x, y, z, shadeBand(pal.pipingRamp, x, y, z), 'silk', bone);
        } else if (isBackBelt) {
          const isBackBtn = Math.abs(Math.abs(dx) - 7) <= 0.8 && y === 109;
          add(x, y, z, isBackBtn ? shadeBand(pal.brassRamp, x, y, z) : shadeBand(pal.pipingRamp, x, y, z), isBackBtn ? 'brass' : 'silk', bone);
        } else if (isPocketPatch && dx === -8 && y === 128) {
          add(x, y, z, pal.badge, 'silk', bone);
        } else {
          add(x, y, z, shadeBand(pal.cottonRamp, x, y, z), 'fabric', bone);
        }
      }
    }
  }

  // Welded collar base ring at y=145 connecting mandarin collar to shoulder yoke
  for (let z = -14; z <= 9; z += 1) {
    for (let x = -17; x <= 16; x += 1) {
      const dx = x + 0.5;
      const dz = z + 1.5;
      const d = Math.hypot(dx / 12.2, dz / 8.8);
      if (d >= 1.10 && d <= 1.28 && !(z > -1 && Math.abs(dx) < 2.8)) {
        add(x, 145, z, shadeBand(pal.cottonRamp, x, 145, z), 'fabric', 'chest');
      }
    }
  }

  // Twin double-breasted brass button columns & raised overlap seam
  for (let y = 104; y <= 140; y += 1) {
    const r = chefTorsoRadii(y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const zSurf = Math.ceil(r.rzF + 1.8);
    if (y >= 108 && y <= 138 && y % 6 === 2) {
      for (const bx of [-4, 4]) {
        add(bx, y, zSurf, shadeBand(pal.brassRamp, bx, y, zSurf), 'brass', bone);
        add(bx, y, zSurf - 1, shadeBand(pal.brassRamp, bx, y, zSurf - 1), 'brass', bone);
      }
    }
    if (y >= 102 && y <= 142) {
      add(2, y, zSurf - 1, shadeBand(pal.pipingRamp, 2, y, zSurf), 'silk', bone);
    }
  }

  // Rolled elbow-length chef sleeves strictly outside arm envelope
  for (const side of [-1, 1]) {
    const armBone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const forearmBone = side < 0 ? 'forearm.L' : 'forearm.R';
    for (let y = 119; y <= 141; y += 1) {
      const f = (141 - y) / 22;
      const sx = side < 0 ? (-22.5 - (141 - y) * 0.16) : (21.5 + (141 - y) * 0.16);
      const sz = -1.9;
      const isRoll = y <= 122;
      const rxIn = y >= 134 ? 6.0 : 5.6;
      const rzIn = y >= 134 ? 8.4 : 7.8;
      const rxOut = rxIn + (isRoll ? 2.2 : 1.7);
      const rzOut = rzIn + (isRoll ? 2.2 : 1.7);
      for (let z = -12; z <= 10; z += 1) {
        for (let x = -36; x <= 35; x += 1) {
          if (side < 0 && x > -21) continue;
          if (side > 0 && x < 20) continue;
          const dx = x - sx;
          const dz = z - sz;
          if (seMetric(dx, dz, rxIn, rzIn, 2.2) < 1.0) continue;
          if (seMetric(dx, dz, rxOut, rzOut, 2.2) > 1.0) continue;

          if (y === 122) {
            add(x, y, z, shadeBand(pal.pipingRamp, x, y, z), 'silk', armBone);
          } else if (isRoll) {
            add(x, y, z, pal.cottonRamp[0], 'fabric', armBone);
          } else {
            add(x, y, z, shadeBand(pal.cottonRamp, x, y, z), 'fabric', armBone);
          }
        }
      }
    }
    const bx = side < 0 ? -19 : 18;
    for (let z = 5; z <= 6; z += 1) {
      add(bx + side, 141, z, pal.cottonRamp[1], 'fabric', 'chest');
      add(bx, 141, z, pal.cottonRamp[1], 'fabric', 'chest');
      add(bx - side, 141, z, pal.cottonRamp[1], 'fabric', 'chest');
      add(bx - side * 2, 141, z, pal.cottonRamp[1], 'fabric', 'chest');
      add(bx - side * 3, 141, z, pal.cottonRamp[1], 'fabric', 'chest');
    }

    // Crisp turned-up chef wrist cuffs (forearm.L / forearm.R, y=95..100)
    const fx = side < 0 ? -28.5 : 27.5;
    const fz = 0.0;
    for (let y = 95; y <= 100; y += 1) {
      for (let z = -9; z <= 9; z += 1) {
        for (let x = Math.floor(fx - 8); x <= Math.ceil(fx + 8); x += 1) {
          const dx = x - fx;
          const dz = z - fz;
          if (seMetric(dx, dz, 5.8, 7.2, 2.4) < 1.0) continue;
          if (seMetric(dx, dz, 7.4, 8.8, 2.4) > 1.0) continue;
          const isTrim = y === 95 || y === 100;
          add(x, y, z, isTrim ? shadeBand(pal.pipingRamp, x, y, z) : shadeBand(pal.cottonRamp, x, y, z), isTrim ? 'silk' : 'fabric', forearmBone);
        }
      }
    }
  }

  return Array.from(store.values());
}

function packWearable(voxels) {
  const groups = new Map();
  for (const v of voxels) {
    let arr = groups.get(v.bone);
    if (!arr) {
      arr = [];
      groups.set(v.bone, arr);
    }
    arr.push(v);
  }
  return {
    id: COAT_ID,
    name: COAT_ID,
    voxelSizeMeters: STEP,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: Array.from(groups.entries()).map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function buildGrid(voxels, lodLevel) {
  const mMap = { fabric: 1, silk: 2, brass: 3 };
  const list = lodLevel >= 1
    ? voxels.filter((v) => ((Math.abs(v.x) + Math.abs(v.z)) & 1) === 0 && (Math.abs(v.y) & 1) === 0)
    : voxels;

  let loX = 999, hiX = -999, loY = 999, hiY = -999, loZ = 999, hiZ = -999;
  for (const v of list) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }
  const grid = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 3),
    Math.max(4, hiY - loY + 3),
    Math.max(4, hiZ - loZ + 3),
    { voxelSizeMeters: STEP, materialKeys: COAT_MATS },
  );
  for (const v of list) {
    grid.set(v.x - loX + 1, v.y - loY + 1, v.z - loZ + 1, v.color, mMap[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const pal = chefPalette(opts);
  const voxels = sculptChefCoat(pal);
  const wearable = packWearable(voxels);

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const grid = buildGrid(voxels, lod);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  const stats = {
    ...(handle.stats || {}),
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? COAT_MATS.length,
  };

  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: COAT_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
