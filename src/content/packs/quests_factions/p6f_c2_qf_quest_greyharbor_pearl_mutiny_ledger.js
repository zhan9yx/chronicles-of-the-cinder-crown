/**
 * @file src/content/packs/quests_factions/p6f_c2_qf_quest_greyharbor_pearl_mutiny_ledger.js
 * Phase 6 Standalone Deterministic Hard-Voxel Quest Story Prop Module:
 * `c2_qf_quest_greyharbor_pearl_mutiny_ledger` - Greyharbor Pearl Mutiny Brass-Locked Ship Logbook & Compass
 * (灰港珍珠哗变航海铜锁日志簿与指南针).
 *
 * Pure hard-voxel craft (salt-weathered teak chart plinth, dark-slate leather captain's logbook
 * bound with verdigris-bronze corners and brass clasp lock, inlaid pearl emblem, and open teak-and-brass
 * maritime compass box with upright lid; zero three imports, zero blue water voxels):
 *  - Weathered teak deck-chart tray grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Thick sea-stained leather ship logbook with verdigris-bronze corners, brass lock strap, and pearl crest.
 *  - Open octagonal maritime brass compass box with ivory compass rose and hinged lid.
 *  - Articulated oscillating compass needle (`mutiny_compass_needle`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_qf_quest_greyharbor_pearl_mutiny_ledger';

const VS = 0.008;
const NX = 59;
const NY = 34;
const NZ = 45;
const MID_X = 29.5;
const MID_Z = 22.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const TEAK_DECK = paint('timber', 0x6b4b32);
const TEAK_DARK = paint('timber', 0x47301f);
const LEATHER_CHARCOAL = paint('silk', 0x353b42);
const LEATHER_WORN = paint('silk', 0x4b525a);
const BRONZE_VERDIGRIS = paint('metal', 0x528070);
const BRASS_BRIGHT = paint('metal', 0xe2b64e);
const BRASS_AGED = paint('metal', 0xa27b2c);
const COPPER_RIVET = paint('metal', 0xc06c3c);
const PAGE_SALTED = paint('plaster', 0xeadfc4);
const PAGE_AGED = paint('plaster', 0xd2c29c);
const PEARL_IVORY = paint('glaze', 0xf4f0e4);
const WAX_CRIMSON = paint('glaze', 0xae282a);
const IRON_PIN = paint('metal', 0x2d3238);

const MAT_WOOD = 'wood';
const MAT_CLOTH = 'cloth';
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

const stampRing = (g, cx, y, cz, rOuter, rInner, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(rOuter);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOuter && d >= rInner) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampSphere = (g, cx, cy, cz, r, fn, mat = MAT_STONE) => {
  const rr = Math.ceil(r);
  for (let dy = -rr; dy <= rr; dy += 1) {
    for (let dz = -rr; dz <= rr; dz += 1) {
      for (let dx = -rr; dx <= rr; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= r) {
          pSet(g, cx + dx, cy + dy, cz + dz, fn, mat);
        }
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '灰港珍珠哗变航海铜锁日志簿与指南针',
  nameEn: 'Greyharbor Pearl Mutiny Brass-Locked Ship Logbook and Compass',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c2_quests_factions',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '灰港珍珠哗变航海铜锁日志簿与指南针',
  nameEn: 'Greyharbor Pearl Mutiny Brass-Locked Ship Logbook and Compass',
  lore: '自灰港“珍珠号”失事沉船打捞的船长航海日志与罗盘匣。海风侵蚀的柚木托盘上，带铜绿包角与黄铜扣锁的炭灰皮面日志中央嵌有一枚珍珠徽记，右侧敞开的八角铜罗盘中指针仍微颤指向灰港航道。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c2_quests_factions',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['quest', 'navigation']),
  tags: Object.freeze([
    'prop',
    'quest_item',
    'ship_logbook',
    'compass',
    'greyharbor',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'mutiny_compass_needle',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.34,
    cycleSeconds: 2.8,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c2_qf_quest_greyharbor_pearl_mutiny_ledger_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_mutiny_logbook","kind":"clue","socket":"sock_c2_qf_quest_greyharbor_pearl_mutiny_ledger_front","at":[-0.076,0.152,-0.004]}),
    Object.freeze({"id":"read_ship_compass","kind":"control","socket":"sock_c2_qf_quest_greyharbor_pearl_mutiny_ledger_front","node":"mutiny_compass_needle","at":[0.132,0.112,0.004]}),
  ]),
});

function buildMutinyLedgerGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Salt-Weathered Teak Chart-Box Plinth grounded cleanly at y = 0..5
  pBox(g, 3, 0, 4, 55, 1, 40, TEAK_DARK, MAT_WOOD);
  pBox(g, 2, 2, 3, 56, 4, 41, (x, y, z) =>
    (z % 6 === 0 ? TEAK_DARK(x, y, z) : TEAK_DECK(x, y, z)),
    MAT_WOOD,
  );
  // Brass corner binding straps on teak tray
  for (const [cx0, cx1] of [[2, 5], [53, 56]]) {
    for (const [cz0, cz1] of [[3, 6], [38, 41]]) {
      pBox(g, cx0, 2, cz0, cx1, 5, cz1, BRASS_AGED, MAT_METAL);
    }
  }

  // 2. Thick Sea-Stained Captain's Logbook on Left (x: 6..34, y: 5..18, z: 7..37)
  // Bottom & top heavy weathered leather covers
  for (const [y0, y1] of [[5, 6], [17, 18]]) {
    pBox(g, 6, y0, 7, 34, y1, 37, (x, y, z) => {
      if (x === 9 || x === 31 || z === 10 || z === 34) return LEATHER_WORN(x, y, z);
      return LEATHER_CHARCOAL(x, y, z);
    }, MAT_CLOTH);
  }
  // Ribbed leather spine on left edge (x: 5..7)
  pBox(g, 5, 5, 7, 7, 18, 37, (x, y, z) => {
    const isRib = z === 11 || z === 17 || z === 23 || z === 29 || z === 33;
    return isRib ? BRONZE_VERDIGRIS(x, y, z) : LEATHER_CHARCOAL(x, y, z);
  }, MAT_CLOTH);
  // Salt-wrinkled parchment page block (hollow interior for lean vertices)
  pBox(g, 8, 7, 8, 33, 16, 36, (x, y, z) => {
    if (x > 9 && x < 32 && z > 9 && z < 35) return null;
    return y % 2 === 0 ? PAGE_SALTED(x, y, z) : PAGE_AGED(x, y, z);
  }, MAT_CLOTH);

  // Tarnished verdigris-bronze corner protectors on top cover
  for (const [cx0, cx1] of [[6, 11], [29, 34]]) {
    for (const [cz0, cz1] of [[7, 12], [32, 37]]) {
      pBox(g, cx0, 17, cz0, cx1, 19, cz1, (x, y, z) => {
        if (Math.abs(x - (cx0 === 6 ? 6 : 34)) + Math.abs(z - (cz0 === 7 ? 7 : 37)) > 5) return null;
        return BRONZE_VERDIGRIS(x, y, z);
      }, MAT_METAL);
    }
  }
  // Inlaid luminous pearl emblem framed in brass & crimson wax on top cover (x = 20, z = 22)
  stampRing(g, 20, 19, 22, 4.6, 2.8, BRASS_BRIGHT, MAT_METAL);
  stampSphere(g, 20, 19.5, 22, 2.4, PEARL_IVORY, MAT_STONE);
  // Heavy brass lock clasp strap on fore-edge (x: 33..36, y: 7..18, z: 20..25)
  pBox(g, 33, 8, 20, 35, 18, 25, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 35, 11, 22, 36, 14, 23, IRON_PIN, MAT_METAL);
  pSet(g, 35, 9, 21, COPPER_RIVET, MAT_METAL);
  pSet(g, 35, 9, 24, COPPER_RIVET, MAT_METAL);

  // 3. Open Teak & Brass Maritime Ship's Compass Box on Right (center x = 46, z = 23, y: 5..14)
  pBox(g, 38, 5, 15, 54, 13, 31, (x, y, z) => {
    const d = Math.hypot(x - 46, z - 23);
    if (d < 6.4 && y >= 9) return null;
    if ((x <= 39 || x >= 53) && (z <= 16 || z >= 30)) return BRASS_AGED(x, y, z);
    return y === 13 ? BRASS_BRIGHT(x, y, z) : TEAK_DARK(x, y, z);
  }, MAT_WOOD);
  // Brass gimbal ring & ivory compass rose dial inside box (y: 10..13)
  stampDisc(g, 46, 10, 23, 6.2, PAGE_SALTED, MAT_STONE);
  stampRing(g, 46, 12, 23, 6.5, 5.4, BRASS_BRIGHT, MAT_METAL);
  // Cardinal compass ticks (N in crimson, E/S/W in charcoal)
  pSet(g, 46, 11, 18, WAX_CRIMSON, MAT_STONE);
  pSet(g, 46, 11, 28, IRON_PIN, MAT_METAL);
  pSet(g, 41, 11, 23, IRON_PIN, MAT_METAL);
  pSet(g, 51, 11, 23, IRON_PIN, MAT_METAL);
  pSet(g, 46, 11, 23, BRASS_BRIGHT, MAT_METAL);

  // Hinged upright open brass-trimmed compass box lid at rear (z = 14..15, y: 13..28)
  pBox(g, 38, 13, 14, 54, 28, 15, (x, y, z) => {
    if (x === 38 || x === 54 || y === 13 || y === 28) return BRASS_AGED(x, y, z);
    if (z === 15 && Math.hypot(x - 46, y - 21) <= 4.2) return BRASS_BRIGHT(x, y, z);
    return TEAK_DARK(x, y, z);
  }, MAT_WOOD);

  return g;
}

function buildCompassNeedleChild(lodStep) {
  // Local grid 3 x 3 x 11 rotating compass needle (crimson north tip + brass south tail)
  const g = new VoxelCraftGrid(3, 3, 11, { voxelSizeMeters: VS });
  pBox(g, 1, 1, 1, 1, 1, 5, WAX_CRIMSON, MAT_STONE);
  pBox(g, 1, 1, 6, 1, 1, 9, BRASS_AGED, MAT_METAL);
  pBox(g, 1, 1, 5, 1, 2, 5, BRASS_BRIGHT, MAT_METAL);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.02,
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
    name: 'mutiny_compass_needle',
    position: { x: wx(46), y: wy(11), z: wz(23) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}


function countMeshEvidence(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  const seen = new Set();
  function walk(n) {
    if (!n || typeof n !== 'object' || seen.has(n)) return;
    seen.add(n);
    if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
      vertexCount += n.stats.vertexCount;
      drawCalls += n.stats.drawCalls;
    } else if (Array.isArray(n.buffers)) {
      for (const b of n.buffers) {
        if (!b || typeof b !== 'object') continue;
        const vc = typeof b.vertexCount === 'number' && b.vertexCount > 0
          ? b.vertexCount
          : (b.positions?.length ? Math.floor(b.positions.length / 3)
            : (b.position?.length ? Math.floor(b.position.length / 3)
              : (b.geometry?.attributes?.position?.count || 0)));
        if (vc > 0) {
          vertexCount += vc;
          drawCalls += 1;
        }
      }
    }
    const pos = n.geometry?.attributes?.position;
    if (pos) {
      const cnt = typeof pos.count === 'number' && pos.count > 0
        ? pos.count
        : (pos.array?.length ? Math.floor(pos.array.length / (pos.itemSize || 3)) : 0);
      if (cnt > 0) {
        vertexCount += cnt;
        drawCalls += 1;
      }
    }
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  }
  walk(node);
  return { vertexCount, drawCalls };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : entryId;
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildMutinyLedgerGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildCompassNeedleChild(lodStep)];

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
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...countMeshEvidence(object3D) },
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
