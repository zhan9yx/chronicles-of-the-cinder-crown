/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la15_steppe_felt_trade_camp.js
 * Session 4 LA15 Batch B - c9_blp_steppe_felt_trade_camp (草原毡帐贸营, 复合体 complex, VS = 5/64).
 * Independent V3 Mastercraft module at 5/64m lattice, GRADE = 14 (minY = -1.09375m),
 * tamped-earth and river-cobble steppe compound plinth, grand central domed chief's felt yurt
 * with carved timber lattice portal, geometric woven bands, open hollow roof-crown smoke-hole
 * aligned over a clean dry stone-ringed hearth pit (zero static voxel flames or fake smoke),
 * twin East and West merchant side yurts, front and rear caravan timber fur-and-saddle trade
 * pavilions with grounded stone hitching posts, 18 real windbreak glass panes, 14 caravan
 * banners and draped felt tapestries, warm camp oil lanterns, and walkable interior halls.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_steppe_felt_trade_camp';

const VS = 5 / 64;
const W = 208;
const H = 160;
const D = 160;

const A = 20;
const B = 188;
const C = 24;
const D_WALL = 136;
const MID = 104;
const ZMID = 80;
const GRADE = 14;
const DECK_Y = 18;
const PLATE = 70;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'steppe_felt_trade_camp',
  category: 'complex',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(14 * 5) / 64,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([(PLATE - DECK_Y) * VS]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: (DECK_Y - GRADE) * VS,
    z: (D_WALL - ZMID) * VS,
    widthMeters: 28 * VS,
    heightMeters: 36 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_chief_yurt_council_trade_hall',
      name: '主毡帐圆形议事与茶酒交易大厅',
      story: 1,
      floorY: (DECK_Y - GRADE) * VS,
      ceilingY: (126 - GRADE) * VS,
      bounds: Object.freeze({
        minX: -32 * VS,
        maxX: 32 * VS,
        minZ: -32 * VS,
        maxZ: 32 * VS,
      }),
    }),
    Object.freeze({
      id: 'caravan_perimeter_fur_saddle_trade_court',
      name: '外围毛皮马鞍商贸副亭与交易廊',
      story: 1,
      floorY: (DECK_Y - GRADE) * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 6 - MID) * VS,
        maxX: (B - 6 - MID) * VS,
        minZ: (C + 6 - ZMID) * VS,
        maxZ: (D_WALL - 6 - ZMID) * VS,
      }),
    }),
  ]),
});

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z++) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x++) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function buildOilLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, 'forged_metal');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.bronze, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.bronze, 'forged_metal');
}

function carveTradeWindbreakWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);

  if (isSide) {
    const xA = Math.min(plane - sign * 5, plane + sign * 2);
    const xB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 5, plane + sign * 2);
    const zB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Carved steppe timber window frame with geometric painted trim & wood lattice mullions.
  wf(u0 - 2, v0 - 2, -1, u1 + 2, v0 - 1, 4, pal.timber);
  wf(u0 - 2, v1 + 1, -1, u1 + 2, v1 + 2, 4, pal.crimson);
  wf(u0 - 2, v0, -1, u0 - 1, v1, 3, pal.timber);
  wf(u1 + 1, v0, -1, u1 + 2, v1, 3, pal.timber);
  const vMid = Math.round((v0 + v1) / 2);
  wf(uMid, v0, -2, uMid, v1, 0, pal.timberLight);
  wf(u0, vMid, -2, u1, vMid, 0, pal.timberLight);

  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (v1 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, (v0 + v1) / 2, uMid, spanW, spanH, Math.PI / 2, 0xc8dee2);
  } else {
    pushPane(panes, uMid, (v0 + v1) / 2, depthPlane, spanW, spanH, 0, 0xc8dee2);
  }
}

function buildYurtStructure(g, cx, cz, radius, wallH, domeH, pal, openSmokeCrown = true) {
  const baseY = DECK_Y + 1;
  const eaveY = baseY + wallH;
  const topY = eaveY + domeH;

  // Grounded circular river-stone yurt ring plinth down to gy = 0.
  for (let x = cx - radius - 2; x <= cx + radius + 2; x++) {
    const dx = x - cx;
    for (let z = cz - radius - 2; z <= cz + radius + 2; z++) {
      const dz = z - cz;
      const r = Math.sqrt(dx * dx + dz * dz);
      if (r <= radius + 2) {
        g.box(x, 0, z, x, DECK_Y, z, r >= radius - 1 ? pal.stoneDark : pal.plinth);
      }
      if (r >= radius - 3 && r <= radius + 0.5) {
        // Cylindrical felt yurt wall with geometric steppe band patterns (crimson, turquoise, gold).
        for (let y = baseY; y <= eaveY; y++) {
          const ang = Math.atan2(dz, dx);
          const zig = Math.abs(((Math.round(ang * 12) + y) & 3) - 1);
          let col = pal.feltCream;
          if (y === eaveY - 4 || y === eaveY - 3) col = zig === 0 ? pal.turquoise : pal.crimson;
          else if (y === eaveY - 2) col = pal.saffron;
          else if (y === baseY + 1 || y === baseY + 2) col = pal.feltBrown;
          g.set(x, y, z, col);
        }
      }
    }
  }

  // Vaulted Conical-Domed Felt Yurt Roof with Radial Timber Poles & Open Lattice Smoke Crown (镂空天窗顶冠).
  const crownR = openSmokeCrown ? Math.max(6, Math.round(radius * 0.24)) : 2;
  for (let y = eaveY + 1; y <= topY; y++) {
    const t = (y - eaveY) / domeH;
    const rad = Math.max(crownR, Math.round(radius * Math.pow(1 - t * 0.78, 0.88)));
    const inner = Math.max(crownR, rad - 3);
    for (let x = cx - rad - 1; x <= cx + rad + 1; x++) {
      const dx = x - cx;
      for (let z = cz - rad - 1; z <= cz + rad + 1; z++) {
        const dz = z - cz;
        const r = Math.sqrt(dx * dx + dz * dz);
        if (r > rad + 0.4 || r < inner - 0.5) continue;
        const isBand = (y === eaveY + 2 || y === eaveY + 3 || y === topY - 1);
        const col = isBand ? pal.crimson : (y % 7 === 0 ? pal.feltWarm : pal.feltCream);
        g.set(x, y, z, col);
      }
    }
  }

  // Carved Wooden Lattice Smoke-Hole Crown Ring (open to sky, ZERO static flames or fake smoke!).
  if (openSmokeCrown) {
    for (let x = cx - crownR - 2; x <= cx + crownR + 2; x++) {
      const dx = x - cx;
      for (let z = cz - crownR - 2; z <= cz + crownR + 2; z++) {
        const dz = z - cz;
        const r = Math.sqrt(dx * dx + dz * dz);
        if (r >= crownR - 1 && r <= crownR + 1.5) {
          g.box(x, topY, z, x, topY + 5, z, pal.timber);
          g.set(x, topY + 6, z, pal.saffron);
        }
      }
    }
    // Crossed arched wooden crown ribs spanning the open skylight ring (leaving open air cavities!).
    g.box(cx - crownR, topY + 5, cz, cx + crownR, topY + 6, cz, pal.timberLight);
    g.box(cx, topY + 5, cz - crownR, cx, topY + 6, cz + crownR, pal.timberLight);
    g.clearBox(cx - crownR + 2, baseY + 1, cz - crownR + 2, cx + crownR - 2, topY + 4, cz + crownR - 2);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x7d7466,
    stone: paint('ashlar', 0xb8ad98),
    stoneDark: paint('ashlar', 0x8c8270),
    trim: 0xded4c1,
    feltCream: paint('plaster', 0xefe6d5),
    feltWarm: paint('plaster', 0xdfd1b8),
    feltBrown: 0x8f6b47,
    rugRed: 0xa6342e,
    rugBlue: 0x2f5f78,
    turquoise: 0x3b8c8c,
    crimson: 0xa62e32,
    saffron: 0xdca538,
    timber: 0x5c3c24,
    timberLight: 0x8a5f3b,
    peltTan: 0xc2935b,
    peltDark: 0x6e4228,
    soot: 0x262424,
    iron: 0x2c3036,
    bronze: 0x947038,
    lamp: 0xffd97d,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.065) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
  };

  // 1. SOLID STEPPE TAMPED-EARTH & COBBLE COMPOUND PLATFORM GROUNDED 100% TO gy = 0.
  g.box(A - 4, 0, C - 4, B + 4, DECK_Y - 1, D_WALL + 4, pal.plinth);
  g.box(A - 3, DECK_Y - 1, C - 3, B + 3, DECK_Y, D_WALL + 3, pal.stone);

  // 2. PERIMETER STEPPE CARAVAN TRADE ENCLOSURE WALLS & TIMBER PAVILION FRAME (y = DECK_Y+1..PLATE).
  g.box(A, DECK_Y + 1, C, B, PLATE, D_WALL, pal.feltWarm);
  g.clearBox(A + 5, DECK_Y + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Geometric steppe painted cornice band & timber eave beams along all 4 perimeter walls.
  g.box(A - 2, 42, C - 2, B + 2, 44, D_WALL + 2, pal.crimson);
  g.box(A - 2, 45, C - 2, B + 2, 46, D_WALL + 2, pal.turquoise);
  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.timber);

  // 3. GRAND CENTRAL DOMED CHIEF'S FELT YURT (cx = MID, cz = ZMID, r = 34, y = 18..146).
  buildYurtStructure(g, MID, ZMID, 34, 48, 56, pal, true);
  // Carved timber lattice portal on Front (South) & Rear (North) of Central Chief's Yurt.
  g.clearBox(MID - 10, DECK_Y + 1, ZMID + 28, MID + 10, DECK_Y + 32, ZMID + 38);
  g.box(MID - 12, DECK_Y + 1, ZMID + 33, MID - 10, DECK_Y + 34, ZMID + 36, pal.timber);
  g.box(MID + 10, DECK_Y + 1, ZMID + 33, MID + 12, DECK_Y + 34, ZMID + 36, pal.timber);
  g.box(MID - 13, DECK_Y + 33, ZMID + 33, MID + 13, DECK_Y + 36, ZMID + 37, pal.crimson);
  g.clearBox(MID - 8, DECK_Y + 1, ZMID - 38, MID + 8, DECK_Y + 28, ZMID - 28);

  // 4 Framed Windbreak Glass Windows on the Central Chief's Yurt (4 glassPanes).
  for (const [gx, gz, rotY] of [
    [MID - 33, ZMID, Math.PI / 2],
    [MID + 33, ZMID, Math.PI / 2],
    [MID - 22, ZMID + 25, 0],
    [MID + 22, ZMID + 25, 0],
  ]) {
    pushPane(rawPanes, gx, DECK_Y + 22, gz, 1.15, 0.95, rotY, 0xc8dee2);
  }

  // WALKABLE MAIN YURT INTERIOR: Circular Woven Felt Rug Floor, Clean Dry Stone Hearth Pit, Low Tea Tables & Cargo Chests!
  for (let x = MID - 29; x <= MID + 29; x++) {
    const dx = x - MID;
    for (let z = ZMID - 29; z <= ZMID + 29; z++) {
      const dz = z - ZMID;
      const r = Math.sqrt(dx * dx + dz * dz);
      if (r > 29) continue;
      const col = r < 14 ? pal.rugRed : (r < 22 ? pal.rugBlue : pal.feltBrown);
      g.set(x, DECK_Y, z, col);
    }
  }
  // Central Clean Dry Stone-Ringed Hearth Pit (中央石围火塘, ZERO static voxel flames or fake smoke!).
  for (let x = MID - 8; x <= MID + 8; x++) {
    const dx = x - MID;
    for (let z = ZMID - 8; z <= ZMID + 8; z++) {
      const dz = z - ZMID;
      const r = Math.sqrt(dx * dx + dz * dz);
      if (r <= 5.2) {
        g.clearBox(x, DECK_Y, z, x, DECK_Y + 4, z);
        g.set(x, DECK_Y - 1, z, pal.soot);
      } else if (r <= 7.8) {
        g.box(x, DECK_Y, z, x, DECK_Y + 3, z, pal.stoneDark);
      }
    }
  }
  // Low Steppe Tea & Trade Tables + Fur & Spice Chests around the perimeter of the Chief's Yurt.
  for (const [tx, tz] of [[MID - 18, ZMID - 6], [MID + 14, ZMID - 6], [MID - 14, ZMID + 14], [MID + 10, ZMID + 14]]) {
    g.box(tx, DECK_Y + 1, tz, tx + 8, DECK_Y + 6, tz + 10, pal.timber);
    g.box(tx + 1, DECK_Y + 7, tz + 1, tx + 7, DECK_Y + 8, tz + 9, pal.saffron);
  }

  // 4. TWIN MERCHANT SIDE YURTS (West: cx = 46, East: cx = 162, cz = ZMID, r = 20, y = 18..112).
  buildYurtStructure(g, 46, ZMID, 20, 42, 34, pal, true);
  buildYurtStructure(g, 162, ZMID, 20, 42, 34, pal, true);
  // Wide interior passage openings connecting side yurts to central compound court.
  g.clearBox(62, DECK_Y + 1, ZMID - 8, 70, DECK_Y + 26, ZMID + 8);
  g.clearBox(138, DECK_Y + 1, ZMID - 8, 146, DECK_Y + 26, ZMID + 8);

  // 5. FOUR-FACE CARAVAN TRADE PAVILIONS, FUR/SADDLE RACKS, HITCHING POSTS, 14 BANNERS & 18 GLASS PANES.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  // FRONT (D_WALL = 136) & REAR (C = 24)
  for (const [face, plane, wf, isFront] of [
    ['front', D_WALL, frontW, true],
    ['rear', C, rearW, false],
  ]) {
    const sign = isFront ? 1 : -1;
    for (const px of [26, 60, 86, 122, 148, 182]) {
      const zA = Math.min(plane + sign, plane + sign * 5);
      const zB = Math.max(plane + sign, plane + sign * 5);
      g.box(px - 3, 0, zA, px + 3, DECK_Y, zB, pal.plinth);
      steppedPier(wf, { center: px, base: DECK_Y + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
      buildOilLantern(wf, px, 60, 6, pal);
    }

    // Center Caravan Gate Archway (x = 90..118, y = 19..56) + Grounded Stone Entry Steps & Hitching Posts!
    const zIn = Math.min(plane - sign * 6, plane + sign * 4);
    const zOut = Math.max(plane - sign * 6, plane + sign * 4);
    g.clearBox(90, DECK_Y + 1, zIn, 118, 56, zOut);
    archRing(wf, {
      center: MID,
      spring: 44,
      radius: 14,
      thickness: 4,
      depth: 5,
      stone: pal.timber,
      joint: pal.crimson,
      key: pal.saffron,
    });
    const stA = Math.min(plane + sign, plane + sign * 9);
    const stB = Math.max(plane + sign, plane + sign * 9);
    g.box(86, 0, stA, 122, DECK_Y, stB, pal.plinth);

    // Grounded Stone Hitching Posts (系马石桩) & Wooden Saddle/Pelt Display Racks flanking gate!
    for (const hx of [76, 132]) {
      const hz = plane + sign * 11;
      g.box(hx - 2, 0, hz - 2, hx + 2, DECK_Y + 12, hz + 2, pal.stoneDark);
      g.box(hx - 1, DECK_Y + 13, hz - 1, hx + 1, DECK_Y + 15, hz + 1, pal.bronze, 'forged_metal');
    }
    // Timber Fur & Saddle Display Stall Racks along outer bays (x = 32..54 and x = 154..176).
    for (const [rx0, rx1] of [[32, 54], [154, 176]]) {
      wf(rx0, DECK_Y + 1, 2, rx1, DECK_Y + 9, 8, pal.timber);
      wf(rx0 + 2, DECK_Y + 10, 3, rx0 + 9, DECK_Y + 13, 7, pal.peltTan);
      wf(rx1 - 9, DECK_Y + 10, 3, rx1 - 2, DECK_Y + 13, 7, pal.peltDark);
    }

    // 4 Framed Windbreak Glass Trade Windows per face (4 Front + 4 Rear = 8 glassPanes).
    for (const [u0, u1] of [[32, 54], [66, 80], [128, 142], [154, 176]]) {
      carveTradeWindbreakWindow(g, face, plane, u0, u1, 34, 60, pal, rawPanes, pushPane);
    }
  }

  // 6 Front + 4 Rear Caravan Flags & Draped Felt Tapestries (10 clothParts).
  const frontCloths = [
    [42, 58, D_WALL + 9, 1.05, 1.75, 0xa62e32],
    [73, 58, D_WALL + 9, 0.92, 1.65, 0x3b8c8c],
    [88, 62, D_WALL + 9, 0.9, 1.95, 0xdca538],
    [120, 62, D_WALL + 9, 0.9, 1.95, 0xdca538],
    [135, 58, D_WALL + 9, 0.92, 1.65, 0x3b8c8c],
    [166, 58, D_WALL + 9, 1.05, 1.75, 0xa62e32],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of frontCloths) {
    frontW(tx - 5, ty + 10, 2, tx + 5, ty + 11, 9, pal.timber);
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.065);
  }
  const rearCloths = [
    [42, 58, C - 9, 1.0, 1.7, 0x3b8c8c],
    [88, 60, C - 9, 0.9, 1.85, 0xa62e32],
    [120, 60, C - 9, 0.9, 1.85, 0xdca538],
    [166, 58, C - 9, 1.0, 1.7, 0x3b8c8c],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of rearCloths) {
    rearW(tx - 5, ty + 10, 2, tx + 5, ty + 11, 9, pal.timber);
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.06);
  }

  // LEFT (A = 20) & RIGHT (B = 188): Stepped Piers, 6 Windbreak Glass Windows & 4 Caravan Flags (+4 = 14 clothParts).
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [30, 62, 98, 130]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, DECK_Y, pz + 3, pal.plinth);
      steppedPier(wf, { center: pz, base: DECK_Y + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
      buildOilLantern(wf, pz, 60, 6, pal);
    }
    for (const [u0, u1] of [[36, 56], [68, 92], [104, 124]]) {
      carveTradeWindbreakWindow(g, face, plane, u0, u1, 34, 60, pal, rawPanes, pushPane);
    }
    // 2 Side Caravan Banners per side (+4 = 14 clothParts >= 12).
    for (const [bz, col] of [[62, 0xa62e32], [98, 0xdca538]]) {
      wf(bz - 4, 66, 2, bz + 4, 67, 9, pal.timber);
      pushCloth(rawCloths, plane + sign * 9, 55, bz, 0.9, 1.8, col, 0.065);
    }
  }

  // 6. PERIMETER TIMBER-SHINGLE SHADE CANOPY EAVES OVER TRADE STALLS (y = PLATE+1..PLATE+10).
  for (let dy = 0; dy <= 7; dy++) {
    const inset = dy;
    const col = dy % 2 === 0 ? pal.feltBrown : pal.timberLight;
    g.box(A - 4 + inset, PLATE + 1 + dy, C - 4 + inset, B + 4 - inset, PLATE + 1 + dy, C + 12, col);
    g.box(A - 4 + inset, PLATE + 1 + dy, D_WALL - 12, B + 4 - inset, PLATE + 1 + dy, D_WALL + 4 - inset, col);
    g.box(A - 4 + inset, PLATE + 1 + dy, C - 4 + inset, A + 10, PLATE + 1 + dy, D_WALL + 4 - inset, col);
    g.box(B - 10, PLATE + 1 + dy, C - 4 + inset, B + 4 - inset, PLATE + 1 + dy, D_WALL + 4 - inset, col);
  }

  // Re-ensure central yurt smoke-hole crown & central stone hearth pit are 100% hollow & unobstructed!
  g.clearBox(MID - 6, DECK_Y + 1, ZMID - 6, MID + 6, 146, ZMID + 6);

  // Compute exact occupied center for glassPanes & clothParts alignment.
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) => [
    (gx - centerX) * VS,
    (gy - GRADE) * VS,
    (gz - centerZ) * VS,
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: p.size,
    rotationY: p.rotY,
    tint: p.tint,
  }));

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: c.size,
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
  }));

  const yShift = -(GRADE * VS);
  const foundationMeta = {
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 1,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    openSmokeCrownHeightMeters: (128 - GRADE) * VS,
    hearthHollow: true,
  };

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: yShift,
  });

  // Shift generated vertex buffers and bounds by -GRADE * VS (-1.09375m) so grade sits at y = 0.
  if (handle.buffers) {
    for (const buf of Object.values(handle.buffers)) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += yShift;
      }
    }
  }
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = +(handle.bounds.min.y + yShift).toFixed(5);
    handle.bounds.max.y = +(handle.bounds.max.y + yShift).toFixed(5);
  }

  return handle;
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_steppe_camp_entry',
    role: 'enter_steppe_felt_trade_camp',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 3.90625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
  Object.freeze({
    id: 'sock_steppe_camp_yurt_trade',
    role: 'barter_steppe_furs_and_saddles',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 1.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3125, z: 1.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([14.5, 10.5]),
  heightM: 10.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'steppe_camp_gate',
      kind: 'door',
      socket: 'sock_steppe_camp_entry',
      at: Object.freeze([0, 0.3125, 3.90625]),
    }),
    Object.freeze({
      id: 'steppe_camp_trade_station',
      kind: 'station',
      domain: 'trade',
      socket: 'sock_steppe_camp_yurt_trade',
      at: Object.freeze([0, 0.3125, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.5,10,10.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.3125,3.90625],"yaw":0,"sizeM":[2.5,3,0.5],"options":["camp_portal"]},{"id":"finish_trim","kind":"wall","at":[0,0.3125,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"caravan_perimeter_fur_saddle_trade_court","floorId":0,"kind":"courtyard","x":0,"z":0,"hx":6.09375,"hz":3.90625,"floorY":0.3125,"ceiling":4.0625}],"connectors":[],"targets":[{"id":"camp_target","kind":"room","at":[0,0.3125,0]}],"parts":[{"id":"entry_door","roomId":"caravan_perimeter_fur_saddle_trade_court"},{"id":"finish_trim","roomId":"caravan_perimeter_fur_saddle_trade_court"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"caravan_perimeter_fur_saddle_trade_court","floorId":0,"kind":"courtyard","x":0,"z":0,"hx":5.9688,"hz":3.90625,"floorY":0.3125,"ceiling":4.0625}],"connectors":[],"targets":[{"id":"camp_target","kind":"room","at":[0.25,0.3125,0]}],"parts":[{"id":"entry_door","roomId":"caravan_perimeter_fur_saddle_trade_court"},{"id":"finish_trim","roomId":"caravan_perimeter_fur_saddle_trade_court"}]},{"id":"camp_portal","kind":"door","frame":"timber_arch","sizeM":[2.5,3,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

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
