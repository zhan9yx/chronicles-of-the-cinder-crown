import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_fpt_blueprint_model_wharf';

const VS = 1 / 16;
const GRADE = 14;

const W = 192;
const H = 188;
const D = 224;

const A = 24;
const B = 168;
const C = 28;
const D_WALL = 196;
const MID_X = 96;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 70; // 14 + 28 steps * 2 = 70
const PLATE = 122;

const PALETTE = Object.freeze({
  // semantic: stone (coastal wharf stone foundation piers)
  foundation: paint('ashlar', 0x585754),
  // semantic: ashlar (warm Freeport limestone pavilion walls)
  stone: paint('ashlar', 0xc2b9a7),
  // semantic: ashlar (alternate limestone ashlar courses)
  stoneAlt: paint('ashlar', 0xb1a795),
  // semantic: ashlar (carved pale limestone cornices & quoins)
  trim: paint('ashlar', 0xddd4c1),
  // semantic: stone (salt-weathered plinth trim stone)
  darkStone: paint('ashlar', 0x736d64),
  // semantic: stone (mortar joint accent)
  joint: paint('ashlar', 0x898174),
  // semantic: timber (seasoned oak wharf deck & veranda)
  woodOak: paint('timber', 0x875c36),
  // semantic: timber (tarred dark oak eaves & mullions)
  woodDark: paint('timber', 0x533720),
  // semantic: forged_metal (forged-iron hoist chain & brackets)
  iron: paint('metal', 0x2e3237),
  // semantic: tile (verdigris copper maritime pavilion roof)
  copper: paint('tile', 0x458276),
  // semantic: tile (deep verdigris copper ridges & downspouts)
  copperDark: paint('tile', 0x326158),
  // semantic: brass (gilded maritime finial & keystones)
  gold: paint('metal', 0xcfa03e),
  // semantic: fabric (naval blueprint drafting cloth & pediment accent)
  blueAccent: paint('silk', 0x2b557a),
  // semantic: emissive_rune (harbor lantern glow)
  lamp: 0xffd27d,
});

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (g.get(x, y, z)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildTallExhibitionWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, paneRecords, tint, blindInterior = false } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const totalH = straightH + archR;
  const inDepth = blindInterior ? 2 : 5;

  for (let dy = 0; dy <= totalH; dy++) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      g.clearBox(plane - outDir * inDepth, gy, centerU - span, plane + outDir, gy, centerU + span);
    } else {
      g.clearBox(centerU - span, gy, plane - outDir * inDepth, centerU + span, gy, plane + outDir);
    }
  }

  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim);
  stamp(centerU - halfW - 1, y0 - 3, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.darkStone);
  stamp(centerU + halfW - 1, y0 - 3, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.darkStone);

  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.trim);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.trim);

  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });

  const midY1 = y0 + Math.floor(straightH * 0.4);
  const midY2 = y0 + Math.floor(straightH * 0.78);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, PALETTE.woodDark);
  stamp(centerU - halfW + 1, midY1, -1, centerU + halfW - 1, midY1, -1, PALETTE.woodDark);
  stamp(centerU - halfW + 1, midY2, -1, centerU + halfW - 1, midY2, -1, PALETTE.woodDark);

  if (paneRecords && !blindInterior) {
    const paneY = y0 + (straightH + archR * 0.5) * 0.5;
    const paneP = plane - outDir * 1.5;
    paneRecords.push({
      x: isSide ? paneP : centerU,
      y: paneY,
      z: isSide ? centerU : paneP,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((straightH + archR * 0.65) * VS).toFixed(4),
      yaw: isSide ? Math.PI / 2 : 0,
      tint: tint || 0xaad2e6,
    });
  }
}

function buildDownspout(g, xCenter, zWall, outDir, y0, y1) {
  const pz = zWall + outDir * 2;
  g.box(xCenter - 2, y1 - 3, zWall + outDir, xCenter + 2, y1, pz + outDir, PALETTE.copperDark, 'metal');
  g.box(xCenter, y0 + 2, pz, xCenter + 1, y1 - 3, pz, PALETTE.copper, 'metal');
  for (let gy = y0 + 10; gy < y1 - 6; gy += 16) {
    g.box(xCenter - 1, gy, zWall + outDir, xCenter + 2, gy + 1, pz + outDir, PALETTE.iron, 'metal');
  }
  g.box(xCenter, y0, pz, xCenter + 1, y0 + 2, pz + outDir * 2, PALETTE.copperDark, 'metal');
}

function buildRearHoistBeam(g, cx, zWall, yBase) {
  const reach = 14;
  for (let i = 0; i <= reach; i++) {
    const gz = zWall - i;
    g.box(cx - 2, yBase, gz, cx + 2, yBase + 3, gz, PALETTE.woodOak);
  }
  for (let i = 0; i <= 10; i++) {
    const gz = zWall - i;
    const gy = yBase - 11 + i;
    g.box(cx - 1, gy, gz, cx + 1, gy + 1, gz, PALETTE.woodDark);
  }
  g.box(cx - 3, yBase - 14, zWall - 2, cx + 3, yBase - 10, zWall, PALETTE.trim);
  const tipZ = zWall - reach + 2;
  g.box(cx - 1, yBase - 3, tipZ - 1, cx + 1, yBase, tipZ + 1, PALETTE.iron, 'metal');
  g.box(cx, yBase - 28, tipZ, cx, yBase - 3, tipZ, PALETTE.iron, 'metal');
  g.box(cx - 1, yBase - 30, tipZ - 1, cx + 1, yBase - 28, tipZ + 1, PALETTE.gold, 'metal');
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const isLod1 = (ctx && ctx.lodLevel >= 1) || false;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Coastal Timber-and-Stone Wharf Platform & Foundation (gy = 0..14)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.foundation);
  g.box(A - 4, FLOOR1_Y - 2, D_WALL + 4, B + 4, FLOOR1_Y, D_WALL + 18, PALETTE.woodOak);
  g.box(A - 4, FLOOR1_Y - 2, C - 12, B + 4, FLOOR1_Y, C - 4, PALETTE.woodOak);
  for (const px of [24, 52, 80, 112, 140, 168]) {
    g.box(px - 3, 0, D_WALL + 11, px + 3, FLOOR1_Y - 2, D_WALL + 17, PALETTE.foundation);
    g.box(px - 2, 0, C - 11, px + 2, FLOOR1_Y - 2, C - 5, PALETTE.foundation);
  }
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const z0 = D_WALL + 18 + (4 - s) * 2;
    g.box(MID_X - 24, 0, z0, MID_X + 24, sy, z0 + 1, PALETTE.trim);
  }
  // Exterior plinth trim strictly around perimeter
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, C - 1, PALETTE.darkStone);
  g.box(A - 3, FLOOR1_Y + 1, D_WALL + 1, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.darkStone);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, A - 1, FLOOR1_Y + 5, D_WALL + 3, PALETTE.darkStone);
  g.box(B + 1, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.darkStone);

  // 2. Main 2-Story Pavilion Masonry Shell
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stone);
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stone);

  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak);

  // 3. Projecting Belt Courses, Bracketed Overhanging Eaves & Cornices
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, C - 2, A + 1, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(B - 1, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);

  g.box(A - 5, PLATE - 1, C - 4, B + 5, PLATE + 2, C + 2, PALETTE.woodDark);
  g.box(A - 5, PLATE - 1, D_WALL - 2, B + 5, PLATE + 2, D_WALL + 4, PALETTE.woodDark);
  g.box(A - 6, PLATE - 1, C - 4, A + 2, PLATE + 2, D_WALL + 4, PALETTE.woodDark);
  g.box(B - 2, PLATE - 1, C - 4, B + 6, PLATE + 2, D_WALL + 4, PALETTE.woodDark);

  for (let gz = C; gz <= D_WALL; gz += 8) {
    g.box(A - 5, PLATE - 5, gz, A - 1, PLATE - 1, gz + 2, PALETTE.woodOak);
    g.box(B + 1, PLATE - 5, gz, B + 5, PLATE - 1, gz + 2, PALETTE.woodOak);
    g.box(A - 3, FLOOR2_Y - 5, gz, A - 1, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone);
    g.box(B + 1, FLOOR2_Y - 5, gz, B + 3, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone);
  }
  for (let gx = A; gx <= B; gx += 8) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 1, D_WALL + 4, PALETTE.woodOak);
    g.box(gx, PLATE - 5, C - 4, gx + 2, PLATE - 1, C - 1, PALETTE.woodOak);
  }

  // 4. Stepped Piers & Buttresses on All 4 Facades
  for (const px of [28, 72, 120, 164]) {
    for (const st of [frontStamp, rearStamp]) {
      steppedPier(st, { center: px, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
      steppedPier(st, { center: px, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    }
  }
  for (const bz of [32, 72, 112, 152, 192]) {
    for (const st of [leftStamp, rightStamp]) {
      steppedPier(st, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
      steppedPier(st, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    }
  }

  // 5. Front Facade: Harbor Timber-and-Stone Arcade Entrance & 2nd-Story Sea-View Timber Veranda
  for (const ax of [50, 96, 142]) {
    const r = ax === 96 ? 13 : 10;
    const springY = ax === 96 ? 44 : 42;
    for (let dx = -r; dx <= r; dx++) {
      const archH = springY - FLOOR1_Y + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(ax + dx, FLOOR1_Y + 1, D_WALL - 5, ax + dx, FLOOR1_Y + archH, D_WALL + 4);
    }
    archRing(frontStamp, {
      center: ax,
      spring: springY,
      radius: r,
      thickness: 3,
      depth: 2,
      stone: PALETTE.trim,
      joint: PALETTE.joint,
      key: PALETTE.gold,
    });
    g.box(ax - r, FLOOR1_Y + 1, D_WALL - 2, ax - r + 1, springY, D_WALL - 1, PALETTE.woodDark);
    g.box(ax + r - 1, FLOOR1_Y + 1, D_WALL - 2, ax + r, springY, D_WALL - 1, PALETTE.woodDark);
  }

  const verZ1 = D_WALL + 14;
  g.box(A + 4, FLOOR2_Y - 2, D_WALL + 1, B - 4, FLOOR2_Y, verZ1, PALETTE.woodOak);
  g.box(A + 4, FLOOR2_Y - 3, verZ1 - 1, B - 4, FLOOR2_Y - 2, verZ1 + 1, PALETTE.woodDark);
  for (const bx of [32, 72, 120, 160]) {
    for (let i = 0; i <= 11; i++) {
      g.box(bx - 1, FLOOR2_Y - 14 + i, D_WALL + 1 + i, bx + 1, FLOOR2_Y - 12 + i, D_WALL + 2 + i, PALETTE.woodDark);
    }
    g.box(bx - 1, FLOOR2_Y + 1, verZ1 - 2, bx + 1, PLATE - 2, verZ1, PALETTE.woodOak);
    g.box(bx - 2, FLOOR2_Y + 1, verZ1 - 2, bx + 2, FLOOR2_Y + 4, verZ1, PALETTE.trim);
    g.box(bx - 2, PLATE - 5, verZ1 - 2, bx + 2, PLATE - 2, verZ1, PALETTE.woodDark);
  }
  g.box(A + 4, FLOOR2_Y + 12, verZ1 - 1, B - 4, FLOOR2_Y + 13, verZ1, PALETTE.woodDark);
  g.box(A + 4, FLOOR2_Y + 1, verZ1 - 1, B - 4, FLOOR2_Y + 2, verZ1, PALETTE.woodDark);
  for (let gx = A + 6; gx <= B - 6; gx += 4) {
    g.box(gx, FLOOR2_Y + 3, verZ1 - 1, gx + 1, FLOOR2_Y + 11, verZ1 - 1, PALETTE.woodOak);
  }
  for (let i = 0; i <= 14; i++) {
    const gy = PLATE - 1 - Math.floor(i * 0.35);
    g.box(A + 2, gy, D_WALL + 1 + i, B - 2, gy + 1, D_WALL + 2 + i, i % 4 === 0 ? PALETTE.copperDark : PALETTE.copper, 'metal');
  }

  for (const wx of [50, 96, 142]) {
    buildTallExhibitionWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 8,
      halfW: 7,
      straightH: 22,
      archR: 7,
      paneRecords,
      tint: 0xb0d7ea,
    });
  }

  for (const lx of [32, 72, 120, 160]) {
    g.box(lx - 1, FLOOR2_Y - 12, verZ1 - 1, lx + 1, FLOOR2_Y - 9, verZ1 + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(lx - 2, FLOOR2_Y - 8, verZ1 - 2, lx + 2, FLOOR2_Y - 8, verZ1 + 2, PALETTE.iron, 'metal');
    g.box(lx, FLOOR2_Y - 7, verZ1, lx, FLOOR2_Y - 3, verZ1, PALETTE.iron, 'metal');
  }
  for (const [bx, tint] of [[32, 0x224c78], [72, 0xb8892c], [120, 0xb8892c], [160, 0x224c78]]) {
    const bz = verZ1 + 4;
    g.box(bx, PLATE - 6, verZ1, bx, PLATE - 5, bz, PALETTE.iron, 'metal');
    g.box(bx, PLATE - 5, bz + 1, bx, PLATE - 5, bz + 1, PALETTE.gold, 'metal');
    bannerRecords.push({
      x: bx,
      y: PLATE - 18,
      z: bz,
      w: +(10 * VS).toFixed(4),
      h: +(24 * VS).toFixed(4),
      tint,
    });
  }

  // 6. Rear Facade: Wide Timber Model Loading Door, Hoist Beam, Buttresses & Downspouts
  for (let dx = -16; dx <= 16; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 256 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 4, MID_X + dx, FLOOR1_Y + archH, C + 5);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: 16,
    thickness: 3,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });
  g.box(MID_X - 16, FLOOR1_Y + 1, C + 1, MID_X - 14, FLOOR1_Y + 28, C + 3, PALETTE.woodDark);
  g.box(MID_X + 14, FLOOR1_Y + 1, C + 1, MID_X + 16, FLOOR1_Y + 28, C + 3, PALETTE.woodDark);

  for (const wx of [48, 144]) {
    buildTallExhibitionWindow(g, {
      face: 'rear', plane: C, centerU: wx, y0: FLOOR1_Y + 10, halfW: 6, straightH: 22, archR: 6, paneRecords, tint: 0xaad2e6,
    });
    buildTallExhibitionWindow(g, {
      face: 'rear', plane: C, centerU: wx, y0: FLOOR2_Y + 10, halfW: 6, straightH: 22, archR: 6, paneRecords, tint: 0xaad2e6,
    });
  }
  buildTallExhibitionWindow(g, {
    face: 'rear', plane: C, centerU: MID_X, y0: FLOOR2_Y + 8, halfW: 8, straightH: 22, archR: 8, paneRecords, tint: 0xaad2e6,
  });
  buildRearHoistBeam(g, MID_X, C, PLATE - 4);
  buildDownspout(g, 34, C, -1, FLOOR1_Y + 2, PLATE - 1);
  buildDownspout(g, 158, C, -1, FLOOR1_Y + 2, PLATE - 1);

  for (const lx of [72, 120]) {
    g.box(lx - 1, FLOOR1_Y + 34, C - 3, lx + 1, FLOOR1_Y + 37, C - 1, PALETTE.lamp, 'emissive_lamp');
    g.box(lx - 2, FLOOR1_Y + 38, C - 3, lx + 2, FLOOR1_Y + 39, C - 1, PALETTE.iron, 'metal');
  }

  // 7. Left & Right Facades: Continuous Tall Daylight Exhibition Glass Windows
  for (const wz of [52, 92, 132, 172]) {
    leftStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim);
    leftStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.blueAccent);
    rightStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim);
    rightStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.blueAccent);

    const westStairBacked = wz === 52 || wz === 92 || wz === 132;
    buildTallExhibitionWindow(g, {
      face: 'left', plane: A, centerU: wz, y0: FLOOR1_Y + 10, halfW: 7, straightH: 24, archR: 7, paneRecords, tint: 0xb2d8ec, blindInterior: westStairBacked,
    });
    buildTallExhibitionWindow(g, {
      face: 'right', plane: B, centerU: wz, y0: FLOOR1_Y + 10, halfW: 7, straightH: 24, archR: 7, paneRecords, tint: 0xb2d8ec,
    });
    buildTallExhibitionWindow(g, {
      face: 'left', plane: A, centerU: wz, y0: FLOOR2_Y + 10, halfW: 7, straightH: 22, archR: 7, paneRecords, tint: 0xb2d8ec,
    });
    buildTallExhibitionWindow(g, {
      face: 'right', plane: B, centerU: wz, y0: FLOOR2_Y + 10, halfW: 7, straightH: 22, archR: 7, paneRecords, tint: 0xb2d8ec,
    });
  }

  for (const lz of [72, 112, 152]) {
    g.box(A - 4, FLOOR2_Y - 12, lz - 1, A - 2, FLOOR2_Y - 9, lz + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(A - 4, FLOOR2_Y - 8, lz - 1, A - 1, FLOOR2_Y - 7, lz + 1, PALETTE.iron, 'metal');
    g.box(B + 2, FLOOR2_Y - 12, lz - 1, B + 4, FLOOR2_Y - 9, lz + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(B + 1, FLOOR2_Y - 8, lz - 1, B + 4, FLOOR2_Y - 7, lz + 1, PALETTE.iron, 'metal');
  }

  // 8. Pitched Verdigris Copper-Tile Roof, Architect's Compass-and-Square Pediment & 6 Skylight Dormers
  const roofStartY = PLATE + 2;
  const roofPeakH = 48;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 6 - Math.round(dy * 1.55));
    const gy = roofStartY + dy;
    const isRidge = dy >= roofPeakH - 1;
    const col = isRidge ? PALETTE.gold : (dy % 5 === 0 ? PALETTE.copperDark : PALETTE.copper);
    g.box(MID_X - halfW, gy, C - 4, MID_X + halfW, gy, D_WALL + 4, col, 'metal');
    if (halfW > 4 && dy < roofPeakH - 2) {
      g.clearBox(MID_X - halfW + 3, gy, C + 2, MID_X + halfW - 3, gy, D_WALL - 2);
    }
    const gableW = Math.max(0, halfW - 4);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, D_WALL - 3, MID_X + gableW, gy, D_WALL, PALETTE.stone);
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 3, PALETTE.stone);
      g.box(MID_X - gableW - 2, gy, D_WALL, MID_X - gableW, gy, D_WALL + 2, PALETTE.trim);
      g.box(MID_X + gableW, gy, D_WALL, MID_X + gableW + 2, gy, D_WALL + 2, PALETTE.trim);
      g.box(MID_X - gableW - 2, gy, C - 2, MID_X - gableW, gy, C, PALETTE.trim);
      g.box(MID_X + gableW, gy, C - 2, MID_X + gableW + 2, gy, C, PALETTE.trim);
    }
  }
  for (let gz = C + 12; gz <= D_WALL - 12; gz += 28) {
    g.box(MID_X, roofStartY + roofPeakH + 1, gz, MID_X, roofStartY + roofPeakH + 7, gz, PALETTE.gold, 'metal');
  }

  // Front Gable Pediment: 3D Gilded Architect's Compass & Carpenter's Square Relief
  const pedY0 = roofStartY + 4;
  for (let dx = -14; dx <= 14; dx++) {
    for (let dy = -14; dy <= 14; dy++) {
      const dist2 = dx * dx + dy * dy;
      if (dist2 <= 196 && dist2 >= 144) {
        g.box(MID_X + dx, pedY0 + 18 + dy, D_WALL + 1, MID_X + dx, pedY0 + 18 + dy, D_WALL + 2, PALETTE.trim);
      } else if (dist2 < 144) {
        g.box(MID_X + dx, pedY0 + 18 + dy, D_WALL + 1, MID_X + dx, pedY0 + 18 + dy, D_WALL + 1, PALETTE.blueAccent);
      }
    }
  }
  g.box(MID_X - 2, pedY0 + 27, D_WALL + 2, MID_X + 2, pedY0 + 30, D_WALL + 3, PALETTE.gold, 'metal');
  for (let i = 0; i <= 14; i++) {
    const legDx = Math.round(i * 0.65);
    g.box(MID_X - legDx - 1, pedY0 + 27 - i, D_WALL + 2, MID_X - legDx, pedY0 + 27 - i, D_WALL + 3, PALETTE.gold, 'metal');
    g.box(MID_X + legDx, pedY0 + 27 - i, D_WALL + 2, MID_X + legDx + 1, pedY0 + 27 - i, D_WALL + 3, PALETTE.gold, 'metal');
  }
  for (let i = 0; i <= 10; i++) {
    g.box(MID_X - i, pedY0 + 8 + i, D_WALL + 3, MID_X - i + 1, pedY0 + 9 + i, D_WALL + 3, PALETTE.gold, 'metal');
    g.box(MID_X + i - 1, pedY0 + 8 + i, D_WALL + 3, MID_X + i, pedY0 + 9 + i, D_WALL + 3, PALETTE.gold, 'metal');
  }

  for (const s of [-1, 1]) {
    const bx = MID_X + s * 28;
    const bz = D_WALL + 5;
    g.box(bx, roofStartY + 12, D_WALL, bx, roofStartY + 13, bz, PALETTE.iron, 'metal');
    g.box(bx, roofStartY + 13, bz + 1, bx, roofStartY + 13, bz + 1, PALETTE.gold, 'metal');
    bannerRecords.push({
      x: bx,
      y: roofStartY + 2,
      z: bz,
      w: +(9 * VS).toFixed(4),
      h: +(20 * VS).toFixed(4),
      tint: 0x2b557a,
    });
  }

  for (let dx = -7; dx <= 7; dx++) {
    for (let dy = -7; dy <= 7; dy++) {
      if (dx * dx + dy * dy <= 49) {
        g.clearBox(MID_X + dx, roofStartY + 18 + dy, C - 2, MID_X + dx, roofStartY + 18 + dy, C + 4);
      } else if (dx * dx + dy * dy <= 81) {
        g.box(MID_X + dx, roofStartY + 18 + dy, C - 2, MID_X + dx, roofStartY + 18 + dy, C, PALETTE.trim);
      }
    }
  }
  paneRecords.push({
    x: MID_X,
    y: roofStartY + 18,
    z: C + 1,
    w: +(12 * VS).toFixed(4),
    h: +(12 * VS).toFixed(4),
    yaw: 0,
    tint: 0xb6d8ea,
  });

  for (const dz of [64, 112, 160]) {
    for (const [xBase, outDir] of [[A + 10, -1], [B - 10, 1]]) {
      const xOuter = xBase + outDir * 6;
      const xInner = xBase - outDir * 12;
      const xLo = Math.min(xOuter, xInner);
      const xHi = Math.max(xOuter, xInner);
      g.box(xLo, roofStartY + 6, dz - 8, xHi, roofStartY + 24, dz + 8, PALETTE.trim);
      g.clearBox(xLo - 1, roofStartY + 8, dz - 6, xHi + 1, roofStartY + 20, dz + 6);
      for (let dy = 0; dy <= 8; dy++) {
        g.box(xLo - 1, roofStartY + 24 + dy, dz - 9 + dy, xHi + 1, roofStartY + 24 + dy, dz + 9 - dy, PALETTE.copper, 'metal');
      }
      paneRecords.push({
        x: xOuter - outDir * 1,
        y: roofStartY + 14,
        z: dz,
        w: +(11 * VS).toFixed(4),
        h: +(11 * VS).toFixed(4),
        yaw: Math.PI / 2,
        tint: 0xb8dcf0,
      });
    }
  }

  // 9. True 2-Story Walkable Interior & Solid-Cribbed Even-Aligned West-Bay Staircase
  for (const cz of [68, 112, 156]) {
    g.box(64, FLOOR1_Y + 1, cz - 2, 68, PLATE - 2, cz + 2, PALETTE.woodOak);
    g.box(124, FLOOR1_Y + 1, cz - 2, 128, PLATE - 2, cz + 2, PALETTE.woodOak);
    g.box(A + 4, PLATE - 4, cz - 1, B - 4, PLATE - 1, cz + 1, PALETTE.woodDark);
  }

  // East aisle blueprint model display benches (all 3) + West front display bench (clear of stairwell!)
  for (const mz of [64, 112, 160]) {
    g.box(138, FLOOR1_Y + 1, mz - 10, 158, FLOOR1_Y + 10, mz + 10, PALETTE.woodOak);
    g.box(140, FLOOR1_Y + 11, mz - 8, 156, FLOOR1_Y + 11, mz + 8, PALETTE.blueAccent);
    g.box(146, FLOOR1_Y + 12, mz - 3, 150, FLOOR1_Y + 17, mz + 3, PALETTE.gold, 'metal');
  }
  g.box(34, FLOOR1_Y + 1, 152, 54, FLOOR1_Y + 10, 172, PALETTE.woodOak);
  g.box(36, FLOOR1_Y + 11, 154, 52, FLOOR1_Y + 11, 170, PALETTE.blueAccent);
  g.box(42, FLOOR1_Y + 12, 159, 46, FLOOR1_Y + 18, 165, PALETTE.trim);

  // Continuous walkable solid-cribbed staircase (1F -> 2F) along West bay
  // FLOOR1_Y=14 -> FLOOR2_Y=70 (deltaY = 56 = 28 steps * rise 2, run 3 => 84 cells along Z)
  const stairX0 = A + 5; // 29 (flush against inner west wall)
  const stairX1 = A + 20; // 44 (width = 16 cells, even-aligned)
  const stairStartZ = 48; // north bottom landing z = 33..47 (15 cells deep)
  const stepRise = 2;
  const stepRun = 3;
  const numSteps = (FLOOR2_Y - FLOOR1_Y) / stepRise; // 28
  const stairEndZ = stairStartZ + numSteps * stepRun - 1; // 131 (south top landing z = 132..191)

  // Cut full stairwell opening through 2F slab & clear shaft + landings BEFORE building stairs
  g.clearBox(stairX0, FLOOR2_Y - 1, stairStartZ, stairX1, PLATE - 5, stairEndZ);
  g.clearBox(stairX0, FLOOR1_Y + 1, C + 5, stairX1 + 14, FLOOR2_Y - 2, stairStartZ - 1);
  g.clearBox(stairX0, FLOOR2_Y + 1, stairEndZ + 1, stairX1 + 14, PLATE - 5, D_WALL - 5);

  for (let i = 0; i < numSteps; i++) {
    const ty = FLOOR1_Y + (i + 1) * stepRise;
    const sz0 = stairStartZ + i * stepRun;
    const sz1 = sz0 + stepRun - 1;
    g.box(stairX0, FLOOR1_Y + 1, sz0, stairX1, ty - 1, sz1, PALETTE.darkStone);
    g.box(stairX0, ty, sz0, stairX1, ty, sz1, PALETTE.woodOak);
    g.box(stairX0, ty, sz0, stairX1, ty, sz0, PALETTE.woodDark);
    g.clearBox(stairX0, ty + 1, sz0, stairX1, Math.min(PLATE - 5, ty + 48), sz1);
  }

  // 2F stairwell guard balustrade strictly OUTSIDE tread width (east edge x=45, north edge z=47)
  g.box(stairX1 + 1, FLOOR2_Y + 1, stairStartZ - 1, stairX1 + 1, FLOOR2_Y + 2, stairEndZ, PALETTE.woodDark);
  g.box(stairX1 + 1, FLOOR2_Y + 9, stairStartZ - 1, stairX1 + 1, FLOOR2_Y + 10, stairEndZ, PALETTE.woodDark);
  for (let z = stairStartZ; z <= stairEndZ; z += 8) {
    g.box(stairX1 + 1, FLOOR2_Y + 3, z, stairX1 + 1, FLOOR2_Y + 8, z + 1, PALETTE.woodOak);
  }
  g.box(stairX0, FLOOR2_Y + 1, stairStartZ - 1, stairX1 + 1, FLOOR2_Y + 2, stairStartZ - 1, PALETTE.woodDark);
  g.box(stairX0, FLOOR2_Y + 9, stairStartZ - 1, stairX1 + 1, FLOOR2_Y + 10, stairStartZ - 1, PALETTE.woodDark);

  // Story 2 Drafting Studio Tables & Chief Architect's Review Desk
  for (const dz of [56, 128, 168]) {
    g.box(144, FLOOR2_Y + 1, dz - 8, 158, FLOOR2_Y + 9, dz + 8, PALETTE.woodOak);
    g.box(146, FLOOR2_Y + 10, dz - 6, 156, FLOOR2_Y + 10, dz + 6, PALETTE.trim);
  }
  g.box(80, FLOOR2_Y + 1, 156, 112, FLOOR2_Y + 9, 172, PALETTE.woodDark);
  g.box(84, FLOOR2_Y + 10, 158, 108, FLOOR2_Y + 10, 170, PALETTE.blueAccent);

  // Interior warm chandeliers on both stories
  for (const cz of [72, 112, 152]) {
    g.box(MID_X, FLOOR2_Y - 10, cz, MID_X, FLOOR2_Y - 2, cz, PALETTE.iron, 'metal');
    g.box(MID_X - 2, FLOOR2_Y - 12, cz - 2, MID_X + 2, FLOOR2_Y - 10, cz + 2, PALETTE.lamp, 'emissive_lamp');
    g.box(MID_X, PLATE - 12, cz, MID_X, PLATE - 2, cz, PALETTE.iron, 'metal');
    g.box(MID_X - 2, PLATE - 14, cz - 2, MID_X + 2, PLATE - 12, cz + 2, PALETTE.lamp, 'emissive_lamp');
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - occ.minY) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const floor1Y = ly(FLOOR1_Y + 1);
  const floor2Y = ly(FLOOR2_Y + 1);

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: [lx(p.x), ly(p.y), lz(p.z)],
        size: [p.w, p.h],
        rotation: [0, p.yaw || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerRecords.map((bn, idx) => ({
        position: [lx(bn.x), ly(bn.y), lz(bn.z)],
        size: [bn.w, bn.h],
        rotation: [0, 0, 0],
        tint: bn.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: +(idx * 0.7).toFixed(2),
      }));

  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [floor1Y, floor2Y],
    rooms: [
      {
        id: 'ground_blueprint_model_exhibition_hall',
        name: 'Ground Blueprint Model Exhibition Hall',
        floor: 0,
        floorY: floor1Y,
        bounds: {
          min: [lx(A + 5), floor1Y, lz(C + 5)],
          max: [lx(B - 5), ly(FLOOR2_Y - 2), lz(D_WALL - 5)],
        },
      },
      {
        id: 'upper_drafting_gallery_and_review_loft',
        name: 'Upper Drafting Gallery and Review Loft',
        floor: 1,
        floorY: floor2Y,
        bounds: {
          min: [lx(A + 5), floor2Y, lz(C + 5)],
          max: [lx(B - 5), ly(PLATE - 2), lz(D_WALL - 5)],
        },
      },
    ],
    portals: [
      {
        id: 'front_harbor_arcade_portal',
        position: [lx(MID_X), floor1Y, lz(D_WALL)],
        width: +(26 * VS).toFixed(4),
        height: +(43 * VS).toFixed(4),
        normal: [0, 0, 1],
      },
      {
        id: 'rear_model_loading_portal',
        position: [lx(MID_X), floor1Y, lz(C)],
        width: +(32 * VS).toFixed(4),
        height: +(44 * VS).toFixed(4),
        normal: [0, 0, -1],
      },
    ],
    stairs: [
      {
        id: 'west_bay_drafting_stair',
        fromFloor: 0,
        toFloor: 1,
        start: [lx((stairX0 + stairX1) * 0.5), floor1Y, lz(stairStartZ)],
        end: [lx((stairX0 + stairX1) * 0.5), floor2Y, lz(stairEndZ)],
        width: +(16 * VS).toFixed(4),
      },
    ],
  };

  const facadePlan = {
    style: 'freeport_blueprint_model_wharf',
    frontAxis: '+z',
    stories: 2,
    features: [
      'harbor_triple_arcade_entrance',
      'cantilevered_sea_view_timber_veranda',
      'compass_and_square_gable_pediment',
      'verdigris_copper_skylight_dormers',
      'rear_model_loading_hoist_beam',
      'copper_downspouts',
    ],
  };

  return finish(entryId, g, ctx, {
    interiorMeta,
    facadePlan,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.875,11.25,13.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,-3.069],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[0,0,-2.632],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.069],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.632,"hx":3.8375,"hz":2.8305,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-1.7752,"z":2.8505,"hx":2.0623,"hz":2.612,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.0823,"z":2.8505,"hx":1.7553,"hz":2.612,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.632,"hx":3.8375,"hz":2.8305,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.8505,"hx":3.8375,"hz":2.612,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.7752,0,-0.9337],[-1.7752,0,1.2833]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-0.5378,0,2.8505],[1.0291,0,2.8505]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-0.9337],[0,4.2,1.2833]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.632]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-1.7752,0,2.8505]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.0823,0,2.8505]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.632]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,2.8505]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.069,"hx":3.8375,"hz":2.3935,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.0822,"z":2.4135,"hx":1.7553,"hz":3.049,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.7752,"z":2.4135,"hx":2.0623,"hz":3.049,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.069,"hx":3.8375,"hz":2.3935,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.4135,"hx":3.8375,"hz":3.049,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.0822,0,-1.6329],[-2.0822,0,0.5841]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.029,0,2.4135],[0.5378,0,2.4135]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.6329],[0,4.2,0.5841]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.069]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.0822,0,2.4135]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.7752,0,2.4135]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-3.069]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,2.4135]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const entryId = "c9_fpt_blueprint_model_wharf";
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.9375,"z":7.3125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.9375,"z":6.4125},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.9375,"z":7.3125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0303,"y":0.9375,"z":-0.2344},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0303,"y":0.9375,"z":-0.9844},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0303,"y":0.9375,"z":-0.2344},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0303,"y":0.9375,"z":1.3406},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0.9375,"z":0.5906},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0.9375,"z":1.3406},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0303,"y":0.9375,"z":-0.4812},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0.9375,"z":-1.1812},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0.9375,"z":-0.4812},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.3375,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.9375,6.4125]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0303,0.9375,-0.9844],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0303,0.9375,0.5906]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0303,0.9375,-1.1812],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.3375,0]}]});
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
