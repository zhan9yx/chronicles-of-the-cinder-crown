/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/la14_frontline_command_camp.js
 * Session 4 LA14 Batch A - c8_war_frontline_command_camp (前线帅帐营, 战地军事指挥大帐与木石防壁).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * warfront tamped-stone bastion base, perimeter defensive stakes, guy-rope anchor posts, and
 * twin-pillar command portico grounded to gy = 0, semi-permanent timber-stone dwarf walls with
 * soaring striped double-pitched military canvas roof, sculpted Legion eagle-and-shield portico
 * crest, exterior shield/quiver racks and dispatch bell frame, 18 framed windbreak glass panes,
 * 12 fluttering legion banners and tent drapes, warm camp brazier lantern posts (zero static
 * voxel flames), and a spacious walkable command interior with central tactical sand-table.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_frontline_command_camp';

const VS = 1 / 16;
const W = 204;
const H = 180;
const D = 156;

const A = 20;
const B = 184;
const C = 22;
const D_WALL = 132;
const MID = 102;
const ZMID = 77;
const GRADE = 14;
const DECK_Y = 18;
const PLATE = 88;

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
  shortName: 'frontline_command_camp',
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
  storyHeightsMeters: Object.freeze([(PLATE - DECK_Y) * VS]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: (DECK_Y - GRADE) * VS,
    z: (D_WALL - ZMID) * VS,
    widthMeters: 26 * VS,
    heightMeters: 44 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'frontline_command_headquarters_hall',
      name: '前线帅帐指挥大帐内厅',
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

function carveCampWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, addShieldRack = false) {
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

  // Heavy timber windbreak frame & iron corner brackets.
  wf(u0 - 2, v0 - 3, -1, u1 + 2, v0 - 1, 4, pal.timber);
  wf(u0 - 2, v1 + 1, -1, u1 + 2, v1 + 3, 4, pal.timber);
  wf(u0 - 2, v0, -1, u0 - 1, v1, 3, pal.timber);
  wf(u1 + 1, v0, -1, u1 + 2, v1, 3, pal.timber);
  const vMid = Math.round((v0 + v1) / 2);
  wf(uMid, v0, -2, uMid, v1, 0, pal.timber);
  wf(u0, vMid, -2, u1, vMid, 0, pal.iron, 'forged_metal');

  // Optional exterior hanging legion shield & quiver rack on lower bastion wall below window.
  if (addShieldRack) {
    wf(uMid - 4, v0 - 16, 2, uMid + 4, v0 - 6, 4, pal.crimson);
    wf(uMid - 3, v0 - 15, 4, uMid + 3, v0 - 7, 4, pal.gold, 'forged_metal');
    wf(uMid - 1, v0 - 13, 5, uMid + 1, v0 - 9, 5, pal.crimson);
    // Quiver & spear bracket beside shield.
    wf(u0 + 1, v0 - 17, 2, u0 + 3, v0 - 7, 4, pal.leather);
    wf(u1 - 3, v0 - 17, 2, u1 - 1, v0 - 7, 4, pal.leather);
  }

  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (v1 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, (v0 + v1) / 2, uMid, spanW, spanH, Math.PI / 2, 0xc2d8e0);
  } else {
    pushPane(panes, uMid, (v0 + v1) / 2, depthPlane, spanW, spanH, 0, 0xc2d8e0);
  }
}

function buildBrazierLanternPost(g, gx, gz, pal) {
  // Grounded stone & iron brazier lantern post (emissive_lamp beacon, ZERO static voxel flames!).
  g.box(gx - 2, 0, gz - 2, gx + 2, GRADE + 6, gz + 2, pal.plinth);
  g.box(gx - 1, GRADE + 7, gz - 1, gx + 1, 56, gz + 1, pal.iron, 'forged_metal');
  g.box(gx - 3, 55, gz - 3, gx + 3, 57, gz + 3, pal.iron, 'forged_metal');
  g.box(gx - 2, 58, gz - 2, gx + 2, 63, gz + 2, pal.lamp, 'emissive_lamp');
  g.box(gx - 3, 64, gz - 3, gx + 3, 65, gz + 3, pal.bronze, 'forged_metal');
}

function addGuyRopeStake(g, face, plane, u, pal) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stakeDist = 11;
  // Grounded timber stake + stone wedge at gy = 0..22.
  if (isSide) {
    const sx = plane + sign * stakeDist;
    g.box(sx - 1, 0, u - 1, sx + 1, 22, u + 1, pal.timber);
    g.box(sx - 2, 0, u - 2, sx + 2, GRADE + 1, u + 2, pal.plinth);
    // Diagonal taut guy-rope line rising to eave plate.
    for (let s = 1; s <= 10; s++) {
      const rx = plane + sign * Math.round(stakeDist - s * 0.9);
      const ry = 20 + Math.round(s * 6.6);
      g.set(rx, ry, u, pal.rope);
    }
  } else {
    const sz = plane + sign * stakeDist;
    g.box(u - 1, 0, sz - 1, u + 1, 22, sz + 1, pal.timber);
    g.box(u - 2, 0, sz - 2, u + 2, GRADE + 1, sz + 2, pal.plinth);
    for (let s = 1; s <= 10; s++) {
      const rz = plane + sign * Math.round(stakeDist - s * 0.9);
      const ry = 20 + Math.round(s * 6.6);
      g.set(u, ry, rz, pal.rope);
    }
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x69635b,
    stone: paint('ashlar', 0xa69e90),
    stoneDark: paint('ashlar', 0x7d766b),
    trim: 0xd1c7b6,
    canvasCream: paint('plaster', 0xe6dac4),
    canvasStripe: paint('plaster', 0x8f292c),
    crimson: 0x94272c,
    timber: 0x4f3522,
    timberLight: 0x7a5538,
    parquetA: 0x8c613e,
    parquetB: 0x6e4a2d,
    sandTerrain: 0xc9b082,
    sandRidge: 0x998055,
    leather: 0x6e3f24,
    rope: 0xb8a37d,
    iron: 0x2c3036,
    bronze: 0x947038,
    gold: 0xdcb24c,
    lamp: 0xffd97d,
  };
  const PAL_MAT = new Map([
    [pal.plinth, 'ashlar'],
    [pal.stone, 'ashlar'],
    [pal.stoneDark, 'ashlar'],
    [pal.trim, 'ashlar'],
    [pal.canvasCream, 'fabric'],
    [pal.canvasStripe, 'fabric'],
    [pal.crimson, 'fabric'],
    [pal.timber, 'timber'],
    [pal.timberLight, 'timber'],
    [pal.parquetA, 'timber'],
    [pal.parquetB, 'timber'],
    [pal.sandTerrain, 'sand'],
    [pal.sandRidge, 'sand'],
    [pal.leather, 'fabric'],
    [pal.rope, 'fabric'],
    [pal.iron, 'forged_metal'],
    [pal.bronze, 'brass'],
    [pal.gold, 'brass'],
    [pal.lamp, 'emissive_lamp'],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, key) =>
    _origBox(x0, y0, z0, x1, y1, z1, color, key ?? PAL_MAT.get(color) ?? 'timber');
  const _origSet = g.set.bind(g);
  g.set = (x, y, z, color, key) =>
    _origSet(x, y, z, color, key ?? PAL_MAT.get(color) ?? 'timber');

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.065) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
  };

  // 1. SOLID WARFRONT TAMPED-STONE COMMAND PLATFORM GROUNDED 100% TO gy = 0.
  g.box(A - 4, 0, C - 4, B + 4, DECK_Y - 1, D_WALL + 4, pal.plinth);
  g.box(A - 3, DECK_Y - 1, C - 3, B + 3, DECK_Y, D_WALL + 3, pal.trim);

  // Corner Defensive Palisade / Cheval-de-Frise Stone Footings & Timber Stakes grounded to gy = 0.
  for (const [cx, cz] of [[A - 9, C - 9], [B + 9, C - 9], [A - 9, D_WALL + 9], [B + 9, D_WALL + 9]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 3, cz + 3, pal.plinth);
    g.box(cx - 1, GRADE + 4, cz - 1, cx + 1, 34, cz + 1, pal.timber);
    g.box(cx - 4, GRADE + 5, cz, cx + 4, GRADE + 7, cz, pal.timberLight);
    g.box(cx, GRADE + 5, cz - 4, cx, GRADE + 7, cz + 4, pal.timberLight);
  }

  // 2. SEMI-PERMANENT TIMBER-STONE BASTION DWARF WALLS (y = 19..44) + CANVAS PAVILION WALLS (y = 45..88).
  g.box(A, DECK_Y + 1, C, B, 44, D_WALL, pal.stone);
  g.box(A, 45, C, B, PLATE, D_WALL, pal.canvasCream);
  g.clearBox(A + 5, DECK_Y + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Molded timber & iron wall cap beam at y = 44 and heavy eave beam at PLATE.
  g.box(A - 2, 43, C - 2, B + 2, 45, D_WALL + 2, pal.timber);
  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.timber);
  g.box(A - 5, PLATE + 1, C - 5, B + 5, PLATE + 2, D_WALL + 5, pal.crimson);

  // 3. WALKABLE COMMAND INTERIOR: Parquet Floor, Central Tactical Sand-Table, Weapon Racks & Dispatch Desks.
  for (let x = A + 5; x <= B - 5; x += 6) {
    for (let z = C + 5; z <= D_WALL - 5; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? pal.parquetA : pal.parquetB;
      g.box(x, DECK_Y, z, Math.min(B - 5, x + 5), DECK_Y, Math.min(D_WALL - 5, z + 5), col);
    }
  }
  // 4 Heavy Interior Timber Tent-Ridge Pillars grounded solid to gy = 0.
  for (const [cx, cz] of [[60, 50], [144, 50], [60, 104], [144, 104]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, DECK_Y + 4, cz + 3, pal.plinth);
    g.box(cx - 2, DECK_Y + 5, cz - 2, cx + 2, 134, cz + 2, pal.timber);
    g.box(cx - 3, 84, cz - 3, cx + 3, 86, cz + 3, pal.iron, 'forged_metal');
  }

  // Central Elevated Tactical Sand-Table (中央沙盘战术桌, x = 84..120, z = 64..90) with clear surrounding walkways.
  g.box(84, DECK_Y + 1, 64, 120, DECK_Y + 13, 90, pal.timber);
  g.box(86, DECK_Y + 14, 66, 118, DECK_Y + 15, 88, pal.sandTerrain);
  // Sculpted sand terrain ridges & miniature crimson/gold legion troop markers.
  g.box(92, DECK_Y + 16, 70, 102, DECK_Y + 17, 78, pal.sandRidge);
  g.box(106, DECK_Y + 16, 76, 114, DECK_Y + 17, 84, pal.sandRidge);
  g.set(96, DECK_Y + 18, 74, pal.crimson);
  g.set(110, DECK_Y + 18, 80, pal.gold, 'forged_metal');
  g.set(90, DECK_Y + 16, 82, pal.gold, 'forged_metal');

  // West Flank: Legion Weapon & Shield Racks (兵器架).
  g.box(30, DECK_Y + 1, 56, 36, DECK_Y + 26, 98, pal.timber);
  for (const wz of [62, 72, 82, 92]) {
    g.box(34, DECK_Y + 6, wz, 35, DECK_Y + 24, wz, pal.iron, 'forged_metal');
    g.box(36, DECK_Y + 12, wz - 2, 37, DECK_Y + 20, wz + 2, pal.crimson);
  }
  // East Flank: Military Dispatch & Ledger Desks (军令文书案几) with warm desk lanterns.
  g.box(160, DECK_Y + 1, 56, 174, DECK_Y + 13, 98, pal.timber);
  g.box(162, DECK_Y + 14, 62, 170, DECK_Y + 15, 76, pal.canvasCream);
  g.box(164, DECK_Y + 14, 84, 168, DECK_Y + 18, 88, pal.lamp, 'emissive_lamp');

  // 4. FRONT FACADE (D_WALL = 132): Twin-Pillar Command Portico, Eagle-Shield Relief, Brazier Posts & 6 Banners.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const px of [26, 58, 84, 120, 146, 178]) {
    g.box(px - 3, 0, D_WALL + 1, px + 3, DECK_Y, D_WALL + 5, pal.plinth);
    steppedPier(frontW, { center: px, base: DECK_Y + 1, spring: 86, half: 3, stone: pal.stone, trim: pal.timber });
    if (px === 26 || px === 178) {
      addGuyRopeStake(g, 'front', D_WALL, px, pal);
    }
  }

  // Front Commanding Entrance Opening (x = 89..115, y = 19..64) + Grounded Twin-Pillar Portico & Steps.
  g.clearBox(89, DECK_Y + 1, D_WALL - 6, 115, 64, D_WALL + 4);
  archRing(frontW, {
    center: MID,
    spring: 51,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: pal.timber,
    joint: pal.trim,
    key: pal.gold,
  });
  // Grounded portico platform & steps (x = 78..126, z = D_WALL+1..D_WALL+16).
  g.box(78, 0, D_WALL + 1, 126, DECK_Y, D_WALL + 13, pal.plinth);
  g.box(80, DECK_Y - 1, D_WALL + 1, 124, DECK_Y, D_WALL + 12, pal.trim);
  g.box(84, 0, D_WALL + 13, 120, GRADE, D_WALL + 17, pal.plinth);
  // Heavy twin portico pillars rising to sculpted Legion Eagle-and-Shield Pediment Crest!
  for (const cx of [82, 122]) {
    g.box(cx - 3, 0, D_WALL + 8, cx + 3, DECK_Y + 5, D_WALL + 13, pal.plinth);
    g.box(cx - 2, DECK_Y + 6, D_WALL + 9, cx + 2, 78, D_WALL + 12, pal.timber);
    g.box(cx - 3, 74, D_WALL + 8, cx + 3, 77, D_WALL + 13, pal.iron, 'forged_metal');
  }
  // Portico Overhead Timber Crossbeam & Crimson-Gold Legion Eagle & Shield Relief Crest (军团鹰盾浮雕)!
  g.box(78, 78, D_WALL + 1, 126, 84, D_WALL + 14, pal.timber);
  g.box(84, 85, D_WALL + 9, 120, 98, D_WALL + 14, pal.timber);
  g.box(92, 82, D_WALL + 14, 112, 96, D_WALL + 15, pal.crimson);
  // Gilt-bronze spread-wing Legion Eagle sculpted on the crimson command shield!
  g.box(MID - 2, 84, D_WALL + 16, MID + 2, 95, D_WALL + 16, pal.gold, 'forged_metal');
  g.box(MID - 10, 89, D_WALL + 16, MID + 10, 93, D_WALL + 16, pal.gold, 'forged_metal');
  g.box(MID - 12, 91, D_WALL + 16, MID - 8, 95, D_WALL + 16, pal.gold, 'forged_metal');
  g.box(MID + 8, 91, D_WALL + 16, MID + 12, 95, D_WALL + 16, pal.gold, 'forged_metal');

  // Front Flanking Brazier Lantern Posts grounded to gy = 0 (emissive_lamp, zero fake fire).
  buildBrazierLanternPost(g, 72, D_WALL + 14, pal);
  buildBrazierLanternPost(g, 132, D_WALL + 14, pal);

  // 4 Front Framed Windbreak Glass Pavilion Windows + Exterior Shield/Quiver Racks.
  for (const [u0, u1] of [[32, 52], [62, 78], [126, 142], [152, 172]]) {
    carveCampWindow(g, 'front', D_WALL, u0, u1, 48, 76, pal, rawPanes, pushPane, true);
  }

  // 6 Front Fluttering Legion Command Banners & Tent Entrance Drapes (clothParts).
  const frontBanners = [
    [42, 74, D_WALL + 8, 0.85, 1.85, 0x94272c],
    [70, 74, D_WALL + 8, 0.78, 1.75, 0xd4a438],
    [82, 70, D_WALL + 14, 0.82, 2.05, 0x94272c],
    [122, 70, D_WALL + 14, 0.82, 2.05, 0x94272c],
    [134, 74, D_WALL + 8, 0.78, 1.75, 0xd4a438],
    [162, 74, D_WALL + 8, 0.85, 1.85, 0x94272c],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of frontBanners) {
    frontW(tx - 4, ty + 12, 2, tx + 4, ty + 13, tz - D_WALL, pal.iron, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.065);
  }

  // 5. REAR FACADE (C = 22): Courier Postern Arch, Stepped Piers, Dispatch Signal Bell Frame & 4 Windows.
  for (const px of [26, 58, 84, 120, 146, 178]) {
    g.box(px - 3, 0, C - 5, px + 3, DECK_Y, C - 1, pal.plinth);
    steppedPier(rearW, { center: px, base: DECK_Y + 1, spring: 86, half: 3, stone: pal.stone, trim: pal.timber });
    if (px === 26 || px === 178) {
      addGuyRopeStake(g, 'rear', C, px, pal);
    }
  }
  g.clearBox(90, DECK_Y + 1, C - 4, 114, 56, C + 6);
  archRing(rearW, { center: MID, spring: 44, radius: 12, thickness: 4, depth: 5, stone: pal.timber, joint: pal.trim, key: pal.bronze });
  g.box(86, 0, C - 8, 118, DECK_Y, C - 1, pal.plinth);
  // Exterior Dispatch Signal Bell Frame (通讯传令钟架) beside Rear Courier Entrance (x = 70..80, z = C-10).
  g.box(68, 0, C - 11, 80, DECK_Y, C - 6, pal.plinth);
  g.box(69, DECK_Y + 1, C - 9, 71, 56, C - 7, pal.timber);
  g.box(77, DECK_Y + 1, C - 9, 79, 56, C - 7, pal.timber);
  g.box(68, 55, C - 10, 80, 58, C - 6, pal.timber);
  g.box(73, 47, C - 9, 75, 54, C - 7, pal.bronze, 'forged_metal');
  g.box(72, 44, C - 10, 76, 47, C - 6, pal.gold, 'forged_metal');

  buildBrazierLanternPost(g, 130, C - 10, pal);

  for (const [u0, u1] of [[32, 52], [62, 78], [126, 142], [152, 172]]) {
    carveCampWindow(g, 'rear', C, u0, u1, 48, 76, pal, rawPanes, pushPane, true);
  }
  // 2 Rear Legion Banners (+2 = 8 clothParts).
  for (const [tx, tcol] of [[84, 0x94272c], [120, 0x2a4569]]) {
    rearW(tx - 4, 82, 2, tx + 4, 83, 8, pal.iron, 'forged_metal');
    pushCloth(rawCloths, tx, 70, C - 8, 0.8, 1.8, tcol, 0.06);
  }

  // 6. LEFT (A = 20) & RIGHT (B = 184): Stepped Piers, Guy-Rope Stakes, 6 Glass Windows & 4 Side Banners.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [28, 60, 94, 126]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, DECK_Y, pz + 3, pal.plinth);
      steppedPier(wf, { center: pz, base: DECK_Y + 1, spring: 86, half: 3, stone: pal.stone, trim: pal.timber });
      if (pz === 60 || pz === 94) {
        addGuyRopeStake(g, face, plane, pz, pal);
      }
    }
    buildBrazierLanternPost(g, plane + sign * 11, ZMID, pal);
    for (const [u0, u1] of [[34, 54], [66, 88], [100, 120]]) {
      carveCampWindow(g, face, plane, u0, u1, 48, 76, pal, rawPanes, pushPane, true);
    }
    // 2 Side Legion War-Banners per side (+4 = 12 clothParts >= 10).
    for (const [bz, col] of [[60, 0x94272c], [94, 0xd4a438]]) {
      wf(bz - 3, 82, 2, bz + 3, 83, 8, pal.iron, 'forged_metal');
      pushCloth(rawCloths, plane + sign * 8, 70, bz, 0.78, 1.8, col, 0.065);
    }
  }

  // 7. SOARING DOUBLE-PITCHED STRIPED MILITARY CANVAS PAVILION ROOF + SKYLIGHT MONITOR (y = 89..176).
  const halfSpanZ = (D_WALL - C) / 2 + 8;
  for (let z = C - 8; z <= D_WALL + 8; z++) {
    const dz = Math.abs(z - ZMID);
    const t = dz / halfSpanZ;
    // Graceful concave-swept military canvas pavilion slope.
    const roofY = PLATE + 2 + Math.round(Math.pow(1 - t, 1.2) * 56);
    for (let x = A - 6; x <= B + 6; x++) {
      const isStripe = Math.floor((x - A) / 10) % 2 === 0;
      const col = isStripe ? pal.canvasCream : pal.canvasStripe;
      g.box(x, roofY - 2, z, x, roofY, z, col);
    }
    if (z >= C && z <= D_WALL && roofY > PLATE + 2) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 2, z, pal.canvasCream);
      g.box(B - 4, PLATE + 1, z, B, roofY - 2, z, pal.canvasCream);
    }
  }

  // Raised Command Skylight Ridge Monitor (y = 142..160) with 4 skylight glass panes (+4 = 18 glassPanes >= 14).
  g.box(56, 142, ZMID - 9, 148, 154, ZMID + 9, pal.timber);
  g.clearBox(60, 144, ZMID - 7, 144, 152, ZMID + 7);
  for (let x = 62; x <= 142; x += 16) {
    g.box(x, 144, ZMID - 9, x + 2, 153, ZMID - 8, pal.timber);
    g.box(x, 144, ZMID + 8, x + 2, 153, ZMID + 9, pal.timber);
  }
  pushPane(rawPanes, MID - 22, 148, ZMID + 8, 2.5, 0.55, 0, 0xd4e8f0);
  pushPane(rawPanes, MID + 22, 148, ZMID + 8, 2.5, 0.55, 0, 0xd4e8f0);
  pushPane(rawPanes, MID - 22, 148, ZMID - 8, 2.5, 0.55, 0, 0xd4e8f0);
  pushPane(rawPanes, MID + 22, 148, ZMID - 8, 2.5, 0.55, 0, 0xd4e8f0);
  for (let dz = -11; dz <= 11; dz++) {
    const ry = 154 + Math.round((1 - Math.abs(dz) / 11) * 7);
    g.box(54, ry - 1, ZMID + dz, 150, ry, ZMID + dz, pal.crimson);
  }
  g.box(52, 161, ZMID - 1, 152, 163, ZMID + 1, pal.gold, 'forged_metal');

  // Twin Soaring Gilt-Spearhead Legion Command Ridge Masts (x = 58 and x = 146, y = 162..177).
  for (const mx of [58, 146]) {
    g.box(mx - 1, 162, ZMID - 1, mx + 1, 173, ZMID + 1, pal.timber);
    g.box(mx - 1, 174, ZMID - 1, mx + 1, 177, ZMID + 1, pal.gold, 'forged_metal');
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
    rotation: [0, p.rotY, 0],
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
    mastHeightMeters: (177 - GRADE) * VS,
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.125,10.25,8.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.85,"hz":3.55,"floorY":0,"ceiling":8.7125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":5.1563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":4.2563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":5.1563},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.0856,"y":1.15,"z":0.1712},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0856,"y":1.15,"z":-0.5288},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0856,"y":1.15,"z":0.1712},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2666,"y":0.25,"z":-0.0931},"yaw":3.1416},"contactLocal":{"position":{"x":1.2666,"y":0.25,"z":-0.7931},"yaw":3.1416},"exitLocal":{"position":{"x":1.2666,"y":0.25,"z":-0.0931},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,4.2563]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.0856,1.15,-0.5288]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2666,0.25,-0.7931],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]}]});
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
