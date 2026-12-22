/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/standalone/w8_atomic_c11_sty_mud_torn_greysail_banner.js
 * Wave 11 (S2W8D-AN06) standalone micro-voxel prop:
 * `c11_sty_mud_torn_greysail_banner` (pack: `pack_c11_living_world_story_props_and_clues`)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c11_sty_mud_torn_greysail_banner';
export const ENTRY_ID = entryId;
export const ASSET_ID = entryId;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';

const VOXEL_SIZE_M = 0.028;
const DIM_X = 64;
const DIM_Y = 92;
const DIM_Z = 48;

const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'timber',
  'fabric',
  'brass',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'greysail_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 0.78 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.12, y: 1.48, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 0.78 }) }),
  }),
  Object.freeze({
    id: 'greysail_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 0.78 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 1.05, z: 0.18 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 0.78 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'greysail_clue',
      kind: 'clue',
      socket: 'greysail_clue',
      at: Object.freeze([0.12, 1.48, 0.14]),
    }),
    Object.freeze({
      id: 'greysail_text',
      kind: 'text',
      socket: 'greysail_text',
      at: Object.freeze([0.18, 1.05, 0.18]),
    }),
  ]),
});
export const ATOMIC_SPEC = atomicSpec;

export const spec = Object.freeze({
  id: entryId,
  packId: PACK_ID,
  name: '泥污破损灰帆旗',
  nameEn: 'Mud-Stained Torn Greysail Banner Mast',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['story', 'clue', 'banner', 'greysail', 'mast', 'text']),
});

const PAL = Object.freeze({
  MUD_DARK: 0x362a20,
  MUD_MID: 0x4d3c2d,
  GRAVEL_DARK: 0x57544f,
  GRAVEL_LIGHT: 0x7c7870,
  MAST_DARK: 0x4a3320,
  MAST_MID: 0x6b4b30,
  MAST_SPLINTER: 0x8d6844,
  SAIL_GREY: 0x777e86,
  SAIL_SLATE: 0x535a63,
  SAIL_PALE: 0x9aa0a6,
  SAIL_MUD: 0x5a4b3a,
  EMBLEM_DARK: 0x2f343b,
  BRONZE_GROMMET: 0xa67e38,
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

  const cx = 22;
  const cz = 24;

  // 1. Mud-and-gravel mound grounded at y = 0..8
  for (let y = 0; y <= 8; y += 1) {
    const r = 18 - y * 1.45;
    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + Math.sin(Math.atan2(dz, dx) * 5) * 1.8) continue;
        const n = hash3(cx + dx, y, cz + dz);
        const isStone = n > 0.72;
        const col = isStone
          ? (n > 0.86 ? PAL.GRAVEL_LIGHT : PAL.GRAVEL_DARK)
          : (n > 0.4 ? PAL.MUD_MID : PAL.MUD_DARK);
        setV(g, cx + dx, y, cz + dz, col, isStone ? 'stone' : 'soil');
      }
    }
  }

  // 2. Slanted splintered timber mast (y = 5..86, tilting toward +X)
  for (let y = 5; y <= 86; y += 1) {
    const f = (y - 5) / 81;
    const mx = cx + f * 9.5;
    const mz = cz + Math.sin(f * Math.PI) * 1.2;
    const r = y > 78 ? Math.max(0.8, 2.1 - (y - 78) * 0.2) : 2.2 - f * 0.5;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const isSplinter = y > 79;
          const col = isSplinter ? PAL.MAST_SPLINTER : dx + dz > 0 ? PAL.MAST_MID : PAL.MAST_DARK;
          setV(g, mx + dx, y, mz + dz, col, 'timber');
        }
      }
    }
  }

  // Angled crossyard spar supporting the banner at y = 70
  const yardY = 70;
  const mastAtYard = cx + ((yardY - 5) / 81) * 9.5;
  for (let x = Math.round(mastAtYard - 10); x <= Math.round(mastAtYard + 26); x += 1) {
    const droop = Math.round((x - mastAtYard) * -0.14);
    for (let dz = -1; dz <= 1; dz += 1) {
      setV(g, x, yardY + droop, cz + dz, dz === 0 ? PAL.MAST_MID : PAL.MAST_DARK, 'timber');
      setV(g, x, yardY + droop + 1, cz + dz, PAL.MAST_SPLINTER, 'timber');
    }
  }

  // Bronze ring grommets hanging banner from crossyard spar
  for (let x = Math.round(mastAtYard - 8); x <= Math.round(mastAtYard + 24); x += 6) {
    const droop = Math.round((x - mastAtYard) * -0.14);
    setV(g, x, yardY + droop - 1, cz, PAL.BRONZE_GROMMET, 'brass');
    setV(g, x, yardY + droop - 2, cz, PAL.BRONZE_GROMMET, 'brass');
  }

  // 3. Tattered mud-stained grey-and-slate sailcloth banner with frayed hem
  const bx0 = Math.round(mastAtYard - 8);
  const bx1 = Math.round(mastAtYard + 24);
  const bw = bx1 - bx0;
  for (let x = bx0; x <= bx1; x += 1) {
    const u = (x - bx0) / bw;
    const droop = Math.round((x - mastAtYard) * -0.14);
    const topY = yardY + droop - 2;
    const frayCut = Math.round(
      Math.sin(u * Math.PI * 5) * 6 + hash3(x, 3, 11) * 7 + (u > 0.72 ? 8 : 0),
    );
    const botY = 26 + frayCut;

    for (let y = botY; y <= topY; y += 1) {
      const v = (topY - y) / Math.max(1, topY - 26);
      // Horizontal wind ripple billowing slightly toward +Z
      const billowZ = cz + Math.round(Math.sin(v * Math.PI) * 3.8 + Math.sin(u * Math.PI * 2 + v * 3) * 1.4);
      // Tear notch holes in lower half
      if (v > 0.55 && hash3(x >> 1, y >> 1, 29) > 0.88) continue;

      const isBorder = x <= bx0 + 1 || x >= bx1 - 1 || y >= topY - 1;
      const isMuddy = v > 0.66 || (v > 0.5 && hash3(x, y, 7) > 0.55);
      const isEmblem = Math.abs(u - 0.5) < 0.2 && Math.abs(v - 0.36) < 0.14 && Math.abs(u - 0.5) + Math.abs(v - 0.36) > 0.12;
      let col = PAL.SAIL_GREY;
      if (isMuddy) col = PAL.SAIL_MUD;
      else if (isEmblem) col = PAL.EMBLEM_DARK;
      else if (isBorder) col = PAL.SAIL_SLATE;
      else if (hash3(x, y, 3) > 0.65) col = PAL.SAIL_PALE;

      setV(g, x, y, billowZ, col, 'fabric');
      setV(g, x, y, billowZ - 1, isMuddy ? PAL.SAIL_MUD : PAL.SAIL_SLATE, 'fabric');
    }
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
    assetId: entryId,
    entryId,
    packId: PACK_ID,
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
    atomicSpec,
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

export default Object.freeze({
  entryId,
  ENTRY_ID,
  ASSET_ID,
  PACK_ID,
  spec,
  interactionSockets,
  atomicSpec,
  ATOMIC_SPEC,
  build,
  buildVisual,
});
