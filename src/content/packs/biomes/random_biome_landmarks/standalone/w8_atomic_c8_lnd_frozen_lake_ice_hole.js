/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w8_atomic_c8_lnd_frozen_lake_ice_hole.js
 * FINAL Wave 14 (S2W8D-AN09) standalone micro-voxel prop:
 * `c8_lnd_frozen_lake_ice_hole` (ringed snow-and-ice fishing hole with stool & bamboo rod)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c8_lnd_frozen_lake_ice_hole';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;

const VOXEL_SIZE_M = 0.028;
const DIM_X = 64;
const DIM_Y = 36;
const DIM_Z = 64;

const MATERIAL_KEYS = Object.freeze([
  'ice',
  'snow',
  'stone',
  'timber',
  'endgrain',
  'fabric',
  'iron',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'ice_hole_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0.14, z: -0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.92 }) }),
  }),
  Object.freeze({
    id: 'ice_hole_stool_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.76, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.44, y: 0.42, z: 0.12 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.76, y: 0, z: 0.72 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ice_hole_resource',
      kind: 'resource',
      socket: 'ice_hole_resource',
      at: Object.freeze([-0.18, 0.14, -0.06]),
    }),
    Object.freeze({
      id: 'ice_hole_stool_seat',
      kind: 'seat',
      socket: 'ice_hole_stool_seat',
      at: Object.freeze([0.44, 0.42, 0.12]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '冰湖凿孔垂钓点',
  nameEn: 'Frozen Lake Ice Fishing Hole',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['landmark', 'biome', 'frozen', 'ice_hole', 'fishing', 'resource', 'seat']),
});

// NOTE: Deep hole shadow uses dark charcoal/slate stone tones only — zero bright blue water voxels.
const PAL = Object.freeze({
  ICE_PALE: 0xdbe2e6,
  ICE_FROST: 0xc2ccd2,
  ICE_SHELF: 0x9aa4ab,
  SNOW_BRIGHT: 0xeef1f2,
  SNOW_SOFT: 0xdadfe1,
  SHADOW_DEEP: 0x1d2024,
  SHADOW_SLATE: 0x2f3338,
  WOOD_DARK: 0x4f3926,
  WOOD_BAMBOO: 0xb69554,
  WOOD_NODE: 0x7a5c2c,
  CANVAS: 0x8e7f68,
  CANVAS_EDGE: 0x6c5e4b,
  IRON: 0x46484b,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setV(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, mat);
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const hx = 26;
  const hz = 30;
  const holeR = 9.0;

  // 1. Thick frosted ice sheet with carved dark shadow hole (grounded at y = 0..5)
  for (let dz = -26; dz <= 26; dz += 1) {
    for (let dx = -24; dx <= 28; dx += 1) {
      const gx = hx + dx;
      const gz = hz + dz;
      const outerDist = Math.hypot(dx * 0.92, dz);
      const holeDist = Math.hypot(dx, dz);
      if (outerDist > 26 + Math.sin(Math.atan2(dz, dx) * 5) * 2.2) continue;

      // Dark charcoal/slate recessed shadow floor inside fishing hole
      if (holeDist < holeR) {
        setV(g, gx, 0, gz, PAL.SHADOW_DEEP, 'stone');
        if (holeDist > holeR - 1.6) {
          setV(g, gx, 1, gz, PAL.SHADOW_SLATE, 'stone');
        }
        continue;
      }

      const n = hash3(gx, 0, gz);
      const sheetH = holeDist < holeR + 3.2 ? 5 : (outerDist > 22 ? 2 : 4);
      for (let y = 0; y <= sheetH; y += 1) {
        const isRim = holeDist < holeR + 2.2;
        if (y === sheetH && !isRim && n > 0.35) {
          setV(g, gx, y, gz, n > 0.65 ? PAL.SNOW_BRIGHT : PAL.SNOW_SOFT, 'snow');
        } else if (y === 0) {
          setV(g, gx, y, gz, PAL.ICE_SHELF, 'ice');
        } else {
          setV(g, gx, y, gz, (y === sheetH || n > 0.55) ? PAL.ICE_PALE : PAL.ICE_FROST, 'ice');
        }
      }
    }
  }

  // 2. Chiseled pale-ice chunks piled around the fishing hole rim
  const chunkCount = 14;
  for (let i = 0; i < chunkCount; i += 1) {
    const a = (i / chunkCount) * Math.PI * 2 + (hash3(i, 2, 5) - 0.5) * 0.18;
    // Leave small gap on stool side so rod & line sit cleanly
    if (a > -0.3 && a < 0.65) continue;
    const dist = holeR + 2.4 + hash3(i, 7, 1) * 2.8;
    const cx = hx + Math.cos(a) * dist;
    const cz = hz + Math.sin(a) * dist;
    const sz = 1.6 + hash3(i, 4, 9) * 1.4;
    const ch = 2 + Math.floor(hash3(i, 9, 3) * 2);
    for (let dy = 0; dy <= ch; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > sz + (ch - dy) * 0.4) continue;
          const col = dy === ch ? PAL.ICE_PALE : (hash3(cx + dx, dy, cz + dz) > 0.5 ? PAL.ICE_FROST : PAL.ICE_SHELF);
          setV(g, cx + dx, 5 + dy, cz + dz, col, 'ice');
        }
      }
    }
  }

  // 3. Soft wind-drifted snow berm along the back edge
  for (let dz = -22; dz <= -14; dz += 1) {
    for (let dx = -14; dx <= 16; dx += 1) {
      const gx = hx + dx;
      const gz = hz + dz;
      const t = 1 - Math.abs(dz + 18) / 4.5;
      const s = 1 - Math.abs(dx - 1) / 16;
      if (t <= 0 || s <= 0) continue;
      const h = Math.round(t * s * 4.5);
      for (let y = 5; y <= 5 + h; y += 1) {
        setV(g, gx, y, gz, y === 5 + h ? PAL.SNOW_BRIGHT : PAL.SNOW_SOFT, 'snow');
      }
    }
  }

  // 4. Folding wooden X-frame fishing stool with woven canvas seat (centered at x=46, z=36)
  const sx = 46;
  const sz = 36;
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const ly = 5 + t * 11;
    // Left and right X-crossed legs
    for (const sideZ of [-4, 4]) {
      setV(g, sx - 4 + t * 8, ly, sz + sideZ, PAL.WOOD_DARK, 'timber');
      setV(g, sx + 4 - t * 8, ly, sz + sideZ, PAL.WOOD_DARK, 'timber');
      if (i === 5) {
        setV(g, sx, ly, sz + sideZ, PAL.IRON, 'iron');
      }
    }
  }
  // Top rails & taut canvas seat pad at y = 16..17
  for (let dx = -4; dx <= 4; dx += 1) {
    setV(g, sx + dx, 16, sz - 4, PAL.WOOD_DARK, 'timber');
    setV(g, sx + dx, 16, sz + 4, PAL.WOOD_DARK, 'timber');
    for (let dz = -4; dz <= 4; dz += 1) {
      const isEdge = Math.abs(dx) === 4 || Math.abs(dz) === 4;
      setV(g, sx + dx, 17, sz + dz, isEdge ? PAL.CANVAS_EDGE : PAL.CANVAS, 'fabric');
    }
  }

  // 5. Short bamboo ice rod propped on a forked stick beside the hole rim
  // Forked stick grounded at (hx + 10, 5..10, hz + 5)
  for (let y = 5; y <= 10; y += 1) {
    setV(g, hx + 11, y, hz + 4, PAL.WOOD_DARK, 'timber');
  }
  setV(g, hx + 11, 11, hz + 3, PAL.WOOD_DARK, 'timber');
  setV(g, hx + 11, 11, hz + 5, PAL.WOOD_DARK, 'timber');

  // Bamboo rod angled from near stool across forked stick out over hole center
  const rodSteps = 24;
  for (let s = 0; s <= rodSteps; s += 1) {
    const t = s / rodSteps;
    const rx = (hx + 17) - t * 20;
    const ry = 9 + t * 8.5 - (t > 0.7 ? (t - 0.7) * 5.0 : 0);
    const rz = (hz + 6) - t * 5;
    const isNode = s % 5 === 0 && s > 0 && s < rodSteps;
    setV(g, rx, ry, rz, isNode ? PAL.WOOD_NODE : PAL.WOOD_BAMBOO, 'timber');
    if (s === 4) {
      // Tiny iron reel spool
      setV(g, rx, ry - 1, rz, PAL.IRON, 'iron');
    }
  }
  // Thin frozen fishing line dropping into the dark hole
  for (let y = 2; y <= 15; y += 1) {
    setV(g, hx - 3, y, hz + 1, PAL.ICE_PALE, 'ice');
  }

  return g;
}

function buildHandle(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const rawGrid = buildGrid();
  opts.inspectGrid?.(rawGrid, 'root');
  const meshGrid = lod >= 1 ? rawGrid.downsample(2) : rawGrid;
  const mesh = meshGrid.meshWithBakedAO();
  const s = mesh.stats || {};
  return {
    assetId: ENTRY_ID,
    entryId: ENTRY_ID,
    ENTRY_ID,
    spec,
    buffers: mesh.buffers,
    bounds: mesh.bounds,
    stats: {
      vertexCount: s.vertexCount ?? 0,
      triangleCount: s.triangleCount ?? 0,
      quadCount: s.quadCount ?? 0,
      drawCalls: s.drawCalls ?? mesh.buffers.length,
      solidVoxels: s.solidVoxels ?? 0,
      distinctColorCount: s.distinctColorCount ?? 0,
      voxelSizeMeters: meshGrid.voxelSizeMeters,
      hasBakedAO: Boolean(s.hasBakedAO ?? true),
    },
    interactionSockets,
    atomicSpec: ATOMIC_SPEC,
    ATOMIC_SPEC,
    disposed: false,
    isDisposed: false,
    dispose() {
      this.disposed = true;
      this.isDisposed = true;
    },
  };
}

export function build(idOrOpts = {}, maybeOpts) {
  return buildHandle(idOrOpts, maybeOpts);
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return buildHandle(idOrOpts, maybeOpts);
}

export default {
  ENTRY_ID,
  entryId,
  ASSET_ID,
  spec,
  interactionSockets,
  ATOMIC_SPEC,
  atomicSpec,
  build,
  buildVisual,
};
