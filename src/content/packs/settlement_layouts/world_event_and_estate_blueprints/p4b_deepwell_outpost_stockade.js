/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_deepwell_outpost_stockade.js
 * Phase 4 Wave P4A02 (neon04): `c9_blp_deepwell_outpost_stockade` (深井前哨木栅营).
 * Frontier expedition palisade stockade (`VS = 1/16`, `GRADE = 14`, `groundOffsetY = 0`) preserving
 * the highland-granite plinth, sharpened pine log palisade with stepped buttresses, iron-bound
 * double-leaf gatehouse, twin corner watchtowers, courtyard expedition command lodge with true
 * hollow through-flue stone chimney, and dry deepwell survey shaft with A-frame timber winch hoist.
 * Rebuilt with wide even-aligned continuous timber rampart staircases (`rise = 2`, `run = 3`,
 * `width = 14`) seamlessly connecting courtyard (`y = 14`), perimeter firing-step catwalk (`y = 46`),
 * and rear-right watchtower sentry deck (`y = 86`) with full overhead clearance and zero detached cells.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_deepwell_outpost_stockade';
export const id = entryId;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14;  // solid highland-granite plinth top at y = 14 (0.875m above groundOffsetY = 0)

const MAT_METAL = 'metallic_forged';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 188;
const DIM_Z = 204;

const PLAN_A = 18;
const PLAN_B = 198;
const PLAN_C = 18;
const PLAN_D = 182;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 100

const WALL_TOP_Y = 74;
const CATWALK_Y = 46;
const TOWER_DECK_Y = 86;
const SURVEY_PLATE_Y = 112;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: SURVEY_PLATE_Y,
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040404,
    base | 0x060605,
    base | 0x020303,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const bandY = Math.floor(y / 16);
    const blk = Math.floor((x + (bandY & 1) * 9) / 20) + Math.floor(z / 20);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 16) + Math.floor(x / 18) + Math.floor(z / 18)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.84));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 18) + Math.floor(z / 18) + course) & 1];
  };
}

function makeMaterials() {
  return {
    // semantic: stone (highland-granite deep foundation & dry shaft lining)
    graniteDeep: paint('ashlar', 0x363e4a),
    // semantic: ashlar (highland-granite stockade masonry base)
    graniteMid: paint('ashlar', 0x495362),
    // semantic: ashlar (dressed granite coping & quoins)
    graniteLight: paint('ashlar', 0x6b7788),
    // semantic: stone (compacted expedition courtyard gravel)
    courtyardGravel: paint('ashlar', 0x6e6a62),
    // semantic: plaster (command lodge warm lime plaster)
    plasterWarm: paint('plaster', 0xc9bfad),
    // semantic: timber (tarred pine palisade & structural beams)
    pineDark: paint('timber', 0x4b3320),
    // semantic: timber (seasoned pine palisade logs)
    pineMid: paint('timber', 0x64452b),
    // semantic: timber (hewed pine catwalk planks & sharpened tips)
    pineLight: paint('timber', 0x825d3c),
    // semantic: tile (slate watchtower & lodge roofing)
    slateRoof: paint('tile', 0x2c3644),
    // semantic: tile (dark slate ridge & eave trim)
    slateDark: paint('tile', 0x1c232d),
    // semantic: forged_metal (forged iron bands & gate hardware)
    ironDark: paint('metal', 0x262b33),
    // semantic: iron (winch cable & steel fittings)
    ironSteel: paint('metal', 0x5b6675),
    // semantic: brass (bronze pulley & survey instruments)
    copperBronze: paint('metal', 0xb37c3b),
    // semantic: emissive_rune (warm expedition lantern glow)
    lanternAmber: () => 0xffc254,
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = 'opaque_voxel') {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  g.clearBox(
    Math.max(0, Math.min(x0, x1)),
    Math.max(0, Math.min(y0, y1)),
    Math.max(0, Math.min(z0, z1)),
    Math.min(g.dimX - 1, Math.max(x0, x1)),
    Math.min(g.dimY - 1, Math.max(y0, y1)),
    Math.min(g.dimZ - 1, Math.max(z0, z1)),
  );
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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

function stampTimberStrut(g, x0, y0, z0, x1, y1, z1, r, colFn, mat = 'opaque_voxel') {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.4));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    const cz = Math.round(z0 + dz * t);
    fillRegion(g, cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, colFn, mat);
  }
}

function stampPalisadeRunX(g, x0, x1, zWall, dirZ, m, isFar) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  fillRegion(g, x0, GRADE, zIn, x1, GRADE + 20, zOut, m.graniteMid);
  fillRegion(g, x0, GRADE + 19, Math.min(zIn, zWall + dirZ), x1, GRADE + 21, Math.max(zOut, zWall + dirZ), m.graniteLight);
  for (let x = x0; x <= x1 - 3; x += 5) {
    const idx = Math.floor((x - x0) / 5);
    const hBonus = (idx % 3) * 3;
    const protrude = (idx & 1) === 0 ? dirZ * 2 : 0;
    const logZ0 = Math.min(zWall - 2, zWall + protrude);
    const logZ1 = Math.max(zWall + 2, zWall + protrude);
    const logTop = WALL_TOP_Y - 4 + hBonus;
    fillRegion(g, x, GRADE + 21, logZ0, x + 3, logTop, logZ1, idx % 2 === 0 ? m.pineMid : m.pineDark);
    fillRegion(g, x + 1, logTop + 1, zWall - 1, x + 2, logTop + 5, zWall + 1, m.pineLight);
  }
  for (const wy of [GRADE + 32, GRADE + 50]) {
    fillRegion(g, x0, wy, zWall + dirZ * 2, x1, wy + 2, zWall + dirZ * 3, m.pineDark);
    if (!isFar) {
      fillRegion(g, x0, wy + 1, zWall + dirZ * 3, x1, wy + 1, zWall + dirZ * 3, m.ironDark, MAT_METAL);
    }
  }
}

function stampPalisadeRunZ(g, z0, z1, xWall, dirX, m, isFar) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  fillRegion(g, xIn, GRADE, z0, xOut, GRADE + 20, z1, m.graniteMid);
  fillRegion(g, Math.min(xIn, xWall + dirX), GRADE + 19, z0, Math.max(xOut, xWall + dirX), GRADE + 21, z1, m.graniteLight);
  for (let z = z0; z <= z1 - 3; z += 5) {
    const idx = Math.floor((z - z0) / 5);
    const hBonus = (idx % 3) * 3;
    const protrude = (idx & 1) === 0 ? dirX * 2 : 0;
    const logX0 = Math.min(xWall - 2, xWall + protrude);
    const logX1 = Math.max(xWall + 2, xWall + protrude);
    const logTop = WALL_TOP_Y - 4 + hBonus;
    fillRegion(g, logX0, GRADE + 21, z, logX1, logTop, z + 3, idx % 2 === 0 ? m.pineMid : m.pineDark);
    fillRegion(g, xWall - 1, logTop + 1, z + 1, xWall + 1, logTop + 5, z + 2, m.pineLight);
  }
  for (const wy of [GRADE + 32, GRADE + 50]) {
    fillRegion(g, xWall + dirX * 2, wy, z0, xWall + dirX * 3, wy + 2, z1, m.pineDark);
    if (!isFar) {
      fillRegion(g, xWall + dirX * 3, wy + 1, z0, xWall + dirX * 3, wy + 1, z1, m.ironDark, MAT_METAL);
    }
  }
}

function stampCornerWatchtower(g, tx0, tz0, m, panes, clothRaw, phase, openWestDeck = false) {
  const tx1 = tx0 + 34;
  const tz1 = tz0 + 34;
  const tMidX = Math.floor((tx0 + tx1) / 2);
  const tMidZ = Math.floor((tz0 + tz1) / 2);

  // Heavy battered granite lower watchtower base (y = 0..GRADE+38)
  fillRegion(g, tx0 - 2, 0, tz0 - 2, tx1 + 2, GRADE + 24, tz1 + 2, m.graniteDeep);
  fillRegion(g, tx0, GRADE + 25, tz0, tx1, GRADE + 38, tz1, m.graniteMid);
  fillRegion(g, tx0 - 1, GRADE + 37, tz0 - 1, tx1 + 1, GRADE + 39, tz1 + 1, m.graniteLight);
  clearRegion(g, tx0 + 5, GRADE + 1, tz0 + 5, tx1 - 5, GRADE + 38, tz1 - 5);

  const plateY = 126; // gives >= 38 cells (2.375m) clear headroom above TOWER_DECK_Y = 86
  for (const px of [tx0 + 1, tx1 - 3]) {
    for (const pz of [tz0 + 1, tz1 - 3]) {
      fillRegion(g, px, GRADE + 38, pz, px + 2, plateY, pz + 2, m.pineDark);
    }
  }
  // Diagonal timber X-bracing between lower stone base and cantilevered sentry deck
  stampTimberStrut(g, tx0 + 2, GRADE + 40, tz0 + 2, tx1 - 2, TOWER_DECK_Y - 2, tz0 + 2, 1, m.pineMid);
  stampTimberStrut(g, tx1 - 2, GRADE + 40, tz0 + 2, tx0 + 2, TOWER_DECK_Y - 2, tz0 + 2, 1, m.pineMid);
  stampTimberStrut(g, tx0 + 2, GRADE + 40, tz1 - 2, tx1 - 2, TOWER_DECK_Y - 2, tz1 - 2, 1, m.pineMid);
  stampTimberStrut(g, tx1 - 2, GRADE + 40, tz1 - 2, tx0 + 2, TOWER_DECK_Y - 2, tz1 - 2, 1, m.pineMid);

  // Cantilevered wooden sentry deck (walking surface y = TOWER_DECK_Y = 86) & timber parapet
  fillRegion(g, tx0 - 4, TOWER_DECK_Y - 2, tz0 - 4, tx1 + 4, TOWER_DECK_Y, tz1 + 4, m.pineLight);
  fillRegion(g, tx0 - 4, TOWER_DECK_Y + 1, tz0 - 4, tx1 + 4, TOWER_DECK_Y + 13, tz0 - 2, m.pineMid);
  fillRegion(g, tx0 - 4, TOWER_DECK_Y + 1, tz1 + 2, tx1 + 4, TOWER_DECK_Y + 13, tz1 + 4, m.pineMid);
  fillRegion(g, tx0 - 4, TOWER_DECK_Y + 1, tz0 - 4, tx0 - 2, TOWER_DECK_Y + 13, tz1 + 4, m.pineMid);
  fillRegion(g, tx1 + 2, TOWER_DECK_Y + 1, tz0 - 4, tx1 + 4, TOWER_DECK_Y + 13, tz1 + 4, m.pineMid);

  // If this tower receives the rampart staircase on its West edge, leave a full-height 14-cell doorway
  if (openWestDeck) {
    clearRegion(g, tx0 - 5, TOWER_DECK_Y + 1, tz0 + 6, tx0 + 4, plateY - 2, tz0 + 19);
  }

  // Glazed lookout storm windows on closed lookout faces (never blocking openWestDeck stair entry)
  const paneFaces = [
    [tMidX, tz1 + 3.2, 0],
    [tMidX, tz0 - 3.2, 0],
    [tx1 + 3.2, tMidZ, Math.PI / 2],
  ];
  if (!openWestDeck) {
    paneFaces.push([tx0 - 3.2, tMidZ, Math.PI / 2]);
  }
  for (const [gx, gz, yaw] of paneFaces) {
    panes.push({
      gx,
      gy: TOWER_DECK_Y + 22,
      gz,
      rot: [0, yaw, 0],
      size: [+(18 * VS).toFixed(4), +(14 * VS).toFixed(4)],
      tint: 0xbce2ee,
    });
  }

  // Corner posts rising from parapet to watchtower eave plate
  for (const px of [tx0 - 4, tx1 + 2]) {
    for (const pz of [tz0 - 4, tz1 + 2]) {
      fillRegion(g, px, TOWER_DECK_Y + 13, pz, px + 2, plateY, pz + 2, m.pineDark);
    }
  }
  // Steep pyramidal slate-shingle watchtower roof
  fillRegion(g, tx0 - 6, plateY - 1, tz0 - 6, tx1 + 6, plateY + 1, tz1 + 6, m.pineDark);
  for (let s = 0; s <= 22; s += 1) {
    const r = 24 - s;
    const ry = plateY + 2 + Math.round(s * 1.2);
    fillRegion(g, tMidX - r, ry, tMidZ - r, tMidX + r, ry + 1, tMidZ + r, s % 3 === 0 ? m.slateDark : m.slateRoof);
    if (s > 1 && r > 5) {
      clearRegion(g, tMidX - r + 3, ry, tMidZ - r + 3, tMidX + r - 3, ry, tMidZ + r - 3);
    }
  }
  const peakY = plateY + 29;
  fillRegion(g, tMidX - 2, peakY, tMidZ - 2, tMidX + 2, peakY + 5, tMidZ + 2, m.lanternAmber, MAT_LAMP);
  fillRegion(g, tMidX, peakY + 6, tMidZ, tMidX, peakY + 22, tMidZ, m.ironDark, MAT_METAL);
  fillRegion(g, tMidX - 1, peakY + 22, tMidZ - 1, tMidX + 1, peakY + 24, tMidZ + 1, m.copperBronze, MAT_METAL);
  clothRaw.push({
    gx: tMidX + 6,
    gy: peakY + 16,
    gz: tMidZ + 0.5,
    rot: [0, 0, 0],
    size: [+(12 * VS).toFixed(4), +(7 * VS).toFixed(4)],
    tint: 0x3b7288,
    pin: 'left',
    amplitude: 0.12,
    phase,
  });
}

function stampLodgeWindowZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zProj = zWall + dirZ * 2;
  const zMid = dirZ > 0 ? zWall - 1 : zWall + 1;
  clearRegion(g, cx - halfW, yBase, Math.min(zIn, zProj), cx + halfW, yBase + height - 1, Math.max(zOut, zProj));
  fillRegion(g, cx - halfW - 2, yBase - 2, Math.min(zWall, zProj), cx + halfW + 2, yBase - 1, Math.max(zWall, zProj), m.pineDark);
  fillRegion(g, cx - halfW - 2, yBase + height, Math.min(zWall, zProj), cx + halfW + 2, yBase + height + 1, Math.max(zWall, zProj), m.pineDark);
  if (!isFar) {
    fillRegion(g, cx, yBase, zMid, cx, yBase + height - 1, zMid, m.pineDark);
    fillRegion(g, cx - halfW, yBase + Math.floor(height * 0.5), zMid, cx + halfW, yBase + Math.floor(height * 0.5), zMid, m.pineDark);
  }
  panes.push({
    gx: cx + 0.5,
    gy: yBase + height * 0.5,
    gz: zMid + dirZ * 0.4,
    rot: [0, 0, 0],
    size: [+((halfW * 2 + 1) * VS).toFixed(4), +(height * VS).toFixed(4)],
    tint: 0xffe09a,
  });
}

function buildInteriorMeta(lx, ly, lz) {
  const courtyardY = ly(GRADE);     // 0.875m
  const catwalkY = ly(CATWALK_Y);   // 2.875m
  const towerY = ly(TOWER_DECK_Y);  // 5.375m
  const footW = +((PLAN_B - PLAN_A) * VS).toFixed(4);
  const footD = +((PLAN_D - PLAN_C) * VS).toFixed(4);

  const lX0 = PLAN_A + 28;
  const lX1 = PLAN_A + 108;
  const lZ0 = PLAN_C + 28;
  const lZ1 = PLAN_C + 88;
  const lMidX = Math.floor((lX0 + lX1) / 2);
  const lMidZ = Math.floor((lZ0 + lZ1) / 2);

  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([courtyardY, catwalkY, towerY]),
    storyHeightsMeters: Object.freeze([
      +(catwalkY - courtyardY).toFixed(4),
      +(towerY - catwalkY).toFixed(4),
    ]),
    door: Object.freeze({
      x: lx(PLAN_MID),
      y: courtyardY,
      z: lz(PLAN_D),
      widthMeters: +(48 * VS).toFixed(4),
      widthM: +(48 * VS).toFixed(4),
      heightM: +(46 * VS).toFixed(4),
      axis: 'z',
    }),
    doorClearanceMeters: Object.freeze({ width: 48 / 16, height: 46 / 16 }),
    doorBaseY: courtyardY,
    plan: facadePlan,
    footprintMeters: Object.freeze([footW, footD]),
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        name: '深井前哨中庭与钻探井台',
        story: 1,
        floorY: courtyardY,
        heightM: 4.5,
        center: Object.freeze({ x: lx(PLAN_MID), y: courtyardY, z: lz(PLAN_MID_Z) }),
        halfExtents: Object.freeze({
          x: +(((PLAN_B - PLAN_A - 12) * 0.5) * VS).toFixed(4),
          y: 2.25,
          z: +(((PLAN_D - PLAN_C - 12) * 0.5) * VS).toFixed(4),
        }),
      }),
      Object.freeze({
        roomId: 2,
        name: '中庭远征勘测指挥木屋',
        story: 1,
        floorY: courtyardY,
        heightM: 3.75,
        center: Object.freeze({ x: lx(lMidX), y: courtyardY, z: lz(lMidZ) }),
        halfExtents: Object.freeze({
          x: +(((lX1 - lX0 - 8) * 0.5) * VS).toFixed(4),
          y: 1.875,
          z: +(((lZ1 - lZ0 - 8) * 0.5) * VS).toFixed(4),
        }),
      }),
      Object.freeze({
        roomId: 3,
        name: '北翼与东翼木寨射击马道',
        story: 2,
        floorY: catwalkY,
        heightM: 2.5,
        center: Object.freeze({ x: lx(90), y: catwalkY, z: lz(31) }),
        halfExtents: Object.freeze({ x: 0.75, y: 1.25, z: 0.4375 }),
      }),
      Object.freeze({
        roomId: 4,
        name: '东北角高架瞭望哨塔平台',
        story: 3,
        floorY: towerY,
        heightM: 2.375,
        center: Object.freeze({ x: lx(PLAN_B - 17), y: towerY, z: lz(PLAN_C + 17) }),
        halfExtents: Object.freeze({ x: +(17 * VS).toFixed(4), y: 1.1875, z: +(17 * VS).toFixed(4) }),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta(
  (c) => +((c - PLAN_MID) * VS).toFixed(4),
  (c) => +(c * VS).toFixed(4),
  (c) => +((c - PLAN_MID_Z) * VS).toFixed(4),
);

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lod > 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const panes = [];
  const clothRaw = [];

  const a = PLAN_A; // 18
  const b = PLAN_B; // 198
  const c = PLAN_C; // 18
  const d = PLAN_D; // 182
  const mid = PLAN_MID; // 108
  const midZ = PLAN_MID_Z; // 100

  // =========================================================================
  // 1. SOLID GROUNDED HIGHLAND-GRANITE FOUNDATION SKIRT (y = 0..14)
  // =========================================================================
  fillRegion(g, a - 6, 0, c - 6, b + 6, 7, d + 6, m.graniteDeep);
  fillRegion(g, a - 4, 8, c - 4, b + 4, GRADE, d + 4, m.graniteMid);
  fillRegion(g, a + 4, GRADE, c + 4, b - 4, GRADE, d - 4, m.courtyardGravel);
  // Gradual stone entry ramp steps outside the front gate grounded to y = 0
  fillRegion(g, mid - 26, 0, d + 4, mid + 26, GRADE - 2, d + 10, m.graniteMid);
  fillRegion(g, mid - 24, 0, d + 10, mid + 24, GRADE - 6, d + 14, m.graniteMid);
  fillRegion(g, mid - 22, 0, d + 14, mid + 22, GRADE - 10, d + 18, m.graniteDeep);

  // =========================================================================
  // 2. FOUR-SIDED STONE-BASED SHARPENED PINE PALISADE WALLS & STEPPED BUTTRESSES
  // =========================================================================
  stampPalisadeRunX(g, a + 34, mid - 26, d, 1, m, isFar);
  stampPalisadeRunX(g, mid + 26, b, d, 1, m, isFar);
  stampPalisadeRunX(g, a, b - 34, c, -1, m, isFar);
  stampPalisadeRunZ(g, c, d - 34, a, -1, m, isFar);
  stampPalisadeRunZ(g, c + 34, d, b, 1, m, isFar);

  const frontStamp = wallFrame(g, 'front', d);
  const rearStamp = wallFrame(g, 'rear', c);
  const leftStamp = wallFrame(g, 'left', a);
  const rightStamp = wallFrame(g, 'right', b);

  for (const bx of [a + 52, b - 48, b - 16]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep, trim: m.graniteLight });
  }
  for (const bx of [a + 18, a + 54, mid, b - 54]) {
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep, trim: m.graniteLight });
  }
  for (const bz of [c + 22, c + 58, midZ, d - 56]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep, trim: m.graniteLight });
  }
  for (const bz of [c + 56, midZ, d - 54, d - 18]) {
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep, trim: m.graniteLight });
  }

  // =========================================================================
  // 3. FRONT IRON-BOUND HEAVY TIMBER GATEHOUSE & HANGING LANTERNS (+Z)
  // =========================================================================
  const gateHalf = 24; // 48 cells = 3.00m wide passable expedition gate
  clearRegion(g, mid - gateHalf, GRADE + 1, d - 8, mid + gateHalf, GRADE + 48, d + 8);
  for (const gx of [mid - gateHalf - 8, mid + gateHalf + 1]) {
    fillRegion(g, gx, GRADE, d - 6, gx + 7, GRADE + 30, d + 4, m.graniteMid);
    fillRegion(g, gx + 1, GRADE + 31, d - 5, gx + 6, 98, d + 3, m.pineDark);
    fillRegion(g, gx, GRADE + 29, d - 7, gx + 7, GRADE + 31, d + 5, m.graniteLight);
  }
  archRing(frontStamp, {
    center: mid,
    spring: GRADE + 30,
    radius: gateHalf + 1,
    thickness: 3,
    depth: 4,
    stone: m.graniteLight,
    joint: m.graniteDeep,
  });
  fillRegion(g, mid - gateHalf - 9, 64, d - 8, mid + gateHalf + 9, 68, d + 6, m.pineDark);
  fillRegion(g, mid - gateHalf - 8, 69, d + 4, mid + gateHalf + 8, 82, d + 6, m.pineMid);
  // Open iron-strapped double gate leaves swung inward against jambs
  fillRegion(g, mid - gateHalf, GRADE + 1, d - 18, mid - gateHalf + 2, GRADE + 44, d - 5, m.pineDark);
  fillRegion(g, mid + gateHalf - 2, GRADE + 1, d - 18, mid + gateHalf, GRADE + 44, d - 5, m.pineDark);
  if (!isFar) {
    for (const iy of [GRADE + 12, GRADE + 24, GRADE + 36]) {
      fillRegion(g, mid - gateHalf, iy, d - 18, mid - gateHalf + 2, iy + 1, d - 5, m.ironSteel, MAT_METAL);
      fillRegion(g, mid + gateHalf - 2, iy, d - 18, mid + gateHalf, iy + 1, d - 5, m.ironSteel, MAT_METAL);
    }
  }
  for (let dz = 0; dz <= 11; dz += 1) {
    const ry = 94 + Math.round((11 - dz) * 1.15);
    fillRegion(g, mid - gateHalf - 11, ry - 1, d - 1 + dz, mid + gateHalf + 11, ry + 1, d - 1 + dz, m.slateRoof);
    fillRegion(g, mid - gateHalf - 11, ry - 1, d - 1 - dz, mid + gateHalf + 11, ry + 1, d - 1 - dz, m.slateRoof);
  }
  for (const [lx, phase, tint] of [[mid - gateHalf - 4, 0.3, 0x3b7288], [mid + gateHalf + 4, 1.5, 0xa8362a]]) {
    fillRegion(g, lx - 1, GRADE + 34, d + 3, lx + 1, GRADE + 35, d + 9, m.ironDark, MAT_METAL);
    fillRegion(g, lx - 1, GRADE + 29, d + 7, lx + 1, GRADE + 33, d + 9, m.lanternAmber, MAT_LAMP);
    fillRegion(g, lx - 5, 86, d + 8, lx + 5, 87, d + 8, m.copperBronze, MAT_METAL);
    fillRegion(g, lx, 86, d + 3, lx, 87, d + 8, m.ironDark, MAT_METAL);
    clothRaw.push({
      gx: lx + 0.5,
      gy: 74,
      gz: d + 8.6,
      rot: [0, 0, 0],
      size: [+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      tint,
      pin: 'top',
      amplitude: 0.09,
      phase,
    });
  }

  // =========================================================================
  // 4. TWIN ELEVATED CORNER WATCHTOWERS (FRONT-LEFT & REAR-RIGHT)
  // =========================================================================
  stampCornerWatchtower(g, a, d - 34, m, panes, clothRaw, 0.8, false);
  stampCornerWatchtower(g, b - 34, c, m, panes, clothRaw, 2.2, true);
  // Passable arched entry doorways into both lower watchtower bases from courtyard
  clearRegion(g, a + 30, GRADE + 1, d - 24, a + 38, GRADE + 32, d - 10);
  clearRegion(g, b - 38, GRADE + 1, c + 10, b - 30, GRADE + 32, c + 24);

  // =========================================================================
  // 5. CONTINUOUS WIDE RAMPART STAIRCASES & FIRING-STEP CATWALKS
  //    Courtyard (y=14) -> North Catwalk (y=46) -> Rear-Right Watchtower (y=86)
  // =========================================================================
  // North Catwalk & Rampart Stairway corridor: z = 24..37 (width = 14 cells, clear of north palisade z=18..22)
  const stZ0 = c + 6;  // 24 (even)
  const stZ1 = c + 19; // 37 (width = 14)

  // Clear open sky corridor along the entire North stair & catwalk run so headroom is completely unobstructed
  clearRegion(g, a + 6, GRADE + 1, stZ0, b - 38, 124, stZ1);

  // Flight 1: Courtyard (y=14, x=24..37) -> North Catwalk Landing (y=46, x=83..99)
  // 15 solid timber-cribbed rise-2, run-3 steps: yTop = 16, 18, ..., 44; x0 = 38..80
  for (let k = 0; k < 15; k += 1) {
    const yTop = GRADE + 2 * (k + 1); // 16..44 (even)
    const x0 = 38 + k * 3;
    const x1 = x0 + 2;
    fillRegion(g, x0, GRADE + 1, stZ0, x1, yTop - 1, stZ1, m.pineDark);
    fillRegion(g, x0, yTop - 1, stZ0, x1, yTop, stZ1, m.pineLight);
  }

  // North Catwalk Landing Deck (y = CATWALK_Y = 46, x = 83..99, z = 24..37), solid cribbed support
  fillRegion(g, 83, GRADE + 1, stZ0, 99, CATWALK_Y - 2, stZ1, m.pineDark);
  fillRegion(g, 83, CATWALK_Y - 1, stZ0, 99, CATWALK_Y, stZ1, m.pineLight);

  // Flight 2: North Catwalk Landing (y=46, x=100) -> Rear-Right Watchtower Sentry Deck (y=86, x=157..164)
  // 19 solid timber-cribbed rise-2, run-3 steps: yTop = 48, 50, ..., 84; x0 = 100..154
  for (let k = 0; k < 19; k += 1) {
    const yTop = CATWALK_Y + 2 * (k + 1); // 48..84 (even)
    const x0 = 100 + k * 3;
    const x1 = x0 + 2;
    fillRegion(g, x0, GRADE + 1, stZ0, x1, yTop - 1, stZ1, m.pineDark);
    fillRegion(g, x0, yTop - 1, stZ0, x1, yTop, stZ1, m.pineLight);
  }
  // Bridge final step cleanly into Rear-Right Watchtower cantilevered deck at x = 157..164, y = TOWER_DECK_Y = 86
  fillRegion(g, 157, GRADE + 1, stZ0, 163, TOWER_DECK_Y - 2, stZ1, m.pineDark);
  fillRegion(g, 157, TOWER_DECK_Y - 1, stZ0, 164, TOWER_DECK_Y, stZ1, m.pineLight);
  clearRegion(g, 156, TOWER_DECK_Y + 1, stZ0, 166, 124, stZ1);

  // Secondary East Perimeter Firing-Step Catwalk (y = CATWALK_Y = 46) with wide courtyard stair (rise=2, run=3)
  fillRegion(g, b - 18, CATWALK_Y - 2, c + 36, b - 5, CATWALK_Y, d - 6, m.pineLight);
  for (let z = c + 44; z <= d - 14; z += 22) {
    fillRegion(g, b - 18, GRADE + 1, z, b - 16, CATWALK_Y - 3, z + 2, m.pineDark);
  }
  for (let k = 0; k < 15; k += 1) {
    const yTop = GRADE + 2 * (k + 1);
    const z1 = d - 18 - k * 3;
    const z0 = z1 - 3;
    fillRegion(g, b - 30, GRADE + 1, z0, b - 29, yTop - 1, z1, m.pineDark);
    fillRegion(g, b - 19, GRADE + 1, z0, b - 18, yTop - 1, z1, m.pineDark);
    fillRegion(g, b - 30, yTop - 2, z0, b - 18, yTop, z1, m.pineLight);
  }

  // =========================================================================
  // 6. COURTYARD EXPEDITION COMMAND LODGE WITH TRUE THROUGH-FLUE CHIMNEY
  // =========================================================================
  const lX0 = a + 28; // 46
  const lX1 = a + 108; // 126
  const lZ0 = c + 28; // 46 (shifted 6 cells south to keep North rampart stair 100% open sky)
  const lZ1 = c + 88; // 106
  const lMidX = Math.floor((lX0 + lX1) / 2); // 81
  const lMidZ = Math.floor((lZ0 + lZ1) / 2); // 76
  const lPlateY = 78;

  fillRegion(g, lX0, GRADE + 1, lZ0, lX1, GRADE + 16, lZ0 + 3, m.graniteMid);
  fillRegion(g, lX0, GRADE + 1, lZ1 - 3, lX1, GRADE + 16, lZ1, m.graniteMid);
  fillRegion(g, lX0, GRADE + 1, lZ0, lX0 + 3, GRADE + 16, lZ1, m.graniteMid);
  fillRegion(g, lX1 - 3, GRADE + 1, lZ0, lX1, GRADE + 16, lZ1, m.graniteMid);

  fillRegion(g, lX0, GRADE + 17, lZ0, lX1, lPlateY, lZ0 + 3, m.plasterWarm);
  fillRegion(g, lX0, GRADE + 17, lZ1 - 3, lX1, lPlateY, lZ1, m.plasterWarm);
  fillRegion(g, lX0, GRADE + 17, lZ0, lX0 + 3, lPlateY, lZ1, m.plasterWarm);
  fillRegion(g, lX1 - 3, GRADE + 17, lZ0, lX1, lPlateY, lZ1, m.plasterWarm);
  fillRegion(g, lX0 + 4, GRADE, lZ0 + 4, lX1 - 4, GRADE, lZ1 - 4, m.pineLight);
  clearRegion(g, lX0 + 4, GRADE + 1, lZ0 + 4, lX1 - 4, lPlateY - 2, lZ1 - 4);

  // Passable wide front doorway into command lodge (+Z)
  clearRegion(g, lMidX - 14, GRADE + 1, lZ1 - 5, lMidX + 14, GRADE + 42, lZ1 + 3);
  fillRegion(g, lMidX - 16, GRADE + 42, lZ1 - 2, lMidX + 16, GRADE + 45, lZ1 + 2, m.pineDark);

  // Recessed glazed windows on command lodge
  stampLodgeWindowZ(g, lX0 + 18, GRADE + 20, 18, 5, lZ1, 1, m, panes, isFar);
  stampLodgeWindowZ(g, lX1 - 18, GRADE + 20, 18, 5, lZ1, 1, m, panes, isFar);
  stampLodgeWindowZ(g, lMidX, GRADE + 20, 18, 7, lZ0, -1, m, panes, isFar);

  // Cantilevered canvas supply awning over lodge front porch
  fillRegion(g, lMidX - 20, GRADE + 46, lZ1 + 1, lMidX + 20, GRADE + 48, lZ1 + 12, m.pineDark);
  clothRaw.push({
    gx: lMidX,
    gy: GRADE + 46,
    gz: lZ1 + 7,
    rot: [-0.35, 0, 0],
    size: [+(38 * VS).toFixed(4), +(12 * VS).toFixed(4)],
    tint: 0xd8cbb2,
    pin: 'top',
    amplitude: 0.06,
    phase: 1.1,
  });

  // Steep pitched slate roof over courtyard command lodge (ridge along X)
  const lHalfZ = Math.floor((lZ1 - lZ0) / 2) + 4;
  for (let dz = 0; dz <= lHalfZ; dz += 1) {
    const ry = lPlateY + Math.round((lHalfZ - dz) * 0.72);
    fillRegion(g, lX0 - 4, ry - 1, lMidZ + dz, lX1 + 4, ry + 1, lMidZ + dz, m.slateRoof);
    fillRegion(g, lX0 - 4, ry - 1, lMidZ - dz, lX1 + 4, ry + 1, lMidZ - dz, m.slateRoof);
    if (dz <= lHalfZ - 4) {
      fillRegion(g, lX0, lPlateY, lMidZ + dz, lX0 + 3, ry - 1, lMidZ + dz, m.plasterWarm);
      fillRegion(g, lX0, lPlateY, lMidZ - dz, lX0 + 3, ry - 1, lMidZ - dz, m.plasterWarm);
      fillRegion(g, lX1 - 3, lPlateY, lMidZ + dz, lX1, ry - 1, lMidZ + dz, m.plasterWarm);
      fillRegion(g, lX1 - 3, lPlateY, lMidZ - dz, lX1, ry - 1, lMidZ - dz, m.plasterWarm);
    }
  }

  // Command Lodge Stone Hearth & True Hollow Vertical Through-Flue Chimney
  fillRegion(g, lX0 - 8, GRADE, lMidZ - 10, lX0 + 4, 134, lMidZ + 10, m.graniteMid);
  fillRegion(g, lX0 - 9, 133, lMidZ - 11, lX0 + 5, 136, lMidZ + 11, m.graniteLight);
  clearRegion(g, lX0 - 5, GRADE + 10, lMidZ - 4, lX0 - 1, 138, lMidZ + 4);
  clearRegion(g, lX0 - 5, GRADE + 3, lMidZ - 7, lX0 + 6, GRADE + 24, lMidZ + 7);
  fillRegion(g, lX0 - 4, GRADE + 3, lMidZ - 5, lX0, GRADE + 5, lMidZ + 5, m.lanternAmber, MAT_LAMP);

  // =========================================================================
  // 7. COURTYARD DEEPWELL SURVEY SHAFT CURB & A-FRAME WINCH HOIST (ZERO WATER)
  // =========================================================================
  const wX = b - 48; // 150
  const wZ = midZ + 26; // 126
  fillRegion(g, wX - 12, GRADE + 1, wZ - 12, wX + 12, GRADE + 12, wZ + 12, m.graniteMid);
  fillRegion(g, wX - 13, GRADE + 11, wZ - 13, wX + 13, GRADE + 13, wZ + 13, m.graniteLight);
  clearRegion(g, wX - 8, GRADE + 3, wZ - 8, wX + 8, GRADE + 14, wZ + 8);
  fillRegion(g, wX - 8, GRADE + 1, wZ - 8, wX + 8, GRADE + 2, wZ + 8, m.graniteDeep);

  const derrickTopY = GRADE + 68;
  stampTimberStrut(g, wX - 14, GRADE, wZ - 10, wX - 12, derrickTopY, wZ, 1, m.pineDark);
  stampTimberStrut(g, wX - 14, GRADE, wZ + 10, wX - 12, derrickTopY, wZ, 1, m.pineDark);
  stampTimberStrut(g, wX + 14, GRADE, wZ - 10, wX + 12, derrickTopY, wZ, 1, m.pineDark);
  stampTimberStrut(g, wX + 14, GRADE, wZ + 10, wX + 12, derrickTopY, wZ, 1, m.pineDark);
  fillRegion(g, wX - 15, derrickTopY - 2, wZ - 2, wX + 15, derrickTopY + 2, wZ + 2, m.pineDark);
  fillRegion(g, wX - 3, derrickTopY - 6, wZ - 2, wX + 3, derrickTopY - 1, wZ + 2, m.ironDark, MAT_METAL);
  fillRegion(g, wX - 2, derrickTopY - 5, wZ - 3, wX + 2, derrickTopY - 2, wZ + 3, m.copperBronze, MAT_METAL);
  fillRegion(g, wX - 14, GRADE + 24, wZ - 2, wX + 14, GRADE + 28, wZ + 2, m.pineLight);
  if (!isFar) {
    fillRegion(g, wX + 15, GRADE + 22, wZ - 4, wX + 16, GRADE + 30, wZ + 4, m.ironSteel, MAT_METAL);
  }
  fillRegion(g, wX, GRADE + 28, wZ, wX + 1, derrickTopY - 6, wZ + 1, m.ironSteel, MAT_METAL);
  fillRegion(g, wX - 3, GRADE + 24, wZ - 2, wX + 4, GRADE + 27, wZ + 2, m.ironDark, MAT_METAL);
  fillRegion(g, wX - 9, derrickTopY - 8, wZ - 1, wX - 7, derrickTopY - 2, wZ + 1, m.lanternAmber, MAT_LAMP);

  // =========================================================================
  // 8. GROUNDING PRUNE, INSPECT HOOK & ALIGNMENT (groundOffsetY = 0)
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - occ.minY) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: 0, z: -halfDM }),
      Object.freeze({ x: halfWM, y: 0, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: 0, z: halfDM }),
      Object.freeze({ x: halfWM, y: 0, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xbce2ee,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze(cp.rot ? [...cp.rot] : [0, 0, 0]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.08,
        phase: cp.phase ?? +(idx * 0.85).toFixed(2),
      })
    )
  );

  const resolvedInteriorMeta = buildInteriorMeta(lx, ly, lz);
  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: resolvedInteriorMeta.rooms,
  });

  const h = finish(
    assetId,
    g,
    {
      ...ctx,
      lodLevel: lod,
      lodStep: lod >= 1 ? 2 : 1,
    },
    {
      interiorMeta: resolvedInteriorMeta,
      interiorMode: 'procedural',
      facadePlan,
      shellSpec,
      foundationMeta,
      groundOffsetY: 0,
      glassPanes,
      clothParts,
    },
  );
  h.groundOffsetY = 0;
  h.spec = spec;
  return h;
}

export const spec = Object.freeze({
  id: entryId,
  name: '深井前哨木栅营',
  nameEn: 'Deepwell Outpost Palisade Stockade',
  capitalKey: 'copperanvil',
  buildingRole: 'deepwell_outpost_stockade',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  wallTopY: WALL_TOP_Y,
  catwalkY: CATWALK_Y,
  towerDeckY: TOWER_DECK_Y,
  plate: SURVEY_PLATE_Y,
  groundOffsetY: 0,
  doorW: 48 / 16,
  doorH: 46 / 16,
  facadePlan,
  interiorMeta,
  build,
});

export default spec;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0.875,2.875,5.375]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0.875,0],"yaw":0,"sizeM":[12.25,10.375,12],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.9,"hz":4.8,"floorY":0,"ceiling":8.8187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.875,"z":6.6875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.875,"z":5.7875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.875,"z":6.6875},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.0969,"y":1.775,"z":-0.0125},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0969,"y":1.775,"z":-0.7125},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0969,"y":1.775,"z":-0.0125},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2797,"y":0.875,"z":-0.3687},"yaw":3.1416},"contactLocal":{"position":{"x":1.2797,"y":0.875,"z":-1.0687},"yaw":3.1416},"exitLocal":{"position":{"x":1.2797,"y":0.875,"z":-0.3687},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.275,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.275,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.275,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":1.475,"z":5.5875},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":1.475,"z":4.7375},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":1.475,"z":5.5875},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.875,5.7875]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.0969,1.775,-0.7125]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2797,0.875,-1.0687],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.275,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,1.475,4.7375]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
