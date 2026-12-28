/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p5r_trp_interfloor_beacon_save_pillar.js
 * Session 5 Phase 5 (Wave P5F18 / Seat neon03) standalone Relic V3.2 module:
 * `c11_trp_interfloor_beacon_save_pillar` (pack_c11_deepwell_traps_puzzles_and_camps).
 *
 * Sculpted Interfloor Waypoint Beacon Pillar
 * (`层间信标存柱` / `Interfloor Waypoint Beacon Pillar`):
 * - Two-tier octagonal dark basalt foundation plinth reinforced with forged
 *   bronze corner clamps grounded flush at y = 0 across both LOD0 and LOD1
 *   (`matte_voxel` + `metallic_forged`).
 * - Octagonal basalt waypoint shaft bound with bronze compression hoops,
 *   incised with glowing warm-gold expedition guild directional runes, and
 *   fitted with a front bronze touch-registration nameplate (`matte_voxel` +
 *   `metallic_forged` + `emissive_glow`).
 * - Crowning openwork forged-bronze lantern cage with hollowed window bays
 *   (`g.clear()`), housing a double-pointed warm-gold resonance crystal core
 *   and a bronze meridian ring beneath a tiered bronze compass spire
 *   (`metallic_forged` + `emissive_glow` + `translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'c11_trp_interfloor_beacon_save_pillar';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_deepwell_traps_puzzles_and_camps';
export const VOXEL_SIZE = 0.032;

const VS = VOXEL_SIZE;
const GRID_W = 44;
const GRID_H = 74;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '层间信标存柱',
  nameEn: 'Interfloor Waypoint Beacon Pillar',
  category: 'relic',
  subCategory: 'waypoint_beacon',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({ primary: 'dark_basalt', accent: 'forged_bronze_and_resonance_crystal' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'beacon', 'waypoint', 'save_pillar', 'deepwell', 'labyrinth']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.15, 2.30, 1.15]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.15, 2.30, 1.15]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'beacon_resonance_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 1.84, 0]),
    speedRadPerSec: 0.45,
    description: 'Slowly turning forged-bronze resonance meridian ring orbiting the crystal core',
  }),
]);

/**
 * Helper predicate for an octagonal cross-section centered at (0, 0).
 */
function inOctagon(dx, dz, halfSpan) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= halfSpan && az <= halfSpan && (ax + az) <= halfSpan * 1.44;
}

/**
 * Sculpts the two-tier octagonal dark basalt foundation plinth reinforced with
 * forged-bronze corner clamps grounded strictly flush at gy = 0..10.
 */
function buildOctagonalBasaltPlinth(g, pal) {
  const cx = 22;
  const cz = 22;

  for (let y = 0; y <= 10; y += 1) {
    const halfSpan = y <= 4 ? 15 : (y <= 8 ? 12 : 10);
    const octLim = halfSpan * 1.44;

    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        if (!inOctagon(dx, dz, halfSpan)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const ax = Math.abs(dx);
        const az = Math.abs(dz);

        const isOuterBevel = (ax + az) >= octLim - 1.2 || ax >= halfSpan - 0.8 || az >= halfSpan - 0.8;
        const isBronzeClamp =
          (y >= 1 && y <= 4 && ax >= halfSpan - 1 && az >= 5 && az <= 8) ||
          (y >= 1 && y <= 4 && az >= halfSpan - 1 && ax >= 5 && ax <= 8) ||
          (y === 9 && isOuterBevel);
        const isBaseRune = y === 10 && isOuterBevel && ((dx + dz) % 3 === 0);

        if (isBaseRune) {
          g.set(gx, y, gz, pal.runeGold(gx, y, gz), 'emissive_glow');
        } else if (isBronzeClamp) {
          g.set(gx, y, gz, y === 9 ? pal.bronzeBright(gx, y, gz) : pal.bronzeMain(gx, y, gz), 'metallic_forged');
        } else {
          const isSeam = (y === 4 || y === 8) && isOuterBevel;
          const col = y === 0
            ? pal.basaltDeep(gx, y, gz)
            : (isSeam ? pal.basaltSeam(gx, y, gz) : (isOuterBevel ? pal.basaltEdge(gx, y, gz) : pal.basaltMain(gx, y, gz)));
          g.set(gx, y, gz, col, 'stone');
        }
      }
    }
  }
}

/**
 * Sculpts the octagonal dark-basalt pillar shaft with bronze compression hoops,
 * glowing expedition guild waypoint runes, and the front bronze touch nameplate
 * (`gy = 11..46`).
 */
function buildOctagonalShaftAndNameplate(g, pal) {
  const cx = 22;
  const cz = 22;

  // 1. Octagonal basalt shaft (gy = 11..46)
  for (let y = 11; y <= 46; y += 1) {
    const isHoop = y === 17 || y === 18 || y === 41 || y === 42;
    const halfSpan = isHoop ? 8.1 : 7.4;
    const octLim = halfSpan * 1.44;

    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        if (!inOctagon(dx, dz, halfSpan)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const onSkin = ax >= halfSpan - 0.95 || az >= halfSpan - 0.95 || (ax + az) >= octLim - 1.1;

        if (isHoop && onSkin) {
          const isRivet = y === 18 || y === 42 ? ((ax + az) % 4 === 0) : false;
          g.set(gx, y, gz, isRivet ? pal.bronzeBright(gx, y, gz) : pal.bronzeMain(gx, y, gz), 'metallic_forged');
          continue;
        }

        // Glowing expedition guild waypoint chevron runes on -Z, -X, +X faces (gy = 21..38)
        const onSideCardinal =
          (dz <= -7 && ax <= 2) ||
          (dx <= -7 && az <= 2) ||
          (dx >= 7 && az <= 2);
        const runeCoord = dz <= -7 ? ax : az;
        const isWaypointRune =
          y >= 21 && y <= 38 &&
          onSideCardinal &&
          (((y - 21) % 6 === runeCoord) || (runeCoord === 0 && (y % 2 === 0)));

        if (isWaypointRune) {
          g.set(gx, y, gz, pal.runeGold(gx, y, gz), 'emissive_glow');
        } else {
          const isBlockLine = (y % 8 === 0) && onSkin;
          const col = isBlockLine
            ? pal.basaltSeam(gx, y, gz)
            : (onSkin && (ax + az) >= octLim - 1.0 ? pal.basaltEdge(gx, y, gz) : pal.basaltMain(gx, y, gz));
          g.set(gx, y, gz, col, 'ashlar');
        }
      }
    }
  }

  // 2. Front forged-bronze touch-registration nameplate with glowing guild compass sigil (z = cz+8..cz+9, gy = 23..35)
  for (let y = 23; y <= 35; y += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if ((y === 23 || y === 35) && Math.abs(dx) === 4) continue;
      const gx = cx + dx;
      const gz = cz + 8;
      const isBorder = y === 23 || y === 35 || Math.abs(dx) === 4;
      const isSigil = !isBorder && (
        (dx === 0 && y >= 25 && y <= 33) ||
        (y === 29 && Math.abs(dx) <= 2) ||
        (Math.abs(dx) === 1 && (y === 28 || y === 30))
      );

      if (isBorder) {
        g.set(gx, y, gz, pal.bronzeBright(gx, y, gz), 'metallic_forged');
        g.set(gx, y, gz + 1, pal.bronzeMain(gx, y, gz + 1), 'metallic_forged');
      } else if (isSigil) {
        g.set(gx, y, gz, pal.crystalCoreBright(gx, y, gz), 'emissive_glow');
        g.set(gx, y, gz + 1, pal.runeGold(gx, y, gz + 1), 'emissive_glow');
      } else {
        g.set(gx, y, gz, pal.bronzeDark(gx, y, gz), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the flared octagonal capital, openwork forged-bronze lantern cage
 * (hollowed via `g.clear()`), floating warm-gold resonance crystal core,
 * bronze meridian ring, and tiered bronze compass spire (`gy = 47..72`).
 */
function buildBronzeLanternAndCrystalCore(g, pal) {
  const cx = 22;
  const cz = 22;

  // 1. Flared basalt-and-bronze lantern cornice capital (gy = 47..50)
  for (let y = 47; y <= 50; y += 1) {
    const halfSpan = 8.0 + (y - 47) * 0.9;
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        if (!inOctagon(dx, dz, halfSpan)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isBronzeDeck = y >= 49;
        g.set(
          gx,
          y,
          gz,
          isBronzeDeck ? (y === 50 ? pal.bronzeBright(gx, y, gz) : pal.bronzeMain(gx, y, gz)) : pal.basaltEdge(gx, y, gz),
          isBronzeDeck ? 'metallic_forged' : 'ashlar',
        );
      }
    }
  }

  // 2. Openwork forged-bronze lantern cage with 8 hollowed window bays (gy = 51..64)
  const cageSpan = 9.2;
  const cageOct = cageSpan * 1.44;
  for (let y = 51; y <= 64; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        if (!inOctagon(dx, dz, cageSpan)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const onPerimeter = ax >= cageSpan - 1.1 || az >= cageSpan - 1.1 || (ax + az) >= cageOct - 1.2;

        if (!onPerimeter) {
          g.clear(gx, y, gz);
          continue;
        }

        // Eight corner mullions + upper Gothic arch transom ring at y = 63..64 + lower rail at y = 51
        const isCornerPost =
          (ax >= 8 && az >= 4 && az <= 6) ||
          (az >= 8 && ax >= 4 && ax <= 6);
        const isTopOrBottomRail = y === 51 || y >= 63;
        const isArchShoulder = y === 62 && (ax >= 7 || az >= 7) && (ax >= 3 && az >= 3);
        const isCrystalCornerPane = !isCornerPost && !isTopOrBottomRail && !isArchShoulder && (y === 52 || y === 61);

        if (isCornerPost || isTopOrBottomRail || isArchShoulder) {
          const col = (y === 64 || y === 51) ? pal.bronzeBright(gx, y, gz) : pal.bronzeMain(gx, y, gz);
          g.set(gx, y, gz, col, 'metallic_forged');
        } else if (isCrystalCornerPane) {
          g.set(gx, y, gz, pal.amberGlass(gx, y, gz), 'translucent_crystal');
        } else {
          // Open hollowed window bay revealing the suspended resonance crystal core
          g.clear(gx, y, gz);
        }
      }
    }
  }

  // 3. Suspended double-pointed octahedral warm-gold resonance crystal core (`emissive_glow`, gy = 53..62)
  const coreY = 57.5;
  for (let y = 53; y <= 62; y += 1) {
    const dy = Math.abs(y - coreY);
    const maxR = Math.max(0.6, 3.8 * (1 - dy / 4.9));
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const manhattan = Math.abs(dx) + Math.abs(dz);
        if (manhattan > maxR) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isHotHeart = dy <= 1.8 && manhattan <= 1.8;
        const col = isHotHeart ? pal.crystalCoreBright(gx, y, gz) : pal.runeGold(gx, y, gz);
        g.set(gx, y, gz, col, 'emissive_glow');
      }
    }
  }

  // Floating forged-bronze meridian resonance ring orbiting the crystal core (gy = 54..61)
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(ang) * 5.2);
    const rz = Math.round(cz + Math.sin(ang) * 5.2);
    g.set(rx, 57, rz, pal.bronzeBright(rx, 57, rz), 'metallic_forged');
  }

  // 4. Tiered octagonal bronze lantern roof & sharp expedition compass spire (gy = 65..72)
  for (let y = 65; y <= 70; y += 1) {
    const halfSpan = Math.max(1.2, 9.6 - (y - 65) * 1.65);
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        if (!inOctagon(dx, dz, halfSpan)) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isRib = dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz);
        g.set(gx, y, gz, isRib ? pal.bronzeBright(gx, y, gz) : pal.bronzeMain(gx, y, gz), 'metallic_forged');
      }
    }
  }
  // Compass spire finial tip (gy = 71..72)
  g.set(cx, 71, cz, pal.bronzeBright(cx, 71, cz), 'metallic_forged');
  g.set(cx, 72, cz, pal.bronzeBright(cx, 72, cz), 'metallic_forged');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS, materialKeys: ['stone'] });

  const pal = {
    basaltDeep: paint('ashlar', 0x24282e),
    basaltSeam: paint('ashlar', 0x2e333b),
    basaltMain: paint('ashlar', 0x3f4650),
    basaltEdge: paint('ashlar', 0x57606d),

    bronzeDark: paint('metal', 0x594225),
    bronzeMain: paint('metal', 0x916e3c),
    bronzeBright: paint('metal', 0xd6aa58),

    amberGlass: paint('glaze', 0xf2d085),
    runeGold: paint('glaze', 0xffa824),
    crystalCoreBright: paint('glaze', 0xfff0a8),
  };

  // 1. Two-tier octagonal basalt foundation plinth grounded flush at gy = 0
  buildOctagonalBasaltPlinth(g, pal);

  // 2. Octagonal basalt shaft with expedition runes & front bronze touch nameplate
  buildOctagonalShaftAndNameplate(g, pal);

  // 3. Openwork forged-bronze lantern cage, warm-gold crystal core & compass spire
  buildBronzeLanternAndCrystalCore(g, pal);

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
  min: Object.freeze({ x: -0.496, y: 0, z: -0.496 }),
  max: Object.freeze({ x: 0.496, y: 2.336, z: 0.496 }),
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
    tag: 'prop_relic_beacon',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '层间信标存柱',
  nameEn: 'Interfloor Waypoint Beacon Pillar',
  lore: '深井层间矗立的八角玄武岩远征信标存柱，柱身镌刻发光行会路标符文并嵌有青铜触碰铭牌，顶端镂空青铜灯笼内悬浮暖金共鸣晶核与缓转星环。',
  category: 'relic',
  domain: 'deepwell_traps_puzzles_and_camps',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'beacon', 'waypoint', 'save_pillar', 'deepwell', 'labyrinth']),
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
    sharedMaterialKeys: Object.freeze(['stone', 'ashlar', 'metallic_forged', 'emissive_glow', 'translucent_crystal']),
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
