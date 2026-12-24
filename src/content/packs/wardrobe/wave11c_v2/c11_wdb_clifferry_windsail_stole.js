/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_clifferry_windsail_stole.js
 * Wave-27E Hero Wearable v3 Cloak (L4): Clifferry Windsail Stole.
 * Asymmetric rigged ferryman canvas stole with brass grommets, navy sail stripes,
 * diagonal wind-swept rear tail, and front rope-bar brass clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SAIL_ID = 'c11_wdb_clifferry_windsail_stole';
const VOXEL_M = 0.01;
const MAT_PALETTE = Object.freeze(['fabric', 'silk', 'brass']);
const CLOTH_SPEC = Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 });

const LEGACY_CLOTH = Object.freeze([Object.freeze({
  id: 'windsail_stole_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.09]),
  widthM: 0.42,
  heightM: 0.62,
  pinnedEdge: 'top',
  gridSize: Object.freeze([7, 10]),
  thicknessM: 0.02,
  minClearanceM: 0.025,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.56,
  damping: 0.2,
  windDrag: 0.58,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SAIL_ID,
  entryId: SAIL_ID,
  label: 'Clifferry Windsail Stole',
  labelZh: '崖渡帆布乘风披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.025,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOXEL_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'neck']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: LEGACY_CLOTH,
  clothPanel: CLOTH_SPEC,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tintByte(channel, delta) {
  return Math.max(0, Math.min(255, Math.round(channel + delta)));
}

function shiftRgb(hex, delta) {
  const r = tintByte((hex >> 16) & 0xff, delta);
  const g = tintByte((hex >> 8) & 0xff, delta);
  const b = tintByte(hex & 0xff, delta);
  return (r << 16) | (g << 8) | b;
}

function sailBlockTone(baseHex, x, y, z, cell) {
  const bx = Math.floor(x / cell);
  const by = Math.floor(y / cell);
  const bz = Math.floor(z / cell);
  const hash = ((bx * 73) ^ (by * 41) ^ (bz * 29)) & 7;
  const step = (hash - 3) * 5;
  return shiftRgb(baseHex, step);
}

function createSailStore() {
  const table = new Map();
  const put = (x, y, z, color, material, bone, region, isCloth) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 0) return;
    if (yi < 128 && zi > -6) return;
    const entry = {
      x: xi,
      y: yi,
      z: zi,
      color: color >>> 0,
      material,
      bone,
      region,
    };
    if (isCloth && zi <= -14) {
      entry.cloth = true;
    }
    table.set(`${xi},${yi},${zi}`, entry);
  };
  return { table, put };
}

function assembleWindsailVoxels(palette) {
  const store = createSailStore();
  const { canvasHex, navyHex, trimHex, brassHex } = palette;

  // Low weathered canvas collar wrapping behind and beside neck
  for (let y = 148; y <= 153; y += 1) {
    for (let x = -10; x <= 9; x += 1) {
      for (let z = -14; z <= 5; z += 1) {
        const rx = x + 0.5;
        const rz = z + 2.5;
        const dist = (rx / 9.2) ** 2 + (rz / 8.0) ** 2;
        if (dist < 0.84 || dist > 1.2) continue;
        if (z > 2 && Math.abs(rx) < 4.5) continue;
        const isRim = y === 153;
        const col = isRim
          ? sailBlockTone(navyHex, x, y, z, 2)
          : sailBlockTone(canvasHex, x, y, z, 3);
        const collarRegion = z < -1 ? 'BACK' : 'CHEST';
        store.put(x, y, z, col, isRim ? 'silk' : 'fabric', 'chest', collarRegion, false);
      }
    }
  }

  // Rigid shoulder yoke bridging neck collar over shoulders to front rope clasp (strictly outside body)
  for (let y = 138; y <= 148; y += 1) {
    for (let x = -20; x <= 19; x += 1) {
      const rx = x + 0.5;
      const absX = Math.abs(rx);
      if (absX > 19.5) continue;
      for (let z = -15; z <= 12; z += 1) {
        const dzFront = z >= 10 && z <= 12 && absX <= 12 && y >= 138 && y <= 143;
        const dzFrontUpper = y >= 144 && y <= 146 && z >= 7 && z <= 10 && absX <= 12;
        const dzBack = z >= -15 && z <= -12 && absX <= 19 && y >= 139 && y <= 146;
        const dzOverShoulder = (y >= 145 && absX >= 14 && absX <= 19 && z >= -12 && z <= 7)
          || (y >= 148 && absX >= 9 && absX <= 14 && z >= -12 && z <= 7)
          || (y >= 147 && absX >= 11 && absX <= 14 && z >= -12 && z <= 7)
          || (y >= 145 && absX >= 11 && absX <= 14 && z >= 6 && z <= 8);
        if (!dzFront && !dzFrontUpper && !dzBack && !dzOverShoulder) continue;
        if (z >= 10 && absX < 3.5 && y !== 139 && y !== 140) continue;

        const isClasp = z >= 10 && absX <= 5 && y >= 138 && y <= 141;
        const isGrommet = y >= 141 && y <= 143 && z <= -13 && (Math.abs(x) % 7 === 0);
        const isPiping = y === 138 || y === 148;

        let mat = 'fabric';
        let col = sailBlockTone(canvasHex, x, y, z, 3);
        if (isClasp || isGrommet) {
          mat = 'brass';
          col = sailBlockTone(brassHex, x, y, z, 2);
        } else if (isPiping) {
          mat = 'silk';
          col = sailBlockTone(trimHex, x, y, z, 2);
        } else if ((dzFront || dzFrontUpper) && absX > 5) {
          col = sailBlockTone(navyHex, x, y, z, 3);
        }
        const region = (dzFront || dzFrontUpper) ? 'CHEST' : 'BACK';
        store.put(x, y, z, col, mat, 'chest', region, false);
      }
    }
  }

  // Asymmetric windsail rear drape: long left tail sweeping up toward right side
  for (let y = 84; y <= 142; y += 1) {
    const t = (142 - y) / 58;
    const halfWidth = 14 + t * 7.5;
    const shiftX = -t * 4.0;
    const backCurveZ = -14 - Math.round(t * 5.5 + Math.sin(t * Math.PI) * 2.2);

    for (let x = -25; x <= 21; x += 1) {
      const localX = x - shiftX;
      if (Math.abs(localX) > halfWidth) continue;

      // Diagonal ferryman sail cut rising toward the right edge
      const cutBase = 84 + Math.max(0, (x + 12) * 0.92);
      const flutterWave = Math.sin((x + 14) * 0.35) * 2.1;
      if (y < cutBase + flutterWave) continue;

      const pleatZ = Math.round(Math.sin((localX + t * 6) * 0.38) * 1.1);
      const zOuter = backCurveZ + pleatZ;
      const zMin = zOuter - 1;
      const zMax = Math.min(-14, zOuter);

      for (let z = zMin; z <= zMax; z += 1) {
        const edgeLeft = localX <= -halfWidth + 1.8;
        const edgeRight = localX >= halfWidth - 1.8;
        const nearHem = y <= cutBase + flutterWave + 2.5;
        const diagStripe = ((y + Math.round(x * 0.65)) % 13) < 3 && !nearHem;
        const grommetPin = y <= 140 && y >= 138 && (x === -11 || x === 0 || x === 10);
        const cornerEyelet = y >= 87 && y <= 90 && x >= -16 && x <= -13;

        let mat = 'fabric';
        let col = sailBlockTone(canvasHex, x, y, z, 3);
        if (grommetPin || cornerEyelet) {
          mat = 'brass';
          col = sailBlockTone(brassHex, x, y, z, 2);
        } else if (edgeLeft || edgeRight || nearHem) {
          mat = 'silk';
          col = sailBlockTone(trimHex, x, y, z, 2);
        } else if (diagStripe) {
          col = sailBlockTone(navyHex, x, y, z, 3);
        }
        store.put(x, y, z, col, mat, 'chest', 'BACK', true);
      }
    }
  }

  // Rear vertical connector ensuring 26-connectivity and contiguous Z interval on cape sheet
  for (let y = 139; y <= 144; y += 1) {
    for (let x = -12; x <= 11; x += 1) {
      store.put(x, y, -14, sailBlockTone(navyHex, x, y, -14, 2), 'fabric', 'chest', 'BACK', true);
      if (y === 139) {
        store.put(x, y, -15, sailBlockTone(navyHex, x, y, -15, 2), 'fabric', 'chest', 'BACK', true);
      }
      store.put(x, y, -13, sailBlockTone(canvasHex, x, y, -13, 2), 'fabric', 'chest', 'BACK', false);
    }
  }

  return Array.from(store.table.values());
}

function buildWearableSpec(palette, voxels) {
  return {
    id: SAIL_ID,
    name: 'Clifferry Windsail Stole',
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };
}

function packGridFromVoxels(voxels, decimate) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const step = decimate ? 2 : 1;
  const sx = Math.max(4, Math.ceil((maxX - minX + 1) / step) + 2);
  const sy = Math.max(4, Math.ceil((maxY - minY + 1) / step) + 2);
  const sz = Math.max(4, Math.ceil((maxZ - minZ + 1) / step) + 2);
  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: VOXEL_M * step,
    materialKeys: MAT_PALETTE,
  });
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / step) + 1;
    const gy = Math.floor((v.y - minY) / step) + 1;
    const gz = Math.floor((v.z - minZ) / step) + 1;
    const matIdx = MAT_PALETTE.indexOf(v.material);
    grid.set(gx, gy, gz, v.color, matIdx >= 0 ? matIdx + 1 : 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const dyeSrc = opts.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const canvasHex = normalizeHexNumber(dyeSrc.primary, 0xdfd7c3);
  const navyHex = normalizeHexNumber(dyeSrc.secondary, 0x26546d);
  const trimHex = normalizeHexNumber(dyeSrc.accent, 0x4b7e96);
  const brassHex = normalizeHexNumber(dyeSrc.metal, 0xc99f49);

  const palette = { canvasHex, navyHex, trimHex, brassHex };
  const dyePalette = {
    primary: hexNumberToString(canvasHex),
    secondary: hexNumberToString(navyHex),
    accent: hexNumberToString(trimHex),
    metal: hexNumberToString(brassHex),
  };

  const voxels = assembleWindsailVoxels(palette);
  const wearable = buildWearableSpec(palette, voxels);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = packGridFromVoxels(voxels, lodLevel >= 1);
  const handle = buildCraftAssetHandle(SAIL_ID, grid, {
    lodLevel,
    id: SAIL_ID,
    entryId: SAIL_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.025,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: LEGACY_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });

  const batchCount = handle?.stats?.drawBatches || handle?.stats?.drawCalls || MAT_PALETTE.length;
  return {
    ...handle,
    stats: { ...(handle.stats || {}), drawBatches: batchCount },
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
