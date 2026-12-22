/**
 * @file src/content/packs/settlement_layouts/standalone/w8_atomic_c1_settle_polity_emerald_bough.js
 * Wave S2W8D-AN04 standalone mastercraft prop:
 * `c1_settle_polity_emerald_bough` (翠环精灵林间古盟)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c1_settle_polity_emerald_bough';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.028;
const DIM_X = 68;
const DIM_Y = 82;
const DIM_Z = 44;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'foliage',
  'emissive_rune',
  'glass',
  'soil',
  'stone',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'emerald_ring_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.18, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
  }),
  Object.freeze({
    id: 'emerald_waystone_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 0.34 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'emerald_ring_clue',
      kind: 'clue',
      socket: 'emerald_ring_clue',
      at: Object.freeze([0, 1.18, 0.14]),
    }),
    Object.freeze({
      id: 'emerald_waystone_text',
      kind: 'text',
      socket: 'emerald_waystone_text',
      at: Object.freeze([0, 0.56, 0.34]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '翠环精灵林间古盟',
  nameEn: 'Emerald Bough Living-Birch Ring Waystone',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['settlement', 'polity', 'emerald_bough', 'birch', 'waystone', 'clue', 'text']),
});

const PAL = Object.freeze({
  SOIL_DARK: 0x3b2c20,
  SOIL_MID: 0x523e2c,
  BIRCH_LIGHT: 0xd8d3c8,
  BIRCH_MID: 0xbcb5a6,
  BIRCH_MARK: 0x4b463d,
  STONE_PALE: 0x9aa09a,
  STONE_MOSS: 0x677564,
  LEAF_DEEP: 0x225428,
  LEAF_MID: 0x3b7f36,
  LEAF_BRIGHT: 0x64ab48,
  LEAF_GOLD: 0xa2cb5c,
  EMERALD_DEEP: 0x1e6b3f,
  EMERALD_BRIGHT: 0x42c276,
  EMERALD_CORE: 0xa4ffd0,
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

  const cx = 34;
  const cz = 22;

  // 1. Organic mossy soil hummock grounded at y = 0..7 (no square plinth)
  for (let y = 0; y <= 7; y += 1) {
    const rx = 24 - y * 1.6;
    const rz = 16 - y * 1.1;
    for (let z = 3; z <= 40; z += 1) {
      for (let x = 6; x <= 62; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        if (d > 1.0 + Math.sin(Math.atan2(z - cz, x - cx) * 5) * 0.1) continue;
        const n = hash3(x, y, z);
        const isTop = y >= 5 || d > 0.86;
        const col = isTop
          ? (n > 0.65 ? PAL.LEAF_BRIGHT : n > 0.3 ? PAL.LEAF_MID : PAL.LEAF_DEEP)
          : (n > 0.5 ? PAL.SOIL_MID : PAL.SOIL_DARK);
        setV(g, x, y, z, col, isTop ? 'foliage' : 'soil');
      }
    }
  }

  // 2. Intertwined living silver-birch boughs rooted solidly in the mossy mound (y = 4..65)
  const ringCy = 44;
  const ringR = 20.5;
  for (const side of [-1, 1]) {
    // 2a. Grounded root-trunks sweeping organically from the mossy hummock (y = 4) up to the lower arch haunch (y = 33)
    const startAngle = side < 0 ? Math.PI + 0.55 : -0.55;
    const haunchX = cx + Math.cos(startAngle) * ringR;
    const haunchY = ringCy + Math.sin(startAngle) * ringR;
    const baseFootX = cx + side * 19.5;
    for (let s = 0; s <= 40; s += 1) {
      const u = s / 40;
      const rx = baseFootX + (haunchX - baseFootX) * u + Math.sin(u * Math.PI) * 1.4 * side;
      const ry = 4 + (haunchY - 4) * u;
      const rz = cz + Math.sin(u * Math.PI * 2) * 1.6 * side;
      const rad = 5.4 - u * 1.1;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy += 1) {
        for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz += 1) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx += 1) {
            if (Math.hypot(dx, dy, dz) <= rad) {
              const mark = hash3(Math.round(rx + dx) >> 1, Math.round(ry + dy), Math.round(rz + dz) >> 1);
              const col = mark > 0.86 ? PAL.BIRCH_MARK : mark > 0.35 ? PAL.BIRCH_LIGHT : PAL.BIRCH_MID;
              setV(g, rx + dx, ry + dy, rz + dz, col, 'timber');
            }
          }
        }
      }
    }
    // Spreading surface roots gripping the mossy hummock
    for (let r = 0; r <= 12; r += 1) {
      const f = r / 12;
      const rad = Math.max(1.4, 3.2 * (1 - f * 0.55));
      for (const [dirX, dirZ] of [[-side * 0.7, 0.7], [-side * 0.6, -0.7], [side * 0.5, 0.4]]) {
        const px = baseFootX + dirX * r;
        const pz = cz + dirZ * r;
        const py = Math.max(4, 9 - f * 4.5);
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy += 1) {
          for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz += 1) {
            for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx += 1) {
              if (Math.hypot(dx, dy, dz) <= rad) {
                setV(g, px + dx, py + dy, pz + dz, PAL.BIRCH_MID, 'timber');
              }
            }
          }
        }
      }
    }
    // 2b. Upper circular living-birch arch ring
    for (let s = 0; s <= 95; s += 1) {
      const t = s / 95;
      const angle = side < 0
        ? Math.PI + 0.55 - t * (Math.PI * 0.5 + 0.55)
        : -0.55 + t * (Math.PI * 0.5 + 0.55);
      const twist = Math.sin(t * Math.PI * 4) * 2.2 * side;
      const rx = cx + Math.cos(angle) * ringR;
      const ry = ringCy + Math.sin(angle) * ringR;
      const rz = cz + twist;
      const rad = 3.2 - t * 1.2 + (t < 0.2 ? (0.2 - t) * 7 : 0);

      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy += 1) {
        for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz += 1) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx += 1) {
            if (Math.hypot(dx, dy, dz) <= rad) {
              const mark = hash3(Math.round(rx + dx) >> 1, Math.round(ry + dy), Math.round(rz + dz) >> 1);
              const col = mark > 0.86 ? PAL.BIRCH_MARK : mark > 0.35 ? PAL.BIRCH_LIGHT : PAL.BIRCH_MID;
              setV(g, rx + dx, ry + dy, rz + dz, col, 'timber');
            }
          }
        }
      }
    }
  }

  // Lower intertwined root-bridge forming bottom arc of the emerald ring
  for (let s = 0; s <= 40; s += 1) {
    const t = s / 40;
    const a = Math.PI + t * Math.PI;
    const rx = cx + Math.cos(a) * (ringR - 0.5);
    const ry = Math.max(8, ringCy + Math.sin(a) * (ringR - 2));
    for (let d = -2; d <= 2; d += 1) {
      setV(g, rx + d * 0.5, ry, cz + d * 0.6, d === 0 ? PAL.BIRCH_LIGHT : PAL.BIRCH_MID, 'timber');
      setV(g, rx + d * 0.5, ry - 1, cz + d * 0.6, PAL.BIRCH_MID, 'timber');
    }
  }

  // Grounded mossy stone & birch-root crystal plinth rising from the hummock (y = 5..26) to cradle the lower ring & crystal
  for (let y = 5; y <= 26; y += 1) {
    const u = (y - 5) / 21;
    const radX = 5.5 - u * 3.0;
    const radZ = 4.5 - u * 2.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        if (Math.hypot(dx / radX, dz / radZ) <= 1.0) {
          const n = hash3(cx + dx, y, cz + dz);
          const isMoss = y < 14 && n > 0.58;
          const col = isMoss ? PAL.LEAF_MID : y > 18 ? PAL.BIRCH_MID : (n > 0.5 ? PAL.STONE_PALE : PAL.STONE_MOSS);
          const mat = isMoss ? 'foliage' : y > 18 ? 'timber' : 'stone';
          setV(g, cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }

  // 3. Lush leaf-crowned upper canopy draping the arch ring
  for (let s = 0; s <= 70; s += 1) {
    const t = s / 70;
    const angle = 0.2 + t * (Math.PI - 0.4);
    const bx = cx + Math.cos(angle) * ringR;
    const by = ringCy + Math.sin(angle) * ringR;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dy = -2; dy <= 7; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const n = hash3(Math.round(bx + dx), Math.round(by + dy), Math.round(cz + dz));
          if (Math.hypot(dx / 4.2, (dy - 2) / 5.2, dz / 5.2) <= 1.0 && n > 0.34) {
            const col = n > 0.84 ? PAL.LEAF_GOLD : n > 0.6 ? PAL.LEAF_BRIGHT : n > 0.38 ? PAL.LEAF_MID : PAL.LEAF_DEEP;
            setV(g, bx + dx, by + dy, cz + dz, col, 'foliage');
          }
        }
      }
    }
  }

  // 4. Carved emerald waystone crystal suspended in the heart of the ring (cx, 43, cz)
  for (let dy = -11; dy <= 11; dy += 1) {
    const f = Math.abs(dy) / 11;
    const r = Math.max(0.8, 5.2 * (1 - f * 0.86));
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= r * 1.25) {
          const isCore = f < 0.35 && Math.hypot(dx, dz) <= 2.4;
          const col = isCore ? PAL.EMERALD_CORE : f < 0.6 ? PAL.EMERALD_BRIGHT : PAL.EMERALD_DEEP;
          setV(g, cx + dx, 43 + dy, cz + dz, col, isCore ? 'emissive_rune' : 'glass');
        }
      }
    }
  }
  // Slender living tendrils holding the crystal vertically
  for (let y = 26; y <= 32; y += 1) {
    setV(g, cx, y, cz, PAL.LEAF_DEEP, 'foliage');
    setV(g, cx + 1, y, cz, PAL.BIRCH_MID, 'timber');
  }
  for (let y = 54; y <= 62; y += 1) {
    setV(g, cx, y, cz, PAL.LEAF_MID, 'foliage');
  }

  // 5. Carved pale-stone pact tablet at front base for the `text` port (x = 29..39, y = 7..21, z = 32..35)
  for (let y = 7; y <= 21; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      if (y === 21 && Math.abs(dx) >= 4) continue;
      const isGlyph = Math.abs(dx) <= 2 && (y === 12 || y === 15 || y === 18);
      setV(g, cx + dx, y, 33, isGlyph ? PAL.EMERALD_BRIGHT : PAL.STONE_PALE, isGlyph ? 'emissive_rune' : 'stone');
      setV(g, cx + dx, y, 32, PAL.STONE_MOSS, 'stone');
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
