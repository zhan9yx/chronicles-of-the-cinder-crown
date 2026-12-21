/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p6f_c8_chr_tidal_fishery_chime.js
 * Session 5 Phase 6 Standalone Hard-Voxel Prop Module:
 * `c8_chr_tidal_fishery_chime` - Tidal Fishery Copper-and-Shell Wind Chime Frame (潮汐渔汛铜贝风铃架).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_chr_tidal_fishery_chime';

const VS = 0.014;
const NX = 55;
const NY = 78;
const NZ = 43;
const CX = 27;
const CZ = 21;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (zero static blue water voxels)
const GRANITE_DARK = paint('ashlar', 0x52575c);
const LIMESTONE_SALT = paint('ashlar', 0x9fa39d);
const DRIFTWOOD_DARK = paint('timber', 0x45352a);
const DRIFTWOOD_WEATHERED = paint('timber', 0x766250);
const HEMP_ROPE = paint('timber', 0xb89c6c);
const BRONZE_WARM = paint('metal', 0xb87b3e);
const BRONZE_AGED = paint('metal', 0x78522d);
const VERDIGRIS_PATINA = paint('ashlar', 0x4d8274);
const CORAL_LACQUER = paint('glaze', 0xb84638);
const SHELL_NACRE = paint('plaster', 0xf0e8da);
const SHELL_ROSE = paint('plaster', 0xdcb4a4);
const SHELL_OCHRE = paint('plaster', 0xd6b67c);

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';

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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_STONE) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampShellDisc = (g, cx, cy, cz, r, fn, mat = MAT_STONE) => {
  const rr = Math.ceil(r);
  for (let dy = -rr; dy <= rr; dy += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dy * 1.05) <= r) {
        const fluted = Math.abs(dx) % 2 === 0;
        pSet(g, cx + dx, cy + dy, cz, fluted ? fn : SHELL_NACRE, mat);
        pSet(g, cx + dx, cy + dy, cz + 1, SHELL_NACRE, mat);
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '潮汐渔汛铜贝风铃架',
  nameEn: 'Tidal Fishery Copper-and-Shell Wind Chime Frame',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c8_guild_commissions_and_chronicles',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '潮汐渔汛铜贝风铃架',
  nameEn: 'Tidal Fishery Copper-and-Shell Wind Chime Frame',
  lore: '沿海渔业行会立于码头与灯塔下的潮汐渔汛铜贝风铃架。风化石基座嵌铜绿锚铁，双柱漂流木牌坊饰珊瑚朱漆潮标与船肋弧梁，檐下悬挂青铜与珍珠母贝风铃串，随海风鸣响报汛。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c8_guild_commissions_and_chronicles',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['chronicle', 'sound']),
  tags: Object.freeze([
    'prop',
    'guild_chronicle',
    'wind_chime',
    'coastal',
    'bronze',
    'shell',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'copper_shell_chime_cluster',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.14,
    cycleSeconds: 2.8,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c8_chr_tidal_fishery_chime_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"control_chime_cluster","kind":"control","socket":"sock_c8_chr_tidal_fishery_chime_front","node":"copper_shell_chime_cluster","at":[-0.007,0.644,-0.007]}),
    Object.freeze({"id":"inspect_tide_plaque","kind":"clue","socket":"sock_c8_chr_tidal_fishery_chime_front","at":[-0.007,0.196,0.049]}),
  ]),
});

function buildTidalChimeGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Weathered Coastal Granite & Salt-Limestone Stepped Plinth grounded at y = 0..6
  pBox(g, 4, 0, 10, 50, 2, 32, GRANITE_DARK, MAT_STONE);
  pBox(g, 6, 3, 12, 48, 5, 30, LIMESTONE_SALT, MAT_STONE);
  // Verdigris-bronze anchor corner shoes securing posts to plinth
  for (const px of [11, 43]) {
    pBox(g, px - 4, 5, CZ - 4, px + 4, 8, CZ + 4, (x, y, z) => ((y === 7) ? VERDIGRIS_PATINA(x, y, z) : BRONZE_AGED(x, y, z)), MAT_METAL);
    // Coiled hemp mooring rope wrapped around base of each upright
    stampDisc(g, px, 9, CZ, 4.2, HEMP_ROPE, MAT_WOOD);
    stampDisc(g, px, 10, CZ, 3.9, HEMP_ROPE, MAT_WOOD);
  }

  // 2. Twin Driftwood & Tarred-Oak Uprights (x = 9..13 & x = 41..45, y = 6..65)
  for (const px of [11, 43]) {
    pBox(g, px - 2, 6, CZ - 2, px + 2, 65, CZ + 2, (x, y, z) => {
      if (y === 24 || y === 44 || y === 60) return BRONZE_WARM(x, y, z);
      if (y === 25 || y === 45) return VERDIGRIS_PATINA(x, y, z);
      return ((y + x) % 5 === 0) ? DRIFTWOOD_DARK(x, y, z) : DRIFTWOOD_WEATHERED(x, y, z);
    }, MAT_WOOD);
    // Coral-red lacquer tide-marker gauge bars along inner pillar faces
    const innerX = px < CX ? px + 3 : px - 3;
    for (let y = 20; y <= 52; y += 6) {
      pBox(g, innerX, y, CZ - 1, innerX, y + 2, CZ + 1, CORAL_LACQUER, MAT_STONE);
    }
    // Fore-and-aft timber knee braces into stone plinth
    pBox(g, px - 1, 6, CZ - 7, px + 1, 9, CZ - 3, DRIFTWOOD_DARK, MAT_WOOD);
    pBox(g, px - 1, 6, CZ + 3, px + 1, 9, CZ + 7, DRIFTWOOD_DARK, MAT_WOOD);
  }

  // 3. Lower Tide-Almanac Chronicle Plaque & Timber Tie-Rail (y = 11..19)
  pBox(g, 13, 12, CZ - 1, 41, 15, CZ + 1, DRIFTWOOD_DARK, MAT_WOOD);
  pBox(g, 19, 10, CZ - 2, 35, 19, CZ + 2, DRIFTWOOD_WEATHERED, MAT_WOOD);
  pBox(g, 20, 11, CZ + 2, 34, 18, CZ + 3, SHELL_OCHRE, MAT_STONE);
  pBox(g, 21, 13, CZ + 3, 33, 14, CZ + 3, CORAL_LACQUER, MAT_STONE);
  pBox(g, 22, 16, CZ + 3, 32, 16, CZ + 3, BRONZE_AGED, MAT_METAL);

  // 4. Curved Ship-Rib Crossbar Beam with Upturned Eaves (y = 63..71)
  for (let x = 3; x <= 51; x += 1) {
    const dist = Math.abs(x - CX) / 24;
    const archY = Math.round(64 + dist * dist * 5.2);
    const fn = (xx, yy, zz) => {
      if (yy === archY + 3) return VERDIGRIS_PATINA(xx, yy, zz);
      if (xx <= 6 || xx >= 48) return BRONZE_WARM(xx, yy, zz);
      return DRIFTWOOD_DARK(xx, yy, zz);
    };
    pBox(g, x, archY, CZ - 3, x, archY + 3, CZ + 3, fn, (x <= 6 || x >= 48) ? MAT_METAL : MAT_WOOD);
  }
  // Secondary lower bronze chime-hanging rod (y = 59..60)
  pBox(g, 13, 59, CZ, 41, 60, CZ, BRONZE_WARM, MAT_METAL);
  for (const sx of [17, 27, 37]) {
    pBox(g, sx, 61, CZ, sx, 64, CZ, HEMP_ROPE, MAT_WOOD);
  }

  // 5. Top Carved Bronze Compass-Fish Finial (y = 68..77)
  pBox(g, CX - 1, 68, CZ - 1, CX + 1, 71, CZ + 1, BRONZE_AGED, MAT_METAL);
  pBox(g, CX - 6, 72, CZ - 1, CX + 6, 75, CZ + 1, (x, y, z) => ((y === 74) ? BRONZE_WARM(x, y, z) : VERDIGRIS_PATINA(x, y, z)), MAT_METAL);
  pBox(g, CX - 9, 73, CZ, CX - 7, 76, CZ, BRONZE_WARM, MAT_METAL);
  pBox(g, CX + 7, 71, CZ, CX + 9, 77, CZ, BRONZE_WARM, MAT_METAL);
  pBox(g, CX - 2, 76, CZ, CX + 2, 77, CZ, CORAL_LACQUER, MAT_STONE);

  // 6. Flanking Static Bronze Chime Bells & Scallop Shells (x = 17 and x = 37)
  for (const sx of [17, 37]) {
    // Hemp suspension cord
    pBox(g, sx, 48, CZ, sx, 58, CZ, HEMP_ROPE, MAT_WOOD);
    // Fluted bronze fishing bell (y = 43..49)
    stampDisc(g, sx, 49, CZ, 2.2, BRONZE_AGED, MAT_METAL);
    stampDisc(g, sx, 47, CZ, 2.8, BRONZE_WARM, MAT_METAL);
    stampDisc(g, sx, 46, CZ, 3.0, BRONZE_WARM, MAT_METAL);
    stampDisc(g, sx, 45, CZ, 3.3, VERDIGRIS_PATINA, MAT_METAL);
    // Lower scallop shell ornament (y = 33..41)
    pBox(g, sx, 40, CZ, sx, 44, CZ, HEMP_ROPE, MAT_WOOD);
    stampShellDisc(g, sx, 36, CZ, 3.4, sx < CX ? SHELL_ROSE : SHELL_OCHRE, MAT_STONE);
  }

  return g;
}

function buildChimeClusterChild(lodStep) {
  // Central suspended bronze bell + tiered mother-of-pearl shells (13 x 30 x 9), placed at y = 29
  const g = new VoxelCraftGrid(13, 30, 9, { voxelSizeMeters: VS });
  const cx = 6;
  const cz = 4;

  // Top cord meeting hanging rod at y = 59 (29 + 30 = 59)
  pBox(g, cx, 23, cz, cx, 29, cz, HEMP_ROPE, MAT_WOOD);
  // Central main bronze tide-bell (y = 16..23)
  stampDisc(g, cx, 23, cz, 2.5, BRONZE_AGED, MAT_METAL);
  stampDisc(g, cx, 22, cz, 3.2, BRONZE_WARM, MAT_METAL);
  stampDisc(g, cx, 21, cz, 3.6, BRONZE_WARM, MAT_METAL);
  stampDisc(g, cx, 20, cz, 4.0, BRONZE_WARM, MAT_METAL);
  stampDisc(g, cx, 19, cz, 4.4, VERDIGRIS_PATINA, MAT_METAL);
  stampDisc(g, cx, 18, cz, 4.6, BRONZE_AGED, MAT_METAL);
  // Striker clapper & crimson lacquer bead
  pBox(g, cx, 12, cz, cx, 17, cz, HEMP_ROPE, MAT_WOOD);
  stampDisc(g, cx, 14, cz, 1.8, CORAL_LACQUER, MAT_STONE);
  // Large carved mother-of-pearl scallop wind-catcher (y = 1..11)
  stampShellDisc(g, cx, 6, cz, 4.6, SHELL_ROSE, MAT_STONE);
  pBox(g, cx - 1, 0, cz, cx + 1, 2, cz + 1, BRONZE_WARM, MAT_METAL);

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
    name: 'copper_shell_chime_cluster',
    position: { x: wx(CX), y: wy(29), z: wz(CZ) },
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

  const g = buildTidalChimeGrid();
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

  const children = [buildChimeClusterChild(lodStep)];

  const object3D = {
    craftTier: 'v3_mastercraft',
    userData: { craftTier: 'v3_mastercraft' },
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
    stats: (() => {
      let vc = 0;
      let dc = 0;
      const walk = (n) => {
        if (!n) return;
        if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
          vc += n.stats.vertexCount;
          dc += n.stats.drawCalls;
        } else {
          for (const buf of n.buffers || []) {
            const p = buf?.positions || buf?.geometry?.attributes?.position?.array;
            vc += p ? Math.floor(p.length / 3) : 0;
            dc += 1;
          }
        }
        for (const c of n.children || []) walk(c);
      };
      walk(object3D);
      return { voxelSizeMeters: VS * lodStep, vertexCount: vc, drawCalls: dc };
    })(),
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
