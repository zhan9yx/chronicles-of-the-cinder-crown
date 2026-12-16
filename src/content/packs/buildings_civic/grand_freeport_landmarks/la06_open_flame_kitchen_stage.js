/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_open_flame_kitchen_stage.js
 * Session 4 LA06 Batch B - c9_fpt_open_flame_kitchen_stage (露天烈火厨台, 开放式港口明火展演厨房).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * masonry culinary performance stage grounded to gy = 0, semi-open 3-bay timber-stone arcade
 * with diner tasting stone bar counters, cantilevered hammered-copper exhaust hood and wrought-iron
 * utensil rack, twin rear brick-arch open-flame ovens with true continuous hollow chimney flues
 * (zero static voxel flames or fake smoke), firewood niches and spice rack, side glass windbreak
 * screens (20 real glass panes), ventilated double-eave timber-shingle roof, warm night-market
 * lanterns, and 8 food-festival pennants and draped market awnings.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_open_flame_kitchen_stage';

const VS = 1 / 16;
const W = 200;
const H = 192;
const D = 148;

const A = 18;
const B = 182;
const C = 20;
const D_WALL = 128;
const MID = 100;
const ZMID = 74;
const GRADE = 14;
const STAGE_Y = 20;
const PLATE = 94;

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
  shortName: 'open_flame_kitchen_stage',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([(PLATE - STAGE_Y) * VS]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: (STAGE_Y - GRADE) * VS,
    z: (D_WALL - ZMID) * VS,
    widthMeters: 40 * VS,
    heightMeters: 58 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'harbor_open_flame_culinary_stage',
      name: '港口明火展演厨台与食客品鉴廊',
      story: 1,
      floorY: (STAGE_Y - GRADE) * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 6 - MID) * VS,
        maxX: (B - 6 - MID) * VS,
        minZ: (C + 24 - ZMID) * VS,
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

function buildMarketLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, 'forged_metal');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.iron, 'forged_metal');
}

function addWindbreakScreen(g, face, plane, wf, u0, u1, v0, v1, pal, panes, pushPane) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);

  // Carved low stone knee wall + timber/iron mullioned windbreak frame.
  wf(u0, v0 - 10, -1, u1, v0 - 1, 2, pal.stone);
  wf(u0 - 1, v0 - 2, -2, u1 + 1, v0, 3, pal.trim);
  wf(u0, v0, -1, u0 + 1, v1, 1, pal.timber);
  wf(u1 - 1, v0, -1, u1, v1, 1, pal.timber);
  wf(uMid, v0, -1, uMid, v1, 0, pal.iron, 'forged_metal');
  wf(u0, v1, -1, u1, v1 + 1, 1, pal.timber);
  const vMid = Math.round((v0 + v1) / 2);
  wf(u0, vMid, -1, u1, vMid, 0, pal.iron, 'forged_metal');

  const spanW = (u1 - u0 - 1) * VS;
  const spanH = (v1 - v0) * VS;
  const depthPlane = plane - sign * 1;
  if (isSide) {
    pushPane(panes, depthPlane, (v0 + v1) / 2, uMid, spanW, spanH, Math.PI / 2, 0xc8e0e8);
  } else {
    pushPane(panes, uMid, (v0 + v1) / 2, depthPlane, spanW, spanH, 0, 0xc8e0e8);
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x6f6860,
    stone: paint('ashlar', 0xc9b9a3),
    stoneDark: paint('ashlar', 0x998975),
    trim: 0xe6dac5,
    brick: paint('ashlar', 0xa64e3a),
    brickDark: paint('ashlar', 0x7a3728),
    soot: 0x262424,
    floorLight: 0xbba992,
    floorDark: 0x8f7e6a,
    timber: 0x5c3c24,
    timberLight: 0x8a5e3b,
    shingle: 0x6b432b,
    shingleAlt: 0x52321f,
    copper: 0xb86d42,
    copperBright: 0xd48758,
    bronze: 0x8c6936,
    gold: 0xd9ad4a,
    iron: 0x2b2e33,
    spiceRed: 0xb8352e,
    spiceGold: 0xd9a132,
    spiceHerb: 0x457842,
    lamp: 0xffd578,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.065) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
  };

  // 1. SOLID MASONRY CULINARY PERFORMANCE STAGE PLATFORM GROUNDED 100% TO gy = 0.
  g.box(A - 4, 0, C - 4, B + 4, STAGE_Y - 2, D_WALL + 4, pal.plinth);
  g.box(A - 3, STAGE_Y - 1, C - 3, B + 3, STAGE_Y, D_WALL + 3, pal.trim);
  // Checkerboard heat-resistant harbor flagstone deck on the culinary stage.
  for (let x = A + 4; x <= B - 4; x += 6) {
    for (let z = C + 4; z <= D_WALL - 4; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? pal.floorLight : pal.floorDark;
      g.box(x, STAGE_Y, z, Math.min(B - 4, x + 5), STAGE_Y, Math.min(D_WALL - 4, z + 5), col);
    }
  }
  // Front stepped audience approach stairs grounded to gy = 0 (center bay x = 80..120).
  g.box(80, 0, D_WALL + 5, 120, GRADE + 3, D_WALL + 9, pal.plinth);
  g.box(82, GRADE + 3, D_WALL + 5, 118, GRADE + 4, D_WALL + 8, pal.trim);
  g.box(82, 0, D_WALL + 9, 118, GRADE, D_WALL + 13, pal.plinth);

  // 2. HEAVY TWIN BRICK-ARCH OPEN-FLAME OVENS & HOLLOW CHIMNEYS ALONG REAR WALL (z = C..C+22).
  // Full solid rear hearth wall grounded from gy = 0 to PLATE.
  g.box(A, 0, C, B, STAGE_Y, C + 6, pal.plinth);
  g.box(A, STAGE_Y + 1, C, B, PLATE, C + 6, pal.stone);

  // Twin brick masonry hearth oven blocks (West oven: x = 54..86, East oven: x = 114..146, z = C..C+22).
  for (const ox of [70, 130]) {
    // Solid brick oven base grounded all the way to gy = 0.
    g.box(ox - 16, 0, C - 2, ox + 16, STAGE_Y + 11, C + 22, pal.brickDark);
    g.box(ox - 15, STAGE_Y + 12, C - 1, ox + 15, STAGE_Y + 34, C + 21, pal.brick);
    g.box(ox - 16, STAGE_Y + 11, C + 21, ox + 16, STAGE_Y + 12, C + 23, pal.trim);
    // Clean hollow arched open-flame firebox cavity (NO static voxel flames!).
    for (let dx = -9; dx <= 9; dx++) {
      const archH = Math.round(Math.sqrt(Math.max(0, 81 - dx * dx)) * 0.75);
      g.clearBox(ox + dx, STAGE_Y + 13, C + 4, ox + dx, STAGE_Y + 23 + archH, C + 23);
    }
    // Soot-darkened stone firebox bed & recessed charcoal grilling pit (clean empty cavity).
    g.box(ox - 9, STAGE_Y + 10, C + 5, ox + 9, STAGE_Y + 12, C + 19, pal.soot);
    g.clearBox(ox - 7, STAGE_Y + 11, C + 8, ox + 7, STAGE_Y + 12, C + 18);
    // Forged-iron roasting grill grate & spit bar across oven mouth.
    for (let gx = ox - 7; gx <= ox + 7; gx += 3) {
      g.box(gx, STAGE_Y + 13, C + 8, gx, STAGE_Y + 13, C + 19, pal.iron, 'forged_metal');
    }
    g.box(ox - 10, STAGE_Y + 18, C + 18, ox + 10, STAGE_Y + 18, C + 18, pal.iron, 'forged_metal');

    // Stepped brick oven hood tapering into soaring hollow brick chimney stack (y = STAGE_Y+35..184).
    for (let y = STAGE_Y + 35; y <= 184; y++) {
      const t = Math.min(1, (y - (STAGE_Y + 35)) / 42);
      const rx = Math.max(8, Math.round(15 - t * 7));
      const rz = Math.max(8, Math.round(11 - t * 3));
      const cz = C + 10;
      const bCol = (y % 6 === 0) ? pal.brickDark : pal.brick;
      g.box(ox - rx, y, cz - rz, ox + rx, y, cz + rz, bCol);
      // Molded stone chimney band moldings.
      if (y === 120 || y === 152 || y === 180 || y === 183) {
        g.box(ox - rx - 1, y, cz - rz - 1, ox + rx + 1, y + 1, cz + rz + 1, pal.trim);
      }
    }
    // CONTINUOUS TRUE HOLLOW FLUE SHAFT from firebox straight out the chimney top (y = STAGE_Y+14..186)!
    g.clearBox(ox - 4, STAGE_Y + 14, C + 6, ox + 4, 186, C + 14);
  }

  // 3. CENTRAL SHOW-STAGE CHARCOAL ISLAND GRILL, COPPER EXHAUST HOOD & WROUGHT-IRON UTENSIL RACK.
  // Elevated stone island charcoal pit (x = 76..124, z = 68..86) grounded to stage deck.
  g.box(76, STAGE_Y + 1, 68, 124, STAGE_Y + 13, 86, pal.stone);
  g.box(75, STAGE_Y + 13, 67, 125, STAGE_Y + 14, 87, pal.trim);
  // Clean dry hollow charcoal grilling trough (zero static flame blocks!) + iron grill bars.
  g.clearBox(82, STAGE_Y + 10, 72, 118, STAGE_Y + 14, 82);
  g.box(82, STAGE_Y + 9, 72, 118, STAGE_Y + 9, 82, pal.soot);
  for (let gx = 84; gx <= 116; gx += 4) {
    g.box(gx, STAGE_Y + 13, 72, gx, STAGE_Y + 13, 82, pal.iron, 'forged_metal');
  }

  // Cantilevered Hammered-Copper Exhaust Hood suspended directly above the island grill (y = 58..82).
  for (let dy = 0; dy <= 16; dy++) {
    const rx = Math.round(28 * (1 - dy / 22));
    const rz = Math.round(13 * (1 - dy / 22));
    const col = dy % 4 === 0 ? pal.copperBright : pal.copper;
    g.box(MID - rx, 58 + dy, 77 - rz, MID + rx, 58 + dy, 77 + rz, col, 'forged_metal');
    g.clearBox(MID - rx + 2, 58 + dy, 77 - rz + 2, MID + rx - 2, 58 + dy, 77 + rz - 2);
  }
  // Hollow copper flue duct rising from exhaust hood straight up into the ventilated roof monitor!
  g.box(MID - 6, 75, 71, MID + 6, 134, 83, pal.copper, 'forged_metal');
  g.clearBox(MID - 4, 58, 73, MID + 4, 138, 81);
  // Suspension iron chains & wrought-iron culinary utensil rack under hood rim.
  for (const [cx, cz] of [[MID - 24, 67], [MID + 24, 67], [MID - 24, 87], [MID + 24, 87]]) {
    g.box(cx, 58, cz, cx, PLATE - 2, cz, pal.iron, 'forged_metal');
  }
  g.box(MID - 26, 54, 88, MID + 26, 55, 89, pal.iron, 'forged_metal');
  for (const ux of [80, 90, 100, 110, 120]) {
    g.box(ux, 48, 88, ux, 53, 88, pal.iron, 'forged_metal');
    g.box(ux - 2, 44, 88, ux + 2, 47, 89, ux % 20 === 0 ? pal.copperBright : pal.bronze, 'forged_metal');
  }

  // 4. FRONT, REAR, LEFT & RIGHT FACADES: 3-BAY ARCADE, TASTING BARS, FIREWOOD NICHES & WINDBREAKS.
  // Continuous perimeter heavy timber & stone entablature frieze at y = 86..95.
  g.box(A - 2, 86, C - 2, B + 2, 94, D_WALL + 2, pal.timber);
  g.clearBox(A + 5, 86, C + 5, B - 5, 94, D_WALL - 5);
  g.box(A - 4, 92, C - 4, B + 4, 95, D_WALL + 4, pal.trim);

  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  // FRONT FACADE (D_WALL = 128): 3-bay timber-stone arcade, diner tasting bar counters, banners & lanterns.
  for (const px of [24, 74, 126, 176]) {
    g.box(px - 4, 0, D_WALL - 2, px + 4, STAGE_Y, D_WALL + 6, pal.plinth);
    steppedPier(frontW, { center: px, base: STAGE_Y + 1, spring: 85, half: 3, stone: pal.stone, trim: pal.trim });
    // Diagonal timber knee braces flanking pier capitals.
    frontW(px - 6, 78, -1, px - 4, 85, 2, pal.timber);
    frontW(px + 4, 78, -1, px + 6, 85, 2, pal.timber);
    buildMarketLantern(frontW, px, 72, 7, pal);
  }
  // 3 wide culinary stage arches across Front bays + upper clerestory glass transoms (3 glassPanes).
  for (const [u0, u1, center] of [[30, 68, 49], [80, 120, 100], [132, 170, 151]]) {
    archRing(frontW, {
      center,
      spring: 68,
      radius: Math.floor((u1 - u0) / 2),
      thickness: 4,
      depth: 5,
      stone: pal.brick,
      joint: pal.trim,
      key: pal.gold,
    });
    // Hanging warm night-market lantern in each bay center.
    frontW(center, 74, 1, center, 84, 2, pal.iron, 'forged_metal');
    frontW(center - 2, 68, 0, center + 2, 73, 3, pal.lamp, 'emissive_lamp');
    // Upper clerestory transom glass pane above arch springline.
    pushPane(rawPanes, center, 81, D_WALL - 1, (u1 - u0 - 8) * VS, 10 * VS, 0, 0xc8e0e8);
  }

  // Left & Right Front Bays: Grounded Stone Diner Tasting Bar Counters (食客品鉴石吧台) & Stools.
  for (const [bx0, bx1] of [[30, 68], [132, 170]]) {
    g.box(bx0, 0, D_WALL - 3, bx1, STAGE_Y + 12, D_WALL + 4, pal.stone);
    g.box(bx0 - 1, STAGE_Y + 13, D_WALL - 5, bx1 + 1, STAGE_Y + 15, D_WALL + 6, pal.timberLight);
    for (let sx = bx0 + 5; sx <= bx1 - 5; sx += 11) {
      g.box(sx - 2, 0, D_WALL + 8, sx + 2, GRADE + 7, D_WALL + 12, pal.plinth);
      g.box(sx - 3, GRADE + 8, D_WALL + 7, sx + 3, GRADE + 9, D_WALL + 13, pal.timber);
    }
  }

  // 6 Front Food-Festival Pennants & Draped Market Awnings + 2 Side Banners (8 clothParts >= 6).
  const frontCloths = [
    [38, 66, D_WALL + 8, 0.95, 1.35, 0xc93b2b],
    [60, 66, D_WALL + 8, 0.95, 1.35, 0xe0a22d],
    [88, 70, D_WALL + 8, 0.85, 1.55, 0x2f7d7a],
    [112, 70, D_WALL + 8, 0.85, 1.55, 0xc93b2b],
    [140, 66, D_WALL + 8, 0.95, 1.35, 0xe0a22d],
    [162, 66, D_WALL + 8, 0.95, 1.35, 0x2f7d7a],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of frontCloths) {
    frontW(tx - 5, ty + 9, 2, tx + 5, ty + 10, 8, pal.iron, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.065);
  }

  // REAR FACADE (C = 20): Twin Brick Oven Wall, Stepped Piers, Firewood Arch Niches & Spice Rack.
  for (const px of [24, 52, 100, 148, 176]) {
    g.box(px - 3, 0, C - 5, px + 3, STAGE_Y, C - 1, pal.plinth);
    steppedPier(rearW, { center: px, base: STAGE_Y + 1, spring: 85, half: 3, stone: pal.stone, trim: pal.trim });
    buildMarketLantern(rearW, px, 72, 6, pal);
  }
  // Firewood storage arched niches on outer rear flanks (x = 30..46 and x = 154..170) stacked with logs.
  for (const [nx0, nx1] of [[30, 46], [154, 170]]) {
    const nMid = Math.round((nx0 + nx1) / 2);
    g.clearBox(nx0, STAGE_Y + 2, C - 2, nx1, STAGE_Y + 24, C + 4);
    archRing(rearW, { center: nMid, spring: STAGE_Y + 18, radius: 8, thickness: 3, depth: 4, stone: pal.brick, joint: pal.trim, key: pal.stoneDark });
    for (let ly = STAGE_Y + 3; ly <= STAGE_Y + 17; ly += 3) {
      g.box(nx0 + 1, ly, C + 1, nx1 - 1, ly + 1, C + 3, ly % 2 === 0 ? pal.timber : pal.timberLight);
    }
    // Upper rear clerestory glass window above firewood niche.
    g.clearBox(nx0, 62, C - 2, nx1, 80, C + 7);
    rearW(nx0 - 1, 60, -1, nx1 + 1, 61, 3, pal.trim);
    rearW(nMid, 62, -1, nMid, 80, 0, pal.timber);
    pushPane(rawPanes, nMid, 71, C + 1, (nx1 - nx0) * VS, 18 * VS, 0, 0xc8e0e8);
  }
  // Central Rear Spice & Amphora Rack Alcove (x = 88..112) + Upper Clerestory Glass Pane.
  g.clearBox(90, STAGE_Y + 4, C - 2, 110, STAGE_Y + 32, C + 4);
  archRing(rearW, { center: MID, spring: STAGE_Y + 24, radius: 10, thickness: 3, depth: 4, stone: pal.trim, joint: pal.stoneDark, key: pal.gold });
  for (const sy of [STAGE_Y + 8, STAGE_Y + 16, STAGE_Y + 24]) {
    g.box(91, sy, C + 1, 109, sy + 1, C + 4, pal.timber);
    g.box(93, sy + 2, C + 2, 96, sy + 5, C + 3, pal.spiceRed);
    g.box(98, sy + 2, C + 2, 102, sy + 5, C + 3, pal.spiceGold);
    g.box(104, sy + 2, C + 2, 107, sy + 5, C + 3, pal.spiceHerb);
  }
  g.clearBox(90, 62, C - 2, 110, 80, C + 7);
  rearW(MID, 62, -1, MID, 80, 0, pal.timber);
  pushPane(rawPanes, MID, 71, C + 1, 20 * VS, 18 * VS, 0, 0xc8e0e8);

  // LEFT (A = 18) & RIGHT (B = 182): Open Arched Side Entrances, Timber Braces & Glass Windbreak Screens.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [24, 56, 92, 124]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, STAGE_Y, pz + 3, pal.plinth);
      steppedPier(wf, { center: pz, base: STAGE_Y + 1, spring: 85, half: 3, stone: pal.stone, trim: pal.trim });
      wf(pz - 5, 78, -1, pz - 3, 85, 2, pal.timber);
      wf(pz + 3, 78, -1, pz + 5, 85, 2, pal.timber);
      buildMarketLantern(wf, pz, 72, 6, pal);
    }
    // Center bay (z = 62..86): Open arched side entrance to the culinary stage + upper clerestory pane.
    archRing(wf, { center: ZMID, spring: 68, radius: 12, thickness: 4, depth: 5, stone: pal.brick, joint: pal.trim, key: pal.gold });
    pushPane(rawPanes, plane - sign, 81, ZMID, 18 * VS, 10 * VS, Math.PI / 2, 0xc8e0e8);
    // Side festival banner on entrance flank (2 side clothParts -> 8 total).
    wf(ZMID - 4, 72, 2, ZMID + 4, 73, 8, pal.iron, 'forged_metal');
    pushCloth(rawCloths, plane + sign * 8, 60, ZMID, 0.85, 1.5, 0xc93b2b, 0.06);

    // Flanking bays (z = 30..50 and z = 98..118): Tall Glass Windbreak Screens (2 + 2 = 4 per side -> +10 panes total).
    for (const [u0, u1] of [[30, 50], [98, 118]]) {
      const uMid = Math.round((u0 + u1) / 2);
      addWindbreakScreen(g, face, plane, wf, u0, u1, STAGE_Y + 11, 66, pal, rawPanes, pushPane);
      archRing(wf, { center: uMid, spring: 70, radius: 10, thickness: 3, depth: 4, stone: pal.trim, joint: pal.stoneDark, key: pal.bronze });
      pushPane(rawPanes, plane - sign, 77, uMid, 16 * VS, 10 * VS, Math.PI / 2, 0xc8e0e8);
    }
  }

  // 5. VENTILATED DOUBLE-EAVE TIMBER-SHINGLE ROOF & CLERESTORY MONITOR (y = 95..164).
  const halfSpanZ = (D_WALL - C) / 2 + 8;
  // Lower sweeping timber-shingle roof skirt (y = 95..124).
  for (let y = PLATE + 1; y <= 124; y++) {
    const t = (y - (PLATE + 1)) / 29;
    const rx = Math.round(((B - A) / 2 + 8) * (1 - t * 0.25));
    const rz = Math.round(halfSpanZ * (1 - t * 0.56));
    const x0 = MID - rx;
    const x1 = MID + rx;
    const z0 = ZMID - rz;
    const z1 = ZMID + rz;
    const col = (y % 4 === 0) ? pal.shingleAlt : pal.shingle;
    g.box(x0, y, z0, x1, y, z1, col);
    if (rx > 8 && rz > 6) {
      g.clearBox(x0 + 4, y, z0 + 4, x1 - 4, y, z1 - 4);
    }
  }
  // Clear twin chimney flues through roof slope so chimneys stay 100% open & intact!
  for (const ox of [70, 130]) {
    g.clearBox(ox - 4, STAGE_Y + 14, C + 6, ox + 4, 186, C + 14);
  }

  // Ventilated Clerestory Monitor Lantern (y = 125..139) with 4 glass skylight panes (+4 = 20 glassPanes).
  const mRx = 58;
  const mRz = 26;
  for (let x = MID - mRx; x <= MID + mRx; x += 14) {
    g.box(x - 1, 125, ZMID - mRz, x + 1, 140, ZMID - mRz + 2, pal.timber);
    g.box(x - 1, 125, ZMID + mRz - 2, x + 1, 140, ZMID + mRz, pal.timber);
  }
  for (const z of [ZMID - mRz, ZMID + mRz]) {
    g.box(MID - mRx, 125, z - 1, MID + mRx, 127, z + 1, pal.trim);
    g.box(MID - mRx, 138, z - 1, MID + mRx, 140, z + 1, pal.trim);
  }
  pushPane(rawPanes, MID - 26, 132, ZMID + mRz - 1, 3.0, 0.75, 0, 0xd4eaf0);
  pushPane(rawPanes, MID + 26, 132, ZMID + mRz - 1, 3.0, 0.75, 0, 0xd4eaf0);
  pushPane(rawPanes, MID - 26, 132, ZMID - mRz + 1, 3.0, 0.75, 0, 0xd4eaf0);
  pushPane(rawPanes, MID + 26, 132, ZMID - mRz + 1, 3.0, 0.75, 0, 0xd4eaf0);

  // Upper Double-Eave Timber-Shingle Cap Roof (y = 140..164) with copper ridge cresting.
  for (let y = 140; y <= 162; y++) {
    const t = (y - 140) / 22;
    const rx = Math.round((mRx + 7) * (1 - t * 0.28));
    const rz = Math.round((mRz + 7) * (1 - t * 0.92));
    const col = (y % 4 === 0) ? pal.shingleAlt : pal.shingle;
    g.box(MID - rx, y, ZMID - rz, MID + rx, y, ZMID + rz, col);
    if (rx > 5 && rz > 3 && y < 160) {
      g.clearBox(MID - rx + 3, y, ZMID - rz + 3, MID + rx - 3, y, ZMID + rz - 3);
    }
  }
  g.box(MID - 46, 162, ZMID - 2, MID + 46, 165, ZMID + 2, pal.copperBright, 'forged_metal');

  // Re-ensure central copper exhaust flue and twin brick chimney flues are cleanly open to sky.
  g.clearBox(MID - 4, 58, 73, MID + 4, 138, 81);
  for (const ox of [70, 130]) {
    g.clearBox(ox - 4, STAGE_Y + 14, C + 6, ox + 4, 186, C + 14);
  }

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
    hollowChimneyFlues: [
      { id: 'west_brick_oven_flue', topY: (184 - GRADE) * VS, hollow: true },
      { id: 'east_brick_oven_flue', topY: (184 - GRADE) * VS, hollow: true },
      { id: 'central_copper_hood_flue', topY: (138 - GRADE) * VS, hollow: true },
    ],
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

  // Shift generated vertex buffers and bounds by -GRADE/16 (-0.875m) so grade sits at y = 0.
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
