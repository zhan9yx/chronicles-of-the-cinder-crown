/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p6f_c11_col_walnut_crank_grinder.js
 * Session 5 Phase 6 Standalone Hard-Voxel Prop Module:
 * `c11_col_walnut_crank_grinder` - Walnut Hand-Crank Copper-Hopper Bean Grinder (胡桃木手摇铜斗磨豆机).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_col_walnut_crank_grinder';

const VS = 0.009;
const NX = 38;
const NY = 54;
const NZ = 38;
const CX = 19;
const CZ = 19;
const MID = NX / 2;

const wx = (gx) => +((gx - MID) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID) * VS).toFixed(4);

// Immediate-evaluated surface paints
const WALNUT_DARK = paint('timber', 0x3e271a);
const WALNUT_MID = paint('timber', 0x623e28);
const WALNUT_TRIM = paint('timber', 0x82573a);
const OAK_DOVETAIL = paint('timber', 0xa67c52);
const CAST_IRON = paint('metal', 0x2b2f36);
const STEEL_SHAFT = paint('metal', 0x7f8894);
const COPPER_BRIGHT = paint('metal', 0xc97442);
const COPPER_AGED = paint('metal', 0x8f4e2a);
const BRASS_BRIGHT = paint('metal', 0xdcb34e);
const BRASS_AGED = paint('metal', 0x997428);
const BEAN_ESPRESSO = paint('ashlar', 0x321d12);
const BEAN_ROAST = paint('ashlar', 0x54321e);
const BEAN_CREMA = paint('ashlar', 0x7c4f2d);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';

const pSet = (g, x, y, z, fn, mat = MAT_WOOD) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_WOOD) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampRing = (g, cx, y, cz, rOut, rIn, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(rOut);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOut && d >= rIn) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '胡桃木手摇铜斗磨豆机',
  nameEn: 'Walnut Hand-Crank Copper-Hopper Bean Grinder',
  category: 'prop',
  domain: 'relics_artifacts',
  packId: 'pack_c11_music_arts_and_collectibles',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '胡桃木手摇铜斗磨豆机',
  nameEn: 'Walnut Hand-Crank Copper-Hopper Bean Grinder',
  lore: '手工榫卯胡桃木箱体配锻铁磨芯与锤纹红铜漏斗的复古手摇磨豆机。前设黄铜拉手接粉抽屉，顶斗盛满烘焙咖啡豆，S 形锻铁摇臂与胡桃木立柄顺滑可旋。',
  category: 'prop',
  domain: 'relics_artifacts',
  packId: 'pack_c11_music_arts_and_collectibles',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['collectible', 'craft']),
  tags: Object.freeze([
    'prop',
    'collectible',
    'grinder',
    'walnut',
    'copper',
    'coffee_mill',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'grinder_crank_arm',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.4,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"control_grinder_crank","kind":"control","socket":"c11_col_walnut_crank_grinder_sock_pedestal","node":"grinder_crank_arm","at":[0,0.387,0]}),
    Object.freeze({"id":"inspect_catch_drawer","kind":"clue","socket":"c11_col_walnut_crank_grinder_sock_pedestal","at":[0,0.099,0.117]}),
  ]),
});

function buildGrinderGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Stepped Molded Walnut Base Plinth grounded flush at y = 0..3
  pBox(g, 5, 0, 5, 33, 1, 33, WALNUT_DARK, MAT_WOOD);
  pBox(g, 6, 2, 6, 32, 3, 32, WALNUT_MID, MAT_WOOD);
  // Four recessed brass corner foot protectors at y = 0..2
  for (const [fx, fz] of [[5, 5], [32, 5], [5, 32], [32, 32]]) {
    pBox(g, fx, 0, fz, fx + 1, 2, fz + 1, BRASS_AGED, MAT_METAL);
  }

  // 2. Dovetailed Walnut Hopper Box Body (y = 4..23, x = 8..30, z = 8..30)
  pBox(g, 8, 4, 8, 30, 23, 30, (x, y, z) => {
    const isCorner = (x <= 9 || x >= 29) && (z <= 9 || z >= 29);
    if (isCorner && (y % 4 === 0 || y % 4 === 1)) return OAK_DOVETAIL(x, y, z);
    return ((x + z) % 5 === 0) ? WALNUT_DARK(x, y, z) : WALNUT_MID(x, y, z);
  }, MAT_WOOD);
  // Upper crown walnut molding cornice (y = 22..24)
  pBox(g, 6, 22, 6, 32, 23, 32, WALNUT_TRIM, MAT_WOOD);
  pBox(g, 7, 24, 7, 31, 24, 31, WALNUT_DARK, MAT_WOOD);

  // 3. Front Pull-Out Catch Drawer Face (+Z face at z = 30..32) with Turned Brass Pull Knob
  pBox(g, 11, 6, 30, 27, 17, 31, WALNUT_TRIM, MAT_WOOD);
  pBox(g, 12, 7, 31, 26, 16, 31, WALNUT_MID, MAT_WOOD);
  // Decorative brass keyhole/escutcheon plate & knob at z = 32..34
  pBox(g, 17, 10, 32, 21, 13, 32, BRASS_AGED, MAT_METAL);
  pBox(g, 18, 11, 33, 20, 12, 34, BRASS_BRIGHT, MAT_METAL);
  // Front vintage brass brand medallion on upper chest (y = 19..21)
  pBox(g, 15, 19, 31, 23, 21, 31, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 16, 20, 31, 22, 20, 31, COPPER_AGED, MAT_METAL);

  // 4. Cast-Iron Collar Plate & Rivets (y = 25..27)
  pBox(g, 9, 25, 9, 29, 26, 29, CAST_IRON, MAT_METAL);
  for (const [rx, rz] of [[11, 11], [27, 11], [11, 27], [27, 27]]) {
    pBox(g, rx, 26, rz, rx, 27, rz, BRASS_BRIGHT, MAT_METAL);
  }
  stampDisc(g, CX, 27, CZ, 8.2, CAST_IRON, MAT_METAL);

  // 5. Flared Hammered Copper Funnel Hopper (y = 28..38)
  for (let dy = 0; dy <= 10; dy += 1) {
    const t = dy / 10;
    const rOut = 6.2 + t * 5.6 + Math.sin(t * Math.PI) * 0.8;
    const rIn = Math.max(0, rOut - 1.5);
    const y = 28 + dy;
    const fn = (x, yy, z) => {
      if (dy === 10) return BRASS_BRIGHT(x, yy, z);
      if (dy === 0 || dy === 5) return COPPER_AGED(x, yy, z);
      return ((x + yy + z) % 4 === 0) ? COPPER_AGED(x, yy, z) : COPPER_BRIGHT(x, yy, z);
    };
    if (dy <= 1) stampDisc(g, CX, y, CZ, rOut, COPPER_AGED, MAT_METAL);
    else stampRing(g, CX, y, CZ, rOut, rIn, fn, MAT_METAL);
  }

  // 6. Sculpted Mound of Roasted Coffee Beans inside Hopper (y = 30..35)
  for (let y = 30; y <= 35; y += 1) {
    const r = 7.6 - (y - 30) * 0.85;
    stampDisc(g, CX, y, CZ, r, (x, yy, z) => {
      const h = (x * 13 + yy * 7 + z * 17) % 3;
      if (h === 0) return BEAN_ESPRESSO(x, yy, z);
      if (h === 1) return BEAN_ROAST(x, yy, z);
      return BEAN_CREMA(x, yy, z);
    }, MAT_STONE);
  }

  // 7. Central Steel Spindle & Forged-Iron Adjustment Nut (y = 34..43)
  for (let y = 34; y <= 43; y += 1) {
    stampDisc(g, CX, y, CZ, y === 39 || y === 40 ? 2.6 : 1.5, y >= 39 && y <= 40 ? BRASS_BRIGHT : STEEL_SHAFT, MAT_METAL);
  }
  // Crossbar iron bridge yoke anchoring the spindle across the hopper rim
  pBox(g, CX - 10, 38, CZ - 1, CX + 10, 39, CZ + 1, CAST_IRON, MAT_METAL);

  return g;
}

function buildCrankArmChild(lodStep) {
  // Local grid 29 x 12 x 9 centered at spindle (14, 0, 4) -> placed at { x: wx(CX), y: wy(43), z: wz(CZ) }
  const g = new VoxelCraftGrid(29, 12, 9, { voxelSizeMeters: VS });
  const cx = 14;
  const cz = 4;

  // Center spindle hub & brass finial cap nut (y = 0..3)
  stampDisc(g, cx, 0, cz, 2.5, CAST_IRON, MAT_METAL);
  stampDisc(g, cx, 1, cz, 2.4, CAST_IRON, MAT_METAL);
  stampDisc(g, cx, 2, cz, 2.0, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, cx, 3, cz, 1.3, BRASS_AGED, MAT_METAL);

  // S-curved forged-iron crank arm extending +X from x = 14 to x = 25
  for (let dx = 0; dx <= 11; dx += 1) {
    const t = dx / 11;
    const zOff = Math.round(Math.sin(t * Math.PI) * 1.6);
    const yOff = dx >= 8 ? 2 : 1;
    pBox(g, cx + dx, yOff - 1, cz + zOff - 1, cx + dx, yOff, cz + zOff + 1, CAST_IRON, MAT_METAL);
  }
  // Brass ferrule collar & turned walnut vertical grip handle at x = 25, y = 2..11
  const hx = 25;
  stampDisc(g, hx, 2, cz, 1.8, BRASS_BRIGHT, MAT_METAL);
  for (let dy = 3; dy <= 10; dy += 1) {
    const t = (dy - 3) / 7;
    const r = 1.6 + Math.sin(t * Math.PI) * 0.9;
    stampDisc(g, hx, dy, cz, r, dy % 3 === 0 ? WALNUT_DARK : WALNUT_MID, MAT_WOOD);
  }
  stampDisc(g, hx, 11, cz, 1.4, BRASS_BRIGHT, MAT_METAL);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'grinder_crank_arm',
    position: { x: wx(CX), y: wy(43), z: wz(CZ) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lodLevel >= 1 ? 2 : 1;

  const g = buildGrinderGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.90,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildCrankArmChild(lodStep)];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p6_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  return {
    id,
    entryId: id,
    lod: lodLevel,
    lodLevel,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...computeMeshStats(object3D) },
    ASSET_META,
    spec,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  ASSET_META,
  spec,
  atomicSpec,
  kineticParts,
  build,
};

function computeMeshStats(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  if (!node) return { vertexCount, drawCalls };
  if (node.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
    vertexCount += node.stats.vertexCount;
    drawCalls += node.stats.drawCalls;
  } else if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const pos = buf?.positions || buf?.geometry?.attributes?.position?.array;
      const vc = pos ? Math.floor(pos.length / 3) : 0;
      if (vc > 0) {
        vertexCount += vc;
        drawCalls += 1;
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const cs = computeMeshStats(child);
      vertexCount += cs.vertexCount;
      drawCalls += cs.drawCalls;
    }
  }
  return { vertexCount, drawCalls };
}
