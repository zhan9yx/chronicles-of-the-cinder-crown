import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_meat_prime_marbled';
export const VS = 0.01;

export const lootMetadata = {
  taxonomyTags: ['beast', 'mammal', 'predator', 'edible'],
  dropDimension: 'raw_culinary',
  tierHint: 'mid',
  tierTintSupported: true,
  cookingCategory: 'prime_meat',
  forgingCategory: null,
  baseStackMax: 50,
  elementTintChannels: [],
};

const CHANNELS = ['fabric', 'endgrain', 'glaze'];

const DEEP_RED = [0x4f1218, 0x62181f, 0x762129, 0x8b2c35, 0xa03b43, 0xb54f55];
const FAT_IVORY = [0xf7efe1, 0xede0c9, 0xe0cfb2, 0xd4be9c];
const RIB_BONE = [0xf0e9d8, 0xe0d5be, 0xcab89b, 0x8c5646];
const TWINE_HEMP = [0xb69564, 0x9f7e4f, 0xc8aa7a];

function mixNoise(a, b, c) {
  let v = Math.imul(a + 11, 19349663) ^ Math.imul(b + 23, 83492791) ^ Math.imul(c + 7, 73856093);
  v = Math.imul(v ^ (v >>> 14), 1274126177) >>> 0;
  return (v & 0x3ff) / 1024;
}

function roastColorAt(x, y, z, radial, isEndFace) {
  const n = mixNoise(x, y, z);
  // Layered ribeye spiral marbling
  const swirl = Math.sin(radial * 5.8 + Math.atan2(y - 7.5, z - 12.5) * 2.0 + x * 0.14);
  const deckleLine = Math.abs(radial - 0.68 - 0.08 * Math.sin(z * 0.45));
  const topCap = y >= 11.5 && radial > 0.72;

  if (topCap || (isEndFace && deckleLine < 0.085)) {
    const fi = Math.min(FAT_IVORY.length - 1, Math.floor(n * FAT_IVORY.length));
    return { hex: FAT_IVORY[fi], mat: 'glaze' };
  }
  if (isEndFace && swirl > 0.66) {
    return { hex: FAT_IVORY[Math.floor(n * 2)], mat: 'glaze' };
  }
  if (!isEndFace && Math.abs(Math.sin(x * 0.35 + z * 0.25)) < 0.16 && y > 4) {
    return { hex: FAT_IVORY[2], mat: 'glaze' };
  }
  const waveIdx = Math.floor(((Math.sin(z * 0.32 + x * 0.18 + y * 0.22) * 0.5 + 0.5) * 0.75 + n * 0.25) * DEEP_RED.length);
  const clamped = Math.max(0, Math.min(DEEP_RED.length - 1, waveIdx));
  return { hex: DEEP_RED[clamped], mat: n > 0.86 && isEndFace ? 'glaze' : 'fabric' };
}

function buildPrimeRoast() {
  const W = 32;
  const H = 20;
  const D = 28;
  const g = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: CHANNELS,
  });

  // Main barrel roast along X axis, resting flush on y = 0
  const yCenter = 7.4;
  const zCenter = 12.8;
  const rx = 10.6;
  const ry = 7.8;
  const rz = 8.8;

  for (let x = 4; x <= 25; x += 1) {
    const endT = (x - 14.5) / rx;
    const isSliceEnd = x <= 5 || x >= 24;
    const taper = 1.0 - 0.08 * endT * endT;
    for (let z = 3; z <= 23; z += 1) {
      for (let y = 0; y <= 16; y += 1) {
        const dy = (y - yCenter) / (ry * taper);
        const dz = (z - zCenter) / (rz * taper);
        // Slightly flatter belly at bottom for believable butchered table resting
        const flatMod = y < 2 ? 0.82 : 1.0;
        const rad = Math.sqrt(dy * dy * flatMod + dz * dz);
        const lobeBump = 0.07 * Math.cos(Math.atan2(dy, dz) * 3.0 + 0.6);
        if (rad <= 1.0 + lobeBump) {
          const { hex, mat } = roastColorAt(x, y, z, rad, isSliceEnd);
          g.set(x, y, z, hex, mat);
        }
      }
    }
  }

  // Twin curved rib bones emerging from lower flank and curving upward along +Z side
  const ribOffsetsX = [10.0, 19.0];
  for (let ri = 0; ri < ribOffsetsX.length; ri += 1) {
    const baseX = ribOffsetsX[ri];
    const ribPts = [
      { x: baseX, y: 1.8, z: 13.5, rx: 1.4, ry: 1.3, rz: 1.5 },
      { x: baseX, y: 3.4, z: 18.2, rx: 1.35, ry: 1.25, rz: 1.45 },
      { x: baseX + (ri === 0 ? -0.4 : 0.4), y: 7.4, z: 21.8, rx: 1.2, ry: 1.15, rz: 1.25 },
      { x: baseX + (ri === 0 ? -0.8 : 0.8), y: 12.6, z: 23.2, rx: 1.05, ry: 1.05, rz: 1.1 },
      { x: baseX + (ri === 0 ? -1.0 : 1.0), y: 16.4, z: 22.0, rx: 1.15, ry: 1.1, rz: 1.15 },
    ];
    g.sculptTaperedSpine(ribPts, {
      matKey: 'endgrain',
      stepsPerSeg: 12,
      colorFn: (x, y, z, t) => {
        if (t > 0.92) return RIB_BONE[3];
        const shade = mixNoise(x, y, z);
        return shade > 0.55 ? RIB_BONE[0] : shade > 0.25 ? RIB_BONE[1] : RIB_BONE[2];
      },
    });
  }

  // Twin hemp butcher twine loops wrapped cleanly around the roast body
  const strapXPositions = [11, 18];
  for (const sx of strapXPositions) {
    for (let deg = 0; deg < 360; deg += 4) {
      const ang = (deg * Math.PI) / 180;
      const py = yCenter + Math.sin(ang) * (ry + 0.55);
      const pz = zCenter + Math.cos(ang) * (rz + 0.55);
      const iy = Math.max(0, Math.round(py));
      const iz = Math.round(pz);
      if (iy <= 16 && iz >= 2 && iz <= 24) {
        const col = TWINE_HEMP[(sx + deg) % TWINE_HEMP.length];
        g.set(sx, iy, iz, col, 'endgrain');
      }
    }
    // Top knot + small tucked loop
    g.box(sx - 1, 15, 12, sx + 1, 16, 13, TWINE_HEMP[2], 'endgrain');
    g.set(sx, 17, 13, TWINE_HEMP[0], 'endgrain');
  }

  // Longitudinal connecting twine spine along top ridge
  for (let x = 11; x <= 18; x += 1) {
    g.set(x, 15, 12, TWINE_HEMP[x % 2 === 0 ? 0 : 1], 'endgrain');
    g.set(x, 16, 12, TWINE_HEMP[2], 'endgrain');
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(ctx = {}) {
  const baseGrid = buildPrimeRoast();
  const activeGrid = Number(ctx.lodLevel) >= 1 ? baseGrid.downsample(2) : baseGrid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: CHANNELS,
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: CHANNELS,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys: CHANNELS,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Prime Marbled Ribeye',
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
