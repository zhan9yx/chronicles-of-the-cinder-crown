/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_peat_oak_aged_malt.js
 * Session 5 Phase 5 (Wave P5F13 / Seat neon03) standalone Culinary V3.2 module:
 * `c9_har_peat_oak_aged_malt` (pack_c9_rare_crops_orchards_and_crafts).
 *
 * Sculpted Peat-Smoked Charred Oak Malt
 * (`泥煤橡木酒` / `Peat-Smoked Charred Oak Malt`):
 * - Charred dark-oak rectangular tasting tray with forged-brass side handles
 *   and corner brackets grounded flush at y = 0 across both LOD0 and LOD1
 *   (`matte_voxel` + `metallic_forged`).
 * - Heavy-base faceted octagonal crystal whisky decanter holding deep
 *   bronze-amber aged malt, fitted with a hanging brass neck nameplate and a
 *   heavy brass-banded charred-oak stopper (`translucent_crystal` +
 *   `glazed_ceramic` + `metallic_forged` + `matte_voxel`).
 * - Two heavy-bottomed faceted crystal rocks tumblers poured with bronze-amber
 *   malt over large square crystal ice cubes (`translucent_crystal` +
 *   `glazed_ceramic`).
 * - Accompanied on the tray by charred-oak stave chips and peat-smoked golden
 *   barley ears (`matte_voxel`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_peat_oak_aged_malt';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 32;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '泥煤橡木酒',
  nameEn: 'Peat-Smoked Charred Oak Malt',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'cool', foodSurfaceY: 0.048 }),
  serving: Object.freeze({ portions: 2, style: 'charred_oak_whisky_flight_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['beverage', 'whisky', 'malt', 'decanter', 'rare_crops', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.18, 0.23]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.18, 0.23]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'decanter_oak_stopper',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.054, 0.162, 0]),
    minOffsetMeters: 0,
    maxOffsetMeters: 0.048,
    description: 'Heavy brass-banded charred-oak decanter stopper seated in the crystal neck',
  }),
]);

/**
 * Sculpts the charred dark-oak rectangular tasting tray with forged-brass
 * corner brackets and side bar handles grounded strictly flush at gy = 0..3.
 */
function buildCharredOakTray(g, pal) {
  const minX = 5;
  const maxX = 57;
  const minZ = 5;
  const maxZ = 41;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dxEdge = Math.min(x - minX, maxX - x);
      const dzEdge = Math.min(z - minZ, maxZ - z);
      if (dxEdge + dzEdge < 2) continue;

      const isRim = dxEdge <= 1 || dzEdge <= 1;
      const isCornerBrass = isRim && dxEdge <= 3 && dzEdge <= 3;

      // Grounded flat charred-oak underside (gy = 0)
      g.set(x, 0, z, pal.charDark(x, 0, z), 'matte_voxel');

      // Charred oak plank surface with toasted grain (gy = 1)
      const grain = (z % 6 === 0) || ((x + z * 3) % 11 === 0);
      g.set(x, 1, z, grain ? pal.charGrain(x, 1, z) : pal.charOak(x, 1, z), 'matte_voxel');

      // Raised mitered dark-oak tray rail & brass corner brackets (gy = 2)
      if (isRim) {
        g.set(
          x,
          2,
          z,
          isCornerBrass ? pal.brassMain(x, 2, z) : pal.charRim(x, 2, z),
          isCornerBrass ? 'metallic_forged' : 'matte_voxel',
        );
      }
    }
  }

  // Twin forged-brass side tray handles on -X and +X rails (gy = 2..4)
  for (const side of [-1, 1]) {
    const hx = side === -1 ? minX : maxX;
    for (let z = 18; z <= 28; z += 1) {
      const isPost = z === 18 || z === 28;
      if (isPost) {
        g.set(hx, 3, z, pal.brassMain(hx, 3, z), 'metallic_forged');
        g.set(hx, 4, z, pal.brassBright(hx, 4, z), 'metallic_forged');
      } else {
        g.set(hx, 4, z, pal.brassBright(hx, 4, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the heavy-base faceted octagonal crystal whisky decanter filled with
 * deep bronze-amber aged malt, hanging brass nameplate, and heavy charred-oak
 * stopper (`gy = 2..29`).
 */
function buildCrystalDecanter(g, pal) {
  const dx0 = 21;
  const dz0 = 21;

  // 1. Heavy faceted octagonal crystal base & main body (gy = 2..20)
  for (let y = 2; y <= 20; y += 1) {
    let halfSpan = 7.4;
    if (y >= 17) {
      // Tapered faceted crystal shoulder narrowing smoothly into neck
      halfSpan = 7.4 - (y - 16) * 1.15;
    }
    const octCut = halfSpan * 1.44;
    const innerSpan = halfSpan - 1.35;
    const innerOct = innerSpan * 1.44;

    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const inOuter = ax <= halfSpan && az <= halfSpan && (ax + az) <= octCut;
        if (!inOuter) continue;

        const gx = dx0 + dx;
        const gz = dz0 + dz;
        const isBase = y <= 4;
        const inInner = !isBase && y <= 18 && ax <= innerSpan && az <= innerSpan && (ax + az) <= innerOct;

        if (!inInner) {
          // Faceted crystal outer walls & thick heavy crystal bottom
          const isFacetEdge = (ax + az) >= octCut - 1.1 || ax >= halfSpan - 0.8 || az >= halfSpan - 0.8;
          const col = isBase
            ? pal.crystalBase(gx, y, gz)
            : (isFacetEdge ? pal.crystalFacet(gx, y, gz) : pal.crystalClear(gx, y, gz));
          g.set(gx, y, gz, col, 'translucent_crystal');
        } else if (y <= 15) {
          // Deep bronze-amber aged peat malt liquor (`glazed_ceramic`)
          const col = y === 15
            ? pal.maltAmberBright(gx, y, gz)
            : (y <= 7 ? pal.maltBronzeDeep(gx, y, gz) : pal.maltAmberRich(gx, y, gz));
          g.set(gx, y, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Crystal decanter neck & flared pouring lip (gy = 21..25)
  for (let y = 21; y <= 25; y += 1) {
    const rOut = y === 25 ? 3.4 : 2.6;
    const rIn = 1.4;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || (r < rIn && y < 25)) continue;
        const gx = dx0 + dx;
        const gz = dz0 + dz;
        if (y === 21 && r >= rOut - 0.85) {
          // Forged brass neck collar ring
          g.set(gx, y, gz, pal.brassMain(gx, y, gz), 'metallic_forged');
        } else {
          g.set(gx, y, gz, y === 25 ? pal.crystalFacet(gx, y, gz) : pal.crystalClear(gx, y, gz), 'translucent_crystal');
        }
      }
    }
  }

  // Hanging engraved brass decanter nameplate on front (+Z) face (gy = 14..17, z = dz0 + 8)
  for (let y = 14; y <= 17; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if ((y === 14 || y === 17) && Math.abs(dx) === 3) continue;
      const gx = dx0 + dx;
      const gz = dz0 + 8;
      const isBorder = y === 14 || y === 17 || Math.abs(dx) === 3;
      g.set(gx, y, gz, isBorder ? pal.brassBright(gx, y, gz) : pal.brassMain(gx, y, gz), 'metallic_forged');
    }
  }
  // Thin brass hanging chains up to neck collar
  for (let y = 18; y <= 20; y += 1) {
    const zChain = dz0 + 8 - (y - 17);
    g.set(dx0 - 2, y, zChain, pal.brassBright(dx0 - 2, y, zChain), 'metallic_forged');
    g.set(dx0 + 2, y, zChain, pal.brassBright(dx0 + 2, y, zChain), 'metallic_forged');
  }

  // 3. Heavy brass-banded charred-oak decanter stopper (gy = 26..29)
  for (let y = 26; y <= 29; y += 1) {
    const r = y === 26 ? 2.6 : (y === 29 ? 3.0 : 3.5);
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const gx = dx0 + dx;
        const gz = dz0 + dz;
        if (y === 26) {
          g.set(gx, y, gz, pal.brassBright(gx, y, gz), 'metallic_forged');
        } else {
          const isTopGrain = y === 29 && ((gx + gz) & 1) === 0;
          g.set(gx, y, gz, isTopGrain ? pal.charRim(gx, y, gz) : pal.stopperOak(gx, y, gz), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Sculpts two heavy-bottomed faceted crystal rocks tumblers poured with
 * bronze-amber malt over large square crystal ice cubes, plus charred oak
 * stave chips and peat-smoked golden barley ears.
 */
function buildTumblersAndPeatGarnish(g, pal) {
  // 1. Two heavy-bottomed faceted crystal rocks tumblers (gy = 2..11)
  const tumblers = [
    { cx: 43, cz: 15 },
    { cx: 45, cz: 29 },
  ];
  for (const tb of tumblers) {
    for (let y = 2; y <= 11; y += 1) {
      const rOut = 4.4 + (y - 2) * 0.08;
      const rIn = y <= 3 ? 0 : (rOut - 1.15);
      for (let dz = -6; dz <= 6; dz += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const r = Math.hypot(dx, dz);
          if (r > rOut) continue;
          const gx = tb.cx + dx;
          const gz = tb.cz + dz;
          if (r >= rIn) {
            const isRim = y === 11;
            const col = y <= 3
              ? pal.crystalBase(gx, y, gz)
              : (isRim ? pal.crystalFacet(gx, y, gz) : pal.crystalClear(gx, y, gz));
            g.set(gx, y, gz, col, 'translucent_crystal');
          } else if (y >= 4 && y <= 7) {
            // Bronze-amber single malt pour (`glazed_ceramic`)
            const col = y === 7 ? pal.maltAmberBright(gx, y, gz) : pal.maltAmberRich(gx, y, gz);
            g.set(gx, y, gz, col, 'glazed_ceramic');
          }
        }
      }
    }

    // Large square crystal ice cube nestled inside each tumbler (gy = 5..8)
    for (let y = 5; y <= 8; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const gx = tb.cx + dx;
          const gz = tb.cz + dz;
          const isEdge = Math.abs(dx) === 1 || Math.abs(dz) === 1 || y === 8;
          g.set(gx, y, gz, isEdge ? pal.iceBright(gx, y, gz) : pal.iceCore(gx, y, gz), 'translucent_crystal');
        }
      }
    }
  }

  // 2. Two charred dark-oak barrel stave smoking chips resting beside the decanter (gy = 2..3)
  for (let x = 31; x <= 37; x += 1) {
    for (let z = 28; z <= 31; z += 1) {
      const isCharEdge = x === 31 || x === 37 || z === 28;
      g.set(x, 2, z, isCharEdge ? pal.charDark(x, 2, z) : pal.stopperOak(x, 2, z), 'matte_voxel');
      if (x >= 32 && x <= 36 && z >= 29 && z <= 30) {
        g.set(x, 3, z, pal.charDark(x, 3, z), 'matte_voxel');
      }
    }
  }

  // 3. Two peat-smoked golden barley ears laid neatly along the front-left of the tray (gy = 2..3)
  for (const bz of [34, 36]) {
    // Slender smoked barley stalk (x = 11..28)
    for (let x = 11; x <= 28; x += 1) {
      g.set(x, 2, bz, pal.barleyStem(x, 2, bz), 'matte_voxel');
    }
    // Plump braided barley kernels (x = 20..28)
    for (let x = 20; x <= 28; x += 2) {
      g.set(x, 3, bz, pal.barleyGold(x, 3, bz), 'matte_voxel');
      g.set(x + 1, 2, bz - 1, pal.barleyToasted(x + 1, 2, bz - 1), 'matte_voxel');
      g.set(x + 1, 2, bz + 1, pal.barleyGold(x + 1, 2, bz + 1), 'matte_voxel');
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
    charDark: paint('timber', 0x241c17),
    charGrain: paint('timber', 0x33271f),
    charOak: paint('timber', 0x453428),
    charRim: paint('timber', 0x594333),
    stopperOak: paint('timber', 0x6b4b30),

    brassMain: paint('metal', 0xc29234),
    brassBright: paint('metal', 0xe8be58),

    crystalBase: paint('glaze', 0xcfdce6),
    crystalClear: paint('glaze', 0xe3eef5),
    crystalFacet: paint('glaze', 0xf7fbff),
    iceCore: paint('glaze', 0xd6eef7),
    iceBright: paint('glaze', 0xf2fbff),

    maltBronzeDeep: paint('glaze', 0x6e2d0c),
    maltAmberRich: paint('glaze', 0xa64d14),
    maltAmberBright: paint('glaze', 0xd67522),

    barleyStem: paint('timber', 0x997940),
    barleyGold: paint('plaster', 0xd9ae4c),
    barleyToasted: paint('plaster', 0xb0802e),
  };

  // 1. Charred dark-oak rectangular tasting tray with brass handles grounded at gy = 0
  buildCharredOakTray(g, pal);

  // 2. Heavy-base faceted crystal decanter with bronze-amber malt, brass tag & oak stopper
  buildCrystalDecanter(g, pal);

  // 3. Two heavy-bottomed crystal tumblers with ice cubes, charred oak chips & smoked barley ears
  buildTumblersAndPeatGarnish(g, pal);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.114 }),
  max: Object.freeze({ x: 0.162, y: 0.18, z: 0.114 }),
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
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '泥煤橡木酒',
  nameEn: 'Peat-Smoked Charred Oak Malt',
  lore: '铜柄焦化深橡木方盘上置重底棱面水晶醒酒瓶，满盛深古铜琥珀泥煤橡木威士忌并悬黄铜铭牌与重木塞，旁配两只盛有大冰块的矮厚水晶古典杯、焦黑橡木片与泥煤麦穗。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'beverage', 'whisky', 'malt', 'decanter', 'rare_crops']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'translucent_crystal', 'glazed_ceramic', 'metallic_forged']),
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
