import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_hide_rough_bundle';
const VS = 0.01;
const MATERIAL_KEYS = ['fabric', 'thatch', 'endgrain'];

export const lootMetadata = {
  taxonomyTags: [
    'beast',
    'mammal',
    'leather',
  ],
  dropDimension: 'hide_pelt_scale',
  tierHint: 'low',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'hide_leather',
  baseStackMax: 99,
  elementTintChannels: [
    'fabric',
  ],
};

const HIDE_PALETTE = [
  0x5c3c24,
  0x6e472b,
  0x7e5333,
  0x8f5f3a,
  0x9d6b44,
  0xab784e,
  0xb68559,
];

const EDGE_PALETTE = [
  0x2c1b10,
  0x382315,
  0x462d1c,
  0x543622,
  0x634129,
];

const CORD_PALETTE = [
  0x9b7f4a,
  0xb09359,
  0xc4a76a,
  0xd4b97c,
  0x876c3d,
];

function hash2i(a, b, seed) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pickHideColor(x, y, z, radiusNorm, shadeBias) {
  const n = hash2i(x * 3 + y, z * 5 + x, 11);
  const wave = Math.sin(x * 0.42 + z * 0.28) * 0.14 + Math.cos(y * 0.55 - x * 0.22) * 0.1;
  const t = Math.max(0, Math.min(1, 0.48 + wave + (n - 0.5) * 0.28 + shadeBias + (1 - radiusNorm) * -0.15));
  const idx = Math.min(HIDE_PALETTE.length - 1, Math.floor(t * HIDE_PALETTE.length));
  return HIDE_PALETTE[idx];
}

function pickEdgeColor(x, y, z, ringIdx) {
  const n = hash2i(x + ringIdx * 7, y * 11 + z, 29);
  const idx = Math.min(EDGE_PALETTE.length - 1, Math.floor(((ringIdx % 2) * 0.25 + n * 0.75) * EDGE_PALETTE.length));
  return EDGE_PALETTE[idx];
}

function pickCordColor(x, y, z) {
  const twist = ((x + y + z) & 1) ? 0.18 : -0.12;
  const n = hash2i(x * 5, y * 7 + z * 3, 47);
  const t = Math.max(0, Math.min(1, 0.45 + twist + (n - 0.5) * 0.4));
  const idx = Math.min(CORD_PALETTE.length - 1, Math.floor(t * CORD_PALETTE.length));
  return CORD_PALETTE[idx];
}

function sculptRoughHideBundle() {
  const dimX = 32;
  const dimY = 18;
  const dimZ = 24;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 15.5;
  const cy = 8.4;
  const cz = 11.8;

  const strapLeft = 8.5;
  const strapRight = 22.5;

  // Main rolled hide cylinder with spiral end-caps and slight waist cinch near straps
  for (let x = 1; x <= 30; x += 1) {
    const endDist = Math.min(x - 1, 30 - x);
    const dL = Math.abs(x - strapLeft);
    const dR = Math.abs(x - strapRight);
    const cinch = (dL < 2.2 ? (1 - dL / 2.2) * 0.55 : 0) + (dR < 2.2 ? (1 - dR / 2.2) * 0.55 : 0);
    const flare = endDist <= 2 ? (2 - endDist) * 0.28 : 0;

    for (let y = 0; y < dimY; y += 1) {
      for (let z = 0; z < dimZ; z += 1) {
        const dy = y - cy;
        const dz = z - cz;
        const ry = 7.9 - cinch + flare;
        const rz = 9.9 - cinch + flare;

        // Slight bottom flattening where the stiff hide rests on the ground
        const flatAdjust = dy < -4.5 ? 0.92 : 1.0;
        const nx = dy / (ry * flatAdjust);
        const nz = dz / rz;
        const r = Math.hypot(nx, nz);

        // Organic rough edge wobble along cylinder ends
        const angle = Math.atan2(dy, dz);
        const endWobble = Math.sin(angle * 4 + x * 0.9) * 0.045;

        if (r > 1.0 + endWobble) continue;

        // Keep bottom resting flat at y = 0
        if (y === 0 && (Math.abs(dz) > 6.2 || endDist < 1)) continue;

        // Carve hollow central bore + spiral layer groove on both end faces
        if (endDist <= 2) {
          if (r < 0.2) continue;
          const theta = (angle + Math.PI) / (Math.PI * 2);
          const turns = 2.6;
          const spiralVal = (r * turns + theta) % 1;
          // Recessed spiral gap between rolled hide sheets
          if (endDist === 0 && spiralVal > 0.66 && r < 0.94) continue;
          if (endDist === 1 && spiralVal > 0.78 && r < 0.88) continue;

          const isEdgeFace = endDist === 0 || spiralVal > 0.52;
          if (isEdgeFace) {
            grid.set(x, y, z, pickEdgeColor(x, y, z, Math.floor(r * turns + theta)), 'endgrain');
          } else {
            grid.set(x, y, z, pickHideColor(x, y, z, r, -0.06), 'fabric');
          }
          continue;
        }

        // Interior spiral layers (solid core for clean meshing, dark cavity at center)
        if (r < 0.19) continue;

        const isOuterSkin = r > 0.82;
        const shadeBias = isOuterSkin ? 0.04 : -0.18;
        grid.set(x, y, z, pickHideColor(x, y, z, r, shadeBias), 'fabric');
      }
    }
  }

  // Overhanging outer hide flap tucked across the front (+Z) side
  for (let x = 2; x <= 29; x += 1) {
    const waveEdge = Math.round(Math.sin(x * 0.48) * 1.1 + Math.cos(x * 0.23) * 0.7);
    const yStart = Math.max(2, 5 + waveEdge);
    const yEnd = Math.min(14, 10 + waveEdge);
    for (let y = yStart; y <= yEnd; y += 1) {
      const dy = y - cy;
      const t = Math.max(0, 1 - (dy / 8.8) ** 2);
      const zOut = Math.round(cz + 9.4 * Math.sqrt(t)) + 1;
      if (zOut >= dimZ - 1) continue;
      const isRawLip = y === yStart || x === 2 || x === 29;
      const mat = isRawLip ? 'endgrain' : 'fabric';
      const col = isRawLip ? pickEdgeColor(x, y, zOut, 1) : pickHideColor(x, y, zOut, 0.96, 0.12);
      grid.set(x, y, zOut, col, mat);
      if (y > yStart && y < yEnd && zOut - 1 > 0) {
        grid.set(x, y, zOut - 1, pickHideColor(x, y, zOut - 1, 0.9, -0.08), 'fabric');
      }
    }
  }

  // Twin vertical cordage binding straps wrapping around the hide roll
  const drawBindingStrap = (centerX, halfW) => {
    for (let x = Math.round(centerX - halfW); x <= Math.round(centerX + halfW); x += 1) {
      for (let i = 0; i < 96; i += 1) {
        const theta = (i / 96) * Math.PI * 2;
        const ry = 8.4;
        const rz = 10.4;
        const yRaw = cy + Math.sin(theta) * ry;
        const zRaw = cz + Math.cos(theta) * rz;
        const y = Math.max(0, Math.min(dimY - 1, Math.round(yRaw)));
        const z = Math.max(0, Math.min(dimZ - 1, Math.round(zRaw)));
        grid.set(x, y, z, pickCordColor(x, y, z), 'thatch');
        // Pull one voxel inward so the rope visually bites into the hide
        const yi = Math.max(0, Math.min(dimY - 1, Math.round(cy + Math.sin(theta) * (ry - 0.9))));
        const zi = Math.max(0, Math.min(dimZ - 1, Math.round(cz + Math.cos(theta) * (rz - 0.9))));
        if (!grid.isSolid(x, yi, zi)) {
          grid.set(x, yi, zi, pickCordColor(x, yi, zi), 'thatch');
        }
      }
    }
  };
  drawBindingStrap(strapLeft, 1.0);
  drawBindingStrap(strapRight, 1.0);

  // Crossed X-lashing cords over the top arc between the two binding straps
  for (let s = 0; s <= 40; s += 1) {
    const t = s / 40;
    const xA = strapLeft + (strapRight - strapLeft) * t;
    const zOffset = (t - 0.5) * 9.5;
    const z1 = cz + zOffset;
    const z2 = cz - zOffset;
    const y1 = cy + Math.sqrt(Math.max(0.08, 1 - ((z1 - cz) / 10.5) ** 2)) * 8.4;
    const y2 = cy + Math.sqrt(Math.max(0.08, 1 - ((z2 - cz) / 10.5) ** 2)) * 8.4;

    grid.set(Math.round(xA), Math.min(dimY - 1, Math.round(y1)), Math.round(z1), pickCordColor(s, 1, 0), 'thatch');
    grid.set(Math.round(xA), Math.min(dimY - 1, Math.round(y1)), Math.round(z1) + 1, pickCordColor(s, 2, 1), 'thatch');
    grid.set(Math.round(xA), Math.min(dimY - 1, Math.round(y2)), Math.round(z2), pickCordColor(s, 3, 2), 'thatch');
    grid.set(Math.round(xA), Math.min(dimY - 1, Math.round(y2)), Math.round(z2) - 1, pickCordColor(s, 4, 3), 'thatch');
  }

  // Central rope knot resting atop the X intersection
  const knotX = Math.round(cx);
  const knotY = dimY - 2;
  const knotZ = Math.round(cz);
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) <= 2) {
          grid.set(knotX + dx, Math.min(dimY - 1, knotY + dy), knotZ + dz, pickCordColor(knotX + dx, knotY + dy, knotZ + dz), 'thatch');
        }
      }
    }
  }
  // Short loose cord tails draping off the knot
  grid.set(knotX + 2, knotY - 1, knotZ + 1, 0xb09359, 'thatch');
  grid.set(knotX + 3, knotY - 1, knotZ + 2, 0xc4a76a, 'thatch');
  grid.set(knotX - 2, knotY - 1, knotZ - 1, 0x9b7f4a, 'thatch');
  grid.set(knotX - 3, knotY - 1, knotZ - 2, 0xb09359, 'thatch');

  // Ensure firm grounding footprint at y = 0 directly under the main body
  for (let x = 3; x <= 28; x += 1) {
    for (let z = 7; z <= 16; z += 1) {
      if (grid.isSolid(x, 1, z) && !grid.isSolid(x, 0, z)) {
        const isStrap = Math.abs(x - strapLeft) <= 1 || Math.abs(x - strapRight) <= 1;
        grid.set(x, 0, z, isStrap ? 0x876c3d : 0x5c3c24, isStrap ? 'thatch' : 'fabric');
      }
    }
  }

  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const lodLevel = Number(ctx.lodLevel) || 0;
  const grid = sculptRoughHideBundle();
  const activeGrid = lodLevel >= 1 ? grid.downsample(2) : grid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: MATERIAL_KEYS,
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: MATERIAL_KEYS,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys: MATERIAL_KEYS,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Rough Hide Bundle',
  packId: 'pack_universal_creature_loot_drops',
  category: 'relic',
  subcategory: 'universal_creature_loot_drop',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  lootMetadata,
};

export const entries = [entry];
export default build;
