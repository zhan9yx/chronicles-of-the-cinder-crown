/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lizardfolk_plumevine_hunthat.js
 * Wave-27C Hero Wearable v3 Headwear Hat (L2): Lizardfolk Plumevine Hunthat.
 * Braided marsh-vine and moss hunter circlet studded with glazed ivory fangs,
 * crowned by a sweeping asymmetric fan of iridescent teal-jade feathers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HUNTHAT_ID = 'c11_wdb_lizardfolk_plumevine_hunthat';
const CELL_M = 0.01;
const MAT_LIST = Object.freeze(['thatch', 'foliage', 'feather', 'glaze']);
const MAT_ID_MAP = Object.freeze({ thatch: 1, foliage: 2, feather: 3, glaze: 4 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HUNTHAT_ID,
  entryId: HUNTHAT_ID,
  label: 'Lizardfolk Plumevine Hunthat',
  labelZh: '蜥蜴人羽藤猎冠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: CELL_M,
  materialId: 'thatch',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/wardrobe/wave11c_v2/c11_wdb_lizardfolk_plumevine_hunthat.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tintRgb(base, mul) {
  const rr = Math.max(0, Math.min(255, Math.round(((base >>> 16) & 255) * mul)));
  const gg = Math.max(0, Math.min(255, Math.round(((base >>> 8) & 255) * mul)));
  const bb = Math.max(0, Math.min(255, Math.round((base & 255) * mul)));
  return (rr << 16) | (gg << 8) | bb;
}

function pseudoNoise(a, b, c) {
  const s = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  const t = ((s ^ (s >> 13)) * 1274126177) | 0;
  return (((t ^ (t >> 16)) >>> 0) % 1000) / 1000;
}

function resolveHunterColors(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const vine = normalizeHexNumber(d.primary, 0x567038);
  const moss = normalizeHexNumber(d.secondary, 0x3b7844);
  const teal = normalizeHexNumber(d.accent, 0x209088);
  const ivory = normalizeHexNumber(d.metal, 0xe4dbc0);
  return {
    primary: hexNumberToString(vine),
    secondary: hexNumberToString(moss),
    accent: hexNumberToString(teal),
    metal: hexNumberToString(ivory),
    raw: { vine, moss, teal, ivory, ochre: 0xd0a24a },
  };
}

function recordVoxel(store, x, y, z, color, material) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (iy < 0) return;
  store.set(`${ix},${iy},${iz}`, {
    x: ix,
    y: iy,
    z: iz,
    color: color & 0xffffff,
    material,
    bone: 'head',
    region: 'HEAD',
  });
}

function weaveVineBand(store, colors, cx, cz) {
  // Snug woven crown band y=172..181 with slight flared brow ridge
  for (let y = 172; y <= 181; y += 1) {
    const isBrow = y <= 174;
    const rxOut = (isBrow ? 14.2 : 13.3) + (y === 173 ? 0.5 : 0);
    const rzOut = (isBrow ? 15.6 : 14.9) + (y === 173 ? 0.5 : 0);
    const rxIn = 11.7;
    const rzIn = 13.5;

    for (let x = -16; x <= 15; x += 1) {
      for (let z = -18; z <= 16; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outside = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const inside = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (outside > 1.0 || inside < 1.0) continue;

        const theta = Math.atan2(dz, dx);
        const weaveWave = Math.sin(theta * 12 + y * 1.4);
        const nz = pseudoNoise(x, y, z);
        const useMoss = weaveWave > 0.35 || (y >= 178 && weaveWave > -0.1);
        const mat = useMoss ? 'foliage' : 'thatch';
        const col = useMoss
          ? tintRgb(colors.moss, 0.84 + nz * 0.28)
          : tintRgb(colors.vine, 0.82 + nz * 0.30);
        recordVoxel(store, x, y, z, col, mat);
      }
    }
  }

  // Cross-woven crown vine straps arching across the top (y=182..185) so the crest anchors solidly
  for (let angleDeg = 0; angleDeg < 180; angleDeg += 45) {
    const rad = (angleDeg * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    for (let s = -12; s <= 12; s += 0.5) {
      const x = cx + cosA * s;
      const z = cz + sinA * s * 1.1;
      const arch = Math.cos((s / 12.5) * (Math.PI * 0.5));
      const y = 180.5 + arch * 5.2;
      const nz = pseudoNoise(Math.round(x), Math.round(y), Math.round(z));
      for (let ox = -1; ox <= 1; ox += 1) {
        if (Math.abs(ox) === 1 && Math.abs(s) > 9) continue;
        recordVoxel(store, x + ox * sinA, y, z - ox * cosA, tintRgb(colors.vine, 0.85 + nz * 0.25), 'thatch');
        recordVoxel(store, x + ox * sinA, y + 1, z - ox * cosA, tintRgb(colors.moss, 0.88 + nz * 0.22), 'foliage');
      }
    }
  }
}

function addTrophyBeads(store, colors, cx, cz) {
  // Glazed ivory fangs / bead charms spaced around the front and side brow band
  const angles = [-75, -52, -28, 0, 28, 52, 75, 115, -115, 180];
  for (const deg of angles) {
    const rad = (deg * Math.PI) / 180;
    const rx = 14.3;
    const rz = 15.7;
    const bx = Math.round(cx + Math.sin(rad) * rx);
    const bz = Math.round(cz + Math.cos(rad) * rz);
    for (let dy = -1; dy <= 1; dy += 1) {
      const y = 175 + dy;
      const nz = pseudoNoise(bx, y, bz);
      recordVoxel(store, bx, y, bz, tintRgb(colors.ivory, 0.90 + nz * 0.16), 'glaze');
    }
    // Front centerpiece talisman fang pointing slightly up
    if (deg === 0) {
      recordVoxel(store, bx, 177, bz, tintRgb(colors.ivory, 1.02), 'glaze');
      recordVoxel(store, bx, 178, bz, tintRgb(colors.ochre, 0.96), 'glaze');
    }
  }
}

function growCurvedPlume(store, colors, origin, control, tip, halfWidthMax) {
  const steps = 42;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    const px = u * u * origin[0] + 2 * u * t * control[0] + t * t * tip[0];
    const py = u * u * origin[1] + 2 * u * t * control[1] + t * t * tip[1];
    const pz = u * u * origin[2] + 2 * u * t * control[2] + t * t * tip[2];
    const w = Math.max(0.5, Math.sin(Math.min(1, t * 1.15) * Math.PI) * halfWidthMax);
    const nz = pseudoNoise(Math.round(px), Math.round(py), Math.round(pz));

    // Spine shaft
    recordVoxel(store, px, py, pz, tintRgb(colors.ivory, 0.85 + nz * 0.20), 'glaze');

    // Feather barbs fanning left/right and slightly back
    const span = Math.ceil(w);
    for (let bx = -span; bx <= span; bx += 1) {
      for (let bz = -1; bz <= 1; bz += 1) {
        if (Math.abs(bx) === span && Math.abs(bz) === 1) continue;
        const isTip = t > 0.78;
        const isMidBand = t > 0.56 && t <= 0.70;
        let col;
        let mat = 'feather';
        if (isTip) {
          col = tintRgb(colors.ivory, 0.88 + nz * 0.22);
        } else if (isMidBand) {
          col = tintRgb(colors.ochre, 0.88 + nz * 0.24);
        } else {
          col = tintRgb(colors.teal, 0.80 + (1 - Math.abs(bx) / (span + 1)) * 0.34 + nz * 0.14);
        }
        recordVoxel(store, px + bx, py, pz + bz, col, mat);
      }
    }
  }
}

function craftHunthatVoxels(colors) {
  const store = new Map();
  const cx = -0.5;
  const cz = -1.0;

  weaveVineBand(store, colors.raw, cx, cz);
  addTrophyBeads(store, colors.raw, cx, cz);

  // 5 dramatic marsh-bird crest plumes anchored into the crown vine straps
  growCurvedPlume(store, colors.raw, [cx, 184, cz + 3], [cx, 196, cz - 2], [cx, 204, cz - 14], 2.0);
  growCurvedPlume(store, colors.raw, [cx - 3, 184, cz + 1], [cx - 5, 194, cz - 4], [cx - 6, 200, cz - 15], 1.6);
  growCurvedPlume(store, colors.raw, [cx + 3, 184, cz + 1], [cx + 5, 194, cz - 4], [cx + 6, 200, cz - 15], 1.6);
  growCurvedPlume(store, colors.raw, [cx - 5, 183, cz - 2], [cx - 9, 190, cz - 7], [cx - 10, 195, cz - 15], 1.2);
  growCurvedPlume(store, colors.raw, [cx + 5, 183, cz - 2], [cx + 9, 190, cz - 7], [cx + 10, 195, cz - 15], 1.2);

  return Array.from(store.values());
}

function packIntoGrid(voxels, decimate) {
  let x0 = Infinity, x1 = -Infinity;
  let y0 = Infinity, y1 = -Infinity;
  let z0 = Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.x > x1) x1 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.y > y1) y1 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.z > z1) z1 = v.z;
  }

  const stride = decimate ? 2 : 1;
  const wx = Math.max(1, Math.ceil((x1 - x0 + 1) / stride) + 2);
  const wy = Math.max(1, Math.ceil((y1 - y0 + 1) / stride) + 2);
  const wz = Math.max(1, Math.ceil((z1 - z0 + 1) / stride) + 2);
  const grid = new VoxelCraftGrid(wx, wy, wz, { voxelSizeMeters: CELL_M * stride, materialKeys: MAT_LIST });

  const occupied = new Set();
  for (const v of voxels) {
    const gx = Math.floor((v.x - x0) / stride) + 1;
    const gy = Math.floor((v.y - y0) / stride) + 1;
    const gz = Math.floor((v.z - z0) / stride) + 1;
    const k = `${gx},${gy},${gz}`;
    if (decimate && occupied.has(k)) continue;
    occupied.add(k);
    grid.set(gx, gy, gz, v.color, MAT_ID_MAP[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const colors = resolveHunterColors(o);
  const voxels = craftHunthatVoxels(colors);
  const wearable = {
    id: HUNTHAT_ID,
    name: HUNTHAT_ID,
    voxelSizeMeters: CELL_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lod = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = packIntoGrid(voxels, lod >= 1);
  const dyePalette = {
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
    metal: colors.metal,
  };
  const garmentMeta = { ...ASSET_ENTRY, voxelSizeMeters: CELL_M };
  const handle = buildCraftAssetHandle(HUNTHAT_ID, grid, {
    lodLevel: lod,
    id: HUNTHAT_ID,
    entryId: HUNTHAT_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    materialId: 'thatch',
    hairCoexistence: 'hair.under_hat',
    garmentMeta,
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette,
    garmentMeta,
    meta: garmentMeta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
