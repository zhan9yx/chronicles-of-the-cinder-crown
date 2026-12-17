/**
 * @file src/content/packs/culinary_tableware/p4d_slate_frostserpent_sashimi_boat.js
 * Session 5 Phase 4 (Wave P4F21 / Seat neon02) standalone Culinary V3.2 module:
 * `c2_dish_slate_frostserpent_sashimi_boat` (pack_c2_culinary_tableware_feasts).
 *
 * Sculpted Slate Frostserpent Sashimi Boat (`青石板冰蛇刺身船` / `Slate Frostserpent Sashimi Boat`):
 * - Two transverse warm-cedar wooden support slats resting strictly flush at
 *   y = 0 (`matte_voxel`), cradling a long chiseled dark-charcoal slate boat
 *   platter with a sweeping curved prow.
 * - Basin packed with sparkling crushed translucent ice crystals (`translucent_crystal`),
 *   lined with serrated green shiso leaves and topped with fanned rows of
 *   translucent pale-ice-blue and pearly-white frostserpent sashimi slices.
 * - Garnished with a conical mound of freshly grated pale-green wasabi, pickled
 *   pink ginger curls, and a small black-glazed soy dipping saucer (`glazed_ceramic`)
 *   nestled at the stern deck.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_dish_slate_frostserpent_sashimi_boat';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 24;
const GRID_D = 36;
const CZ = 18;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '青石板冰蛇刺身船',
  nameEn: 'Slate Frostserpent Sashimi Boat',
  category: 'small_prop',
  subCategory: 'culinary_sashimi',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.060 }),
  serving: Object.freeze({ portions: 3, style: 'slate_sashimi_boat' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['sashimi', 'frostserpent', 'slate_boat', 'chilled', 'feast', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.10, 0.16]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.10, 0.16]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Half-width of the tapered slate boat hull along X (x = 6..58).
 */
function boatHalfWidth(x) {
  if (x < 6 || x > 58) return 0;
  if (x <= 14) {
    // Tapered stern
    const t = (x - 6) / 8;
    return 2.6 + Math.sin(t * Math.PI * 0.5) * 6.8;
  }
  if (x <= 42) {
    // Broad midship deck
    return 9.4 + Math.sin(((x - 14) / 28) * Math.PI) * 0.9;
  }
  // Sweeping pointed prow (x = 42..58)
  const t = (x - 42) / 16;
  return Math.max(0.8, 9.4 * Math.pow(1 - t, 1.35));
}

/**
 * Stamps the two cedar wooden support slats grounded strictly flush at gy = 0.
 */
function buildCedarSupportSlats(g, pal) {
  const slatXs = [
    [16, 19],
    [41, 44],
  ];
  for (const [x0, x1] of slatXs) {
    for (let y = 0; y <= 1; y += 1) {
      for (let z = 11; z <= 25; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const isEnd = z === 11 || z === 25;
          const col = isEnd
            ? pal.cedarDark(x, y, z)
            : (y === 1 ? pal.cedarWarm(x, y, z) : pal.cedarBase(x, y, z));
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Sculpts the long dark-charcoal slate boat platter with curved rising prow.
 */
function buildSlateBoatHull(g, pal, isLod1) {
  for (let x = 6; x <= 58; x += 1) {
    const hw = boatHalfWidth(x);
    if (hw <= 0) continue;

    // Sweeping sheer rise at prow (+X) and gentle lift at stern (-X)
    const prowLift = x > 44 ? Math.round(Math.pow((x - 44) / 14, 1.65) * 8.5) : 0;
    const sternLift = x < 12 ? Math.round(Math.pow((12 - x) / 6, 1.4) * 2.4) : 0;
    const floorY = 2 + prowLift + sternLift;
    const gunwaleY = floorY + (x > 52 ? 1 : 3);

    // Solid bottom floor (floorY..floorY+1)
    const floorSpan = Math.ceil(hw);
    for (let dz = -floorSpan; dz <= floorSpan; dz += 1) {
      const az = Math.abs(dz);
      if (az > hw) continue;
      const z = CZ + dz;
      for (let y = floorY; y <= floorY + 1; y += 1) {
        if (y === floorY && az > hw - 1.1 && x >= 10 && x <= 48) continue;
        const cleft = !isLod1 && ((x + z) % 7 === 0);
        const col = cleft ? pal.slateLight(x, y, z) : pal.slateBase(x, y, z);
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }

    // Gunwale sidewalls & curved prow beak
    for (let y = floorY + 2; y <= gunwaleY; y += 1) {
      const flare = (y - (floorY + 1)) * 0.35;
      const rOut = hw + flare;
      const rIn = x > 50 || x < 8 ? -1 : Math.max(0, rOut - 1.7);
      const span = Math.ceil(rOut) + 1;
      for (let dz = -span; dz <= span; dz += 1) {
        const az = Math.abs(dz);
        if (az > rOut || az < rIn) continue;
        const z = CZ + dz;
        const isRim = y === gunwaleY;
        const col = isRim ? pal.slateRim(x, y, z) : pal.slateDark(x, y, z);
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Fills the boat basin with crushed translucent ice crystals, shiso leaves,
 * fanned pale-ice-blue & pearly-white frostserpent sashimi slices, wasabi,
 * pickled pink ginger curls, and a small black-glazed soy dipping saucer.
 */
function buildIceSashimiAndGarnishes(g, pal, isLod1) {
  // 1. Bed of crushed translucent ice crystals across the boat basin (x = 18..48, gy = 4..6)
  for (let x = 18; x <= 48; x += 1) {
    const maxZ = Math.max(0, boatHalfWidth(x) - 1.6);
    const span = Math.floor(maxZ);
    for (let dz = -span; dz <= span; dz += 1) {
      const z = CZ + dz;
      const h = hash3(x, 4, z);
      const iceTopY = h > 0.72 ? 6 : (h > 0.25 ? 5 : 4);
      for (let y = 4; y <= iceTopY; y += 1) {
        const col = h > 0.75
          ? pal.iceBright(x, y, z)
          : (h < 0.3 ? pal.iceCyan(x, y, z) : pal.iceClear(x, y, z));
        setSafe(g, x, y, z, col, 'translucent_crystal');
      }
    }
  }

  // 2. Two serrated green shiso leaves laid across the ice bed (gy = 6)
  const shisoBeds = [
    { cx: 25, cz: CZ - 2, rx: 5.5, rz: 4.5 },
    { cx: 34, cz: CZ + 2, rx: 5.5, rz: 4.5 },
  ];
  for (const sb of shisoBeds) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const serrate = Math.sin((dx + dz) * 1.4) * 0.12;
        const d = Math.hypot(dx / sb.rx, dz / sb.rz) + serrate;
        if (d > 1.0) continue;
        const x = sb.cx + dx;
        const z = sb.cz + dz;
        const isVein = dz === 0 || (!isLod1 && Math.abs(dx - Math.abs(dz)) <= 0);
        const col = isVein ? pal.shisoVein(x, 6, z) : pal.shisoGreen(x, 6, z);
        setSafe(g, x, 6, z, col, 'matte_voxel');
      }
    }
  }

  // 3. Fanned translucent pale-ice-blue & pearly-white frostserpent sashimi slices (gy = 7..10)
  // Two fanned rows of 5 overlapping diagonal slices each
  const rows = [
    { zBase: CZ - 3, xStart: 20, count: 5, dzStep: 0.25 },
    { zBase: CZ + 3, xStart: 22, count: 5, dzStep: -0.2 },
  ];
  for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
    const row = rows[rIdx];
    for (let s = 0; s < row.count; s += 1) {
      const sx0 = row.xStart + s * 3.4;
      const sz0 = row.zBase + s * row.dzStep;
      // Each sashimi slice is a gently arched 5x3 translucent fillet tilted upward
      for (let u = 0; u <= 4; u += 1) {
        for (let v = -2; v <= 2; v += 1) {
          const x = Math.round(sx0 + u * 0.9 - v * 0.3);
          const z = Math.round(sz0 + v * 0.95 + u * 0.2);
          const y = 7 + Math.round(u * 0.55 + (1 - Math.abs(v) / 3) * 0.7);
          const isSkinEdge = v === (rIdx === 0 ? -2 : 2);
          const isFrostVein = !isLod1 && (u === 2 || (u + v) % 3 === 0);
          if (isSkinEdge) {
            setSafe(g, x, y, z, pal.serpentSkin(x, y, z), 'glazed_ceramic');
          } else {
            const col = isFrostVein
              ? pal.sashimiIceBlue(x, y, z)
              : (u >= 3 ? pal.sashimiPearl(x, y, z) : pal.sashimiPale(x, y, z));
            setSafe(g, x, y, z, col, 'translucent_crystal');
          }
        }
      }
    }
  }

  // 4. Conical mound of pale-green grated wasabi (x = 42, z = CZ - 3, gy = 6..9)
  const wx = 42;
  const wz = CZ - 3;
  for (let dy = 0; dy <= 3; dy += 1) {
    const r = 2.4 - dy * 0.6;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const x = wx + dx;
        const y = 6 + dy;
        const z = wz + dz;
        const col = dy >= 2 ? pal.wasabiLight(x, y, z) : pal.wasabiBase(x, y, z);
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 5. Pickled pink ginger curls rosette (x = 41, z = CZ + 3, gy = 6..8)
  const gx = 41;
  const gz = CZ + 3;
  for (let dy = 0; dy <= 2; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 2.8 - dy * 0.4) continue;
        const ang = Math.atan2(dz, dx);
        const curl = Math.sin(ang * 3 + r * 1.6 + dy) > -0.2;
        if (!curl && dy >= 1) continue;
        const x = gx + dx;
        const y = 6 + dy;
        const z = gz + dz;
        const col = dy === 2 || r > 1.8 ? pal.gingerTip(x, y, z) : pal.gingerPink(x, y, z);
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 6. Small black-glazed soy dipping saucer on the stern deck (x = 13, z = CZ, gy = 4..7)
  const dx0 = 13;
  const dz0 = CZ;
  for (let y = 4; y <= 6; y += 1) {
    const rOut = y === 4 ? 3.2 : (y === 5 ? 4.0 : 4.3);
    const rIn = y === 4 ? -1 : rOut - 1.2;
    const span = Math.ceil(rOut);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = dx0 + dx;
        const z = dz0 + dz;
        const col = y === 6 ? pal.saucerRim(x, y, z) : pal.saucerBlack(x, y, z);
        setSafe(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }
  // Dark glossy soy sauce pool inside saucer (gy = 5)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx, dz) > 2.9) continue;
      setSafe(g, dx0 + dx, 5, dz0 + dz, pal.soySauce(dx0 + dx, 5, dz0 + dz), 'translucent_crystal');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    cedarBase: paint('timber', 0xa66f42),
    cedarWarm: paint('timber', 0xc28753),
    cedarDark: paint('timber', 0x784c28),

    slateBase: paint('plaster', 0x2b313b),
    slateDark: paint('plaster', 0x1e232b),
    slateLight: paint('plaster', 0x3e4654),
    slateRim: paint('plaster', 0x4d5666),

    iceBright: paint('glaze', 0xf0faff),
    iceClear: paint('glaze', 0xccebf7),
    iceCyan: paint('glaze', 0x9cd8f0),

    shisoGreen: paint('silk', 0x2b7838),
    shisoVein: paint('silk', 0x4ca356),

    sashimiPearl: paint('glaze', 0xf2f9fc),
    sashimiPale: paint('glaze', 0xd6eef7),
    sashimiIceBlue: paint('glaze', 0x96d2ed),
    serpentSkin: paint('glaze', 0x2d688f),

    wasabiBase: paint('plaster', 0x7cb84b),
    wasabiLight: paint('plaster', 0xa3d973),

    gingerPink: paint('silk', 0xebadb6),
    gingerTip: paint('silk', 0xf7cfd5),

    saucerBlack: paint('glaze', 0x1c1e24),
    saucerRim: paint('glaze', 0x573f2c),
    soySauce: paint('glaze', 0x24100a),
  };

  // 1. Two cedar wooden support slats grounded strictly flush at gy = 0
  buildCedarSupportSlats(g, pal);

  // 2. Long dark-charcoal slate boat platter with sweeping curved prow
  buildSlateBoatHull(g, pal, isLod1);

  // 3. Crushed ice bed, shiso leaves, frostserpent sashimi, wasabi, ginger & soy saucer
  buildIceSashimiAndGarnishes(g, pal, isLod1);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.159, y: 0, z: -0.066 }),
  max: Object.freeze({ x: 0.159, y: 0.084, z: 0.066 }),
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
  name: '青石板冰蛇刺身船',
  nameEn: 'Slate Frostserpent Sashimi Boat',
  lore: '深炭色青石板雕成的翘首刺身长船架于两根雪松木条之上，船舱铺满晶莹碎冰与翠绿紫苏叶，扇形码放半透明淡冰蓝与珠白冰蛇刺身薄片，佐以浅绿现磨山葵、粉嫩醋姜卷与黑釉酱油小碟。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'sashimi', 'frostserpent', 'slate_boat', 'chilled']),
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
    declaredPrimitives: 3,
    maxVertices: 36000,
    declaredVertices: 16000,
    maxDrawCalls: 3,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'translucent_crystal', 'glazed_ceramic']),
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
