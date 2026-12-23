/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/standalone/w8_atomic_c4_sk_furn_embroidered_felt_wall_divan.js
 * Wave S2W8D-AN02 standalone mastercraft furnishing:
 * `c4_sk_furn_embroidered_felt_wall_divan` (狼图腾挂毯靠背羊毛软榻)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c4_sk_furn_embroidered_felt_wall_divan';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.02;
const RES_SCALE = 0.028 / VOXEL_SIZE_M; // 1.4x finer grid
const DIM_X = 118;
const DIM_Y = 102;
const DIM_Z = 66;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'fabric',
  'fur',
  'leather',
  'brass',
  'silk',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'divan_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.44, z: 0.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 0.96 }) }),
  }),
  Object.freeze({
    id: 'divan_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0.46, z: 0.05 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0, z: 0.96 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'divan_seat',
      kind: 'seat',
      socket: 'divan_seat',
      at: Object.freeze([0.25, 0.44, 0.25]),
    }),
    Object.freeze({
      id: 'divan_rest',
      kind: 'rest',
      socket: 'divan_rest',
      at: Object.freeze([-0.2, 0.46, 0.05]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '狼图腾挂毯靠背羊毛软榻',
  nameEn: 'Wolf-Totem Embroidered Felt Wall Divan',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['steppe', 'naadam', 'divan', 'wolf_totem', 'felt', 'tapestry', 'seat', 'rest']),
});

const PAL = Object.freeze({
  TIMBER_DARK: 0x4b2f1c,
  TIMBER_MID: 0x6c4529,
  TIMBER_LIGHT: 0x895c38,
  LEATHER_STRAP: 0x3b2416,
  BRASS_GOLD: 0xd0a742,
  CRIMSON_DEEP: 0x7b1e1e,
  CRIMSON_MID: 0xa62b26,
  GOLD_THREAD: 0xe3b848,
  FELT_CREAM: 0xe5d8bd,
  FELT_SLATE: 0x3c434d,
  WOLF_SILVER: 0xb7bdc4,
  WOLF_DARK: 0x4f5660,
  FUR_WARM: 0x8f7454,
  FUR_LIGHT: 0xc2ab8a,
});

function setV(g, x, y, z, color, mat) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rz = Math.round(z);
  const x0 = Math.floor(rx * RES_SCALE);
  const x1 = Math.max(x0, Math.floor((rx + 1) * RES_SCALE) - 1);
  const y0 = Math.floor(ry * RES_SCALE);
  const y1 = Math.max(y0, Math.floor((ry + 1) * RES_SCALE) - 1);
  const z0 = Math.floor(rz * RES_SCALE);
  const z1 = Math.max(z0, Math.floor((rz + 1) * RES_SCALE) - 1);
  for (let iz = z0; iz <= z1; iz += 1) {
    for (let iy = y0; iy <= y1; iy += 1) {
      for (let ix = x0; ix <= x1; ix += 1) {
        if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, color, mat);
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Low grounded nomad timber box divan base (x = 8..75, z = 12..40, y = 0..10)
  for (let y = 0; y <= 10; y += 1) {
    for (let z = 12; z <= 40; z += 1) {
      for (let x = 8; x <= 75; x += 1) {
        const isCorner = (x <= 12 || x >= 71) && (z <= 16 || z >= 36);
        const isFrame = y <= 1 || y >= 9 || x === 8 || x === 75 || z === 40;
        if (y === 0 && !isCorner && x > 14 && x < 69 && z > 16 && z < 36) continue;
        if (isCorner) {
          setV(g, x, y, z, y === 5 ? PAL.BRASS_GOLD : PAL.TIMBER_DARK, y === 5 ? 'brass' : 'timber');
        } else if (isFrame) {
          setV(g, x, y, z, y === 10 ? PAL.TIMBER_LIGHT : PAL.TIMBER_MID, 'timber');
        } else {
          setV(g, x, y, z, PAL.TIMBER_DARK, 'timber');
        }
      }
    }
  }

  // Side carved timber armrests (x = 8..11 and x = 72..75, y = 11..23)
  for (const ax of [8, 72]) {
    for (let y = 11; y <= 23; y += 1) {
      for (let z = 12; z <= 38; z += 1) {
        if (y >= 21 || z <= 15 || z >= 35 || (z % 6 === 0 && y <= 20)) {
          for (let dx = 0; dx <= 3; dx += 1) {
            setV(g, ax + dx, y, z, y === 23 ? PAL.TIMBER_LIGHT : PAL.TIMBER_MID, 'timber');
          }
        }
      }
    }
  }

  // 2. Crimson-gold embroidered wool mattress pad (x = 12..71, z = 14..39, y = 11..15)
  for (let y = 11; y <= 15; y += 1) {
    for (let z = 14; z <= 39; z += 1) {
      for (let x = 12; x <= 71; x += 1) {
        const isBorder = x <= 14 || x >= 69 || z <= 16 || z >= 37;
        const diamond = ((Math.abs((x - 42) % 12) + Math.abs((z - 26) % 12)) === 5);
        const col = isBorder ? PAL.GOLD_THREAD : diamond ? PAL.FELT_CREAM : (x + z) % 2 === 0 ? PAL.CRIMSON_MID : PAL.CRIMSON_DEEP;
        setV(g, x, y, z, col, diamond || isBorder ? 'silk' : 'fabric');
      }
    }
  }

  // Draped fur throw pelt diagonally across right-front seat edge
  for (let z = 24; z <= 42; z += 1) {
    for (let x = 44; x <= 68; x += 1) {
      const shift = Math.sin((z - 24) * 0.25) * 3;
      if (x < 44 + shift || x > 68 - Math.abs(shift) * 0.5) continue;
      const y = z <= 39 ? 16 : 16 - (z - 39) * 3;
      const col = (x + z) % 3 === 0 ? PAL.FUR_LIGHT : PAL.FUR_WARM;
      setV(g, x, Math.max(4, y), z, col, 'fur');
    }
  }

  // 3. Piled crimson-gold embroidered wool bolsters (2 side, 2 rear)
  const sideBolsters = [16, 67];
  for (const bx of sideBolsters) {
    for (let z = 17; z <= 35; z += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dy) <= 3.2) {
            const band = z === 20 || z === 32;
            const col = band ? PAL.GOLD_THREAD : z % 4 === 0 ? PAL.CRIMSON_DEEP : PAL.CRIMSON_MID;
            setV(g, bx + dx, 18 + dy, z, col, band ? 'silk' : 'fabric');
          }
        }
      }
    }
  }
  for (const rx of [28, 53]) {
    for (let dx = -9; dx <= 9; dx += 1) {
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          const d = Math.hypot(dx / 9.2, dy / 4.2, dz / 2.4);
          if (d <= 1.0) {
            const isGold = Math.abs(dx) === 5 || (Math.abs(dx) <= 1 && Math.abs(dy) <= 1);
            setV(g, rx + dx, 19 + dy, 17 + dz, isGold ? PAL.GOLD_THREAD : PAL.CRIMSON_MID, isGold ? 'silk' : 'fabric');
          }
        }
      }
    }
  }

  // 4. Tall carved-timber wolf-totem tapestry frame backing (x = 9..74, z = 6..12, y = 0..69)
  for (const px of [10, 73]) {
    for (let y = 0; y <= 67; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          setV(g, px + dx, y, 8 + dz, dx + dz > 0 ? PAL.TIMBER_LIGHT : PAL.TIMBER_DARK, 'timber');
        }
      }
    }
    // Carved brass top finial
    for (let y = 68; y <= 71; y += 1) {
      const r = y === 71 ? 1.0 : 2.3;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) <= r) setV(g, px + dx, y, 8 + dz, PAL.BRASS_GOLD, 'brass');
        }
      }
    }
  }

  // Top carved crossbar & brass hanging rings
  for (let x = 8; x <= 75; x += 1) {
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        setV(g, x, 61 + dy, 8 + dz, dy === 3 ? PAL.TIMBER_LIGHT : PAL.TIMBER_MID, 'timber');
      }
    }
    if (x >= 16 && x <= 67 && x % 6 === 0) {
      setV(g, x, 59, 9, PAL.BRASS_GOLD, 'brass');
      setV(g, x, 60, 9, PAL.BRASS_GOLD, 'brass');
    }
  }

  // 5. Felt tapestry banner with stylized geometric wolf-totem emblem (x = 15..68, y = 21..58, z = 9..10)
  for (let y = 21; y <= 58; y += 1) {
    for (let x = 15; x <= 68; x += 1) {
      const tx = x - 41.5;
      const ty = y - 40;
      const isOuter = x <= 17 || x >= 66 || y <= 23 || y >= 56;
      const isStepKey = (x === 19 || x === 64 || y === 25 || y === 54) && (x + y) % 2 === 0;
      // Geometric howling wolf head silhouette centered at (0, 0)
      const inWolfHead = Math.hypot(tx / 9.5, ty / 10.5) <= 1.0 && ty > -8;
      const inWolfEarL = tx >= -9 && tx <= -4 && ty >= 7 && ty <= 15 && Math.abs(tx + 6.5) <= (15 - ty) * 0.45;
      const inWolfEarR = tx >= 4 && tx <= 9 && ty >= 7 && ty <= 15 && Math.abs(tx - 6.5) <= (15 - ty) * 0.45;
      const inWolfSnout = Math.abs(tx) <= 4.2 && ty >= -10 && ty <= 1;
      const isEye = Math.abs(Math.abs(tx) - 4) <= 1 && Math.abs(ty - 3) <= 1;

      let col = PAL.FELT_SLATE;
      let mat = 'fabric';
      if (isOuter) {
        col = PAL.CRIMSON_DEEP;
      } else if (isStepKey) {
        col = PAL.GOLD_THREAD;
        mat = 'silk';
      } else if (isEye) {
        col = PAL.GOLD_THREAD;
        mat = 'silk';
      } else if (inWolfSnout) {
        col = PAL.FELT_CREAM;
      } else if (inWolfHead || inWolfEarL || inWolfEarR) {
        col = Math.abs(tx) < 2 && ty < 0 ? PAL.WOLF_DARK : PAL.WOLF_SILVER;
      } else if (Math.hypot(tx / 15, ty / 16) <= 1.0 && Math.hypot(tx / 13.5, ty / 14.5) >= 1.0) {
        col = PAL.GOLD_THREAD;
        mat = 'silk';
      }
      setV(g, x, y, 9, col, mat);
      setV(g, x, y, 10, isOuter ? PAL.CRIMSON_DEEP : col, mat);
    }
  }

  // Leather side straps & lower tapestry tassels
  for (const sx of [13, 70]) {
    for (let y = 26; y <= 54; y += 8) {
      setV(g, sx, y, 9, PAL.LEATHER_STRAP, 'leather');
      setV(g, sx + (sx < 40 ? 1 : -1), y, 9, PAL.LEATHER_STRAP, 'leather');
    }
  }
  for (let x = 16; x <= 67; x += 3) {
    for (let dy = 1; dy <= 3; dy += 1) {
      setV(g, x, 21 - dy, 10, dy === 3 ? PAL.GOLD_THREAD : PAL.CRIMSON_MID, 'silk');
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
