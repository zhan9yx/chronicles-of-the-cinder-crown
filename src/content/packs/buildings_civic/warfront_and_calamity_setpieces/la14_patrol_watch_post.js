import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_patrol_watch_post';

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

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 68;
const PLATE = 118;

const PALETTE = Object.freeze({
  foundation: paint('ashlar', 0x4d4c49), // fortified_basalt_plinth
  stone: paint('ashlar', 0x8f8a80), // watchpost_ashlar
  stoneAlt: paint('ashlar', 0x7c776e), // weathered_ashlar
  trim: paint('ashlar', 0xb5afa3), // dressed_stone_trim
  darkStone: paint('ashlar', 0x5c5953), // battered_plinth_stone
  joint: paint('ashlar', 0x67635c), // mortar_joint_stone
  woodOak: paint('timber', 0x7a5130), // oak_structural_timber
  woodDark: paint('timber', 0x4a2f1a), // charred_defensive_oak
  iron: paint('metal', 0x2c3036), // forged_iron
  ironTile: paint('tile', 0x3b424c), // iron_slate_shingle
  ironTileDark: paint('tile', 0x292f36), // dark_slate_shingle
  crimson: paint('silk', 0x8f2629), // garrison_crimson
  gold: paint('metal', 0xc99c3c), // cast_brass_crest
  lamp: paint('glaze', 0xffc864), // beacon_lantern_glow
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

function buildEmbrasureWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, height, isArmored, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const y1 = y0 + height;

  // Deeply recessed window opening
  if (isSide) {
    g.clearBox(plane - outDir * 5, y0, centerU - halfW, plane + outDir, y1, centerU + halfW);
  } else {
    g.clearBox(centerU - halfW, y0, plane - outDir * 5, centerU + halfW, y1, plane + outDir);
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
      rotY: isSide ? Math.PI / 2 : 0,
      tint: tint || 0xa7c6d8,
    });
  }
}

function buildShieldAndWeaponRack(g, xWall, outDir, zCenter, yBase) {
  // Side-mounted oak rack holding twin heater shields & halberds
  const xOut = xWall + outDir * 2;
  g.box(Math.min(xWall, xOut), yBase, zCenter - 10, Math.max(xWall, xOut), yBase + 2, zCenter + 10, PALETTE.woodDark);
  g.box(Math.min(xWall, xOut), yBase + 14, zCenter - 10, Math.max(xWall, xOut), yBase + 16, zCenter + 10, PALETTE.woodDark);
  // Twin vertical halberd shafts + iron blades
  for (const dz of [-8, 8]) {
    g.box(xOut, yBase - 4, zCenter + dz, xOut, yBase + 24, zCenter + dz, PALETTE.woodOak);
    g.box(xOut, yBase + 22, zCenter + dz - 1, xOut, yBase + 28, zCenter + dz + 1, PALETTE.iron, 'metal');
  }
  // Central crimson & gold-rimmed heater shield
  g.box(xOut + outDir, yBase + 4, zCenter - 5, xOut + outDir, yBase + 15, zCenter + 5, PALETTE.crimson);
  g.box(xOut + outDir, yBase + 3, zCenter - 4, xOut + outDir, yBase + 3, zCenter + 4, PALETTE.gold, 'metal');
  g.box(xOut + outDir, yBase + 15, zCenter - 5, xOut + outDir, yBase + 16, zCenter + 5, PALETTE.gold, 'metal');
  g.box(xOut + outDir, yBase + 7, zCenter - 1, xOut + outDir, yBase + 12, zCenter + 1, PALETTE.gold, 'metal');
}

function _s2w6BaseBuild(id, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel >= 1) || false;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Fortified Stone Foundation, Forward Barricade Piers & Steps (gy = 0..14)
  g.box(A - 5, 0, C - 5, B + 5, FLOOR1_Y, D_WALL + 5, PALETTE.foundation);
  // Battered stone base plinth rising around Story 1
  g.box(A - 4, FLOOR1_Y + 1, C - 4, B + 4, FLOOR1_Y + 6, D_WALL + 4, PALETTE.darkStone);
  g.box(A - 3, FLOOR1_Y + 7, C - 3, B + 3, FLOOR1_Y + 11, D_WALL + 3, PALETTE.trim);

  // Front stone entry steps (grounded solidly to gy = 0)
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const z0 = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 16, 0, z0, MID_X + 16, sy, z0 + 1, PALETTE.trim);
  }

  // Forward Outpost Shield-Wall Stone Piers, Cheval-de-Frise Stakes & Cantilevered Road Barrier Arm (grounded to gy = 0)
  for (const [px0, px1] of [[24, 48], [112, 136]]) {
    const bz = D_WALL + 20;
    g.box(px0, 0, bz - 4, px1, FLOOR1_Y + 12, bz + 4, PALETTE.foundation);
    g.box(px0 - 1, FLOOR1_Y + 13, bz - 5, px1 + 1, FLOOR1_Y + 15, bz + 5, PALETTE.trim);
    // Sharpened oak defensive stakes projecting forward
    for (let sx = px0 + 3; sx <= px1 - 3; sx += 6) {
      for (let i = 0; i < 6; i++) {
        g.box(sx, FLOOR1_Y + 6 + i, bz + 4 + i, sx + 1, FLOOR1_Y + 7 + i, bz + 5 + i, PALETTE.woodDark);
      }
    }
  }
  // Pivoted striped timber road-barrier gate arm + counterweight between front piers (leaves center passable underneath)
  g.box(42, FLOOR1_Y + 15, D_WALL + 19, 46, FLOOR1_Y + 26, D_WALL + 21, PALETTE.iron, 'metal');
  for (let i = 0; i <= 42; i++) {
    const bx = 44 + i;
    const by = FLOOR1_Y + 24 + Math.floor(i * 0.45);
    const col = Math.floor(i / 6) % 2 === 0 ? PALETTE.crimson : PALETTE.trim;
    g.box(bx, by, D_WALL + 19, bx, by + 2, D_WALL + 21, col);
  }
  // Outpost warning beacon lamps on front shield piers (emissive_lamp)
  for (const lx of [36, 124]) {
    g.box(lx - 1, FLOOR1_Y + 16, D_WALL + 19, lx + 1, FLOOR1_Y + 24, D_WALL + 21, PALETTE.iron, 'metal');
    g.box(lx - 2, FLOOR1_Y + 25, D_WALL + 18, lx + 2, FLOOR1_Y + 29, D_WALL + 22, PALETTE.lamp, 'emissive_lamp');
    g.box(lx - 3, FLOOR1_Y + 30, D_WALL + 17, lx + 3, FLOOR1_Y + 31, D_WALL + 23, PALETTE.iron, 'metal');
  }

  // 2. Story 1 Fortified Thick Dressed-Stone Guardhouse Shaft (gy = 14..FLOOR2_Y)
  g.box(A, FLOOR1_Y + 1, C, B, FLOOR2_Y, C + 5, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, C, A + 5, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(B - 5, FLOOR1_Y + 1, C, B, FLOOR2_Y, D_WALL, PALETTE.stone);

  // Carve Story 1 walkable interior & lay dressed stone floor
  g.clearBox(A + 6, FLOOR1_Y + 1, C + 6, B - 6, FLOOR2_Y - 2, D_WALL - 6);
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, PALETTE.trim);

  // Story 1 Graduated Stepped Buttresses on all 4 facades (grounded to gy = 0)
  for (const px of [34, 62, 98, 126]) {
    steppedPier(frontStamp, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 4,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 4,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }
  for (const bz of [38, 66, 102, 130]) {
    steppedPier(leftStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 4,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 4,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }

  // Story 1 Front Iron-Banded Arched Guardhouse Entrance Portal
  for (let dx = -9; dx <= 9; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 2);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 9,
    thickness: 3,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });
  // Iron-banded heavy oak portal jambs
  g.box(MID_X - 9, FLOOR1_Y + 1, D_WALL - 2, MID_X - 8, FLOOR1_Y + 25, D_WALL - 1, PALETTE.woodDark);
  g.box(MID_X + 8, FLOOR1_Y + 1, D_WALL - 2, MID_X + 9, FLOOR1_Y + 25, D_WALL - 1, PALETTE.woodDark);
  for (const hy of [FLOOR1_Y + 6, FLOOR1_Y + 18]) {
    g.box(MID_X - 10, hy, D_WALL, MID_X - 7, hy + 1, D_WALL + 1, PALETTE.iron, 'metal');
    g.box(MID_X + 7, hy, D_WALL, MID_X + 10, hy + 1, D_WALL + 1, PALETTE.iron, 'metal');
  }

  // Story 1 Recessed Embrasure Watch Windows on all 4 facades (8 glassPanes)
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
  // Rear center fortified supply shuttered niche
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
      g.box(bx - 1, FLOOR2_Y - 9 + i, D_WALL + Math.min(i, 3), bx + 1, FLOOR2_Y - 7 + i, D_WALL + Math.min(i + 1, 4), PALETTE.woodDark);
      g.box(bx - 1, FLOOR2_Y - 9 + i, C - Math.min(i + 1, 4), bx + 1, FLOOR2_Y - 7 + i, C - Math.min(i, 3), PALETTE.woodDark);
    }
  }
  for (const bz of [38, 52, 68, 84, 100, 116, 130]) {
    for (let i = 0; i <= 5; i++) {
      g.box(A - Math.min(i + 1, 4), FLOOR2_Y - 9 + i, bz - 1, A - Math.min(i, 3), FLOOR2_Y - 7 + i, bz + 1, PALETTE.woodDark);
      g.box(B + Math.min(i, 3), FLOOR2_Y - 9 + i, bz - 1, B + Math.min(i + 1, 4), FLOOR2_Y - 7 + i, bz + 1, PALETTE.woodDark);
    }
  }

  // Continuous 2F oak floor deck & armored iron-strapped timber parapet walls
  g.box(A2, FLOOR2_Y - 2, C2, B2, FLOOR2_Y, D2, PALETTE.woodDark);
  g.box(A2 + 2, FLOOR2_Y, C2 + 2, B2 - 2, FLOOR2_Y, D2 - 2, PALETTE.woodOak);

  // Story 2 armored oak outer walls (thickness 4) with horizontal iron armor bands
  for (let gy = FLOOR2_Y + 1; gy <= PLATE; gy++) {
    const isIronBand = gy === FLOOR2_Y + 4 || gy === FLOOR2_Y + 14 || gy === PLATE - 6 || gy === PLATE - 1;
    const col = isIronBand ? PALETTE.iron : (gy % 5 === 0 ? PALETTE.woodDark : PALETTE.woodOak);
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
      g.box(cx - 1, FLOOR2_Y - 2, cz - 1, cx + 1, PLATE + 1, cz + 1, PALETTE.woodDark);
      g.box(cx - 1, FLOOR2_Y + 12, cz - 1, cx + 1, FLOOR2_Y + 15, cz + 1, PALETTE.iron, 'metal');
      g.box(cx - 1, PLATE - 5, cz - 1, cx + 1, PLATE - 2, cz + 1, PALETTE.iron, 'metal');
    }
  }

  // Projecting vertical armored timber pilasters & iron bolt plates between Story 2 bays on all 4 facades
  for (const px of [34, 64, 96, 126]) {
    g.box(px - 2, FLOOR2_Y - 1, D2 + 1, px + 2, PLATE, D2 + 2, PALETTE.woodDark);
    g.box(px - 2, FLOOR2_Y - 1, C2 - 2, px + 2, PLATE, C2 - 1, PALETTE.woodDark);
    g.box(px - 2, FLOOR2_Y + 12, D2 + 2, px + 2, FLOOR2_Y + 14, D2 + 2, PALETTE.iron, 'metal');
    g.box(px - 2, FLOOR2_Y + 12, C2 - 2, px + 2, FLOOR2_Y + 14, C2 - 2, PALETTE.iron, 'metal');
  }
  for (const pz of [38, 68, 100, 130]) {
    g.box(A2 - 2, FLOOR2_Y - 1, pz - 2, A2 - 1, PLATE, pz + 2, PALETTE.woodDark);
    g.box(B2 + 1, FLOOR2_Y - 1, pz - 2, B2 + 2, PLATE, pz + 2, PALETTE.woodDark);
    g.box(A2 - 2, FLOOR2_Y + 12, pz - 2, A2 - 2, FLOOR2_Y + 14, pz + 2, PALETTE.iron, 'metal');
    g.box(B2 + 2, FLOOR2_Y + 12, pz - 2, B2 + 2, FLOOR2_Y + 14, pz + 2, PALETTE.iron, 'metal');
  }
  // Projecting iron-trimmed cornice band & eaves corbels at PLATE on all 4 facades
  g.box(A2 - 2, PLATE - 2, C2 - 2, B2 + 2, PLATE, C2 + 1, PALETTE.iron, 'metal');
  g.box(A2 - 2, PLATE - 2, D2 - 1, B2 + 2, PLATE, D2 + 2, PALETTE.iron, 'metal');
  g.box(A2 - 2, PLATE - 2, C2 - 2, A2 + 1, PLATE, D2 + 2, PALETTE.iron, 'metal');
  g.box(B2 - 1, PLATE - 2, C2 - 2, B2 + 2, PLATE, D2 + 2, PALETTE.iron, 'metal');

  // Story 2 Panoramic Recessed Armored Watch Windows on all 4 facades (3 per side = 12 glassPanes -> 21 total!)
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

  // Story 2 Warm Watch Warning Lanterns & 8 Patrol Legion War Banners (clothParts = 8 >= 6)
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
    g.box(bx - dx * 5, PLATE - 5, bz - dz * 5, bx, PLATE - 4, bz, PALETTE.iron, 'metal');
    g.box(bx + dx, PLATE - 4, bz + dz, bx + dx, PLATE - 4, bz + dz, PALETTE.gold, 'metal');
    bannerRecords.push({
      x: bx,
      y: PLATE - 17,
      z: bz,
      w: +(9 * VS).toFixed(4),
      h: +(22 * VS).toFixed(4),
      tint,
    });
  }
  for (const [lx, lz] of [[A2 - 3, D2 + 3], [B2 + 3, D2 + 3], [A2 - 3, C2 - 3], [B2 + 3, C2 - 3]]) {
    g.box(lx - 1, FLOOR2_Y + 10, lz - 1, lx + 1, FLOOR2_Y + 13, lz + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(lx - 1, FLOOR2_Y + 14, lz - 1, lx + 1, FLOOR2_Y + 15, lz + 1, PALETTE.iron, 'metal');
  }

  // 4. Double-Eaved Steep Pyramidal Iron-Tile Watch Roof (重檐尖坡铁瓦哨顶)
  // Lower wide cantilevered iron-tile eave skirt (gy = PLATE..PLATE+14)
  for (let dy = 0; dy <= 14; dy++) {
    const inset = Math.round(dy * 1.15);
    const gy = PLATE + dy;
    const col = dy % 4 === 0 ? PALETTE.ironTileDark : PALETTE.ironTile;
    g.box(A2 - 6 + inset, gy, C2 - 6 + inset, B2 + 6 - inset, gy, D2 + 6 - inset, col, 'metal');
    if (dy > 1) {
      g.clearBox(A2 + 4, gy, C2 + 4, B2 - 4, gy, D2 - 4);
    }
  }
  // Upper clerestory signal cupola collar (gy = PLATE+15..PLATE+26)
  const cupR = 32;
  g.box(MID_X - cupR, PLATE + 15, MID_Z - cupR, MID_X + cupR, PLATE + 26, MID_Z + cupR, PALETTE.woodDark);
  g.clearBox(MID_X - cupR + 4, PLATE + 15, MID_Z - cupR + 4, MID_X + cupR - 4, PLATE + 25, MID_Z + cupR - 4);
  for (const u of [-16, 0, 16]) {
    g.clearBox(MID_X + u - 4, PLATE + 17, MID_Z + cupR - 4, MID_X + u + 4, PLATE + 23, MID_Z + cupR + 1);
    g.clearBox(MID_X + u - 4, PLATE + 17, MID_Z - cupR - 1, MID_X + u + 4, PLATE + 23, MID_Z - cupR + 4);
    g.clearBox(MID_X - cupR - 1, PLATE + 17, MID_Z + u - 4, MID_X - cupR + 4, PLATE + 23, MID_Z + u + 4);
    g.clearBox(MID_X + cupR - 4, PLATE + 17, MID_Z + u - 4, MID_X + cupR + 1, PLATE + 23, MID_Z + u + 4);
  }
  // Upper steep iron-tile pyramidal spire (gy = PLATE+27..182)
  const spireBase = PLATE + 27;
  const spireH = 38;
  for (let dy = 0; dy <= spireH; dy++) {
    const t = dy / spireH;
    const rx = Math.max(1, Math.round((cupR + 6) * (1 - t * 0.94)));
    const gy = spireBase + dy;
    const col = dy % 6 === 0 ? PALETTE.gold : (dy % 3 === 0 ? PALETTE.ironTileDark : PALETTE.ironTile);
    g.box(MID_X - rx, gy, MID_Z - rx, MID_X + rx, gy, MID_Z + rx, col, 'metal');
    if (rx > 4) {
      g.clearBox(MID_X - rx + 2, gy, MID_Z - rx + 2, MID_X + rx - 2, gy, MID_Z + rx - 2);
    }
  }
  // Gilded finial spear & patrol wind vane
  g.box(MID_X - 1, spireBase + spireH, MID_Z - 1, MID_X + 1, spireBase + spireH + 10, MID_Z + 1, PALETTE.gold, 'metal');
  g.box(MID_X - 6, spireBase + spireH + 5, MID_Z, MID_X + 6, spireBase + spireH + 6, MID_Z, PALETTE.iron, 'metal');

  // 5. True 2-Story Walkable Interior (Story 1 Guardroom + Stairs; Story 2 Panoramic Observation Room + Horn Rack)
  // Interior corner oak columns
  for (const cx of [A + 8, B - 8]) {
    for (const cz of [C + 8, D_WALL - 8]) {
      g.box(cx - 1, FLOOR1_Y + 1, cz - 1, cx + 1, PLATE - 2, cz + 1, PALETTE.woodDark);
    }
  }

  // Story 1 Guard Duty Desk, Weapon Rack & Supply Chests (keeping central entry clear)
  g.box(B - 18, FLOOR1_Y + 1, 74, B - 8, FLOOR1_Y + 8, 96, PALETTE.woodOak);
  g.box(B - 16, FLOOR1_Y + 1, 44, B - 8, FLOOR1_Y + 18, 60, PALETTE.woodDark);
  g.box(46, FLOOR1_Y + 1, C + 8, 68, FLOOR1_Y + 8, C + 16, PALETTE.woodOak);

  // Walkable Interior Timber-and-Stone Staircase ascending along West wall from Story 1 to Story 2
  for (let step = 0; step < 27; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 42 + step * 2;
    if (sz <= 98 && sy <= FLOOR2_Y) {
      g.box(A + 8, FLOOR1_Y + 1, sz, A + 18, sy, sz + 1, PALETTE.woodOak);
    }
  }
  g.clearBox(A + 8, FLOOR2_Y - 1, 72, A + 19, FLOOR2_Y + 1, 102);
  g.box(A + 20, FLOOR2_Y + 1, 72, A + 21, FLOOR2_Y + 10, 102, PALETTE.woodDark);

  // Story 2 Central War-Map Table & Brass Signal Horn Rack (二层四向视野巡防观察室与号角架)
  g.box(MID_X - 8, FLOOR2_Y + 1, MID_Z - 8, MID_X + 8, FLOOR2_Y + 8, MID_Z + 8, PALETTE.woodDark);
  g.box(MID_X - 6, FLOOR2_Y + 9, MID_Z - 6, MID_X + 6, FLOOR2_Y + 9, MID_Z + 6, PALETTE.trim);
  // Signal brass horn rack on East side of observation deck
  g.box(B2 - 14, FLOOR2_Y + 1, MID_Z - 10, B2 - 8, FLOOR2_Y + 14, MID_Z + 10, PALETTE.woodDark);
  g.box(B2 - 13, FLOOR2_Y + 8, MID_Z - 6, B2 - 9, FLOOR2_Y + 12, MID_Z + 6, PALETTE.gold, 'metal');

  // Interior warm ceiling lamps on both stories
  g.box(MID_X, FLOOR2_Y - 10, MID_Z, MID_X, FLOOR2_Y - 2, MID_Z, PALETTE.iron, 'metal');
  g.box(MID_X - 2, FLOOR2_Y - 12, MID_Z - 2, MID_X + 2, FLOOR2_Y - 10, MID_Z + 2, PALETTE.lamp, 'emissive_lamp');
  g.box(MID_X, PLATE - 10, MID_Z, MID_X, PLATE - 2, MID_Z, PALETTE.iron, 'metal');
  g.box(MID_X - 2, PLATE - 12, MID_Z - 2, MID_X + 2, PLATE - 10, MID_Z + 2, PALETTE.lamp, 'emissive_lamp');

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
        amplitude: 0.06,
        phase: idx * 0.65,
      }));

  const shellSpec = Object.freeze({
    id,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.2188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.3188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.2188},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.6806,"y":0.9,"z":0.1637},"yaw":3.1416},"contactLocal":{"position":{"x":-0.6806,"y":0.9,"z":-0.5363},"yaw":3.1416},"exitLocal":{"position":{"x":-0.6806,"y":0.9,"z":0.1637},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.7941,"y":0,"z":-0.1044},"yaw":3.1416},"contactLocal":{"position":{"x":0.7941,"y":0,"z":-0.8044},"yaw":3.1416},"exitLocal":{"position":{"x":0.7941,"y":0,"z":-0.1044},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.3188]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.6806,0.9,-0.5363]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.7941,0,-0.8044],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.3626,12.8,9.7376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.6093,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.3794,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.6093,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.3794,"z":0,"hx":1.4944,"hz":3.3963,"floorY":0,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.5344,"z":0,"hx":1.3394,"hz":3.3963,"floorY":0,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.3794,"z":0,"hx":1.4944,"hz":3.3963,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.5344,"z":0,"hx":1.3394,"hz":3.3963,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.6322,0,0],[0.8647,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.6322,3.5,0],[0.8647,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.3794,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.5344,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.3794,3.5,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.5344,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.6093,"z":0,"hx":1.2645,"hz":3.3963,"floorY":0,"ceiling":3.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.3045,"z":0,"hx":1.5694,"hz":3.3963,"floorY":0,"ceiling":3.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.6093,"z":0,"hx":1.2645,"hz":3.3963,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.3045,"z":0,"hx":1.5694,"hz":3.3963,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.977,0,0],[0.5198,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.977,3.5,0],[0.5198,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.6093,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.3045,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.6093,3.5,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.3045,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
