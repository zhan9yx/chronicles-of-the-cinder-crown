/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p3a_summer_bonfire_dance_arena.js
 * Phase 3 Wave P3A09 HM Bonfire & Festival rework (neon01):
 * `c8_fest_summer_bonfire_dance_arena`
 * (篝火舞会圈 / Midsummer Bonfire Dance Plaza).
 *
 * Circular flagstone midsummer festival dance plaza grounded at y = 0:
 * - Dressed limestone-and-sandstone circular dance ring edged with mossy grass tufts.
 * - Raised fieldstone central firepit with crossed birch/oak pyre logs, blazing incandescent
 *   ember bed, and roaring multi-tongue bonfire flames (`emissive_lamp`, thick cores visible
 *   across LOD0/LOD1 under nocturnal moonlight), paired with an unobstructed open-air vertical
 *   draft flue (`interiorMeta.flueChannels` & `facilities.hearths` with `flueTopPos`).
 * - Six carved cedar perimeter lantern posts with floral wreaths, glowing `emissive_lamp`
 *   festival lanterns, catenary colored ribbon garlands, and 6 billowing `clothParts` festival
 *   pennants (`amplitude: 0.16..0.20`, retained in LOD0 and LOD1).
 * - Three low oak festival benches and a cider-serving station with iron-hooped oak cider kegs.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c8_fest_summer_bonfire_dance_arena';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02;
const DIM_X = 152; // 3.04m
const DIM_Y = 112; // 2.24m
const DIM_Z = 152; // 3.04m

const CX = 76;
const CZ = 76;

// Open-air vertical draft flue channel directly above the blazing bonfire flame crown
const FLUE_X0 = 64;
const FLUE_X1 = 88;
const FLUE_Z0 = 64;
const FLUE_Z1 = 88;
const FLUE_BOTTOM_V = 36;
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
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'midsummer_central_bonfire_pit',
      kind: 'open_air_bonfire',
      fireboxCenter: localNominal(CX, 14, CZ),
      flueChannelId: BONFIRE_DRAFT_CHANNEL.id,
      flueTopPos: localNominal(CX, FLUE_TOP_V, CZ),
      topOutlet: localNominal(CX, FLUE_TOP_V, CZ),
      supportsFestivalGathering: true,
    }),
  ]),
});

export const machineSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'festival_bonfire_plaza',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  materials: Object.freeze(['stone_cobble', 'stone_moss', 'timber_oak', 'timber_cedar', 'foliage_moss', 'cloth_linen', 'ash_ember', 'forged_metal', 'brass', 'emissive_lamp']),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'cooking_hearth',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'c8_fest_summer_bonfire_dance_arena_sock_main',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.1 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.4 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bonfire_hearth_station',
      kind: 'station',
      domain: 'bonfire_hearth',
      socket: 'c8_fest_summer_bonfire_dance_arena_sock_main',
      at: Object.freeze([0, 0.5, 0]),
    }),
  ]),
});


export const spec = Object.freeze({
  id: ITEM_ID,
  name: '篝火舞会圈',
  nameZh: '篝火舞会圈',
  nameEn: 'Midsummer Bonfire Dance Plaza',
  lore: '仲夏节圆形石板舞会广场，中央粗石火塘内白桦与橡木柴堆烈焰升腾、余烬炽红；外圈六根雕花木灯柱悬挂花环、暖光灯笼与迎风彩旗，旁设木长凳与苹果酒桶。',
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'timber_cedar') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function addFlameTongue(g, fx, baseY, fz, height, baseR, P) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    const rad = Math.max(1, Math.round(baseR * (1 - t * 0.78)));
    const swayX = Math.round(Math.sin(t * Math.PI * 1.5 + fx) * 1.5);
    const swayZ = Math.round(Math.cos(t * Math.PI * 1.3 + fz) * 1.2);
    const col = t < 0.32 ? P.fireHot : t < 0.62 ? P.fireGold : t < 0.84 ? P.emberBright : P.emberDeep;
    clampBox(
      g,
      fx + swayX - rad,
      baseY + dy,
      fz + swayZ - rad,
      fx + swayX + rad,
      baseY + dy,
      fz + swayZ + rad,
      col,
      'emissive_lamp'
    );
  }
}

function buildBench(g, bx, bz, rotRad, P) {
  const cos = Math.cos(rotRad);
  const sin = Math.sin(rotRad);
  const putRot = (lx, y, lz, col) => {
    const wx = Math.round(bx + lx * cos - lz * sin);
    const wz = Math.round(bz + lx * sin + lz * cos);
    g.set(wx, y, wz, col, 'timber_cedar');
  };
  for (const legX of [-11, 11]) {
    for (let y = 3; y <= 11; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -4; dz <= 4; dz += 1) {
          putRot(legX + dx, y, dz, P.oakDark);
        }
      }
    }
  }
  for (let lx = -11; lx <= 11; lx += 1) {
    for (let y = 6; y <= 8; y += 1) {
      putRot(lx, y, 0, P.oakDark);
    }
  }
  for (let lx = -15; lx <= 15; lx += 1) {
    for (let lz = -5; lz <= 5; lz += 1) {
      const col = Math.abs(lz) === 5 ? P.oakLight : lz === 0 ? P.oakDark : P.oakWarm;
      putRot(lx, 12, lz, P.oakMid);
      putRot(lx, 13, lz, col);
      putRot(lx, 14, lz, col);
    }
  }
}

function buildCiderKeg(g, kx, kz, P) {
  clampBox(g, kx - 8, 3, kz - 6, kx - 6, 11, kz + 6, P.oakDark);
  clampBox(g, kx + 6, 3, kz - 6, kx + 8, 11, kz + 6, P.oakDark);
  clampBox(g, kx - 8, 5, kz - 2, kx + 8, 7, kz + 2, P.oakMid);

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
            g.set(kx + dx, cy + dy, kz + dz, col, 'timber_oak');
          }
        }
      }
    }
  }
  clampBox(g, kx + 10, cy - 2, kz - 1, kx + 13, cy, kz + 1, P.brassBright, 'brass');
  clampBox(g, kx + 12, cy - 4, kz, kx + 13, cy - 2, kz, P.brassDark, 'brass');
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const finishCtx = { ...ctx, lodLevel };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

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
    ashBed: 0x3f4042,
    birchBark: 0xd9d2c3,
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
    emberDeep: 0xff440a,
    emberBright: 0xff7018,
    fireGold: 0xffb030,
    fireHot: 0xffdc78,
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
      g.set(x, 0, z, P.flagDark, 'stone_cobble');
      g.set(x, 1, z, P.mortarTan, 'stone_cobble');
      if (d >= R_PLAZA - 3) {
        const mossCol = (Math.floor(x / 5) + Math.floor(z / 5)) % 2 === 0 ? P.grassBright : P.grassDeep;
        g.set(x, 2, z, mossCol, 'stone_moss');
      } else {
        const ring = Math.floor(d / 11);
        const ang = Math.atan2(dz, dx) + Math.PI;
        const sector = Math.floor((ang / (Math.PI * 2)) * 12);
        const col = (ring + sector) % 3 === 0 ? P.flagLight : (ring + sector) % 3 === 1 ? P.flagMid : P.flagWarm;
        g.set(x, 2, z, col, 'stone_cobble');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Raised fieldstone central firepit, pyre logs & BLAZING `emissive_lamp` BONFIRE
  // ---------------------------------------------------------------------------
  const R_PIT_IN = 16;
  const R_PIT_OUT = 22;
  for (let z = CZ - R_PIT_IN; z <= CZ + R_PIT_IN; z += 1) {
    for (let x = CX - R_PIT_IN; x <= CX + R_PIT_IN; x += 1) {
      const d = Math.hypot(x - CX, z - CZ);
      if (d <= R_PIT_IN) {
        g.set(x, 3, z, P.ashBed, 'ash_ember');
        // Glowing ember & hot charcoal bed across center of firepit (`emissive_lamp`)
        if (d <= 12.5) {
          const topY = d <= 6.5 ? 9 : d <= 9.5 ? 7 : 5;
          const col = d <= 5.0 ? P.fireGold : d <= 8.5 ? P.emberBright : P.emberDeep;
          clampBox(g, x, 4, z, x, topY, z, col, 'emissive_lamp');
        }
      }
    }
  }

  // Stepped fieldstone firepit ring wall (y = 3..12)
  for (let y = 3; y <= 12; y += 1) {
    const rOut = y <= 5 ? R_PIT_OUT + 1 : R_PIT_OUT;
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
          g.set(x, y, z, col, 'stone_cobble');
        }
      }
    }
  }

  // Crossed birch & oak pyre logs cradling the roaring bonfire
  for (const lz of [-8, 8]) {
    clampBox(g, CX - 12, 4, CZ + lz - 2, CX + 12, 7, CZ + lz + 2, P.oakBark);
    clampBox(g, CX - 12, 5, CZ + lz - 1, CX - 12, 6, CZ + lz + 1, P.splitWoodPale);
    clampBox(g, CX + 12, 5, CZ + lz - 1, CX + 12, 6, CZ + lz + 1, P.splitWoodPale);
  }
  for (const lx of [-8, 8]) {
    clampBox(g, CX + lx - 2, 8, CZ - 11, CX + lx + 2, 11, CZ + 11, P.birchBark);
    clampBox(g, CX + lx - 1, 9, CZ - 11, CX + lx + 1, 10, CZ - 11, P.splitWoodPale);
    clampBox(g, CX + lx - 1, 9, CZ + 11, CX + lx + 1, 10, CZ + 11, P.splitWoodPale);
  }
  const pyreAngles = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 3 + 0.25);
  for (let i = 0; i < pyreAngles.length; i += 1) {
    const ang = pyreAngles[i];
    const x0 = Math.round(CX + Math.cos(ang) * 12);
    const z0 = Math.round(CZ + Math.sin(ang) * 12);
    const x1 = Math.round(CX + Math.cos(ang) * 3);
    const z1 = Math.round(CZ + Math.sin(ang) * 3);
    const col = i % 2 === 0 ? P.birchBark : P.oakBark;
    strand(g, [[x0, 6, z0], [x1, 21, z1]], col, 1, 'timber_cedar');
  }

  // Roaring central bonfire flame crown & leaping side tongues (`emissive_lamp`, y = 8..34)
  addFlameTongue(g, CX, 9, CZ, 24, 5, P);
  addFlameTongue(g, CX - 5, 9, CZ - 3, 17, 3, P);
  addFlameTongue(g, CX + 5, 9, CZ + 4, 18, 3, P);
  addFlameTongue(g, CX + 4, 9, CZ - 5, 15, 3, P);
  if (!isLod1) {
    addFlameTongue(g, CX - 4, 9, CZ + 5, 14, 3, P);
  }

  // ---------------------------------------------------------------------------
  // 3. Six carved wooden lantern posts, floral wreaths, `emissive_lamp` lanterns & garlands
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

    clampBox(g, px - 4, 2, pz - 4, px + 4, 8, pz + 4, P.fieldstoneMid);
    clampBox(g, px - 3, 8, pz - 3, px + 3, 10, pz + 3, P.fieldstoneLight);

    clampBox(g, px - 2, 10, pz - 2, px + 2, 102, pz + 2, P.cedarDark);
    clampBox(g, px - 1, 12, pz - 1, px + 1, 104, pz + 1, P.cedarMid);
    clampBox(g, px - 1, 104, pz - 1, px + 1, 106, pz + 1, P.brassBright, 'brass');

    const armEndX = Math.round(px + inX * 10);
    const armEndZ = Math.round(pz + inZ * 10);
    strand(g, [[px, 95, pz], [armEndX, 95, armEndZ]], P.cedarLight, 1, 'timber_cedar');
    strand(g, [[px, 87, pz], [Math.round(px + inX * 5), 94, Math.round(pz + inZ * 5)]], P.cedarDark, 0, 'timber_cedar');

    // Hanging wrought-iron-caged warm festival lantern (`emissive_lamp`, 5x8x5 glowing core)
    clampBox(g, armEndX, 90, armEndZ, armEndX, 94, armEndZ, P.ironDark, 'forged_metal');
    clampBox(g, armEndX - 2, 89, armEndZ - 2, armEndX + 2, 90, armEndZ + 2, P.ironMid, 'forged_metal');
    clampBox(g, armEndX - 2, 81, armEndZ - 2, armEndX + 2, 88, armEndZ + 2, P.fireGold, 'emissive_lamp');
    clampBox(g, armEndX - 1, 83, armEndZ - 1, armEndX + 1, 86, armEndZ + 1, P.fireHot, 'emissive_lamp');
    clampBox(g, armEndX - 2, 79, armEndZ - 2, armEndX + 2, 80, armEndZ + 2, P.ironDark, 'forged_metal');

    // Woven floral wreath mounted on inward face of each post
    if (!isLod1) {
      const wx = Math.round(px + inX * 3);
      const wz = Math.round(pz + inZ * 3);
      const flowerCols = [P.ribbonCrimson, P.ribbonGold, P.flowerLavender, P.ribbonSky];
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dt = -4; dt <= 4; dt += 1) {
          const d = Math.hypot(dy, dt);
          if (d >= 2.2 && d <= 4.3) {
            const rx = Math.round(wx - inZ * dt);
            const rz = Math.round(wz + inX * dt);
            const isBlossom = Math.abs(dy + dt) % 3 === 0;
            const col = isBlossom ? flowerCols[(i + Math.abs(dy)) % flowerCols.length] : P.grassBright;
            g.set(rx, 63 + dy, rz, col, 'foliage_moss');
          }
        }
      }
    }
  }

  // Catenary festive colored ribbon garlands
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
      'cloth_linen'
    );
    clampBox(g, midX, 83, midZ, midX, 87, midZ, ribbonColors[(i + 1) % 6], 'cloth_linen');
  }

  // ---------------------------------------------------------------------------
  // 4. Low wooden festival benches & cider-serving station
  // ---------------------------------------------------------------------------
  const benchAngles = [Math.PI / 6, (5 * Math.PI) / 6, (3 * Math.PI) / 2];
  for (const ang of benchAngles) {
    const bx = CX + Math.cos(ang) * 48;
    const bz = CZ + Math.sin(ang) * 48;
    buildBench(g, bx, bz, ang + Math.PI / 2, P);
  }

  buildCiderKeg(g, CX - 14, CZ + 46, P);
  buildCiderKeg(g, CX + 14, CZ + 46, P);
  clampBox(g, CX - 4, 3, CZ + 43, CX + 4, 12, CZ + 51, P.oakDark);
  clampBox(g, CX - 5, 12, CZ + 42, CX + 5, 13, CZ + 52, P.oakLight);
  clampBox(g, CX - 3, 14, CZ + 45, CX - 1, 18, CZ + 47, P.oakWarm);
  clampBox(g, CX - 3, 17, CZ + 45, CX - 1, 17, CZ + 47, P.brassBright, 'brass');
  clampBox(g, CX + 1, 14, CZ + 47, CX + 3, 18, CZ + 49, P.oakWarm);
  clampBox(g, CX + 1, 17, CZ + 47, CX + 3, 17, CZ + 49, P.brassBright, 'brass');

  // Strict unobstructed open-air bonfire draft flue channel above flame crown (y = 36..109)
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // ---------------------------------------------------------------------------
  // 5. Six billowing festive cloth pennant banners (`clothParts`, retained in LOD0 & LOD1)
  // ---------------------------------------------------------------------------
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minVX + occ.maxVX + 1) * 0.5;
  const centerZ = (occ.minVZ + occ.maxVZ + 1) * 0.5;
  const toLocal = (vx, vy, vz) =>
    Object.freeze([
      r4((vx - centerX) * VOXEL_SIZE),
      r4((vy - occ.minVY) * VOXEL_SIZE),
      r4((vz - centerZ) * VOXEL_SIZE),
    ]);

  const clothParts = Object.freeze(
    postCoords.map((p, idx) => {
      const bx = p.px + p.inX * 5.5;
      const bz = p.pz + p.inZ * 5.5;
      return Object.freeze({
        position: toLocal(bx, 86, bz),
        size: Object.freeze([0.22, 0.42]),
        rotation: Object.freeze([0, r4(-p.ang + Math.PI / 2), 0]),
        tint: clothTints[idx],
        pin: 'top',
        amplitude: idx % 2 === 0 ? 0.19 : 0.16,
        phase: r3(idx * 1.05),
      });
    })
  );

  return finish(ITEM_ID, g, finishCtx, {
    spec,
    machineSpec,
    facadePlan,
    interiorMeta,
    facilities,
    clothParts,
    kineticParts,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  facilities,
  machineSpec,
  kineticParts,
  furnishingMeta,
  atomicSpec,
  spec,
  build,
});
