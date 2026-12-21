/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_red_wine_braised_brisket.js
 * Session 5 Phase 4 - Wave P4F29 (Red Wine Braised Brisket).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c7_tav_red_wine_braised_brisket` (`pack_c7_tavern_feasts_brewing_crafts`):
 * - Deep oval burgundy-glazed stoneware gratin dish with twin side ear handles
 *   (`glazed_ceramic`) seated on a forged black-iron oval trivet
 *   (`metallic_forged`) grounded strictly flush at y = 0 across both LOD0 and LOD1.
 * - Filled with a rich glossy dark-claret red wine reduction
 *   (`translucent_crystal` + `glazed_ceramic`), five shingled fork-tender thick
 *   slices of dark braised beef brisket, wine-glazed pearl onions, caramelized
 *   baby carrots, a fresh thyme sprig, a forged brass serving spoon resting over
 *   the rim, and rising translucent steam wisps.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_red_wine_braised_brisket';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 38;
const GRID_D = 48;
const CX = 31;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红酒慢炖牛腩',
  nameEn: 'Red Wine Braised Brisket',
  category: 'small_prop',
  subCategory: 'culinary_tavern_entree',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'steaming_hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 4, style: 'oval_gratin_braise' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tavern', 'brisket', 'red_wine', 'braise', 'gratin_dish', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.21, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.21, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Builds the forged black-iron oval trivet with grounded feet and slatted
 * cross-bars flush at gy = 0..2 across both LOD0 and LOD1.
 */
function buildIronOvalTrivet(g, pal, isLod1) {
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      const ellOuter = (dx * dx) / (21.5 * 21.5) + (dz * dz) / (14.5 * 14.5);
      if (ellOuter > 1.0) continue;
      const ellInner = (dx * dx) / (19.0 * 19.0) + (dz * dz) / (12.0 * 12.0);
      const x = CX + dx;
      const z = CZ + dz;

      // Grounded iron trivet feet at 4 diagonal lobes + solid outer ring at gy = 0..1
      const isRing = ellInner >= 1.0;
      const isBar =
        Math.abs(dx) <= 1 ||
        Math.abs(dz) <= 1 ||
        (!isLod1 && (Math.abs(dx) === 10 || Math.abs(dx) === 11));

      if (isRing) {
        if (inBounds(x, 0, z)) g.set(x, 0, z, pal.ironDark(x, 0, z), 'metallic_forged');
        if (inBounds(x, 1, z)) g.set(x, 1, z, pal.ironDark(x, 1, z), 'metallic_forged');
        if (inBounds(x, 2, z)) g.set(x, 2, z, pal.ironHighlight(x, 2, z), 'metallic_forged');
      } else if (isBar) {
        if (inBounds(x, 1, z)) g.set(x, 1, z, pal.ironDark(x, 1, z), 'metallic_forged');
        if (inBounds(x, 2, z)) g.set(x, 2, z, pal.ironHighlight(x, 2, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Builds the deep oval burgundy-glazed stoneware gratin dish (`gy = 2..11`)
 * with cream glazed interior, subtly fluted outer walls, and twin sculpted
 * side ear handles.
 */
function buildBurgundyGratinDish(g, pal, isLod1) {
  for (let y = 2; y <= 11; y += 1) {
    const t = (y - 2) / 9;
    const rxOut = 19.4 + t * 2.8;
    const rzOut = 12.6 + t * 2.4;
    const rxIn = y <= 4 ? 0 : rxOut - 1.9;
    const rzIn = y <= 4 ? 0 : rzOut - 1.8;

    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const ellOut = (dx * dx) / (rxOut * rxOut) + (dz * dz) / (rzOut * rzOut);
        if (ellOut > 1.0) continue;
        const ellIn = rxIn > 0 ? (dx * dx) / (rxIn * rxIn) + (dz * dz) / (rzIn * rzIn) : 2.0;
        if (y > 4 && ellIn < 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (y <= 3) {
          g.set(x, y, z, pal.stonewareFoot(x, y, z), 'matte_voxel');
        } else if (y === 4) {
          g.set(x, y, z, pal.dishCream(x, y, z), 'glazed_ceramic');
        } else {
          const isInner = ellIn < 1.18;
          const isRimTop = y === 11;
          if (isRimTop) {
            g.set(x, y, z, pal.dishCream(x, y, z), 'glazed_ceramic');
          } else if (isInner) {
            g.set(x, y, z, pal.dishCream(x, y, z), 'glazed_ceramic');
          } else {
            const theta = Math.atan2(dz, dx);
            const flute = !isLod1 && Math.cos(theta * 28) > 0.25;
            const col = flute ? pal.burgundyLight(x, y, z) : pal.burgundyGlaze(x, y, z);
            g.set(x, y, z, col, 'glazed_ceramic');
          }
        }
      }
    }
  }

  // Twin sculpted oval ear handles at +/-X (`dx = +/-22..25`, `gy = 9..11`)
  for (const side of [-1, 1]) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const reach = 2.6 - Math.abs(dz) * 0.28;
      for (let dr = 0; dr <= Math.round(reach); dr += 1) {
        const x = CX + side * (22 + dr);
        const z = CZ + dz;
        for (let y = 9; y <= 11; y += 1) {
          if (y === 9 && dr >= 2) continue;
          if (!inBounds(x, y, z)) continue;
          const col = y === 11 ? pal.dishCream(x, y, z) : pal.burgundyGlaze(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Builds the glossy dark-claret wine reduction (`gy = 5..8`), five shingled
 * fork-tender thick slices of dark braised beef brisket (`gy = 8..14`), glazed
 * pearl onions, caramelized baby carrots, and fresh thyme sprig.
 */
function buildBraisedBrisketAndGarnish(g, pal, isLod1) {
  // Rich glossy dark-claret wine reduction filling the dish (`gy = 5..8`)
  for (let y = 5; y <= 8; y += 1) {
    const rx = 18.2 + (y - 5) * 0.35;
    const rz = 11.4 + (y - 5) * 0.3;
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const ell = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (ell > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        if (y === 8) {
          const isGlazeSheen = !isLod1 && ((dx * 17 + dz * 29) & 3) !== 0;
          g.set(
            x,
            y,
            z,
            isGlazeSheen ? pal.claretSheen(x, y, z) : pal.claretDeep(x, y, z),
            isGlazeSheen ? 'translucent_crystal' : 'glazed_ceramic',
          );
        } else {
          g.set(x, y, z, pal.claretDeep(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // Five overlapping thick angled slices of dark braised beef brisket (`gy = 8..14`)
  const slices = [
    { sx: CX - 11, sz: CZ - 1 },
    { sx: CX - 6, sz: CZ },
    { sx: CX - 1, sz: CZ - 1 },
    { sx: CX + 4, sz: CZ },
    { sx: CX + 9, sz: CZ - 1 },
  ];

  for (let idx = 0; idx < slices.length; idx += 1) {
    const sl = slices[idx];
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -2; dx <= 3; dx += 1) {
        // Organic tender brisket slice shape with slight tilt along +X
        const ell = (dx * dx) / (3.3 * 3.3) + (dz * dz) / (6.2 * 6.2);
        if (ell > 1.0) continue;
        const tiltY = Math.round((dx + 2) * 0.55);
        const topY = 12 + tiltY - (Math.abs(dz) > 4 ? 1 : 0);
        const x = sl.sx + dx;
        const z = sl.sz + dz;

        for (let y = 8; y <= topY; y += 1) {
          if (!inBounds(x, y, z)) continue;
          const isBarkEdge = dz <= -5 || dz >= 5 || y === topY;
          const isGlazeDrop = !isLod1 && y === topY && ((dx * 11 + dz * 23 + idx) & 3) === 0;
          const isCollagenLine = !isLod1 && y === 10 && Math.abs(dz) <= 3;

          if (isGlazeDrop) {
            g.set(x, y, z, pal.claretSheen(x, y, z), 'translucent_crystal');
          } else if (isBarkEdge) {
            g.set(x, y, z, pal.brisketBark(x, y, z), 'glazed_ceramic');
          } else if (isCollagenLine) {
            g.set(x, y, z, pal.brisketFat(x, y, z), 'glazed_ceramic');
          } else {
            g.set(x, y, z, pal.brisketMeat(x, y, z), 'matte_voxel');
          }
        }
      }
    }
  }

  // Six wine-glazed pearl onions nestled around the brisket (`gy = 8..11`)
  const onions = [
    [CX - 14, CZ + 5],
    [CX - 8, CZ - 8],
    [CX - 2, CZ + 8],
    [CX + 5, CZ - 8],
    [CX + 12, CZ - 5],
    [CX + 14, CZ + 3],
  ];
  for (const [ox, oz] of onions) {
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dy - 1, dz) > 1.55) continue;
          const x = ox + dx;
          const y = 8 + dy;
          const z = oz + dz;
          if (!inBounds(x, y, z)) continue;
          const col = dy === 2 ? pal.onionIvory(x, y, z) : pal.onionClaret(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Five caramelized honey-orange baby carrots tucked along the brisket flanks
  const carrots = [
    { cx: CX - 13, cz: CZ - 5, yaw: 0.35 },
    { cx: CX - 7, cz: CZ + 7, yaw: -0.22 },
    { cx: CX + 1, cz: CZ - 8, yaw: 0.18 },
    { cx: CX + 7, cz: CZ + 7, yaw: -0.45 },
    { cx: CX + 14, cz: CZ - 1, yaw: 0.75 },
  ];
  for (const c of carrots) {
    const cosY = Math.cos(c.yaw);
    const sinY = Math.sin(c.yaw);
    for (let s = -3; s <= 3; s += 1) {
      const rSec = s <= -2 ? 0.85 : 1.25 - (s + 3) * 0.08;
      for (let dy = 0; dy <= 2; dy += 1) {
        for (let w = -1; w <= 1; w += 1) {
          if (Math.hypot(dy - 1.0, w) > rSec) continue;
          const x = Math.round(c.cx + s * cosY - w * sinY);
          const y = 8 + dy;
          const z = Math.round(c.cz + s * sinY + w * cosY);
          if (!inBounds(x, y, z)) continue;
          const isStub = s === 3 && dy >= 1;
          g.set(
            x,
            y,
            z,
            isStub ? pal.thymeGreen(x, y, z) : pal.carrotGlaze(x, y, z),
            isStub ? 'matte_voxel' : 'glazed_ceramic',
          );
        }
      }
    }
  }

  // Fresh green thyme sprig draped across the brisket crown (`gy = 14..15`)
  const thymePts = [
    [CX - 5, 14, CZ - 2], [CX - 4, 14, CZ - 1], [CX - 3, 15, CZ - 1],
    [CX - 2, 15, CZ], [CX - 1, 15, CZ], [CX, 15, CZ + 1],
    [CX + 1, 15, CZ + 1], [CX + 2, 15, CZ + 2], [CX + 3, 14, CZ + 2],
    [CX - 2, 15, CZ - 2], [CX, 15, CZ - 1], [CX + 1, 15, CZ + 2],
  ];
  for (const [tx, ty, tz] of thymePts) {
    if (inBounds(tx, ty, tz)) {
      g.set(tx, ty, tz, pal.thymeGreen(tx, ty, tz), 'matte_voxel');
    }
  }
}

/**
 * Builds the forged brass serving spoon dipping into the right-front of the
 * gratin dish and resting over the rim (`gy = 8..16`, `metallic_forged`).
 */
function buildBrassServingSpoon(g, pal) {
  for (let s = 0; s <= 14; s += 1) {
    const sx = CX + 11 + Math.round(s * 0.72);
    const sz = CZ + 5 + Math.round(s * 0.56);
    const sy = 8 + Math.round(s * 0.45);
    const halfW = s <= 3 ? 2 : 1;
    for (let w = -halfW; w <= halfW; w += 1) {
      const x = sx;
      const z = sz + w;
      if (inBounds(x, sy, z)) {
        const col = s <= 2 ? pal.brassDark(x, sy, z) : pal.brassBright(x, sy, z);
        g.set(x, sy, z, col, 'metallic_forged');
      }
    }
  }
}

/**
 * Builds gentle rising translucent steam wisps curling up from the hot
 * wine-braised brisket (`translucent_crystal`, LOD0 only).
 */
function buildSteamWisps(g, pal, isLod1) {
  if (isLod1) return;
  const plumes = [
    { x0: CX - 7, z0: CZ - 1, yStart: 16, yEnd: 33, ampX: 1.9, ampZ: 1.4, phase: 0.4 },
    { x0: CX + 2, z0: CZ + 1, yStart: 16, yEnd: 31, ampX: 1.6, ampZ: 1.7, phase: 2.3 },
    { x0: CX + 9, z0: CZ - 2, yStart: 15, yEnd: 29, ampX: 1.5, ampZ: 1.3, phase: 4.4 },
  ];

  for (const p of plumes) {
    for (let y = p.yStart; y <= p.yEnd; y += 1) {
      const t = (y - p.yStart) / Math.max(1, p.yEnd - p.yStart);
      const wx = Math.round(p.x0 + Math.sin(t * Math.PI * 2.1 + p.phase) * p.ampX);
      const wz = Math.round(p.z0 + Math.cos(t * Math.PI * 1.8 + p.phase) * p.ampZ);
      if (inBounds(wx, y, wz)) {
        g.set(wx, y, wz, pal.steamWisp(wx, y, wz), 'translucent_crystal');
      }
      if (t > 0.25 && t < 0.78 && inBounds(wx + 1, y, wz)) {
        g.set(wx + 1, y, wz, pal.steamWisp(wx + 1, y, wz), 'translucent_crystal');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel === 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, {
    pivotX: CX,
    pivotY: 0,
    pivotZ: CZ,
    lodStep: isLod1 ? 2 : 1,
  });

  const pal = {
    ironDark: paint('metal', 0x26292e),
    ironHighlight: paint('metal', 0x3d424a),
    stonewareFoot: paint('plaster', 0xcab89c),
    dishCream: paint('glaze', 0xf0e7d6),
    burgundyGlaze: paint('glaze', 0x6e1d2a),
    burgundyLight: paint('glaze', 0x8c2938),
    claretDeep: paint('glaze', 0x3a1018),
    claretSheen: paint('glaze', 0x611c28),
    brisketMeat: paint('plaster', 0x5c2b1e),
    brisketBark: paint('glaze', 0x3b1812),
    brisketFat: paint('glaze', 0x9c6d56),
    onionIvory: paint('glaze', 0xe8d8dc),
    onionClaret: paint('glaze', 0x9c5c6c),
    carrotGlaze: paint('glaze', 0xde6c1e),
    thymeGreen: paint('silk', 0x426e32),
    brassDark: paint('metal', 0xb38432),
    brassBright: paint('metal', 0xddb24e),
    steamWisp: paint('glaze', 0xdfe9f0),
  };

  // 1. Forged black-iron oval trivet grounded at gy = 0..2
  buildIronOvalTrivet(g, pal, isLod1);

  // 2. Deep oval burgundy-glazed stoneware gratin dish with twin ear handles
  buildBurgundyGratinDish(g, pal, isLod1);

  // 3. Dark-claret wine reduction, braised brisket slices, pearl onions, baby carrots & thyme
  buildBraisedBrisketAndGarnish(g, pal, isLod1);

  // 4. Forged brass serving spoon
  buildBrassServingSpoon(g, pal);

  // 5. Rising translucent steam wisps
  buildSteamWisps(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.155, y: 0, z: -0.105 }),
  max: Object.freeze({ x: 0.160, y: 0.205, z: 0.105 }),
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
  name: '红酒慢炖牛腩',
  nameEn: 'Red Wine Braised Brisket',
  lore: '锻铁椭圆隔热架上端放着深口酒红釉双耳烤盘，盘内浓郁深红葡萄酒收汁泛着油亮光泽，叠放着五片炖至酥烂的厚切慢炖牛腩，旁衬酒渍珍珠洋葱、焦糖小胡萝卜与百里香枝，盘缘斜搭黄铜分餐勺，热气袅袅升腾。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tavern', 'brisket', 'red_wine', 'braise', 'feast']),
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
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged', 'translucent_crystal']),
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c7_tav_red_wine_braised_brisket_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 3.147,
    "floorY": 0.037,
    "rimY": 0.173,
    "innerBoundsM": {
      "min": [
        -0.11,
        0.037,
        -0.067
      ],
      "max": [
        0.11,
        0.173,
        0.067
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.173,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.057
    },
    "pourPort": {
      "localPos": [
        0.099,
        0.173,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.023
    }
  }),
]);
