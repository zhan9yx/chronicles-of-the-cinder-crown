/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/standalone/w8_atomic_c6_enc_bard_campfire.js
 * Wave 13 (S2W8D-AN08) standalone micro-voxel prop:
 * `c6_enc_bard_campfire` (roadside bard's campfire ring) [A-LIGHT-PORT]
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c6_enc_bard_campfire';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;

const VOXEL_SIZE_M = 0.028;
const DIM_X = 64;
const DIM_Y = 40;
const DIM_Z = 64;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'soil',
  'timber',
  'endgrain',
  'emissive_rune',
  'fabric',
  'glass',
  'brass',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'campfire_light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.17, y: 0.28, z: -0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.92 }) }),
  }),
  Object.freeze({
    id: 'campfire_log_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0.36, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.72 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'campfire_light',
      kind: 'light',
      socket: 'campfire_light',
      at: Object.freeze([-0.17, 0.28, -0.06]),
    }),
    Object.freeze({
      id: 'campfire_log_seat',
      kind: 'seat',
      socket: 'campfire_log_seat',
      at: Object.freeze([0.48, 0.36, 0.14]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '吟游诗人营火',
  nameEn: 'Roadside Bard Campfire Ring',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['encounter', 'bard', 'campfire', 'lute', 'A-LIGHT-PORT', 'light', 'seat']),
});

const PAL = Object.freeze({
  SOIL_DARK: 0x3b2f24,
  SOIL_ASH: 0x5c5750,
  SOIL_CHAR: 0x24201c,
  STONE_GREY: 0x6e6c67,
  STONE_WARM: 0x7e7466,
  STONE_DARK: 0x4d4b47,
  STONE_SLATE: 0x595d61,
  LOG_BARK: 0x4f3825,
  LOG_CHAR: 0x26201c,
  ENDGRAIN: 0x9b744d,
  ENDGRAIN_DARK: 0x7c5838,
  EMBER_DEEP: 0xb83610,
  EMBER_MID: 0xea6a18,
  EMBER_GOLD: 0xffb838,
  EMBER_CORE: 0xffe680,
  LUTE_SPRUCE: 0xc29258,
  LUTE_MAHOGANY: 0x6d3622,
  LUTE_DARK: 0x2d1f18,
  BRASS: 0xc89d42,
  CLOAK_GREEN: 0x2f4e39,
  CLOAK_SHADOW: 0x223a2a,
  CLOAK_TRIM: 0x8f3a2e,
  FLASK_GREEN: 0x356442,
  FLASK_HIGH: 0x4f845d,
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

function fillEllipsoid(g, cx, cy, cz, rx, ry, rz, colorFn, mat) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          setV(g, x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  // Fire pit center offset slightly left/back so split-log seat sits in front-right
  const fx = 26;
  const fz = 30;

  // 1. Compacted ash-and-soil hearth pad grounded at y = 0..1
  for (let dz = -24; dz <= 24; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const d = Math.hypot(dx, dz);
      const wave = Math.sin(Math.atan2(dz, dx) * 6) * 1.4;
      if (d > 19.5 + wave) continue;
      const n = hash3(fx + dx, 0, fz + dz);
      const col = d < 9
        ? (n > 0.5 ? PAL.SOIL_CHAR : PAL.SOIL_ASH)
        : (n > 0.72 ? PAL.SOIL_ASH : PAL.SOIL_DARK);
      setV(g, fx + dx, 0, fz + dz, col, 'soil');
      if (d < 13 && n > 0.35) {
        setV(g, fx + dx, 1, fz + dz, d < 8 ? PAL.SOIL_CHAR : PAL.SOIL_ASH, 'soil');
      }
    }
  }

  // 2. Riverstone hearth ring (12 varied boulders)
  const stoneCount = 12;
  const ringR = 13.5;
  const stonePalette = [PAL.STONE_GREY, PAL.STONE_WARM, PAL.STONE_DARK, PAL.STONE_SLATE];
  for (let i = 0; i < stoneCount; i += 1) {
    const a = (i / stoneCount) * Math.PI * 2 + (hash3(i, 3, 7) - 0.5) * 0.14;
    const rr = ringR + (hash3(i, 5, 11) - 0.5) * 1.6;
    const sx = fx + Math.cos(a) * rr;
    const sz = fz + Math.sin(a) * rr;
    const rx = 2.6 + hash3(i, 2, 13) * 1.2;
    const ry = 2.2 + hash3(i, 9, 17) * 1.1;
    const rz = 2.5 + hash3(i, 4, 19) * 1.1;
    const baseCol = stonePalette[i % stonePalette.length];
    fillEllipsoid(g, sx, ry * 0.85, sz, rx, ry, rz, (x, y, z) => {
      if (y < 1) return PAL.STONE_DARK;
      return hash3(x, y, z) > 0.75 ? PAL.STONE_WARM : baseCol;
    }, 'stone');
  }

  // 3. Glowing ember bed inside ring
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 8.2) continue;
      const n = hash3(fx + dx, 2, fz + dz);
      const col = d < 3.5
        ? (n > 0.45 ? PAL.EMBER_CORE : PAL.EMBER_GOLD)
        : d < 6.0
          ? (n > 0.5 ? PAL.EMBER_GOLD : PAL.EMBER_MID)
          : (n > 0.4 ? PAL.EMBER_DEEP : PAL.SOIL_CHAR);
      const mat = (col === PAL.SOIL_CHAR) ? 'soil' : 'emissive_rune';
      setV(g, fx + dx, 2, fz + dz, col, mat);
      if (d < 5.2 && n > 0.28) {
        setV(g, fx + dx, 3, fz + dz, d < 2.8 ? PAL.EMBER_GOLD : PAL.EMBER_MID, 'emissive_rune');
      }
    }
  }

  // 4. Crossed charred firewood logs fanning over embers
  const logAngles = [0.25, 1.35, 2.45, 3.65, 5.1];
  for (let i = 0; i < logAngles.length; i += 1) {
    const a = logAngles[i];
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const lx = fx + Math.cos(a) * (1.5 + t * 9.0);
      const lz = fz + Math.sin(a) * (1.5 + t * 9.0);
      const ly = 5.6 - t * 3.4 + (i % 2) * 0.6;
      const r = 1.45 - t * 0.15;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (Math.hypot(dx, dy, dz) <= r) {
              const isHot = t < 0.35 && dy <= 0;
              const isEnd = s === 12;
              const col = isHot ? PAL.EMBER_DEEP : isEnd ? PAL.ENDGRAIN_DARK : (s < 5 ? PAL.LOG_CHAR : PAL.LOG_BARK);
              const mat = isHot ? 'emissive_rune' : isEnd ? 'endgrain' : 'timber';
              setV(g, lx + dx, ly + dy, lz + dz, col, mat);
            }
          }
        }
      }
    }
  }

  // 5. Leaping sculpted orange-gold wood flame tongues
  const flameSpecs = [
    { ox: 0, oz: 0, h: 15, r: 3.1 },
    { ox: -2.2, oz: 1.5, h: 10, r: 2.0 },
    { ox: 2.0, oz: -1.4, h: 11, r: 2.2 },
    { ox: 0.8, oz: 2.1, h: 8, r: 1.6 },
  ];
  for (const fl of flameSpecs) {
    for (let y = 3; y <= 3 + fl.h; y += 1) {
      const t = (y - 3) / fl.h;
      const swayX = Math.sin(t * Math.PI * 1.6 + fl.ox) * 1.1;
      const swayZ = Math.cos(t * Math.PI * 1.4 + fl.oz) * 0.9;
      const rad = fl.r * (1 - t * 0.88);
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > rad) continue;
          const col = t < 0.3 && d < rad * 0.55
            ? PAL.EMBER_CORE
            : t < 0.58
              ? PAL.EMBER_GOLD
              : t < 0.82
                ? PAL.EMBER_MID
                : PAL.EMBER_DEEP;
          setV(g, fx + fl.ox + swayX + dx, y, fz + fl.oz + swayZ + dz, col, 'emissive_rune');
        }
      }
    }
  }

  // 6. Split-log bench seat resting along the +X side (grounded at y = 0)
  // Two short log chock supports
  for (const cz of [25, 45]) {
    fillEllipsoid(g, 49, 2.5, cz, 3.6, 2.7, 3.0, (x, y) => (y === 0 ? PAL.LOG_CHAR : PAL.LOG_BARK), 'timber');
  }
  // Horizontal split half-log seat (z = 21..49, centered at x = 49, top flat at y = 10)
  for (let z = 21; z <= 49; z += 1) {
    const isEnd = z === 21 || z === 49;
    for (let y = 4; y <= 10; y += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        // Half-cylinder curved bottom, flat split top
        const normX = dx / 5.2;
        const normY = (10 - y) / 6.2;
        if (y < 10 && normX * normX + normY * normY > 1.05) continue;
        const isTop = y === 10;
        const col = isEnd
          ? (Math.abs(dx) < 3 && y > 6 ? PAL.ENDGRAIN : PAL.ENDGRAIN_DARK)
          : isTop
            ? (hash3(dx, y, z) > 0.65 ? PAL.ENDGRAIN_DARK : PAL.ENDGRAIN)
            : PAL.LOG_BARK;
        const mat = (isEnd || isTop) ? 'endgrain' : 'timber';
        setV(g, 49 + dx, y, z, col, mat);
      }
    }
  }

  // 7. Draped wool travel cloak folded across one end of the split-log seat (z = 40..47)
  for (let z = 39; z <= 47; z += 1) {
    const fold = Math.sin(z * 0.9) * 0.5;
    for (let dx = -5; dx <= 5; dx += 1) {
      const isTrim = z === 39 || z === 47;
      const col = isTrim ? PAL.CLOAK_TRIM : (dx % 2 === 0 ? PAL.CLOAK_GREEN : PAL.CLOAK_SHADOW);
      setV(g, 49 + dx, 11, z, col, 'fabric');
      if (dx === -5) {
        const drop = 4 + Math.round(fold);
        for (let y = 10 - drop; y <= 10; y += 1) {
          setV(g, 43, y, z, y === 10 - drop ? PAL.CLOAK_TRIM : PAL.CLOAK_GREEN, 'fabric');
        }
      }
      if (dx === 5) {
        for (let y = 7; y <= 10; y += 1) {
          setV(g, 55, y, z, y === 7 ? PAL.CLOAK_TRIM : PAL.CLOAK_SHADOW, 'fabric');
        }
      }
    }
  }

  // 8. Resting wooden bard's lute leaning against the front edge of the split-log seat (z = 26..30)
  // Pear-shaped soundbox grounded on soil/ash near x=40..44, tilted up toward the log edge
  for (let s = 0; s <= 26; s += 1) {
    const t = s / 26;
    const lx = 39.5 + t * 5.2;
    const ly = 2.0 + t * 23.0;
    const lz = 27.5 - t * 2.0;
    if (s <= 12) {
      // Lute body (pear profile widest at s=4)
      const bodyProfile = Math.sin((s / 12) * Math.PI);
      const halfW = 1.4 + bodyProfile * 3.1;
      const depth = 1.2 + bodyProfile * 1.4;
      for (let dz = -Math.ceil(halfW); dz <= Math.ceil(halfW); dz += 1) {
        for (let dx = -Math.ceil(depth); dx <= Math.ceil(depth); dx += 1) {
          if (Math.abs(dz) > halfW || Math.abs(dx) > depth) continue;
          const isFront = dx === -Math.ceil(depth) || dx === -Math.floor(depth);
          const isSoundhole = isFront && Math.hypot(dz, s - 6.5) <= 1.2;
          const col = isSoundhole ? PAL.LUTE_DARK : isFront ? PAL.LUTE_SPRUCE : PAL.LUTE_MAHOGANY;
          setV(g, lx + dx, ly, lz + dz, col, 'timber');
        }
      }
    } else if (s <= 22) {
      // Slender lute neck
      setV(g, lx, ly, lz, PAL.LUTE_MAHOGANY, 'timber');
      setV(g, lx - 1, ly, lz, PAL.LUTE_DARK, 'timber');
      if (s % 2 === 0) setV(g, lx - 1, ly, lz + 1, PAL.BRASS, 'brass');
    } else {
      // Bent pegbox with brass tuning pegs
      const px = lx + (s - 22) * 0.65;
      setV(g, px, ly, lz, PAL.LUTE_MAHOGANY, 'timber');
      if (s === 23 || s === 25) {
        setV(g, px, ly, lz - 1, PAL.BRASS, 'brass');
        setV(g, px, ly, lz + 1, PAL.BRASS, 'brass');
      }
    }
  }

  // 9. Green glass wine flask sitting on the flat top of the split-log seat (x=48, z=34)
  for (let y = 11; y <= 18; y += 1) {
    const r = y <= 14 ? 1.8 : y === 15 ? 1.2 : 0.7;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const isCork = y === 18;
          const col = isCork ? PAL.ENDGRAIN : (dx < 0 ? PAL.FLASK_HIGH : PAL.FLASK_GREEN);
          setV(g, 48 + dx, y, 34 + dz, col, isCork ? 'endgrain' : 'glass');
        }
      }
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
