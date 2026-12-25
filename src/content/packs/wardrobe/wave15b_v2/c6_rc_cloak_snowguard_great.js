/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_cloak_snowguard_great.js
 * Wave-27D Hero Wearable v3 Cloak (G-OPT13, L4): Snowguard Greatcloak.
 * Heavy storm-slate winter greatcloak with plush wolf-fur mantle, deep vertical pleats,
 * fur hem trim, and rear leather-and-steel clasp straps.
 * Motion-verified smooth-inner-lining vertical hang & scooped nape collar across all 14 admitted races.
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
    widthM: 0.52,
    heightM: 1.08,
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

function weaveGrain(baseHex, x, y, z) {
  const f = ((x + y * 2 + z) & 3) === 0 ? 1.04 : ((x - y) & 3) === 0 ? 0.95 : 1.0;
  return scaleLinearHex(baseHex, f);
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
    if (iy < 129 && (iz >= 0 || !cloth)) return;
    if (cloth && iz > -15) return;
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

  // 1) Near-vertical pleated winter greatcloak drape (y = 39..139, strictly z <= -16, cloth: true)
  // Smooth monotonic cylindrical inner lining (zInner) keeps XPBD lattice edge lengths <= 5cm,
  // while deep sculpted winter wool pleats protrude strictly on the outer -Z face (zInner..zOuter).
  for (let y = 39; y <= 139; y += 1) {
    const t = (139 - y) / 100;
    const halfW = 13.5 + Math.pow(t, 0.9) * 11.0; // 13.5 -> 24.5 (sizeX = 0.50m)
    const zBaseInner = -16.0 - t * 3.0; // smooth monotonic -16.0 -> -19.0
    const isFurHem = y <= 46;
    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      const nx = x / Math.max(1, halfW);
      // Smooth inner lining curved slightly around torso (zero oscillation -> minimal XPBD chord length)
      const zInner = Math.min(-16, Math.round(zBaseInner + nx * nx * 1.0));
      // Deep vertical box-pleats sculpted strictly outward (-Z) on the exterior face
      const pleatWave = Math.cos(nx * Math.PI * 5);
      const pleatExtra = pleatWave > 0.25 ? 2 : (pleatWave > -0.35 ? 1 : 0);
      const hemExtra = isFurHem ? 1 : 0;
      const thick = 2 + pleatExtra + hemExtra;
      const inDeepFold = pleatWave < -0.3;
      const isEdgeTrim = Math.abs(Math.abs(x) - halfW) <= 1.2;

      for (let dz = 0; dz < thick; dz += 1) {
        const pz = zInner - dz;
        if (isFurHem) {
          const fc = (y <= 41 || dz >= thick - 1) ? shadeBlock(snowShade, x, y, pz, 2, 0.05) : shadeBlock(snow, x, y, pz, 2, 0.04);
          put(x, y, pz, weaveGrain(fc, x, y, pz), 'fur', true);
        } else if (isEdgeTrim) {
          put(x, y, pz, weaveGrain(shadeBlock(snowShade, x, y, pz, 2, 0.04), x, y, pz), 'fur', true);
        } else {
          const base = inDeepFold ? slateDark : (dz === thick - 1 && Math.abs(nx) < 0.78 ? slateLight : slate);
          put(x, y, pz, weaveGrain(shadeBlock(base, x, y, pz, 2, 0.06), x, y, pz), 'fabric', true);
        }
      }
    }
  }

  // 2) Plush wolf-fur mantle spanning upper back with scooped nape (rigid, y = 136..146)
  // Scooped nape ceiling obeys myconid native_fit fungal_cap & drow head & gnome long_ears clearance:
  // |x|<=5 => y<=139; |x|<=9 => y<=140; |x|<=13 => y<=142; |x|>=14 => y<=146 (outer shoulder fur crests).
  for (let y = 136; y <= 146; y += 1) {
    const rx = 16.5;
    for (let x = -16; x <= 16; x += 1) {
      const ax = Math.abs(x);
      if (ax > rx) continue;
      if (ax <= 5 && y > 139) continue;
      if (ax <= 9 && y > 140) continue;
      if (ax <= 13 && y > 142) continue;
      const zFront = (ax >= 14 && y >= 141) ? -12 : -14;
      const bolsterDepth = (y >= 137 && y <= 140) ? -29 : (y <= 142 ? -24 : -20);
      for (let z = bolsterDepth; z <= zFront; z += 1) {
        const tuft = Math.sin(x * 0.55 + y * 0.65) * 0.8;
        const rz = Math.max(3.5, Math.abs(bolsterDepth - zFront) * 0.52);
        const zMid = 0.5 * (bolsterDepth + zFront);
        if (z < -16 && ((ax / Math.max(5, rx + tuft)) ** 2 + ((z - zMid) / rz) ** 2) > 1.05) continue;
        const isLower = y <= 137;
        const isCrest = y >= 142 || z <= bolsterDepth + 2;
        const col = isLower
          ? shadeBlock(snowShade, x, y, z, 2, 0.06)
          : shadeBlock(isCrest ? snow : snowShade, x, y, z, 2, 0.06);
        put(x, y, z, weaveGrain(col, x, y, z), 'fur', false);
      }
    }
  }

  // 3) Rear leather-and-steel mantle clasp straps locking fur mantle into pleated drape (y = 136..139, z = -15..-20)
  for (let y = 136; y <= 139; y += 1) {
    for (let x = -4; x <= 4; x += 1) {
      const isBuckle = Math.abs(x) <= 2 && y >= 137 && y <= 139;
      put(x, y, -15, shadeBlock(isBuckle ? steel : hide, x, y, -15, 2, 0.05), isBuckle ? 'forged_metal' : 'timber', false);
      put(x, y, -16, shadeBlock(isBuckle ? steel : hide, x, y, -16, 2, 0.05), isBuckle ? 'forged_metal' : 'timber', false);
    }
  }
  for (const sx of [-7, 7]) {
    for (let y = 136; y <= 139; y += 1) {
      put(sx, y, -18, shadeBlock(hide, sx, y, -18, 2, 0.06), 'timber', false);
      put(sx, y, -19, shadeBlock(steel, sx, y, -19, 2, 0.05), 'forged_metal', false);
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
  vg.pruneFloatingVoxels?.({ policy: 'largest_component' });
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
