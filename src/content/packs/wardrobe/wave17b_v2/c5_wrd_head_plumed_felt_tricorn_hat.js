/**
 * @file src/content/packs/wardrobe/wave17b_v2/c5_wrd_head_plumed_felt_tricorn_hat.js
 * Wave-27C Hero Wearable v3 Handcrafted Headwear (L2, mountSlot: hat):
 * Plumed Brass-Buckled Upturned Tricorn Hat.
 * Three-cornered upturned charcoal fabric brim, brass trim piping, front buckle cockade,
 * and swept teal feather plume anchored cleanly into the right brim.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const TRI_ID = 'c5_wrd_head_plumed_felt_tricorn_hat';
const VOX_M = 0.01;
const CLEAR_M = 0.023;
const TRI_MATS = Object.freeze(['fabric', 'brass', 'feather']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TRI_ID,
  entryId: TRI_ID,
  label: 'Plumed Brass-Buckled Upturned Felt Tricorn Hat',
  labelZh: '羽饰黄铜扣折边毛毡三角帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveTricornColors(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const bodyHex = normalizeHexNumber(src.primary, 0x262b34);
  const brassHex = normalizeHexNumber(src.metal, 0xd8ad48);
  const plumeHex = normalizeHexNumber(src.accent, 0x288c8f);
  return {
    primary: hexNumberToString(bodyHex),
    secondary: hexNumberToString(brassHex),
    accent: hexNumberToString(plumeHex),
    metal: hexNumberToString(brassHex),
    shades: {
      clothBase: bodyHex,
      clothShade: scaleLinearHex(bodyHex, 0.78),
      clothLit: scaleLinearHex(bodyHex, 1.28),
      clothRim: scaleLinearHex(bodyHex, 1.12),
      brassBase: brassHex,
      brassDark: scaleLinearHex(brassHex, 0.74),
      brassGleam: scaleLinearHex(brassHex, 1.22),
      plumeCore: plumeHex,
      plumeDeep: scaleLinearHex(plumeHex, 0.68),
      plumeBright: scaleLinearHex(plumeHex, 1.32),
      plumeTip: scaleLinearHex(plumeHex, 1.48),
    },
  };
}

function hashGrain(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  return (Math.imul(n, 1274126177) >>> 0) % 5;
}

function toneJitter(base, x, y, z) {
  const g = hashGrain(x, y, z);
  const mul = g === 0 ? 0.90 : g === 1 ? 0.96 : g === 2 ? 1.00 : g === 3 ? 1.05 : 1.10;
  return scaleLinearHex(base, mul);
}

function generateTricornVoxels(opts) {
  const pal = resolveTricornColors(opts);
  const s = pal.shades;
  const cx = -0.5;
  const cz = -1.0;
  const map = new Map();

  const put = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 170 || iy > 205) return;
    const key = `${ix},${iy},${iz}`;
    map.set(key, { x: ix, y: iy, z: iz, color, material, bone: 'head', region: 'HEAD' });
  };

  // Hollow rounded tricorn crown strictly clearing HeroBody head (y=174..188)
  for (let y = 174; y <= 188; y += 1) {
    const t = (y - 174) / 14;
    const rxOut = 13.6 - t * 2.5;
    const rzOut = 15.8 - t * 2.6;
    const rxIn = Math.max(0.1, rxOut - 1.9);
    const rzIn = Math.max(0.1, rzOut - 1.9);
    const isCap = y >= 186;
    for (let z = -17; z <= 15; z += 1) {
      for (let x = -15; x <= 14; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qOut = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        if (qOut > 1.0) continue;
        if (!isCap && y <= 183) {
          const qIn = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
          if (qIn < 1.0) continue;
        } else if (!isCap && (dx / rxIn) ** 2 + (dz / rzIn) ** 2 < 1.0) {
          continue;
        }
        const band = y >= 175 && y <= 176;
        if (band) {
          const col = toneJitter(s.brassBase, x, y, z);
          put(x, y, z, col, 'brass');
        } else {
          const base = y >= 186 ? s.clothLit : (y <= 178 ? s.clothShade : s.clothBase);
          put(x, y, z, toneJitter(base, x, y, z), 'fabric');
        }
      }
    }
  }

  // Sculpted three-cornered upturned tricorn brim (3 pointed lobes at +Z, -X/-Z, +X/-Z)
  for (let z = -22; z <= 21; z += 1) {
    for (let x = -22; x <= 21; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const normIn = (dx / 11.4) ** 2 + (dz / 13.6) ** 2;
      if (normIn < 1.0) continue;
      const r = Math.hypot(dx, dz);
      const theta = Math.atan2(dx, dz);
      const lobeMax = 18.8 + 4.4 * Math.cos(theta * 3);
      if (r > lobeMax) continue;
      const rIn = Math.hypot(
        dx / Math.sqrt(normIn),
        dz / Math.sqrt(normIn),
      );
      const brimU = Math.max(0, Math.min(1, (r - rIn) / Math.max(1.0, lobeMax - rIn)));
      const upturn = Math.pow(brimU, 1.35) * (3.6 + 4.6 * Math.max(0, -Math.cos(theta * 3)));
      const by = Math.round(174.6 + upturn);
      const isEdgePiping = r >= lobeMax - 1.5;
      if (isEdgePiping) {
        put(x, by, z, toneJitter(s.brassGleam, x, by, z), 'brass');
        put(x, by + 1, z, toneJitter(s.brassDark, x, by + 1, z), 'brass');
      } else {
        put(x, by, z, toneJitter(s.clothBase, x, by, z), 'fabric');
        put(x, by - 1, z, toneJitter(s.clothShade, x, by - 1, z), 'fabric');
      }
    }
  }

  // Front brass buckle cockade on the forward upturned corner
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.abs(dx) === 2 || Math.abs(dy) === 2 || (dx === 0 && dy === 0)) {
        const px = Math.round(cx + dx);
        const py = 179 + dy;
        const pz = Math.round(cz + 15.0);
        put(px, py, pz, toneJitter(s.brassGleam, px, py, pz), 'brass');
        put(px, py, pz - 1, toneJitter(s.brassDark, px, py, pz - 1), 'brass');
      }
    }
  }

  // Sweeping layered teal feather plume anchored into right brim/crown
  for (let i = 0; i <= 20; i += 1) {
    const f = i / 20;
    const fx = cx + 11.4 + Math.sin(f * Math.PI * 0.85) * 4.2;
    const fy = 177.5 + f * 17.0;
    const fz = cz + 1.0 - f * 17.5;
    const span = Math.max(1, Math.round(2.4 - f * 1.1));
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let k = 0; k < span; k += 1) {
        const px = Math.round(fx + k * 0.65);
        const py = Math.round(fy + dy);
        const pz = Math.round(fz);
        const base = f > 0.72 ? s.plumeTip : (f > 0.42 ? s.plumeBright : (dy < 0 ? s.plumeDeep : s.plumeCore));
        put(px, py, pz, toneJitter(base, px, py, pz), 'feather');
      }
    }
    if (i < 5) {
      // Solid feather quill anchor into crown wall
      put(Math.round(fx - 1), Math.round(fy), Math.round(fz), s.brassDark, 'brass');
      put(Math.round(fx - 2), Math.round(fy), Math.round(fz), s.clothRim, 'fabric');
    }
  }

  const voxels = Array.from(map.values());
  return { voxels, palette: pal };
}

function voxelsToGrid(voxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  const vs = VOX_M * step;
  const mapped = [];
  const seen = new Set();
  for (const v of voxels) {
    const sx = Math.floor(v.x / step);
    const sy = Math.floor(v.y / step);
    const sz = Math.floor(v.z / step);
    const key = `${sx},${sy},${sz}`;
    if (seen.has(key)) continue;
    seen.add(key);
    mapped.push({ x: sx, y: sy, z: sz, color: v.color, material: v.material });
  }
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const m of mapped) {
    if (m.x < minX) minX = m.x;
    if (m.x > maxX) maxX = m.x;
    if (m.y < minY) minY = m.y;
    if (m.y > maxY) maxY = m.y;
    if (m.z < minZ) minZ = m.z;
    if (m.z > maxZ) maxZ = m.z;
  }
  const gw = maxX - minX + 3;
  const gh = maxY - minY + 3;
  const gd = maxZ - minZ + 3;
  const grid = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: vs, materialKeys: TRI_MATS });
  const matIdxMap = new Map(TRI_MATS.map((k, idx) => [k, idx + 1]));
  for (const m of mapped) {
    grid.set(m.x - minX + 1, m.y - minY + 1, m.z - minZ + 1, m.color, matIdxMap.get(m.material) || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, palette } = generateTricornVoxels(opts);
  const wearable = {
    id: TRI_ID,
    name: TRI_ID,
    voxelSizeMeters: VOX_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = voxelsToGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(TRI_ID, grid, {
    lodLevel,
    id: TRI_ID,
    entryId: TRI_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: TRI_MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default ASSET_ENTRY;
