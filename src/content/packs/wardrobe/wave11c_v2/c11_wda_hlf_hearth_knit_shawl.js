/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hlf_hearth_knit_shawl.js
 * Wave-27E Hero Wearable v3 (L3, outer_top): Halfling Hearth Knit Shawl Pullover.
 * Cozy thick cable-knit rust pullover under a broad striped hearth shawl with carved wooden toggle clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SHAWL_ID = 'c11_wda_hlf_hearth_knit_shawl';
const UNIT_M = 0.01;
const MATS = Object.freeze(['fabric', 'fur', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHAWL_ID,
  entryId: SHAWL_ID,
  label: 'Hearth Knit Shawl Pullover',
  labelZh: '炉火粗针披肩毛衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'timber']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tint(rgb, amt) {
  const r = Math.min(255, Math.max(0, ((rgb >> 16) & 255) + amt));
  const g = Math.min(255, Math.max(0, ((rgb >> 8) & 255) + amt));
  const b = Math.min(255, Math.max(0, (rgb & 255) + amt));
  return (r << 16) | (g << 8) | b;
}

function weaveNoise(x, y, z) {
  const qx = Math.floor(x / 2);
  const qy = Math.floor(y / 3);
  const qz = Math.floor(z / 2);
  const n = ((qx * 31 + qy * 17 + qz * 13) ^ (qy * 7)) & 7;
  return (n - 3) * 4;
}

const KNIT_SLICES = [
  [87, 16.5, 9.8], [94, 17.6, 10.1], [99, 16.6, 9.9], [104, 15.0, 9.3],
  [109, 15.8, 9.3], [114, 16.8, 10.1], [119, 18.0, 10.3], [124, 19.3, 11.5],
  [128, 19.7, 12.3], [134, 20.0, 12.1], [138, 19.2, 11.9], [142, 18.0, 10.3],
  [146, 13.0, 8.5],
];

function lerpProfile(y) {
  if (y <= KNIT_SLICES[0][0]) return [KNIT_SLICES[0][1], KNIT_SLICES[0][2]];
  for (let i = 1; i < KNIT_SLICES.length; i++) {
    const a = KNIT_SLICES[i - 1], b = KNIT_SLICES[i];
    if (y <= b[0]) {
      const t = (y - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
  }
  const end = KNIT_SLICES[KNIT_SLICES.length - 1];
  return [end[1], end[2]];
}

function generateShawlGarment(colors) {
  const cells = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    cells.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  const centerX = -0.5;
  const centerZ = -1.0;

  for (let y = 94; y <= 145; y++) {
    const bone = y <= 115 ? 'spine' : 'chest';
    const [inRx, inRz] = lerpProfile(y);
    const shawlActive = y >= 122 && y <= 145;

    for (let x = -25; x <= 24; x++) {
      for (let z = -18; z <= 17; z++) {
        const dx = Math.abs(x - centerX);
        const dz = Math.abs(z - centerZ);
        const isFront = z >= centerZ;

        const pointDrop = isFront
          ? Math.max(0, 1 - dx / 15) * 8
          : Math.max(0, 1 - dx / 19) * 11;
        const inShawl = shawlActive && y >= 133 - pointDrop;

        const rxIn = inRx + 0.7;
        const rzIn = inRz + 0.7;
        const wall = inShawl ? 2.8 : 2.1;
        const rxOut = rxIn + wall;
        const rzOut = rzIn + wall;

        if ((dx / rxOut) ** 2.4 + (dz / rzOut) ** 2.4 > 1.0) continue;
        if ((dx / rxIn) ** 2.4 + (dz / rzIn) ** 2.4 < 1.0) continue;

        // Open neck collar hole
        if (y >= 141 && dx < 7.4 && z > -8 && z < 4) continue;
        // Side cutout for clean arm swing clearance
        if (y >= 118 && y <= 141 && dx > 16.5 && dz < 10.6) continue;
        if (y >= 141 && dx > 14.5) continue;

        const n = weaveNoise(x, y, z);
        const region = isFront ? (bone === 'pelvis' ? 'PELVIS' : bone === 'spine' ? 'ABDOMEN' : 'CHEST') : 'BACK';

        if (inShawl) {
          const isBorder = y <= 135 - pointDrop || y >= 144;
          const isDiamond = ((Math.abs(x) + y) % 8 < 2) && y >= 133 && y <= 141;
          const isAmberBand = y === 136 || y === 137;
          const col = isBorder ? colors.cream : isAmberBand ? colors.amber : isDiamond ? colors.cream : colors.rust;
          plot(x, y, z, tint(col, n), isBorder ? 'fur' : 'fabric', bone, region);
        } else {
          const isRib = y <= 92;
          const cableRidge = (Math.abs(x) % 5 === 0) ? 10 : -4;
          const col = isRib ? colors.espresso : (y % 7 === 0 ? colors.cream : colors.rust);
          plot(x, y, z, tint(col, n + (isRib ? 0 : cableRidge)), isRib ? 'fur' : 'fabric', bone, region);
        }
      }
    }
  }

  // Carved wooden toggle clasp + loop on front-right upper shawl
  for (let ty = 136; ty <= 138; ty++) {
    for (let tx = 2; tx <= 6; tx++) {
      plot(tx, ty, 14, tint(colors.timber, (tx - 4) * 5), 'timber', 'chest', 'CHEST');
      plot(tx, ty, 13, tint(colors.timber, -8), 'timber', 'chest', 'CHEST');
    }
  }
  for (let tx = -1; tx <= 2; tx++) {
    plot(tx, 137, 14, tint(colors.cream, 0), 'fabric', 'chest', 'CHEST');
  }

  // Knitted long sleeves down to mid-forearm with thick fur-trimmed cuffs
  for (const dir of [-1, 1]) {
    const uBone = dir < 0 ? 'upperArm.L' : 'upperArm.R';
    const fBone = dir < 0 ? 'forearm.L' : 'forearm.R';
    const uReg = dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const fReg = dir < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Upper shoulder bridge strictly above chest/shoulder bones
    for (let y = 146; y <= 147; y++) {
      for (let z = -4; z <= 2; z++) {
        for (let bx = 11; bx <= 23; bx++) {
          const x = dir < 0 ? -bx : bx - 1;
          if (y === 146 && bx <= 21) continue;
          plot(x, y, z, tint(colors.rust, weaveNoise(x, y, z)), 'fabric', 'chest', z < -1 ? 'BACK' : 'CHEST');
        }
      }
    }
    for (let y = 142; y <= 146; y++) {
      for (let z = 6; z <= 8; z++) {
        if (y === 142 && z === 6) continue;
        for (let bx = 12; bx <= 14; bx++) {
          const x = dir < 0 ? -bx : bx - 1;
          plot(x, y, z, tint(colors.rust, weaveNoise(x, y, z)), 'fabric', 'chest', z < -1 ? 'BACK' : 'CHEST');
        }
      }
    }
    for (let y = 137; y <= 146; y++) {
      for (let z = 6; z <= 7; z++) {
        for (let bx = 22; bx <= 23; bx++) {
          const x = dir < 0 ? -bx : bx - 1;
          plot(x, y, z, tint(colors.rust, weaveNoise(x, y, z)), 'fabric', 'chest', z < -1 ? 'BACK' : 'CHEST');
        }
      }
    }
    for (let z = 2; z <= 8; z++) {
      for (let bx = 12; bx <= 23; bx++) {
        if (bx > 14 && bx < 22) continue;
        const x = dir < 0 ? -bx : bx - 1;
        plot(x, 146, z, tint(colors.rust, weaveNoise(x, 146, z)), 'fabric', 'chest', z < -1 ? 'BACK' : 'CHEST');
      }
    }

    // Upper arm sleeve (y=112..138)
    for (let y = 112; y <= 138; y++) {
      const t = (138 - y) / 26;
      const sx = dir < 0 ? -23.0 - t * 4.8 : 22.0 + t * 4.8;
      const sz = -2.0;
      const rIn = 7.6;
      const rOut = 9.2;
      for (let x = Math.floor(sx - rOut - 1); x <= Math.ceil(sx + rOut + 1); x++) {
        for (let z = -12; z <= 11; z++) {
          const d = Math.hypot(x - sx, z - sz);
          if (d > rOut || d < rIn) continue;
          if (dir < 0 && x > -22) continue;
          if (dir > 0 && x < 21) continue;
          const band = (y % 6 === 0) ? colors.cream : colors.espresso;
          plot(x, y, z, tint(band, weaveNoise(x, y, z)), 'fabric', uBone, uReg);
        }
      }
    }

    // Forearm cuff sleeve (y=101..111)
    for (let y = 101; y <= 111; y++) {
      const t = (111 - y) / 10;
      const sx = dir < 0 ? -27.5 - t * 1.5 : 26.5 + t * 1.5;
      const sz = -2.0 + t * 2.2;
      const isCuff = y <= 104;
      const rIn = 6.4;
      const rOut = isCuff ? 8.1 : 7.8;
      for (let x = Math.floor(sx - rOut - 1); x <= Math.ceil(sx + rOut + 1); x++) {
        for (let z = -11; z <= 11; z++) {
          const d = Math.hypot(x - sx, z - sz);
          if (d > rOut || d < rIn) continue;
          plot(
            x, y, z,
            tint(isCuff ? colors.cream : colors.espresso, weaveNoise(x, y, z)),
            isCuff ? 'fur' : 'fabric',
            fBone,
            fReg,
          );
        }
      }
    }
  }

  return Array.from(cells.values());
}

function packParts(voxels) {
  const byBone = {};
  for (const v of voxels) {
    if (!byBone[v.bone]) byBone[v.bone] = [];
    byBone[v.bone].push(v);
  }
  return Object.keys(byBone).map((bone) => ({ bone, voxels: byBone[bone] }));
}

function voxelizeGrid(voxels, decimate) {
  const step = decimate ? 2 : 1;
  let loX = 1e9, hiX = -1e9, loY = 1e9, hiY = -1e9, loZ = 1e9, hiZ = -1e9;
  for (let i = 0; i < voxels.length; i++) {
    const p = voxels[i];
    if (p.x < loX) loX = p.x; if (p.x > hiX) hiX = p.x;
    if (p.y < loY) loY = p.y; if (p.y > hiY) hiY = p.y;
    if (p.z < loZ) loZ = p.z; if (p.z > hiZ) hiZ = p.z;
  }
  const gw = Math.max(1, Math.ceil((hiX - loX + 1) / step));
  const gh = Math.max(1, Math.ceil((hiY - loY + 1) / step));
  const gd = Math.max(1, Math.ceil((hiZ - loZ + 1) / step));
  const grid = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: UNIT_M * step, materialKeys: MATS });
  for (let i = 0; i < voxels.length; i++) {
    const p = voxels[i];
    grid.set(
      Math.floor((p.x - loX) / step),
      Math.floor((p.y - loY) / step),
      Math.floor((p.z - loZ) / step),
      p.color,
      MATS.indexOf(p.material) + 1,
    );
  }
  return grid;
}

export function build(opts = {}) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const dp = cfg.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const rust = normalizeHexNumber(dp.primary, 0xb85838);
  const cream = normalizeHexNumber(dp.secondary, 0xe6dcc4);
  const espresso = normalizeHexNumber(dp.accent, 0x6b3e28);
  const amber = 0xd98a38;
  const timber = 0x513420;

  const voxels = generateShawlGarment({ rust, cream, espresso, amber, timber });
  const wearable = {
    id: SHAWL_ID,
    name: SHAWL_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: packParts(voxels),
  };

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod >= 1 ? 1 : 0;
  const grid = voxelizeGrid(voxels, lodLevel >= 1);
  const dyePalette = {
    primary: hexNumberToString(rust),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(espresso),
    timber: hexNumberToString(timber),
  };
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M };
  const handle = buildCraftAssetHandle(SHAWL_ID, grid, {
    lodLevel,
    id: SHAWL_ID,
    entryId: SHAWL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    garmentMeta: meta,
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
