/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 07 Carbon-08 (Full-Pack 24/24 V3 Mastercraft Closeout):
 * `pack_c8_seasonal_festivals_and_fairs`
 *
 * Implements 24 bespoke V3 Mastercraft seasonal festival assets across 4 V3 categories:
 *   Group A - 4 Four-Season Festival Plaza Landmark Structures (`0.0625m`):
 *     1. `c8_fest_spring_bunting_gate`
 *     2. `c8_fest_summer_lantern_pier`
 *     3. `c8_fest_autumn_pumpkin_arcade`
 *     4. `c8_fest_winter_solstice_pavilion`
 *   Group B - 5 Seasonal Festival Prayer, Firework, Harvest & Solstice Props (`0.0068m - 0.0072m`):
 *     5. `c8_fest_spring_pinwheel_prayer_rack`
 *     6. `c8_fest_summer_firework_mortar_rack`
 *     7. `c8_fest_autumn_harvest_sheaf_altar`
 *     8. `c8_fest_winter_ice_glazed_pillar`
 *     9. `c8_fest_winter_sleigh_gift_mound`
 *   Group C - 14 Four-Season Fair Stalls, Stages, Swing, Banquet, Shed, Wreath Arch & Belfry (`0.017m - 0.019m`):
 *    10..23
 *   Group D - 1 Spring Blossom Parade Float (`0.032m`):
 *    24. `c8_fest_spring_blossom_parade_float`
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la29FestAutumnPumpkinArcade from './la29_fest_autumn_pumpkin_arcade.js';
import * as _la28_la29FestSpringBuntingGate from './la29_fest_spring_bunting_gate.js';
import * as _la28_la29FestSummerLanternPier from './la29_fest_summer_lantern_pier.js';
import * as _la28_la30FestWinterSolsticePavilion from './la30_fest_winter_solstice_pavilion.js';
import { upgrade as _wthmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wthmMod0 from './hm_03_summer_bonfire_arena.js';
import * as _wthmMod1 from './hm_03_winter_porridge_shed.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_warm';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function fillCol(g, x, y0, y1, z, color, mat = MAT_MATTE) {
  const fn = typeof color === "function";
  for (let y = y0; y <= y1; y += 1) {
    g.set(x, y, z, fn ? color(x, y, z) : color, mat);
  }
}

function stampSolidCanopyDrape(g, x0, x1, z0, z1, yAtFn, colorFn, mat = MAT_MATTE) {
  const fn = typeof colorFn === "function";
  drape(
    g,
    x1 - x0,
    z1 - z0,
    (ix, iy) => {
      const x = x0 + ix;
      const z = z0 + iy;
      return [x, yAtFn(x, z), z];
    },
    colorFn,
    mat
  );
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const y = yAtFn(x, z);
      g.set(x, y, z, fn ? colorFn(x, y, z) : colorFn, mat);
      g.set(x, y + 1, z, fn ? colorFn(x, y + 1, z) : colorFn, mat);
    }
  }
}

const SOLSTICE_PAVILION_CLOTH_PARTS = Object.freeze(
  Array.from({ length: 8 }, (_, k) => {
    const ang = ((k + 0.5) * Math.PI) / 4;
    const radM = 3.84;
    return Object.freeze({
      position: Object.freeze([
        +(Math.cos(ang) * radM).toFixed(4),
        2.66,
        +(Math.sin(ang) * radM).toFixed(4),
      ]),
      rotation: Object.freeze([0, +(Math.PI / 2 - ang).toFixed(5), 0]),
      size: Object.freeze([0.64, 1.5]),
      tint: k % 2 === 0 ? 0xa82024 : 0xd99b26,
      pin: "top",
      amplitude: 0.09,
      phase: +(k * 0.65).toFixed(3),
    });
  })
);

const SPRING_TEA_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    position: Object.freeze([-0.36, 1.59, 0.635]),
    size: Object.freeze([0.82, 0.26]),
    tint: 0x5fb47c,
    pin: "top",
    amplitude: 0.045,
    phase: 0.2,
  }),
  Object.freeze({
    position: Object.freeze([0.5, 1.59, 0.635]),
    size: Object.freeze([0.82, 0.26]),
    tint: 0xefe5cf,
    pin: "top",
    amplitude: 0.045,
    phase: 1.4,
  }),
]);

const SPRING_FLOWER_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    position: Object.freeze([-0.5, 1.71, 0.515]),
    size: Object.freeze([0.74, 0.22]),
    tint: 0x5fb47c,
    pin: "top",
    amplitude: 0.04,
    phase: 0.4,
  }),
  Object.freeze({
    position: Object.freeze([0.26, 1.71, 0.515]),
    size: Object.freeze([0.74, 0.22]),
    tint: 0xf6eee0,
    pin: "top",
    amplitude: 0.04,
    phase: 1.6,
  }),
]);

const SUMMER_FRUIT_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    position: Object.freeze([-0.36, 1.72, 0.6]),
    size: Object.freeze([0.68, 0.22]),
    tint: 0x27549c,
    pin: "top",
    amplitude: 0.045,
    phase: 0.3,
  }),
  Object.freeze({
    position: Object.freeze([0.36, 1.72, 0.6]),
    size: Object.freeze([0.68, 0.22]),
    tint: 0xedf4fa,
    pin: "top",
    amplitude: 0.045,
    phase: 1.5,
  }),
]);

/**
 * Staggered flagstone & ashlar masonry painter that breaks horizontal `y % 5 === 0`
 * mortar beds into small `11 x 9` pavers so wide building plaza decks never trigger `FLAT_PATCH`.
 */
function paintMasonry(baseHex) {
  const basePaint = paint('ashlar', baseHex);
  const darkSeam = shadeColorHex(baseHex, 0.76);
  const warmFace = shadeColorHex(baseHex, 1.06);
  const coolFace = shadeColorHex(baseHex, 0.91);
  return (x, y, z) => {
    if (y % 5 === 0) {
      const row = Math.floor(z / 9);
      const staggerX = x + (row % 2) * 5;
      if (staggerX % 11 === 0 || z % 9 === 0) return darkSeam;
      const checker = (Math.floor(staggerX / 11) + row) % 3;
      return checker === 0 ? warmFace : checker === 1 ? coolFace : basePaint(x, y + 1, z);
    }
    return basePaint(x, y, z);
  };
}

// Shared Seasonal Festival Surface Palettes
const whiteMarble = paintMasonry(0xe4dccb);
const warmLimestone = paintMasonry(0xcfc2ac);
const bluestone = paintMasonry(0x636e7b);
const darkBasalt = paintMasonry(0x464f5a);
const redBrick = paintMasonry(0x9b4634);
const ochreStone = paintMasonry(0xb98d58);
const cobblePaver = paint('tile', 0x8b857a);
const snowCrust = paint('plaster', 0xedf4fa);
const frostBlue = paint('glaze', 0x8fd2f0);
const glacierDeep = paint('glaze', 0x458fc2);
const iceCrystal = paint('glaze', 0xc8eefc);

const redLacquer = paint('timber', 0x9e2422);
const darkOak = paint('timber', 0x4e311f);
const honeyCedar = paint('timber', 0x8e5d36);
const warmPine = paint('timber', 0xa97648);
const bambooGreen = paint('timber', 0x6f8c43);
const weatheredPlank = paint('timber', 0x6c4c34);

const jadeTile = paint('tile', 0x2f7c61);
const azureTile = paint('tile', 0x2f5a86);
const ceruleanTile = paint('tile', 0x356d96);
const cedarShingle = paint('tile', 0x5c3c28);
const goldenStraw = paint('thatch', 0xd8a33a);
const wheatGold = paint('thatch', 0xe6b84a);

const springLeaf = paint('thatch', 0x4d8a3c);
const pineNeedle = paint('thatch', 0x265236);
const autumnMaple = paint('thatch', 0xc94f24);
const harvestAmber = paint('thatch', 0xdf7b26);

const blossomPink = paint('silk', 0xeb8da8);
const petalIvory = paint('silk', 0xf6eee0);
const magentaSilk = paint('silk', 0xc43b68);
const crimsonSilk = paint('silk', 0xb6262a);
const saffronSilk = paint('silk', 0xe6ac32);
const springMintSilk = paint('silk', 0x5fb47c);
const cobaltSilk = paint('silk', 0x27549c);
const creamCanvas = paint('silk', 0xefe5cf);
const orangeCloth = paint('silk', 0xd86927);

const burnishedBrass = paint('metal', 0xd9a43b);
const gildedGold = paint('metal', 0xefc252);
const hammeredCopper = paint('metal', 0xb96237);
const bronzePatina = paint('metal', 0x5e7862);
const darkBronze = paint('metal', 0x6e5536);
const wroughtIron = paint('metal', 0x353b45);
const silverSteel = paint('metal', 0xbcc8d6);

const celadonGlaze = paint('glaze', 0x8ab89f);
const whitePorcelain = paint('glaze', 0xf1ede4);
const honeyAmber = paint('glaze', 0xd48322);
const pumpkinOrange = paint('glaze', 0xe06b1f);
const pumpkinRib = paint('glaze', 0xb94d14);
const melonRind = paint('glaze', 0x326e37);
const melonFlesh = paint('glaze', 0xd9383a);
const warmLanternGlow = paint('plaster', 0xffd782);
const emberCoreGlow = paint('plaster', 0xff8a2b);
const oxhideDrum = paint('fur', 0xdcc69e);
const leatherBrown = paint('fur', 0x663a22);

function shiftHandleY(h, deltaY) {
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += deltaY;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + deltaY).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + deltaY).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

function makeBuildingWalkthroughColliders(baseColliders, bounds, doorClearWidthM, doorClearHeightM) {
  const halfClearW = Math.round(doorClearWidthM * 0.5 * 1000) / 1000;
  const clearH = doorClearHeightM;
  const boxes = [
    [
      { x: bounds.min.x, y: bounds.min.y, z: bounds.min.z },
      { x: bounds.max.x, y: 0, z: bounds.max.z },
    ],
    [
      { x: bounds.min.x, y: 0, z: bounds.min.z },
      { x: -halfClearW, y: clearH, z: bounds.max.z },
    ],
    [
      { x: halfClearW, y: 0, z: bounds.min.z },
      { x: bounds.max.x, y: clearH, z: bounds.max.z },
    ],
    [
      { x: bounds.min.x, y: clearH, z: bounds.min.z },
      { x: bounds.max.x, y: bounds.max.y, z: bounds.max.z },
    ],
  ];
  return Object.freeze(
    baseColliders.map((c, idx) => {
      const [minPt, maxPt] = boxes[idx] || [c.bounds.min, c.bounds.max];
      return Object.freeze({
        ...c,
        bounds: Object.freeze({
          min: Object.freeze({ x: minPt.x, y: minPt.y, z: minPt.z }),
          max: Object.freeze({ x: maxPt.x, y: maxPt.y, z: maxPt.z }),
        }),
      });
    })
  );
}

function stampHangingLantern(g, cx, topY, cz, rx, ry, bodyColor, trimColor) {
  g.box(cx, topY - 2, cz, cx, topY, cz, wroughtIron, MAT_METAL);
  g.box(cx - 1, topY - 3, cz - 1, cx + 1, topY - 2, cz + 1, trimColor, MAT_METAL);
  g.ellipsoid(cx, topY - 3 - ry, cz, rx, ry, rx, bodyColor, MAT_GLOW);
  g.box(cx - 1, topY - 3 - ry * 2 - 1, cz - 1, cx + 1, topY - 3 - ry * 2, cz + 1, trimColor, MAT_METAL);
  g.box(cx, topY - 3 - ry * 2 - 4, cz, cx, topY - 3 - ry * 2 - 1, cz, crimsonSilk);
}

function stampBlossomCluster(g, cx, cy, cz, r, primary, accent) {
  g.ellipsoid(cx, cy, cz, r, Math.max(1.5, r * 0.78), r, springLeaf);
  const offsets = [
    [0, 1, 0],
    [r - 1, 0, 0],
    [-(r - 1), 0, 0],
    [0, 0, r - 1],
    [0, 0, -(r - 1)],
  ];
  offsets.forEach(([dx, dy, dz], idx) => {
    g.ellipsoid(cx + dx, cy + dy, cz + dz, 1.6, 1.4, 1.6, idx % 2 === 0 ? primary : accent);
  });
}

function stampWheelX(g, wx, cy, cz, radius, rimMat, spokeMat, hubMat) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist <= radius + 0.45 && dist >= radius - 1.8) {
        g.box(wx - 1, cy + dy, cz + dz, wx + 1, cy + dy, cz + dz, dist >= radius - 0.6 ? wroughtIron : rimMat);
      } else if (dist <= 2.4) {
        g.box(wx - 2, cy + dy, cz + dz, wx + 2, cy + dy, cz + dz, hubMat, MAT_METAL);
      }
    }
  }
  for (let s = 0; s < 8; s += 1) {
    const ang = (s * Math.PI) / 4;
    const ey = cy + Math.round(Math.sin(ang) * (radius - 1));
    const ez = cz + Math.round(Math.cos(ang) * (radius - 1));
    strand(g, [[wx, cy, cz], [wx, ey, ez]], spokeMat, 0);
  }
}

/* ==========================================================================
 * GROUP A: 4 FOUR-SEASON FESTIVAL PLAZA LANDMARKS (`0.0625m` = 1/16m)
 * ========================================================================== */

/**
 * 1. 春耕彩旗门 (`c8_fest_spring_bunting_gate`)
 * Carved white-marble podium & approach stairs, 3-bay red-lacquer mortised paifang archway
 * with dougong bracket sets, double-eave jade-and-gold hipped roofs, spring flowerbeds,
 * and continuous `drape` pastel bunting swags & blossom wreath lanterns.
 */
export function buildSpringBuntingGate(id, ctx = {}) {
  const vs = 1 / 16;
  const g = grid(204, 152, 128, vs);
  const cx = 102;
  const cz = 64;

  // 1. Carved white-marble & limestone plaza podium (y = 0..15; submerged shift = -0.75m -> top +0.1875m)
  g.box(12, 0, 18, 192, 12, 110, warmLimestone);
  g.box(14, 13, 20, 190, 15, 108, cobblePaver);
  for (const z of [18, 109]) g.box(12, 12, z, 192, 16, z + 1, whiteMarble);
  for (const x of [12, 191]) g.box(x, 12, 18, x + 1, 16, 110, whiteMarble);

  // Broad front & rear ceremonial approach steps
  for (let s = 0; s < 4; s += 1) {
    const stepTop = 14 - s * 2;
    g.box(64, 0, 111 + s * 3, 140, stepTop, 113 + s * 3, whiteMarble);
    g.box(64, 0, 15 - s * 3, 140, stepTop, 17 - s * 3, whiteMarble);
  }

  // Corner carved blossom planter pedestals & spring balustrades along outer flanks
  for (const [px0, px1] of [
    [16, 36],
    [168, 188],
  ]) {
    for (const [pz0, pz1] of [
      [22, 38],
      [90, 106],
    ]) {
      g.box(px0, 16, pz0, px1, 23, pz1, whiteMarble);
      g.box(px0 + 2, 24, pz0 + 2, px1 - 2, 26, pz1 - 2, springLeaf);
      stampBlossomCluster(g, Math.floor((px0 + px1) / 2), 28, Math.floor((pz0 + pz1) / 2), 6, blossomPink, saffronSilk);
    }
    // Side wing carved stone balustrades
    for (const bz of [24, 103]) {
      g.box(px0, 16, bz, px1, 18, bz + 1, whiteMarble);
      g.box(px0, 24, bz, px1, 25, bz + 1, whiteMarble);
      for (let bx = px0 + 2; bx <= px1 - 2; bx += 5) {
        g.box(bx, 18, bz, bx + 1, 24, bz + 1, warmLimestone);
      }
    }
  }

  // 2. Four main octagonal vermilion paifang columns + flanking twin z-braced buttress piers
  const pillarXs = [44, 78, 126, 160];
  for (const px of pillarXs) {
    const isCenterPair = px === 78 || px === 126;
    const topY = isCenterPair ? 92 : 76;
    for (const pz of [cz - 10, cz + 10]) {
      // Carved white-marble drum base
      lathe(g, px, pz, [[16, 6], [19, 6.5], [23, 5], [25, 4]], whiteMarble);
      // Vermilion lacquer column shaft
      g.box(px - 3, 25, pz - 3, px + 3, topY, pz + 3, redLacquer);
      // Brass collar bands
      g.box(px - 4, 26, pz - 4, px + 4, 27, pz + 4, burnishedBrass, MAT_METAL);
      g.box(px - 4, topY - 4, pz - 4, px + 4, topY - 2, pz + 4, burnishedBrass, MAT_METAL);
    }
    // Longitudinal tie beams & carved flower-lattice spandrel between front/rear column pair
    g.box(px - 2, 58, cz - 10, px + 2, 63, cz + 10, redLacquer);
    g.box(px - 2, topY - 7, cz - 12, px + 2, topY, cz + 12, darkOak);
    // Stone lion / spring lamb plinth guardian finials at front & back
    g.box(px - 2, 16, cz + 16, px + 2, 22, cz + 20, whiteMarble);
    g.ellipsoid(px, 24, cz + 18, 2.5, 3, 2.5, gildedGold, MAT_METAL);
  }

  // 3. Multi-tier mortised lintel beams, gold-inscribed festival tablet & dougong bracket sets
  // Side bay lintels (x = 44..78 and 126..160)
  for (const [bx0, bx1] of [
    [41, 81],
    [123, 163],
  ]) {
    g.box(bx0, 62, cz - 11, bx1, 67, cz + 11, redLacquer);
    g.box(bx0, 68, cz - 13, bx1, 73, cz + 13, darkOak);
    for (let dx = bx0 + 4; dx <= bx1 - 4; dx += 7) {
      g.box(dx - 1, 73, cz - 16, dx + 1, 76, cz + 16, honeyCedar);
    }
    relief(g, bx0 + 6, 63, cz + 12, bx1 - bx0 - 12, 4, gildedGold);
    relief(g, bx0 + 6, 63, cz - 12, bx1 - bx0 - 12, 4, gildedGold);
  }

  // Grand central bay lintel & imperial spring-plowing plaque (x = 75..129, y = 74..92)
  g.box(75, 74, cz - 12, 129, 80, cz + 12, redLacquer);
  g.box(74, 81, cz - 14, 130, 87, cz + 14, darkOak);
  for (let dx = 78; dx <= 126; dx += 8) {
    g.box(dx - 2, 87, cz - 18, dx + 2, 91, cz + 18, honeyCedar);
  }
  // Ceremonial inscribed spring plaque on front & back faces
  for (const pz of [cz - 13, cz + 13]) {
    g.box(90, 77, pz, 114, 89, pz, cobaltSilk);
    relief(g, 89, 76, pz, 26, 14, gildedGold);
    g.box(95, 81, pz, 109, 85, pz, gildedGold, MAT_METAL);
  }

  // 4. Double-eave jade-glazed hipped paifang roofs with golden upturned ridge crests
  lockRoof(g, {
    x0: 36,
    x1: 82,
    z0: cz - 16,
    z1: cz + 16,
    plate: 76,
    rise: 20,
    hip: true,
    kick: 4,
    sag: 2,
    cover: jadeTile,
    wall: redLacquer,
    over: 8,
  });
  lockRoof(g, {
    x0: 122,
    x1: 168,
    z0: cz - 16,
    z1: cz + 16,
    plate: 76,
    rise: 20,
    hip: true,
    kick: 4,
    sag: 2,
    cover: jadeTile,
    wall: redLacquer,
    over: 8,
  });
  // Central tall double-eave paifang crown roof
  lockRoof(g, {
    x0: 70,
    x1: 134,
    z0: cz - 18,
    z1: cz + 18,
    plate: 92,
    rise: 28,
    hip: true,
    kick: 6,
    sag: 3,
    cover: jadeTile,
    wall: redLacquer,
    over: 10,
  });
  // Golden ridge spine & dragon-tail chiwen finials
  g.box(80, 121, cz - 1, 124, 125, cz + 1, gildedGold, MAT_METAL);
  g.box(78, 122, cz - 2, 81, 130, cz + 2, gildedGold, MAT_METAL);
  g.box(123, 122, cz - 2, 126, 130, cz + 2, gildedGold, MAT_METAL);
  lathe(g, cx, cz, [[125, 3.5], [131, 2.2], [138, 4.0], [143, 1.2]], gildedGold, MAT_METAL);

  // Floral garland beams & suspended blossom lanterns under side and central eaves (strictly y >= 59!)
  for (const lx of [58, 90, 114, 146]) {
    for (const lz of [cz - 15, cz + 15]) {
      const topY = lx === 90 || lx === 114 ? 74 : 69;
      stampHangingLantern(g, lx, topY, lz, 3.5, 4, warmLanternGlow, gildedGold);
    }
  }
  for (let fx = 46; fx <= 158; fx += 14) {
    stampBlossomCluster(g, fx, 75, cz + 14, 3.5, blossomPink, petalIvory);
    stampBlossomCluster(g, fx, 75, cz - 14, 3.5, blossomPink, saffronSilk);
  }

  // Overhead bamboo-and-silk spring festival pergola trellis spanning forecourt & rear plaza (y = 66..70)
  // Ensures generous plaza canopy coverage >= 0.45 while keeping central clearPassage y = 16..56 completely open!
  for (const pz of [28, 40, 88, 100]) {
    for (const px of [44, 160]) {
      g.box(px - 2, 16, pz - 2, px + 2, 68, pz + 2, redLacquer);
    }
    g.box(42, 66, pz - 1, 162, 68, pz + 1, honeyCedar);
  }
  for (let tx = 44; tx <= 160; tx += 12) {
    g.box(tx - 1, 67, 26, tx + 1, 69, 102, bambooGreen);
  }

  // Clear central walkthrough corridor BEFORE pruning & draping
  const clearPassage = { x0: 84, x1: 120, y0: 16, y1: 56, z0: 24, z1: 104 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  g.pruneFloatingVoxels({ policy: 'ground' });

  // 5. Continuous `drape` spring green, rose-pink & saffron silk bunting swags anchored across overhead trellis (y >= 60)
  for (const bz of [28, 40, 52, 76, 88, 100]) {
    drape(
      g,
      58,
      7,
      (ix, iy) => {
        const u = ix / 58;
        const v = iy / 7;
        const x = Math.round(44 + u * 116);
        const catenary = Math.sin(((u * 3) % 1) * Math.PI) * 4.5;
        const y = clampInt(67 - v * (3 + catenary), 59, 68);
        const z = clampInt(bz + Math.sin(u * Math.PI * 6) * 1.5, 22, 106);
        return [x, y, z];
      },
      (x, y) => {
        const seg = Math.floor(x / 8) % 3;
        if (y % 4 === 0) return gildedGold(x, y, bz);
        return seg === 0 ? springMintSilk(x, y, bz) : seg === 1 ? blossomPink(x, y, bz) : saffronSilk(x, y, bz);
      },
      MAT_MATTE
    );
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Spring plowing ceremonial three-bay paifang gatehouse with overhead bunting canopy and walkable avenue',
    deck: { x0: 20, x1: 184, z0: 24, z1: 104, y: 15 },
    clearPassage,
    canopyY: 59,
  };

  const h = finish(id, g, ctx, { civicStructureMeta });
  return shiftHandleY(h, -0.75);
}

/**
 * 2. 河灯许愿埠 (`c8_fest_summer_lantern_pier`)
 * Cutwater bluestone embankment piers & pegged-cedar cantilevered river deck,
 * upturned-eave four-corner summer waterside pavilion & twin tea-bench galleries,
 * water-step launch apron with moored lotus lanterns, and dense warm-orange lotus lantern canopy.
 */
export function buildSummerLanternPier(id, ctx = {}) {
  const vs = 1 / 16;
  const g = grid(156, 138, 196, vs);
  const cx = 78;

  // 1. Cutwater bluestone embankment & river-pier foundation (y = 0..15)
  g.box(16, 0, 14, 140, 12, 162, bluestone);
  // Protruding river-launch low water landing & moored river-surface apron (z = 163..184, y = 0..10)
  g.box(28, 0, 163, 128, 7, 184, darkBasalt);
  g.box(32, 8, 163, 124, 11, 174, bluestone);
  g.box(36, 12, 163, 120, 13, 168, bluestone);

  // Pegged oiled-cedar wide pier planking over y = 13..15
  g.box(18, 13, 16, 138, 15, 160, honeyCedar);
  for (let z = 20; z <= 156; z += 12) {
    g.box(16, 11, z, 140, 13, z + 2, darkOak);
  }
  // Shoreward stone entry steps (z = 6..13)
  for (let s = 0; s < 3; s += 1) {
    g.box(50, 0, 11 - s * 2, 106, 13 - s * 3, 13 - s * 2, warmLimestone);
  }

  // Moored glowing floating lotus river-lanterns along water-step launch apron
  for (const [lx, lz] of [
    [42, 179],
    [64, 181],
    [92, 180],
    [114, 178],
  ]) {
    g.ellipsoid(lx, 9, lz, 4.5, 1.5, 4.5, springLeaf);
    g.ellipsoid(lx, 11, lz, 3.2, 2.2, 3.2, blossomPink);
    g.ellipsoid(lx, 12, lz, 1.8, 2.0, 1.8, warmLanternGlow, MAT_GLOW);
  }

  // 2. Waterside cedar balustrades, mooring bollards & left/right tea-viewing benches
  for (const sx of [20, 135]) {
    g.box(sx, 16, 18, sx + 1, 24, 158, darkOak);
    g.box(sx - 1, 24, 18, sx + 2, 25, 158, honeyCedar);
    for (let z = 22; z <= 156; z += 16) {
      g.box(sx - 1, 16, z, sx + 2, 28, z + 2, redLacquer);
      g.box(sx - 1, 28, z, sx + 2, 29, z + 2, gildedGold, MAT_METAL);
    }
  }
  // Left & right covered riverside tea-viewing benches & low tables (outside central clearPassage x = 56..100)
  for (const [bx0, bx1, tx0, tx1] of [
    [24, 34, 37, 45],
    [122, 132, 111, 119],
  ]) {
    for (const bz of [44, 84, 124]) {
      g.box(bx0, 16, bz - 10, bx1, 22, bz + 10, warmPine);
      g.box(tx0, 16, bz - 7, tx1, 24, bz + 7, darkOak);
      // Tea kettle & lotus lantern centerpiece on table
      lathe(g, Math.floor((tx0 + tx1) / 2), bz - 2, [[25, 2], [28, 2.5], [30, 1.2]], celadonGlaze);
      g.ellipsoid(Math.floor((tx0 + tx1) / 2), 27, bz + 3, 2, 2.2, 2, warmLanternGlow, MAT_GLOW);
    }
  }

  // 3. Eight pavilion & corridor columns + double-eave upturned-corner azure-glazed summer pavilion roof
  const colXs = [28, 52, 104, 128];
  const colZs = [32, 74, 116, 148];
  for (const px of colXs) {
    for (const pz of colZs) {
      const isInner = (px === 52 || px === 104) && (pz === 74 || pz === 116);
      const colTop = isInner ? 90 : 68;
      g.box(px - 3, 16, pz - 3, px + 3, 19, pz + 3, bluestone);
      g.box(px - 2, 20, pz - 2, px + 2, colTop, pz + 2, redLacquer);
    }
  }

  // Perimeter band beams & carved fretwork eave valance (y = 63..69)
  g.box(26, 64, 30, 130, 68, 34, darkOak);
  g.box(26, 64, 146, 130, 68, 150, darkOak);
  g.box(26, 64, 30, 30, 68, 150, darkOak);
  g.box(126, 64, 30, 130, 68, 150, darkOak);
  for (const pz of [74, 116]) {
    g.box(26, 65, pz - 2, 130, 68, pz + 2, honeyCedar);
  }

  // Lower continuous gallery hipped roof (y = 68..90)
  lockRoof(g, {
    x0: 26,
    x1: 130,
    z0: 30,
    z1: 150,
    plate: 68,
    rise: 20,
    hip: true,
    kick: 6,
    sag: 3,
    cover: azureTile,
    wall: redLacquer,
    over: 9,
  });

  // Upper clerestory lantern cupola above central pavilion (x = 50..106, z = 72..118, y = 86..126)
  g.box(50, 84, 72, 106, 92, 118, redLacquer);
  g.clearBox(55, 84, 77, 101, 90, 113);
  lockRoof(g, {
    x0: 48,
    x1: 108,
    z0: 70,
    z1: 120,
    plate: 92,
    rise: 24,
    hip: true,
    kick: 7,
    sag: 3,
    cover: azureTile,
    wall: darkOak,
    over: 9,
  });
  lathe(g, cx, 95, [[116, 4], [122, 2.5], [128, 3.8], [133, 1.0]], gildedGold, MAT_METAL);

  // 4. Dense hanging warm-orange lotus lantern matrix suspended from eaves & purlins (all y >= 58!)
  for (const lx of [22, 40, 64, 92, 116, 134]) {
    for (const lz of [32, 54, 74, 95, 116, 138, 154]) {
      stampHangingLantern(g, lx, 68, lz, 3.2, 3.5, warmLanternGlow, burnishedBrass);
    }
  }

  const clearPassage = { x0: 58, x1: 98, y0: 16, y1: 56, z0: 24, z1: 156 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  g.pruneFloatingVoxels({ policy: 'ground' });

  // 5. Flowing summer indigo & coral-gold wish-ribbon `drape` curtains between side gallery columns
  for (const sx of [28, 128]) {
    for (const [z0, z1] of [
      [34, 72],
      [76, 114],
      [118, 146],
    ]) {
      drape(
        g,
        24,
        7,
        (ix, iy) => {
          const u = ix / 24;
          const v = iy / 7;
          const z = Math.round(z0 + u * (z1 - z0));
          const arch = Math.sin(u * Math.PI) * 5;
          const y = clampInt(65 - v * (3 + arch), 58, 66);
          const x = sx + Math.round(Math.sin(u * Math.PI * 2) * 1);
          return [x, y, z];
        },
        (x, y, z) => ((z + y) % 5 === 0 ? gildedGold(x, y, z) : orangeCloth(x, y, z)),
        MAT_MATTE
      );
    }
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Summer river-lantern wishing pier with double-eave waterside pavilion and suspended lotus lantern array',
    deck: { x0: 20, x1: 136, z0: 20, z1: 158, y: 15 },
    clearPassage,
    canopyY: 58,
  };

  const h = finish(id, g, ctx, { civicStructureMeta });
  return shiftHandleY(h, -0.75);
}

/**
 * 3. 南瓜灯笼廊 (`c8_fest_autumn_pumpkin_arcade`)
 * Red-brick & ochre-ashlar harvest arcade foundation flanked by grain-sheaf & pumpkin side bays,
 * 5 heavy curved dark-oak rib arches interwoven with autumn maple vines, giant glowing pumpkin lanterns,
 * harvest cloth swags, and an elevated bronze harvest wheat-bell in the front crown gable.
 */
export function buildAutumnPumpkinArcade(id, ctx = {}) {
  const vs = 1 / 16;
  const g = grid(142, 126, 168, vs);
  const cx = 71;

  // 1. Red-brick & ochre-stone stepped market foundation (y = 0..15, spanX = 131 >= 120)
  g.box(6, 0, 12, 136, 12, 156, redBrick);
  g.box(8, 13, 14, 134, 15, 154, cobblePaver);
  for (const z of [12, 155]) g.box(6, 12, z, 136, 16, z + 1, ochreStone);
  for (const x of [6, 135]) g.box(x, 12, 12, x + 1, 16, 156, ochreStone);
  for (let s = 0; s < 3; s += 1) {
    g.box(44, 0, 157 + s * 3, 98, 13 - s * 3, 159 + s * 3, ochreStone);
    g.box(44, 0, 9 - s * 3, 98, 13 - s * 3, 11 - s * 3, ochreStone);
  }

  // 2. Flanking harvest display bays (grain sacks, golden hay bales & carved pumpkins at x = 16..38 and 104..126)
  const ribZs = [24, 54, 84, 114, 144];
  for (let b = 0; b < 4; b += 1) {
    const bz0 = ribZs[b] + 5;
    const bz1 = ribZs[b + 1] - 5;
    const bzm = Math.floor((bz0 + bz1) / 2);
    // Left bay: stacked golden hay bales & giant harvest pumpkins
    g.box(18, 16, bz0, 36, 25, bz1, goldenStraw);
    g.box(20, 26, bz0 + 3, 33, 33, bz1 - 3, wheatGold);
    g.ellipsoid(34, 21, bzm, 5, 4.5, 5, pumpkinOrange);
    g.box(34, 25, bzm, 35, 27, bzm, bambooGreen);
    // Right bay: oak harvest display shelf with pumpkins, cider casks & apple baskets
    g.box(106, 16, bz0, 124, 26, bz1, weatheredPlank);
    g.ellipsoid(112, 30, bzm - 4, 4.5, 4, 4.5, pumpkinOrange);
    g.ellipsoid(118, 29, bzm + 4, 3.8, 3.5, 3.8, pumpkinRib);
    g.box(114, 30, bzm - 4, 114, 31, bzm - 4, warmLanternGlow, MAT_GLOW);
  }

  // 3. Five heavy curved dark-oak Gothic/harvest rib arches spanning x = 18..124 up to crown y = 104
  for (const rz of ribZs) {
    // Brick & stone springer buttresses (y = 16..46)
    g.box(14, 16, rz - 4, 26, 46, rz + 4, redBrick);
    g.box(116, 16, rz - 4, 128, 46, rz + 4, redBrick);
    g.box(13, 45, rz - 5, 27, 47, rz + 5, ochreStone);
    g.box(115, 45, rz - 5, 129, 47, rz + 5, ochreStone);

    // Curved laminated dark-oak rib arch from springers to apex (cx, 102)
    for (let t = 0; t <= 48; t += 1) {
      const ang = (t / 48) * Math.PI;
      const ax = Math.round(cx - Math.cos(ang) * 51);
      const ay = Math.round(46 + Math.sin(ang) * 54);
      g.box(ax - 2, ay - 2, rz - 3, ax + 2, ay + 2, rz + 3, darkOak);
      if (t % 6 === 0) {
        g.box(ax - 3, ay - 2, rz - 3, ax + 3, ay + 2, rz + 3, burnishedBrass, MAT_METAL);
      }
    }
  }

  // Longitudinal timber purlins, ridge spine & dense autumn maple-vine pergola canopy (y = 66..106)
  for (let t = 6; t <= 42; t += 4) {
    const ang = (t / 48) * Math.PI;
    const ax = Math.round(cx - Math.cos(ang) * 51);
    const ay = Math.round(46 + Math.sin(ang) * 54);
    g.box(ax - 1, ay + 1, 18, ax + 1, ay + 3, 150, honeyCedar);
    // Dense maple & grapevine foliage blanket across vault ribs
    for (let z = 20; z <= 148; z += 3) {
      const leafMat = (z + t) % 3 === 0 ? autumnMaple : (z + t) % 3 === 1 ? harvestAmber : goldenStraw;
      g.ellipsoid(ax, ay + 4, z, 3.2, 2.0, 2.5, leafMat);
    }
  }

  // 4. Giant glowing carved Pumpkin Lanterns suspended along vault crown & side ribs (y >= 62!)
  for (const lz of [38, 69, 99, 129]) {
    // Central giant pumpkin chandelier
    g.box(cx, 90, lz, cx, 99, lz, wroughtIron, MAT_METAL);
    g.ellipsoid(cx, 84, lz, 6.5, 5.5, 6.5, pumpkinOrange);
    g.box(cx - 3, 83, lz + 5, cx + 3, 86, lz + 6, warmLanternGlow, MAT_GLOW);
    g.box(cx - 3, 83, lz - 6, cx + 3, 86, lz - 5, warmLanternGlow, MAT_GLOW);
    g.box(cx - 1, 89, lz - 1, cx + 1, 92, lz + 1, bambooGreen);
    // Flanking smaller pumpkin lanterns
    for (const sx of [42, 100]) {
      g.box(sx, 72, lz, sx, 79, lz, wroughtIron, MAT_METAL);
      g.ellipsoid(sx, 67, lz, 4.5, 4.0, 4.5, pumpkinRib);
      g.box(sx - 2, 66, lz + 3, sx + 2, 68, lz + 4, emberCoreGlow, MAT_GLOW);
    }
  }

  // Front & rear harvest bell belfry crown atop apex (z = 144, y = 102..120)
  g.box(cx - 8, 100, 141, cx - 5, 116, 147, darkOak);
  g.box(cx + 5, 100, 141, cx + 8, 116, 147, darkOak);
  g.box(cx - 10, 116, 140, cx + 10, 120, 148, honeyCedar);
  lathe(g, cx, 144, [[105, 5.0], [108, 4.2], [113, 2.8], [116, 1.5]], burnishedBrass, MAT_METAL);

  const clearPassage = { x0: 46, x1: 96, y0: 16, y1: 56, z0: 18, z1: 150 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  g.pruneFloatingVoxels({ policy: 'ground' });

  // 5. Harvest amber & crimson `drape` market valances hung along outer arch springers (y >= 58)
  for (const sx of [25, 117]) {
    drape(
      g,
      60,
      7,
      (ix, iy) => {
        const u = ix / 60;
        const v = iy / 7;
        const z = Math.round(24 + u * 120);
        const sag = Math.sin(((u * 4) % 1) * Math.PI) * 5;
        const y = clampInt(68 - v * (3 + sag), 58, 70);
        return [sx, y, z];
      },
      (x, y, z) => (Math.floor(z / 6) % 2 === 0 ? orangeCloth(x, y, z) : crimsonSilk(x, y, z)),
      MAT_MATTE
    );
  }

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Autumn harvest vaulted timber rib arcade draped in maple foliage and giant glowing pumpkin lanterns',
    deck: { x0: 16, x1: 126, z0: 16, z1: 152, y: 15 },
    clearPassage,
    canopyY: 60,
  };

  const h = finish(id, g, ctx, { civicStructureMeta });
  return shiftHandleY(h, -0.75);
}

/**
 * 4. 冬至暖炉亭 (`c8_fest_winter_solstice_pavilion`)
 * Stepped frost-white granite octagonal high podium, 8 crimson-pine pillars supporting a
 * two-tier snow-dusted cerulean-glazed octagonal rotunda roof, central stone Winter Solstice
 * Sacred Hearth & chimney flue, pine-bough crimson garlands, and unobstructed southern promenade.
 */
export function buildWinterSolsticePavilion(id, ctx = {}) {
  const vs = 1 / 16;
  const g = grid(176, 174, 176, vs);
  const cx = 88;
  const cz = 88;

  // Anti-FLAT_PATCH 14x14 (0.875m < 1.5m) stone slab & timber coffer helpers with low vertex fragmentation
  const podiumStone = (x, y, z) => {
    if (x % 14 === 0 || z % 14 === 0 || y === 6) return 0xc5bba8;
    return ((Math.floor(x / 14) + Math.floor(z / 14)) % 2 === 0) ? 0xe4dccb : 0xdad1bf;
  };
  const deckStone = (x, z, oct) => {
    if (x % 12 === 0 || z % 12 === 0) return 0x676259;
    const onWalk = Math.abs(x - cx) <= 10 || Math.abs(z - cz) <= 10;
    if (onWalk) return ((Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0) ? 0xd6cab4 : 0xc8bca6;
    return oct <= 32 ? 0x827c72 : 0x8e887d;
  };
  const cofferCeiling = (x, z) => {
    if (x % 10 === 0 || z % 10 === 0) return 0x4e311f;
    return ((Math.floor(x / 10) + Math.floor(z / 10)) % 2 === 0) ? 0x745036 : 0x66452e;
  };
  const roofPaint = (x, y, z, isSnow) => {
    const seam = x % 14 === 0 || z % 14 === 0;
    if (isSnow) return seam ? 0xd8e6f2 : 0xedf4fa;
    return seam || y % 4 === 0 ? 0x2f5a86 : 0x356d96;
  };

  // 1. Stepped octagonal white-granite & bluestone podium (y = 0..16)
  for (let z = 12; z <= 164; z += 1) {
    for (let x = 12; x <= 164; x += 1) {
      const oct = Math.max(Math.abs(x - cx), Math.abs(z - cz), (Math.abs(x - cx) + Math.abs(z - cz)) * 0.72);
      if (oct <= 74) {
        fillCol(g, x, 0, 12, z, podiumStone);
        if (oct <= 71) {
          const dCol = deckStone(x, z, oct);
          fillCol(g, x, 13, 15, z, dCol);
        } else {
          fillCol(g, x, 13, 16, z, podiumStone);
        }
      }
    }
  }
  // Four cardinal stepped stone approaches
  for (let s = 0; s < 3; s += 1) {
    const top = 13 - s * 3;
    g.box(66, 0, 162 + s * 3, 110, top, 164 + s * 3, podiumStone);
    g.box(66, 0, 12 - s * 3, 110, top, 14 - s * 3, podiumStone);
    g.box(162 + s * 3, 0, 66, 164 + s * 3, top, 110, podiumStone);
    g.box(12 - s * 3, 0, 66, 14 - s * 3, top, 110, podiumStone);
  }

  // 2. Eight heavy crimson-pine perimeter pillars on carved frost-stone plinths
  const pillarRadius = 60;
  const pillarCoords = [];
  for (let k = 0; k < 8; k += 1) {
    const ang = ((k + 0.5) * Math.PI) / 4;
    const px = Math.round(cx + Math.cos(ang) * pillarRadius);
    const pz = Math.round(cz + Math.sin(ang) * pillarRadius);
    pillarCoords.push([px, pz]);
    g.box(px - 4, 16, pz - 4, px + 4, 21, pz + 4, bluestone);
    g.box(px - 3, 22, pz - 3, px + 3, 76, pz + 3, redLacquer);
    g.box(px - 4, 70, pz - 4, px + 4, 74, pz + 4, burnishedBrass, MAT_METAL);
  }

  // Perimeter tie-beams at y = 67..73 connecting all 8 pillars + carved benches on northern & side bays
  for (let k = 0; k < 8; k += 1) {
    const [x0, z0] = pillarCoords[k];
    const [x1, z1] = pillarCoords[(k + 1) % 8];
    strand(g, [[x0, 71, z0], [x1, 71, z1]], darkOak, 2.2);
    strand(g, [[x0, 67, z0], [x1, 67, z1]], redLacquer, 1.6);
    if (k % 2 === 1 && z0 < 120 && z1 < 120) {
      strand(g, [[x0, 18, z0], [x1, 18, z1]], warmPine, 2.0);
    }
  }

  // 3. Central Stone Winter Solstice Sacred Hearth (shifted slightly north to czH = 74)
  const czH = 74;
  lathe(g, cx, czH, [[16, 16], [22, 15], [32, 13], [46, 9], [76, 6]], bluestone);
  g.ellipsoid(cx, 27, czH, 9, 7, 9, emberCoreGlow, MAT_GLOW);
  g.ellipsoid(cx, 32, czH, 5, 6, 5, warmLanternGlow, MAT_GLOW);
  lathe(g, cx, czH, [[38, 13.5], [44, 11], [50, 8.5]], hammeredCopper, MAT_METAL);

  // Side New-Year Solstice Bronze Prayer Bell Frame inside northwest bay (x = 40..58, z = 44..60)
  g.box(42, 16, 48, 45, 52, 51, darkOak);
  g.box(55, 16, 48, 58, 52, 51, darkOak);
  g.box(40, 52, 47, 60, 55, 52, redLacquer);
  lathe(g, 50, 49, [[34, 4.5], [39, 3.8], [46, 2.5], [51, 1.2]], burnishedBrass, MAT_METAL);

  // 4. Two-tier snow-dusted cerulean octagonal rotunda roof with solid attic & coffered cedar underside (y = 74..152)
  for (let y = 74; y <= 102; y += 1) {
    const tierY = Math.floor((y - 74) / 2) * 2;
    const t = tierY / 28;
    const rOuter = Math.round(72 - t * 34 + Math.pow(1 - t, 3) * 4);
    for (let z = cz - rOuter - 1; z <= cz + rOuter + 1; z += 1) {
      for (let x = cx - rOuter - 1; x <= cx + rOuter + 1; x += 1) {
        const oct = Math.max(Math.abs(x - cx), Math.abs(z - cz), (Math.abs(x - cx) + Math.abs(z - cz)) * 0.72);
        if (oct <= rOuter) {
          if (y <= 75 && oct <= rOuter - 3) {
            g.set(x, y, z, cofferCeiling(x, z), MAT_MATTE);
          } else {
            const ang = Math.atan2(z - cz, x - cx);
            const isSnow = oct >= rOuter - 1.5 && (t <= 0.16 || t >= 0.72 + 0.08 * Math.cos(ang * 8));
            g.set(x, y, z, roofPaint(x, y, z, isSnow), MAT_MATTE);
          }
        }
      }
    }
  }
  // Clerestory octagonal drum (y = 102..114, r = 38)
  for (let y = 102; y <= 114; y += 1) {
    for (let z = cz - 39; z <= cz + 39; z += 1) {
      for (let x = cx - 39; x <= cx + 39; x += 1) {
        const oct = Math.max(Math.abs(x - cx), Math.abs(z - cz), (Math.abs(x - cx) + Math.abs(z - cz)) * 0.72);
        if (oct <= 38) {
          const isLouvre = oct >= 36 && y >= 105 && y <= 110 && (Math.abs(x - cx) <= 9 || Math.abs(z - cz) <= 9);
          const col = isLouvre ? 0xffd782 : (x % 12 === 0 || z % 12 === 0 ? 0x7d1b1a : 0x9e2422);
          g.set(x, y, z, col, isLouvre ? MAT_GLOW : MAT_MATTE);
        }
      }
    }
  }
  // Upper snow-laden octagonal spire roof (y = 114..152, r = 46 -> 4)
  for (let y = 114; y <= 152; y += 1) {
    const tierY = Math.floor((y - 114) / 2) * 2;
    const t = tierY / 38;
    const rOuter = Math.max(3, Math.round(46 * (1 - t) + Math.pow(1 - t, 3) * 3));
    for (let z = cz - rOuter - 1; z <= cz + rOuter + 1; z += 1) {
      for (let x = cx - rOuter - 1; x <= cx + rOuter + 1; x += 1) {
        const oct = Math.max(Math.abs(x - cx), Math.abs(z - cz), (Math.abs(x - cx) + Math.abs(z - cz)) * 0.72);
        if (oct <= rOuter) {
          if (y === 114 && oct > 38) {
            g.set(x, y, z, cofferCeiling(x, z), MAT_MATTE);
          } else {
            const ang = Math.atan2(z - cz, x - cx);
            const isSnow = t <= 0.16 || t >= 0.58 + 0.08 * Math.cos(ang * 8);
            g.set(x, y, z, roofPaint(x, y, z, isSnow), MAT_MATTE);
          }
        }
      }
    }
  }
  // Gilded solstice sun finial crown (y = 152..166)
  lathe(g, cx, cz, [[151, 5], [156, 2.5], [161, 4.2], [166, 1.2]], gildedGold, MAT_METAL);

  // Pine-bough garlands & warm solstice lanterns hung from the 8 eave corners (y >= 60)
  for (const [px, pz] of pillarCoords) {
    stampBlossomCluster(g, px, 72, pz, 4, crimsonSilk, gildedGold);
    const lx = Math.round(cx + (px - cx) * 1.08);
    const lz = Math.round(cz + (pz - cz) * 1.08);
    stampHangingLantern(g, lx, 74, lz, 3.2, 3.5, warmLanternGlow, gildedGold);
  }

  // Unobstructed southern walkthrough promenade (x = 56..120, y = 16..56, z = 98..146)
  const clearPassage = { x0: 56, x1: 120, y0: 16, y1: 56, z0: 98, z1: 146 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  g.pruneFloatingVoxels({ policy: "ground" });

  // 5. Continuous pine-green & crimson solstice garlands between perimeter columns + wind-reactive clothParts banners (C)
  for (let k = 0; k < 8; k += 1) {
    const [x0, z0] = pillarCoords[k];
    const [x1, z1] = pillarCoords[(k + 1) % 8];
    strand(
      g,
      [
        [x0, 69, z0],
        [Math.round((x0 + x1) * 0.5), 63, Math.round((z0 + z1) * 0.5)],
        [x1, 69, z1],
      ],
      0x265236,
      1.6
    );
    g.ellipsoid(Math.round((x0 + x1) * 0.5), 63, Math.round((z0 + z1) * 0.5), 2.2, 2.2, 2.2, 0xb6262a);
  }

  const civicStructureMeta = {
    archetype: "plaza_pavilion_stall",
    purpose: "Winter solstice snow-crowned octagonal hearth pavilion with central sacred brazier and walkable promenade",
    deck: { x0: 36, x1: 140, z0: 36, z1: 140, y: 15 },
    clearPassage,
    canopyY: 60,
  };

  const h = finish(id, g, ctx, { civicStructureMeta, clothParts: SOLSTICE_PAVILION_CLOTH_PARTS });
  return shiftHandleY(h, -0.75);
}

/* ==========================================================================
 * GROUP B: 5 SEASONAL PRAYER, FIREWORK, HARVEST & SOLSTICE PROPS (`0.0068m - 0.0072m`)
 * ========================================================================== */

/**
 * 5. 祈年风车架 (`c8_fest_spring_pinwheel_prayer_rack`)
 * `vs = 0.0070m` -> ~0.81m x 0.90m x 0.43m (`<= 1.20m`)
 * Blossom-and-moss timber garden stand, 3-tier vermilion bamboo lattice rack,
 * 9 colorful 4-blade pinwheels, and hanging wooden prayer `ema` plaques.
 */
export function buildSpringPinwheelPrayerRack(id, ctx = {}) {
  const vs = 0.007;
  const g = grid(124, 136, 70, vs);

  // Mossy cedar & pebble garden base (y = 0..8)
  g.box(10, 0, 12, 114, 5, 58, darkOak);
  g.box(13, 6, 15, 111, 8, 55, springLeaf);
  for (const [fx, fz, col] of [
    [22, 48, blossomPink],
    [46, 50, saffronSilk],
    [78, 49, petalIvory],
    [102, 47, blossomPink],
  ]) {
    g.ellipsoid(fx, 10, fz, 4, 2.5, 4, col);
  }

  // Twin stepped vermilion A-frame uprights & 3 horizontal bamboo crossbar tiers
  for (const ux of [18, 106]) {
    strand(g, [[ux, 6, 18], [ux, 114, 34]], redLacquer, 2.8);
    strand(g, [[ux, 6, 52], [ux, 114, 36]], redLacquer, 2.8);
    g.box(ux - 3, 36, 22, ux + 3, 40, 48, honeyCedar);
    g.box(ux - 2, 72, 26, ux + 2, 76, 44, honeyCedar);
  }

  const tiers = [
    { y: 42, z: 44, xs: [34, 62, 90] },
    { y: 76, z: 39, xs: [30, 52, 74, 96] },
    { y: 110, z: 35, xs: [38, 62, 86] },
  ];

  const bladeColors = [crimsonSilk, saffronSilk, cobaltSilk, springMintSilk, blossomPink, magentaSilk];

  tiers.forEach((tier, tIdx) => {
    // Horizontal red-lacquer bamboo rail
    g.box(15, tier.y - 2, tier.z - 2, 109, tier.y + 2, tier.z + 2, redLacquer);
    g.box(14, tier.y - 3, tier.z - 3, 18, tier.y + 3, tier.z + 3, burnishedBrass, MAT_METAL);
    g.box(106, tier.y - 3, tier.z - 3, 110, tier.y + 3, tier.z + 3, burnishedBrass, MAT_METAL);

    // Pinwheels mounted upright along tier rail
    tier.xs.forEach((px, pIdx) => {
      const stemTop = tier.y + 15;
      g.box(px - 1, tier.y + 1, tier.z - 1, px + 1, stemTop, tier.z + 1, bambooGreen);
      const wz = tier.z + 3;
      g.box(px - 1, stemTop - 1, tier.z, px + 1, stemTop + 1, wz + 1, burnishedBrass, MAT_METAL);
      const cA = bladeColors[(tIdx * 2 + pIdx) % bladeColors.length];
      const cB = bladeColors[(tIdx * 2 + pIdx + 2) % bladeColors.length];
      // Four curved pinwheel vanes radiating at 45-degree diagonals
      const dirs = [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ];
      dirs.forEach(([dx, dy], dIdx) => {
        for (let r = 1; r <= 8; r += 1) {
          const vx = px + dx * r;
          const vy = stemTop + dy * r;
          const bulgeX = vx - dy * Math.round(Math.sin((r / 8) * Math.PI) * 2.5);
          const bulgeY = vy + dx * Math.round(Math.sin((r / 8) * Math.PI) * 2.5);
          strand(g, [[vx, vy, wz], [bulgeX, bulgeY, wz + (r > 4 ? 1 : 0)]], dIdx % 2 === 0 ? cA : cB, 0.9);
        }
      });
      g.ellipsoid(px, stemTop, wz + 1, 2, 2, 1.5, petalIvory);
    });

    // Hanging wooden `ema` prayer plaques suspended below each crossbar
    tier.xs.forEach((px, pIdx) => {
      const ey = tier.y - 16;
      g.box(px, tier.y - 5, tier.z, px, tier.y - 2, tier.z, crimsonSilk);
      // Pentagonal roofed cedar ema plaque
      for (let dy = 0; dy <= 10; dy += 1) {
        const hw = dy > 7 ? Math.max(1, 6 - (dy - 7) * 2) : 6;
        g.box(px - hw, ey + dy, tier.z - 1, px + hw, ey + dy, tier.z + 1, warmPine);
      }
      g.box(px - 4, ey + 3, tier.z + 1, px + 4, ey + 6, tier.z + 1, pIdx % 2 === 0 ? crimsonSilk : gildedGold);
    });
  });

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 6. 夏夜烟火架 (`c8_fest_summer_firework_mortar_rack`)
 * `vs = 0.0072m` -> ~0.92m x 0.82m x 0.56m (`<= 1.20m`)
 * Iron-bound fireproof oak sand-box base, 5 fanned banded-brass firework launch mortars,
 * coiled crimson powder fuse, red-lacquer powder caddy box, and glowing incense ignition holder.
 */
export function buildSummerFireworkMortarRack(id, ctx = {}) {
  const vs = 0.0076;
  const g = grid(108, 98, 68, vs);
  const sandBed = paint('plaster', 0xc59b63);

  // Fireproof iron-strapped oak sand-box tray (y = 0..13)
  g.box(8, 0, 10, 100, 12, 58, darkOak);
  g.box(11, 9, 13, 97, 13, 55, sandBed);
  for (const yBand of [3, 10]) {
    g.box(7, yBand, 9, 101, yBand + 1, 10, wroughtIron, MAT_METAL);
    g.box(7, yBand, 58, 101, yBand + 1, 59, wroughtIron, MAT_METAL);
    g.box(7, yBand, 9, 8, yBand + 1, 59, wroughtIron, MAT_METAL);
    g.box(100, yBand, 9, 101, yBand + 1, 59, wroughtIron, MAT_METAL);
  }

  // Twin inclined timber trunnion cheek-frames & locking iron crossbar
  for (const fx of [18, 78]) {
    strand(g, [[fx, 12, 16], [fx, 60, 30]], weatheredPlank, 2.4);
    strand(g, [[fx, 12, 46], [fx, 60, 32]], weatheredPlank, 2.4);
  }
  g.box(15, 38, 27, 81, 42, 35, darkOak);
  g.box(15, 56, 28, 81, 59, 34, wroughtIron, MAT_METAL);

  // 5 fanned burnished-brass & copper firework launch mortar tubes
  const mortars = [
    { x0: 25, x1: 20, z1: 33, col: burnishedBrass, seal: crimsonSilk },
    { x0: 36, x1: 33, z1: 34, col: hammeredCopper, seal: saffronSilk },
    { x0: 48, x1: 48, z1: 35, col: burnishedBrass, seal: cobaltSilk },
    { x0: 60, x1: 63, z1: 34, col: hammeredCopper, seal: crimsonSilk },
    { x0: 71, x1: 76, z1: 33, col: burnishedBrass, seal: springMintSilk },
  ];

  mortars.forEach((m) => {
    const steps = 32;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const mx = Math.round(m.x0 + (m.x1 - m.x0) * t);
      const my = Math.round(14 + t * 64);
      const mz = Math.round(28 + (m.z1 - 28) * t);
      const isHoop = i === 3 || i === 16 || i >= 30;
      const r = isHoop ? 4.4 : 3.8;
      g.ellipsoid(mx, my, mz, r, 1.8, r, isHoop ? wroughtIron : m.col, MAT_METAL);
      if (i === steps) {
        g.ellipsoid(mx, my + 1, mz, 3.8, 1.4, 3.8, m.seal);
        g.ellipsoid(mx, my + 2, mz, 1.5, 1.5, 1.5, gildedGold, MAT_METAL);
      }
    }
    strand(g, [[m.x0, 18, 32], [m.x0, 14, 44]], crimsonSilk, 0.9);
  });

  // Master coiled crimson powder fuse snaking across the front sand bed toward glowing incense punk
  strand(
    g,
    [
      [23, 14, 44],
      [38, 14, 47],
      [54, 14, 43],
      [70, 14, 48],
      [86, 14, 46],
      [90, 20, 48],
    ],
    crimsonSilk,
    1.0
  );

  // Lacquered moisture-proof powder shell caddy box & glowing incense stick stand on right end
  g.box(83, 13, 16, 95, 26, 33, redLacquer);
  g.box(82, 25, 15, 96, 28, 34, gildedGold, MAT_METAL);
  lathe(g, 90, 49, [[13, 3.6], [16, 4.2], [19, 3.0]], burnishedBrass, MAT_METAL);
  strand(g, [[90, 19, 49], [92, 30, 49]], bambooGreen, 0.8);
  g.ellipsoid(92, 31, 49, 1.5, 1.5, 1.5, emberCoreGlow, MAT_GLOW);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 7. 丰收麦垛坛 (`c8_fest_autumn_harvest_sheaf_altar`)
 * `vs = 0.0070m` -> ~0.81m x 0.89m x 0.81m (`<= 1.20m`)
 * Carved wheat-ear sandstone plinth, towering crimson-ribbon-cinched golden wheat sheaf,
 * surrounded by ribbed autumn pumpkins, overflowing apple-and-grape wicker basket, and honey-mead jar.
 */
export function buildAutumnHarvestSheafAltar(id, ctx = {}) {
  const vs = 0.0076;
  const g = grid(96, 108, 96, vs);
  const cx = 48;
  const cz = 48;
  const sandstonePlinth = paint('plaster', 0xc99c62);

  // Relief-carved octagonal golden-sandstone harvest altar base (y = 0..14)
  lathe(g, cx, cz, [[0, 35], [4, 35], [6, 33], [11, 32], [14, 30]], sandstonePlinth);
  lathe(g, cx, cz, [[6, 33.4], [8, 33.4]], gildedGold, MAT_METAL);

  // Central hourglass-cinched golden wheat sheaf (y = 14..92)
  lathe(
    g,
    cx,
    cz,
    [
      [14, 15],
      [25, 13],
      [40, 9.5],
      [50, 9.0],
      [63, 12],
      [78, 14.5],
      [87, 10],
      [92, 4.0],
    ],
    wheatGold
  );
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const x1 = cx + Math.round(Math.cos(ang) * 10);
    const z1 = cz + Math.round(Math.sin(ang) * 10);
    const x2 = cx + Math.round(Math.cos(ang) * 19);
    const z2 = cz + Math.round(Math.sin(ang) * 19);
    strand(g, [[x1, 82, z1], [x2, 73, z2], [x2, 66, z2]], goldenStraw, 1.4);
  }

  // Braided crimson-and-gold silk cinch sash & sculpted front bow around waist
  lathe(g, cx, cz, [[43, 12.2], [48, 12.5], [53, 12.2]], crimsonSilk);
  lathe(g, cx, cz, [[46, 12.8], [49, 12.8]], gildedGold, MAT_METAL);
  g.ellipsoid(cx - 6, 48, cz + 13, 4, 3, 2, crimsonSilk);
  g.ellipsoid(cx + 6, 48, cz + 13, 4, 3, 2, crimsonSilk);
  strand(g, [[cx - 2, 44, cz + 13], [cx - 6, 26, cz + 16]], crimsonSilk, 1.4);
  strand(g, [[cx + 2, 44, cz + 13], [cx + 6, 26, cz + 16]], crimsonSilk, 1.4);

  // Surrounding harvest offerings atop the sandstone plinth
  for (let lobe = 0; lobe < 6; lobe += 1) {
    const a = (lobe * Math.PI) / 3;
    g.ellipsoid(27 + Math.round(Math.cos(a) * 2), 21, 63 + Math.round(Math.sin(a) * 2), 6.5, 6.5, 6.5, lobe % 2 === 0 ? pumpkinOrange : pumpkinRib);
  }
  strand(g, [[27, 27, 63], [29, 32, 61]], bambooGreen, 1.3);
  g.ellipsoid(39, 18, 72, 5.5, 4.2, 5.5, saffronSilk);

  // Wicker harvest basket overflowing with red apples & purple grapes (front-right)
  lathe(g, 68, 62, [[14, 8], [22, 10.5], [24, 11]], honeyCedar);
  for (const [ax, ay, az, col] of [
    [65, 25, 60, crimsonSilk],
    [71, 25, 59, crimsonSilk],
    [68, 26, 65, saffronSilk],
    [67, 28, 62, magentaSilk],
  ]) {
    g.ellipsoid(ax, ay, az, 3.2, 3.0, 3.2, col);
  }

  // Glazed ceramic honey-mead jar with red cloth stopper seal (rear-right) & rear pumpkin
  lathe(g, 66, 30, [[14, 6], [22, 8.5], [29, 5.5], [33, 6.5]], honeyAmber);
  lathe(g, 66, 30, [[33, 7.0], [36, 5.0]], crimsonSilk);
  g.ellipsoid(29, 20, 31, 7.5, 5.5, 7.5, pumpkinOrange);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 8. 冰雕琉璃柱 (`c8_fest_winter_ice_glazed_pillar`)
 * `vs = 0.0072m` -> ~0.62m x 1.05m x 0.62m (`<= 1.20m`)
 * Frosted bluestone meltwater basin base, faceted translucent-gradient ice-crystal obelisk
 * with warm glowing inner lantern core & snowflake reliefs, crowned by a spread-winged frost-bird sculpture.
 */
export function buildWinterIceGlazedPillar(id, ctx = {}) {
  const vs = 0.0076;
  const g = grid(80, 132, 80, vs);
  const cx = 40;
  const cz = 40;
  const glacierPlaster = paint('plaster', 0x569fd1);
  const cyanCrystal = paint('plaster', 0x99daf5);

  // Frosted bluestone meltwater basin plinth with snow drifts & evergreen sprigs (y = 0..15)
  lathe(g, cx, cz, [[0, 32], [5, 32], [8, 29], [13, 30], [15, 26]], bluestone);
  lathe(g, cx, cz, [[14, 25], [16, 23]], snowCrust);
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2 + Math.PI / 4;
    const px = cx + Math.round(Math.cos(ang) * 22);
    const pz = cz + Math.round(Math.sin(ang) * 22);
    g.ellipsoid(px, 16, pz, 5, 2.5, 5, pineNeedle);
    g.ellipsoid(px, 18, pz, 2.0, 1.8, 2.0, crimsonSilk);
  }

  // Clean faceted octagonal ice-crystal pillar shaft (y = 16..98) with warm inner lantern core
  for (let y = 16; y <= 98; y += 1) {
    const t = (y - 16) / 82;
    const rBase = Math.round(18 - t * 4 + (y > 86 ? (y - 86) * 0.4 : 0));
    for (let z = cz - rBase - 1; z <= cz + rBase + 1; z += 1) {
      for (let x = cx - rBase - 1; x <= cx + rBase + 1; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.71);
        if (oct <= rBase) {
          if (oct <= 5 && y >= 28 && y <= 84) {
            g.set(x, y, z, warmLanternGlow(x, y, z), MAT_GLOW);
          } else {
            const bandMat = t < 0.34 ? glacierPlaster : t < 0.70 ? cyanCrystal : snowCrust;
            g.set(x, y, z, bandMat(x, y, z), MAT_MATTE);
          }
        }
      }
    }
  }

  // Carved crystalline ice buttress fins & warm glowing lantern windows on 4 cardinal faces
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    strand(g, [[cx + dx * 20, 17, cz + dz * 20], [cx + dx * 16, 48, cz + dz * 16], [cx + dx * 17, 92, cz + dz * 17]], iceCrystal, 1.8);
    g.ellipsoid(cx + dx * 14, 56, cz + dz * 14, 2.8, 6, 2.8, warmLanternGlow, MAT_GLOW);
  }

  // Crown capital & sculpted spread-winged Frost-Bird crest (y = 98..126)
  lathe(g, cx, cz, [[98, 18], [101, 20], [104, 13]], snowCrust);
  g.ellipsoid(cx, 110, cz, 6, 7.5, 7.5, frostBlue);
  strand(g, [[cx, 115, cz + 3], [cx, 123, cz + 6], [cx, 125, cz + 9]], iceCrystal, 2.5);
  strand(g, [[cx, 107, cz - 6], [cx, 113, cz - 15], [cx, 118, cz - 20]], glacierDeep, 2.0);
  for (const s of [-1, 1]) {
    for (let w = 1; w <= 10; w += 1) {
      const wx = cx + s * (4 + w * 2);
      const wy = 110 + Math.round(w * 1.2);
      const wz = cz - Math.round(w * 0.5);
      strand(g, [[wx, wy, wz], [wx, wy - 7, wz - 2]], w % 2 === 0 ? iceCrystal : cyanCrystal, 1.5);
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 9. 雪橇礼盒堆 (`c8_fest_winter_sleigh_gift_mound`)
 * `vs = 0.0070m` -> ~0.91m x 0.71m x 0.62m (`<= 1.20m`)
 * Snow-dusted spruce-needle & timber display tray, curved-prow crimson-and-brass wooden sleigh
 * piled high with ribbon-wrapped colorful square & octagonal gift boxes, candy canes, and brass bells.
 */
export function buildWinterSleighGiftMound(id, ctx = {}) {
  const vs = 0.007;
  const g = grid(138, 108, 96, vs);

  // Snow-dusted timber & spruce-bough display tray (y = 0..9)
  g.box(8, 0, 10, 130, 5, 86, darkOak);
  g.box(11, 6, 13, 127, 8, 83, snowCrust);
  for (const [px, pz] of [
    [20, 20],
    [118, 22],
    [22, 76],
    [116, 74],
  ]) {
    g.ellipsoid(px, 10, pz, 9, 3.5, 7, pineNeedle);
    g.ellipsoid(px + 2, 12, pz, 2.5, 2.2, 2.5, gildedGold, MAT_METAL);
  }

  // Twin wrought-iron sleigh runners with curled front scrolls & struts (x = 18..122)
  for (const rz of [26, 70]) {
    g.box(22, 8, rz - 1, 106, 11, rz + 1, wroughtIron, MAT_METAL);
    // Curled front scroll prow (x = 106..124, y = 10..34)
    for (let t = 0; t <= 18; t += 1) {
      const ang = (t / 18) * Math.PI * 0.95;
      const sx = Math.round(106 + Math.sin(ang) * 16);
      const sy = Math.round(21 - Math.cos(ang) * 11);
      g.box(sx - 1, sy - 1, rz - 1, sx + 1, sy + 1, rz + 1, burnishedBrass, MAT_METAL);
    }
    for (const stX of [32, 62, 92]) {
      g.box(stX - 1, 11, rz - 1, stX + 1, 20, rz + 1, wroughtIron, MAT_METAL);
    }
  }

  // Curved crimson-lacquered sleigh tub with brass gunwale trim (x = 20..110, y = 20..46, z = 22..74)
  g.box(22, 20, 23, 106, 24, 73, honeyCedar);
  for (const sz of [23, 71]) {
    for (let x = 20; x <= 108; x += 1) {
      const sideH = x < 38 ? 46 - Math.round((x - 20) * 0.4) : x > 92 ? 36 + Math.round((x - 92) * 0.55) : 37;
      g.box(x, 24, sz, x, sideH, sz + 2, redLacquer);
      g.box(x, sideH, sz, x, sideH + 1, sz + 2, gildedGold, MAT_METAL);
    }
  }
  // High curved sleigh backrest (x = 20..24) & curved dashboard hood (x = 104..108)
  g.box(20, 24, 23, 24, 48, 73, redLacquer);
  g.box(20, 48, 23, 24, 49, 73, gildedGold, MAT_METAL);
  g.box(104, 24, 23, 108, 42, 73, redLacquer);

  // Helper for wrapped holiday gift boxes with cross-ribbons & sculpted top bow
  const stampGiftBox = (x0, y0, z0, x1, y1, z1, boxMat, ribMat) => {
    g.box(x0, y0, z0, x1, y1, z1, boxMat);
    const mx = Math.floor((x0 + x1) / 2);
    const mz = Math.floor((z0 + z1) / 2);
    g.box(mx - 2, y0, z0 - 1, mx + 2, y1 + 1, z1 + 1, ribMat);
    g.box(x0 - 1, y0, mz - 2, x1 + 1, y1 + 1, mz + 2, ribMat);
    g.ellipsoid(mx - 4, y1 + 3, mz, 3.5, 2.5, 2.5, ribMat);
    g.ellipsoid(mx + 4, y1 + 3, mz, 3.5, 2.5, 2.5, ribMat);
  };

  // Stacked colorful gift boxes inside the sleigh bed (y = 24..98)
  stampGiftBox(28, 25, 28, 60, 56, 56, springMintSilk, gildedGold);
  stampGiftBox(56, 25, 38, 88, 54, 68, cobaltSilk, saffronSilk);
  stampGiftBox(66, 25, 26, 98, 48, 44, saffronSilk, crimsonSilk);
  // Second & third tiers of festive parcels + cylindrical hatbox gift
  stampGiftBox(38, 56, 34, 68, 82, 62, crimsonSilk, gildedGold);
  lathe(g, 78, 50, [[54, 12], [74, 12], [76, 12.8]], petalIvory);
  lathe(g, 78, 50, [[63, 12.5], [66, 12.5]], magentaSilk);
  stampGiftBox(48, 82, 40, 68, 98, 58, gildedGold, crimsonSilk);

  // Striped red-and-white candy cane & brass sleigh bells tucked beside the gifts
  for (let i = 0; i <= 26; i += 1) {
    const cy = 44 + i;
    const cxC = i <= 18 ? 92 : 92 + Math.round(Math.sin(((i - 18) / 8) * Math.PI) * 7);
    const yy = i <= 18 ? cy : 62 + Math.round(Math.sin(((i - 18) / 8) * Math.PI * 0.8) * 6);
    g.ellipsoid(cxC, yy, 60, 2.2, 2.2, 2.2, Math.floor(i / 3) % 2 === 0 ? crimsonSilk : petalIvory);
  }
  g.ellipsoid(108, 38, 48, 4, 4, 4, gildedGold, MAT_METAL);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/* ==========================================================================
 * GROUP C: 14 FOUR-SEASON FAIR STALLS, STAGES, SWING, SHED & BELFRY (`0.017m - 0.019m`)
 * ========================================================================== */

/**
 * 10. 新茶品茗摊 (`c8_fest_spring_tea_tasting_stall`)
 * `vs = 0.017m` -> ~2.24m x 2.08m x 1.50m
 * Bamboo-and-walnut tea counter on stone plinth, blossoming bough & slanted cream-jade
 * cloth awning, glowing red-clay charcoal stove boiling a white-porcelain kettle,
 * row of celadon tasting cups, and rear tiered rack of wrapped spring tea cakes.
 */
export function buildSpringTeaTastingStall(id, ctx = {}) {
  const vs = 0.017;
  const g = grid(142, 130, 96, vs);

  // Stone threshold mat & bamboo-slatted floor deck (y = 0..6, z = 6..90)
  g.box(8, 0, 6, 134, 4, 90, warmLimestone);
  g.box(10, 5, 8, 132, 6, 88, honeyCedar);

  // Front bamboo-and-walnut tasting counter (x = 13..129, y = 7..44, z = 53..82)
  g.box(16, 7, 56, 126, 40, 78, bambooGreen);
  for (let x = 20; x <= 122; x += 10) {
    g.box(x, 9, 78, x + 2, 38, 79, darkOak);
  }
  g.box(13, 41, 53, 129, 44, 82, darkOak);
  relief(g, 24, 14, 79, 94, 20, honeyCedar);

  // Red-clay charcoal tea brazier & boiling white-porcelain kettle (left counter)
  lathe(g, 34, 67, [[45, 9], [50, 11], [56, 9], [58, 10]], redBrick);
  g.ellipsoid(34, 57, 67, 6, 2, 6, emberCoreGlow, MAT_GLOW);
  lathe(g, 34, 67, [[59, 6], [64, 8.5], [69, 5], [72, 2.5]], whitePorcelain);
  strand(g, [[41, 64, 67], [47, 69, 67]], whitePorcelain, 1.2);
  strand(g, [[27, 63, 67], [25, 71, 67], [34, 73, 67]], wroughtIron, 1.0);

  // Slatted bamboo drainage tray & 5 celadon tasting cups + tea pitcher (leaving x = 105..124 bare serving counter!)
  g.box(54, 45, 59, 102, 47, 76, warmPine);
  for (let i = 0; i < 5; i += 1) {
    const cxCup = 60 + i * 8;
    lathe(g, cxCup, 70, [[48, 2.2], [52, 3.2]], celadonGlaze);
    g.set(cxCup, 52, 70, bambooGreen(cxCup, 52, 70), MAT_MATTE);
  }
  lathe(g, 97, 63, [[48, 4.2], [55, 4.8], [59, 3.0]], celadonGlaze);

  // Rear 3-tier walnut tea-cake & canister display cabinet (z = 12..26, y = 7..88)
  g.box(18, 7, 12, 124, 88, 26, darkOak);
  g.clearBox(23, 14, 16, 119, 36, 27);
  g.clearBox(23, 41, 16, 119, 62, 27);
  g.clearBox(23, 67, 16, 119, 84, 27);
  for (const sy of [14, 41, 67]) {
    for (let tx = 30; tx <= 112; tx += 16) {
      if (sy === 41) {
        g.ellipsoid(tx, sy + 8, 21, 5.5, 5.5, 2.2, creamCanvas);
        g.ellipsoid(tx, sy + 8, 23, 2.2, 2.2, 1.2, crimsonSilk);
      } else {
        lathe(g, tx, 21, [[sy, 4.2], [sy + 11, 4.5], [sy + 13, 3.0]], tx % 32 === 14 ? celadonGlaze : gildedGold);
      }
    }
  }

  // Four bamboo-and-oak corner canopy posts & gnarled blossoming peach-bough crest
  for (const px of [14, 128]) {
    g.box(px - 2, 7, 12, px + 2, 116, 16, darkOak);
    g.box(px - 2, 7, 78, px + 2, 102, 82, darkOak);
    strand(g, [[px, 115, 14], [px, 101, 80]], bambooGreen, 2.0);
  }
  g.box(12, 114, 12, 130, 117, 16, darkOak);
  g.box(12, 100, 78, 130, 103, 82, darkOak);

  strand(g, [[128, 74, 80], [134, 96, 84], [122, 118, 82], [104, 123, 76]], darkOak, 2.2);
  stampBlossomCluster(g, 133, 98, 84, 5, blossomPink, petalIvory);
  stampBlossomCluster(g, 121, 119, 82, 6, blossomPink, saffronSilk);
  stampBlossomCluster(g, 104, 124, 76, 5, petalIvory, blossomPink);
  stampHangingLantern(g, 22, 100, 84, 4, 4.5, warmLanternGlow, gildedGold);

  // Continuous 2-voxel hole-free slanted cream-and-spring-mint woven awning + wind-reactive clothParts (C)
  stampSolidCanopyDrape(
    g,
    13,
    129,
    13,
    85,
    (x, z) => {
      const u = (x - 13) / 116;
      const v = (z - 13) / 72;
      const sag = Math.sin(u * Math.PI * 3) * 1.2 * Math.sin(v * Math.PI);
      return Math.round(115 - v * 14 - sag);
    },
    (x, _y, z) => {
      if (z <= 14 || z >= 84) return 0x2f7c61;
      return Math.floor((x - 13) / 10) % 2 === 0 ? 0xefe5cf : 0x5fb47c;
    },
    MAT_MATTE
  );

  g.pruneFloatingVoxels({ policy: "ground" });
  return finish(id, g, ctx, { clothParts: SPRING_TEA_CLOTH_PARTS });
}

/**
 * 11. 踏青秋千架 (`c8_fest_spring_outing_swing`)
 * `vs = 0.018m` -> ~2.36m x 2.59m x 1.21m (seatY = 0.486m, approachZ = 0.92m)
 */
export function buildSpringOutingSwing(id, ctx = {}) {
  const vs = 0.018;
  const g = grid(142, 146, 84, vs);

  // Grounded bluestone-kerbed spring turf & pebble garden bed uniting both A-frames (y = 0..7, z = 9..75 -> spanZ = 67 = 1.206m)
  g.box(6, 0, 9, 136, 5, 75, bluestone);
  g.box(10, 6, 12, 132, 7, 72, springLeaf);
  g.box(36, 6, 22, 106, 7, 62, cobblePaver);

  for (const fx of [18, 26, 116, 124]) {
    for (const fz of [20, 42, 64]) {
      stampBlossomCluster(g, fx, 10, fz, 4.5, blossomPink, saffronSilk);
    }
  }

  // Twin heavy A-frame cedar log trestles (left x = 22, right x = 120)
  for (const ax of [22, 120]) {
    strand(g, [[ax, 7, 14], [ax, 132, 42]], darkOak, 4.0);
    strand(g, [[ax, 7, 70], [ax, 132, 42]], darkOak, 4.0);
    g.box(ax - 3, 62, 26, ax + 3, 67, 58, honeyCedar);
    g.box(ax - 4, 124, 36, ax + 4, 136, 48, redLacquer);

    for (let t = 0; t <= 16; t += 1) {
      const u = t / 16;
      const vy = Math.round(14 + u * 104);
      const vzFront = Math.round(68 - u * 26 + Math.sin(u * Math.PI * 4) * 2.5);
      const wx = ax + Math.round(Math.cos(u * Math.PI * 4) * 3.5);
      g.ellipsoid(wx, vy, vzFront, 2.5, 2.0, 2.5, springLeaf);
      if (t % 4 === 2) {
        g.ellipsoid(wx + (ax < 70 ? 2 : -2), vy + 1, vzFront + 1, 2.0, 2.0, 2.0, t % 8 === 2 ? blossomPink : saffronSilk);
      }
    }
  }

  // Heavy top mortised ridge beam with brass end-caps & carved cloud brackets (y = 130..139)
  g.box(12, 131, 38, 130, 138, 46, redLacquer);
  g.box(10, 130, 37, 15, 139, 47, burnishedBrass, MAT_METAL);
  g.box(127, 130, 37, 132, 139, 47, burnishedBrass, MAT_METAL);
  strand(g, [[24, 114, 42], [40, 132, 42]], honeyCedar, 2.6);
  strand(g, [[118, 114, 42], [102, 132, 42]], honeyCedar, 2.6);
  for (let gx = 32; gx <= 110; gx += 13) {
    stampBlossomCluster(g, gx, 140, 42, 4, blossomPink, petalIvory);
  }

  // Twin thick braided hemp suspension ropes down to human-height carved swing seat (y = 25..131)
  for (const rx of [48, 94]) {
    g.box(rx - 2, 128, 39, rx + 2, 132, 45, wroughtIron, MAT_METAL);
    for (const rz of [37, 47]) {
      strand(g, [[rx, 129, 42], [rx, 25, rz]], goldenStraw, 1.6);
    }
  }

  // Wide carved-oak swing bench seat calibrated at y = 21..26 -> cushion top surface = 27 * 0.018m = 0.486m!
  g.box(42, 21, 33, 100, 24, 51, honeyCedar);
  g.box(46, 25, 35, 96, 26, 49, crimsonSilk);
  g.box(46, 25, 35, 96, 26, 36, gildedGold);
  g.box(44, 25, 33, 98, 34, 35, darkOak);
  for (const sx of [44, 98]) {
    g.box(sx - 1, 25, 34, sx + 1, 31, 50, darkOak);
  }

  g.pruneFloatingVoxels({ policy: "ground" });
  return finish(id, g, ctx);
}

/**
 * 12. 彩绘花篮摊 (`c8_fest_spring_flower_basket_stall`)
 * `vs = 0.017m` -> 2.091m x 2.091m x 1.377m (continuous pitched canopy + clothParts + bare wrapping counter)
 */
export function buildSpringFlowerBasketStall(id, ctx = {}) {
  const vs = 0.017;
  const g = grid(138, 126, 92, vs);

  g.box(8, 0, 6, 130, 4, 86, cobblePaver);

  stampWheelX(g, 15, 19, 44, 15, darkOak, honeyCedar, burnishedBrass);
  stampWheelX(g, 109, 19, 44, 15, darkOak, honeyCedar, burnishedBrass);
  g.box(15, 17, 42, 109, 21, 46, darkOak);

  g.box(18, 5, 18, 106, 26, 72, bambooGreen);
  relief(g, 24, 10, 72, 76, 12, gildedGold);

  const shelfSpecs = [
    { y: 27, z0: 54, z1: 72 },
    { y: 40, z0: 36, z1: 54 },
    { y: 53, z0: 18, z1: 36 },
  ];
  const flowerPalettes = [
    [crimsonSilk, saffronSilk],
    [blossomPink, petalIvory],
    [saffronSilk, petalIvory],
    [magentaSilk, blossomPink],
  ];

  shelfSpecs.forEach((sh, sIdx) => {
    g.box(18, 26, sh.z0, 106, sh.y, sh.z1, warmPine);
    g.box(17, sh.y, sh.z1 - 1, 107, sh.y + 3, sh.z1 + 1, darkOak);
    const zm = Math.floor((sh.z0 + sh.z1) / 2);
    for (let b = 0; b < 4; b += 1) {
      const bx = 28 + b * 22;
      const bucketMat = (b + sIdx) % 2 === 0 ? silverSteel : honeyCedar;
      lathe(g, bx, zm, [[sh.y + 1, 5.5], [sh.y + 11, 7.2]], bucketMat);
      const [c1, c2] = flowerPalettes[(b + sIdx) % flowerPalettes.length];
      stampBlossomCluster(g, bx, sh.y + 15, zm, 7.2, c1, c2);
    }
  });

  // Right-side kraft-paper bouquet wrapping counter (rear bouquet & spool at z = 31..55, leaving front x = 108..126, z = 58..76 bare!)
  g.box(107, 5, 28, 126, 38, 76, warmPine);
  g.box(106, 39, 26, 128, 41, 78, darkOak);
  g.box(110, 42, 39, 124, 43, 55, ochreStone);
  stampBlossomCluster(g, 117, 45, 48, 5, crimsonSilk, petalIvory);
  lathe(g, 117, 33, [[42, 3.2], [48, 3.2]], goldenStraw);

  for (const px of [20, 104]) {
    for (const pz of [20, 70]) {
      g.box(px - 2, 26, pz - 2, px + 2, 106, pz + 2, darkOak);
    }
  }
  g.box(104, 84, 20, 126, 87, 23, honeyCedar);
  for (const wx of [111, 121]) {
    for (let a = 0; a < 12; a += 1) {
      const ang = (a * Math.PI) / 6;
      const rx = wx + Math.round(Math.cos(ang) * 4);
      const ry = 74 + Math.round(Math.sin(ang) * 5);
      g.ellipsoid(rx, ry, 22, 1.8, 1.8, 1.8, a % 2 === 0 ? springLeaf : blossomPink);
    }
    g.box(wx, 79, 22, wx, 84, 22, crimsonSilk);
  }

  g.box(18, 106, 18, 106, 109, 22, darkOak);
  g.box(18, 106, 68, 106, 109, 72, darkOak);
  g.box(18, 118, 43, 106, 121, 47, darkOak);
  strand(g, [[20, 108, 20], [20, 120, 45], [20, 108, 70]], darkOak, 2.0);
  strand(g, [[104, 108, 20], [104, 120, 45], [104, 108, 70]], darkOak, 2.0);

  // Continuous 2-voxel hole-free green-and-ivory striped pitched market awning + wind-reactive clothParts (C)
  stampSolidCanopyDrape(
    g,
    17,
    107,
    14,
    76,
    (_x, z) => {
      const v = (z - 14) / 62;
      return Math.round(121 - Math.abs(v - 0.5) * 28);
    },
    (x, _y, z) => {
      if (Math.abs(z - 45) <= 1) return 0x4d8a3c;
      return Math.floor((x - 17) / 8) % 2 === 0 ? 0x5fb47c : 0xf6eee0;
    },
    MAT_MATTE
  );

  g.pruneFloatingVoxels({ policy: "ground" });
  return finish(id, g, ctx, { clothParts: SPRING_FLOWER_CLOTH_PARTS });
}

/**
 * 13. 冰镇果饮摊 (`c8_fest_summer_iced_fruit_stall`)
 * Audit #04 MINOR POLISH: preserve ice trough, melons & bottles verbatim; replace porous drape
 * with 100% continuous hole-free wave canopy + wind-reactive clothParts + bare serving supportRects!
 */
export function buildSummerIcedFruitStall(id, ctx = {}) {
  const vs = 0.017;
  const g = grid(144, 128, 94, vs);

  // Slatted wet-market stone & cedar floor platform (y = 0..6, z = 6..88)
  const plankBoard = (x) => (x % 8 === 0 ? 0x7d5330 : 0xa97648);
  const deckPlank = (_x, _y, z) => (z % 7 === 0 ? 0x6b4527 : 0x8e5d36);
  g.box(8, 0, 6, 136, 3, 88, 0x5c6773);
  g.box(8, 4, 6, 136, 4, 88, bluestone);
  g.box(10, 5, 8, 134, 6, 86, deckPlank);

  // Cypress stall counter housing a deep copper-rimmed crushed-ice trough (x = 16..128, y = 7..45, z = 42..80)
  g.box(16, 7, 44, 128, 42, 78, plankBoard);
  g.box(14, 42, 42, 130, 45, 80, 0x4e311f);
  // Recessed copper-lined crushed-ice bed (x = 21..97, z = 47..75) — preserved untouched!
  g.box(21, 38, 47, 97, 45, 75, hammeredCopper, MAT_METAL);
  g.box(23, 40, 49, 95, 46, 73, iceCrystal);
  for (let ix = 26; ix <= 92; ix += 7) {
    for (let iz = 52; iz <= 70; iz += 6) {
      g.box(ix, 46, iz, ix + 3, 48, iz + 3, (ix + iz) % 2 === 0 ? snowCrust : frostBlue);
    }
  }

  // Chilled sliced crimson watermelon halves & wedges + golden cantaloupes nestled in the ice — preserved untouched!
  for (const [wx, wz] of [
    [34, 60],
    [54, 63],
  ]) {
    g.ellipsoid(wx, 50, wz, 8.5, 5.5, 7.5, melonRind);
    g.ellipsoid(wx, 52, wz + 1, 7.2, 4.5, 6.2, melonFlesh);
    g.set(wx - 2, 56, wz + 2, darkOak(wx, 56, wz), MAT_MATTE);
    g.set(wx + 2, 56, wz + 1, darkOak(wx, 56, wz), MAT_MATTE);
  }
  g.ellipsoid(74, 50, 58, 6.5, 5.0, 6.5, saffronSilk);
  g.ellipsoid(74, 52, 58, 5.0, 4.0, 5.0, pumpkinOrange);

  // Chilled sour-plum & berry glass syrup bottles standing in ice — preserved untouched!
  for (const [bx, bz, col] of [
    [86, 55, magentaSilk],
    [91, 65, honeyAmber],
    [83, 66, frostBlue],
  ]) {
    lathe(g, bx, bz, [[46, 3.0], [54, 3.2], [58, 1.5], [61, 1.8]], col);
    g.box(bx - 1, 61, bz - 1, bx + 1, 63, bz + 1, warmPine);
  }
  // Stacked white-porcelain dessert bowls & bamboo ladle tucked neatly at rear-right (leaving front-right x = 100..122, z = 61..78 bare!)
  lathe(g, 111, 51, [[46, 4.5], [50, 6.0], [53, 4.5], [57, 6.2]], whitePorcelain);
  strand(g, [[121, 46, 47], [123, 53, 57]], bambooGreen, 1.2);

  // Rear fruit crate & ice-bucket rack (z = 14..28) + 4 canopy posts
  g.box(20, 7, 14, 124, 58, 28, (x, y) => (y % 9 === 0 || x % 16 === 0 ? 0x523825 : 0x6c4c34));
  for (let cxMelon = 32; cxMelon <= 112; cxMelon += 20) {
    g.ellipsoid(cxMelon, 64, 21, 7.5, 6.5, 7.5, melonRind);
  }
  for (const px of [18, 126]) {
    for (const pz of [16, 76]) {
      g.box(px - 2, 7, pz - 2, px + 2, 110, pz + 2, honeyCedar);
    }
    strand(g, [[px, 109, 16], [px, 120, 46], [px, 109, 76]], darkOak, 2.0);
  }
  g.box(16, 108, 14, 128, 111, 18, darkOak);
  g.box(16, 108, 74, 128, 111, 78, darkOak);
  g.box(16, 119, 44, 128, 122, 48, darkOak);
  stampHangingLantern(g, 24, 108, 78, 3.8, 4, frostBlue, silverSteel);
  stampHangingLantern(g, 120, 108, 78, 3.8, 4, warmLanternGlow, burnishedBrass);

  // Continuous 2-voxel hole-free cobalt-blue & crisp-white wave sun canopy + wind-reactive clothParts (C)
  stampSolidCanopyDrape(
    g,
    15,
    129,
    12,
    82,
    (_x, z) => {
      const v = (z - 12) / 70;
      return Math.round(122 - Math.abs(v - 0.5) * 28);
    },
    (x, _y, z) => {
      if (Math.abs(z - 47) <= 1) return 0x1e3f78;
      return Math.floor((x - 15) / 9) % 2 === 0 ? 0x27549c : 0xedf4fa;
    },
    MAT_MATTE
  );

  g.pruneFloatingVoxels({ policy: "ground" });
  return finish(id, g, ctx, { clothParts: SUMMER_FRUIT_CLOTH_PARTS });
}

/**
 * 14. 街头杂耍台 (`c8_fest_summer_juggling_stage`)
 * `vs = 0.019m` -> ~2.70m x 2.11m x 2.34m (`<= 4.0m`)
 * Octagonal pegged-wood low stage inlaid with crimson-cobalt-gold star carpet medallion,
 * twin rear festival lamp posts with draped silk carnival banner, prop rack with juggling clubs,
 * torches & balance wheel stand, and front brass tip-gong chest.
 */
export function buildSummerJugglingStage(id, ctx = {}) {
  const vs = 0.019;
  const g = grid(150, 116, 130, vs);
  const cx = 75;
  const cz = 68;

  // Octagonal pegged-pine low performance stage (y = 0..16) with inlaid 8-point star carpet
  for (let z = 14; z <= 118; z += 1) {
    for (let x = 10; x <= 140; x += 1) {
      const dx = (x - cx) * 0.86;
      const dz = z - cz;
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
      if (oct <= 52) {
        g.box(x, 0, z, x, 13, z, oct >= 48 ? darkOak : warmPine);
        // Star medallion carpet inlay on stage deck y = 14..15
        if (oct <= 46) {
          const ang = Math.atan2(dz, dx);
          const starR = 26 + Math.cos(ang * 8) * 10;
          const deckMat =
            oct <= 9
              ? gildedGold
              : oct <= starR
                ? crimsonSilk
                : oct <= 42
                  ? cobaltSilk
                  : saffronSilk;
          g.box(x, 14, z, x, 15, z, deckMat);
        } else {
          g.box(x, 14, z, x, 15, z, honeyCedar);
        }
      }
    }
  }
  // Front stepped performer stair apron (z = 116..125)
  g.box(55, 0, 116, 95, 10, 121, darkOak);
  g.box(58, 0, 122, 92, 5, 126, warmPine);

  // Twin rear festival lantern posts grounded on stone pedestals united with stage octagon
  for (const px of [30, 120]) {
    g.box(px - 4, 0, 18, px + 4, 22, 38, bluestone);
    g.box(px - 2, 23, 21, px + 2, 108, 25, redLacquer);
    g.ellipsoid(px, 110, 23, 3.5, 3.5, 3.5, gildedGold, MAT_METAL);
    // Outrigger lantern bracket facing stage
    g.box(px - 1, 96, 25, px + 1, 98, 36, darkOak);
    stampHangingLantern(g, px, 96, 35, 4.2, 4.5, warmLanternGlow, gildedGold);
  }
  g.box(28, 103, 21, 122, 106, 25, honeyCedar);

  // Left stage prop rack: painted juggling balls, brass juggling clubs & lit fire-torches (x = 26..48, z = 48..66)
  g.box(26, 16, 50, 48, 36, 62, darkOak);
  for (const [jx, col] of [
    [30, crimsonSilk],
    [37, saffronSilk],
    [44, cobaltSilk],
  ]) {
    g.ellipsoid(jx, 39, 56, 3.0, 3.0, 3.0, col);
    strand(g, [[jx, 36, 52], [jx, 50, 50]], honeyCedar, 1.2);
    g.ellipsoid(jx, 52, 50, 2.2, 2.5, 2.2, emberCoreGlow, MAT_GLOW);
  }

  // Right stage prop: upright acrobat single-wheel cycle resting in timber chock stand (x = 104..120, z = 52..76)
  g.box(106, 16, 54, 118, 22, 74, darkOak);
  stampWheelX(g, 112, 31, 64, 11, wroughtIron, burnishedBrass, gildedGold);
  g.box(111, 31, 63, 113, 54, 65, wroughtIron, MAT_METAL);
  g.box(109, 54, 60, 115, 57, 68, leatherBrown);

  // Front-left brass tip-gong frame & open coin chest (x = 34..54, z = 88..102)
  g.box(34, 16, 92, 36, 42, 94, redLacquer);
  g.box(50, 16, 92, 52, 42, 94, redLacquer);
  g.box(32, 42, 91, 54, 44, 95, redLacquer);
  g.box(43, 37, 93, 43, 42, 93, crimsonSilk);
  g.ellipsoid(43, 31, 93, 6.5, 6.5, 1.6, gildedGold, MAT_METAL);
  g.box(56, 16, 92, 70, 25, 102, darkOak);
  g.box(58, 24, 94, 68, 26, 100, gildedGold, MAT_METAL);

  g.pruneFloatingVoxels({ policy: 'ground' });

  // Draped carnival backdrop banner suspended between the two rear lamp posts (`drape`)
  drape(
    g,
    44,
    14,
    (ix, iy) => {
      const u = ix / 44;
      const v = iy / 14;
      const x = Math.round(31 + u * 88);
      const sag = Math.sin(u * Math.PI) * 5;
      const y = Math.round(104 - v * 26 - sag * v);
      const z = Math.round(23 + Math.sin(u * Math.PI * 3) * 1.5);
      return [x, y, z];
    },
    (x, y, z) => {
      const band = Math.floor((x + y) / 7) % 3;
      return band === 0 ? crimsonSilk(x, y, z) : band === 1 ? saffronSilk(x, y, z) : cobaltSilk(x, y, z);
    },
    MAT_MATTE
  );

  return finish(id, g, ctx);
}

/**
 * 15. 面具夜市摊 (`c8_fest_summer_mask_bazaar_stall`)
 * `vs = 0.017m` -> ~2.11m x 2.14m x 1.16m (Z span >= 66 >> 32)
 * Vermilion-lacquer lattice hanging wall united via timber floor mat with brocade front counter,
 * 12 hand-painted beast & opera masks, folding fans, wind chimes, and brass try-on mirror.
 */
export function buildSummerMaskBazaarStall(id, ctx = {}) {
  const vs = 0.017;
  const g = grid(132, 132, 74, vs);

  // Grounded cedar stall mat uniting rear mask lattice wall & front counter (y = 0..5, z = 6..70)
  g.box(8, 0, 6, 124, 5, 70, darkOak);
  g.box(10, 5, 8, 122, 6, 68, honeyCedar);

  // Tall vermilion-lacquered lattice display screen at rear (x = 12..120, y = 7..120, z = 12..18)
  g.box(12, 7, 12, 17, 118, 18, redLacquer);
  g.box(115, 7, 12, 120, 118, 18, redLacquer);
  g.box(10, 116, 10, 122, 122, 22, darkOak);
  // Night-market mini tiled eave hood over the mask wall
  lockRoof(g, {
    x0: 12,
    x1: 120,
    z0: 10,
    z1: 24,
    plate: 118,
    rise: 8,
    hip: true,
    kick: 2,
    sag: 1,
    cover: azureTile,
    wall: redLacquer,
    over: 3,
  });

  // Crisscross wooden lattice grid inside the vermilion frame
  for (let lx = 22; lx <= 110; lx += 11) {
    g.box(lx, 10, 14, lx + 1, 115, 16, honeyCedar);
  }
  for (let ly = 18; ly <= 110; ly += 14) {
    g.box(17, ly, 14, 115, ly + 1, 16, honeyCedar);
  }

  // 12 sculpted festive masks in 3 rows x 4 columns mounted proud on the lattice
  const maskRows = [52, 76, 100];
  const maskCols = [30, 54, 78, 102];
  const maskPalettes = [
    [crimsonSilk, gildedGold],
    [whitePorcelain, crimsonSilk],
    [cobaltSilk, saffronSilk],
    [gildedGold, magentaSilk],
  ];
  maskRows.forEach((my, rIdx) => {
    maskCols.forEach((mx, cIdx) => {
      const [faceMat, hornMat] = maskPalettes[(rIdx + cIdx) % maskPalettes.length];
      g.ellipsoid(mx, my, 18, 6.5, 7.5, 3.0, faceMat);
      // Cheek / brow paint & beast ears/horns
      g.box(mx - 4, my + 1, 20, mx - 2, my + 2, 21, darkOak);
      g.box(mx + 2, my + 1, 20, mx + 4, my + 2, 21, darkOak);
      strand(g, [[mx - 4, my + 5, 18], [mx - 7, my + 10, 20]], hornMat, 1.3);
      strand(g, [[mx + 4, my + 5, 18], [mx + 7, my + 10, 20]], hornMat, 1.3);
    });
  });

  // Side hanging glass wind-chimes & night lanterns under mask-wall eave
  stampHangingLantern(g, 16, 115, 25, 3.5, 4, warmLanternGlow, gildedGold);
  stampHangingLantern(g, 116, 115, 25, 3.5, 4, warmLanternGlow, gildedGold);

  // Front brocade-draped sales counter (x = 18..114, y = 7..40, z = 44..66)
  g.box(18, 7, 44, 114, 38, 66, darkOak);
  g.box(16, 39, 42, 116, 41, 68, redLacquer);

  // Open painted folding fans & polished brass try-on mirror stand atop counter
  for (const [fx, col] of [
    [34, blossomPink],
    [60, cobaltSilk],
  ]) {
    for (let ray = -5; ray <= 5; ray += 1) {
      const ang = (ray / 5) * 1.1;
      const ex = fx + Math.round(Math.sin(ang) * 10);
      const ez = 50 + Math.round(Math.cos(ang) * 8);
      strand(g, [[fx, 42, 50], [ex, 45, ez]], Math.abs(ray) % 2 === 0 ? col : gildedGold, 0.9);
    }
  }
  // Brass try-on vanity mirror on right end of counter (x = 94, z = 54)
  g.box(88, 42, 52, 100, 45, 58, darkOak);
  g.ellipsoid(94, 54, 55, 7.5, 8.5, 1.8, burnishedBrass, MAT_METAL);
  g.ellipsoid(94, 54, 56, 5.8, 6.8, 1.2, silverSteel, MAT_METAL);

  g.pruneFloatingVoxels({ policy: 'ground' });

  // Indigo-and-gold brocade front counter cloth (`drape`)
  drape(
    g,
    46,
    16,
    (ix, iy) => {
      const u = ix / 46;
      const v = iy / 16;
      const x = Math.round(18 + u * 96);
      const y = Math.round(40 - v * 28);
      const z = 67 + Math.round(Math.sin(u * Math.PI * 5) * 1);
      return [x, y, z];
    },
    (x, y, z) => (y <= 15 || y % 7 === 0 ? gildedGold(x, y, z) : cobaltSilk(x, y, z)),
    MAT_MATTE
  );

  return finish(id, g, ctx);
}

/**
 * 16. 篝火舞会圈 (`c8_fest_summer_bonfire_dance_arena`)
 * `vs = 0.019m` -> ~3.08m x 2.15m x 2.91m (`<= 4.0m`)
 * Radial flagstone circular dance plaza, twin-kerbed bluestone firepit with crossed split logs
 * and tall swirling midsummer bonfire blaze, 4 ribboned perimeter torch posts,
 * and a double-headed oxhide festival drum on a carved timber stand.
 */
export function buildSummerBonfireDanceArena(id, ctx = {}) {
  const vs = 0.019;
  const g = grid(170, 120, 160, vs);
  const cx = 85;
  const cz = 80;

  // Radial flagstone & warm-brick circular dance arena floor (y = 0..7)
  for (let z = 8; z <= 152; z += 1) {
    for (let x = 8; x <= 162; x += 1) {
      const r = Math.hypot((x - cx) * 0.94, z - cz);
      if (r <= 74) {
        const sector = Math.floor(((Math.atan2(z - cz, x - cx) + Math.PI) / (Math.PI * 2)) * 16);
        const paverMat =
          r >= 69
            ? warmLimestone
            : r >= 44 && r <= 47
              ? redBrick
              : sector % 2 === 0
                ? cobblePaver
                : ochreStone;
        g.box(x, 0, z, x, 6, z, paverMat);
      }
    }
  }

  // Central double-stepped bluestone hearth kerb (r = 28 -> 20, y = 7..18)
  for (let z = cz - 30; z <= cz + 30; z += 1) {
    for (let x = cx - 30; x <= cx + 30; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= 28 && r >= 22) g.box(x, 7, z, x, 13, z, bluestone);
      else if (r < 22 && r >= 18) g.box(x, 7, z, x, 18, z, darkBasalt);
      else if (r < 18) g.box(x, 7, z, x, 14, z, emberCoreGlow, MAT_GLOW);
    }
  }

  // Stacked crossed split-oak logs inside the firepit (y = 15..36)
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const x0 = cx + Math.round(Math.cos(ang) * 16);
    const z0 = cz + Math.round(Math.sin(ang) * 16);
    const x1 = cx - Math.round(Math.cos(ang + 0.5) * 6);
    const z1 = cz - Math.round(Math.sin(ang + 0.5) * 6);
    strand(g, [[x0, 16, z0], [x1, 34, z1]], darkOak, 2.8);
  }

  // Tall swirling midsummer bonfire flame sculpture (y = 22..112)
  for (let y = 22; y <= 112; y += 1) {
    const t = (y - 22) / 90;
    const swirlX = cx + Math.round(Math.sin(t * Math.PI * 3.5) * (4 * t + 1.5));
    const swirlZ = cz + Math.round(Math.cos(t * Math.PI * 3.5) * (4 * t + 1.5));
    const rFlame = Math.max(1.2, (1 - t) * 13.5 + Math.sin(t * 14) * 1.4);
    const flameMat = t < 0.38 ? crimsonSilk : t < 0.72 ? emberCoreGlow : warmLanternGlow;
    g.ellipsoid(swirlX, y, swirlZ, rFlame, 1.8, rFlame, flameMat, MAT_GLOW);
  }
  // Secondary dancing flame tongues around lower blaze
  for (let f = 0; f < 5; f += 1) {
    const a = (f * Math.PI * 2) / 5;
    strand(
      g,
      [
        [cx + Math.round(Math.cos(a) * 10), 22, cz + Math.round(Math.sin(a) * 10)],
        [cx + Math.round(Math.cos(a + 0.6) * 12), 48, cz + Math.round(Math.sin(a + 0.6) * 12)],
        [cx + Math.round(Math.cos(a + 1.1) * 6), 68, cz + Math.round(Math.sin(a + 1.1) * 6)],
      ],
      emberCoreGlow,
      2.4,
      MAT_GLOW
    );
  }

  // Four perimeter carved torch posts draped with fluttering summer ribbons
  for (const [tx, tz] of [
    [34, 34],
    [136, 34],
    [34, 126],
    [136, 126],
  ]) {
    g.box(tx - 3, 7, tz - 3, tx + 3, 13, tz + 3, bluestone);
    g.box(tx - 2, 14, tz - 2, tx + 2, 66, tz + 2, darkOak);
    lathe(g, tx, tz, [[66, 3], [71, 5.5]], wroughtIron, MAT_METAL);
    g.ellipsoid(tx, 75, tz, 3.8, 5.5, 3.8, warmLanternGlow, MAT_GLOW);
    strand(g, [[tx, 62, tz], [tx + (tx < cx ? 8 : -8), 46, tz]], crimsonSilk, 1.3);
  }

  // Side double-headed oxhide festival war-drum on carved red-lacquer stand (x = 132..154, z = 64..96)
  g.box(134, 7, 66, 152, 24, 70, redLacquer);
  g.box(134, 7, 90, 152, 24, 94, redLacquer);
  for (let dz = 68; dz <= 92; dz += 1) {
    const t = Math.abs(dz - 80) / 12;
    const rad = Math.round(11.5 - t * t * 2.5);
    const isHead = dz === 68 || dz === 92;
    g.ellipsoid(143, 33, dz, rad, rad, 1.2, isHead ? oxhideDrum : redLacquer);
  }
  // Brass drum tack studs & pair of wooden drumsticks resting atop barrel
  g.box(137, 44, 74, 149, 46, 76, warmPine);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 17. 百味试吃桌 (`c8_fest_autumn_tasting_banquet_table`)
 * `vs = 0.018m` -> ~2.81m x 1.35m x 1.44m (all 3 spans >= 74 >> 32)
 * Heavy oak harvest banquet table on grounded floor-runner planks, draped with an
 * orange-and-crimson gingham table runner, overflowing with golden roast turkey,
 * lattice pumpkin pie, grape tart, cut cheese wheel, harvest bread, and foaming beer pitchers.
 */
export function buildAutumnTastingBanquetTable(id, ctx = {}) {
  const vs = 0.018;
  const g = grid(162, 82, 86, vs);

  // Grounded timber banquet floor mat & low side tasting benches (y = 0..5, z = 6..80)
  g.box(6, 0, 6, 156, 4, 80, weatheredPlank);
  // Front & rear oak tasting benches (z = 10..20 and z = 66..76, y = 5..23)
  for (const bz of [10, 66]) {
    g.box(18, 5, bz, 144, 22, bz + 10, warmPine);
    g.clearBox(26, 5, bz - 1, 74, 18, bz + 11);
    g.clearBox(88, 5, bz - 1, 136, 18, bz + 11);
  }

  // Heavy mortised-oak banquet table legs, stretcher beam & thick plank tabletop (y = 5..44, z = 24..62)
  for (const lx of [20, 81, 142]) {
    g.box(lx - 4, 5, 28, lx + 4, 40, 34, darkOak);
    g.box(lx - 4, 5, 52, lx + 4, 40, 58, darkOak);
    g.box(lx - 3, 14, 34, lx + 3, 19, 52, darkOak);
  }
  g.box(18, 15, 41, 144, 19, 45, darkOak);
  g.box(10, 40, 24, 152, 44, 62, honeyCedar);

  // Feast Dish 1 (Centerpiece x = 80, z = 43): Glazed Golden Roast Turkey on silver platter
  g.ellipsoid(80, 46, 43, 18, 1.8, 13, silverSteel, MAT_METAL);
  g.ellipsoid(80, 53, 43, 12, 7.5, 9, honeyAmber);
  g.ellipsoid(70, 55, 48, 5, 3.5, 3.5, pumpkinRib);
  g.ellipsoid(70, 55, 38, 5, 3.5, 3.5, pumpkinRib);
  g.ellipsoid(66, 56, 48, 2, 2, 2, whitePorcelain);
  g.ellipsoid(66, 56, 38, 2, 2, 2, whitePorcelain);

  // Feast Dish 2 (Left x = 32, z = 38): Lattice-crust Pumpkin Pie & Braided Brioche Loaf
  lathe(g, 32, 37, [[45, 9], [49, 10.5]], whitePorcelain);
  g.ellipsoid(32, 50, 37, 9, 2.2, 9, pumpkinOrange);
  for (let d = -6; d <= 6; d += 4) {
    g.box(25, 51, 37 + d, 39, 52, 37 + d, wheatGold);
    g.box(32 + d, 51, 30, 32 + d, 52, 44, wheatGold);
  }
  g.ellipsoid(36, 48, 53, 10, 4.5, 5.5, goldenStraw);

  // Feast Dish 3 (Center-left x = 56, z = 48): Cut Golden Aged Cheese Wheel & Grape Tart
  lathe(g, 54, 50, [[45, 8.5], [53, 8.5]], saffronSilk);
  g.clearBox(54, 45, 50, 63, 54, 59); // missing wedge slice!
  lathe(g, 56, 34, [[45, 7], [48, 8]], wheatGold);
  for (const [gx, gz] of [
    [54, 33],
    [58, 34],
    [56, 37],
    [55, 31],
  ]) {
    g.ellipsoid(gx, 50, gz, 2.5, 2.5, 2.5, magentaSilk);
  }

  // Feast Dish 4 (Right x = 112..140): Tall brass candelabra + 4 foaming oak-stave beer pitchers & steins
  lathe(g, 108, 35, [[45, 4.5], [52, 2.0], [64, 2.2], [68, 4.0]], gildedGold, MAT_METAL);
  g.ellipsoid(108, 72, 35, 2.2, 3.5, 2.2, warmLanternGlow, MAT_GLOW);
  for (const [px, pz] of [
    [118, 48],
    [130, 37],
    [136, 50],
    [124, 34],
  ]) {
    lathe(g, px, pz, [[45, 4.5], [56, 4.0], [58, 4.4]], darkOak);
    g.box(px - 5, 48, pz, px + 5, 54, pz, burnishedBrass, MAT_METAL);
    g.ellipsoid(px, 59, pz, 4.2, 2.5, 4.2, snowCrust); // rich ale foam head
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  // Orange-and-crimson gingham table runner draping across tabletop & both ends (`drape`)
  drape(
    g,
    76,
    12,
    (ix, iy) => {
      const u = ix / 76;
      const v = iy / 12;
      const z = Math.round(37 + v * 12);
      if (u < 0.08) {
        const drop = (0.08 - u) / 0.08;
        return [9, Math.round(44 - drop * 18), z];
      }
      if (u > 0.92) {
        const drop = (u - 0.92) / 0.08;
        return [153, Math.round(44 - drop * 18), z];
      }
      const x = Math.round(10 + ((u - 0.08) / 0.84) * 142);
      return [x, 45, z];
    },
    (x, y, z) => ((Math.floor(x / 5) + Math.floor(z / 5)) % 2 === 0 ? orangeCloth(x, y, z) : crimsonSilk(x, y, z)),
    MAT_MATTE
  );

  return finish(id, g, ctx);
}

/**
 * 18. 射箭套圈摊 (`c8_fest_autumn_archery_hoop_stall`)
 * `vs = 0.018m` -> ~2.52m x 2.05m x 1.66m
 * Front timber throwing barrier stocked with rattan tossing hoops & bamboo arrow quivers,
 * rear stepped prize rack & 3 red-white-gold concentric bullseye straw targets,
 * plus plush doll & honey-mead prizes under an autumn pennant header.
 */
export function buildAutumnArcheryHoopStall(id, ctx = {}) {
  const vs = 0.018;
  const g = grid(146, 118, 98, vs);

  // Full-booth plank floor deck uniting front throwing counter & rear target gallery (y = 0..6, z = 6..92)
  g.box(6, 0, 6, 140, 5, 92, weatheredPlank);
  g.box(8, 5, 8, 138, 6, 90, warmPine);

  // Front throwing balustrade counter (x = 12..134, y = 7..38, z = 76..88)
  g.box(12, 7, 76, 134, 36, 88, darkOak);
  g.box(10, 37, 74, 136, 40, 90, honeyCedar);
  // Stacked rattan tossing hoops & fletched arrow quivers on the front counter
  for (const hx of [28, 48]) {
    for (let h = 0; h < 4; h += 1) {
      for (let a = 0; a < 12; a += 1) {
        const ang = (a * Math.PI) / 6;
        g.set(
          hx + Math.round(Math.cos(ang) * 6),
          41 + h * 2,
          82 + Math.round(Math.sin(ang) * 6),
          goldenStraw(hx, 41, 82),
          MAT_MATTE
        );
      }
    }
  }
  for (const qx of [104, 120]) {
    lathe(g, qx, 82, [[41, 4.0], [54, 4.5]], bambooGreen);
    for (const dx of [-2, 0, 2]) {
      strand(g, [[qx + dx, 52, 82], [qx + dx * 2, 66, 83]], warmPine, 0.8);
      g.box(qx + dx * 2 - 1, 64, 83, qx + dx * 2 + 1, 67, 83, crimsonSilk);
    }
  }

  // Rear gallery frame, 3-step prize shelf & 3 bullseye woven-straw archery targets (z = 10..34)
  g.box(12, 7, 10, 134, 106, 15, darkOak);
  for (const px of [12, 134]) {
    g.box(px - 2, 7, 10, px + 2, 110, 16, darkOak);
    g.box(px - 2, 7, 84, px + 2, 98, 88, darkOak);
    strand(g, [[px, 109, 13], [px, 97, 86]], honeyCedar, 2.0);
  }
  g.box(10, 108, 10, 136, 112, 16, redLacquer);
  g.box(10, 96, 84, 136, 100, 88, redLacquer);

  // Two-stepped wooden prize shelf with hoop-peg bottles, mead jugs & stuffed festival dolls (y = 7..36, z = 16..36)
  g.box(18, 7, 16, 128, 20, 36, warmPine);
  g.box(18, 21, 16, 128, 34, 26, honeyCedar);
  for (let sx = 26; sx <= 120; sx += 16) {
    // Lower step: wooden band-toss peg posts & honey-mead bottles
    lathe(g, sx, 31, [[21, 3.2], [29, 3.5], [33, 1.6]], honeyAmber);
    // Upper step: colorful plush bear/rabbit prize dolls & gilt trophies
    g.ellipsoid(sx, 39, 21, 3.8, 4.5, 3.2, sx % 32 === 26 ? saffronSilk : blossomPink);
    g.ellipsoid(sx, 45, 21, 3.0, 3.0, 2.8, sx % 32 === 26 ? saffronSilk : blossomPink);
  }

  // Three large concentric red-white-gold bullseye straw targets mounted at y = 68 (x = 36, 73, 110)
  for (const tx of [36, 73, 110]) {
    for (let dy = -15; dy <= 15; dy += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const dist = Math.hypot(dx, dy);
        if (dist <= 15) {
          const tMat =
            dist <= 3.5
              ? gildedGold
              : dist <= 7.5
                ? crimsonSilk
                : dist <= 11.5
                  ? petalIvory
                  : cobaltSilk;
          g.box(tx + dx, 68 + dy, 16, tx + dx, 68 + dy, 19, dist > 13.5 ? goldenStraw : tMat);
        }
      }
    }
    // Embedded winning arrow sticking out of the center target bullseye!
    strand(g, [[tx + 1, 69, 19], [tx + 3, 72, 33]], warmPine, 0.9);
    g.box(tx + 3, 72, 32, tx + 4, 74, 34, crimsonSilk);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  // Autumn pennant bunting banner across front header beam (`drape`)
  drape(
    g,
    54,
    8,
    (ix, iy) => {
      const u = ix / 54;
      const v = iy / 8;
      const x = Math.round(12 + u * 122);
      const tri = 1 - Math.abs(((u * 6) % 1) - 0.5) * 2;
      const y = clampInt(98 - v * (2 + tri * 7), 86, 99);
      return [x, y, 86];
    },
    (x, y, z) => (Math.floor(x / 10) % 2 === 0 ? crimsonSilk(x, y, z) : saffronSilk(x, y, z)),
    MAT_MATTE
  );

  return finish(id, g, ctx);
}

/**
 * 19. 新酒开桶台 (`c8_fest_autumn_new_cask_tapping_bar`)
 * `vs = 0.017m` -> ~2.41m x 2.13m x 1.48m
 * Twin oak-barrel pedestals supporting a polished taproom bar counter, elevated cradle
 * holding the oversized First-Brew Oak Tun wreathed in golden wheat & hops,
 * ceremonial wooden tapping mallet, and rows of froth-topped ale tankards.
 */
export function buildAutumnNewCaskTappingBar(id, ctx = {}) {
  const vs = 0.017;
  const g = grid(148, 130, 92, vs);

  // Oak duckboard & stone drain plinth (y = 0..6, z = 6..86)
  g.box(8, 0, 6, 140, 4, 86, cobblePaver);
  g.box(10, 5, 8, 138, 6, 84, weatheredPlank);

  // Twin upright iron-hooped oak barrels supporting thick polished bar counter (z = 46..78)
  for (const bx of [30, 118]) {
    lathe(g, bx, 62, [[7, 13], [16, 15.5], [28, 15.5], [38, 13]], darkOak);
    lathe(g, bx, 62, [[13, 15.6], [15, 15.6]], wroughtIron, MAT_METAL);
    lathe(g, bx, 62, [[29, 15.6], [31, 15.6]], wroughtIron, MAT_METAL);
  }
  g.box(42, 7, 52, 106, 37, 72, honeyCedar);
  g.box(12, 38, 44, 136, 43, 80, darkOak);
  relief(g, 46, 12, 73, 56, 20, gildedGold);

  // Heavy rear timber gantry cradle elevating the Giant First-Brew Oak Tun (z = 16..44, y = 7..66)
  for (const gx of [38, 110]) {
    g.box(gx - 5, 7, 16, gx + 5, 66, 42, darkOak);
  }
  g.box(34, 54, 18, 114, 62, 40, honeyCedar);

  // Monumental Horizontal First-Brew Oak Cask (x = 28..120, cy = 84, cz = 29)
  for (let x = 28; x <= 120; x += 1) {
    const t = Math.abs(x - 74) / 46;
    const rad = Math.round(24 - t * t * 4.5);
    const isHoop = x === 34 || x === 50 || x === 98 || x === 114;
    const mat = isHoop ? burnishedBrass : x === 28 || x === 120 ? honeyCedar : darkOak;
    g.ellipsoid(x, 84, 29, 1.2, rad, rad, mat, isHoop ? MAT_METAL : MAT_MATTE);
  }

  // Golden wheat-ear & green-hops harvest wreath crowning the cask front + brass tap spigot
  for (let a = 0; a < 20; a += 1) {
    const ang = (a * Math.PI) / 10;
    const wx = 74 + Math.round(Math.cos(ang) * 16);
    const wy = 86 + Math.round(Math.sin(ang) * 16);
    g.ellipsoid(wx, wy, 53, 3.2, 3.2, 2.2, a % 3 === 0 ? springLeaf : wheatGold);
  }
  g.ellipsoid(74, 104, 53, 5, 4, 2.5, crimsonSilk); // red festival ribbon crest atop cask!
  // Long brass spigot & cascading golden ale stream into large copper catch-pitcher on bar
  g.box(72, 66, 51, 76, 70, 60, burnishedBrass, MAT_METAL);
  g.box(73, 55, 58, 75, 67, 60, honeyAmber);
  lathe(g, 74, 59, [[44, 6], [54, 5.5], [56, 6.2]], hammeredCopper, MAT_METAL);
  g.ellipsoid(74, 57, 59, 5.5, 2.5, 5.5, snowCrust);

  // Ceremonial banded oak tapping mallet on right counter & 8 froth-topped ale tankards on left/right
  g.box(108, 44, 58, 126, 46, 61, warmPine);
  g.ellipsoid(126, 47, 59, 4.5, 5.5, 6.5, darkOak);
  g.box(124, 43, 53, 128, 52, 54, burnishedBrass, MAT_METAL);

  for (const [mx, mz] of [
    [22, 56],
    [32, 66],
    [44, 58],
    [54, 68],
    [90, 66],
    [100, 56],
  ]) {
    lathe(g, mx, mz, [[44, 3.8], [53, 3.6]], warmPine);
    g.ellipsoid(mx, 54, mz, 3.8, 2.2, 3.8, snowCrust);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 20. 力士角力台 (`c8_fest_autumn_strongman_bout_stage`)
 * `vs = 0.019m` -> ~2.77m x 1.82m x 2.43m (`<= 4.0m`)
 * Thick pine-plank low square bout platform with 4 corner bollards & twin taut hemp boundary ropes,
 * central iron-cleated tree-stump arm-wrestling table, graduated bluestone lifting stone-locks,
 * and a rear gilded-leather Champion Belt trophy rack.
 */
export function buildAutumnStrongmanBoutStage(id, ctx = {}) {
  const vs = 0.019;
  const g = grid(154, 102, 136, vs);
  const cx = 77;
  const cz = 66;

  // Heavy mortised pine-and-oak square wrestling platform (x = 12..142, y = 0..20, z = 12..118)
  g.box(12, 0, 12, 142, 16, 118, darkOak);
  g.box(14, 17, 14, 140, 20, 116, warmPine);
  // Inlaid crimson bout boundary square on platform deck
  relief(g, 28, 20, 28, 98, 1, crimsonSilk);
  for (const zLine of [28, 102]) g.box(28, 20, zLine, 126, 20, zLine + 2, crimsonSilk);
  for (const xLine of [28, 124]) g.box(xLine, 20, 28, xLine + 2, 20, 104, crimsonSilk);

  // Front stepped timber climb (z = 119..129)
  g.box(56, 0, 119, 98, 13, 124, darkOak);
  g.box(58, 0, 125, 96, 7, 130, warmPine);

  // Four iron-strapped corner posts (y = 21..68) & double taut hemp boundary ropes (leaving front portal open!)
  const corners = [
    [18, 18],
    [136, 18],
    [18, 112],
    [136, 112],
  ];
  for (const [px, pz] of corners) {
    g.box(px - 3, 21, pz - 3, px + 3, 66, pz + 3, darkOak);
    g.box(px - 4, 38, pz - 4, px + 4, 41, pz + 4, wroughtIron, MAT_METAL);
    g.box(px - 4, 56, pz - 4, px + 4, 59, pz + 4, wroughtIron, MAT_METAL);
    g.ellipsoid(px, 69, pz, 3.8, 3.8, 3.8, burnishedBrass, MAT_METAL);
  }
  for (const ry of [39, 57]) {
    // Rear, left, right & partial front ropes (leaving central stair entrance x = 56..98 open)
    strand(g, [[18, ry, 18], [77, ry - 2, 18], [136, ry, 18]], goldenStraw, 1.5);
    strand(g, [[18, ry, 18], [18, ry - 2, 65], [18, ry, 112]], goldenStraw, 1.5);
    strand(g, [[136, ry, 18], [136, ry - 2, 65], [136, ry, 112]], goldenStraw, 1.5);
    strand(g, [[18, ry, 112], [52, ry, 112]], goldenStraw, 1.5);
    strand(g, [[102, ry, 112], [136, ry, 112]], goldenStraw, 1.5);
  }
  for (const gx of [52, 102]) {
    g.box(gx - 2, 21, 110, gx + 2, 60, 114, darkOak);
  }

  // Central iron-cleated massive oak tree-stump arm-wrestling table & elbow pads (x = cx, z = cz, y = 21..50)
  lathe(g, cx, cz, [[21, 16], [26, 13], [42, 12], [48, 15]], honeyCedar);
  lathe(g, cx, cz, [[45, 15.4], [47, 15.4]], wroughtIron, MAT_METAL);
  g.box(cx - 8, 49, cz - 3, cx - 3, 50, cz + 3, crimsonSilk); // left elbow pad
  g.box(cx + 3, 49, cz - 3, cx + 8, 50, cz + 3, cobaltSilk); // right elbow pad
  for (const sx of [cx - 24, cx + 24]) {
    lathe(g, sx, cz, [[21, 7], [34, 6.5]], darkOak); // contender stools
  }

  // Graduated bluestone lifting stone-locks along left deck (small, medium, heavy at x = 32, z = 44, 66, 88)
  const locks = [
    { z: 44, w: 5, h: 10 },
    { z: 66, w: 7, h: 14 },
    { z: 90, w: 9, h: 18 },
  ];
  locks.forEach((lk) => {
    g.box(32 - lk.w, 21, lk.z - lk.w, 32 + lk.w, 21 + lk.h, lk.z + lk.w, bluestone);
    // Carved top grip handle bar
    g.box(30, 21 + lk.h + 1, lk.z - lk.w + 2, 34, 21 + lk.h + 5, lk.z + lk.w - 2, darkBasalt);
    g.clearBox(29, 21 + lk.h + 1, lk.z - lk.w + 4, 35, 21 + lk.h + 3, lk.z + lk.w - 4);
  });

  // Rear Champion Trophy Stand displaying the Gilded Leather Strongman Belt (x = 58..96, z = 22..32, y = 21..94)
  g.box(62, 21, 23, 66, 90, 27, redLacquer);
  g.box(88, 21, 23, 92, 90, 27, redLacquer);
  g.box(58, 88, 21, 96, 93, 29, darkOak);
  // Broad dark-leather & embossed gold-medallion Champion Belt displayed across rack
  g.box(60, 62, 25, 94, 74, 28, leatherBrown);
  g.ellipsoid(77, 68, 28, 8.5, 7.5, 2.5, gildedGold, MAT_METAL);
  g.ellipsoid(66, 68, 28, 3.5, 4.0, 2.0, burnishedBrass, MAT_METAL);
  g.ellipsoid(88, 68, 28, 3.5, 4.0, 2.0, burnishedBrass, MAT_METAL);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 21. 热汤施粥棚 (`c8_fest_winter_hot_porridge_shed`)
 * `vs = 0.018m` -> ~2.50m x 2.21m x 1.64m
 * Snow-dusted thick timber-shingle 3-sided windbreak warm shed, twin-chamber red-brick hearth
 * embedding steaming hammered-copper porridge cauldrons, jujube-and-walnut condiment tray,
 * stacked earthenware bowls, and long wooden ladles.
 */
export function buildWinterHotPorridgeShed(id, ctx = {}) {
  const vs = 0.018;
  const g = grid(146, 128, 96, vs);

  // Frosted bluestone foundation slab (y = 0..6, z = 6..90)
  g.box(8, 0, 6, 138, 5, 90, bluestone);
  g.box(10, 5, 8, 136, 6, 88, cobblePaver);

  // Three-sided heavy pine windbreak walls (rear z = 12..16, left x = 12..16, right x = 130..134)
  g.box(12, 7, 12, 134, 86, 16, weatheredPlank);
  g.box(12, 7, 12, 16, 86, 78, weatheredPlank);
  g.box(130, 7, 12, 134, 86, 78, weatheredPlank);
  g.box(12, 7, 74, 18, 86, 80, darkOak);
  g.box(128, 7, 74, 134, 86, 80, darkOak);
  g.box(12, 82, 74, 134, 87, 80, darkOak);

  // Twin-chamber red-brick stove hearth & brick chimney flue rising through rear roof (x = 20..92, z = 34..70)
  g.box(20, 7, 34, 92, 38, 70, redBrick);
  g.box(19, 38, 33, 93, 40, 71, bluestone);
  for (const fx of [38, 74]) {
    g.box(fx - 6, 10, 68, fx + 6, 22, 71, emberCoreGlow, MAT_GLOW);
    lathe(g, fx, 52, [[38, 13], [46, 15], [51, 13.5], [53, 15]], hammeredCopper, MAT_METAL);
    g.ellipsoid(fx, 51, 52, 12.5, 2.0, 12.5, creamCanvas);
    g.ellipsoid(fx - 4, 53, 50, 2.0, 1.5, 2.0, crimsonSilk);
    g.ellipsoid(fx + 5, 53, 55, 2.0, 1.5, 2.0, leatherBrown);
    g.ellipsoid(fx + 1, 53, 47, 2.0, 1.5, 2.0, crimsonSilk);
    strand(g, [[fx + 4, 51, 52], [fx + 14, 62, 62]], warmPine, 1.3);
    strand(g, [[fx, 52, 52], [fx - 2, 61, 50], [fx + 2, 70, 53]], snowCrust, 1.8);
  }
  // Rear red-brick stove chimney stack rising cleanly up to y = 122
  g.box(48, 7, 17, 64, 120, 29, redBrick);
  g.box(46, 118, 15, 66, 122, 31, snowCrust);

  // Right-side wooden serving table (condiment box at x = 96..114, z = 42..56 & twin bowl stacks at z = 66, leaving x = 116..128, z = 40..57 bare!)
  g.box(94, 7, 40, 128, 38, 74, warmPine);
  g.box(93, 39, 38, 129, 41, 76, darkOak);
  g.box(96, 42, 42, 114, 46, 56, honeyCedar);
  g.box(98, 46, 44, 104, 47, 49, crimsonSilk);
  g.box(106, 46, 44, 112, 47, 49, leatherBrown);
  g.box(98, 46, 50, 104, 47, 54, honeyAmber);
  g.box(106, 46, 50, 112, 47, 54, darkBasalt);
  lathe(g, 106, 66, [[42, 4.5], [47, 5.8], [51, 4.5], [56, 6.0]], ochreStone);
  lathe(g, 119, 66, [[42, 4.5], [47, 5.8], [51, 4.5]], ochreStone);

  // Consolidated cedar-shingle gabled shed roof + coherent smooth winter snowdrifts (x = 6..140, z = 6..86, zero per-column box spam!)
  const roofAt = (z) => {
    const v = Math.abs(z - 46) / 34;
    return 88 + Math.round(22 * Math.max(0, 1 - v) + 2 * Math.pow(Math.min(1.2, v), 4));
  };
  for (let z = 6; z <= 86; z += 1) {
    const hRoof = roofAt(z);
    const lowRoof = Math.min(hRoof - 2, roofAt(z - 1), roofAt(z + 1));
    for (let x = 6; x <= 140; x += 1) {
      if ((x >= 12 && x <= 16 || x >= 130 && x <= 134) && z >= 12 && z <= 80 && lowRoof > 86) {
        fillCol(g, x, 86, lowRoof, z, 0x6c4c34);
      }
      const courseHex = Math.floor(Math.abs(z - 46) / 6) % 2 === 0 ? 0x5c3c28 : 0x4d3120;
      fillCol(g, x, lowRoof, hRoof, z, courseHex);
      const keepChimneyClear = x >= 45 && x <= 67 && z >= 14 && z <= 32;
      if (!keepChimneyClear && x >= 8 && x <= 138 && z >= 8 && z <= 84) {
        const driftWave = Math.sin(x * 0.08) * 3;
        const onSnowDrift = Math.abs(z - 46) <= 11 + driftWave || z <= 19 + driftWave || z >= 73 - driftWave;
        if (onSnowDrift) {
          fillCol(g, x, hRoof + 1, hRoof + 2, z, 0xedf4fa);
        }
      }
    }
  }
  stampHangingLantern(g, 24, 82, 82, 3.8, 4.2, warmLanternGlow, burnishedBrass);
  stampHangingLantern(g, 122, 82, 82, 3.8, 4.2, warmLanternGlow, burnishedBrass);

  g.pruneFloatingVoxels({ policy: "ground" });
  return finish(id, g, ctx);
}

/**
 * 22. 松枝花环门 (`c8_fest_winter_pine_wreath_arch`)
 * `vs = 0.018m` -> ~2.61m x 2.54m x 0.99m (Z span >= 54 >> 32)
 * Snow-laden bluestone planter plinths & threshold walkway ensuring deep Z stability,
 * timber-and-stone arch thickly wreathed in lush evergreen pine boughs, crimson holly berries
 * & spiraling gold silk ribbons, with a keystone brass solstice bell and flanking snow lanterns.
 */
export function buildWinterPineWreathArch(id, ctx = {}) {
  const vs = 0.018;
  const g = grid(152, 146, 62, vs);
  const cx = 76;
  const cz = 31;

  // Grounded cobble threshold walkway uniting two deep snow-capped bluestone planter plinths (z = 4..58 -> spanZ = 55!)
  g.box(10, 0, 4, 142, 4, 58, cobblePaver);
  for (const [px0, px1] of [
    [10, 40],
    [112, 142],
  ]) {
    g.box(px0, 5, 6, px1, 24, 56, bluestone);
    g.box(px0 - 1, 23, 5, px1 + 1, 26, 57, warmLimestone);
    g.box(px0 + 2, 26, 8, px1 - 2, 29, 54, snowCrust);

    // Front & rear sculpted snow-lantern pedestals atop each planter box (z = 13 and z = 49)
    const xm = Math.floor((px0 + px1) / 2);
    for (const lz of [13, 49]) {
      g.box(xm - 4, 29, lz - 4, xm + 4, 34, lz + 4, bluestone);
      g.box(xm - 3, 35, lz - 3, xm + 3, 43, lz + 3, warmLanternGlow, MAT_GLOW);
      g.box(xm - 5, 44, lz - 5, xm + 5, 47, lz + 5, darkBasalt);
      g.box(xm - 4, 47, lz - 4, xm + 4, 49, lz + 4, snowCrust);
    }
  }

  // Heavy red-pine timber arch posts (x = 25 and x = 127, y = 26..86) & semicircular arch up to crown y = 136
  for (const ax of [25, 127]) {
    g.box(ax - 5, 26, cz - 6, ax + 5, 86, cz + 6, darkOak);
  }
  const archR = 51;
  for (let t = 0; t <= 64; t += 1) {
    const ang = (t / 64) * Math.PI;
    const ax = Math.round(cx - Math.cos(ang) * archR);
    const ay = Math.round(86 + Math.sin(ang) * 48);
    g.box(ax - 4, ay - 4, cz - 5, ax + 4, ay + 4, cz + 5, darkOak);
  }

  // Lush evergreen pine-and-fir bough wreath wrapping posts & entire arch, studded with holly berries, gold ribbons & snow!
  for (let y = 30; y <= 86; y += 5) {
    for (const ax of [25, 127]) {
      g.ellipsoid(ax, y, cz, 8.5, 4.5, 8.5, pineNeedle);
      const ribAng = (y / 8) * 1.4;
      g.ellipsoid(
        ax + Math.round(Math.cos(ribAng) * 7),
        y,
        cz + Math.round(Math.sin(ribAng) * 7),
        2.6,
        2.4,
        2.6,
        y % 10 === 0 ? crimsonSilk : gildedGold
      );
    }
  }
  for (let t = 0; t <= 48; t += 1) {
    const ang = (t / 48) * Math.PI;
    const ax = Math.round(cx - Math.cos(ang) * archR);
    const ay = Math.round(86 + Math.sin(ang) * 48);
    g.ellipsoid(ax, ay, cz, 8.5, 7.5, 8.5, pineNeedle);
    if (t % 3 === 0) {
      g.ellipsoid(ax, ay + 6, cz, 5.5, 2.5, 5.5, snowCrust);
    }
    if (t % 4 === 1) {
      g.ellipsoid(ax, ay - 2, cz + 7, 2.5, 2.5, 2.5, crimsonSilk);
      g.ellipsoid(ax, ay - 2, cz - 7, 2.5, 2.5, 2.5, crimsonSilk);
    } else if (t % 4 === 3) {
      g.ellipsoid(ax, ay + 1, cz + 7, 2.8, 2.8, 2.5, gildedGold, MAT_METAL);
      g.ellipsoid(ax, ay + 1, cz - 7, 2.8, 2.8, 2.5, leatherBrown);
    }
  }

  // Sculpted crimson silk bow & large burnished-brass Solstice Welcome Bell suspended from keystone (y = 104..132)
  g.ellipsoid(cx - 8, 130, cz + 7, 6, 4.5, 3, crimsonSilk);
  g.ellipsoid(cx + 8, 130, cz + 7, 6, 4.5, 3, crimsonSilk);
  g.box(cx - 1, 121, cz - 1, cx + 1, 130, cz + 1, wroughtIron, MAT_METAL);
  lathe(g, cx, cz, [[106, 9.5], [110, 7.5], [117, 5.5], [121, 3.0]], burnishedBrass, MAT_METAL);
  g.ellipsoid(cx, 104, cz, 2.5, 2.5, 2.5, gildedGold, MAT_METAL);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 23. 迎新铜钟架 (`c8_fest_winter_newyear_bell_frame`)
 * `vs = 0.018m` -> ~2.23m x 2.63m x 1.55m
 * Carved granite pedestal, 4-post raked heavy red-pine pyramidal-roof belfry pavilion,
 * iron shackle suspending an inscribed patinated-bronze New Year Great Bell,
 * side-slung crimson-wrapped horizontal wooden striking ram, and red prayer-ribbon rail.
 */
export function buildWinterNewyearBellFrame(id, ctx = {}) {
  const vs = 0.018;
  const g = grid(132, 152, 92, vs);
  const cx = 66;
  const cz = 46;

  // Stepped frost-granite belfry pedestal (y = 0..12, z = 6..86)
  g.box(8, 0, 6, 124, 6, 86, bluestone);
  g.box(14, 7, 12, 118, 12, 80, whiteMarble);

  // Four raked heavy red-pine corner columns with knee braces rising to tie-beam frame (y = 13..108)
  const postBases = [
    [22, 18, 28, 23],
    [110, 18, 104, 23],
    [22, 74, 28, 69],
    [110, 74, 104, 69],
  ];
  for (const [bx, bz, tx, tz] of postBases) {
    g.box(bx - 4, 13, bz - 4, bx + 4, 18, bz + 4, darkBasalt);
    strand(g, [[bx, 18, bz], [tx, 106, tz]], redLacquer, 3.5);
  }
  // Upper mortised tie-beams & massive central bell-hanging dragon-beam (y = 102..110)
  g.box(22, 102, 20, 110, 108, 26, darkOak);
  g.box(22, 102, 66, 110, 108, 72, darkOak);
  g.box(24, 102, 20, 30, 108, 72, darkOak);
  g.box(102, 102, 20, 108, 108, 72, darkOak);
  g.box(24, 103, cz - 4, 108, 110, cz + 4, redLacquer);

  // Snow-dusted pyramidal cedar-shingle belfry canopy roof (y = 108..142) + gilded finial
  lockRoof(g, {
    x0: 22,
    x1: 110,
    z0: 20,
    z1: 72,
    plate: 108,
    rise: 28,
    hip: true,
    kick: 5,
    sag: 2,
    cover: cedarShingle,
    wall: redLacquer,
    over: 7,
  });
  for (let z = 15; z <= 77; z += 2) {
    for (let x = 17; x <= 115; x += 2) {
      if ((x + z) % 4 === 0) {
        const u = Math.max(Math.abs(x - cx) / 44, Math.abs(z - cz) / 26);
        if (u <= 1.1) {
          const sy = 111 + Math.round(28 * Math.max(0, 1 - u));
          g.box(x, sy, z, x + 1, sy + 1, z + 1, snowCrust);
        }
      }
    }
  }
  lathe(g, cx, cz, [[138, 3.5], [143, 2.0], [147, 1.0]], gildedGold, MAT_METAL);

  // Monumental Verdigris-and-Bronze New Year Great Bell suspended solidly from central dragon-beam (y = 44..103)
  g.box(cx - 4, 96, cz - 3, cx + 4, 104, cz + 3, wroughtIron, MAT_METAL);
  lathe(
    g,
    cx,
    cz,
    [
      [44, 20],
      [48, 18.5],
      [56, 16.5],
      [72, 15],
      [86, 13.5],
      [94, 9],
      [97, 5],
    ],
    bronzePatina,
    MAT_METAL
  );
  // Embossed golden archaic inscription bands & striking boss medallion on bell waist
  lathe(g, cx, cz, [[47, 19.2], [49, 19.0]], gildedGold, MAT_METAL);
  lathe(g, cx, cz, [[62, 16.4], [65, 16.2]], burnishedBrass, MAT_METAL);
  lathe(g, cx, cz, [[81, 14.4], [83, 14.2]], gildedGold, MAT_METAL);
  g.ellipsoid(cx + 16, 63, cz, 2.2, 3.5, 3.5, gildedGold, MAT_METAL);

  // Side-suspended horizontal crimson-silk-wrapped wooden striking ram on twin chains (x = 84..116, y = 63, z = cz)
  g.box(92, 100, cz - 2, 114, 103, cz + 2, darkOak);
  strand(g, [[95, 101, cz], [92, 65, cz]], wroughtIron, 1.0, MAT_METAL);
  strand(g, [[110, 101, cz], [108, 65, cz]], wroughtIron, 1.0, MAT_METAL);
  for (let rx = 83; rx <= 116; rx += 1) {
    const rMat = rx >= 96 && rx <= 104 ? crimsonSilk : rx <= 85 ? burnishedBrass : warmPine;
    g.ellipsoid(rx, 63, cz, 1.2, 3.2, 3.2, rMat);
  }
  // Trailing red pull-rope hanging down from rear of striking log toward pedestal
  strand(g, [[114, 61, cz], [116, 36, cz + 4], [113, 14, cz + 6]], crimsonSilk, 1.1);

  // Front-left carved prayer-ribbon rail hung with red New Year wish slips (x = 24..46, z = 72)
  g.box(24, 46, 70, 46, 49, 73, redLacquer);
  g.box(44, 13, 70, 47, 49, 73, darkOak);
  for (let wx = 27; wx <= 42; wx += 4) {
    g.box(wx, 32 + (wx % 3) * 2, 72, wx + 1, 46, 72, wx % 8 === 3 ? gildedGold : crimsonSilk);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/* ==========================================================================
 * GROUP D: 1 SPRING BLOSSOM PARADE FLOAT (`0.032m` -> `vehicles_ships_and_mechanisms`)
 * ========================================================================== */

/**
 * 24. 百花巡游车 (`c8_fest_spring_blossom_parade_float`)
 * `vs = 0.032m` -> ~2.30m x 2.88m x 3.94m (`>= 1.5m`, span >= [42, 36, 64])
 * Cobble parade-street base uniting 4 iron-rimmed spoked gilded carriage wheels,
 * carved crimson-and-gold boat-hull festival float deck, proud spread-winged white Swan
 * figurehead at the prow (+Z), tiered cherry-blossom & peony garden arches,
 * pastel silk `drape` valances, ceremonial bronze chimes, and floral lanterns.
 */
export function buildSpringBlossomParadeFloat(id, ctx = {}) {
  const vs = 0.032;
  const g = grid(78, 94, 128, vs);
  const cx = 39;

  // Grounded cobble parade-avenue track runner uniting all 4 wheels cleanly (y = 0..2, z = 6..120)
  g.box(10, 0, 8, 68, 2, 118, cobblePaver);
  for (const [fx, fz] of [
    [16, 20],
    [62, 48],
    [18, 86],
    [60, 108],
  ]) {
    g.box(fx - 1, 3, fz - 1, fx + 1, 3, fz + 1, blossomPink); // fallen blossom petals on cobbles!
  }

  // Four iron-tyred 8-spoke gilded hardwood parade wheels (r = 11, wheel centers at y = 13)
  for (const wx of [12, 66]) {
    for (const wz of [28, 88]) {
      stampWheelX(g, wx, 13, wz, 11, redLacquer, gildedGold, burnishedBrass);
    }
  }
  // Heavy axles, bolster leaf-supports & central undercarriage keel uniting wheels to float hull
  for (const wz of [28, 88]) {
    g.box(12, 11, wz - 2, 66, 15, wz + 2, darkOak);
    g.box(18, 15, wz - 3, 60, 20, wz + 3, redLacquer);
  }
  g.box(28, 13, 24, 50, 19, 94, darkOak);

  // Carved gilded boat-hull parade chassis (y = 19..34, z = 12..114, tapering gracefully toward prow z = 114)
  for (let z = 12; z <= 114; z += 1) {
    const prowT = z > 84 ? (z - 84) / 30 : 0;
    const sternT = z < 24 ? (24 - z) / 12 : 0;
    const halfW = Math.max(6, Math.round(25 * (1 - prowT * 0.68) * (1 - sternT * 0.18)));
    const sheerY = 31 + Math.round(prowT * 7 + sternT * 4);
    g.box(cx - halfW, 19, z, cx + halfW, sheerY, z, redLacquer);
    // Gilded hull molding strakes & carved floral gunwale trim
    g.box(cx - halfW - 1, 22, z, cx + halfW + 1, 23, z, gildedGold, MAT_METAL);
    g.box(cx - halfW - 1, sheerY, z, cx + halfW + 1, sheerY + 1, z, gildedGold, MAT_METAL);
    if (halfW > 4) {
      g.box(cx - halfW + 3, 25, z, cx + halfW - 3, 30, z, honeyCedar);
    }
  }

  // Proud Carved White-and-Gold Spread-Winged Spring Swan Figurehead at Prow (+Z: z = 96..123, y = 34..68)
  g.ellipsoid(cx, 40, 104, 8, 6, 11, petalIvory);
  // Graceful S-curved swan neck, crowned head & golden beak
  strand(
    g,
    [
      [cx, 43, 111],
      [cx, 53, 117],
      [cx, 62, 115],
      [cx, 65, 119],
    ],
    petalIvory,
    3.2
  );
  g.box(cx - 1, 63, 120, cx + 1, 65, 124, gildedGold, MAT_METAL);
  g.box(cx - 2, 67, 114, cx + 2, 69, 117, gildedGold, MAT_METAL); // miniature swan coronet
  // Sweeping layered ivory-and-pink carved swan wings flanking the forward deck
  for (const s of [-1, 1]) {
    for (let f = 0; f <= 10; f += 1) {
      const wx = cx + s * (7 + f * 1.4);
      const wy = 42 + Math.round(f * 1.7);
      const wz = 104 - Math.round(f * 1.8);
      strand(g, [[Math.round(wx), wy, wz], [Math.round(wx), wy - 9, wz - 4]], f % 3 === 0 ? blossomPink : petalIvory, 1.8);
    }
  }

  // Two-tier Lush Floral Garden Stage & Blossom Fountain Centerpiece (z = 22..90, y = 31..52)
  g.box(20, 31, 22, 58, 40, 86, springLeaf);
  g.box(25, 41, 30, 53, 48, 76, springLeaf);
  const flowerBeds = [
    [24, 34, 28, blossomPink, saffronSilk],
    [54, 34, 28, magentaSilk, petalIvory],
    [24, 34, 54, saffronSilk, blossomPink],
    [54, 34, 54, blossomPink, petalIvory],
    [24, 34, 78, magentaSilk, saffronSilk],
    [54, 34, 78, blossomPink, petalIvory],
    [32, 49, 38, blossomPink, petalIvory],
    [46, 49, 38, saffronSilk, crimsonSilk],
    [32, 49, 66, magentaSilk, petalIvory],
    [46, 49, 66, blossomPink, saffronSilk],
  ];
  for (const [bx, by, bz, c1, c2] of flowerBeds) {
    stampBlossomCluster(g, bx, by + 3, bz, 5.5, c1, c2);
  }

  // Central Gilded Ceremonial Chime & Floral Urn Pedestal on Upper Float Stage (x = cx, z = 53, y = 48..72)
  lathe(g, cx, 53, [[48, 7], [53, 5], [60, 8], [64, 5]], gildedGold, MAT_METAL);
  stampBlossomCluster(g, cx, 68, 53, 7, blossomPink, petalIvory);

  // Overarching Carved Floral Canopy Pergola & Ceremonial Bronze Bells (z = 26..82, y = 32..88)
  for (const px of [21, 57]) {
    for (const pz of [28, 54, 80]) {
      g.box(px - 1, 32, pz - 1, px + 1, 72, pz + 1, redLacquer);
    }
    g.box(px - 1, 71, 26, px + 1, 73, 82, gildedGold, MAT_METAL);
  }
  // Three blossom-wreathed arched canopy ribs spanning across the float stage up to crown y = 88
  for (const rz of [28, 54, 80]) {
    for (let t = 0; t <= 24; t += 1) {
      const ang = (t / 24) * Math.PI;
      const ax = Math.round(cx - Math.cos(ang) * 18);
      const ay = Math.round(72 + Math.sin(ang) * 14);
      g.box(ax - 1, ay - 1, rz - 1, ax + 1, ay + 1, rz + 1, honeyCedar);
      if (t % 3 === 0) {
        g.ellipsoid(ax, ay + 2, rz, 3.0, 2.5, 3.0, t % 6 === 0 ? blossomPink : springLeaf);
      }
    }
  }
  g.box(cx - 1, 85, 24, cx + 1, 87, 84, gildedGold, MAT_METAL);
  stampBlossomCluster(g, cx, 89, 54, 4.5, magentaSilk, gildedGold);

  // Suspended glowing blossom lanterns & ceremonial bronze bells at canopy corners & stern
  for (const lx of [19, 59]) {
    for (const lz of [28, 80]) {
      stampHangingLantern(g, lx, 71, lz, 2.8, 3.2, warmLanternGlow, gildedGold);
    }
  }
  lathe(g, cx, 26, [[68, 3.5], [73, 2.5], [77, 1.2]], burnishedBrass, MAT_METAL);

  g.pruneFloatingVoxels({ policy: 'ground' });

  // Pastel rose, spring-mint & gold silk parade valances draped along port & starboard float sides (`drape`)
  for (const side of [-1, 1]) {
    const sx = cx + side * 26;
    drape(
      g,
      32,
      7,
      (ix, iy) => {
        const u = ix / 32;
        const v = iy / 7;
        const z = Math.round(22 + u * 64);
        const sag = Math.sin(((u * 3) % 1) * Math.PI) * 4;
        const y = clampInt(32 - v * 2 - sag * v, 19, 33);
        return [sx, y, z];
      },
      (x, y, z) => {
        if (y % 4 === 0) return gildedGold(x, y, z);
        return Math.floor(z / 7) % 2 === 0 ? blossomPink(x, y, z) : springMintSilk(x, y, z);
      },
      MAT_MATTE
    );
  }

  return finish(id, g, ctx);
}

/* ==========================================================================
 * FULL-PACK 24/24 V3 REGISTRY & DESCRIPTOR UPGRADE ENTRYPOINT
 * ========================================================================== */

export const C8_SEASONAL_FESTIVALS_V3_SPECS = Object.freeze({
  // Group A: 4 Four-Season Festival Plaza Landmark Structures (`0.0625m`)
  c8_fest_spring_bunting_gate: {
    build: buildSpringBuntingGate,
    vs: 0.0625,
    span: [181, 144, 117],
    submergedMinY: -0.75,
  },
  c8_fest_summer_lantern_pier: {
    build: buildSummerLanternPier,
    vs: 0.0625,
    span: [125, 134, 179],
    submergedMinY: -0.75,
  },
  c8_fest_autumn_pumpkin_arcade: {
    build: buildAutumnPumpkinArcade,
    vs: 0.0625,
    span: [131, 121, 163],
    submergedMinY: -0.75,
  },
  c8_fest_winter_solstice_pavilion: {
    build: buildWinterSolsticePavilion,
    vs: 0.0625,
    span: [165, 167, 165],
    submergedMinY: -0.75,
    clothParts: SOLSTICE_PAVILION_CLOTH_PARTS,
  },

  // Group B: 5 Seasonal Prayer, Firework, Harvest & Solstice Props (`0.0070m - 0.0076m`)
  c8_fest_spring_pinwheel_prayer_rack: {
    build: buildSpringPinwheelPrayerRack,
    vs: 0.007,
    span: [105, 134, 47],
  },
  c8_fest_summer_firework_mortar_rack: {
    build: buildSummerFireworkMortarRack,
    vs: 0.0076,
    span: [95, 82, 51],
  },
  c8_fest_autumn_harvest_sheaf_altar: {
    build: buildAutumnHarvestSheafAltar,
    vs: 0.0076,
    span: [71, 93, 71],
  },
  c8_fest_winter_ice_glazed_pillar: {
    build: buildWinterIceGlazedPillar,
    vs: 0.0076,
    span: [65, 128, 65],
  },
  c8_fest_winter_sleigh_gift_mound: {
    build: buildWinterSleighGiftMound,
    vs: 0.007,
    span: [123, 104, 77],
  },

  // Group C: 14 Four-Season Fair Stalls, Swing, Stages, Banquet, Shed, Arch & Belfry (`0.017m - 0.019m`)
  c8_fest_spring_tea_tasting_stall: {
    build: buildSpringTeaTastingStall,
    vs: 0.017,
    span: [131, 128, 85],
    clothParts: SPRING_TEA_CLOTH_PARTS,
    furnishingOverrides: {
      role: "counter",
      interactionType: "trade",
      surfaceTopY: 0.765,
      supportsClutter: true,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.7055, z: 0.2975, hx: 0.17, hz: 0.187 }),
      ]),
    },
  },
  c8_fest_spring_outing_swing: {
    build: buildSpringOutingSwing,
    vs: 0.018,
    span: [131, 144, 67],
    furnishingOverrides: {
      role: "chair",
      interactionType: "sit",
      seatY: 0.486,
      seatHeightMeters: 0.486,
      socketZ: { contact: 0.62, approach: 0.92, exit: 1.12 },
    },
  },
  c8_fest_spring_flower_basket_stall: {
    build: buildSpringFlowerBasketStall,
    vs: 0.017,
    span: [123, 123, 81],
    clothParts: SPRING_FLOWER_CLOTH_PARTS,
    furnishingOverrides: {
      role: "counter",
      interactionType: "trade",
      surfaceTopY: 0.714,
      supportsClutter: true,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.816, z: 0.357, hx: 0.1615, hz: 0.1615 }),
      ]),
    },
  },
  c8_fest_summer_iced_fruit_stall: {
    build: buildSummerIcedFruitStall,
    vs: 0.017,
    span: [129, 124, 83],
    clothParts: SUMMER_FRUIT_CLOTH_PARTS,
    furnishingOverrides: {
      role: "counter",
      interactionType: "trade",
      surfaceTopY: 0.782,
      supportsClutter: true,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.663, z: 0.3825, hx: 0.1955, hz: 0.153 }),
      ]),
    },
  },
  c8_fest_summer_juggling_stage: {
    build: buildSummerJugglingStage,
    vs: 0.019,
    span: [121, 114, 111],
  },
  c8_fest_summer_mask_bazaar_stall: {
    build: buildSummerMaskBazaarStall,
    vs: 0.017,
    span: [117, 130, 65],
    furnishingOverrides: {
      role: "counter",
      interactionType: "trade",
      surfaceTopY: 0.714,
      supportsClutter: true,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.204, z: 0.272, hx: 0.1275, hz: 0.1955 }),
      ]),
    },
  },
  c8_fest_summer_bonfire_dance_arena: {
    build: buildSummerBonfireDanceArena,
    vs: 0.019,
    span: [155, 114, 145],
  },
  c8_fest_autumn_tasting_banquet_table: {
    build: buildAutumnTastingBanquetTable,
    vs: 0.018,
    span: [151, 76, 75],
    furnishingOverrides: {
      role: "table",
      interactionType: "trade",
      surfaceTopY: 0.81,
      supportsClutter: true,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.441, z: 0.234, hx: 0.126, hz: 0.099 }),
      ]),
    },
  },
  c8_fest_autumn_archery_hoop_stall: {
    build: buildAutumnArcheryHoopStall,
    vs: 0.018,
    span: [135, 113, 87],
    furnishingOverrides: {
      role: "counter",
      interactionType: "trade",
      surfaceTopY: 0.738,
      supportsClutter: true,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.072, z: 0.594, hx: 0.351, hz: 0.135 }),
      ]),
    },
  },
  c8_fest_autumn_new_cask_tapping_bar: {
    build: buildAutumnNewCaskTappingBar,
    vs: 0.017,
    span: [133, 109, 82],
    furnishingOverrides: {
      role: "counter",
      interactionType: "trade",
      surfaceTopY: 0.748,
      supportsClutter: true,
      supportRects: Object.freeze([
        Object.freeze({ x: -0.034, z: 0.4675, hx: 0.2125, hz: 0.1105 }),
      ]),
    },
  },
  c8_fest_autumn_strongman_bout_stage: {
    build: buildAutumnStrongmanBoutStage,
    vs: 0.019,
    span: [131, 94, 119],
  },
  c8_fest_winter_hot_porridge_shed: {
    build: buildWinterHotPorridgeShed,
    vs: 0.018,
    span: [135, 123, 85],
    furnishingOverrides: {
      role: "counter",
      interactionType: "craft",
      surfaceTopY: 0.756,
      supportsClutter: true,
      supportRects: Object.freeze([
        Object.freeze({ x: 0.882, z: 0.009, hx: 0.117, hz: 0.162 }),
      ]),
    },
  },
  c8_fest_winter_pine_wreath_arch: {
    build: buildWinterPineWreathArch,
    vs: 0.018,
    span: [135, 143, 55],
  },
  c8_fest_winter_newyear_bell_frame: {
    build: buildWinterNewyearBellFrame,
    vs: 0.018,
    span: [117, 148, 81],
  },

  // Group D: 1 Spring Blossom Parade Float (`0.032m`)
  c8_fest_spring_blossom_parade_float: {
    build: buildSpringBlossomParadeFloat,
    vs: 0.032,
    span: [59, 93, 117],
  },
});

function rebuildSocketWithZ(sock, socketZ) {
  const shiftPos = (tf, z) =>
    Object.freeze({
      ...tf,
      position: Object.freeze({ x: tf.position.x, y: tf.position.y, z }),
    });
  return Object.freeze({
    ...sock,
    approachLocal: shiftPos(sock.approachLocal, socketZ.approach),
    contactLocal: shiftPos(sock.contactLocal, socketZ.contact),
    exitLocal: shiftPos(sock.exitLocal, socketZ.exit),
  });
}


const _LA28_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _LA28_VS = 1 / 16;
const _la28R5 = (n) => +n.toFixed(5);

function _la28ParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _finalizeLa28Handle(handle, mod, defaultVs = _LA28_VS, defaultGrade = 16) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _la28R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = _la28R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = _la28R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = _la28R5(handle.object3D.bounds.max.y + targetMinY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
            seenBounds.add(bb);
            bb.min.y = _la28R5(bb.min.y + targetMinY);
            bb.max.y = _la28R5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _LA28_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.size.length !== 2 || typeof p.tint === 'string' || !Array.isArray(p.rotation)))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([_la28R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, _la28R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint === 'string' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _la28ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
        const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.origin)) {
          return Object.freeze({
            position: Object.freeze([...p.origin]),
            size: Object.freeze([p.width, p.height]),
            rotation: Array.isArray(p.rotation) ? Object.freeze([...p.rotation]) : Object.freeze([0, 0, 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        return Object.freeze({
          ...p,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint,
          pin,
          amplitude,
          phase,
        });
      })
    );
  }
  return handle;
}

function _la28Spec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? rawSpec.voxelSize ?? _LA28_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    vs,
    gradeCells,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => _finalizeLa28Handle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function _upgradeLa28Entry(entry, cfg) {
  const voxelM = cfg.vs ?? _LA28_VS;
  const minY = _la28R5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => _la28R5(n * voxelM));
  const halfW = _la28R5(w * 0.5);
  const halfD = _la28R5(d * 0.5);
  const maxY = _la28R5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = _la28R5(Math.min(maxY, 5.8));
  const doorHalf = _la28R5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: _la28R5(x0), y: _la28R5(y0), z: _la28R5(z0) }),
          max: Object.freeze({ x: _la28R5(x1), y: _la28R5(y1), z: _la28R5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: _la28R5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: _la28R5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: _la28R5(-halfW + wallT), maxX: _la28R5(halfW - wallT), minZ: _la28R5(-halfD + wallT), maxZ: _la28R5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: _la28R5(-halfW + wallT), y: minY, z: _la28R5(-halfD + wallT) }),
                    max: Object.freeze({ x: _la28R5(halfW - wallT), y: 0, z: _la28R5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    const { shellSpec: _dropBmShell, shellOnly: _dropBmShellOnly, ...cleanBm } = baseBm;
    buildingMeta = Object.freeze({
      ...cleanBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: _la28R5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    ...cleanEntry
  } = entry;
  return _laUpgrade(cleanEntry, cfg.build, voxelM, cfg.span, {
    bounds,
    colliders,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(foundationMeta ? { foundationMeta } : {}),
    allowSubmergedBelowZero: minY < -0.001,
    interiorMode: 'procedural',
    spec: cfg.spec,
    facadePlan: cfg.facadePlan,
    interiorMeta: cfg.interiorMeta,
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const _LA28_SPECS = Object.freeze({
  c8_fest_autumn_pumpkin_arcade: _la28Spec(_la28_la29FestAutumnPumpkinArcade, [149, 151, 123]),
  c8_fest_spring_bunting_gate: _la28Spec(_la28_la29FestSpringBuntingGate, [181, 165, 83]),
  c8_fest_summer_lantern_pier: _la28Spec(_la28_la29FestSummerLanternPier, [150, 154, 147]),
  c8_fest_winter_solstice_pavilion: _la28Spec(_la28_la30FestWinterSolsticePavilion, [170, 169, 170]),
});


const _WTHM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wthmR5 = (n) => +n.toFixed(5);

function _wthmParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _wthmIsAtomicV1(spec) {
  return Boolean(spec && typeof spec === 'object' && spec.version === 1 && (('ports' in spec) !== ('item' in spec)));
}

function _wthmVec3(v) {
  if (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) return v;
  if (v && typeof v === 'object' && Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)) {
    return [v.x, v.y, v.z];
  }
  return null;
}

function _wthmRotFromSpec(p) {
  const r = _wthmVec3(p.rotation ?? p.rot);
  if (r) return Object.freeze([...r]);
  if (Number.isFinite(p.rotationY ?? p.rotY)) {
    return Object.freeze([p.rotX ?? 0, p.rotationY ?? p.rotY, p.rotZ ?? 0]);
  }
  if (Array.isArray(p.normal) && p.normal.length === 3) {
    const n = p.normal;
    if (Math.abs(n[1] || 0) > 0.9) {
      return Object.freeze([_wthmR5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0]);
    }
    return Object.freeze([0, _wthmR5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
  }
  if (p.axis === 'x' || p.axis === 'X') return Object.freeze([0, _wthmR5(Math.PI * 0.5), 0]);
  return Object.freeze([0, 0, 0]);
}

function _wthmNormalizeGlass(p) {
  if (!p) return p;
  if (
    Array.isArray(p.position) && p.position.length === 3 &&
    Array.isArray(p.size) && p.size.length === 2 &&
    Array.isArray(p.rotation) && p.rotation.length === 3 &&
    typeof p.tint === 'number' && Number.isFinite(p.tint)
  ) {
    return p;
  }
  const pos = _wthmVec3(p.position ?? p.pos ?? p.center ?? p.anchor)
    ?? (Number.isFinite(p.cx) ? [p.cx, p.cy, p.cz] : null);
  let size;
  if (Array.isArray(p.size) && p.size.length === 2) {
    size = [p.size[0], p.size[1]];
  } else if (Array.isArray(p.size) && p.size.length === 3) {
    const horiz = Array.isArray(p.normal) && Math.abs(p.normal[1] || 0) > 0.9;
    size = horiz ? [p.size[0], p.size[2]] : [Math.max(p.size[0], p.size[2]), p.size[1]];
  } else {
    size = [p.w ?? p.width ?? p.widthM ?? 0.5, p.h ?? p.height ?? p.heightM ?? 0.5];
  }
  return Object.freeze({
    position: Object.freeze(pos ? [...pos] : [0, 0, 0]),
    size: Object.freeze(size),
    rotation: _wthmRotFromSpec(p),
    tint: _wthmParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
  });
}

function _wthmNormalizeCloth(p, idx) {
  if (!p) return p;
  const pin = p.pin === 'left' ? 'left' : 'top';
  const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
  const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
  const tint = _wthmParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
  const pos = _wthmVec3(p.position ?? p.pos ?? p.origin ?? p.anchor ?? p.center)
    ?? (Number.isFinite(p.cx) ? [p.cx, p.cy, p.cz] : null);
  const size = Array.isArray(p.size) && p.size.length === 2
    ? [p.size[0], p.size[1]]
    : [p.w ?? p.width ?? p.widthM ?? 0.4, p.h ?? p.height ?? p.heightM ?? 0.4];
  return Object.freeze({
    position: Object.freeze(pos ? [...pos] : [0, 0, 0]),
    size: Object.freeze(size),
    rotation: _wthmRotFromSpec(p),
    tint,
    pin,
    amplitude,
    phase,
  });
}

function _finalizeWthmHandle(handle, mod, defaultVs, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 0.005) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds)) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _wthmR5(buf.bounds.min.y + deltaY);
          buf.bounds.max.y = _wthmR5(buf.bounds.max.y + deltaY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds)) {
        handle.object3D.bounds.min.y = _wthmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wthmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wthmR5(bb.min.y + deltaY);
            bb.max.y = _wthmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? handle.stats?.voxelSizeMeters ?? defaultVs;
  const gradeVal = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 0;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeVal });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeVal,
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters)) {
    handle.stats = Object.freeze({ ...handle.stats, voxelSizeMeters: vs });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeVal });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeVal }) });
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic) {
    if (_wthmIsAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _WTHM_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata
        ? Object.freeze([...handle.kineticMetadata, ...handle.kineticParts])
        : handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.length > 0) {
    handle.glassPanes = Object.freeze(handle.glassPanes.map(_wthmNormalizeGlass));
  }
  if (Array.isArray(handle.clothParts) && handle.clothParts.length > 0) {
    handle.clothParts = Object.freeze(handle.clothParts.map(_wthmNormalizeCloth));
  }
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _wthmMergeSocketPose(basePose, nextPose, fallbackId, fallbackBone) {
  const pos = nextPose?.position ?? basePose?.position ?? { x: 0, y: 0, z: 0 };
  let rotation = nextPose?.rotation;
  if (!rotation && Number.isFinite(nextPose?.yaw)) {
    const half = nextPose.yaw * 0.5;
    rotation = Object.freeze({ x: 0, y: _wthmR5(Math.sin(half)), z: 0, w: _wthmR5(Math.cos(half)) });
  }
  return Object.freeze({
    ...(basePose || {}),
    ...(nextPose || {}),
    socketId: nextPose?.socketId ?? basePose?.socketId ?? fallbackId,
    parentBoneId: nextPose?.parentBoneId ?? basePose?.parentBoneId ?? fallbackBone,
    position: Object.freeze({ x: _wthmR5(pos.x), y: _wthmR5(pos.y), z: _wthmR5(pos.z) }),
    rotation: rotation ?? basePose?.rotation ?? Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: nextPose?.scale ?? basePose?.scale ?? Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: nextPose?.inheritScale ?? basePose?.inheritScale ?? false,
  });
}

function _upgradeWthmEntry(entry, cfg) {
  const mod = cfg.mod;
  const rawSpec = mod?.spec || {};
  const vs = cfg.vs;
  const gradeVal = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 0;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeVal })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeVal });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeVal }) });
  const buildFn = (idOrCtx, maybeCtx = {}) => {
    const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
    const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
    const targetId = typeof idOrCtx === 'string' ? idOrCtx : (mod.entryId || entry.id);
    const raw = cfg.oneArg ? mod.build(mergedCtx) : mod.build(targetId, mergedCtx);
    return _finalizeWthmHandle(raw, mod, vs, cfg.waterLayout || null);
  };
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    waterFeatures: _dropWf,
    ...cleanEntry
  } = entry;
  const up = _wthmUpgrade(cleanEntry, buildFn, vs, cfg.span, {
    bounds: cfg.bounds,
    budgetVariant: entry,
    allowSubmergedBelowZero: cfg.bounds.min.y < -0.001,
  });
  let mergedFm = up.furnishingMeta;
  if (mod?.furnishingMeta && up.furnishingMeta) {
    const fmBase = up.furnishingMeta;
    const fmMod = mod.furnishingMeta;
    const tplSock = fmBase.interactionSockets?.[0] ?? entry.interactionSockets?.[0] ?? {};
    const interactionSockets = Array.isArray(fmMod.interactionSockets)
      ? Object.freeze(
          fmMod.interactionSockets.map((s) =>
            Object.freeze({
              ...tplSock,
              ...s,
              id: s.id,
              entityId: s.entityId ?? tplSock.entityId ?? entry.id,
              floorId: s.floorId ?? tplSock.floorId ?? 0,
              approachLocal: _wthmMergeSocketPose(tplSock.approachLocal, s.approachLocal, `${s.id}_app`, 'root'),
              contactLocal: _wthmMergeSocketPose(tplSock.contactLocal, s.contactLocal, `${s.id}_con`, 'hand.R'),
              exitLocal: _wthmMergeSocketPose(tplSock.exitLocal, s.exitLocal, `${s.id}_ext`, 'root'),
            })
          )
        )
      : fmBase.interactionSockets;
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      heightM: _wthmR5(cfg.bounds.max.y - Math.max(0, cfg.bounds.min.y)),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
      ...(interactionSockets ? { interactionSockets } : {}),
    };
    if (mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const hasAtomicV1 = _wthmIsAtomicV1(mod?.atomicSpec);
  const out = {
    ...up,
    spec,
    facadePlan,
    interiorMeta,
    ...(mod?.facilities ? { facilities: mod.facilities } : {}),
    ...(mod?.kineticMetadata ? { kineticMetadata: mod.kineticMetadata } : {}),
    ...(rawSpec.waterBasin ? { waterBasin: rawSpec.waterBasin } : {}),
    ...(hasAtomicV1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(!hasAtomicV1 && mod?.atomicSpec ? { atomicMetadata: mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WTHM_DELEGATES = Object.freeze({
  c8_fest_summer_bonfire_dance_arena: Object.freeze({
    mod: _wthmMod0,
    vs: 0.02,
    span: Object.freeze([143, 107, 143]),
    bounds: Object.freeze({ min: Object.freeze({ x: -1.43, y: 0, z: -1.43 }), max: Object.freeze({ x: 1.43, y: 2.14, z: 1.43 }) }),
    oneArg: true,
  }),
  c8_fest_winter_hot_porridge_shed: Object.freeze({
    mod: _wthmMod1,
    vs: 0.02,
    span: Object.freeze([136, 147, 86]),
    bounds: Object.freeze({ min: Object.freeze({ x: -1.36, y: 0, z: -0.86 }), max: Object.freeze({ x: 1.36, y: 2.94, z: 0.86 }) }),
    oneArg: true,
  }),
});

export function upgradeSeasonalFestivalEntry(entry) {
  if (entry?.id && Object.hasOwn(_WTHM_DELEGATES, entry.id)) {
    return _upgradeWthmEntry(entry, _WTHM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  const cfg = C8_SEASONAL_FESTIVALS_V3_SPECS[entry.id];
  if (!cfg) return entry;

  const extraEntryProps = cfg.clothParts ? { clothParts: cfg.clothParts } : {};
  const upgraded = upgrade(entry, cfg.build, cfg.vs, cfg.span, extraEntryProps);

  if (typeof cfg.submergedMinY === "number") {
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const shiftedBounds = Object.freeze({
      min: Object.freeze({ x: -w / 2, y: cfg.submergedMinY, z: -d / 2 }),
      max: Object.freeze({
        x: w / 2,
        y: +(h + cfg.submergedMinY).toFixed(5),
        z: d / 2,
      }),
    });
    const bm = entry.buildingMeta;
    const walkthroughColliders = makeBuildingWalkthroughColliders(
      entry.colliders,
      shiftedBounds,
      bm.doorClearWidthM,
      bm.doorClearHeightM
    );
    const updatedBuildingMeta = Object.freeze({
      ...bm,
      colliders: walkthroughColliders,
    });
    return Object.freeze({
      ...upgraded,
      ...extraEntryProps,
      allowSubmergedBelowZero: true,
      bounds: shiftedBounds,
      colliders: walkthroughColliders,
      buildingMeta: updatedBuildingMeta,
    });
  }

  if (cfg.furnishingOverrides && upgraded.furnishingMeta) {
    const { socketZ, ...metaRest } = cfg.furnishingOverrides;
    const nextSockets = socketZ
      ? Object.freeze(upgraded.furnishingMeta.interactionSockets.map((s) => rebuildSocketWithZ(s, socketZ)))
      : upgraded.furnishingMeta.interactionSockets;
    return Object.freeze({
      ...upgraded,
      ...extraEntryProps,
      furnishingMeta: Object.freeze({
        ...upgraded.furnishingMeta,
        ...metaRest,
        interactionSockets: nextSockets,
      }),
    });
  }

  return upgraded;
}
