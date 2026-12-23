/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/wt_03_carved_compass_fountain.js
 * Phase 1 Procedural Water Features (WT-03 Seat 9) Mastercraft furnishing module:
 * `c9_exh_carved_compass_fountain` (罗盘石喷泉 / Carved Compass Plaza Fountain).
 *
 * Civic plaza compass fountain architecture:
 * - Grounded circular carved limestone-and-marble stepped plinth (y = 0) supporting a
 *   molded drum wall, overhanging seat-ledge coping, and 8 carved stone curb medallions
 *   with inlaid bronze compass-degree plaques.
 * - Clean recessed dry-stone basin cavity and upper catch-bowl with an 8-point brass-inlaid
 *   wind-rose mosaic floor and ZERO baked static water voxels; closed-shell dry basins are
 *   declared in `fluidContainers` and 4 cardinal bronze spouts in `fluidSources`.
 * - Central fluted marble-and-limestone pedestal with scalloped catch-bowl tier, 4 cardinal
 *   bronze water spouts (`forged_metal`), and a crowning tiered bronze astrolabe-and-compass
 *   armillary finial enclosing a warm luminous glass compass jewel (`emissive_glass`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_carved_compass_fountain';

const VOXEL_SIZE = 0.018; // <= 0.02m V3 furnishings_and_interiors standard
const DIM_X = 124; // 2.232m
const DIM_Y = 108; // 1.944m
const DIM_Z = 124; // 2.232m

export const facadePlan = Object.freeze({
  a: 3,
  b: 120,
  c: 3,
  d: 120,
  grade: 0,
  plate: 30,
});

const CX = 62;
const CZ = 62;
const FLOOR_VY = 10; // 0.18m recessed dry-stone mosaic floor
const RIM_VY = 30; // 0.54m molded coping seat-ledge rim
const WATER_VY = 26; // 0.468m live runtime water surface
const SPOUT_VY = 59; // 1.062m cardinal bronze spout height

const r4 = (n) => Number(n.toFixed(4));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const WATER_BASIN = Object.freeze({
  id: 'compass_plaza_fountain_basin',
  kind: 'circular_compass_mosaic_fountain',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  bedYMeters: r4(FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WATER_VY * VOXEL_SIZE),
  outlet: localPos(CX, SPOUT_VY, CZ),
  boundsVoxels: Object.freeze({
    x0: CX - 42,
    y0: FLOOR_VY,
    z0: CZ - 42,
    x1: CX + 42,
    y1: RIM_VY,
    z1: CZ + 42,
  }),
  rimBoundsVoxels: Object.freeze({
    x0: CX - 56,
    y0: 6,
    z0: CZ - 56,
    x1: CX + 56,
    y1: RIM_VY,
    z1: CZ + 56,
  }),
  liveShaderWater: true,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'compass_plaza_fountain_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 615.6,
    spillRimY: r4(RIM_VY * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'compass_fountain_main_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: r4(RIM_VY * VOXEL_SIZE), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(43 * VOXEL_SIZE),
      }),
    ]),
  }),
  Object.freeze({
    id: 'compass_fountain_catch_bowl',
    closedShell: true,
    initialMass: 0,
    capacityL: 9.1,
    spillRimY: r4(50 * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'compass_fountain_catch_bowl_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: r4(50 * VOXEL_SIZE), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(14 * VOXEL_SIZE),
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'compass_fountain_spout_east',
    kind: 'water',
    containerId: 'compass_fountain_catch_bowl',
    localPos: Object.freeze({
      x: r4(14.5 * VOXEL_SIZE),
      y: r4((SPOUT_VY - 1) * VOXEL_SIZE),
      z: 0,
    }),
    normal: Object.freeze({ x: 0.7071, y: -0.7071, z: 0 }),
    radiusM: r4(1.5 * VOXEL_SIZE),
    flowRateLs: 0.45,
  }),
  Object.freeze({
    id: 'compass_fountain_spout_west',
    kind: 'water',
    containerId: 'compass_fountain_catch_bowl',
    localPos: Object.freeze({
      x: r4(-14.5 * VOXEL_SIZE),
      y: r4((SPOUT_VY - 1) * VOXEL_SIZE),
      z: 0,
    }),
    normal: Object.freeze({ x: -0.7071, y: -0.7071, z: 0 }),
    radiusM: r4(1.5 * VOXEL_SIZE),
    flowRateLs: 0.45,
  }),
  Object.freeze({
    id: 'compass_fountain_spout_south',
    kind: 'water',
    containerId: 'compass_fountain_catch_bowl',
    localPos: Object.freeze({
      x: 0,
      y: r4((SPOUT_VY - 1) * VOXEL_SIZE),
      z: r4(14.5 * VOXEL_SIZE),
    }),
    normal: Object.freeze({ x: 0, y: -0.7071, z: 0.7071 }),
    radiusM: r4(1.5 * VOXEL_SIZE),
    flowRateLs: 0.45,
  }),
  Object.freeze({
    id: 'compass_fountain_spout_north',
    kind: 'water',
    containerId: 'compass_fountain_catch_bowl',
    localPos: Object.freeze({
      x: 0,
      y: r4((SPOUT_VY - 1) * VOXEL_SIZE),
      z: r4(-14.5 * VOXEL_SIZE),
    }),
    normal: Object.freeze({ x: 0, y: -0.7071, z: -0.7071 }),
    radiusM: r4(1.5 * VOXEL_SIZE),
    flowRateLs: 0.45,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([WATER_BASIN]),
  fluidContainers,
  fluidSources,
});

export const spec = Object.freeze({
  id: entryId,
  name: '罗盘石喷泉',
  nameZh: '罗盘石喷泉',
  nameEn: 'Carved Compass Plaza Fountain',
  lore: '广场中央的圆形石灰岩与大理石罗盘喷泉，池底以黄铜镶嵌八芒风玫瑰马赛克，中央浑天仪青铜塔柱四向吐水，座沿雕有方位圆章。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'hub_civic_plaza',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: WATER_BASIN,
  fluidContainers,
  fluidSources,
  tags: Object.freeze([
    'plaza',
    'fountain',
    'compass',
    'astrolabe',
    'marble',
    'limestone',
    'water_feature',
    'furnishing',
  ]),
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

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function fillRing(g, cx, cz, y0, y1, rIn, rOut, colorFn, mat = 1) {
  const isClear = colorFn === 0 || colorFn === null || colorFn === undefined;
  const rIn2 = rIn * rIn;
  const rOut2 = rOut * rOut;
  const minX = Math.max(0, Math.floor(cx - rOut));
  const maxX = Math.min(g.dimX - 1, Math.ceil(cx + rOut));
  const minZ = Math.max(0, Math.floor(cz - rOut));
  const maxZ = Math.min(g.dimZ - 1, Math.ceil(cz + rOut));
  for (let z = minZ; z <= maxZ; z += 1) {
    const dz = z - cz;
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const d2 = dx * dx + dz * dz;
      if (d2 >= rIn2 && d2 <= rOut2) {
        for (let y = y0; y <= y1; y += 1) {
          if (isClear) {
            g.clear(x, y, z);
          } else {
            const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
            if (!c) {
              g.clear(x, y, z);
            } else {
              g.set(x, y, z, c, mat);
            }
          }
        }
      }
    }
  }
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Carved limestone, cream marble, dark slate mosaic, aged bronze, and polished brass palettes
  const pLimestoneBase = coarsePaint('ashlar', 0xbcb4a4, 4);
  const pLimestoneWall = coarsePaint('ashlar', 0xcfc8b8, 4);
  const pLimestoneLight = coarsePaint('ashlar', 0xdfd8c8, 4);
  const pMarbleCream = coarsePaint('plaster', 0xe8e2d5, 4);
  const pMarbleVeined = coarsePaint('ashlar', 0xd6cfc2, 4);
  const pMosaicDark = coarsePaint('ashlar', 0x454c54, 4);
  const pMosaicSlate = coarsePaint('ashlar', 0x5d6770, 4);
  const pMosaicSand = coarsePaint('plaster', 0xd9cbb0, 4);
  const pBronzeDark = coarsePaint('metal', 0x5c4a32, 4);
  const pBronzeMid = coarsePaint('metal', 0x7e6440, 4);
  const pBronzePatina = coarsePaint('metal', 0x4b746a, 4);
  const pBrassInlay = coarsePaint('metal', 0xc9a14a, 4);
  const pBrassBright = coarsePaint('metal', 0xe0bc63, 4);
  const pJewelGlow = () => 0xffe28a;

  // 1. Grounded circular stepped limestone plinth (y = 0..5, radius 59 -> 56 -> 54)
  fillRing(g, CX, CZ, 0, 2, 0, 59, pLimestoneBase);
  fillRing(g, CX, CZ, 3, 5, 0, 56, pLimestoneWall);

  // 2. Solid basin foundation bed up to FLOOR_VY = 10
  fillRing(g, CX, CZ, 6, FLOOR_VY - 1, 0, 53, pLimestoneBase);

  // 3. Recessed dry-stone basin floor (y = FLOOR_VY = 10) with 8-point brass-inlaid wind-rose mosaic
  const floorR = 44;
  for (let z = CZ - floorR; z <= CZ + floorR; z += 1) {
    const dz = z - CZ;
    for (let x = CX - floorR; x <= CX + floorR; x += 1) {
      const dx = x - CX;
      const dist = Math.hypot(dx, dz);
      if (dist > floorR) continue;

      // Concentric inlaid brass degree rings at r = 21, 34, 41
      const onBrassRing =
        Math.abs(dist - 21) <= 0.7 ||
        Math.abs(dist - 34) <= 0.7 ||
        Math.abs(dist - 41) <= 0.85;

      // 8-point wind-rose geometry
      const ang = Math.atan2(dz, dx);
      // Cardinal star (4 points at 0, 90, 180, 270 deg)
      const cardMod = Math.abs((((ang + Math.PI) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2) - Math.PI / 4);
      const cardSpan = Math.PI / 4 - cardMod; // 0 at cardinal axis, pi/4 at intercardinal
      const cardWidth = Math.max(0, 1 - dist / 40) * 0.24;
      const inCardinal = dist <= 40 && cardSpan <= cardWidth;
      const onCardinalEdge = dist <= 40.5 && Math.abs(cardSpan - cardWidth) <= 0.045;

      // Intercardinal star (4 points at 45, 135, 225, 315 deg)
      const interSpan = cardMod; // 0 at 45 deg axes
      const interWidth = Math.max(0, 1 - dist / 33) * 0.19;
      const inInter = dist <= 33 && interSpan <= interWidth;
      const onInterEdge = dist <= 33.5 && Math.abs(interSpan - interWidth) <= 0.045;

      if (onBrassRing || onCardinalEdge || onInterEdge) {
        g.set(x, FLOOR_VY, z, pBrassInlay(x, FLOOR_VY, z), 'forged_metal');
      } else if (inCardinal) {
        // Split each cardinal point half dark slate / half cream marble
        const side = Math.sin(ang * 4) >= 0;
        g.set(x, FLOOR_VY, z, side ? pMosaicDark(x, FLOOR_VY, z) : pMarbleCream(x, FLOOR_VY, z));
      } else if (inInter) {
        const side = Math.cos(ang * 4) >= 0;
        g.set(x, FLOOR_VY, z, side ? pMosaicSlate(x, FLOOR_VY, z) : pMosaicSand(x, FLOOR_VY, z));
      } else {
        // Checkerboard marble/sandstone field
        const ringBand = Math.floor(dist / 7) % 2;
        const sector = Math.floor(((ang + Math.PI) / (Math.PI / 4))) % 2;
        const tile = (ringBand + sector) % 2 === 0;
        g.set(x, FLOOR_VY, z, tile ? pMarbleVeined(x, FLOOR_VY, z) : pMosaicSand(x, FLOOR_VY, z));
      }
    }
  }

  // 4. Circular carved limestone-and-marble basin wall + molded coping seat-ledge (y = 10..30)
  // Lower wall base molding
  fillRing(g, CX, CZ, 10, 13, 44, 53.5, pLimestoneBase);
  // Main drum wall (y = 14..25)
  fillRing(g, CX, CZ, 14, 25, 44, 52, pLimestoneWall);
  // Inner waterproofed marble basin liner
  fillRing(g, CX, CZ, 11, 26, 43, 44.6, pMarbleVeined);
  // Upper frieze band under coping
  fillRing(g, CX, CZ, 26, 27, 43.5, 53.5, pLimestoneLight);
  // Wide overhanging molded coping seat-ledge (y = 28..30, r = 42..56)
  fillRing(g, CX, CZ, 28, 29, 42, 56, pMarbleCream);
  fillRing(g, CX, CZ, 30, 30, 43, 55, pLimestoneLight);
  // Brass degree inlay dots along the top of the coping seat-ledge (16 compass ticks)
  for (let i = 0; i < 16; i += 1) {
    const a = (i * Math.PI * 2) / 16;
    const isCard = i % 4 === 0;
    const r0 = isCard ? 46 : 48;
    const r1 = isCard ? 53 : 51;
    for (let r = r0; r <= r1; r += 1) {
      const tx = Math.round(CX + Math.cos(a) * r);
      const tz = Math.round(CZ + Math.sin(a) * r);
      g.set(tx, 30, tz, pBrassInlay(tx, 30, tz), 'forged_metal');
    }
  }

  // 5. Eight carved stone curb medallions + bronze compass plaques around the outer drum wall
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI * 2) / 8;
    const isCard = i % 2 === 0;
    const mx = Math.round(CX + Math.cos(a) * 53.5);
    const mz = Math.round(CZ + Math.sin(a) * 53.5);
    const rad = isCard ? 5 : 4;
    // Stone medallion frame boss on outer wall (y = 14..24)
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        for (let dx = -rad; dx <= rad; dx += 1) {
          const d = Math.hypot(dx, dy, dz);
          if (d <= rad + 0.4) {
            const px = mx + dx;
            const py = 19 + dy;
            const pz = mz + dz;
            if (Math.hypot(px - CX, pz - CZ) >= 50) {
              g.set(px, py, pz, isCard ? pMarbleCream(px, py, pz) : pLimestoneLight(px, py, pz));
            }
          }
        }
      }
    }
    // Bronze compass medallion boss inset at center
    const bx = Math.round(CX + Math.cos(a) * 56.5);
    const bz = Math.round(CZ + Math.sin(a) * 56.5);
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dy, dz) <= 2.3) {
            g.set(bx + dx, 19 + dy, bz + dz, isCard ? pBrassBright(bx + dx, 19 + dy, bz + dz) : pBronzeMid(bx + dx, 19 + dy, bz + dz), 'forged_metal');
          }
        }
      }
    }
  }

  // 6. Central tiered marble-and-limestone pedestal (y = 10..74)
  // Submerged octagonal-stepped plinth resting on the mosaic floor
  fillRing(g, CX, CZ, 10, 15, 0, 16, pLimestoneBase);
  fillRing(g, CX, CZ, 16, 20, 0, 14, pMarbleVeined);
  fillRing(g, CX, CZ, 21, 24, 0, 12, pLimestoneLight);
  // Fluted main lower column (y = 25..40, r = 9.5 with vertical bronze flutes)
  fillRing(g, CX, CZ, 25, 40, 0, 9.5, pMarbleCream);
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI * 2) / 8;
    const fx = Math.round(CX + Math.cos(a) * 9.5);
    const fz = Math.round(CZ + Math.sin(a) * 9.5);
    for (let y = 26; y <= 39; y += 1) {
      g.set(fx, y, fz, pBronzeDark(fx, y, fz), 'forged_metal');
    }
  }
  // Bronze collar ring below upper catch-bowl
  fillRing(g, CX, CZ, 41, 42, 0, 11.5, pBronzeMid, 'forged_metal');

  // Middle scalloped marble catch-bowl tier (y = 43..50, r = 13 -> 19)
  fillRing(g, CX, CZ, 43, 44, 0, 13.5, pLimestoneWall);
  fillRing(g, CX, CZ, 45, 46, 0, 17, pMarbleCream);
  fillRing(g, CX, CZ, 47, 49, 14, 19, pLimestoneLight);
  // Bronze rim lip around catch-bowl
  fillRing(g, CX, CZ, 50, 50, 15.5, 19.2, pBrassInlay, 'forged_metal');
  // Carve hollow interior of the catch-bowl (y = 47..50, r <= 14)
  fillRing(g, CX, CZ, 47, 50, 0, 13.8, 0);

  // Upper bronze-banded spout column (y = 47..74, r = 8 -> 6)
  fillRing(g, CX, CZ, 47, 53, 0, 8.5, pMarbleVeined);
  fillRing(g, CX, CZ, 54, 65, 0, 7.2, pMarbleCream);
  fillRing(g, CX, CZ, 66, 68, 0, 8.8, pBronzeDark, 'forged_metal');
  fillRing(g, CX, CZ, 69, 73, 0, 6.2, pBronzeMid, 'forged_metal');
  fillRing(g, CX, CZ, 74, 75, 0, 7.8, pBrassInlay, 'forged_metal');

  // 7. Four cardinal bronze water spouts (N, S, E, W at y = 58..61, projecting to r = 14)
  const cardinals = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [dx, dz] of cardinals) {
    // Decorative bronze lion-head / scroll escutcheon plate on column
    for (let t = -3; t <= 3; t += 1) {
      const px = CX + dx * 7 + (dz !== 0 ? t : 0);
      const pz = CZ + dz * 7 + (dx !== 0 ? t : 0);
      for (let y = 56; y <= 63; y += 1) {
        g.set(px, y, pz, pBronzeDark(px, y, pz), 'forged_metal');
      }
    }
    // Projecting bronze spout barrel (r = 7..14)
    for (let r = 7; r <= 14; r += 1) {
      const sx = CX + dx * r;
      const sz = CZ + dz * r;
      const drop = r >= 12 ? 1 : 0;
      const sy = SPOUT_VY - drop;
      g.set(sx, sy, sz, pBrassInlay(sx, sy, sz), 'forged_metal');
      g.set(sx, sy + 1, sz, pBronzeMid(sx, sy + 1, sz), 'forged_metal');
      // Side walls of spout trough
      const px1 = sx + dz;
      const pz1 = sz + dx;
      const px2 = sx - dz;
      const pz2 = sz - dx;
      g.set(px1, sy, pz1, pBronzeDark(px1, sy, pz1), 'forged_metal');
      g.set(px2, sy, pz2, pBronzeDark(px2, sy, pz2), 'forged_metal');
      if (r <= 11) {
        g.set(px1, sy + 1, pz1, pBronzeMid(px1, sy + 1, pz1), 'forged_metal');
        g.set(px2, sy + 1, pz2, pBronzeMid(px2, sy + 1, pz2), 'forged_metal');
      }
    }
  }

  // 8. Crowning tiered bronze astrolabe-and-compass armillary finial (y = 76..103)
  const astroCY = 88;
  const astroR = 11.5;
  // Vertical compass axis spindle through the astrolabe up to the finial tip (y = 76..103)
  for (let y = 76; y <= 103; y += 1) {
    const r = y >= 99 ? 0.8 : 1.5;
    fillRing(g, CX, CZ, y, y, 0, r, y >= 100 ? pBrassBright : pBronzeMid, 'forged_metal');
  }
  // Equatorial horizontal brass ring at y = astroCY (r = 10..12)
  fillRing(g, CX, CZ, astroCY - 1, astroCY + 1, astroR - 1.5, astroR + 0.5, pBrassInlay, 'forged_metal');

  // Two orthogonal vertical meridian bronze rings (XY plane and ZY plane)
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const ca = Math.cos(rad) * astroR;
    const sa = Math.sin(rad) * astroR;
    const vy = Math.round(astroCY + sa);
    // East-West meridian ring
    const vx = Math.round(CX + ca);
    g.box(vx, vy, CZ - 1, vx, vy, CZ + 1, pBronzeMid, 'forged_metal');
    // North-South meridian ring
    const vz = Math.round(CZ + ca);
    g.box(CX - 1, vy, vz, CX + 1, vy, vz, pBronzePatina, 'forged_metal');
    // Tilted ecliptic brass band (35 deg inclination)
    const ex = Math.round(CX + ca * 0.85);
    const ez = Math.round(CZ + sa * 0.85);
    const ey = Math.round(astroCY + ca * 0.45);
    g.set(ex, ey, ez, pBrassBright(ex, ey, ez), 'forged_metal');
    g.set(ex, ey + 1, ez, pBrassInlay(ex, ey + 1, ez), 'forged_metal');
  }

  // 4 cardinal compass needle pointers extending from the equatorial ring
  for (const [dx, dz] of cardinals) {
    for (let r = 12; r <= 17; r += 1) {
      const nx = CX + dx * r;
      const nz = CZ + dz * r;
      g.set(nx, astroCY, nz, pBrassBright(nx, astroCY, nz), 'forged_metal');
      if (r <= 14) {
        g.set(nx, astroCY + 1, nz, pBrassInlay(nx, astroCY + 1, nz), 'forged_metal');
        g.set(nx, astroCY - 1, nz, pBronzeDark(nx, astroCY - 1, nz), 'forged_metal');
      }
    }
  }

  // Luminous golden compass-jewel core at the center of the astrolabe (emissive_glass)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= 2.4) {
          g.set(CX + dx, astroCY + dy, CZ + dz, pJewelGlow(), 'emissive_glass');
        }
      }
    }
  }

  // 9. Final safety carve: ensure the basin cavity (y = 11..29, r = 17..42) is 100% dry air
  //    with ZERO baked static water voxels!
  fillRing(g, CX, CZ, FLOOR_VY + 1, RIM_VY - 1, 17, 42.2, 0);

  measureOccupiedBounds(g);

  const handle = finish(entryId, __w25bTagGrid(g, __W25B_RULES), ctx, {
    fluidContainers,
    fluidSources,
    kineticParts: [],
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.groundOffsetY = 0;

  return handle;
}


export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'compass_fountain_draw',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.85 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 1.38 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.05 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'fountain_basin_station',
      kind: 'station',
      domain: 'water_fountain',
      socket: 'compass_fountain_draw',
      at: Object.freeze([0, 0.6, 1.38]),
    }),
  ]),
});

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  fluidContainers,
  fluidSources,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  build,
});


function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('glaze', (r,g,b,h,s,v) => h >= 145 && h <= 198 && s > 0.22),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 30 && h <= 58 && s > 0.34 && v > 0.42),
        __w25bRule('stone', (r,g,b,h,s,v) => s < 0.14 && v < 0.48),
      ]; rules.fallback = 'ashlar'; return rules;
    })();
