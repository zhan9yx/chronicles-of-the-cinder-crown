/**
 * @file src/content/packs/culinary_tableware/p4d_tankard_copperanvil_peat_malt_ale.js
 * Session 5 Phase 4 (Wave P4F21 / Seat neon03) standalone Culinary V3.2 module:
 * `c2_dish_tankard_copperanvil_peat_malt_ale` (pack_c2_culinary_tableware_feasts).
 *
 * Sculpted Copperanvil Peat Malt Ale Tankard (`铜砧泥煤麦芽啤酒杯` / `Copperanvil Peat Malt Ale Tankard`):
 * - Iron-rimmed cleft-slate coaster grounded flush at y = 0 across both LOD0
 *   and LOD1 (`matte_voxel` + `metallic_forged`).
 * - Chunky dwarven riveted hammered-copper and oak-stave banded tankard with
 *   embossed anvil badge and heavy angular handle (`metallic_forged` +
 *   `matte_voxel`), filled with thick dark-amber peat-smoked ale
 *   (`translucent_crystal`) crowned by a billowing creamy-tan foam head
 *   overflowing down one flank.
 * - Paired beside the tankard with a small glazed stoneware bowl heaped with
 *   roasted barley nuts (`glazed_ceramic` + `matte_voxel`, grounded at y = 0).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_dish_tankard_copperanvil_peat_malt_ale';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 34;
const GRID_D = 42;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铜砧泥煤麦芽啤酒杯',
  nameEn: 'Copperanvil Peat Malt Ale Tankard',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'cool', foodSurfaceY: 0.168 }),
  serving: Object.freeze({ portions: 1, style: 'dwarven_tankard' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tankard', 'ale', 'dwarven', 'beverage', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.19, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.19, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Sculpts the iron-rimmed cleft-slate coaster grounded strictly flush at
 * gy = 0..1 beneath the dwarven tankard (`matte_voxel` + `metallic_forged`).
 */
function buildIronSlateCoaster(g, pal, isLod1) {
  const tx = 20;
  const tz = 21;
  for (let z = 7; z <= 35; z += 1) {
    for (let x = 6; x <= 34; x += 1) {
      const dx = x - tx;
      const dz = z - tz;
      const r = Math.hypot(dx, dz);
      if (r > 13.6) continue;
      const isIronRim = r >= 12.1;
      if (isIronRim) {
        g.set(x, 0, z, pal.ironDeep(x, 0, z), 'metallic_forged');
        g.set(x, 1, z, pal.ironMid(x, 1, z), 'metallic_forged');
        const isRivet = !isLod1 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && r >= 12.4 && r <= 13.2;
        if (isRivet) {
          g.set(x, 2, z, pal.ironBright(x, 2, z), 'metallic_forged');
        }
      } else {
        g.set(x, 0, z, pal.slateDeep(x, 0, z), 'matte_voxel');
        g.set(x, 1, z, pal.slateMain(x, 1, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the chunky dwarven riveted hammered-copper and oak-stave banded
 * tankard, heavy handle, embossed anvil badge, dark-amber peat-smoked ale,
 * and billowing overflowing creamy-tan foam head.
 */
function buildDwarvenTankard(g, pal, isLod1) {
  const tx = 20;
  const tz = 21;

  // 1. Barrel-staved tankard body with hammered copper hoops (gy = 2..25)
  for (let y = 2; y <= 25; y += 1) {
    const t = (y - 2) / 23;
    const swell = Math.sin(t * Math.PI) * 0.85;
    const taper = -t * 0.7;
    const isHoop = (y <= 5) || (y >= 12 && y <= 14) || (y >= 22);
    const rOut = 10.1 + swell + taper + (isHoop ? 0.35 : 0);
    const rIn = y <= 4 ? 0 : (8.1 + swell * 0.6 + taper);

    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const gx = tx + dx;
        const gz = tz + dz;

        if (r >= rIn) {
          const ang = Math.atan2(dz, dx);
          if (isHoop) {
            const isRivet = !isLod1 && (y === 4 || y === 13 || y === 23) && r >= rOut - 0.9 && Math.abs(Math.sin(ang * 5)) > 0.95;
            const col = isRivet
              ? pal.brassBright(gx, y, gz)
              : (y === 25 ? pal.copperBright(gx, y, gz) : (((gx + y + gz) % 4 === 0) ? pal.copperBright(gx, y, gz) : pal.copperMain(gx, y, gz)));
            g.set(gx, y, gz, col, 'metallic_forged');
          } else {
            // Vertical oak staves with subtle stave seams
            const staveBucket = Math.floor(((ang + Math.PI) / (2 * Math.PI)) * 14);
            const isSeam = !isLod1 && Math.abs(Math.sin(ang * 7)) < 0.11;
            const col = isSeam
              ? pal.oakSeam(gx, y, gz)
              : (staveBucket % 2 === 0 ? pal.oakMain(gx, y, gz) : pal.oakDark(gx, y, gz));
            g.set(gx, y, gz, col, 'matte_voxel');
          }
        } else if (y >= 5 && y <= 23) {
          // Thick dark-amber peat-smoked ale inside (`translucent_crystal`)
          const aleCol = y >= 22 ? pal.aleAmberRim(gx, y, gz) : pal.alePeatDeep(gx, y, gz);
          g.set(gx, y, gz, aleCol, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Embossed dwarven copper anvil badge on the front (+Z) flank (gy = 16..20)
  for (let y = 16; y <= 20; y += 1) {
    const xSpan = y === 19 || y === 20 ? 3 : (y === 16 ? 2 : 1);
    for (let dx = -xSpan; dx <= xSpan; dx += 1) {
      const gx = tx + dx;
      const gz = tz + 11;
      g.set(gx, y, gz, y >= 19 ? pal.brassBright(gx, y, gz) : pal.copperBright(gx, y, gz), 'metallic_forged');
    }
  }

  // 3. Heavy angular dwarven tankard handle on -X side (x = 4..10, gy = 6..21)
  for (let y = 6; y <= 21; y += 1) {
    const isBracket = y <= 8 || y >= 19;
    const xOuter = isBracket ? 7 : 5;
    const xInner = isBracket ? 10 : 7;
    for (let x = xOuter; x <= xInner; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dz) === 1 && !isBracket && x === xInner) continue;
        const gz = tz + dz;
        if (isBracket) {
          g.set(x, y, gz, pal.copperMain(x, y, gz), 'metallic_forged');
        } else {
          g.set(x, y, gz, x === xOuter ? pal.copperDeep(x, y, gz) : pal.oakDark(x, y, gz), x === xOuter ? 'metallic_forged' : 'matte_voxel');
        }
      }
    }
  }

  // 4. Billowing creamy-tan foam head crowning the ale (gy = 23..30)
  const foamPuffs = [
    { ox: 0, oz: 0, y0: 25.4, rx: 7.4, ry: 4.2, rz: 7.4 },
    { ox: -3.2, oz: -2.2, y0: 25.0, rx: 4.2, ry: 3.4, rz: 4.2 },
    { ox: 3.5, oz: -1.8, y0: 25.8, rx: 4.4, ry: 3.6, rz: 4.4 },
    { ox: 2.2, oz: 3.4, y0: 25.2, rx: 4.5, ry: 3.5, rz: 4.5 },
    { ox: -2.6, oz: 3.0, y0: 24.8, rx: 4.0, ry: 3.2, rz: 4.0 },
  ];
  for (const p of foamPuffs) {
    const rxI = Math.ceil(p.rx);
    const ryI = Math.ceil(p.ry);
    const rzI = Math.ceil(p.rz);
    for (let dy = -ryI; dy <= ryI; dy += 1) {
      for (let dz = -rzI; dz <= rzI; dz += 1) {
        for (let dx = -rxI; dx <= rxI; dx += 1) {
          const d = Math.hypot(dx / p.rx, dy / p.ry, dz / p.rz);
          if (d > 1.0) continue;
          const gx = Math.round(tx + p.ox + dx);
          const gy = Math.round(p.y0 + dy);
          const gz = Math.round(tz + p.oz + dz);
          if (gy < 23 || gy >= GRID_H) continue;
          // Leave subtle amber ale ring peek on -X/-Z edge at gy = 23
          if (gy === 23 && Math.hypot(gx - tx, gz - tz) < 7.8) continue;

          const isBubbleSheen = !isLod1 && gy >= 27 && ((gx * 7 + gz * 11 + gy * 5) % 9 === 0);
          if (isBubbleSheen) {
            g.set(gx, gy, gz, pal.foamSheen(gx, gy, gz), 'translucent_crystal');
          } else {
            const col = gy >= 27 ? pal.foamCream(gx, gy, gz) : pal.foamTan(gx, gy, gz);
            g.set(gx, gy, gz, col, 'matte_voxel');
          }
        }
      }
    }
  }

  // 5. Creamy-tan foam overflow cascading down the +X/+Z flank (gy = 15..25)
  const drips = [
    { x: tx + 7, z: tz + 7, yTop: 25, yBot: 16 },
    { x: tx + 8, z: tz + 6, yTop: 25, yBot: 18 },
    { x: tx + 6, z: tz + 8, yTop: 25, yBot: 19 },
  ];
  for (const dr of drips) {
    for (let y = dr.yBot; y <= dr.yTop; y += 1) {
      const col = y === dr.yBot ? pal.foamCream(dr.x, y, dr.z) : pal.foamTan(dr.x, y, dr.z);
      g.set(dr.x, y, dr.z, col, 'matte_voxel');
      if (y >= 22) {
        g.set(dr.x, y, dr.z - 1, pal.foamCream(dr.x, y, dr.z - 1), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the small glazed stoneware snack bowl grounded strictly flush at
 * gy = 0 beside the tankard, heaped with roasted barley nuts.
 */
function buildBarleyNutBowl(g, pal, isLod1) {
  const bx = 44;
  const bz = 24;

  // 1. Squat dark-glazed stoneware snack bowl (gy = 0..7)
  for (let y = 0; y <= 7; y += 1) {
    const rOut = y === 0 ? 6.4 : (y <= 2 ? 7.6 : (7.8 + (y - 2) * 0.3));
    const rIn = y <= 1 ? 0 : (rOut - 1.5);
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        const gx = bx + dx;
        const gz = bz + dz;
        if (d >= rIn) {
          const col = y === 7 ? pal.bowlRim(gx, y, gz) : pal.bowlGlaze(gx, y, gz);
          g.set(gx, y, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Heaped roasted barley nuts & toasted malt kernels inside (gy = 2..9)
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 7.2) continue;
      const dome = Math.max(0, 1 - (d / 7.5) * (d / 7.5));
      const bump = ((dx * 5 + dz * 7) % 3 === 0) ? 1 : 0;
      const topY = Math.min(9, Math.round(5.4 + dome * 2.8) + (d < 5.5 ? bump : 0));
      const gx = bx + dx;
      const gz = bz + dz;
      for (let y = 2; y <= topY; y += 1) {
        const hash = Math.abs(gx * 13 + y * 7 + gz * 17) % 5;
        let col;
        if (!isLod1 && y === topY && hash === 0) {
          col = pal.nutSalt(gx, y, gz);
        } else if (hash <= 1) {
          col = pal.nutRoast(gx, y, gz);
        } else if (hash <= 3) {
          col = pal.nutGold(gx, y, gz);
        } else {
          col = pal.nutDark(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'matte_voxel');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    slateDeep: paint('ashlar', 0x2f333a),
    slateMain: paint('ashlar', 0x454b54),
    ironDeep: paint('metal', 0x24272c),
    ironMid: paint('metal', 0x3b4048),
    ironBright: paint('metal', 0x5c636e),

    oakMain: paint('timber', 0x6b4325),
    oakDark: paint('timber', 0x54331a),
    oakSeam: paint('timber', 0x38200f),

    copperDeep: paint('metal', 0x8a3b1e),
    copperMain: paint('metal', 0xc25b2d),
    copperBright: paint('metal', 0xe6844e),
    brassBright: paint('metal', 0xebd073),

    alePeatDeep: paint('glaze', 0x5c260a),
    aleAmberRim: paint('glaze', 0xa64e14),

    foamCream: paint('plaster', 0xf5ead2),
    foamTan: paint('plaster', 0xe0cca6),
    foamSheen: paint('glaze', 0xfcf6e8),

    bowlGlaze: paint('glaze', 0x4d3f38),
    bowlRim: paint('glaze', 0x8f6b54),
    nutGold: paint('plaster', 0xc99142),
    nutRoast: paint('plaster', 0x9c6128),
    nutDark: paint('plaster', 0x6e3e18),
    nutSalt: paint('plaster', 0xf0deb8),
  };

  // 1. Iron-rimmed cleft-slate coaster grounded flush at gy = 0
  buildIronSlateCoaster(g, pal, isLod1);

  // 2. Chunky dwarven copper & oak-stave tankard with peat-smoked ale & foam head
  buildDwarvenTankard(g, pal, isLod1);

  // 3. Small glazed stoneware bowl of roasted barley nuts beside the tankard
  buildBarleyNutBowl(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.174, y: 0, z: -0.126 }),
  max: Object.freeze({ x: 0.174, y: 0.192, z: 0.126 }),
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
  name: '铜砧泥煤麦芽啤酒杯',
  nameEn: 'Copperanvil Peat Malt Ale Tankard',
  lore: '锻铁包边石板杯垫上坐着厚重的矮人铆钉锻铜橡木箍啤酒杯，杯身浮雕铜砧徽记，盛满深琥珀泥煤麦芽黑啤并顶起绵密微溢的奶褐酒沫，旁配一小碗炭烤大麦坚果。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tankard', 'ale', 'dwarven', 'feast']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'matte_voxel', 'translucent_crystal', 'glazed_ceramic']),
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
    "id": "c2_dish_tankard_copperanvil_peat_malt_ale_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 2.336,
    "floorY": 0.032,
    "rimY": 0.153,
    "innerBoundsM": {
      "min": [
        -0.106,
        0.032,
        -0.058
      ],
      "max": [
        0.106,
        0.153,
        0.058
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.153,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.049
    },
    "pourPort": {
      "localPos": [
        0.095,
        0.153,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.02
    }
  }),
]);
