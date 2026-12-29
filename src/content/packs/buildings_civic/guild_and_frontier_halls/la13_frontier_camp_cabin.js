import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, timber, plaster, tile, iron, brass (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_frontier_camp_cabin';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 176;
const H = 160;
const D = 208;

const A = 28;
const B = 148;
const C = 32;
const D_WALL = 168;
const MID_X = 88;
const MID_Z = 100;

const FLOOR1_Y = GRADE; // 14
const PLATE = 78;

const PALETTE = Object.freeze({
  foundation: paint('ashlar', 0x5c5954),
  fieldstone: paint('ashlar', 0x847e74),
  stoneLight: paint('ashlar', 0xa69f92),
  stoneDark: paint('ashlar', 0x625d56),
  joint: paint('ashlar', 0x6c665d),
  logMid: paint('timber', 0x8c5c34),
  logLight: paint('timber', 0xa06c40),
  logDark: paint('timber', 0x5b391e),
  chink: paint('plaster', 0xc9beaa),
  shingle: paint('tile', 0x5d4635),
  shingleDark: paint('tile', 0x433124),
  shutter: paint('timber', 0x3b5947),
  iron: paint('metal', 0x2e3136),
  gold: paint('metal', 0xc99c3c),
  lamp: 0xffd27a,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: 46,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'frontier_camp_cabin',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((PLATE - FLOOR1_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(20 * VS).toFixed(4),
    heightMeters: +(38 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'frontier_guild_camp_hall',
      name: '边疆公会开拓营地议事与休整木屋大厅',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildShutteredLatticeWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, height, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const y1 = y0 + height;

  // Deeply recessed window opening carved through log wall
  if (isSide) {
    g.clearBox(plane - outDir * 5, y0, centerU - halfW, plane + outDir, y1, centerU + halfW);
  } else {
    g.clearBox(centerU - halfW, y0, plane - outDir * 5, centerU + halfW, y1, plane + outDir);
  }

  // Heavy projecting timber sill + twin oak corbel brackets
  stamp(centerU - halfW - 3, y0 - 2, -2, centerU + halfW + 3, y0 - 1, 3, PALETTE.logDark);
  stamp(centerU - halfW - 1, y0 - 4, 1, centerU - halfW + 1, y0 - 2, 2, PALETTE.logDark);
  stamp(centerU + halfW - 1, y0 - 4, 1, centerU + halfW + 1, y0 - 2, 2, PALETTE.logDark);

  // Projecting timber lintel hood & pegged jambs
  stamp(centerU - halfW - 3, y1 + 1, -1, centerU + halfW + 3, y1 + 3, 3, PALETTE.logDark);
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y1, 2, PALETTE.logLight);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y1, 2, PALETTE.logLight);

  // Hinged louvered timber shutters (木百叶窗扇) open on both sides
  const shW = Math.max(4, Math.floor(halfW * 0.72));
  for (const s of [-1, 1]) {
    const u0 = s < 0 ? centerU - halfW - 1 - shW : centerU + halfW + 2;
    const u1 = s < 0 ? centerU - halfW - 2 : centerU + halfW + 1 + shW;
    stamp(u0, y0, 1, u1, y1, 2, PALETTE.shutter);
    for (let gy = y0 + 2; gy < y1; gy += 3) {
      stamp(u0 + 1, gy, 2, u1 - 1, gy, 3, PALETTE.logDark);
    }
    // Iron shutter strap hinges
    stamp(u0, y0 + 3, 3, u1, y0 + 3, 3, PALETTE.iron, 'metal');
    stamp(u0, y1 - 3, 3, u1, y1 - 3, 3, PALETTE.iron, 'metal');
  }

  // Recessed timber lattice muntin grid inside opening
  const midY = Math.floor((y0 + y1) * 0.5);
  stamp(centerU, y0, -1, centerU, y1, -1, PALETTE.logDark);
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, -1, PALETTE.logDark);
  if (halfW >= 6) {
    stamp(centerU - Math.floor(halfW * 0.5), y0, -1, centerU - Math.floor(halfW * 0.5), y1, -1, PALETTE.logDark);
    stamp(centerU + Math.floor(halfW * 0.5), y0, -1, centerU + Math.floor(halfW * 0.5), y1, -1, PALETTE.logDark);
  }

  if (paneRecords) {
    const paneY = (y0 + y1) * 0.5;
    const paneP = plane - outDir * 1.5;
    paneRecords.push({
      x: isSide ? paneP : centerU,
      y: paneY,
      z: isSide ? centerU : paneP,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: isSide ? Math.PI / 2 : 0,
      tint: tint || 0xb5d6e6,
    });
  }
}

function _s2w6BaseBuild(id, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel >= 1) || false;
  const g = grid(W, H, D, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const fnMat = new Map([
    [PALETTE.foundation, 'ashlar'],
    [PALETTE.fieldstone, 'ashlar'],
    [PALETTE.stoneLight, 'ashlar'],
    [PALETTE.stoneDark, 'ashlar'],
    [PALETTE.joint, 'ashlar'],
    [PALETTE.logMid, 'timber'],
    [PALETTE.logLight, 'timber'],
    [PALETTE.logDark, 'timber'],
    [PALETTE.chink, 'plaster'],
    [PALETTE.shingle, 'tile'],
    [PALETTE.shingleDark, 'tile'],
    [PALETTE.shutter, 'timber'],
    [PALETTE.iron, 'iron'],
    [PALETTE.gold, 'brass'],
  ]);
  const hexMat = new Map([[PALETTE.lamp, 'emissive_rune']]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) return mat === 'emissive_lamp' ? 'emissive_rune' : mat;
    if (typeof col === 'function' && fnMat.has(col)) return fnMat.get(col);
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'timber';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat = 1) => origSet(x, y, z, col, resolveMat(col, mat));
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Fieldstone Foundation Plinth (gy = 0..22)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.foundation);
  // Rough fieldstone masonry base course (gy = 15..22)
  for (let gy = FLOOR1_Y + 1; gy <= FLOOR1_Y + 8; gy++) {
    const col = gy % 2 === 0 ? PALETTE.fieldstone : PALETTE.stoneDark;
    g.box(A - 2, gy, C - 2, B + 2, gy, C + 3, col);
    g.box(A - 2, gy, D_WALL - 3, B + 2, gy, D_WALL + 2, col);
    g.box(A - 2, gy, C - 2, A + 3, gy, D_WALL + 2, col);
    g.box(B - 3, gy, C - 2, B + 2, gy, D_WALL + 2, col);
  }
  // Stone sill cap above fieldstone base
  g.box(A - 3, FLOOR1_Y + 9, C - 3, B + 3, FLOOR1_Y + 10, C + 3, PALETTE.stoneLight);
  g.box(A - 3, FLOOR1_Y + 9, D_WALL - 3, B + 3, FLOOR1_Y + 10, D_WALL + 3, PALETTE.stoneLight);
  g.box(A - 3, FLOOR1_Y + 9, C - 3, A + 3, FLOOR1_Y + 10, D_WALL + 3, PALETTE.stoneLight);
  g.box(B - 3, FLOOR1_Y + 9, C - 3, B + 3, FLOOR1_Y + 10, D_WALL + 3, PALETTE.stoneLight);

  // 2. Stacked Horizontal Round-Log Walls with Interlocking Projecting Corner Log Ends (gy = 25..PLATE)
  for (let gy = FLOOR1_Y + 11; gy <= PLATE; gy++) {
    const course = (gy - (FLOOR1_Y + 11)) % 4;
    const isChink = course === 0;
    const isCrown = course === 2;
    const logCol = isChink ? PALETTE.chink : (isCrown ? PALETTE.logLight : PALETTE.logMid);
    const outProj = isCrown ? 1 : 0;

    // Front & Rear log walls
    g.box(A, gy, C - outProj, B, gy, C + 4, logCol);
    g.box(A, gy, D_WALL - 4, B, gy, D_WALL + outProj, logCol);
    // Left & Right log walls
    g.box(A - outProj, gy, C, A + 4, gy, D_WALL, logCol);
    g.box(B - 4, gy, C, B + outProj, gy, D_WALL, logCol);

    // Interlocking projecting notched log ends at all 4 corners (四角交错出头圆木榫接)
    if (!isChink) {
      const logPair = Math.floor((gy - (FLOOR1_Y + 11)) / 4) % 2;
      const tailLen = 6;
      if (logPair === 0) {
        // X-axis logs project past Left & Right corners
        g.box(A - tailLen, gy, C, A - 1, gy, C + 3, PALETTE.logDark);
        g.box(B + 1, gy, C, B + tailLen, gy, C + 3, PALETTE.logDark);
        g.box(A - tailLen, gy, D_WALL - 3, A - 1, gy, D_WALL, PALETTE.logDark);
        g.box(B + 1, gy, D_WALL - 3, B + tailLen, gy, D_WALL, PALETTE.logDark);
      } else {
        // Z-axis logs project past Front & Rear corners
        g.box(A, gy, C - tailLen, A + 3, gy, C - 1, PALETTE.logDark);
        g.box(B - 3, gy, C - tailLen, B, gy, C - 1, PALETTE.logDark);
        g.box(A, gy, D_WALL + 1, A + 3, gy, D_WALL + tailLen, PALETTE.logDark);
        g.box(B - 3, gy, D_WALL + 1, B, gy, D_WALL + tailLen, PALETTE.logDark);
      }
    }
  }

  // Carve walkable interior hall cleanly & lay solid oak floorboards
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.logMid);

  // Rough fieldstone corner quoins & wall buttresses (粗石护角 + steppedPier) grounded to gy = 0
  for (const bz of [36, 100, 164]) {
    steppedPier(rightStamp, {
      center: bz,
      base: 0,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.fieldstone,
      trim: PALETTE.stoneLight,
    });
  }
  for (const bz of [36, 164]) {
    steppedPier(leftStamp, {
      center: bz,
      base: 0,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.fieldstone,
      trim: PALETTE.stoneLight,
    });
  }
  for (const px of [34, 142]) {
    steppedPier(frontStamp, {
      center: px,
      base: 0,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.fieldstone,
      trim: PALETTE.stoneLight,
    });
    steppedPier(rearStamp, {
      center: px,
      base: 0,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.fieldstone,
      trim: PALETTE.stoneLight,
    });
  }

  // 3. Front Deep-Eave Timber-Pillared Porch, Entry Steps, Portal, Lanterns & Banners
  const porchZ1 = D_WALL + 22;
  // Solid grounded porch stone piers + timber deck + wide entry steps (100% grounded to gy = 0)
  g.box(A - 2, FLOOR1_Y - 2, D_WALL + 1, B + 2, FLOOR1_Y, porchZ1, PALETTE.logMid);
  for (const px of [32, 66, 110, 144]) {
    g.box(px - 3, 0, porchZ1 - 6, px + 3, FLOOR1_Y + 6, porchZ1, PALETTE.foundation);
    g.box(px - 4, FLOOR1_Y + 7, porchZ1 - 7, px + 4, FLOOR1_Y + 8, porchZ1 + 1, PALETTE.stoneLight);
    // Heavy round-log porch pillars rising to overhanging porch beam
    g.box(px - 2, FLOOR1_Y + 9, porchZ1 - 5, px + 2, PLATE - 4, porchZ1 - 1, PALETTE.logDark);
    // Diagonal timber knee braces under porch eaves
    for (let i = 0; i <= 7; i++) {
      g.box(px - 1, PLATE - 13 + i, porchZ1 - 5 - i, px + 1, PLATE - 12 + i, porchZ1 - 4 - i, PALETTE.logMid);
    }
  }
  // Porch timber railing on left & right wings (center entry steps wide open)
  for (const [rx0, rx1] of [[34, 64], [112, 142]]) {
    g.box(rx0, FLOOR1_Y + 13, porchZ1 - 4, rx1, FLOOR1_Y + 14, porchZ1 - 2, PALETTE.logDark);
    g.box(rx0, FLOOR1_Y + 2, porchZ1 - 4, rx1, FLOOR1_Y + 3, porchZ1 - 2, PALETTE.logDark);
    for (let gx = rx0 + 2; gx <= rx1 - 2; gx += 4) {
      g.box(gx, FLOOR1_Y + 4, porchZ1 - 3, gx + 1, FLOOR1_Y + 12, porchZ1 - 3, PALETTE.logLight);
    }
  }
  // Wide front cabin stone-and-timber entry steps (grounded to gy = 0)
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const z0 = porchZ1 + 1 + (4 - s) * 2;
    g.box(MID_X - 20, 0, z0, MID_X + 20, sy, z0 + 1, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.fieldstone);
  }
  // Porch overhead header beam & hanging porch lanterns (emissive_lamp)
  g.box(A - 4, PLATE - 4, porchZ1 - 6, B + 4, PLATE, porchZ1, PALETTE.logDark);
  for (const lx of [66, 110]) {
    g.box(lx, PLATE - 10, porchZ1 - 3, lx, PLATE - 5, porchZ1 - 3, PALETTE.iron, 'metal');
    g.box(lx - 2, PLATE - 14, porchZ1 - 5, lx + 2, PLATE - 11, porchZ1 - 1, PALETTE.lamp, 'emissive_lamp');
    g.box(lx - 2, PLATE - 10, porchZ1 - 5, lx + 2, PLATE - 10, porchZ1 - 1, PALETTE.iron, 'metal');
  }

  // Front arched cabin entrance portal (gx = 78..98, gy = 15..52)
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 5, MID_X + dx, FLOOR1_Y + archH, D_WALL + 3);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: 10,
    thickness: 3,
    depth: 2,
    stone: PALETTE.logDark,
    joint: PALETTE.logMid,
    key: PALETTE.gold,
  });

  // Front flanking deeply recessed shuttered lattice windows (2 panes)
  for (const wx of [54, 122]) {
    buildShutteredLatticeWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR1_Y + 16,
      halfW: 6,
      height: 24,
      paneRecords,
    });
  }

  // Pioneer Guild Banners hung along front porch & gable (6 clothParts total)
  for (const [bx, by, bz, tint] of [
    [32, PLATE - 18, porchZ1 + 3, 0x2a5440],
    [144, PLATE - 18, porchZ1 + 3, 0x2a5440],
    [66, PLATE - 18, porchZ1 + 3, 0xb88628],
    [110, PLATE - 18, porchZ1 + 3, 0xb88628],
  ]) {
    g.box(bx, by + 13, porchZ1, bx, by + 14, bz, PALETTE.iron, 'metal');
    g.box(bx, by + 14, bz + 1, bx, by + 14, bz + 1, PALETTE.gold, 'metal');
    bannerRecords.push({
      x: bx,
      y: by,
      z: bz,
      w: +(9 * VS).toFixed(4),
      h: +(22 * VS).toFixed(4),
      tint,
    });
  }

  // 4. Left Wall: Massive Rough Fieldstone Fireplace Chimney with Genuine Hollow Vertical Flue (ZERO fire/smoke!)
  const chimZ = MID_Z;
  // Solid grounded chimney base & hearth backing (gy = 0..PLATE, stepping inward as it climbs)
  g.box(A - 12, 0, chimZ - 14, A + 5, FLOOR1_Y + 28, chimZ + 14, PALETTE.fieldstone);
  g.box(A - 10, FLOOR1_Y + 29, chimZ - 11, A + 3, PLATE + 8, chimZ + 11, PALETTE.stoneDark);
  g.box(A - 8, PLATE + 9, chimZ - 8, A + 1, 142, chimZ + 8, PALETTE.fieldstone);
  // Stepped stone chimney shoulders & corbelled crown cap
  g.box(A - 13, FLOOR1_Y + 26, chimZ - 15, A + 4, FLOOR1_Y + 28, chimZ + 15, PALETTE.stoneLight);
  g.box(A - 11, PLATE + 6, chimZ - 12, A + 2, PLATE + 8, chimZ + 12, PALETTE.stoneLight);
  g.box(A - 10, 140, chimZ - 10, A + 3, 144, chimZ + 10, PALETTE.stoneLight);
  // Genuine hollow vertical flue straight from interior hearth through top chimney cap (100% air, no fake fire/smoke!)
  g.clearBox(A - 5, FLOOR1_Y + 2, chimZ - 4, A - 1, 148, chimZ + 4);
  // Open interior stone fireplace hearth cavity facing the cabin hall
  g.clearBox(A - 5, FLOOR1_Y + 2, chimZ - 8, A + 6, FLOOR1_Y + 20, chimZ + 8);
  // Heavy oak hearth mantel shelf inside the cabin
  g.box(A + 4, FLOOR1_Y + 21, chimZ - 11, A + 9, FLOOR1_Y + 23, chimZ + 11, PALETTE.logDark);

  // Textured fieldstone chimney quoins, stepped relief bands & iron S-anchors on Left chimney face
  for (let gy = FLOOR1_Y + 4; gy <= PLATE - 2; gy += 6) {
    const isLower = gy <= FLOOR1_Y + 26;
    const xFace = isLower ? A - 13 : A - 11;
    const zHalf = isLower ? 14 : 11;
    g.box(xFace, gy, chimZ - zHalf, xFace, gy + 2, chimZ - zHalf + 3, PALETTE.stoneLight);
    g.box(xFace, gy, chimZ + zHalf - 3, xFace, gy + 2, chimZ + zHalf, PALETTE.stoneLight);
    g.box(xFace, gy, chimZ - 4, xFace, gy + 1, chimZ + 4, PALETTE.stoneDark);
  }
  // Carved recessed chimney relief niche & iron tie-rod anchors
  g.clearBox(A - 10, FLOOR1_Y + 34, chimZ - 4, A - 9, FLOOR1_Y + 50, chimZ + 4);
  g.box(A - 11, FLOOR1_Y + 33, chimZ - 5, A - 10, FLOOR1_Y + 51, chimZ - 5, PALETTE.stoneLight);
  g.box(A - 11, FLOOR1_Y + 33, chimZ + 5, A - 10, FLOOR1_Y + 51, chimZ + 5, PALETTE.stoneLight);
  g.box(A - 11, FLOOR1_Y + 51, chimZ - 5, A - 10, FLOOR1_Y + 52, chimZ + 5, PALETTE.gold, 'metal');
  g.box(A - 12, FLOOR1_Y + 40, chimZ - 8, A - 11, FLOOR1_Y + 44, chimZ - 6, PALETTE.iron, 'metal');
  g.box(A - 12, FLOOR1_Y + 40, chimZ + 6, A - 11, FLOOR1_Y + 44, chimZ + 8, PALETTE.iron, 'metal');

  // Overhanging timber eave knee brackets & belt trim on Left & Right walls
  for (let gz = C + 6; gz <= D_WALL - 6; gz += 12) {
    g.box(A - 4, PLATE - 5, gz, A - 1, PLATE - 1, gz + 2, PALETTE.logDark);
    g.box(A - 3, PLATE - 8, gz, A - 1, PLATE - 5, gz + 2, PALETTE.logMid);
    g.box(B + 1, PLATE - 5, gz, B + 4, PLATE - 1, gz + 2, PALETTE.logDark);
    g.box(B + 1, PLATE - 8, gz, B + 3, PLATE - 5, gz + 2, PALETTE.logMid);
  }
  // Left wall warm sconce lanterns flanking chimney
  for (const lz of [78, 122]) {
    g.box(A - 4, PLATE - 16, lz, A - 1, PLATE - 15, lz, PALETTE.iron, 'metal');
    g.box(A - 5, PLATE - 20, lz - 1, A - 3, PLATE - 17, lz + 1, PALETTE.lamp, 'emissive_lamp');
  }

  // Left Wall flanking shuttered lattice windows (2 panes)
  for (const wz of [60, 140]) {
    buildShutteredLatticeWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR1_Y + 16,
      halfW: 7,
      height: 24,
      paneRecords,
    });
  }

  // 5. Right Wall: 3 Deeply Recessed Shuttered Lattice Windows (3 panes) + Side Lanterns & Banners
  for (const wz of [58, 100, 142]) {
    buildShutteredLatticeWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR1_Y + 16,
      halfW: 7,
      height: 24,
      paneRecords,
    });
  }
  for (const lz of [78, 122]) {
    g.box(B + 1, PLATE - 16, lz, B + 4, PLATE - 15, lz, PALETTE.iron, 'metal');
    g.box(B + 3, PLATE - 20, lz - 1, B + 5, PLATE - 17, lz + 1, PALETTE.lamp, 'emissive_lamp');
  }
  for (const bz of [36, 164]) {
    g.box(B, PLATE - 6, bz, B + 5, PLATE - 5, bz, PALETTE.iron, 'metal');
    bannerRecords.push({
      x: B + 5,
      y: PLATE - 18,
      z: bz,
      w: +(9 * VS).toFixed(4),
      h: +(20 * VS).toFixed(4),
      tint: 0x8f2c2c,
    });
  }

  // 6. Rear Wall: Stepped Covered Firewood Storage Shed (阶梯储木柴棚) & 3 Shuttered Windows (3 panes)
  // 3 rear shuttered windows positioned above/flanking the woodshed
  for (const wx of [54, 88, 122]) {
    buildShutteredLatticeWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 26,
      halfW: 6,
      height: 20,
      paneRecords,
    });
  }
  // Stepped Firewood Storage Shed leaning against rear wall (gx = 46..130, gz = 14..31, grounded to gy = 0)
  g.box(44, 0, 14, 132, FLOOR1_Y, C - 1, PALETTE.foundation);
  for (const sx of [46, 74, 102, 130]) {
    g.box(sx - 1, FLOOR1_Y + 1, 15, sx + 1, FLOOR1_Y + 19, 17, PALETTE.logDark);
  }
  // Lean-to shingled woodshed roof sloping downward from rear wall
  for (let i = 0; i <= 16; i++) {
    const gy = FLOOR1_Y + 25 - Math.floor(i * 0.42);
    g.box(44, gy, C - 1 - i, 132, gy + 1, C - 1 - i, i % 3 === 0 ? PALETTE.shingleDark : PALETTE.shingle);
  }
  // Stepped stacks of split firewood logs neatly tucked under the shed roof
  for (let bay = 0; bay < 3; bay++) {
    const bx0 = 50 + bay * 28;
    const bx1 = bx0 + 20;
    const stackH = 10 + (bay % 2) * 3;
    for (let gy = FLOOR1_Y + 1; gy <= FLOOR1_Y + stackH; gy++) {
      const col = gy % 2 === 0 ? PALETTE.logLight : PALETTE.logMid;
      g.box(bx0, gy, 18, bx1, gy, C - 2, col);
    }
  }

  // 7. Pitched Wood-Shingle Roof, Deep Overhanging Eaves, Gable Loft Windows & 4 Skylight Dormers
  const roofStartY = PLATE;
  const roofPeakH = 48;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 10 - Math.round(dy * 1.45));
    const gy = roofStartY + dy;
    const isRidge = dy >= roofPeakH - 1;
    const col = isRidge ? PALETTE.logDark : (dy % 4 === 0 ? PALETTE.shingleDark : PALETTE.shingle);
    // Roof extends forward over the deep front porch to porchZ1 + 3!
    g.box(MID_X - halfW, gy, C - 6, MID_X + halfW, gy, porchZ1 + 3, col);
    if (halfW > 5 && dy < roofPeakH - 3) {
      g.clearBox(MID_X - halfW + 4, gy, C + 3, MID_X + halfW - 4, gy, D_WALL - 3);
    }
    // Gable timber end triangles at Front & Rear
    const gableW = Math.max(0, halfW - 6);
    if (gableW > 0) {
      const gCol = dy % 4 === 0 ? PALETTE.chink : PALETTE.logMid;
      g.box(MID_X - gableW, gy, D_WALL - 3, MID_X + gableW, gy, D_WALL, gCol);
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 3, gCol);
      // Bold bargeboard trim on front porch gable & rear gable
      g.box(MID_X - gableW - 2, gy, porchZ1 + 1, MID_X - gableW, gy, porchZ1 + 3, PALETTE.logDark);
      g.box(MID_X + gableW, gy, porchZ1 + 1, MID_X + gableW + 2, gy, porchZ1 + 3, PALETTE.logDark);
      g.box(MID_X - gableW - 2, gy, C - 6, MID_X - gableW, gy, C - 4, PALETTE.logDark);
      g.box(MID_X + gableW, gy, C - 6, MID_X + gableW + 2, gy, C - 4, PALETTE.logDark);
    }
  }
  // Exposed timber truss king-post & gilded pioneer guild crest in front porch gable
  g.box(MID_X - 2, roofStartY + 2, porchZ1 + 1, MID_X + 2, roofStartY + roofPeakH - 4, porchZ1 + 2, PALETTE.logDark);
  g.box(MID_X - 26, roofStartY + 12, porchZ1 + 1, MID_X + 26, roofStartY + 14, porchZ1 + 2, PALETTE.logDark);
  g.box(MID_X - 6, roofStartY + 16, porchZ1 + 2, MID_X + 6, roofStartY + 26, porchZ1 + 3, PALETTE.gold, 'metal');
  g.box(MID_X - 3, roofStartY + 19, porchZ1 + 3, MID_X + 3, roofStartY + 23, porchZ1 + 3, PALETTE.shutter);

  // Front & Rear Gable Attic Loft Windows (2 panes)
  buildShutteredLatticeWindow(g, {
    face: 'front',
    plane: D_WALL,
    centerU: MID_X,
    y0: roofStartY + 10,
    halfW: 6,
    height: 16,
    paneRecords,
  });
  buildShutteredLatticeWindow(g, {
    face: 'rear',
    plane: C,
    centerU: MID_X,
    y0: roofStartY + 10,
    halfW: 6,
    height: 16,
    paneRecords,
  });

  // 4 Pitched Wood-Shingle Roof Dormers (2 on Left slope + 2 on Right slope -> 4 glassPanes)
  // Total glassPanes = 2(front) + 2(left) + 3(right) + 3(rear) + 2(gables) + 4(dormers) = 16 (>= 14)!
  for (const dz of [64, 136]) {
    for (const [xBase, outDir] of [[A + 12, -1], [B - 12, 1]]) {
      const xOuter = xBase + outDir * 6;
      const xInner = xBase - outDir * 12;
      const xLo = Math.min(xOuter, xInner);
      const xHi = Math.max(xOuter, xInner);
      g.box(xLo, roofStartY + 8, dz - 8, xHi, roofStartY + 24, dz + 8, PALETTE.logLight);
      g.clearBox(xLo - 1, roofStartY + 10, dz - 6, xHi + 1, roofStartY + 21, dz + 6);
      for (let dy = 0; dy <= 7; dy++) {
        g.box(xLo - 1, roofStartY + 24 + dy, dz - 9 + dy, xHi + 1, roofStartY + 24 + dy, dz + 9 - dy, PALETTE.shingleDark);
      }
      paneRecords.push({
        x: xOuter - outDir * 1,
        y: roofStartY + 15.5,
        z: dz,
        w: +(11 * VS).toFixed(4),
        h: +(10 * VS).toFixed(4),
        rotY: Math.PI / 2,
        tint: 0xb5d6e6,
      });
    }
  }

  // Re-clear chimney flue cleanly through the pitched roof so it remains 100% hollow top-to-bottom!
  g.box(A - 8, PLATE + 9, chimZ - 8, A + 1, 142, chimZ + 8, PALETTE.fieldstone);
  g.box(A - 10, 140, chimZ - 10, A + 3, 144, chimZ + 10, PALETTE.stoneLight);
  g.clearBox(A - 5, FLOOR1_Y + 2, chimZ - 4, A - 1, 148, chimZ + 4);

  // 8. Walkable Interior Camp Briefing & Rest Hall Furnishings
  // Heavy exposed transverse oak roof tie-beams
  for (const tz of [64, 100, 136]) {
    g.box(A + 4, PLATE - 4, tz - 1, B - 4, PLATE - 1, tz + 1, PALETTE.logDark);
  }
  // Oak briefing table & twin benches (offset slightly to keep front door aisle wide open)
  g.box(MID_X - 8, FLOOR1_Y + 1, 86, MID_X + 12, FLOOR1_Y + 9, 114, PALETTE.logDark);
  g.box(MID_X - 6, FLOOR1_Y + 10, 88, MID_X + 10, FLOOR1_Y + 10, 112, PALETTE.chink);
  g.box(MID_X - 16, FLOOR1_Y + 1, 90, MID_X - 11, FLOOR1_Y + 5, 110, PALETTE.logLight);
  g.box(MID_X + 15, FLOOR1_Y + 1, 90, MID_X + 20, FLOOR1_Y + 5, 110, PALETTE.logLight);

  // Perimeter frontier gear racks & supply chests along rear & right walls
  g.box(B - 14, FLOOR1_Y + 1, 44, B - 6, FLOOR1_Y + 20, 62, PALETTE.logDark);
  g.box(B - 13, FLOOR1_Y + 1, 134, B - 6, FLOOR1_Y + 9, 152, PALETTE.logMid);
  g.box(50, FLOOR1_Y + 1, C + 6, 72, FLOOR1_Y + 9, C + 13, PALETTE.logMid);

  // Warm wrought-iron interior chandelier lanterns (emissive_lamp)
  for (const lz of [74, 126]) {
    g.box(MID_X, PLATE - 12, lz, MID_X, PLATE - 2, lz, PALETTE.iron, 'metal');
    g.box(MID_X - 2, PLATE - 15, lz - 2, MID_X + 2, PLATE - 12, lz + 2, PALETTE.lamp, 'emissive_lamp');
  }

  // Align glass panes & banners to exact occupied mesh center
  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: idx * 0.7,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
    hollowChimneyFlue: true,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'fieldstone_cabin_plinth_and_porch_piers',
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  return shiftHandleY(handle, MIN_Y);
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.5938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.6938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.5938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.945,"y":0,"z":-0.1266},"yaw":3.1416},"contactLocal":{"position":{"x":-0.945,"y":0,"z":-0.8766},"yaw":3.1416},"exitLocal":{"position":{"x":-0.945,"y":0,"z":-0.1266},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.945,"y":0,"z":1.2759},"yaw":3.1416},"contactLocal":{"position":{"x":0.945,"y":0,"z":0.5259},"yaw":3.1416},"exitLocal":{"position":{"x":0.945,"y":0,"z":1.2759},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.675,"y":0.85,"z":-0.1766},"yaw":3.1416},"contactLocal":{"position":{"x":0.675,"y":0.85,"z":-0.8766},"yaw":3.1416},"exitLocal":{"position":{"x":0.675,"y":0.85,"z":-0.1766},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.6938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.945,0,-0.8766],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.945,0,0.5259]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.675,0.85,-0.8766]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.8,9.8625,12.4876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9152,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.6416,"z":0,"hx":1.7784,"hz":4.4413,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.8184,"z":0,"hx":1.6016,"hz":4.4413,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.7524,0,0],[1.0176,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.6416,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.8184,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.9152,"z":0,"hx":1.5048,"hz":4.4413,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.5448,"z":0,"hx":1.8752,"hz":4.4413,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.1628,0,0],[0.6072,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.9152,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.5448,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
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
