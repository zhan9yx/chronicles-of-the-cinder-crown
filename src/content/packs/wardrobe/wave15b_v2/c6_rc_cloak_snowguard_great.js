/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_cloak_snowguard_great.js
 * Wave-27D Hero Wearable v3 Cloak (G-OPT13, L4): Snowguard Greatcloak.
 * Heavy storm-slate winter greatcloak with plush wolf-fur mantle, deep vertical pleats,
 * fur hem trim, and twin front throat straps with forged-metal clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const GREAT_ID = 'c6_rc_cloak_snowguard_great';
const V = 0.01;
const OFF_M = 0.064;
const MAT_KEYS = Object.freeze(['fabric', 'fur', 'timber', 'forged_metal']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const GREAT_CLOTH = Object.freeze([
  Object.freeze({
    id: 'snowguard_greatcloak_skirt',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.14]),
    widthM: 0.56,
    heightM: 1.15,
    pinnedEdge: 'top',
    gridSize: Object.freeze([10, 12]),
    thicknessM: 0.022,
    minClearanceM: 0.03,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.8,
    damping: 0.3,
    windDrag: 0.28,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GREAT_ID,
  entryId: GREAT_ID,
  label: 'Snowguard Greatcloak',
  labelZh: '雪卫厚绒大氅',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  mountSlot: 'cape',
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: V,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: GREAT_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeBlock(baseHex, x, y, z, step, variance) {
  const bx = Math.floor(x / step);
  const by = Math.floor(y / step);
  const bz = Math.floor(z / step);
  const hash = Math.abs((bx * 73856093) ^ (by * 19349663) ^ (bz * 83492791)) % 5;
  const factor = 1 + (hash - 2) * variance;
  return scaleLinearHex(baseHex, factor);
}

function buildWearableData(options = {}) {
  const dp = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const slate = normalizeHexNumber(dp.primary, 0x3b4d5e);
  const slateDark = scaleLinearHex(slate, 0.72);
  const slateLight = scaleLinearHex(slate, 1.18);
  const snow = normalizeHexNumber(dp.secondary, 0xdbd6c9);
  const snowShade = scaleLinearHex(snow, 0.82);
  const hide = normalizeHexNumber(dp.leather, 0x4b3324);
  const steel = normalizeHexNumber(dp.metal, 0x9aa6b2);

  const pal = {
    primary: hexNumberToString(slate),
    secondary: hexNumberToString(snow),
    accent: hexNumberToString(steel),
    metal: hexNumberToString(steel),
    leather: hexNumberToString(hide),
  };

  const map = new Map();
  const put = (x, y, z, color, material, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const entry = {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region: 'BACK',
    };
    if (cloth) entry.cloth = true;
    map.set(`${ix},${iy},${iz}`, entry);
  };

  // Rear pleated winter greatcloak drape (y=34..150, strictly z <= -14, cloth: true)
  for (let y = 34; y <= 150; y += 1) {
    const t = (150 - y) / 116;
    const halfW = 15 + t * 11;
    const zBase = -17 - t * 9;
    const isFurHem = y <= 41;
    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      const nx = x / Math.max(1, halfW);
      const pleatWave = Math.cos(nx * Math.PI * 5) * (0.9 + t * 1.4);
      const zCenter = Math.round(zBase + pleatWave + nx * nx * 2.5);
      const inDeepFold = pleatWave < -0.35;
      const isEdgeTrim = Math.abs(Math.abs(x) - halfW) <= 1.2;
      for (let dz = 0; dz <= 1; dz += 1) {
        const pz = Math.min(-14, zCenter - dz);
        if (isFurHem) {
          const fc = (y <= 36 || dz === 1) ? shadeBlock(snowShade, x, y, pz, 3, 0.05) : shadeBlock(snow, x, y, pz, 3, 0.04);
          put(x, y, pz, fc, 'fur', true);
        } else if (isEdgeTrim) {
          put(x, y, pz, shadeBlock(snowShade, x, y, pz, 2, 0.04), 'fur', true);
        } else {
          const base = inDeepFold ? slateDark : (dz === 0 && Math.abs(nx) < 0.7 ? slateLight : slate);
          put(x, y, pz, shadeBlock(base, x, y, pz, 4, 0.06), 'fabric', true);
        }
      }
    }
  }

  // Broad plush wolf-fur mantle spanning upper back & shoulders (rigid, y=148..162)
  for (let y = 148; y <= 162; y += 1) {
    const f = (y - 148) / 14;
    const rx = 20 - f * 7;
    const rz = 7 + (1 - f) * 3;
    for (let x = -21; x <= 20; x += 1) {
      for (let z = -22; z <= -12; z += 1) {
        if (y >= 156 && x >= -11 && x <= 10 && z >= -14) continue;
        const tuft = Math.sin(x * 0.55 + y * 0.65) * 1.1;
        const dist = (x / Math.max(4, rx + tuft)) ** 2 + ((z + 15) / Math.max(3, rz)) ** 2;
        if (dist > 1.0) continue;
        const isLower = y <= 151;
        const isCrest = y >= 159;
        const col = isLower
          ? shadeBlock(snowShade, x, y, z, 2, 0.05)
          : shadeBlock(isCrest ? snow : snowShade, x, y, z, 3, 0.05);
        put(x, y, z, col, 'fur', false);
      }
    }
  }

  // Shoulder fur yoke bridging rear mantle cleanly forward to front chest straps (y=150..154)
  for (const side of [-1, 1]) {
    for (let z = -15; z <= 12; z += 1) {
      const arch = z > -5 && z < 5 ? 1 : 0;
      const yBase = 150 + arch;
      for (let dx = 8; dx <= 14; dx += 1) {
        const px = side * dx;
        put(px, yBase, z, shadeBlock(snow, px, yBase, z, 2, 0.04), 'fur', false);
        put(px, yBase + 1, z, shadeBlock(snowShade, px, yBase + 1, z, 2, 0.04), 'fur', false);
        if (Math.abs(z) <= 6) {
          put(px, yBase + 2, z, shadeBlock(snow, px, yBase + 2, z, 2, 0.04), 'fur', false);
        }
      }
    }
    // Front vertical leather-like strap anchors (y=136..150, z=11..12)
    for (let y = 136; y <= 150; y += 1) {
      for (let dx = 8; dx <= 10; dx += 1) {
        const px = side * dx;
        put(px, y, 11, shadeBlock(hide, px, y, 11, 2, 0.06), 'timber', false);
        put(px, y, 12, shadeBlock(hide, px, y, 12, 2, 0.06), 'timber', false);
      }
    }
  }

  // Twin horizontal front chest buckle straps (y=138..139, y=144..145, z=12..13)
  for (const sy of [138, 144]) {
    for (let x = -10; x <= 10; x += 1) {
      const isBuckle = Math.abs(x) <= 2;
      for (let dy = 0; dy <= 1; dy += 1) {
        if (isBuckle) {
          put(x, sy + dy, 12, shadeBlock(steel, x, sy + dy, 12, 2, 0.05), 'forged_metal', false);
          put(x, sy + dy, 13, shadeBlock(steel, x, sy + dy, 13, 2, 0.05), 'forged_metal', false);
        } else {
          put(x, sy + dy, 12, shadeBlock(hide, x, sy + dy, 12, 2, 0.06), 'timber', false);
        }
      }
    }
  }

  // Rear center clasp plate locking mantle into the pleated drape (y=147..152, z=-16..-15)
  for (let y = 147; y <= 152; y += 1) {
    for (let x = -3; x <= 3; x += 1) {
      put(x, y, -16, shadeBlock(steel, x, y, -16, 2, 0.05), 'forged_metal', false);
    }
  }

  const voxels = [...map.values()];
  const wearable = {
    id: GREAT_ID,
    name: 'Snowguard Greatcloak',
    voxelSizeMeters: V,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };
  return { wearable, voxels, pal };
}

function voxelsToGrid(voxels, lodLevel) {
  const matIdx = new Map();
  MAT_KEYS.forEach((k, idx) => matIdx.set(k, idx + 1));
  const step = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const bucketed = new Map();
  for (const v of voxels) {
    const gx = Math.floor(v.x / step);
    const gy = Math.floor(v.y / step);
    const gz = Math.floor(v.z / step);
    const key = `${gx},${gy},${gz}`;
    if (bucketed.has(key)) continue;
    bucketed.set(key, { x: gx, y: gy, z: gz, color: v.color, material: v.material });
    if (gx < minX) minX = gx;
    if (gy < minY) minY = gy;
    if (gz < minZ) minZ = gz;
    if (gx > maxX) maxX = gx;
    if (gy > maxY) maxY = gy;
    if (gz > maxZ) maxZ = gz;
  }
  const sx = Math.max(4, maxX - minX + 3);
  const sy = Math.max(4, maxY - minY + 3);
  const sz = Math.max(4, maxZ - minZ + 3);
  const vg = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: V * step, materialKeys: MAT_KEYS });
  for (const b of bucketed.values()) {
    vg.set(b.x - minX + 1, b.y - minY + 1, b.z - minZ + 1, b.color, matIdx.get(b.material) || 1);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, pal } = buildWearableData(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const vg = voxelsToGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(GREAT_ID, vg, {
    lodLevel,
    id: GREAT_ID,
    entryId: GREAT_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: GREAT_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_KEYS.length,
    },
    wearable,
    grid: vg,
    clothParts: GREAT_CLOTH,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
