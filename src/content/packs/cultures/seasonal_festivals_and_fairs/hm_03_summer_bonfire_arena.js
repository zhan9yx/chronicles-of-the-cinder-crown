/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/hm_03_summer_bonfire_arena.js
 * HM-03 Seat 5 Mastercraft festival furnishing module:
 * `c8_fest_summer_bonfire_dance_arena`
 * (篝火舞会圈 / Midsummer Bonfire Dance Plaza).
 *
 * Circular flagstone midsummer festival dance plaza:
 * - Grounded at y = 0 on a circular dressed limestone-and-sandstone flagstone dance ring
 *   edged with mossy grass tufts.
 * - Raised fieldstone central firepit ring containing crossed dry birch and oak pyre logs
 *   (ZERO baked static fire or smoke voxels!), paired with an open-air vertical draft flue
 *   channel registered in `interiorMeta.flueChannels` and `facilities.hearths`.
 * - Six carved cedar perimeter lantern posts with woven floral wreaths, glowing festival
 *   lanterns (`emissive_glass`), catenary colored ribbon garlands, and fluttering runtime
 *   `clothParts` festival pennants (`pin: 'top'`).
 * - Three low oak festival benches and a cider-serving station with iron-hooped oak cider
 *   kegs on timber trestles, brass spigots, and wooden tankards.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c8_fest_summer_bonfire_dance_arena';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // 0.02m (<= 0.02m V3 furnishings_and_interiors standard)
const DIM_X = 152; // 3.04m
const DIM_Y = 112; // 2.24m
const DIM_Z = 152; // 3.04m

const CX = 76;
const CZ = 76;

// Open-air vertical draft flue channel directly above the central bonfire pyre
// (x = 64..88, z = 64..88, y = 26..107 -> 100% unobstructed open sky!)
const FLUE_X0 = 64;
const FLUE_X1 = 88;
const FLUE_Z0 = 64;
const FLUE_Z1 = 88;
const FLUE_BOTTOM_V = 26;
const FLUE_TOP_V = 107;

export const facadePlan = Object.freeze({
  a: 4,
  b: 148,
  c: 4,
  d: 148,
  grade: 0,
  plate: 106,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const BONFIRE_DRAFT_CHANNEL = Object.freeze({
  id: 'midsummer_bonfire_open_air_flue',
  kind: 'open_air_bonfire_draft',
  x: 0,
  z: 0,
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(12 * VOXEL_SIZE),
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
  flueChannels: Object.freeze([BONFIRE_DRAFT_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'midsummer_central_bonfire_pit',
      kind: 'open_air_bonfire',
      fireboxCenter: localNominal(CX, 10, CZ),
      flueChannelId: BONFIRE_DRAFT_CHANNEL.id,
      topOutlet: localNominal(CX, FLUE_TOP_V, CZ),
      supportsFestivalGathering: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'festival_bonfire_plaza',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  bakedFireOrSmoke: false,
  materials: Object.freeze(['opaque_stone_wood_flora_ribbon', 'forged_metal', 'brass', 'emissive_glass']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '篝火舞会圈',
  nameZh: '篝火舞会圈',
  nameEn: 'Midsummer Bonfire Dance Plaza',
  lore: '仲夏节圆形石板舞会广场，中央垒起粗石火塘并架设交叉白桦与橡木柴堆；外圈六根雕花木灯柱挂满编织花环、节日彩带与暖光灯笼，旁设低矮木长凳与木架苹果酒桶。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(144 * VOXEL_SIZE),
  footprintD: r3(144 * VOXEL_SIZE),
  totalHeightM: r3(107 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'festival', 'midsummer', 'bonfire', 'plaza', 'hearth', 'cloth']),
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

function buildBench(g, bx, bz, rotRad, P) {
  const cos = Math.cos(rotRad);
  const sin = Math.sin(rotRad);
  const putRot = (lx, y, lz, col) => {
    const wx = Math.round(bx + lx * cos - lz * sin);
    const wz = Math.round(bz + lx * sin + lz * cos);
    g.set(wx, y, wz, col, 1);
  };
  // Two mortised trestle legs (y = 3..11)
  for (const legX of [-11, 11]) {
    for (let y = 3; y <= 11; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -4; dz <= 4; dz += 1) {
          putRot(legX + dx, y, dz, P.oakDark);
        }
      }
    }
  }
  // Longitudinal stretcher beam
  for (let lx = -11; lx <= 11; lx += 1) {
    for (let y = 6; y <= 8; y += 1) {
      putRot(lx, y, 0, P.oakDark);
    }
  }
  // Thick oak seat planks (y = 12..14)
  for (let lx = -15; lx <= 15; lx += 1) {
    for (let lz = -5; lz <= 5; lz += 1) {
      const col = Math.abs(lz) === 5 ? P.oakLight : (lz === 0 ? P.oakDark : P.oakWarm);
      putRot(lx, 12, lz, P.oakMid);
      putRot(lx, 13, lz, col);
      putRot(lx, 14, lz, col);
    }
  }
}

function buildCiderKeg(g, kx, kz, P) {
  // Timber barrel trestle cradle (y = 3..12)
  clampBox(g, kx - 8, 3, kz - 6, kx - 6, 11, kz + 6, P.oakDark);
  clampBox(g, kx + 6, 3, kz - 6, kx + 8, 11, kz + 6, P.oakDark);
  clampBox(g, kx - 8, 5, kz - 2, kx + 8, 7, kz + 2, P.oakMid);

  // Horizontal banded oak cider keg resting on trestle (y = 10..26, axis along X)
  const cy = 18;
  for (let dx = -10; dx <= 10; dx += 1) {
    const bulge = 1 - (dx / 12) * (dx / 12) * 0.22;
    const rad = 7.4 * bulge;
    const isHoop = Math.abs(dx) === 4 || Math.abs(dx) === 8;
    for (let dy = -8; dy <= 8; dy += 1) {
      for (let dz = -8; dz <= 8; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d <= rad) {
          if (isHoop && d >= rad - 1.3) {
            g.set(kx + dx, cy + dy, kz + dz, P.ironDark, 'forged_metal');
          } else {
            const col = Math.abs(dx) >= 9 ? P.oakLight : (dy + dz) % 3 === 0 ? P.oakMid : P.oakWarm;
            g.set(kx + dx, cy + dy, kz + dz, col, 1);
          }
        }
      }
    }
  }
  // Brass tap spigot on front-facing barrel head (+X)
  clampBox(g, kx + 10, cy - 2, kz - 1, kx + 13, cy, kz + 1, P.brassBright, 'brass');
  clampBox(g, kx + 12, cy - 4, kz, kx + 13, cy - 2, kz, P.brassDark, 'brass');
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Rich 30-color midsummer festival plaza palette
  const P = {
    flagLight: 0xb7aa92,
    flagMid: 0x9b8f78,
    flagWarm: 0xa9967a,
    flagDark: 0x7e7463,
    mortarTan: 0x6c6457,
    grassBright: 0x58823c,
    grassDeep: 0x3d6129,
    fieldstoneDark: 0x52575c,
    fieldstoneMid: 0x6d7379,
    fieldstoneLight: 0x898f94,
    ashBed: 0x454648,
    birchBark: 0xd9d2c3,
    birchStripe: 0x5a564f,
    oakBark: 0x4b3320,
    splitWoodPale: 0xd1ad7a,
    cedarDark: 0x573a22,
    cedarMid: 0x7a5333,
    cedarLight: 0x9c6e46,
    oakDark: 0x4e3521,
    oakMid: 0x6f4d30,
    oakWarm: 0x8d643d,
    oakLight: 0xa87e52,
    ironDark: 0x282c31,
    ironMid: 0x434952,
    brassDark: 0x8f6b29,
    brassBright: 0xd9b052,
    ribbonCrimson: 0xc23535,
    ribbonGold: 0xe3b23c,
    ribbonSky: 0x3e87b8,
    ribbonEmerald: 0x3a8c58,
    flowerLavender: 0x9868b8,
    lanternWarm: 0xffc663,
    lanternCore: 0xffebb0,
  };

  // ---------------------------------------------------------------------------
  // 1. Circular flagstone midsummer festival dance ring grounded at y = 0..2
  // ---------------------------------------------------------------------------
  const R_PLAZA = 71;
  for (let z = CZ - R_PLAZA; z <= CZ + R_PLAZA; z += 1) {
    for (let x = CX - R_PLAZA; x <= CX + R_PLAZA; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const d = Math.hypot(dx, dz);
      if (d > R_PLAZA) continue;
      // Solid grounded base at y = 0..1
      g.set(x, 0, z, P.flagDark, 1);
      g.set(x, 1, z, P.mortarTan, 1);
      // Decorative concentric flagstone pattern on y = 2
      if (d >= R_PLAZA - 3) {
        const mossCol = (Math.floor(x / 5) + Math.floor(z / 5)) % 2 === 0 ? P.grassBright : P.grassDeep;
        g.set(x, 2, z, mossCol, 1);
      } else {
        const ring = Math.floor(d / 11);
        const ang = Math.atan2(dz, dx) + Math.PI;
        const sector = Math.floor((ang / (Math.PI * 2)) * 12);
        const col = (ring + sector) % 3 === 0 ? P.flagLight : (ring + sector) % 3 === 1 ? P.flagMid : P.flagWarm;
        g.set(x, 2, z, col, 1);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Raised fieldstone central firepit ring & crossed dry birch/oak pyre logs
  //    (ZERO baked static fire or smoke voxels!)
  // ---------------------------------------------------------------------------
  const R_PIT_IN = 16;
  const R_PIT_OUT = 22;
  // Clean dry ash & stone hearth bed inside firepit (y = 2..3)
  for (let z = CZ - R_PIT_IN; z <= CZ + R_PIT_IN; z += 1) {
    for (let x = CX - R_PIT_IN; x <= CX + R_PIT_IN; x += 1) {
      if (Math.hypot(x - CX, z - CZ) <= R_PIT_IN) {
        g.set(x, 3, z, P.ashBed, 1);
      }
    }
  }
  // Stepped fieldstone firepit ring wall (y = 3..12)
  for (let y = 3; y <= 12; y += 1) {
    const rOut = y <= 5 ? R_PIT_OUT + 1 : y >= 11 ? R_PIT_OUT : R_PIT_OUT;
    for (let z = CZ - rOut; z <= CZ + rOut; z += 1) {
      for (let x = CX - rOut; x <= CX + rOut; x += 1) {
        const d = Math.hypot(x - CX, z - CZ);
        if (d >= R_PIT_IN && d <= rOut) {
          const block = Math.floor((Math.atan2(z - CZ, x - CX) + Math.PI) * 5 + y * 0.5) % 3;
          const col = y >= 11
            ? P.fieldstoneLight
            : block === 0
              ? P.fieldstoneDark
              : block === 1
                ? P.fieldstoneMid
                : P.fieldstoneLight;
          g.set(x, y, z, col, 1);
        }
      }
    }
  }

  // Crossed dry birch & oak pyre logs stacked neatly inside firepit (y = 4..23, NO fire!)
  // Lower horizontal log crib (y = 4..10)
  for (const lz of [-7, 0, 7]) {
    clampBox(g, CX - 11, 4, CZ + lz - 2, CX + 11, 7, CZ + lz + 2, lz === 0 ? P.birchBark : P.oakBark);
    clampBox(g, CX - 11, 5, CZ + lz - 1, CX - 11, 6, CZ + lz + 1, P.splitWoodPale);
    clampBox(g, CX + 11, 5, CZ + lz - 1, CX + 11, 6, CZ + lz + 1, P.splitWoodPale);
  }
  for (const lx of [-7, 0, 7]) {
    clampBox(g, CX + lx - 2, 8, CZ - 10, CX + lx + 2, 11, CZ + 10, lx === 0 ? P.oakBark : P.birchBark);
    clampBox(g, CX + lx - 1, 9, CZ - 10, CX + lx + 1, 10, CZ - 10, P.splitWoodPale);
    clampBox(g, CX + lx - 1, 9, CZ + 10, CX + lx + 1, 10, CZ + 10, P.splitWoodPale);
  }
  // Leaning teepee dry birch & oak pyre poles converging cleanly at y = 23 (below FLUE_BOTTOM_V = 26)
  const pyreAngles = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 3 + 0.25);
  for (let i = 0; i < pyreAngles.length; i += 1) {
    const ang = pyreAngles[i];
    const x0 = Math.round(CX + Math.cos(ang) * 11);
    const z0 = Math.round(CZ + Math.sin(ang) * 11);
    const x1 = Math.round(CX - Math.cos(ang) * 2);
    const z1 = Math.round(CZ - Math.sin(ang) * 2);
    const col = i % 2 === 0 ? P.birchBark : P.oakBark;
    strand(g, [[x0, 6, z0], [x1, 23, z1]], col, 1, 1);
    g.set(x1, 23, z1, P.splitWoodPale, 1);
  }

  // ---------------------------------------------------------------------------
  // 3. Six carved wooden lantern posts, floral wreaths, lanterns & ribbon garlands
  // ---------------------------------------------------------------------------
  const R_POSTS = 62;
  const postCoords = [];
  const ribbonColors = [P.ribbonCrimson, P.ribbonGold, P.ribbonSky, P.ribbonEmerald, P.ribbonCrimson, P.ribbonGold];
  const clothTints = [0xc23535, 0xe3b23c, 0x3e87b8, 0x3a8c58, 0x9868b8, 0xe3b23c];

  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const px = Math.round(CX + Math.cos(ang) * R_POSTS);
    const pz = Math.round(CZ + Math.sin(ang) * R_POSTS);
    const inX = -Math.cos(ang);
    const inZ = -Math.sin(ang);
    postCoords.push({ px, pz, ang, inX, inZ });

    // Stone collar footing at base of each lantern post (y = 2..10)
    clampBox(g, px - 4, 2, pz - 4, px + 4, 8, pz + 4, P.fieldstoneMid);
    clampBox(g, px - 3, 8, pz - 3, px + 3, 10, pz + 3, P.fieldstoneLight);

    // Carved cedar post shaft rising to y = 104
    clampBox(g, px - 2, 10, pz - 2, px + 2, 102, pz + 2, P.cedarDark);
    clampBox(g, px - 1, 12, pz - 1, px + 1, 104, pz + 1, P.cedarMid);
    // Brass finial spire cap atop post (y = 104..106)
    clampBox(g, px - 1, 104, pz - 1, px + 1, 106, pz + 1, P.brassBright, 'brass');

    // Inward-pointing lantern cross-arm at y = 94..97
    const armEndX = Math.round(px + inX * 10);
    const armEndZ = Math.round(pz + inZ * 10);
    strand(g, [[px, 95, pz], [armEndX, 95, armEndZ]], P.cedarLight, 1, 1);
    strand(g, [[px, 87, pz], [Math.round(px + inX * 5), 94, Math.round(pz + inZ * 5)]], P.cedarDark, 0, 1);

    // Hanging wrought-iron-caged warm festival lantern (`emissive_glass`) at tip of cross-arm
    clampBox(g, armEndX, 90, armEndZ, armEndX, 94, armEndZ, P.ironDark, 'forged_metal');
    clampBox(g, armEndX - 2, 88, armEndZ - 2, armEndX + 2, 90, armEndZ + 2, P.ironMid, 'forged_metal');
    clampBox(g, armEndX - 2, 81, armEndZ - 2, armEndX + 2, 88, armEndZ + 2, P.lanternWarm, 'emissive_glass');
    clampBox(g, armEndX - 1, 83, armEndZ - 1, armEndX + 1, 86, armEndZ + 1, P.lanternCore, 'emissive_glass');
    clampBox(g, armEndX - 2, 79, armEndZ - 2, armEndX + 2, 81, armEndZ + 2, P.ironDark, 'forged_metal');

    // Woven floral wreath mounted on inward face of each lantern post (y = 58..68)
    const wx = Math.round(px + inX * 3);
    const wz = Math.round(pz + inZ * 3);
    const flowerCols = [P.ribbonCrimson, P.ribbonGold, P.flowerLavender, P.ribbonSky];
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dt = -4; dt <= 4; dt += 1) {
        const d = Math.hypot(dy, dt);
        if (d >= 2.2 && d <= 4.3) {
          const rx = Math.round(wx - inZ * dt);
          const rz = Math.round(wz + inX * dt);
          const isBlossom = (Math.abs(dy + dt) % 3 === 0);
          const col = isBlossom ? flowerCols[(i + Math.abs(dy)) % flowerCols.length] : P.grassBright;
          g.set(rx, 63 + dy, rz, col, 1);
        }
      }
    }
  }

  // Catenary festive colored ribbon garlands strung between all 6 adjacent perimeter posts
  for (let i = 0; i < 6; i += 1) {
    const a = postCoords[i];
    const b = postCoords[(i + 1) % 6];
    const midX = Math.round((a.px + b.px) * 0.5);
    const midZ = Math.round((a.pz + b.pz) * 0.5);
    const q1x = Math.round(a.px * 0.75 + b.px * 0.25);
    const q1z = Math.round(a.pz * 0.75 + b.pz * 0.25);
    const q3x = Math.round(a.px * 0.25 + b.px * 0.75);
    const q3z = Math.round(a.pz * 0.25 + b.pz * 0.75);
    strand(
      g,
      [
        [a.px, 98, a.pz],
        [q1x, 91, q1z],
        [midX, 88, midZ],
        [q3x, 91, q3z],
        [b.px, 98, b.pz],
      ],
      ribbonColors[i],
      1,
      1,
    );
    // Decorative hanging ribbon tassels along garland midpoint
    clampBox(g, midX, 83, midZ, midX, 87, midZ, ribbonColors[(i + 1) % 6]);
  }

  // ---------------------------------------------------------------------------
  // 4. Low wooden festival benches (3 benches placed on alternate dance ring arcs)
  // ---------------------------------------------------------------------------
  const benchAngles = [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2];
  for (const ang of benchAngles) {
    const bx = CX + Math.cos(ang) * 48;
    const bz = CZ + Math.sin(ang) * 48;
    buildBench(g, bx, bz, ang + Math.PI / 2, P);
  }

  // ---------------------------------------------------------------------------
  // 5. Cider kegs on timber trestles & wooden tankards (at z ~ 122, angle = 90 deg)
  // ---------------------------------------------------------------------------
  buildCiderKeg(g, CX - 14, CZ + 46, P);
  buildCiderKeg(g, CX + 14, CZ + 46, P);
  // Low serving stool with two wooden cider mugs between the kegs
  clampBox(g, CX - 4, 3, CZ + 43, CX + 4, 12, CZ + 51, P.oakDark);
  clampBox(g, CX - 5, 12, CZ + 42, CX + 5, 13, CZ + 52, P.oakLight);
  // Two brass-rimmed wooden tankards
  clampBox(g, CX - 3, 14, CZ + 45, CX - 1, 18, CZ + 47, P.oakWarm);
  clampBox(g, CX - 3, 17, CZ + 45, CX - 1, 17, CZ + 47, P.brassBright, 'brass');
  clampBox(g, CX + 1, 14, CZ + 47, CX + 3, 18, CZ + 49, P.oakWarm);
  clampBox(g, CX + 1, 17, CZ + 47, CX + 3, 17, CZ + 49, P.brassBright, 'brass');

  // Ensure open-air bonfire draft flue channel above pyre is 100% unobstructed
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // ---------------------------------------------------------------------------
  // 6. Runtime fluttering festival cloth pennant banners (`clothParts`, pin: 'top')
  // ---------------------------------------------------------------------------
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minVX + occ.maxVX + 1) * 0.5;
  const centerZ = (occ.minVZ + occ.maxVZ + 1) * 0.5;
  const toLocal = (vx, vy, vz) => [
    r4((vx - centerX) * VOXEL_SIZE),
    r4((vy - occ.minVY) * VOXEL_SIZE),
    r4((vz - centerZ) * VOXEL_SIZE),
  ];

  const clothParts = postCoords.map((p, idx) => {
    const bx = p.px + p.inX * 5.5;
    const bz = p.pz + p.inZ * 5.5;
    return {
      position: toLocal(bx, 86, bz),
      size: [0.18, 0.36],
      rotation: [0, r4(-p.ang + Math.PI / 2), 0],
      tint: clothTints[idx],
      pin: 'top',
    };
  });

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    clothParts,
    kineticParts: [],
    groundOffsetY: 0,
  });
}

export default build;
