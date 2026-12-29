/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/wt_02_hay_feeding_trough.js
 * Phase 1 Procedural Water Features standalone furnishing module (WT-02 Seat 8):
 * `c6_home_hay_feeding_trough` (干草饲喂槽 / Slatted Oak Hay Rack and Grain Manger).
 *
 * Homestead heavy-timber hay rack and watering manger grounded at y = 0:
 * - Cross-braced mortise-and-tenon oak trestle legs resting on barn stone pad footings.
 * - Deep chamfered oak grain manger bound with forged-iron corner straps and filled with
 *   golden oat grain, topped by a V-slatted oak hay rack stuffed with tufted golden hay
 *   wisps peeking between the angled slats.
 * - Cantilevered timber arm holding a suspended mineral salt-lick block on braided rope.
 * - Integrated east-side dry-stone/timber drinking basin compartment (strictly hollow;
 *   ZERO baked flat water voxels) registered in `spec.waterBasin`, `interiorMeta.waterCavities`,
 *   and pure-data `fluidContainers`.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_hay_feeding_trough';

const VOXEL_SIZE = 0.016; // 1.6cm furnishings_and_interiors V3 standard (<= 0.02m)
const DIM_X = 116; // 1.856m
const DIM_Y = 86; // 1.376m
const DIM_Z = 68; // 1.088m

const FLOOR_VY = 25; // 0.400m drinking basin bed
const WATER_VY = 37; // 0.592m runtime drinking water surface
const RIM_VY = 42; // 0.672m trough rim crest

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: 8,
  b: 108,
  c: 12,
  d: 56,
  grade: 4,
  plate: 80,
});

const WATER_BASIN = Object.freeze({
  id: 'manger_side_drinking_basin',
  kind: 'homestead_drinking_trough',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: Object.freeze([r4(48 * VOXEL_SIZE), r4(26 * VOXEL_SIZE), r4(22 * VOXEL_SIZE)]),
  boundsVoxels: Object.freeze({ x0: 76, x1: 104, y0: FLOOR_VY, y1: RIM_VY, z0: 16, z1: 52 }),
});

const NOMINAL_CX = 58.5;
const NOMINAL_CZ = 34.5;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'manger_side_drinking_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 74.7,
    spillRimY: r4(RIM_VY * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'drinking_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: r4((90 - NOMINAL_CX) * VOXEL_SIZE),
          y: r4(RIM_VY * VOXEL_SIZE),
          z: r4((34 - NOMINAL_CZ) * VOXEL_SIZE),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(14.5 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'southeast_bronze_drain_plug',
        kind: 'outlet',
        localPos: Object.freeze({
          x: r4((90 - NOMINAL_CX) * VOXEL_SIZE),
          y: r4(26 * VOXEL_SIZE),
          z: r4((57 - NOMINAL_CZ) * VOXEL_SIZE),
        }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: r4(1.5 * VOXEL_SIZE),
      }),
    ]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hay_manger_water',
      kind: 'water',
      socket: 'sock_c6_home_hay_feeding_trough_refill_hay_front',
      at: Object.freeze([r4((90 - NOMINAL_CX) * VOXEL_SIZE), r4(RIM_VY * VOXEL_SIZE), r4((34 - NOMINAL_CZ) * VOXEL_SIZE)]),
    }),
    Object.freeze({
      id: 'hay_manger_storage',
      kind: 'storage',
      socket: 'sock_c6_home_hay_feeding_trough_refill_hay_front',
      slots: 8,
      accepts: Object.freeze(['herb_bundle', 'wooden_bucket', 'rope_coil', 'burlap_sack']),
      at: Object.freeze([r4((42 - NOMINAL_CX) * VOXEL_SIZE), r4(RIM_VY * VOXEL_SIZE), r4((34 - NOMINAL_CZ) * VOXEL_SIZE)]),
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([
    Object.freeze({
      id: WATER_BASIN.id,
      kind: WATER_BASIN.kind,
      bedYMeters: WATER_BASIN.floorY,
      rimYMeters: WATER_BASIN.rimY,
      surfaceYMeters: WATER_BASIN.waterY,
      freeboardMeters: WATER_BASIN.freeboard,
      outlet: WATER_BASIN.outlet,
      boundsVoxels: WATER_BASIN.boundsVoxels,
    }),
  ]),
  fluidContainers,
});

export const spec = Object.freeze({
  id: entryId,
  name: '干草饲喂槽',
  nameZh: '干草饲喂槽',
  nameEn: 'Slatted Oak Hay Rack and Grain Manger',
  lore: '交叉支撑橡木架托起V形木条干草格与斜壁谷料槽，金黄干草自木条间探出，铁包角与悬垂矿物舔盐块一侧衔接石衬饮水槽。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 4,
  footprintW: r3(104 * VOXEL_SIZE),
  footprintD: r3(52 * VOXEL_SIZE),
  wallHeightM: r3(82 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  waterBasin: WATER_BASIN,
  fluidContainers,
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    padStoneDark: coarsePaint('ashlar', 0x5c5c56, 4),
    padStoneLight: coarsePaint('ashlar', 0x7b7a70, 4),
    slateBasin: coarsePaint('ashlar', 0x62676b, 4),
    slateTrim: 0x84898c,
    oakDark: coarsePaint('timber', 0x543822, 4),
    oakMid: coarsePaint('timber', 0x7a5333, 4),
    oakLight: coarsePaint('timber', 0x9e6f46, 4),
    oakSlat: 0xb08052,
    hayShadow: 0x9e7428,
    hayAmber: 0xc29232,
    hayGold: 0xdfb144,
    hayBright: 0xf0cc62,
    cloverGreen: 0x6b8a42,
    oatGrain: 0xd4a957,
    oatLight: 0xe6c47c,
    ropeTan: 0x9c7b4c,
    saltWhite: 0xefe8e4,
    saltPink: 0xe3b8b4,
    ironStrap: 0x353a42,
    ironRivet: 0x575f6b,
    bronzePlug: 0xc49442,
  };

  // =========================================================================
  // 1. GROUNDED STONE PAD FOOTINGS & CROSS-BRACED OAK TRESTLE LEGS (y = 0..24)
  // =========================================================================
  for (const lx of [12, 72, 104]) {
    // Grounded stone floor sleeper pads under each trestle bent (y = 0..3)
    clampBox(g, lx - 4, 0, 8, lx + 4, 2, 60, P.padStoneDark, 'ashlar');
    clampBox(g, lx - 3, 3, 10, lx + 3, 3, 58, P.padStoneLight, 'ashlar');
    // Vertical heavy oak trestle legs (y = 4..24)
    clampBox(g, lx - 2, 4, 12, lx + 2, 24, 16, P.oakDark, 'timber');
    clampBox(g, lx - 2, 4, 52, lx + 2, 24, 56, P.oakDark, 'timber');
    // Transverse lower stretcher beam
    clampBox(g, lx - 1, 9, 16, lx + 1, 12, 52, P.oakMid, 'timber');
    // Diagonal X-brace between front & rear legs
    for (let s = 0; s <= 15; s += 1) {
      const zA = 17 + s * 2;
      const zB = 51 - s * 2;
      const y = 7 + s;
      clampBox(g, lx - 1, y, zA, lx + 1, y + 1, zA + 1, P.oakLight, 'timber');
      clampBox(g, lx - 1, y, zB - 1, lx + 1, y + 1, zB, P.oakLight, 'timber');
    }
  }
  // Longitudinal tie-beams linking all 3 trestle bents (y = 10..13)
  clampBox(g, 14, 10, 13, 102, 13, 15, P.oakMid, 'timber');
  clampBox(g, 14, 10, 53, 102, 13, 55, P.oakMid, 'timber');
  // Central longitudinal under-trough bearer beam (y = 20..22)
  clampBox(g, 10, 20, 32, 106, 22, 36, P.oakDark, 'timber');

  // =========================================================================
  // 2. CHAMFERED TIMBER GRAIN MANGER (x = 8..74) & DRINKING BASIN (x = 74..108)
  // =========================================================================
  // Continuous chamfered oak manger body (y = 22..42)
  for (let y = 22; y <= RIM_VY; y += 1) {
    const flare = Math.floor((y - 22) / 5); // flares outward by 4 voxels from bottom to rim
    const z0 = 16 - flare;
    const z1 = 52 + flare;
    clampBox(g, 8, y, z0, 108, y, z1, y >= RIM_VY - 1 ? P.oakLight : P.oakMid, 'timber');
  }

  // Carve hollow grain compartment (x = 12..70, y = 25..43)
  g.clearBox(12, 25, 16, 70, RIM_VY + 2, 52);
  // Mounded golden oat/barley grain bed inside the grain manger (y = 25..34)
  for (let x = 12; x <= 70; x += 1) {
    for (let z = 18; z <= 50; z += 1) {
      const mound = Math.round(Math.sin(((x - 12) / 58) * Math.PI) * 4 + Math.sin(((z - 18) / 32) * Math.PI) * 2);
      const col = ((x + z) % 5 === 0) ? P.oatLight : P.oatGrain;
      clampBox(g, x, 25, z, x, 29 + mound, z, col, 'thatch');
    }
  }
  // Wooden grain scoop resting atop the grain mound (x = 24..36, y = 35..38)
  clampBox(g, 24, 35, 30, 32, 38, 36, P.oakSlat, 'timber');
  g.clearBox(25, 36, 31, 31, 39, 35);
  clampBox(g, 32, 36, 32, 39, 37, 34, P.oakDark, 'timber');

  // Carve EAST DRY-STONE/TIMBER DRINKING BASIN COMPARTMENT (x = 76..104, z = 16..52, y = 25..42)
  // Strictly hollow cavity (ZERO baked flat water voxels!)
  clampBox(g, 74, 23, 14, 106, RIM_VY - 1, 54, P.slateBasin, 'ashlar');
  g.clearBox(76, FLOOR_VY, 16, 104, RIM_VY + 2, 52);
  // Oak top rim curb framing the dry-stone drinking basin
  clampBox(g, 74, RIM_VY, 12, 108, RIM_VY, 16, P.oakLight, 'timber');
  clampBox(g, 74, RIM_VY, 52, 108, RIM_VY, 56, P.oakLight, 'timber');
  clampBox(g, 73, RIM_VY, 12, 76, RIM_VY, 56, P.oakLight, 'timber');
  clampBox(g, 104, RIM_VY, 12, 108, RIM_VY, 56, P.oakLight, 'timber');
  // Bronze drain plug & exterior spout stub on south-east face of drinking basin (x = 90, y = 26, z = 54..57)
  clampBox(g, 89, 25, 53, 91, 27, 57, P.bronzePlug, 'brass');

  // Forged-iron reinforcing corner straps & rivets around manger & drinking basin
  for (const sx of [8, 72, 107]) {
    clampBox(g, sx, 23, 12, sx + 1, RIM_VY, 15, P.ironStrap, 'forged_metal');
    clampBox(g, sx, 23, 53, sx + 1, RIM_VY, 56, P.ironStrap, 'forged_metal');
    for (const ry of [26, 34, 40]) {
      clampBox(g, sx, ry, 11, sx + 1, ry, 11, P.ironRivet, 'forged_metal');
      clampBox(g, sx, ry, 57, sx + 1, ry, 57, P.ironRivet, 'forged_metal');
    }
  }

  // =========================================================================
  // 3. HEAVY-TIMBER V-SLATTED OAK HAY RACK & GOLDEN TUFTED HAY (x = 12..72)
  // =========================================================================
  // End A-frame timber uprights rising from manger corners (y = 42..82)
  for (const ux of [12, 70]) {
    clampBox(g, ux, 42, 32, ux + 2, 82, 36, P.oakDark, 'timber');
    for (let dy = 0; dy <= 36; dy += 1) {
      const zSpread = Math.round(5 + (dy / 36) * 14); // V widens from +-5 to +-19
      clampBox(g, ux, 45 + dy, 34 - zSpread - 1, ux + 2, 46 + dy, 34 - zSpread + 1, P.oakDark, 'timber');
      clampBox(g, ux, 45 + dy, 34 + zSpread - 1, ux + 2, 46 + dy, 34 + zSpread + 1, P.oakDark, 'timber');
    }
  }
  // Top & bottom longitudinal hay-rack rails
  clampBox(g, 12, 80, 14, 72, 82, 17, P.oakMid, 'timber');
  clampBox(g, 12, 80, 51, 72, 82, 54, P.oakMid, 'timber');
  clampBox(g, 12, 45, 27, 72, 47, 30, P.oakMid, 'timber');
  clampBox(g, 12, 45, 38, 72, 47, 41, P.oakMid, 'timber');

  // Angled V-slatted oak bars every 5 voxels along front & rear of hay rack
  for (let x = 17; x <= 67; x += 5) {
    for (let dy = 0; dy <= 34; dy += 1) {
      const zSpread = Math.round(5 + (dy / 34) * 13);
      clampBox(g, x, 46 + dy, 34 - zSpread, x + 1, 46 + dy, 34 - zSpread + 1, P.oakSlat, 'timber');
      clampBox(g, x, 46 + dy, 34 + zSpread - 1, x + 1, 46 + dy, 34 + zSpread, P.oakSlat, 'timber');
    }
  }

  // Stuffed Golden Hay Bale Core & Tufted Hay Wisps Peeking Through the Slats (y = 48..78)
  for (let y = 48; y <= 78; y += 1) {
    const t = (y - 48) / 30;
    const zHalf = Math.round(4 + t * 11);
    const col = y < 56 ? P.hayShadow : (y < 66 ? P.hayAmber : (y < 74 ? P.hayGold : P.hayBright));
    clampBox(g, 16, y, 34 - zHalf, 68, y, 34 + zHalf, col, 'thatch');
    // Tufted golden hay wisps & green clover sprigs poking outward between the wooden slats!
    if (y % 5 === 0) {
      for (let x = 19; x <= 65; x += 10) {
        const tuftLen = 3 + ((x + y) % 3);
        const isClover = (x + y) % 7 === 0;
        const wispCol = isClover ? P.cloverGreen : P.hayBright;
        const wispMat = isClover ? 'foliage' : 'thatch';
        clampBox(g, x, y, 34 - zHalf - tuftLen, x + 2, y + 1, 34 - zHalf, wispCol, wispMat);
        clampBox(g, x + 3, y, 34 + zHalf, x + 5, y + 1, 34 + zHalf + tuftLen, wispCol, wispMat);
      }
    }
  }

  // =========================================================================
  // 4. HANGING MINERAL SALT-LICK BLOCK OVER EAST END (x = 92, y = 50..78)
  // =========================================================================
  // Cantilevered oak hanger arm extending east from hay rack upright
  clampBox(g, 71, 74, 33, 95, 76, 35, P.oakDark, 'timber');
  for (let s = 0; s <= 8; s += 1) {
    clampBox(g, 72 + s, 66 + s, 33, 73 + s, 67 + s, 35, P.oakMid, 'timber');
  }
  clampBox(g, 91, 73, 33, 93, 77, 35, P.ironStrap, 'forged_metal');
  // Braided rope suspending the pink-white mineral salt-lick cube
  clampBox(g, 92, 62, 34, 92, 73, 34, P.ropeTan, 'fabric');
  clampBox(g, 88, 52, 30, 96, 61, 38, P.saltWhite, 'stone');
  clampBox(g, 89, 53, 29, 95, 60, 39, P.saltPink, 'stone');
  clampBox(g, 87, 54, 31, 97, 59, 37, P.saltWhite, 'stone');

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  fluidContainers,
  build,
});
