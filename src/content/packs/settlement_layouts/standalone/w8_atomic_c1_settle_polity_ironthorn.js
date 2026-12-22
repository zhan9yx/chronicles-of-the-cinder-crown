/**
 * @file src/content/packs/settlement_layouts/standalone/w8_atomic_c1_settle_polity_ironthorn.js
 * Wave S2W8D-AN04 standalone mastercraft prop:
 * `c1_settle_polity_ironthorn` (铁荆与霜脊北境军政领)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c1_settle_polity_ironthorn';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.028;
const DIM_X = 64;
const DIM_Y = 88;
const DIM_Z = 64;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'forged_metal',
  'snow',
  'ice',
  'brass',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'ironthorn_crest_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.05, z: 0.28 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
  }),
  Object.freeze({
    id: 'ironthorn_edict_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.36 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ironthorn_crest_clue',
      kind: 'clue',
      socket: 'ironthorn_crest_clue',
      at: Object.freeze([0, 1.05, 0.28]),
    }),
    Object.freeze({
      id: 'ironthorn_edict_text',
      kind: 'text',
      socket: 'ironthorn_edict_text',
      at: Object.freeze([0, 0.62, 0.36]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '铁荆与霜脊北境军政领',
  nameEn: 'Ironthorn Frost-Rimed Basalt Border Obelisk',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['settlement', 'polity', 'ironthorn', 'obelisk', 'thorns', 'clue', 'text']),
});

const PAL = Object.freeze({
  BASALT_DARK: 0x26282c,
  BASALT_MID: 0x3b3f45,
  BASALT_LIGHT: 0x525760,
  IRON_BLACK: 0x1d1f23,
  IRON_EDGE: 0x454b54,
  SNOW_WHITE: 0xe6edf2,
  SNOW_SHADE: 0xc2cfd9,
  ICE_CLEAR: 0xaad4e8,
  ICE_DEEP: 0x76a8c4,
  BRASS_DARK: 0x8d6e28,
  BRASS_BRIGHT: 0xe0bd60,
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

  const cx = 32;
  const cz = 32;

  // 1. Fractured angular slate slab base with snowdrifts (y = 0..7)
  for (let y = 0; y <= 7; y += 1) {
    const rx = 24 - y * 1.4;
    const rz = 22 - y * 1.3;
    for (let dz = -25; dz <= 25; dz += 1) {
      for (let dx = -25; dx <= 25; dx += 1) {
        const jag = Math.sin(Math.atan2(dz, dx) * 6) * 2.1;
        if (Math.hypot(dx, dz) > Math.max(rx, rz) + jag) continue;
        const n = hash3(cx + dx, y, cz + dz);
        const isSnow = y >= 5 && (dz < 4 || n > 0.62);
        const col = isSnow
          ? (n > 0.5 ? PAL.SNOW_WHITE : PAL.SNOW_SHADE)
          : (n > 0.65 ? PAL.BASALT_LIGHT : n > 0.25 ? PAL.BASALT_MID : PAL.BASALT_DARK);
        setV(g, cx + dx, y, cz + dz, col, isSnow ? 'snow' : 'stone');
      }
    }
  }

  // 2. Jagged slanted dark basalt border obelisk (y = 6..84)
  for (let y = 6; y <= 84; y += 1) {
    const f = (y - 6) / 78;
    const hw = Math.max(1, 9.6 * (1 - f * 0.72));
    const hd = Math.max(1, 8.2 * (1 - f * 0.72));
    const leanX = f * 2.2;
    const chip = (y % 11 === 0 || y % 17 === 0) ? 1.2 : 0;

    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        if (Math.abs(dx) > hw - chip && Math.abs(dz) > hd - chip) continue;
        if (Math.abs(dx) > hw || Math.abs(dz) > hd) continue;

        const n = hash3(cx + dx, y >> 1, cz + dz);
        const onFrostSide = dz < -hd + 2.4 || (y > 58 && n > 0.48);
        let col = n > 0.65 ? PAL.BASALT_LIGHT : n > 0.25 ? PAL.BASALT_MID : PAL.BASALT_DARK;
        let mat = 'stone';
        if (onFrostSide && y > 20) {
          col = n > 0.7 ? PAL.SNOW_WHITE : PAL.ICE_CLEAR;
          mat = n > 0.7 ? 'snow' : 'ice';
        }
        setV(g, cx + leanX + dx, y, cz + dz, col, mat);
      }
    }
  }

  // Hanging windward ice icicles on north/west shoulders
  for (const ix of [-6, -3, 2, 6]) {
    const len = 6 + Math.abs(ix);
    for (let k = 0; k < len; k += 1) {
      setV(g, cx + ix, 52 - k, cz - 6, k > len - 3 ? PAL.ICE_CLEAR : PAL.ICE_DEEP, 'ice');
    }
  }

  // 3. Encirling ring of forged-iron thorn-spikes radiating outward at y = 12..34
  const thornCount = 10;
  for (let i = 0; i < thornCount; i += 1) {
    const a = (i / thornCount) * Math.PI * 2;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const len = 14 + (i % 2) * 5;
    for (let s = 0; s <= len; s += 1) {
      const t = s / len;
      const dist = 8.5 + t * 13.5;
      const tx = cx + cosA * dist;
      const tz = cz + sinA * dist;
      const ty = 14 + t * 16 + Math.sin(t * Math.PI) * 2.5;
      const thick = t < 0.45 ? 1 : 0;
      for (let oy = -thick; oy <= thick; oy += 1) {
        setV(g, tx, ty + oy, tz, t > 0.65 ? PAL.IRON_EDGE : PAL.IRON_BLACK, 'forged_metal');
      }
      if (i % 2 === 0 && s === 7) {
        // Side thorn barb
        setV(g, tx - sinA * 2, ty + 2, tz + cosA * 2, PAL.IRON_EDGE, 'forged_metal');
        setV(g, tx - sinA, ty + 1, tz + cosA, PAL.IRON_BLACK, 'forged_metal');
      }
    }
  }

  // Heavy forged iron collar binding thorns to obelisk
  for (let y = 15; y <= 18; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 8.2 && d <= 10.2) {
          setV(g, cx + dx, y, cz + dz, y === 17 ? PAL.IRON_EDGE : PAL.IRON_BLACK, 'forged_metal');
        }
      }
    }
  }

  // 4. Riveted heater shield with brass wolf-crest bolted to front (+Z) face (y = 26..48)
  const sz = cz + 8;
  for (let y = 26; y <= 48; y += 1) {
    const f = (y - 26) / 22;
    const halfW = f < 0.45 ? Math.round((f / 0.45) * 6.5) : 6.5;
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const isEdge = Math.abs(dx) >= halfW - 1.1 || y === 48 || y === 26;
      const isCrest = (Math.abs(dx) <= 2 && y >= 33 && y <= 42) || (Math.abs(dx) === 3 && y >= 40 && y <= 44);
      const isRivet = (y === 46 && (Math.abs(dx) === 4 || dx === 0));
      let col = PAL.IRON_BLACK;
      let mat = 'forged_metal';
      if (isCrest || isRivet) {
        col = isRivet ? PAL.BRASS_BRIGHT : PAL.BRASS_DARK;
        mat = 'brass';
      } else if (isEdge) {
        col = PAL.IRON_EDGE;
      }
      setV(g, cx + dx, y, sz, col, mat);
      setV(g, cx + dx, y, sz - 1, PAL.IRON_BLACK, 'forged_metal');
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
  ASSET_ID,
  spec,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
