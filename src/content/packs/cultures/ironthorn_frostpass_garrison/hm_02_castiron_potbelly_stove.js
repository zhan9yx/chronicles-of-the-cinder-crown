/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/hm_02_castiron_potbelly_stove.js
 * HM-02 Seat 7 Mastercraft garrison furnishing module:
 * `c4_it_furn_castiron_potbelly_coal_stove`
 * (北境厚铸铁烟囱燃煤取暖炉 / Northern Heavy Cast-Iron Flue Potbelly Coal Stove).
 *
 * Ironthorn Frostpass Garrison heavy cast-iron potbelly coal stove:
 * - Grounded at y = 0 on a raised northern slate flagstone hearth pad with beveled
 *   coping and brass corner guard clasps.
 * - Four clawed cast-iron cabriole legs supporting an ash-drawer base with brass pull
 *   and a ribbed bulbous cast-iron fire-drum (ZERO baked fire or smoke voxels!).
 * - Hinged front feed door with smoky-amber mica viewing slits, brass hinges, rotary
 *   brass damper wheel, and Ironthorn garrison crest medallion.
 * - Flat cast-iron warming top carrying a cast-iron kettle with curved spout, brass lid
 *   knob, and arched bail handle.
 * - Tall bolted vertical cast-iron flue pipe with circumferential heat-radiating fins
 *   enclosing a TRUE hollow unobstructed vertical chimney flue (`interiorMeta.flueChannels`).
 * - Companion galvanized zinc coal scuttle heaped with unlit anthracite coal lumps plus
 *   a hearth stand holding a coal shovel and stoker poker.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c4_it_furn_castiron_potbelly_coal_stove';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // 0.02m (<= 0.02m V3 furnishings_and_interiors standard)
const DIM_X = 80;  // 1.60m
const DIM_Y = 130; // 2.60m
const DIM_Z = 74;  // 1.48m

const CX = 40;
const CZ = 37;
const STOVE_CX = 34;
const STOVE_CZ = 36;
const PIPE_CX = 34;
const PIPE_CZ = 27;

// True hollow unobstructed vertical chimney flue from firebox drum through entire stovepipe
// (x = 31..37, z = 24..30, y = 22..126)
const FLUE_X0 = 31;
const FLUE_X1 = 37;
const FLUE_Z0 = 24;
const FLUE_Z1 = 30;
const FLUE_BOTTOM_V = 22;
const FLUE_TOP_V = 126;

export const facadePlan = Object.freeze({
  a: 2,
  b: 77,
  c: 4,
  d: 69,
  grade: 0,
  plate: 61,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const STOVEPIPE_FLUE_CHANNEL = Object.freeze({
  id: 'potbelly_castiron_stovepipe_flue',
  kind: 'stovepipe_flue',
  x: r4((PIPE_CX - CX) * VOXEL_SIZE),
  z: r4((PIPE_CZ - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(3.5 * VOXEL_SIZE),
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
  flueChannels: Object.freeze([STOVEPIPE_FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'northern_potbelly_coal_stove_hearth',
      kind: 'potbelly_coal_stove',
      fireboxCenter: localNominal(STOVE_CX, 34, STOVE_CZ),
      warmingTopCenter: localNominal(STOVE_CX, 61, 41),
      flueChannelId: STOVEPIPE_FLUE_CHANNEL.id,
      topOutlet: localNominal(PIPE_CX, FLUE_TOP_V, PIPE_CZ),
      supportsHeating: true,
      supportsKettleWarming: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'potbelly_coal_stove',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  bakedFireOrSmoke: false,
  materials: Object.freeze(['opaque_slate_coal_mica_zinc', 'forged_metal', 'brass']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '北境厚铸铁烟囱燃煤取暖炉',
  nameZh: '北境厚铸铁烟囱燃煤取暖炉',
  nameEn: 'Northern Heavy Cast-Iron Flue Potbelly Coal Stove',
  lore: '铁棘霜关驻军营房标配厚壁铸铁大肚燃煤炉，立于青板岩防火炉垫与爪形铁足之上，鼓腹铸有散热肋条、云母缝加煤门与黄铜风门旋轮；平炉顶置铸铁水壶，后侧竖起带散热翅片的螺栓铸铁直立烟管，旁配镀锌煤斗与煤铲。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(76 * VOXEL_SIZE),
  footprintD: r3(66 * VOXEL_SIZE),
  totalHeightM: r3(127 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'ironthorn', 'stove', 'coal_stove', 'hearth', 'flue']),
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

export function buildHm02CastironPotbellyStove(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Rich 25-color northern garrison cast-iron stove palette
  const P = {
    slateDeep: 0x2d333b,
    slateDark: 0x3e4650,
    slateMid: 0x525c68,
    slateLight: 0x6b7684,
    slateMortar: 0x262b32,
    ironBlack: 0x1e2125,
    ironDark: 0x2b2f35,
    ironMid: 0x3d434b,
    ironRib: 0x4f5660,
    ironEdge: 0x646d78,
    ironRust: 0x6b3e28,
    sootDark: 0x1a1c1f,
    brassDark: 0x8f6b29,
    brassMid: 0xb68b38,
    brassBright: 0xd9b052,
    micaAmber: 0x9c6e38,
    micaSmoke: 0x73502a,
    coalBlack: 0x18191c,
    coalSheen: 0x343840,
    ashGrey: 0x5d6166,
    galvDark: 0x6c757e,
    galvMid: 0x8a949e,
    galvLight: 0xaab4be,
    oakDark: 0x4f3520,
    oakWarm: 0x855d3a,
  };

  // ---------------------------------------------------------------------------
  // 1. Raised northern slate hearth pad grounded at y = 0..4
  // ---------------------------------------------------------------------------
  clampBox(g, 2, 0, 4, 77, 2, 69, P.slateDeep);
  // Alternating dressed slate flagstones on top surface (y = 3)
  for (let z = 6; z <= 66; z += 12) {
    for (let x = 4; x <= 74; x += 14) {
      const alt = ((Math.floor(x / 14) + Math.floor(z / 12)) % 2) === 0;
      clampBox(g, x, 3, z, Math.min(75, x + 12), 3, Math.min(67, z + 10), alt ? P.slateDark : P.slateMid);
    }
  }
  // Beveled slate border trim & brass corner guard clasps
  clampBox(g, 2, 3, 4, 77, 4, 5, P.slateLight);
  clampBox(g, 2, 3, 68, 77, 4, 69, P.slateLight);
  clampBox(g, 2, 3, 4, 3, 4, 69, P.slateLight);
  clampBox(g, 76, 3, 4, 77, 4, 69, P.slateLight);
  for (const [bx, bz] of [[2, 4], [74, 4], [2, 66], [74, 66]]) {
    clampBox(g, bx, 3, bz, bx + 3, 4, bz + 3, P.brassMid, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 2. Clawed cast-iron cabriole legs & ash-drawer plinth (y = 4..19)
  // ---------------------------------------------------------------------------
  const legDirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const [sx, sz] of legDirs) {
    const fx = STOVE_CX + sx * 13;
    const fz = STOVE_CZ + sz * 13;
    // Clawed iron foot gripping slate hearth pad (y = 4..6)
    clampBox(g, fx - 2, 4, fz - 2, fx + 2, 5, fz + 2, P.ironBlack, 'forged_metal');
    g.set(fx + sx * 2, 4, fz + sz * 2, P.ironEdge, 'forged_metal');
    // Curved cabriole knee rising to stove base skirt (y = 6..14)
    for (let y = 6; y <= 14; y += 1) {
      const t = (y - 6) / 8;
      const lx = Math.round(fx - sx * t * 3.5);
      const lz = Math.round(fz - sz * t * 3.5);
      clampBox(g, lx - 1, y, lz - 1, lx + 1, y, lz + 1, y === 10 ? P.ironRib : P.ironDark, 'forged_metal');
    }
  }

  // Heavy cast-iron ash-drawer base plinth (y = 11..19)
  for (let y = 11; y <= 19; y += 1) {
    const rad = y === 11 || y === 19 ? 14 : 13;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad + 1) {
          const col = y === 11 || y === 19 ? P.ironRib : P.ironBlack;
          g.set(STOVE_CX + dx, y, STOVE_CZ + dz, col, 'forged_metal');
        }
      }
    }
  }
  // Front pull-out ash drawer face & brass pull handle (z = 48..51, y = 13..17)
  clampBox(g, STOVE_CX - 6, 13, 48, STOVE_CX + 6, 17, 50, P.ironMid, 'forged_metal');
  clampBox(g, STOVE_CX - 3, 14, 51, STOVE_CX + 3, 16, 51, P.brassBright, 'brass');
  clampBox(g, STOVE_CX - 4, 17, 49, STOVE_CX + 4, 17, 49, P.ashGrey);

  // ---------------------------------------------------------------------------
  // 3. Ribbed bulbous cast-iron potbelly fire-drum (y = 20..58)
  // ---------------------------------------------------------------------------
  for (let y = 20; y <= 58; y += 1) {
    // Classic potbelly profile: waist -> bulbous belly -> upper tapered collar
    let baseR;
    if (y < 26) {
      baseR = 11.5 + ((y - 20) / 6) * 2.5; // 11.5 -> 14.0
    } else if (y <= 46) {
      const bellyT = (y - 36) / 10;
      baseR = 15.6 - bellyT * bellyT * 1.6; // swells to 15.6 at belly equator y=36
    } else {
      baseR = 14.0 - ((y - 46) / 12) * 1.5; // tapers to 12.5
    }
    const isBand = y === 26 || y === 36 || y === 46 || y === 55;
    const bandPad = isBand ? 0.9 : 0;
    const rMax = Math.ceil(baseR + bandPad + 1);

    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // Vertical cast-iron heat-radiating ribs around belly (y = 27..45)
        const ribPad = y >= 27 && y <= 45 && Math.cos(ang * 16) > 0.55 ? 0.9 : 0;
        const outerR = baseR + bandPad + ribPad;
        const innerR = y <= 21 ? 0 : Math.max(8.5, baseR - 2.8);
        if (dist <= outerR && dist >= innerR) {
          let col;
          if (y <= 21) {
            col = P.sootDark;
          } else if (isBand) {
            col = P.ironEdge;
          } else if (ribPad > 0) {
            col = P.ironRib;
          } else {
            col = (y + Math.floor(dist)) % 5 === 0 ? P.ironDark : P.ironBlack;
          }
          g.set(STOVE_CX + dx, y, STOVE_CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // Hinged mica-slit feed door on front of belly (x = 27..41, y = 30..44, z = 50..53)
  clampBox(g, 27, 30, 50, 41, 44, 52, P.ironMid, 'forged_metal');
  clampBox(g, 28, 31, 52, 40, 43, 52, P.ironBlack, 'forged_metal');
  // Three muted smoky-amber mica viewing slits (opaque mineral mica, NOT baked fire!)
  for (const mx of [30, 34, 38]) {
    clampBox(g, mx, 33, 52, mx + 1, 41, 52, P.micaAmber);
    g.set(mx, 37, 52, P.micaSmoke, 1);
  }
  // Brass door pintle hinges (left) & curved brass latch handle (right)
  clampBox(g, 26, 32, 51, 27, 34, 53, P.brassBright, 'brass');
  clampBox(g, 26, 40, 51, 27, 42, 53, P.brassBright, 'brass');
  clampBox(g, 41, 35, 51, 43, 39, 53, P.brassBright, 'brass');

  // Rotary brass damper draft wheel below feed door (cx = 34, cy = 24, z = 49..51)
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.2) {
        const col = d <= 1.2 ? P.brassDark : (dx === 0 || dy === 0) ? P.brassBright : P.brassMid;
        g.set(STOVE_CX + dx, 24 + dy, 51, col, 'brass');
      }
    }
  }
  // Ironthorn Frostpass Garrison brass crest plaque on upper front stove collar (y = 49..54)
  clampBox(g, 31, 49, 49, 37, 54, 50, P.brassDark, 'brass');
  clampBox(g, 32, 50, 50, 36, 53, 50, P.brassBright, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Flat cast-iron warming top & cast-iron kettle (y = 58..75)
  // ---------------------------------------------------------------------------
  for (let y = 58; y <= 61; y += 1) {
    const rad = y === 60 ? 15.5 : 14.5;
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad) {
          const isRim = d >= rad - 1.5;
          const col = isRim ? P.ironEdge : y === 61 ? P.ironMid : P.ironDark;
          g.set(STOVE_CX + dx, y, STOVE_CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // Cast-iron kettle resting on front warming top (cx = 34, cz = 42, y = 62..74, clear of pipe z = 24..30!)
  const kCx = STOVE_CX;
  const kCz = 42;
  for (let y = 62; y <= 70; y += 1) {
    const t = (y - 62) / 8;
    const rad = y === 70 ? 3.5 : 5.2 - Math.abs(t - 0.35) * 2.2;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        if (Math.hypot(dx, dz) <= rad) {
          const col = y === 70 ? P.ironRib : P.ironBlack;
          g.set(kCx + dx, y, kCz + dz, col, 'forged_metal');
        }
      }
    }
  }
  // Brass lid finial knob atop kettle
  clampBox(g, kCx - 1, 71, kCz - 1, kCx + 1, 72, kCz + 1, P.brassBright, 'brass');
  // Curved kettle gooseneck spout pointing right-front
  strand(g, [[kCx + 4, 64, kCz + 1], [kCx + 7, 67, kCz + 2], [kCx + 8, 70, kCz + 2]], P.ironMid, 1, 'forged_metal');
  // Arched wrought-iron kettle bail handle
  strand(
    g,
    [
      [kCx - 5, 68, kCz],
      [kCx - 4, 73, kCz],
      [kCx, 75, kCz],
      [kCx + 4, 73, kCz],
      [kCx + 5, 68, kCz],
    ],
    P.ironEdge,
    0,
    'forged_metal',
  );

  // ---------------------------------------------------------------------------
  // 5. Tall bolted vertical cast-iron flue pipe with heat-radiating fins (y = 59..126)
  // ---------------------------------------------------------------------------
  const finYs = new Set([70, 74, 78, 90, 94, 98, 112, 116]);
  const jointYs = new Set([61, 62, 84, 85, 105, 106, 125, 126]);
  for (let y = 59; y <= FLUE_TOP_V; y += 1) {
    const isFin = finYs.has(y);
    const isJoint = jointYs.has(y);
    const rOut = isFin ? 8.6 : isJoint ? 7.6 : 6.2;
    const rMax = Math.ceil(rOut);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rOut && d >= 4.0) {
          const col = isFin ? P.ironRib : isJoint ? P.ironEdge : y % 7 === 0 ? P.ironRust : P.ironDark;
          g.set(PIPE_CX + dx, y, PIPE_CZ + dz, col, 'forged_metal');
        }
      }
    }
    // Brass flange bolts on stovepipe section collars
    if (y === 62 || y === 85 || y === 106) {
      for (const [bx, bz] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) {
        g.set(PIPE_CX + bx, y, PIPE_CZ + bz, P.brassBright, 'brass');
      }
    }
  }
  // External cast-iron flue damper handle protruding right of lower stovepipe (clear of hollow flue!)
  clampBox(g, PIPE_CX + 6, 66, PIPE_CZ, PIPE_CX + 11, 67, PIPE_CZ, P.brassBright, 'brass');
  clampBox(g, PIPE_CX + 11, 65, PIPE_CZ - 1, PIPE_CX + 12, 68, PIPE_CZ + 1, P.ironBlack, 'forged_metal');

  // Final authoritative carve of TRUE hollow unobstructed vertical chimney flue
  // from firebox drum (y = 22) straight up through entire stovepipe to top exhaust rim (y = 126)
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // ---------------------------------------------------------------------------
  // 6. Galvanized zinc coal scuttle, unlit anthracite coal & hearth shovel stand
  // ---------------------------------------------------------------------------
  // Sloped-hood galvanized coal scuttle on right side of slate hearth pad (x = 55..71, z = 24..40)
  const scCx = 63;
  const scCz = 32;
  for (let y = 4; y <= 24; y += 1) {
    const t = (y - 4) / 20;
    const rad = 6.0 + t * 2.2;
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const d = Math.hypot(dx, dz);
        // Sloped front pour hood higher at rear (-Z) and lower at front (+Z)
        const maxYAtZ = 24 - Math.max(0, dz) * 0.55;
        if (y <= maxYAtZ && d <= rad && (y <= 6 || d >= rad - 1.6)) {
          const isRib = y === 6 || y === 13 || y === 20;
          const col = isRib ? P.galvLight : (dx + y) % 3 === 0 ? P.galvDark : P.galvMid;
          g.set(scCx + dx, y, scCz + dz, col, 1);
        }
      }
    }
  }
  // Brass handle rivets & iron carrying bail on coal scuttle
  g.set(scCx - 8, 17, scCz, P.brassBright, 'brass');
  g.set(scCx + 8, 17, scCz, P.brassBright, 'brass');
  strand(
    g,
    [
      [scCx - 8, 17, scCz],
      [scCx - 6, 26, scCz - 2],
      [scCx, 28, scCz - 3],
      [scCx + 6, 26, scCz - 2],
      [scCx + 8, 17, scCz],
    ],
    P.ironMid,
    0,
    'forged_metal',
  );
  // Heaped dark anthracite coal chunks inside scuttle (unlit, NO fire!)
  clampBox(g, scCx - 5, 7, scCz - 5, scCx + 5, 17, scCz + 5, P.coalBlack);
  const coalMounds = [
    [scCx - 4, 17, scCz - 3, scCx - 1, 20, scCz + 1, P.coalSheen],
    [scCx, 17, scCz - 4, scCx + 4, 21, scCz, P.coalBlack],
    [scCx - 2, 17, scCz + 1, scCx + 3, 19, scCz + 4, P.coalSheen],
    [scCx - 1, 19, scCz - 2, scCx + 2, 22, scCz + 1, P.coalBlack],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col] of coalMounds) {
    clampBox(g, x0, y0, z0, x1, y1, z1, col);
  }

  // Hearth tool stand holding coal shovel & iron poker (x = 58..70, z = 48..60, y = 4..34)
  clampBox(g, 59, 4, 50, 69, 6, 58, P.ironDark, 'forged_metal'); // heavy cast base
  clampBox(g, 63, 6, 53, 65, 32, 55, P.ironMid, 'forged_metal'); // center post
  clampBox(g, 62, 32, 52, 66, 34, 56, P.brassBright, 'brass'); // brass finial
  clampBox(g, 58, 28, 53, 70, 29, 55, P.ironRib, 'forged_metal'); // tool crossbar
  // Coal shovel hanging on left hook (x = 60)
  clampBox(g, 60, 12, 54, 60, 24, 54, P.ironDark, 'forged_metal');
  clampBox(g, 59, 24, 53, 61, 28, 55, P.oakWarm); // wooden grip
  clampBox(g, 58, 7, 52, 62, 12, 56, P.ironEdge, 'forged_metal'); // shovel scoop
  // Iron stoker poker hanging on right hook (x = 68)
  clampBox(g, 68, 8, 54, 68, 25, 54, P.ironBlack, 'forged_metal');
  clampBox(g, 67, 25, 53, 69, 28, 55, P.oakDark); // wooden grip
  clampBox(g, 67, 7, 54, 69, 9, 54, P.ironEdge, 'forged_metal'); // poker hook tip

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

export const build = buildHm02CastironPotbellyStove;
export default buildHm02CastironPotbellyStove;
