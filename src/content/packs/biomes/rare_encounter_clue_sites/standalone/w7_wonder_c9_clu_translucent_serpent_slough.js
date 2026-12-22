import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_translucent_serpent_slough';
export const ITEM_ID = entryId;
export const VOXEL_SIZE = 0.05;

const W = 96;
const H = 56;
const D = 76;
const CX = 48;
const CZ = 38;

const r3 = (v) => Math.round(v * 1000) / 1000;
const localX = (vx) => r3((vx - W * 0.5) * VOXEL_SIZE);
const localY = (vy) => r3(vy * VOXEL_SIZE);
const localZ = (vz) => r3((vz - D * 0.5) * VOXEL_SIZE);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);

function hash2i(x, z, seed = 9719) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 9721) {
  let h = (
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(z, 2147483647) +
    Math.imul(seed, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const PAL = Object.freeze({
  soil: [0x3d382b, 0x4a4334],
  moss: [0x456b38, 0x568246],
  fern: [0x3d733e, 0x4f8c4f, 0x2f5930],
  granite: [0x6e706d, 0x5c5e5b, 0x828581],
  granitePolish: [0x9ea39d, 0xb0b5ae],
  slough: [0xcadbe0, 0xdae8ec, 0xb3cbd4, 0xe8f2f5],
  sulfurSpine: [0xd9cc59, 0xbfad3d],
});

const PAINT_GRANITE = paint('ashlar', PAL.granite[0]);
const PAINT_SLOUGH = paint('scale', PAL.slough[0]);

function pick(arr, n) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(n * arr.length)))];
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_serpent_slough_clue',
    kind: 'clue',
    label: 'Inspect the sulfur-spined translucent serpent husk draped over the polished granite ridge',
    approachLocal: Object.freeze({ position: localVec(CX, 2, CZ + 28), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: localVec(CX, 16, CZ + 10), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: localVec(CX, 2, CZ + 32), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'serpent_slough_scale_clue',
      kind: 'clue',
      socket: 'sock_serpent_slough_clue',
      at: localNominal(CX, 16, CZ + 10),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.016,
  mistLayerHeightM: 0.65,
  sprayIntensity: 0.0,
  windDriftMps: 0.8,
  ambientWarmth: 0.52,
});

function buildVoxelGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);

  const setV = (x, y, z, col, mat = 'stone') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 1. Damp mossy gorge ground mound grounded at y = 0
  for (let x = 4; x < W - 4; x++) {
    for (let z = 4; z < D - 4; z++) {
      const dx = (x - CX) / 42;
      const dz = (z - CZ) / 32;
      const r = Math.hypot(dx, dz);
      if (r > 1.0) continue;
      const topY = Math.max(2, Math.round((1 - r * r) * 6 + hash2i(x, z, 9733) * 2.5));
      for (let y = 0; y <= topY; y++) {
        const col = y === topY && hash2i(x, z, 9739) > 0.35
          ? pick(PAL.moss, hash3i(x, y, z, 9743))
          : pick(PAL.soil, hash3i(x, y, z, 9749));
        setV(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Sharp granite boulders with polished rubbing crest
  const boulders = [
    { cx: CX - 18, cz: CZ - 4, rx: 14, ry: 16, rz: 12 },
    { cx: CX + 4, cz: CZ - 2, rx: 16, ry: 22, rz: 13 },
    { cx: CX + 22, cz: CZ + 4, rx: 12, ry: 12, rz: 10 },
  ];
  for (const b of boulders) {
    for (let x = b.cx - b.rx; x <= b.cx + b.rx; x++) {
      for (let y = 2; y <= b.ry + 4; y++) {
        for (let z = b.cz - b.rz; z <= b.cz + b.rz; z++) {
          const nx = (x - b.cx) / b.rx;
          const ny = (y - 3) / b.ry;
          const nz = (z - b.cz) / b.rz;
          const shape = nx * nx * 0.9 + ny * ny + nz * nz * 1.1;
          if (shape > 1.0) continue;
          const isPolishedRidge = ny > 0.68 && Math.abs(nz) < 0.45;
          setV(
            x,
            y,
            z,
            isPolishedRidge ? pick(PAL.granitePolish, hash3i(x, y, z, 9767)) : PAINT_GRANITE(x, y, z),
            'stone'
          );
        }
      }
    }
  }

  // 3. Crushed fern fronds splayed beneath the boulders and slough
  const ferns = [
    [CX - 28, 5, CZ + 14, CX - 16, 4, CZ + 22],
    [CX - 10, 5, CZ + 16, CX + 2, 4, CZ + 24],
    [CX + 14, 5, CZ + 16, CX + 28, 4, CZ + 20],
    [CX - 24, 5, CZ - 16, CX - 12, 4, CZ - 22],
    [CX + 12, 5, CZ - 16, CX + 26, 4, CZ - 20],
  ];
  for (let i = 0; i < ferns.length; i++) {
    const [x0, y0, z0, x1, y1, z1] = ferns[i];
    strand(g, [[x0, y0, z0], [(x0 + x1) * 0.5, y0 + 2, (z0 + z1) * 0.5], [x1, y1, z1]], PAL.fern[i % PAL.fern.length], 1.2, 'moss');
  }

  // 4. Four-meter sinuous translucent serpent slough draped over the rocks
  const segCount = 68;
  for (let i = 0; i < segCount; i++) {
    const t = i / (segCount - 1);
    const sx = 12 + t * 72;
    const sz = CZ + Math.sin(t * Math.PI * 2.4) * 9;
    // Arch height follows the three boulder crests underneath
    const arch1 = Math.exp(-Math.pow((sx - (CX - 18)) / 12, 2)) * 18;
    const arch2 = Math.exp(-Math.pow((sx - (CX + 4)) / 13, 2)) * 24;
    const arch3 = Math.exp(-Math.pow((sx - (CX + 22)) / 10, 2)) * 14;
    const sy = 8 + Math.max(arch1, arch2, arch3);
    const rad = Math.max(2.2, 4.8 * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92 + 0.14));

    // Hollow-feeling translucent shed-skin ring
    const b = Math.ceil(rad + 1);
    for (let dy = -b; dy <= b; dy++) {
      for (let dz = -b; dz <= b; dz++) {
        const d = Math.hypot(dy, dz);
        if (d > rad || d < rad - 1.5) continue;
        const vx = Math.round(sx);
        const vy = Math.round(sy + dy);
        const vz = Math.round(sz + dz);
        const isDorsal = dy > rad - 2.0 && Math.abs(dz) <= 1;
        if (isDorsal && i % 3 === 0) {
          setV(vx, vy + 1, vz, pick(PAL.sulfurSpine, hash3i(vx, vy, vz, 9781)), 'mineral');
        }
        setV(
          vx,
          vy,
          vz,
          hash3i(vx, vy, vz, 9787) > 0.45 ? PAINT_SLOUGH(vx, vy, vz) : pick(PAL.slough, hash3i(vx, vy, vz, 9791)),
          'emissive_glass'
        );
      }
    }
  }

  return g;
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const g = buildVoxelGrid();
  return finish(id, g, ctx, {
    entryId,
    itemId: ITEM_ID,
    voxelSize: VOXEL_SIZE,
    groundOffsetY: 0,
    tags: Object.freeze(['W-DRY', 'clue_site', 'biome_wonder', 'megafauna_trace']),
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export default build;
