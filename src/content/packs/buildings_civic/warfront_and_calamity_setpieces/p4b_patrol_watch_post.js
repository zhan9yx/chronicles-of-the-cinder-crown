import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_patrol_watch_post';
export const id = entryId;

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 160;
const H = 192;
const D = 176;

const A = 28;
const B = 132;
const C = 32;
const D_WALL = 136;
const MID_X = 80;
const MID_Z = 84;

const FLOOR1_Y = GRADE; // 14 (even)
const FLOOR2_Y = 68;    // 68 (even, rise = 54 = 27 * 2)
const PLATE = 118;

const PALETTE = Object.freeze({
  foundation: 0x4d4c49,
  foundationLight: 0x575551,
  stone: 0x8f8a80,
  stoneAlt: 0x7c776e,
  stoneWarm: 0x999387,
  trim: 0xb5afa3,
  darkStone: 0x5c5953,
  joint: 0x67635c,
  woodOak: 0x7a5130,
  woodPlank: 0x8a5e39,
  woodDark: 0x4a2f1a,
  iron: 0x2c3036,
  ironTile: 0x3b424c,
  ironTileDark: 0x292f36,
  crimson: 0x8f2629,
  gold: 0xc99c3c,
  lamp: 0xffc864,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'patrol_watch_post',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  groundOffsetY: 0,
  build,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((PLATE - FLOOR2_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(18 * VS).toFixed(4),
    heightMeters: +(34 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_guard_relief_and_armory',
      name: '一层巡逻兵换岗值班与武器补给室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_panoramic_watch_and_horn_deck',
      name: '二层四向视野巡防观察室与号角架',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A - 3 - MID_X) * VS).toFixed(3),
        maxX: +((B + 3 - MID_X) * VS).toFixed(3),
        minZ: +((C - 3 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL + 3 - MID_Z) * VS).toFixed(3),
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

function safeBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  g.box(
    Math.min(x0, x1),
    Math.min(y0, y1),
    Math.min(z0, z1),
    Math.max(x0, x1),
    Math.max(y0, y1),
    Math.max(z0, z1),
    col,
    mat,
  );
}

function buildEmbrasureWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, height, isArmored, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const y1 = y0 + height;

  // Deeply recessed window opening
  if (isSide) {
    g.clearBox(
      Math.min(plane - outDir * 5, plane + outDir),
      y0,
      centerU - halfW,
      Math.max(plane - outDir * 5, plane + outDir),
      y1,
      centerU + halfW,
    );
  } else {
    g.clearBox(
      centerU - halfW,
      y0,
      Math.min(plane - outDir * 5, plane + outDir),
      centerU + halfW,
      y1,
      Math.max(plane - outDir * 5, plane + outDir),
    );
  }

  // Heavy beveled stone or armored timber sill & lintel
  const frameCol = isArmored ? PALETTE.woodDark : PALETTE.trim;
  stamp(centerU - halfW - 2, y0 - 2, -1, centerU + halfW + 2, y0 - 1, 2, frameCol);
  stamp(centerU - halfW - 2, y1 + 1, -1, centerU + halfW + 2, y1 + 2, 2, frameCol);
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y1, 1, frameCol);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y1, 1, frameCol);

  // Wrought-iron security bars / muntin cross inside reveal
  const midY = Math.floor((y0 + y1) * 0.5);
  stamp(centerU, y0, -1, centerU, y1, -1, PALETTE.iron, 'metal');
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, -1, PALETTE.iron, 'metal');

  if (paneRecords) {
    const paneY = (y0 + y1) * 0.5;
    const paneP = plane - outDir * 1.5;
    paneRecords.push({
      x: isSide ? paneP : centerU,
      y: paneY,
      z: isSide ? centerU : paneP,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      yaw: isSide ? Math.PI / 2 : 0,
      tint: typeof tint === 'number' ? tint : 0xa7c6d8,
    });
  }
}

function buildShieldAndWeaponRack(g, xWall, outDir, zCenter, yBase) {
  // Side-mounted oak rack holding twin heater shields & halberds (all parts face-connected to wall)
  const xOut = xWall + outDir * 2;
  safeBox(g, xWall, yBase, zCenter - 10, xOut, yBase + 2, zCenter + 10, PALETTE.woodDark);
  safeBox(g, xWall, yBase + 14, zCenter - 10, xOut, yBase + 16, zCenter + 10, PALETTE.woodDark);
  // Twin vertical halberd shafts + iron blades
  for (const dz of [-8, 8]) {
    g.box(xOut, yBase - 4, zCenter + dz, xOut, yBase + 24, zCenter + dz, PALETTE.woodOak);
    g.box(xOut, yBase + 22, zCenter + dz - 1, xOut, yBase + 28, zCenter + dz + 1, PALETTE.iron, 'metal');
  }
  // Central crimson & gold-rimmed heater shield mounted on rack bars
  const sx = xOut + outDir;
  g.box(sx, yBase + 4, zCenter - 5, sx, yBase + 15, zCenter + 5, PALETTE.crimson);
  g.box(sx, yBase + 3, zCenter - 4, sx, yBase + 3, zCenter + 4, PALETTE.gold, 'metal');
  g.box(sx, yBase + 15, zCenter - 5, sx, yBase + 16, zCenter + 5, PALETTE.gold, 'metal');
  g.box(sx, yBase + 7, zCenter - 1, sx, yBase + 12, zCenter + 1, PALETTE.gold, 'metal');
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const resolvedId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || entryId);
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lod >= 1;

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.0625m) paint() sampling in LOD0; flat PALETTE hex fallback in LOD1
  const P = isLod1 ? PALETTE : {
    foundation: paint('ashlar', PALETTE.foundation), // stone_basalt_foundation
    foundationLight: paint('ashlar', PALETTE.foundationLight), // stone_basalt_course
    stone: paint('ashlar', PALETTE.stone), // stone_ashlar_watchpost
    stoneAlt: paint('ashlar', PALETTE.stoneAlt), // stone_ashlar_weathered
    stoneWarm: paint('ashlar', PALETTE.stoneWarm), // stone_limestone_warm
    trim: paint('ashlar', PALETTE.trim), // stone_cornice_trim
    darkStone: paint('ashlar', PALETTE.darkStone), // stone_plinth_dark
    joint: paint('ashlar', PALETTE.joint), // stone_mortar_joint
    woodOak: paint('timber', PALETTE.woodOak), // timber_oak_structural
    woodPlank: paint('timber', PALETTE.woodPlank), // timber_oak_plank
    woodDark: paint('timber', PALETTE.woodDark), // timber_beam_dark
    iron: paint('metal', PALETTE.iron), // metal_forged_iron
    ironTile: paint('tile', PALETTE.ironTile), // roof_iron_slate_tile
    ironTileDark: paint('tile', PALETTE.ironTileDark), // roof_iron_slate_dark
    crimson: paint('silk', PALETTE.crimson), // fabric_garrison_crimson
    gold: paint('metal', PALETTE.gold), // metal_signal_brass
    lamp: PALETTE.lamp, // emissive_watch_lantern
  };

  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Fortified Stone Foundation, Courtyard Apron, Barricade Piers & Steps (gy = 0..14)
  g.box(A - 5, 0, C - 5, B + 5, FLOOR1_Y, D_WALL + 5, P.foundation);
  g.box(A - 5, 4, C - 5, B + 5, 6, D_WALL + 5, P.foundationLight);

  // Battered stone base plinth rising around Story 1
  g.box(A - 4, FLOOR1_Y + 1, C - 4, B + 4, FLOOR1_Y + 6, D_WALL + 4, P.darkStone);
  g.box(A - 3, FLOOR1_Y + 7, C - 3, B + 3, FLOOR1_Y + 11, D_WALL + 3, P.trim);

  // Continuous fortified stone courtyard apron connecting main plinth to forward barricade piers (zero detached cells)
  g.box(24, 0, D_WALL + 4, 52, FLOOR1_Y - 4, D_WALL + 24, P.foundation);
  g.box(108, 0, D_WALL + 4, 136, FLOOR1_Y - 4, D_WALL + 24, P.foundation);
  g.box(25, FLOOR1_Y - 3, D_WALL + 5, 51, FLOOR1_Y - 3, D_WALL + 23, P.foundationLight);
  g.box(109, FLOOR1_Y - 3, D_WALL + 5, 135, FLOOR1_Y - 3, D_WALL + 23, P.foundationLight);

  // Front stone entry steps (grounded solidly to gy = 0, flush to FLOOR1_Y)
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const z0 = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 16, 0, z0, MID_X + 16, sy, z0 + 1, P.trim);
  }

  // Forward Outpost Shield-Wall Stone Piers, Cheval-de-Frise Stakes & Cantilevered Road Barrier Arm
  for (const [px0, px1] of [[24, 48], [112, 136]]) {
    const bz = D_WALL + 20;
    g.box(px0, 0, bz - 4, px1, FLOOR1_Y + 12, bz + 4, P.foundation);
    g.box(px0 - 1, FLOOR1_Y + 13, bz - 5, px1 + 1, FLOOR1_Y + 15, bz + 5, P.trim);
    // Sharpened oak defensive stakes projecting forward (solidly embedded in pier face)
    for (let sx = px0 + 3; sx <= px1 - 3; sx += 6) {
      for (let i = 0; i < 6; i++) {
        g.box(sx, FLOOR1_Y + 6 + i, bz + 3 + i, sx + 1, FLOOR1_Y + 8 + i, bz + 5 + i, P.woodDark);
      }
    }
  }
  // Pivoted striped timber road-barrier gate arm + iron fulcrum post on left pier (leaves center passable underneath)
  g.box(42, FLOOR1_Y + 15, D_WALL + 19, 46, FLOOR1_Y + 26, D_WALL + 21, P.iron, 'metal');
  for (let i = 0; i <= 42; i++) {
    const bx = 44 + i;
    const by = FLOOR1_Y + 24 + Math.floor(i * 0.45);
    const col = Math.floor(i / 6) % 2 === 0 ? P.crimson : P.trim;
    g.box(bx, by, D_WALL + 19, bx, by + 2, D_WALL + 21, col);
  }
  // Outpost warning beacon lamps on front shield piers (emissive_lamp)
  for (const lx of [36, 124]) {
    g.box(lx - 1, FLOOR1_Y + 16, D_WALL + 19, lx + 1, FLOOR1_Y + 24, D_WALL + 21, P.iron, 'metal');
    g.box(lx - 2, FLOOR1_Y + 25, D_WALL + 18, lx + 2, FLOOR1_Y + 29, D_WALL + 22, P.lamp, 'emissive_lamp');
    g.box(lx - 3, FLOOR1_Y + 30, D_WALL + 17, lx + 3, FLOOR1_Y + 31, D_WALL + 23, P.iron, 'metal');
  }

  // 2. Story 1 Fortified Thick Dressed-Stone Guardhouse Shaft (gy = 14..FLOOR2_Y)
  for (let gy = FLOOR1_Y + 1; gy <= FLOOR2_Y; gy++) {
    const col = gy % 7 === 0 ? P.stoneWarm : (gy % 11 === 0 ? P.stoneAlt : P.stone);
    g.box(A, gy, C, B, gy, C + 5, col);
    g.box(A, gy, D_WALL - 5, B, gy, D_WALL, col);
    g.box(A, gy, C, A + 5, gy, D_WALL, col);
    g.box(B - 5, gy, C, B, gy, D_WALL, col);
  }

  // Carve Story 1 walkable interior & lay dressed stone floor
  g.clearBox(A + 6, FLOOR1_Y + 1, C + 6, B - 6, FLOOR2_Y - 3, D_WALL - 6);
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, P.trim);

  // Story 1 Graduated Stepped Buttresses on all 4 facades (grounded to gy = 0)
  for (const px of [34, 62, 98, 126]) {
    steppedPier(frontStamp, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 4,
      half: 3,
      stone: P.stoneAlt,
      trim: P.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 4,
      half: 3,
      stone: P.stoneAlt,
      trim: P.trim,
    });
  }
  for (const bz of [38, 66, 102, 130]) {
    steppedPier(leftStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 4,
      half: 3,
      stone: P.stoneAlt,
      trim: P.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 4,
      half: 3,
      stone: P.stoneAlt,
      trim: P.trim,
    });
  }

  // Story 1 Front Iron-Banded Arched Guardhouse Entrance Portal (wide clear passage, zero glass obstruction)
  for (let dx = -9; dx <= 9; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: 10,
    thickness: 3,
    depth: 2,
    stone: P.trim,
    joint: P.joint,
    key: P.gold,
  });
  // Iron-banded heavy oak portal jambs outside clear 18-voxel portal width
  g.box(MID_X - 10, FLOOR1_Y + 1, D_WALL - 2, MID_X - 10, FLOOR1_Y + 27, D_WALL - 1, P.woodDark);
  g.box(MID_X + 10, FLOOR1_Y + 1, D_WALL - 2, MID_X + 10, FLOOR1_Y + 27, D_WALL - 1, P.woodDark);
  for (const hy of [FLOOR1_Y + 6, FLOOR1_Y + 18]) {
    g.box(MID_X - 12, hy, D_WALL, MID_X - 10, hy + 1, D_WALL + 1, P.iron, 'metal');
    g.box(MID_X + 10, hy, D_WALL, MID_X + 12, hy + 1, D_WALL + 1, P.iron, 'metal');
  }

  // Story 1 Recessed Embrasure Watch Windows on all 4 facades
  for (const wx of [48, 112]) {
    buildEmbrasureWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR1_Y + 18,
      halfW: 4,
      height: 18,
      isArmored: false,
      paneRecords,
    });
    buildEmbrasureWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 18,
      halfW: 4,
      height: 18,
      isArmored: false,
      paneRecords,
    });
  }
  for (const wz of [52, 116]) {
    buildEmbrasureWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR1_Y + 18,
      halfW: 4,
      height: 18,
      isArmored: false,
      paneRecords,
    });
    buildEmbrasureWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR1_Y + 18,
      halfW: 4,
      height: 18,
      isArmored: false,
      paneRecords,
    });
  }
  // Side-mounted external weapon & heater-shield racks on Left & Right Story 1 center bays
  buildShieldAndWeaponRack(g, A, -1, MID_Z, FLOOR1_Y + 14);
  buildShieldAndWeaponRack(g, B, 1, MID_Z, FLOOR1_Y + 14);
  // Rear center fortified supply shuttered window
  buildEmbrasureWindow(g, {
    face: 'rear',
    plane: C,
    centerU: MID_X,
    y0: FLOOR1_Y + 18,
    halfW: 5,
    height: 18,
    isArmored: false,
    paneRecords,
  });

  // 3. Story 2 Four-Sided Cantilevered Armored Timber Watch Deck & Knee-Brace Brackets (gy = 68..118)
  const A2 = A - 2;
  const B2 = B + 2;
  const C2 = C - 2;
  const D2 = D_WALL + 2;

  // Heavy diagonal oak knee-brace brackets supporting cantilevered 2F deck on all 4 facades
  for (const bx of [34, 48, 64, 80, 96, 112, 126]) {
    for (let i = 0; i <= 5; i++) {
      g.box(bx - 1, FLOOR2_Y - 9 + i, D_WALL + Math.min(i, 3), bx + 1, FLOOR2_Y - 7 + i, D_WALL + Math.min(i + 1, 4), P.woodDark);
      g.box(bx - 1, FLOOR2_Y - 9 + i, C - Math.min(i + 1, 4), bx + 1, FLOOR2_Y - 7 + i, C - Math.min(i, 3), P.woodDark);
    }
  }
  for (const bz of [38, 52, 68, 84, 100, 116, 130]) {
    for (let i = 0; i <= 5; i++) {
      g.box(A - Math.min(i + 1, 4), FLOOR2_Y - 9 + i, bz - 1, A - Math.min(i, 3), FLOOR2_Y - 7 + i, bz + 1, P.woodDark);
      g.box(B + Math.min(i, 3), FLOOR2_Y - 9 + i, bz - 1, B + Math.min(i + 1, 4), FLOOR2_Y - 7 + i, bz + 1, P.woodDark);
    }
  }

  // Continuous 2F oak floor deck (gy = FLOOR2_Y - 2 .. FLOOR2_Y)
  g.box(A2, FLOOR2_Y - 2, C2, B2, FLOOR2_Y, D2, P.woodDark);
  g.box(A2 + 2, FLOOR2_Y, C2 + 2, B2 - 2, FLOOR2_Y, D2 - 2, P.woodPlank);

  // Story 2 armored oak outer walls (thickness 4) with horizontal iron armor bands
  for (let gy = FLOOR2_Y + 1; gy <= PLATE; gy++) {
    const isIronBand = gy === FLOOR2_Y + 4 || gy === FLOOR2_Y + 14 || gy === PLATE - 6 || gy === PLATE - 1;
    const col = isIronBand ? P.iron : (gy % 5 === 0 ? P.woodDark : P.woodOak);
    const mat = isIronBand ? 'metal' : undefined;
    g.box(A2, gy, C2, B2, gy, C2 + 3, col, mat);
    g.box(A2, gy, D2 - 3, B2, gy, D2, col, mat);
    g.box(A2, gy, C2, A2 + 3, gy, D2, col, mat);
    g.box(B2 - 3, gy, C2, B2, gy, D2, col, mat);
  }
  // Carve Story 2 spacious 4-way panoramic watch room interior
  g.clearBox(A2 + 4, FLOOR2_Y + 1, C2 + 4, B2 - 4, PLATE - 1, D2 - 4);

  // Corner iron-plated timber watch posts & projecting upper eaves cornice
  for (const cx of [A2 - 1, B2 + 1]) {
    for (const cz of [C2 - 1, D2 + 1]) {
      g.box(cx - 1, FLOOR2_Y - 2, cz - 1, cx + 1, PLATE + 1, cz + 1, P.woodDark);
      g.box(cx - 1, FLOOR2_Y + 12, cz - 1, cx + 1, FLOOR2_Y + 15, cz + 1, P.iron, 'metal');
      g.box(cx - 1, PLATE - 5, cz - 1, cx + 1, PLATE - 2, cz + 1, P.iron, 'metal');
    }
  }

  // Projecting vertical armored timber pilasters & iron bolt plates between Story 2 bays on all 4 facades
  for (const px of [34, 64, 96, 126]) {
    g.box(px - 2, FLOOR2_Y - 1, D2 + 1, px + 2, PLATE, D2 + 2, P.woodDark);
    g.box(px - 2, FLOOR2_Y - 1, C2 - 2, px + 2, PLATE, C2 - 1, P.woodDark);
    g.box(px - 2, FLOOR2_Y + 12, D2 + 2, px + 2, FLOOR2_Y + 14, D2 + 2, P.iron, 'metal');
    g.box(px - 2, FLOOR2_Y + 12, C2 - 2, px + 2, FLOOR2_Y + 14, C2 - 2, P.iron, 'metal');
  }
  for (const pz of [38, 68, 100, 130]) {
    g.box(A2 - 2, FLOOR2_Y - 1, pz - 2, A2 - 1, PLATE, pz + 2, P.woodDark);
    g.box(B2 + 1, FLOOR2_Y - 1, pz - 2, B2 + 2, PLATE, pz + 2, P.woodDark);
    g.box(A2 - 2, FLOOR2_Y + 12, pz - 2, A2 - 2, FLOOR2_Y + 14, pz + 2, P.iron, 'metal');
    g.box(B2 + 2, FLOOR2_Y + 12, pz - 2, B2 + 2, FLOOR2_Y + 14, pz + 2, P.iron, 'metal');
  }
  // Projecting iron-trimmed cornice band & eaves corbels at PLATE on all 4 facades
  g.box(A2 - 2, PLATE - 2, C2 - 2, B2 + 2, PLATE, C2 + 1, P.iron, 'metal');
  g.box(A2 - 2, PLATE - 2, D2 - 1, B2 + 2, PLATE, D2 + 2, P.iron, 'metal');
  g.box(A2 - 2, PLATE - 2, C2 - 2, A2 + 1, PLATE, D2 + 2, P.iron, 'metal');
  g.box(B2 - 1, PLATE - 2, C2 - 2, B2 + 2, PLATE, D2 + 2, P.iron, 'metal');

  // Story 2 Panoramic Recessed Armored Watch Windows on all 4 facades (12 glassPanes)
  for (const wx of [48, 80, 112]) {
    buildEmbrasureWindow(g, {
      face: 'front',
      plane: D2,
      centerU: wx,
      y0: FLOOR2_Y + 16,
      halfW: 7,
      height: 18,
      isArmored: true,
      paneRecords,
      tint: 0xb2d4e6,
    });
    buildEmbrasureWindow(g, {
      face: 'rear',
      plane: C2,
      centerU: wx,
      y0: FLOOR2_Y + 16,
      halfW: 7,
      height: 18,
      isArmored: true,
      paneRecords,
      tint: 0xb2d4e6,
    });
  }
  for (const wz of [52, 84, 116]) {
    buildEmbrasureWindow(g, {
      face: 'left',
      plane: A2,
      centerU: wz,
      y0: FLOOR2_Y + 16,
      halfW: 7,
      height: 18,
      isArmored: true,
      paneRecords,
      tint: 0xb2d4e6,
    });
    buildEmbrasureWindow(g, {
      face: 'right',
      plane: B2,
      centerU: wz,
      y0: FLOOR2_Y + 16,
      halfW: 7,
      height: 18,
      isArmored: true,
      paneRecords,
      tint: 0xb2d4e6,
    });
  }

  // Story 2 Patrol Legion War Banners (8 clothParts, iron poles firmly embedded into wall)
  for (const [bx, bz, dx, dz, tint] of [
    [56, D2 + 5, 0, 1, 0x8f2629],
    [104, D2 + 5, 0, 1, 0x8f2629],
    [56, C2 - 5, 0, -1, 0x8f2629],
    [104, C2 - 5, 0, -1, 0x8f2629],
    [A2 - 5, 60, -1, 0, 0xc99c3c],
    [A2 - 5, 108, -1, 0, 0xc99c3c],
    [B2 + 5, 60, 1, 0, 0xc99c3c],
    [B2 + 5, 108, 1, 0, 0xc99c3c],
  ]) {
    safeBox(g, bx - dx * 5, PLATE - 5, bz - dz * 5, bx, PLATE - 4, bz, P.iron, 'metal');
    g.box(bx + dx, PLATE - 4, bz + dz, bx + dx, PLATE - 4, bz + dz, P.gold, 'metal');
    bannerRecords.push({
      x: bx,
      y: PLATE - 17,
      z: bz,
      w: +(9 * VS).toFixed(4),
      h: +(22 * VS).toFixed(4),
      yaw: dx !== 0 ? Math.PI / 2 : 0,
      tint,
    });
  }
  // Story 2 Corner Watch Warning Lanterns (solidly bracketed to corner posts, zero detached cells)
  for (const [lx, lz, cx, cz] of [
    [A2 - 3, D2 + 3, A2 - 1, D2 + 1],
    [B2 + 3, D2 + 3, B2 + 1, D2 + 1],
    [A2 - 3, C2 - 3, A2 - 1, C2 - 1],
    [B2 + 3, C2 - 3, B2 + 1, C2 - 1],
  ]) {
    safeBox(g, lx, FLOOR2_Y + 14, lz, cx, FLOOR2_Y + 15, cz, P.iron, 'metal');
    g.box(lx - 1, FLOOR2_Y + 10, lz - 1, lx + 1, FLOOR2_Y + 13, lz + 1, P.lamp, 'emissive_lamp');
    g.box(lx - 1, FLOOR2_Y + 14, lz - 1, lx + 1, FLOOR2_Y + 15, lz + 1, P.iron, 'metal');
  }

  // 4. Double-Eaved Steep Pyramidal Iron-Tile Watch Roof (continuous shell, zero detached cells)
  const cupR = 32;
  for (let dy = 0; dy <= 14; dy++) {
    const inset = Math.round(dy * 1.15);
    const gy = PLATE + dy;
    const x0 = A2 - 6 + inset;
    const x1 = B2 + 6 - inset;
    const z0 = C2 - 6 + inset;
    const z1 = D2 + 6 - inset;
    const col = dy % 4 === 0 ? P.ironTileDark : P.ironTile;
    g.box(x0, gy, z0, x1, gy, z1, col, 'metal');
    // Hollow strictly inside the sloped roof shell while keeping dy = 0..1 ceiling & dy = 14 cupola deck solid
    if (dy >= 2 && dy <= 13 && x0 + 4 < x1 - 4 && z0 + 4 < z1 - 4) {
      g.clearBox(x0 + 4, gy, z0 + 4, x1 - 4, gy, z1 - 4);
    }
  }
  // Solid cupola seating deck at PLATE + 14 connecting lower roof shell directly to cupola base
  g.box(MID_X - cupR - 6, PLATE + 14, MID_Z - cupR - 6, MID_X + cupR + 6, PLATE + 14, MID_Z + cupR + 6, P.ironTileDark, 'metal');

  // Upper clerestory signal cupola collar (gy = PLATE+15..PLATE+26)
  g.box(MID_X - cupR, PLATE + 15, MID_Z - cupR, MID_X + cupR, PLATE + 26, MID_Z + cupR, P.woodDark);
  g.clearBox(MID_X - cupR + 4, PLATE + 15, MID_Z - cupR + 4, MID_X + cupR - 4, PLATE + 25, MID_Z + cupR - 4);
  for (const u of [-16, 0, 16]) {
    g.clearBox(MID_X + u - 4, PLATE + 17, MID_Z + cupR - 4, MID_X + u + 4, PLATE + 23, MID_Z + cupR + 1);
    g.clearBox(MID_X + u - 4, PLATE + 17, MID_Z - cupR - 1, MID_X + u + 4, PLATE + 23, MID_Z - cupR + 4);
    g.clearBox(MID_X - cupR - 1, PLATE + 17, MID_Z + u - 4, MID_X - cupR + 4, PLATE + 23, MID_Z + u + 4);
    g.clearBox(MID_X + cupR - 4, PLATE + 17, MID_Z + u - 4, MID_X + cupR + 1, PLATE + 23, MID_Z + u + 4);
  }

  // Upper steep iron-tile pyramidal spire (gy = PLATE+27..182) solidly seated onto cupola collar
  const spireBase = PLATE + 27;
  const spireH = 38;
  for (let dy = 0; dy <= spireH; dy++) {
    const t = dy / spireH;
    const rx = Math.max(1, Math.round((cupR + 6) * (1 - t * 0.94)));
    const gy = spireBase + dy;
    const col = dy % 6 === 0 ? P.gold : (dy % 3 === 0 ? P.ironTileDark : P.ironTile);
    g.box(MID_X - rx, gy, MID_Z - rx, MID_X + rx, gy, MID_Z + rx, col, 'metal');
    // Keep dy = 0..1 solid eaves deck bridging cupola collar (cupR=32) to spire overhang (cupR+6=38)
    if (dy >= 2 && rx > 4) {
      g.clearBox(MID_X - rx + 3, gy, MID_Z - rx + 3, MID_X + rx - 3, gy, MID_Z + rx - 3);
    }
  }
  // Gilded finial spear & patrol wind vane
  g.box(MID_X - 1, spireBase + spireH, MID_Z - 1, MID_X + 1, spireBase + spireH + 10, MID_Z + 1, P.gold, 'metal');
  g.box(MID_X - 6, spireBase + spireH + 5, MID_Z, MID_X + 6, spireBase + spireH + 6, MID_Z, P.iron, 'metal');

  // 5. True 2-Story Walkable Interior with L-Shaped Even-Aligned Stairwell (rise=2, run=4, width=16)
  // Interior SE & SW oak structural columns (kept completely clear of West/North stairwell)
  for (const [cx, cz] of [[B - 8, D_WALL - 8], [A + 8, D_WALL - 8]]) {
    g.box(cx - 1, FLOOR1_Y + 1, cz - 1, cx + 1, PLATE - 1, cz + 1, P.woodDark);
  }

  // Story 1 Guard Duty Desk, Weapon Rack & Supply Chests on East bay (leaving central entry & L-stair completely clear)
  g.box(B - 18, FLOOR1_Y + 1, 74, B - 8, FLOOR1_Y + 8, 96, P.woodOak);
  g.box(B - 16, FLOOR1_Y + 1, 56, B - 8, FLOOR1_Y + 18, 70, P.woodDark);
  g.box(B - 18, FLOOR1_Y + 1, 102, B - 8, FLOOR1_Y + 8, 114, P.woodOak);

  // L-Shaped Continuous Solid Even-Aligned Staircase (FLOOR1_Y=14 -> Mid-Landing Y=42 -> FLOOR2_Y=68)
  // Slope: rise=2, run=4 (26.6 deg, LOD1 2x downsampling -> rise=1, run=2, still 26.6 deg & unbroken!)
  // Width = 16 voxels (1.0m), even-aligned coordinates for both LOD0 & LOD1 walkability.
  const f1X0 = 36; // A + 8 (even)
  const f1X1 = 51; // width = 16
  const f1Steps = 14; // 14 * 2 = 28 -> midY = 14 + 28 = 42 (even)
  const midY = FLOOR1_Y + f1Steps * 2; // 42
  const midZ0 = 38; // C + 6 (even)
  const midZ1 = 55; // depth = 18

  // Flight 1: ascending North (-Z) from z = 111 down to z = 56
  for (let s = 0; s < f1Steps; s++) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 16, 18, ..., 42
    const sz1 = 111 - s * 4;              // 111, 107, ..., 59
    const sz0 = sz1 - 3;                  // 108, 104, ..., 56
    const treadCol = s % 2 === 0 ? P.woodOak : P.woodPlank;
    g.box(f1X0, FLOOR1_Y + 1, sz0, f1X1, syTop, sz1, P.woodDark);
    g.box(f1X0, syTop - 1, sz0, f1X1, syTop, sz1, treadCol);
    // Clear >= 44 voxels (> 2.75m) headroom directly above every step
    g.clearBox(f1X0, syTop + 1, sz0, f1X1, Math.min(PLATE - 1, syTop + 46), sz1);
  }

  // Generous 1F bottom approach landing (z = 112..126, open to central entrance)
  g.clearBox(f1X0, FLOOR1_Y + 1, 112, f1X1 + 8, FLOOR2_Y - 3, D_WALL - 10);

  // NW Corner Mid-Landing (x = 36..53, z = 38..55, top surface at midY = 42)
  g.box(f1X0, FLOOR1_Y + 1, midZ0, f1X1 + 2, midY, midZ1, P.woodDark);
  g.box(f1X0, midY - 1, midZ0, f1X1 + 2, midY, midZ1, P.woodPlank);
  // Clear entire stairwell shaft above mid-landing through 2F floor up to ceiling (headroom = 75 voxels)
  g.clearBox(f1X0, midY + 1, midZ0, f1X1 + 2, PLATE - 1, midZ1);

  // Flight 2: ascending East (+X) along North wall from x = 54 to x = 105 (13 steps * run 4 = 52 voxels, rise = 26 -> 68)
  const f2Steps = (FLOOR2_Y - midY) / 2; // 13 steps
  const f2Z0 = 38; // even
  const f2Z1 = 53; // width = 16
  for (let s = 0; s < f2Steps; s++) {
    const syTop = midY + (s + 1) * 2; // 44, 46, ..., 68
    const sx0 = 54 + s * 4;           // 54, 58, ..., 102
    const sx1 = sx0 + 3;              // 57, 61, ..., 105
    const treadCol = s % 2 === 0 ? P.woodOak : P.woodPlank;
    g.box(sx0, FLOOR1_Y + 1, f2Z0, sx1, syTop, f2Z1, P.woodDark);
    g.box(sx0, syTop - 1, f2Z0, sx1, syTop, f2Z1, treadCol);
    // Clear full stairwell shaft above every Flight 2 step up to PLATE - 1 (minimum 49 voxels headroom)
    g.clearBox(sx0, syTop + 1, f2Z0, sx1, PLATE - 1, f2Z1);
  }
  // Clear generous 2F upper landing exit (x = 106..125, z = 38..62, completely unobstructed!)
  g.clearBox(106, FLOOR2_Y + 1, 38, B2 - 5, PLATE - 1, 66);

  // Protective 2F oak stairwell guardrail along open South edge of Flight 2 & East edge of Flight 1 cutout
  g.box(f1X1 + 1, FLOOR2_Y + 1, midZ1 + 1, f1X1 + 2, FLOOR2_Y + 11, 87, P.woodDark);
  g.box(f1X1 + 1, FLOOR2_Y + 12, midZ1 + 1, f1X1 + 2, FLOOR2_Y + 12, 87, P.woodOak);
  g.box(f1X1 + 1, FLOOR2_Y + 1, f2Z1 + 1, 101, FLOOR2_Y + 11, f2Z1 + 2, P.woodDark);
  g.box(f1X1 + 1, FLOOR2_Y + 12, f2Z1 + 1, 101, FLOOR2_Y + 12, f2Z1 + 2, P.woodOak);

  // Story 2 Central War-Map Table & Brass Signal Horn Rack (placed well clear of stairwell & upper landing)
  g.box(MID_X - 6, FLOOR2_Y + 1, MID_Z - 6, MID_X + 10, FLOOR2_Y + 8, MID_Z + 10, P.woodDark);
  g.box(MID_X - 4, FLOOR2_Y + 9, MID_Z - 4, MID_X + 8, FLOOR2_Y + 9, MID_Z + 8, P.trim);
  // Signal brass horn rack on East side of observation deck
  g.box(B2 - 14, FLOOR2_Y + 1, MID_Z - 6, B2 - 8, FLOOR2_Y + 14, MID_Z + 14, P.woodDark);
  g.box(B2 - 13, FLOOR2_Y + 8, MID_Z - 2, B2 - 9, FLOOR2_Y + 12, MID_Z + 10, P.gold, 'metal');

  // Interior warm ceiling lamps on both stories (solidly anchored up to ceiling slabs)
  g.box(MID_X, FLOOR2_Y - 10, MID_Z, MID_X, FLOOR2_Y - 2, MID_Z, P.iron, 'metal');
  g.box(MID_X - 2, FLOOR2_Y - 12, MID_Z - 2, MID_X + 2, FLOOR2_Y - 10, MID_Z + 2, P.lamp, 'emissive_lamp');
  g.box(MID_X, PLATE - 10, MID_Z, MID_X, PLATE, MID_Z, P.iron, 'metal');
  g.box(MID_X - 2, PLATE - 12, MID_Z - 2, MID_X + 2, PLATE - 10, MID_Z + 2, P.lamp, 'emissive_lamp');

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
        rotation: [0, p.yaw || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        rotation: [0, b.yaw || 0, 0],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: idx * 0.65,
      }));

  const shellSpec = Object.freeze({
    id: resolvedId,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'fortified_watchtower_plinth_and_barricade_piers',
  });

  const handle = finish(resolvedId, g, ctx, {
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

export default spec;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[7.625,11.125,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.05,"hz":3.6,"floorY":0,"ceiling":9.4562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.2188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.3188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.2188},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.6806,"y":0.9,"z":0.1637},"yaw":3.1416},"contactLocal":{"position":{"x":-0.6806,"y":0.9,"z":-0.5363},"yaw":3.1416},"exitLocal":{"position":{"x":-0.6806,"y":0.9,"z":0.1637},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.7941,"y":0,"z":-0.1044},"yaw":3.1416},"contactLocal":{"position":{"x":0.7941,"y":0,"z":-0.8044},"yaw":3.1416},"exitLocal":{"position":{"x":0.7941,"y":0,"z":-0.1044},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.3188]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.6806,0.9,-0.5363]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.7941,0,-0.8044],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
