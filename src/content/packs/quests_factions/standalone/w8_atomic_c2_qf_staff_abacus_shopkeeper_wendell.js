/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_staff_abacus_shopkeeper_wendell.js
 * Wave 12 (S2W8D-AN07) standalone micro-voxel prop:
 * `c2_qf_staff_abacus_shopkeeper_wendell` (Shopkeeper Wendell merchant counter workstation)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c2_qf_staff_abacus_shopkeeper_wendell';
export const ENTRY_ID = entryId;
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.024;
const DIM_X = 76;
const DIM_Y = 58;
const DIM_Z = 48;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'brass',
  'leather',
  'fabric',
  'glass',
  'iron',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'wendell_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 0.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
  }),
  Object.freeze({
    id: 'wendell_accounting_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: -0.78 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0.88, z: -0.18 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: -0.78 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wendell_counter',
      kind: 'counter',
      socket: 'wendell_counter',
      at: Object.freeze([0, 0.88, 0.25]),
    }),
    Object.freeze({
      id: 'wendell_accounting_station',
      kind: 'station',
      domain: 'accounting',
      socket: 'wendell_accounting_station',
      at: Object.freeze([-0.2, 0.88, -0.18]),
    }),
  ]),
});
export const ATOMIC_SPEC = atomicSpec;

export const spec = Object.freeze({
  id: entryId,
  name: '温德尔账房柜台',
  nameEn: 'Shopkeeper Wendell Abacus Merchant Counter',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['merchant', 'counter', 'abacus', 'scales', 'ledger', 'wendell']),
});

const PAL = Object.freeze({
  OAK_DARK: 0x4b311d,
  OAK_MID: 0x6f492b,
  OAK_LIGHT: 0x8f623c,
  OAK_TOP: 0xa17349,
  BRASS_DARK: 0x8c6926,
  BRASS_MID: 0xbe953c,
  BRASS_BRIGHT: 0xe4c162,
  IRON_BOX: 0x2c3036,
  IRON_RIM: 0x484e57,
  LEATHER_RED: 0x7b2b22,
  LEATHER_BROWN: 0x4f301d,
  LEATHER_GREEN: 0x2f533a,
  PAPER_CREAM: 0xe8dfc6,
  INK_GLASS: 0x252d36,
  FELT_GREEN: 0x2d5e3b,
});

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

  // 1. Oak teller desk counter (x = 8..67, z = 10..37, y = 0..35)
  for (let y = 0; y <= 34; y += 1) {
    for (let z = 10; z <= 37; z += 1) {
      for (let x = 8; x <= 67; x += 1) {
        const isBase = y <= 3;
        const isFrontWall = z >= 34;
        const isSideWall = x <= 11 || x >= 64;
        const isRearApron = z <= 13 && y >= 26;
        if (!isBase && !isFrontWall && !isSideWall && !isRearApron && y < 32) continue;

        const isPanelTrim = isFrontWall && (x % 14 === 0 || y === 10 || y === 28);
        const col = isBase
          ? PAL.OAK_DARK
          : isPanelTrim
            ? PAL.OAK_LIGHT
            : y >= 32
              ? PAL.OAK_TOP
              : PAL.OAK_MID;
        setV(g, x, y, z, col, 'timber');
      }
    }
  }
  // Overhanging tabletop slab (y = 35..36) with green baize teller blotter
  for (let z = 8; z <= 39; z += 1) {
    for (let x = 6; x <= 69; x += 1) {
      const isTrim = x === 6 || x === 69 || z === 8 || z === 39;
      setV(g, x, 35, z, isTrim ? PAL.OAK_DARK : PAL.OAK_TOP, 'timber');
      if (x >= 18 && x <= 44 && z >= 15 && z <= 31) {
        setV(g, x, 36, z, (x + z) % 2 === 0 ? PAL.FELT_GREEN : 0x265232, 'fabric');
      } else if (!isTrim) {
        setV(g, x, 36, z, PAL.OAK_LIGHT, 'timber');
      }
    }
  }

  // 2. Hardwood & brass-beaded abacus angled on green blotter (x = 19..35, z = 18..29, y = 37..40)
  for (let z = 18; z <= 29; z += 1) {
    for (let x = 19; x <= 35; x += 1) {
      const isFrame = x === 19 || x === 35 || z === 18 || z === 29 || z === 22;
      if (isFrame) {
        setV(g, x, 37, z, PAL.OAK_DARK, 'timber');
        setV(g, x, 38, z, PAL.OAK_MID, 'timber');
      } else if (x % 3 === 0) {
        setV(g, x, 37, z, PAL.BRASS_DARK, 'brass');
        if ((z + x) % 2 === 0) {
          setV(g, x, 38, z, PAL.BRASS_BRIGHT, 'brass');
        }
      }
    }
  }

  // 3. Tall brass balance scales (x = 52, z = 22, y = 37..55)
  for (let y = 37; y <= 54; y += 1) {
    const r = y <= 38 ? 4.2 : y === 54 ? 2.2 : 1.1;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          setV(g, 52 + dx, y, 22 + dz, y <= 38 ? PAL.BRASS_DARK : PAL.BRASS_BRIGHT, 'brass');
        }
      }
    }
  }
  // Balance crossbar & suspended brass pans
  for (let dx = -9; dx <= 9; dx += 1) {
    setV(g, 52 + dx, 52, 22, PAL.BRASS_BRIGHT, 'brass');
  }
  for (const side of [-1, 1]) {
    const px = 52 + side * 8;
    for (let y = 43; y <= 51; y += 1) {
      setV(g, px, y, 22, PAL.BRASS_DARK, 'brass');
    }
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= 3.1) {
          setV(g, px + dx, 42, 22 + dz, PAL.BRASS_MID, 'brass');
          if (Math.hypot(dx, dz) > 2.2) setV(g, px + dx, 43, 22 + dz, PAL.BRASS_BRIGHT, 'brass');
        }
      }
    }
  }

  // 4. Stacked leather account ledgers (left edge, x = 9..16, z = 14..32, y = 37..43)
  const books = [
    { y0: 37, y1: 39, col: PAL.LEATHER_BROWN },
    { y0: 40, y1: 41, col: PAL.LEATHER_RED },
    { y0: 42, y1: 43, col: PAL.LEATHER_GREEN },
  ];
  for (const bk of books) {
    for (let y = bk.y0; y <= bk.y1; y += 1) {
      for (let z = 14; z <= 31; z += 1) {
        for (let x = 9; x <= 16; x += 1) {
          const isPage = x >= 15 && y === bk.y0 + 1 && z > 15 && z < 30;
          setV(g, x, y, z, isPage ? PAL.PAPER_CREAM : bk.col, isPage ? 'fabric' : 'leather');
        }
      }
    }
  }

  // 5. Glass inkwell with brass lid beside blotter (x = 39, z = 16)
  for (let y = 37; y <= 39; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        setV(g, 39 + dx, y, 16 + dz, y === 39 ? PAL.BRASS_MID : PAL.INK_GLASS, y === 39 ? 'brass' : 'glass');
      }
    }
  }
  setV(g, 39, 40, 16, PAL.BRASS_BRIGHT, 'brass');

  // 6. Iron-strapped coin strongbox on counter right-front (x = 58..66, z = 27..35, y = 37..43)
  for (let y = 37; y <= 43; y += 1) {
    for (let z = 27; z <= 35; z += 1) {
      for (let x = 58; x <= 66; x += 1) {
        const isStrap = x === 58 || x === 66 || x === 62 || y === 37 || y === 43;
        const isLock = z === 35 && x === 62 && y === 40;
        setV(g, x, y, z, isLock ? PAL.BRASS_BRIGHT : isStrap ? PAL.IRON_RIM : PAL.IRON_BOX, isLock ? 'brass' : 'iron');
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
  ENTRY_ID,
  ASSET_ID,
  spec,
  interactionSockets,
  atomicSpec,
  ATOMIC_SPEC,
  build,
  buildVisual,
});
