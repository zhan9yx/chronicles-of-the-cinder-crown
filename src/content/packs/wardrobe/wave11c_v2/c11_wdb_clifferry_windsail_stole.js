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

  // Myconid-safe nape-cradle ceiling: drops to y<=139 behind neck, rises to y=142 at lateral shoulder tabs
  const stoleMaxY = (absX) => {
    if (absX <= 5.5) return 138;
    if (absX <= 8.5) return 139;
    if (absX <= 10.5) return 141;
    return 142;
  };

  // Low weathered canvas collar with dropped nape cradle (y=137..142, z=-15..-13) clearing head/fungal_cap/beard
  for (let x = -11; x <= 10; x += 1) {
    const rx = x + 0.5;
    const absX = Math.abs(rx);
    const yTop = stoleMaxY(absX);
    for (let y = 137; y <= yTop; y += 1) {
      const isRim = y === yTop || absX >= 9.5;
      const col = isRim
        ? sailBlockTone(navyHex, x, y, -14, 2)
        : sailBlockTone(canvasHex, x, y, -14, 3);
      if (y >= 138) {
        store.put(x, y, -13, col, isRim ? 'silk' : 'fabric', 'chest', 'BACK', false);
      }
      store.put(x, y, -14, col, isRim ? 'silk' : 'fabric', 'chest', 'BACK', false);
      if (y <= yTop - 1) {
        store.put(x, y, -15, sailBlockTone(navyHex, x, y, -15, 2), 'fabric', 'chest', 'BACK', false);
      }
    }
  }

  // Rearward compact shoulder yoke (|x|<=12, y=135..141, z=-15..-13 at y>=138) clear of overhead upperArm & HeroBody scapula
  for (let y = 135; y <= 141; y += 1) {
    const maxW = 12;
    const zHi = y >= 138 ? -13 : -14;
    for (let x = -maxW; x <= maxW - 1; x += 1) {
      const rx = x + 0.5;
      const absX = Math.abs(rx);
      if (y > stoleMaxY(absX)) continue;
      for (let z = -15; z <= zHi; z += 1) {
        const isClasp = z === -15 && absX <= 4 && y >= 136 && y <= 138;
        const isGrommet = y === 137 && z === -15 && (Math.abs(x) % 5 === 0);
        const isPiping = y === 135 || y === stoleMaxY(absX);

        let mat = 'fabric';
        let col = sailBlockTone(canvasHex, x, y, z, 3);
        if (isClasp || isGrommet) {
          mat = 'brass';
          col = sailBlockTone(brassHex, x, y, z, 2);
        } else if (isPiping) {
          mat = 'silk';
          col = sailBlockTone(trimHex, x, y, z, 2);
        } else if (absX > 6 && y >= 137) {
          col = sailBlockTone(navyHex, x, y, z, 3);
        }
        store.put(x, y, z, col, mat, 'chest', 'BACK', false);
      }
    }
  }

  // Asymmetric windsail rear drape: long left tail sweeping up toward right side (y=81..138, strictly contiguous Z)
  for (let y = 81; y <= 138; y += 1) {
    const t = (138 - y) / 57;
    const halfWidth = 12 + t * 9.5;
    const shiftX = -t * 4.0;
    const backCurveZ = -15 - Math.round(t * 6.0 + Math.sin(t * Math.PI) * 2.2);

    for (let x = -25; x <= 15; x += 1) {
      const localX = x - shiftX;
      if (Math.abs(localX) > halfWidth) continue;

      // Diagonal ferryman sail cut rising toward the right edge (preserves central tail clearance)
      const cutBase = (x < -9)
        ? 81 + Math.max(0, (x + 15) * 0.72)
        : 84 + Math.max(0, (x + 12) * 0.92);
      const flutterWave = Math.sin((x + 14) * 0.35) * 2.1;
      if (y < cutBase + flutterWave) continue;

      const pleatScale = Math.min(1, (138 - y) / 6);
      const pleatZ = Math.round(Math.sin((localX + t * 6) * 0.38) * 1.1 * pleatScale);
      const zOuter = Math.max(-22, Math.min(-15, backCurveZ + pleatZ));
      const zMin = Math.max(-23, zOuter - 1);
      const zMax = Math.min(-15, y >= 135 ? -15 : zOuter);

      for (let z = zMin; z <= zMax; z += 1) {
        const edgeLeft = localX <= -halfWidth + 1.8;
        const edgeRight = localX >= halfWidth - 1.8;
        const nearHem = y <= cutBase + flutterWave + 2.5;
        const diagStripe = ((y + Math.round(x * 0.65)) % 13) < 3 && !nearHem;
        const grommetPin = y <= 138 && y >= 136 && (x === -9 || x === 0 || x === 8);
        const cornerEyelet = y >= 84 && y <= 87 && x >= -16 && x <= -13;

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
  grid.pruneFloatingVoxels?.({ policy: 'largest_component' });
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
