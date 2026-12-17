/**
 * @file src/content/packs/cultures/concord_emerald_bough/p5r_ancient_bough_seed_lantern.js
 * Session 5 Phase 5 (Wave P5F34 / Seat neon03) standalone Relic V3.2 module:
 * `c3_eb_relic_ancient_bough_seed_lantern` (pack_c3_culture_concord_emerald_bough).
 *
 * Sculpted Mother-Tree Firstborn Seed Lantern
 * (`母树初生微光种核提灯` / `Mother-Tree Firstborn Seed Lantern`):
 * - Six-buttress root-molded living-heartwood pedestal base grounded strictly
 *   flush at y = 0 across both LOD0 and LOD1, carved with inter-buttress arches
 *   (`g.clear()`) and banded with a forged-mithril concord rune collar
 *   (`matte_voxel` + `metallic_forged` + `emissive_glow`).
 * - Hexagonal lantern cage of six gently spiraling living-heartwood ribs
 *   entwined with forged-mithril filigree, enclosing a hollowed chamber
 *   (`g.clear()`) glazed with six faceted crystal panes (`translucent_crystal`).
 * - Suspended emerald-gold dormant Mother-Tree seed core (`emissive_glow`,
 *   `kineticParts`: `dormant_seed_core`, `mode: 'oscillate'`) held by delicate
 *   mithril filaments beneath a tiered heartwood-and-mithril cupola, finial
 *   spire, and hollowed (`g.clear()`) arched mithril carrying bail.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_eb_relic_ancient_bough_seed_lantern';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_concord_emerald_bough';
export const VOXEL_SIZE = 0.015;

const VS = VOXEL_SIZE;
const GRID_W = 36;
const GRID_H = 52;
const GRID_D = 36;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '母树初生微光种核提灯',
  nameEn: 'Mother-Tree Firstborn Seed Lantern',
  category: 'relic',
  subCategory: 'concord_sacred_lantern',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({
    primary: 'living_heartwood_and_forged_mithril',
    accent: 'crystal_panes_and_emerald_gold_seed_core',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'concord', 'emerald_bough', 'lantern', 'seed_core', 'mithril']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.40, 0.72, 0.40]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.40, 0.72, 0.40]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'dormant_seed_core',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.315, 0]),
    amplitudeRad: 0.12,
    speedRadPerSec: 1.2,
    description: 'Gently swaying suspended emerald-gold dormant Mother-Tree seed core inside the lantern',
  }),
]);

/**
 * Helper predicate for a hexagonal cross-section centered at (0, 0).
 */
function hexRadius(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az, ax * 0.866 + az * 0.5);
}

/**
 * Sculpts the root-molded living-heartwood pedestal base grounded strictly
 * flush at y = 0..9 with six flared root buttresses, inter-buttress arches
 * (`g.clear()`), and a forged-mithril concord collar.
 */
function buildRootMoldedPedestalBase(g, pal) {
  const cx = 18;
  const cz = 18;

  // 1. Central hexagonal living-heartwood plinth & flared base (y = 0..9)
  for (let y = 0; y <= 9; y += 1) {
    const rLim = y <= 2 ? 11.2 : (y <= 5 ? 9.6 : (y <= 7 ? 8.4 : 9.4));
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const hr = hexRadius(dx, dz);
        if (hr > rLim) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isRim = hr >= rLim - 1.1;

        if (y === 8 || y === 9) {
          // Forged-mithril hexagonal collar ring with subtle emerald concord rune nodes
          const ang = Math.atan2(dz, dx);
          const isRune = y === 8 && isRim && Math.abs(Math.sin(ang * 3)) < 0.22;
          if (isRune) {
            g.set(gx, y, gz, pal.seedEmerald(gx, y, gz), 'emissive_glow');
          } else {
            const col = y === 9 ? pal.mithrilBright(gx, y, gz) : pal.mithrilMain(gx, y, gz);
            g.set(gx, y, gz, col, 'metallic_forged');
          }
        } else {
          let col = pal.woodMain(gx, y, gz);
          if (y === 0) col = pal.woodDark(gx, y, gz);
          else if (isRim && y >= 5) col = pal.woodLight(gx, y, gz);
          else if (isRim) col = pal.woodBark(gx, y, gz);
          g.set(gx, y, gz, col, 'matte_voxel');
        }
      }
    }
  }

  // 2. Carve six arched relief scallops around the lower base perimeter via g.clear() leaving 6 root feet at y = 0
  for (let i = 0; i < 6; i += 1) {
    const midAng = (i + 0.5) * (Math.PI / 3);
    const sx = Math.round(cx + Math.cos(midAng) * 9.5);
    const sz = Math.round(cz + Math.sin(midAng) * 9.5);
    for (let y = 0; y <= 2; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) <= (y === 2 ? 1.3 : 2.1)) {
            g.clear(sx + dx, y, sz + dz);
          }
        }
      }
    }
  }

  // 3. Six sculpted root buttresses climbing from y = 0..8 at the 6 hexagonal vertices
  for (let i = 0; i < 6; i += 1) {
    const ang = i * (Math.PI / 3);
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    for (let y = 0; y <= 8; y += 1) {
      const t = y / 8;
      const rad = 11.4 - t * 2.4;
      const bx = Math.round(cx + ux * rad);
      const bz = Math.round(cz + uz * rad);
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > 1) continue;
          const isFiligree = y === 4 && dx === 0 && dz === 0;
          if (isFiligree) {
            g.set(bx + dx, y, bz + dz, pal.mithrilBright(bx + dx, y, bz + dz), 'metallic_forged');
          } else {
            const col = y >= 6 ? pal.woodLight(bx + dx, y, bz + dz) : pal.woodBark(bx + dx, y, bz + dz);
            g.set(bx + dx, y, bz + dz, col, 'matte_voxel');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the hexagonal lantern cage (`y = 10..32`) with six clear faceted
 * crystal panes (`translucent_crystal`), hollowed central chamber (`g.clear()`),
 * six gently spiraling living-heartwood ribs entwined with forged-mithril
 * filigree, and the suspended emerald-gold dormant Mother-Tree seed core
 * (`emissive_glow`).
 */
function buildLanternCageAndDormantSeedCore(g, pal) {
  const cx = 18;
  const cz = 18;

  // 1. Faceted hexagonal translucent crystal lantern shell (y = 10..31), then hollow interior via g.clear()
  for (let y = 10; y <= 31; y += 1) {
    const t = (y - 10) / 21;
    // Graceful organic chalice swell peaking around mid-chamber (r ~ 8.9)
    const rOuter = 8.1 + Math.sin(t * Math.PI) * 1.15;
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const hr = hexRadius(dx, dz);
        if (hr > rOuter) continue;
        if (hr >= rOuter - 1.05) {
          const isEdge = y <= 11 || y >= 30;
          g.set(cx + dx, y, cz + dz, isEdge ? pal.glassRim(cx + dx, y, cz + dz) : pal.glassClear(cx + dx, y, cz + dz), 'translucent_crystal');
        }
      }
    }
  }

  // Hollow central chamber cleanly via g.clear() (y = 11..30)
  for (let y = 11; y <= 30; y += 1) {
    const t = (y - 10) / 21;
    const rInner = 6.9 + Math.sin(t * Math.PI) * 1.0;
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        if (hexRadius(dx, dz) <= rInner) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // 2. Six gently spiraling living-heartwood structural ribs entwined with forged-mithril filigree (y = 9..33)
  for (let i = 0; i < 6; i += 1) {
    const baseAng = i * (Math.PI / 3);
    for (let y = 9; y <= 33; y += 1) {
      const t = (y - 9) / 24;
      const twist = Math.sin(t * Math.PI) * 0.16;
      const ang = baseAng + twist;
      const rad = 8.9 + Math.sin(t * Math.PI) * 1.15;
      const rx = Math.round(cx + Math.cos(ang) * rad);
      const rz = Math.round(cz + Math.sin(ang) * rad);

      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > 1) continue;
          const gx = rx + dx;
          const gz = rz + dz;
          // Intertwined mithril vine-band wrapping every 5 voxels along each living-wood rib
          const isMithrilWrap = ((y + i * 2) % 5 === 0) || (dx === 0 && dz === 0 && y % 3 === 0);
          if (isMithrilWrap) {
            g.set(gx, y, gz, (y % 5 === 0) ? pal.mithrilBright(gx, y, gz) : pal.mithrilMain(gx, y, gz), 'metallic_forged');
          } else {
            const col = (dx === 0 && dz === 0) ? pal.woodLight(gx, y, gz) : pal.woodMain(gx, y, gz);
            g.set(gx, y, gz, col, 'matte_voxel');
          }
        }
      }
    }
  }

  // 3. Delicate forged-mithril vertical suspension filaments & equatorial cradle ring holding the seed core
  for (let y = 10; y <= 31; y += 1) {
    if (y >= 15 && y <= 27) continue;
    g.set(cx, y, cz, pal.mithrilBright(cx, y, cz), 'metallic_forged');
  }
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 4.0 && r <= 4.9) {
        g.set(cx + dx, 21, cz + dz, pal.mithrilBright(cx + dx, 21, cz + dz), 'metallic_forged');
      }
    }
  }

  // 4. Suspended Dormant Emerald-Gold Mother-Tree Seed Core (`emissive_glow`, y = 15..27)
  const seedCy = 21;
  for (let y = 15; y <= 27; y += 1) {
    const dy = (y - seedCy) / 6.2;
    const ady = Math.abs(dy);
    if (ady > 1.0) continue;
    // Teardrop/acorn primordial seed silhouette: plumper lower belly, pointed sprouting upper tip
    const taper = dy > 0 ? (1.0 - dy * 0.35) : (1.0 + dy * 0.12);
    const rLim = Math.max(0.7, 3.65 * Math.sqrt(Math.max(0, 1.0 - ady * ady)) * taper);

    const bound = Math.ceil(rLim) + 1;
    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rLim) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const ang = Math.atan2(dz, dx);
        const isGoldenVein = Math.abs(Math.sin(ang * 3 + y * 0.45)) > 0.78;

        if (r <= rLim * 0.48 || y >= 25) {
          g.set(gx, y, gz, pal.seedGoldCore(gx, y, gz), 'emissive_glow');
        } else if (isGoldenVein) {
          g.set(gx, y, gz, pal.seedGoldMid(gx, y, gz), 'emissive_glow');
        } else {
          g.set(gx, y, gz, pal.seedEmerald(gx, y, gz), 'emissive_glow');
        }
      }
    }
  }
}

/**
 * Sculpts the tiered living-heartwood & mithril cupola crown (`y = 32..39`),
 * botanical mithril finial spire (`y = 40..44`), and arched carrying bail
 * handle hollowed cleanly via `g.clear()` (`y = 34..49`).
 */
function buildCupolaCrownFinialAndBail(g, pal) {
  const cx = 18;
  const cz = 18;

  // 1. Tiered hexagonal living-wood & mithril lantern cupola roof (y = 32..39)
  for (let y = 32; y <= 39; y += 1) {
    const t = (y - 32) / 7;
    const rLim = y === 32 ? 10.2 : Math.max(2.2, 9.2 * (1.0 - t * 0.78));
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const hr = hexRadius(dx, dz);
        if (hr > rLim) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isRim = hr >= rLim - 1.1;

        if (y === 32 || y === 36 || y === 39 || (isRim && y % 2 === 0)) {
          const col = (y === 39 || isRim) ? pal.mithrilBright(gx, y, gz) : pal.mithrilMain(gx, y, gz);
          g.set(gx, y, gz, col, 'metallic_forged');
        } else {
          const col = isRim ? pal.woodLight(gx, y, gz) : pal.woodMain(gx, y, gz);
          g.set(gx, y, gz, col, 'matte_voxel');
        }
      }
    }
  }

  // 2. Slender forged-mithril botanical finial spire topped with glowing emerald dew-spark (y = 40..44)
  for (let y = 40; y <= 43; y += 1) {
    const r = y <= 41 ? 1.4 : 0.8;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        g.set(cx + dx, y, cz + dz, y >= 42 ? pal.mithrilBright(cx + dx, y, cz + dz) : pal.mithrilMain(cx + dx, y, cz + dz), 'metallic_forged');
      }
    }
  }
  g.set(cx, 44, cz, pal.seedGoldCore(cx, 44, cz), 'emissive_glow');

  // 3. Tall arched forged-mithril carrying bail handle spanning the cupola in the XY plane (y = 35..49)
  for (let y = 35; y <= 49; y += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const dy = (y - 35) / 14;
      const nx = dx / 9.2;
      const r = Math.hypot(nx, dy);
      if (r >= 0.86 && r <= 1.06) {
        const gx = cx + dx;
        const isWoodGrip = y >= 48 && Math.abs(dx) <= 3;
        if (isWoodGrip) {
          g.set(gx, y, cz, pal.woodLight(gx, y, cz), 'matte_voxel');
          g.set(gx, y, cz - 1, pal.woodMain(gx, y, cz - 1), 'matte_voxel');
          g.set(gx, y, cz + 1, pal.woodMain(gx, y, cz + 1), 'matte_voxel');
        } else {
          g.set(gx, y, cz, y >= 44 ? pal.mithrilBright(gx, y, cz) : pal.mithrilMain(gx, y, cz), 'metallic_forged');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    woodDark: paint('timber', 0x30291c),
    woodBark: paint('timber', 0x4d432c),
    woodMain: paint('timber', 0x6b5f3d),
    woodLight: paint('timber', 0x8f8256),

    mithrilMain: paint('metal', 0xaec4d4),
    mithrilBright: paint('metal', 0xe3f2fc),

    glassClear: paint('glaze', 0xdbf5eb),
    glassRim: paint('glaze', 0xaadbc9),

    seedEmerald: paint('glaze', 0x4df2a2),
    seedGoldMid: paint('glaze', 0xffe066),
    seedGoldCore: paint('glaze', 0xfff8c7),
  };

  // 1. Six-buttress root-molded living-heartwood pedestal base grounded flush at y = 0
  buildRootMoldedPedestalBase(g, pal);

  // 2. Hexagonal living-wood & mithril lantern cage, crystal panes & suspended seed core
  buildLanternCageAndDormantSeedCore(g, pal);

  // 3. Tiered cupola crown, mithril finial spire & arched carrying bail handle
  buildCupolaCrownFinialAndBail(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.1875, y: 0, z: -0.1875 }),
  max: Object.freeze({ x: 0.1875, y: 0.75, z: 0.1875 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_relic_seed_lantern',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '母树初生微光种核提灯',
  nameEn: 'Mother-Tree Firstborn Seed Lantern',
  lore: '六足盘根活木底座与秘银符文箍托起六棱交缠秘银活木灯笼，通透晶窗内以秘银丝悬置翠环初代母树休眠微光种核，翠金柔光自种核流转而出，顶冠饰秘银提梁。',
  category: 'relic',
  domain: 'concord_emerald_bough',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'concord', 'emerald_bough', 'lantern', 'seed_core', 'mithril']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 48000,
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
