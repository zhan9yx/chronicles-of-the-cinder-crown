/**
 * @file src/content/packs/settlement_layouts/la12_roadside_wayfarer_pavilion.js
 * Session 4 LA12 Seat 1 Dedicated Mastercraft Architecture Module:
 * `c1_settle_landmark_roadside_wayfarer_pavilion`
 * (Roadside Six-Column Wayfarer Pavilion & Milestone / 官道歇脚六柱石亭与指路碑)
 *
 * Kingdom Highway Landmark Tectonic Systems:
 *  1. Grounded Bluestone Podium & Four-Way Approach Steps (`GRADE = 16`, `minY = -1.000m`):
 *     solid bluestone foundation stepping up into a three-tier hexagonal podium with unobstructed
 *     approach steps on all four cardinal directions into the central resting bay.
 *  2. Six-Column Stone-and-Timber Colonnade & Double-Tier Swept Blue-Tile Roof: six chamfered
 *     columns with carved stone bases, openwork timber-and-stone backrest benches on the four
 *     diagonal bays, stepped wooden bracket-set capitals, recessed glazed clerestory drum
 *     (`glassPanes`), double-tier upturned hexagonal blue-tile eaves, and bronze finial spire.
 *  3. Standalone Carved Stone Milestone & Multi-Directional Wooden Signpost (East): dressed
 *     granite mileage stele with bronze plaque, stone cap, oak signpost mast, three angled
 *     directional signboards, and a hanging windproof road lantern (`glassPanes` + `emissive_lamp`).
 *  4. Dry-Stone Horse Trough & Forged-Iron Hitching Posts (West): clean recessed empty dry-stone
 *     watering trough (strictly zero baked water voxels) flanked by forged-iron hitching posts
 *     with tie-rings and royal highway triangular pennants / shelter curtains (`clothParts`).
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_landmark_roadside_wayfarer_pavilion';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.000m solid bluestone foundation -> minY = -1.000m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 22;
const PLAN_B = 158;
const PLAN_C = 26;
const PLAN_D = 122;
const PAV_CX = 86;
const PAV_CZ = 74;
const PODIUM_Y = 22;
const PLATE = 96;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PAV_CX,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '官道歇脚六柱石亭与指路碑',
  nameEn: 'Roadside Six-Column Wayfarer Pavilion & Milestone',
  isHouse: false,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  podiumY: PODIUM_Y,
  plate: PLATE,
  span: Object.freeze([180, 156, 148]),
  minY: ORIGIN_Y,
  doorW: 36 * VS, // 2.25m clear hexagonal bay opening
  doorH: 52 * VS, // 3.25m clear eave height
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, +((PODIUM_Y - GRADE) * VS).toFixed(4)]),
  rooms: Object.freeze([
    'hexagonal_wayfarer_pavilion_podium',
    'east_highway_milestone_court',
    'west_dry_trough_hitching_bay',
  ]),
  storyHeightsMeters: Object.freeze([
    +((PLATE - PODIUM_Y) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(36 * VS).toFixed(4),
    height: +(52 * VS).toFixed(4),
  }),
  doorBaseY: +((PODIUM_Y - GRADE) * VS).toFixed(4),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A) * VS).toFixed(4),
    +((PLAN_D - PLAN_C) * VS).toFixed(4),
  ]),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040403,
    base | 0x060504,
    base | 0x030302,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = paint('ashlar', altHex ?? shadeColorHex(baseHex, 0.91));
  return (x, y, z) => {
    const bandY = Math.floor(y / 16);
    if (bandY % 4 === 0) return pB(x, y, z);
    const blk = Math.floor((x + (bandY & 1) * 9) / 18) + Math.floor(z / 18);
    return pA[(bandY + blk) & 1];
  };
}

function tileBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = paint('tile', altHex ?? shadeColorHex(baseHex, 0.86));
  return (x, y, z) => {
    const course = Math.floor(y / 14);
    if (course % 3 === 0) return pB(x, y, z);
    return pA[(Math.floor(x / 18) + Math.floor(z / 18) + course) & 1];
  };
}

function makeMaterials() {
  return {
    plinth: stoneBand(0x4a515c, 0x3e444e),
    bluestone: stoneBand(0x6c7582, 0x5d6673),
    bluestoneLight: stoneBand(0x9099a6, 0x7e8794),
    carvedStone: stoneBand(0xb2b8c0, 0x9fa6af),
    paving: stoneBand(0x7c838e, 0x6d747f),
    graniteStele: stoneBand(0x88847c, 0x757169),
    oakDark: tileBand(0x462d1b, 0x382315),
    oak: tileBand(0x6b4528, 0x56371f),
    signWood: tileBand(0x8f6239, 0x78512e),
    blueTile: tileBand(0x2c4257, 0x223446),
    blueTileDark: tileBand(0x1f3040, 0x172431),
    iron: tileBand(0x2c3138, 0x22262c),
    bronze: tileBand(0xc69644, 0xa87d34),
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 1) {
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const xa = Math.min(x0, x1);
  const xb = Math.max(x0, x1);
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      fillSpanX(g, xa, xb, y, z, colFn, mat);
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

// Pointy-flat hexagonal distance metric centered at (0,0) with flat top/bottom along Z
function hexMetric(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az * 1.1547, ax + az * 0.57735);
}

function fillHexLayer(g, cx, y, cz, radOuter, radInner, colFn, mat = 1) {
  if (y < 0 || y >= g.dimY) return;
  const bound = Math.ceil(radOuter) + 2;
  for (let dz = -bound; dz <= bound; dz += 1) {
    const z = cz + dz;
    if (z < 0 || z >= g.dimZ) continue;
    for (let dx = -bound; dx <= bound; dx += 1) {
      const x = cx + dx;
      if (x < 0 || x >= g.dimX) continue;
      const h = hexMetric(dx, dz);
      if (h <= radOuter && h >= radInner) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
    }
  }
}

function stampWindproofLantern(g, lx, ly, lz, ax, ay, az, m, panes, isFar = false) {
  // Forged-iron suspension bracket arm
  fillRegion(g, Math.min(lx, ax), ay, Math.min(lz, az), Math.max(lx, ax), ay + 1, Math.max(lz, az), m.iron, MAT_METAL);
  fillRegion(g, lx, ly + 4, lz, lx, ay, lz, m.iron, MAT_METAL);
  // Lantern cap, warm glowing core & base
  fillRegion(g, lx - 2, ly + 3, lz - 2, lx + 2, ly + 4, lz + 2, m.iron, MAT_METAL);
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 2, lz + 1, 0xffd275, MAT_LAMP);
  fillRegion(g, lx - 2, ly - 1, lz - 2, lx + 2, ly - 1, lz + 2, m.iron, MAT_METAL);
  if (!isFar && panes) {
    panes.push({
      gx: lx + 0.5,
      gy: ly + 1.5,
      gz: lz + 2.1,
      rot: [0, 0, 0],
      size: [+(3 * VS).toFixed(3), +(3 * VS).toFixed(3)],
      tint: 0xffe8b0,
    });
  }
}

function stampBracketCapital(g, px, py, pz, m) {
  // 3-tier carved timber dougong / bracket corbel cap
  fillRegion(g, px - 3, py, pz - 3, px + 3, py + 2, pz + 3, m.oakDark);
  fillRegion(g, px - 5, py + 3, pz - 5, px + 5, py + 5, pz + 5, m.oak);
  fillRegion(g, px - 7, py + 6, pz - 7, px + 7, py + 8, pz + 7, m.oakDark);
}

function stampDiagonalBench(g, x0, z0, x1, z1, baseY, m, isFar = false) {
  const steps = 18;
  for (let i = 2; i <= steps - 2; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    // Stone bench seat slab
    fillRegion(g, x - 2, baseY + 1, z - 2, x + 2, baseY + 6, z + 2, m.bluestoneLight);
    fillRegion(g, x - 2, baseY + 7, z - 2, x + 2, baseY + 8, z + 2, m.carvedStone);
    // Openwork timber backrest rail on outer side
    if (!isFar || i % 3 === 0) {
      const dx = x - PAV_CX;
      const dz = z - PAV_CZ;
      const len = Math.hypot(dx, dz) || 1;
      const ox = x + Math.round((dx / len) * 2.4);
      const oz = z + Math.round((dz / len) * 2.4);
      fillRegion(g, ox - 1, baseY + 14, oz - 1, ox + 1, baseY + 16, oz + 1, m.oak);
      if (i % 3 === 0) {
        fillRegion(g, ox, baseY + 8, oz, ox, baseY + 15, oz, m.oakDark);
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(180, 156, 148, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const cx = PAV_CX; // 86
  const cz = PAV_CZ; // 74
  const podiumY = PODIUM_Y; // 22

  const panes = [];
  const clothRaw = [];

  // 1. Solid Grounded Bluestone Foundation & Highway Resting Apron (y = 0..GRADE -> minY = -1.000m)
  fillRegion(g, 14, 0, 22, 166, GRADE, 126, m.plinth);
  fillRegion(g, 16, GRADE, 24, 164, GRADE, 124, m.paving);

  // 2. Three-Step Carved Hexagonal Bluestone Pavilion Podium (y = GRADE+1..podiumY)
  for (let step = 0; step < 3; step += 1) {
    const rad = 46 - step * 3;
    const y0 = GRADE + 1 + step * 2;
    const y1 = y0 + 1;
    fillHexLayer(g, cx, y0, cz, rad, 0, m.bluestone);
    fillHexLayer(g, cx, y1, cz, rad, 0, step === 2 ? m.paving : m.bluestoneLight);
  }
  // Carved chamfered stone edging around top of podium
  fillHexLayer(g, cx, podiumY, cz, 40, 38, m.carvedStone);

  // Four cardinal stone approach staircases stepping up onto the hexagonal podium (walkable all ways!)
  for (const [sx0, sz0, sx1, sz1, axis, dir] of [
    [cx - 12, cz + 34, cx + 12, cz + 46, 'z', 1],
    [cx - 12, cz - 46, cx + 12, cz - 34, 'z', -1],
    [cx - 48, cz - 10, cx - 36, cz + 10, 'x', -1],
    [cx + 36, cz - 10, cx + 48, cz + 10, 'x', 1],
  ]) {
    for (let s = 0; s < 3; s += 1) {
      const sy = GRADE + 1 + (2 - s) * 2;
      if (axis === 'z') {
        const za = dir > 0 ? sz0 + s * 4 : sz1 - s * 4 - 3;
        const zb = dir > 0 ? sz0 + s * 4 + 3 : sz1 - s * 4;
        fillRegion(g, sx0, GRADE + 1, za, sx1, sy + 1, zb, m.carvedStone);
      } else {
        const xa = dir > 0 ? sx0 + s * 4 : sx1 - s * 4 - 3;
        const xb = dir > 0 ? sx0 + s * 4 + 3 : sx1 - s * 4;
        fillRegion(g, xa, GRADE + 1, sz0, xb, sy + 1, sz1, m.carvedStone);
      }
    }
  }

  // 3. Six Hexagonal Carved Stone-and-Timber Columns + Dougong Bracket Capitals
  const colRad = 36;
  const colPts = [];
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const px = cx + Math.round(Math.cos(ang) * colRad);
    const pz = cz + Math.round(Math.sin(ang) * colRad);
    colPts.push([px, pz]);
    // Carved stone drum plinth base
    fillRegion(g, px - 4, podiumY + 1, pz - 4, px + 4, podiumY + 5, pz + 4, m.carvedStone);
    fillRegion(g, px - 3, podiumY + 6, pz - 3, px + 3, podiumY + 12, pz + 3, m.bluestoneLight);
    // Seasoned oak column shaft (y = 35..76)
    fillRegion(g, px - 2, podiumY + 13, pz - 2, px + 2, 76, pz + 2, m.oak);
    // Forged-iron structural collar bands
    if (!isFar) {
      fillRegion(g, px - 3, podiumY + 14, pz - 3, px + 3, podiumY + 15, pz + 3, m.iron, MAT_METAL);
      fillRegion(g, px - 3, 73, pz - 3, px + 3, 74, pz + 3, m.iron, MAT_METAL);
    }
    // 3-tier carved timber dougong bracket capital
    stampBracketCapital(g, px, 75, pz, m);
  }

  // Openwork timber-and-stone backrest benches on the 4 diagonal hexagonal sides (keeping +z & -z wide open!)
  // Vertices 0(+x), 1(+x,+z), 2(-x,+z), 3(-x), 4(-x,-z), 5(+x,-z)
  // Front opening is between 1 & 2; Rear opening is between 4 & 5. Benches on (0-1), (2-3), (3-4), (5-0).
  for (const [i0, i1] of [[0, 1], [2, 3], [3, 4], [5, 0]]) {
    stampDiagonalBench(g, colPts[i0][0], colPts[i0][1], colPts[i1][0], colPts[i1][1], podiumY, m, isFar);
  }

  // Carved stone portal piers & relief arch rings on front (+z) and rear (-z) pavilion openings
  const frontWall = wallFrame(g, 'front', cz + 31);
  const rearWall = wallFrame(g, 'rear', cz - 31);
  for (const wf of [frontWall, rearWall]) {
    steppedPier(wf, { center: cx - 18, base: podiumY + 1, spring: podiumY + 16, half: 3, stone: m.bluestoneLight, trim: m.carvedStone });
    steppedPier(wf, { center: cx + 18, base: podiumY + 1, spring: podiumY + 16, half: 3, stone: m.bluestoneLight, trim: m.carvedStone });
    archRing(wf, { center: cx, spring: 67, radius: 9, thickness: 3, depth: 3, stone: m.carvedStone, joint: m.bluestone, key: m.bronze });
  }

  // Hexagonal Timber Tie-Beam Ring & Carved Frieze (y = 78..85)
  for (let y = 78; y <= 84; y += 1) {
    fillHexLayer(g, cx, y, cz, 38, 33, y === 84 ? m.oakDark : m.oak);
  }

  // 4. Lower Swept Hexagonal Blue-Tile Roof Eaves (y = 83..100, upturned corner eaves!)
  for (let dy = 0; dy <= 16; dy += 1) {
    const t = dy / 16;
    const rOuter = 54 - t * 24;
    const rInner = Math.max(25, rOuter - 5);
    const y = 83 + dy;
    const bound = Math.ceil(rOuter) + 3;
    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const h = hexMetric(dx, dz);
        if (h <= rOuter && h >= rInner) {
          // Upturned corner eave flare along the 6 hexagonal hip ridges
          const ang = Math.atan2(dz, dx);
          const ridgeDist = Math.abs(((ang + Math.PI) % (Math.PI / 3)) - Math.PI / 6);
          const isHip = ridgeDist > 0.44;
          const kick = dy <= 3 && isHip ? 2 : 0;
          const col = isHip ? m.blueTileDark : m.blueTile;
          g.set(cx + dx, y + kick, cz + dz, col(cx + dx, y + kick, cz + dz));
        }
      }
    }
  }

  // 5. Recessed Glazed Clerestory Drum Between Double Roof Tiers (y = 99..110, real glassPanes!)
  for (let y = 99; y <= 110; y += 1) {
    fillHexLayer(g, cx, y, cz, 28, 25, y === 99 || y === 110 ? m.oakDark : m.oak);
  }
  // Carve 4 cardinal clerestory light-windows & register glassPanes
  for (const [gx, gz, rotY] of [
    [cx, cz + 24, 0],
    [cx, cz - 24, 0],
    [cx - 27, cz, 1.570796],
    [cx + 27, cz, 1.570796],
  ]) {
    if (rotY === 0) {
      clearRegion(g, gx - 8, 101, gz - 3, gx + 8, 108, gz + 3);
      if (!isFar) {
        fillRegion(g, gx, 101, gz, gx, 108, gz, m.oakDark);
      }
    } else {
      clearRegion(g, gx - 3, 101, gz - 8, gx + 3, 108, gz + 8);
      if (!isFar) {
        fillRegion(g, gx, 101, gz, gx, 108, gz, m.oakDark);
      }
    }
    panes.push({
      gx: gx + 0.5,
      gy: 104.5,
      gz: gz + 0.5,
      rot: [0, rotY, 0],
      size: [+(16 * VS).toFixed(3), +(7 * VS).toFixed(3)],
      tint: 0xffe9b5,
    });
  }

  // 6. Upper Pyramidal Hexagonal Swept Blue-Tile Roof & Bronze Spire Finial (y = 110..148)
  for (let dy = 0; dy <= 26; dy += 1) {
    const t = dy / 26;
    const rOuter = Math.max(2, 37 * Math.pow(1 - t, 0.88));
    const rInner = Math.max(0, rOuter - 4);
    const y = 110 + dy;
    const bound = Math.ceil(rOuter) + 2;
    for (let dz = -bound; dz <= bound; dz += 1) {
      for (let dx = -bound; dx <= bound; dx += 1) {
        const h = hexMetric(dx, dz);
        if (h <= rOuter && h >= rInner) {
          const ang = Math.atan2(dz, dx);
          const ridgeDist = Math.abs(((ang + Math.PI) % (Math.PI / 3)) - Math.PI / 6);
          const isHip = ridgeDist > 0.44;
          const col = isHip ? m.blueTileDark : m.blueTile;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
        }
      }
    }
  }
  // Carved stone lotus-bud pedestal & bronze finial spire
  fillRegion(g, cx - 4, 136, cz - 4, cx + 4, 139, cz + 4, m.carvedStone);
  fillRegion(g, cx - 2, 140, cz - 2, cx + 2, 143, cz + 2, m.bronze, MAT_METAL);
  fillRegion(g, cx - 1, 144, cz - 1, cx + 1, 149, cz + 1, m.bronze, MAT_METAL);

  // Six Windproof Hanging Eave Lanterns & Royal Highway Pennants/Shelter Curtains
  for (let i = 0; i < 6; i += 1) {
    const [px, pz] = colPts[i];
    const dx = px - cx;
    const dz = pz - cz;
    const len = Math.hypot(dx, dz) || 1;
    const lx = px + Math.round((dx / len) * 9);
    const lz = pz + Math.round((dz / len) * 9);
    stampWindproofLantern(g, lx, 74, lz, px, 82, pz, m, panes, isFar);
  }
  // Royal highway cobalt-and-gold pennants & windward rain curtains
  clothRaw.push({
    gx: cx - 18,
    gy: 76,
    gz: cz + 34,
    size: [0.55, 1.3],
    tint: 0x264c78,
    pin: 'top',
    amplitude: 0.06,
  });
  clothRaw.push({
    gx: cx + 18,
    gy: 76,
    gz: cz + 34,
    size: [0.55, 1.3],
    tint: 0xa63c2b,
    pin: 'top',
    amplitude: 0.06,
  });
  clothRaw.push({
    gx: cx - 18,
    gy: 76,
    gz: cz - 34,
    size: [0.55, 1.3],
    tint: 0x264c78,
    pin: 'top',
    amplitude: 0.06,
  });
  clothRaw.push({
    gx: cx + 18,
    gy: 76,
    gz: cz - 34,
    size: [0.55, 1.3],
    tint: 0xa63c2b,
    pin: 'top',
    amplitude: 0.06,
  });

  // 7. EAST SIDE: Standalone Carved Stone Milestone Obelisk & Multi-Directional Signpost (x = 138..162)
  const msX = 148;
  const msZ = 74;
  // Stepped bluestone pedestal
  fillRegion(g, msX - 9, GRADE + 1, msZ - 9, msX + 9, GRADE + 5, msZ + 9, m.bluestone);
  fillRegion(g, msX - 7, GRADE + 6, msZ - 7, msX + 7, GRADE + 9, msZ + 7, m.carvedStone);
  // Rough-dressed granite milestone obelisk body (y = 26..76)
  fillRegion(g, msX - 5, GRADE + 10, msZ - 5, msX + 5, 76, msZ + 5, m.graniteStele);
  // Inset bronze mileage plaque facing the front (+z) highway
  fillRegion(g, msX - 3, 44, msZ + 5, msX + 3, 62, msZ + 6, m.bronze, MAT_METAL);
  // Sloped carved stone cap (y = 77..82)
  fillRegion(g, msX - 7, 77, msZ - 7, msX + 7, 79, msZ + 7, m.carvedStone);
  fillRegion(g, msX - 5, 80, msZ - 5, msX + 5, 82, msZ + 5, m.bluestoneLight);
  // Seasoned oak wayfinder signpost mast (y = 83..112)
  fillRegion(g, msX - 2, 83, msZ - 2, msX + 2, 112, msZ + 2, m.oakDark);
  // Three multi-directional wooden pointer signboards (+z, +x, -z)
  fillRegion(g, msX - 1, 98, msZ + 2, msX + 1, 103, msZ + 18, m.signWood);
  fillRegion(g, msX + 2, 91, msZ - 1, msX + 16, 96, msZ + 1, m.signWood);
  fillRegion(g, msX - 1, 104, msZ - 16, msX + 1, 109, msZ - 2, m.signWood);
  // Hanging windproof road lantern on front signpost arm + highway pennant
  stampWindproofLantern(g, msX, 90, msZ + 14, msX, 97, msZ + 14, m, panes, isFar);
  clothRaw.push({
    gx: msX + 10,
    gy: 90,
    gz: msZ,
    rot: [0, 1.570796, 0],
    size: [0.45, 0.95],
    tint: 0xc28a32,
    pin: 'top',
    amplitude: 0.065,
  });

  // 8. WEST SIDE: Dry-Stone Horse Trough (STRICTLY ZERO WATER VOXELS!) & Forged-Iron Hitching Posts
  const trX0 = 20;
  const trX1 = 36;
  const trZ0 = 58;
  const trZ1 = 90;
  // Dressed bluestone trough plinth & outer walls
  fillRegion(g, trX0 - 1, GRADE + 1, trZ0 - 1, trX1 + 1, GRADE + 3, trZ1 + 1, m.bluestone);
  fillRegion(g, trX0, GRADE + 4, trZ0, trX1, GRADE + 14, trZ1, m.bluestoneLight);
  fillRegion(g, trX0 - 1, GRADE + 13, trZ0 - 1, trX1 + 1, GRADE + 15, trZ1 + 1, m.carvedStone);
  // Carve clean empty dry-stone interior basin (ZERO water voxels!)
  clearRegion(g, trX0 + 3, GRADE + 6, trZ0 + 3, trX1 - 3, GRADE + 16, trZ1 - 3);
  // Twin forged-iron horse hitching posts with tie rings
  for (const hz of [46, 102]) {
    fillRegion(g, 26, GRADE + 1, hz - 2, 30, GRADE + 5, hz + 2, m.carvedStone);
    fillRegion(g, 27, GRADE + 6, hz - 1, 29, GRADE + 24, hz + 1, m.iron, MAT_METAL);
    fillRegion(g, 26, GRADE + 25, hz - 2, 30, GRADE + 26, hz + 2, m.bronze, MAT_METAL);
    if (!isFar) {
      fillRegion(g, 30, GRADE + 17, hz - 1, 32, GRADE + 20, hz + 1, m.iron, MAT_METAL);
    }
  }
  // West roadside lantern post & banner
  fillRegion(g, 26, GRADE + 1, 73, 29, 70, 76, m.oakDark);
  stampWindproofLantern(g, 20, 62, 74, 26, 69, 74, m, panes, isFar);
  clothRaw.push({
    gx: 24,
    gy: 54,
    gz: 74,
    rot: [0, 1.570796, 0],
    size: [0.5, 1.1],
    tint: 0x264c78,
    pin: 'top',
    amplitude: 0.06,
  });

  // Mandatory inspectGrid hook for FacadeSurvey & QA
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const podiumMeters = +((podiumY - GRADE) * VS).toFixed(4);
  const ceilH = +((PLATE - podiumY) * VS).toFixed(4);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'hexagonal_wayfarer_pavilion_podium',
        kind: 'open_roadside_pavilion',
        floorId: 0,
        floorY: podiumMeters,
        ceiling: Math.max(3.0, ceilH),
        x: lx(cx),
        z: lz(cz),
        hx: +(34 * VS).toFixed(4),
        hz: +(34 * VS).toFixed(4),
        doors: Object.freeze([
          Object.freeze({ x: lx(cx), z: lz(cz + 38), hx: +(18 * VS).toFixed(4), hz: +(3 * VS).toFixed(4) }),
          Object.freeze({ x: lx(cx), z: lz(cz - 38), hx: +(18 * VS).toFixed(4), hz: +(3 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffe8b0,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.06,
        phase: cp.phase ?? +(idx * 0.69).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    furnitureZones: [
      { floor: 0, x: cx, z: cz, tag: 'wayfarer_pavilion_central_rest_circle', reservedOnly: true },
      { floor: 0, x: msX, z: msZ + 12, tag: 'highway_milestone_reading_spot', reservedOnly: true },
      { floor: 0, x: 28, z: 74, tag: 'dry_stone_trough_mount_rest', reservedOnly: true },
    ],
  };

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.kineticParts = kineticParts;
  h.furnishingMeta = furnishingMeta;
  h.interactionSockets = interactionSockets;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_wayfarer_pavilion_entry',
    role: 'rest_under_pavilion',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2 }) }),
  }),
  Object.freeze({
    id: 'sock_highway_milestone_read',
    role: 'read_highway_milestone',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.8, y: 0, z: 0.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.4, y: 1.0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.2, y: 0, z: 1.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.5, 6.0]),
  heightM: 5.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pavilion_rest_seat',
      kind: 'rest',
      socket: 'sock_wayfarer_pavilion_entry',
      at: Object.freeze([0, 0.375, 1.5]),
    }),
    Object.freeze({
      id: 'highway_milestone_text',
      kind: 'text',
      socket: 'sock_highway_milestone_read',
      at: Object.freeze([3.4, 1.0, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,5.5,6.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,2.5],"yaw":0,"sizeM":[2.25,3.25,0.5],"options":["pavilion_arch"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"hexagonal_wayfarer_pavilion_podium","floorId":0,"kind":"pavilion","x":0,"z":0,"hx":2.25,"hz":2.5,"floorY":0,"ceiling":4.5},{"roomId":"east_highway_milestone_court","floorId":0,"kind":"court","x":3.35,"z":0,"hx":1.1,"hz":2.5,"floorY":0,"ceiling":4.5},{"roomId":"west_dry_trough_hitching_bay","floorId":0,"kind":"bay","x":-3.35,"z":0,"hx":1.1,"hz":2.5,"floorY":0,"ceiling":4.5}],"connectors":[{"id":"podium_to_east_court","kind":"door","from":"hexagonal_wayfarer_pavilion_podium","to":"east_highway_milestone_court","points":[[1.9,0,0],[2.6,0,0]]},{"id":"podium_to_west_bay","kind":"door","from":"hexagonal_wayfarer_pavilion_podium","to":"west_dry_trough_hitching_bay","points":[[-1.9,0,0],[-2.6,0,0]]}],"targets":[{"id":"podium_target","kind":"room","at":[0,0,0]},{"id":"east_court_target","kind":"room","at":[3.35,0,0]},{"id":"west_bay_target","kind":"room","at":[-3.35,0,0]}],"parts":[{"id":"entry_door","roomId":"hexagonal_wayfarer_pavilion_podium"},{"id":"finish_trim","roomId":"hexagonal_wayfarer_pavilion_podium"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"hexagonal_wayfarer_pavilion_podium","floorId":0,"kind":"pavilion","x":0,"z":0,"hx":2.25,"hz":2.5,"floorY":0,"ceiling":4.5},{"roomId":"east_highway_milestone_court","floorId":0,"kind":"court","x":-3.35,"z":0,"hx":1.1,"hz":2.5,"floorY":0,"ceiling":4.5},{"roomId":"west_dry_trough_hitching_bay","floorId":0,"kind":"bay","x":3.35,"z":0,"hx":1.1,"hz":2.5,"floorY":0,"ceiling":4.5}],"connectors":[{"id":"podium_to_east_court_alt","kind":"door","from":"hexagonal_wayfarer_pavilion_podium","to":"east_highway_milestone_court","points":[[-1.9,0,0],[-2.6,0,0]]},{"id":"podium_to_west_bay_alt","kind":"door","from":"hexagonal_wayfarer_pavilion_podium","to":"west_dry_trough_hitching_bay","points":[[1.9,0,0],[2.6,0,0]]}],"targets":[{"id":"podium_target","kind":"room","at":[0,0,0]},{"id":"east_court_target","kind":"room","at":[-3.35,0,0]},{"id":"west_bay_target","kind":"room","at":[3.35,0,0]}],"parts":[{"id":"entry_door","roomId":"hexagonal_wayfarer_pavilion_podium"},{"id":"finish_trim","roomId":"hexagonal_wayfarer_pavilion_podium"}]},{"id":"pavilion_arch","kind":"door","frame":"stone_arch","sizeM":[2.25,3.25,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
