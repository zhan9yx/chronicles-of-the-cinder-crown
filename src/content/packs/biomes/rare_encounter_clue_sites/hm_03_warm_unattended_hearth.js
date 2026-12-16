/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/hm_03_warm_unattended_hearth.js
 * HM-03 Seat 10 Mastercraft encounter clue-site prop module:
 * `c9_clu_warm_unattended_hearth`
 * (余温无人石灶 / Warm Unattended Roadside Hearth).
 *
 * Mysterious roadside dry-stone travel hearth clue site:
 * - Grounded at y = 0 on an irregular roadside dirt, gravel, and mossy turf patch.
 * - U-shaped dry-stone field cobble cooking hearth with soot-blackened hob ledges,
 *   dull warm-charred ash and matte ember-stone bed, and half-burned firewood sticks
 *   (ZERO baked static flame or smoke voxels!).
 * - Short rear dry-stone draft baffle cowl enclosing a TRUE hollow unobstructed
 *   vertical draft flue connected to the firebox (`interiorMeta.flueChannels`).
 * - Forged-iron cooking crossbars supporting a forgotten blackened tin stew-pot with
 *   wire bail handle and askew lid.
 * - Flat roadside rock holding a carved wooden stirring spoon, plus an abandoned
 *   stitched leather canteen with brass stopper and a folded wool travel cloak bundle
 *   fastened with a brass clasp.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c9_clu_warm_unattended_hearth';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // 0.008m (<= 0.008m V3 small_props_culinary_relics standard)
const DIM_X = 120; // 0.960m
const DIM_Y = 80;  // 0.640m
const DIM_Z = 106; // 0.848m

const CX = 60;
const CZ = 53;

// True hollow unobstructed vertical draft flue inside rear dry-stone cowl
// (x = 51..69, z = 21..30, y = 8..74 -> 0 solid voxels!)
const FLUE_X0 = 51;
const FLUE_X1 = 69;
const FLUE_Z0 = 21;
const FLUE_Z1 = 30;
const FLUE_BOTTOM_V = 8;
const FLUE_TOP_V = 74;

export const facadePlan = Object.freeze({
  a: 4,
  b: 115,
  c: 4,
  d: 101,
  grade: 0,
  plate: 30,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const ROADSIDE_FLUE_CHANNEL = Object.freeze({
  id: 'roadside_hearth_stone_cowl_flue',
  kind: 'stone_baffle_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localNominal(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localNominal(FLUE_X1, FLUE_TOP_V, FLUE_Z1),
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([ROADSIDE_FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'warm_unattended_roadside_hearth',
      kind: 'roadside_travel_hearth',
      fireboxCenter: localNominal(60, 8, 52),
      potCenter: localNominal(60, 38, 52),
      flueChannelId: ROADSIDE_FLUE_CHANNEL.id,
      topOutlet: localNominal(60, FLUE_TOP_V, 25.5),
      supportsCampCooking: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'roadside_clue_hearth',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  bakedFireOrSmoke: false,
  materials: Object.freeze(['opaque_stone_earth_wood_cloth', 'forged_metal', 'brass']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '余温无人石灶',
  nameZh: '余温无人石灶',
  nameEn: 'Warm Unattended Roadside Hearth',
  lore: '荒野路旁余温尚存的无主干砌旅人石灶，熏黑石灶台下铺着灰烬与暗红炭化余温石，半截焦木柴仍横卧灶口；铁条上架着被遗忘的熏黑锡炖锅，扁石上搁着木勺，旁侧遗落着皮水囊与折叠旅人斗篷。',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(112 * VOXEL_SIZE),
  footprintD: r3(98 * VOXEL_SIZE),
  totalHeightM: r3(75 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['biome', 'clue_site', 'prop', 'roadside', 'hearth', 'flue']),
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
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
  } else {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Rich 27-color roadside clue hearth palette
  const P = {
    earthDark: 0x524538,
    earthMid: 0x6b5b49,
    gravelTan: 0x857867,
    mossDeep: 0x3b592c,
    mossBright: 0x54783c,
    stoneDark: 0x4b4f54,
    stoneMid: 0x676c72,
    stoneLight: 0x83888f,
    stoneWarm: 0x7b7265,
    sootBlack: 0x202225,
    sootMid: 0x323539,
    ashPale: 0x76787a,
    ashDark: 0x4d4f52,
    charStoneDull: 0x5e342b, // dull matte warm-charred ember-stone (opaque, NOT flame!)
    charWoodBlack: 0x242120,
    woodBark: 0x543a24,
    woodSplit: 0xc29c6b,
    spoonWood: 0xb68b57,
    stewBroth: 0x5e3c24,
    tinBlackened: 0x292d33,
    tinMid: 0x484f58,
    tinRim: 0x737c87,
    ironDark: 0x24282d,
    leatherDark: 0x5c3622,
    leatherMid: 0x7e4c2e,
    cloakGreen: 0x3b5441,
    cloakFold: 0x2b3e30,
    cloakTrim: 0x6c6556,
    brassBright: 0xd4aa4a,
  };

  // ---------------------------------------------------------------------------
  // 1. Roadside dirt, gravel & mossy turf patch grounded at y = 0..2
  // ---------------------------------------------------------------------------
  for (let z = 4; z <= 101; z += 1) {
    for (let x = 4; x <= 115; x += 1) {
      const nx = (x - CX) / 55;
      const nz = (z - CZ) / 48;
      const d2 = nx * nx + nz * nz;
      if (d2 > 1.02) continue;
      g.set(x, 0, z, P.earthDark, 1);
      g.set(x, 1, z, P.earthMid, 1);
      if (d2 > 0.72) {
        const mossCol = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? P.mossDeep : P.mossBright;
        g.set(x, 2, z, mossCol, 1);
      } else {
        const patch = (Math.floor(x / 8) + Math.floor(z / 8)) % 3;
        g.set(x, 2, z, patch === 0 ? P.earthMid : patch === 1 ? P.gravelTan : P.earthDark, 1);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. U-shaped dry-stone travel hearth, blackened hob & short rear baffle flue
  // ---------------------------------------------------------------------------
  // Left & right dry-stone cheek walls (x = 34..46 and x = 74..86, z = 20..70, y = 2..30)
  for (let y = 2; y <= 30; y += 1) {
    const course = Math.floor((y - 2) / 5);
    const col = y >= 27 ? P.sootMid : course % 3 === 0 ? P.stoneDark : course % 3 === 1 ? P.stoneMid : P.stoneWarm;
    clampBox(g, 35, y, 22, 46, y, 68, col);
    clampBox(g, 74, y, 22, 85, y, 68, col);
    // Stepped outer fieldstone buttress rocks along lower flanks
    if (y <= 14) {
      clampBox(g, 32, y, 26, 35, y, 64, P.stoneLight);
      clampBox(g, 85, y, 26, 88, y, 64, P.stoneLight);
    }
  }
  // Blackened soot lining on inner firebox cheek faces & flat hob cap stones
  clampBox(g, 46, 3, 28, 46, 28, 66, P.sootBlack);
  clampBox(g, 74, 3, 28, 74, 28, 66, P.sootBlack);
  clampBox(g, 34, 29, 32, 47, 30, 68, P.stoneLight);
  clampBox(g, 73, 29, 32, 86, 30, 68, P.stoneLight);

  // Rear short dry-stone draft baffle cowl & chimney stack (x = 40..80, z = 14..36, y = 2..74)
  for (let y = 2; y <= FLUE_TOP_V; y += 1) {
    const t = Math.max(0, (y - 24) / (FLUE_TOP_V - 24));
    const stepT = Math.floor(t * 5) / 5;
    const x0 = Math.round(40 + stepT * 5); // 40 -> 45
    const x1 = Math.round(80 - stepT * 5); // 80 -> 75
    const z0 = Math.round(14 + stepT * 2); // 14 -> 16
    const z1 = Math.round(37 - stepT * 3); // 37 -> 34
    const isCap = y >= FLUE_TOP_V - 1;
    const course = Math.floor((y - 2) / 5);
    const col = isCap
      ? P.stoneLight
      : course % 3 === 0
        ? P.stoneDark
        : course % 3 === 1
          ? P.stoneMid
          : P.stoneWarm;
    clampBox(g, x0, y, z0, x1, y, z1, col);
  }
  // Connect rear cowl flue smoothly into firebox interior (y = 8..24, z = 30..42)
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z1, FLUE_X1, 24, 42);
  // Final authoritative carve of TRUE hollow unobstructed vertical draft flue
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // Dull warm-charred ash & matte ember-stone bed inside firebox (NO static flame or smoke!)
  clampBox(g, 47, 3, 36, 73, 4, 68, P.ashDark);
  clampBox(g, 50, 4, 40, 70, 5, 64, P.ashPale);
  // Scattered dull matte charred ember-stones nestled in the warm ash
  const emberStones = [
    [52, 5, 46, 56, 6, 50],
    [61, 5, 48, 66, 6, 53],
    [56, 5, 55, 61, 6, 59],
    [64, 5, 57, 68, 6, 61],
  ];
  for (const [x0, y0, z0, x1, y1, z1] of emberStones) {
    clampBox(g, x0, y0, z0, x1, y1, z1, P.charStoneDull);
  }

  // Two half-burned firewood sticks protruding from the warm ash bed out the front mouth
  // Left stick: charred black tip inside firebox, bark & pale split wood outside
  clampBox(g, 51, 5, 52, 55, 8, 62, P.charWoodBlack);
  clampBox(g, 50, 4, 62, 54, 7, 78, P.woodBark);
  clampBox(g, 51, 5, 78, 53, 6, 79, P.woodSplit);
  // Right stick: angled slightly outward
  clampBox(g, 64, 5, 50, 68, 8, 61, P.charWoodBlack);
  clampBox(g, 65, 4, 61, 69, 7, 76, P.woodBark);
  clampBox(g, 66, 5, 76, 68, 6, 77, P.woodSplit);

  // ---------------------------------------------------------------------------
  // 3. Forged-iron cooking crossbars & forgotten blackened tin stew-pot (z = 42..64)
  // ---------------------------------------------------------------------------
  clampBox(g, 40, 30, 46, 80, 31, 48, P.ironDark, 'forged_metal');
  clampBox(g, 40, 30, 56, 80, 31, 58, P.ironDark, 'forged_metal');

  // Squat soot-blackened tin stew-pot centered at (60, y = 32..45, 52), radius 9
  const potCx = 60;
  const potCz = 52;
  for (let y = 32; y <= 44; y += 1) {
    const rad = y === 44 ? 9.4 : y <= 34 ? 8.2 : 9.0;
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          // Hollow stew-pot interior above y = 35
          if (y >= 35 && d < rad - 1.5) continue;
          const col = y <= 37 ? P.tinBlackened : y >= 43 ? P.tinRim : P.tinMid;
          g.set(potCx + dx, y, potCz + dz, col, 'forged_metal');
        }
      }
    }
  }
  // Dark savory leftover stew level inside pot (y = 38..39, matte opaque food, not liquid water)
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      if (Math.hypot(dx, dz) <= 7.0) {
        g.set(potCx + dx, 39, potCz + dz, P.stewBroth, 1);
      }
    }
  }
  // Slightly askew tin pot lid resting off-center on the rim (cx = 63, cz = 50, y = 45..46)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      if (Math.hypot(dx, dz) <= 8.0) {
        g.set(potCx + 3 + dx, 45, potCz - 2 + dz, P.tinMid, 'forged_metal');
      }
    }
  }
  clampBox(g, potCx + 2, 46, potCz - 3, potCx + 4, 47, potCz - 1, P.brassBright, 'brass'); // lid knob
  // Wire iron bail handle resting down over the front rim
  strand(
    g,
    [
      [potCx - 9, 43, potCz],
      [potCx - 6, 49, potCz + 4],
      [potCx, 51, potCz + 5],
      [potCx + 6, 49, potCz + 4],
      [potCx + 9, 43, potCz],
    ],
    P.ironDark,
    0,
    'forged_metal',
  );

  // ---------------------------------------------------------------------------
  // 4. Flat roadside rock & forgotten carved wooden stirring spoon (x = 86..108)
  // ---------------------------------------------------------------------------
  for (let y = 2; y <= 11; y += 1) {
    const shrink = y >= 10 ? 2 : y >= 8 ? 1 : 0;
    const rx = 10 - shrink;
    const rz = 9 - shrink;
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.04) {
          const col = y === 11 ? P.stoneLight : y >= 8 ? P.stoneMid : P.stoneDark;
          g.set(97 + dx, y, 65 + dz, col, 1);
        }
      }
    }
  }
  // Carved wooden stirring spoon resting diagonally atop the flat rock (y = 12..13)
  strand(g, [[91, 12, 60], [102, 12, 70]], P.spoonWood, 0, 1);
  clampBox(g, 90, 12, 59, 94, 13, 63, P.spoonWood);
  clampBox(g, 91, 13, 60, 93, 13, 62, P.stewBroth); // stew-stained spoon bowl

  // ---------------------------------------------------------------------------
  // 5. Abandoned leather canteen & folded travel cloak bundle (x = 10..34)
  // ---------------------------------------------------------------------------
  // Stitched round leather canteen leaning against left hearth wall (cx = 24, cy = 8, cz = 48)
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d <= 6.2) {
        const col = d >= 5.0 ? P.leatherDark : P.leatherMid;
        clampBox(g, 22, 8 + dy, 48 + dz, 26, 8 + dy, 48 + dz, col);
      }
    }
  }
  // Brass canteen neck & stopper + leather strap coil
  clampBox(g, 23, 14, 47, 25, 17, 49, P.brassBright, 'brass');
  strand(g, [[22, 10, 42], [18, 4, 46], [20, 3, 56], [24, 8, 54]], P.leatherDark, 0, 1);

  // Folded wool travel cloak bundle resting on the ground (x = 12..34, z = 64..86, y = 3..12)
  clampBox(g, 12, 3, 66, 33, 6, 85, P.cloakFold);
  clampBox(g, 13, 7, 67, 32, 10, 84, P.cloakGreen);
  clampBox(g, 15, 11, 69, 30, 12, 82, P.cloakTrim);
  // Leather bedroll binding strap & brass cloak clasp resting on top
  clampBox(g, 21, 3, 65, 24, 12, 86, P.leatherDark);
  clampBox(g, 21, 12, 74, 24, 13, 77, P.brassBright, 'brass');

  measureOccupiedBounds(g);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts: [],
    groundOffsetY: 0,
  });
}

export default build;
