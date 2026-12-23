import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_dwarf_copperfurnace_smithy';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 196;
const H = 168;
const D = 180;

const A = 30;
const B = 166;
const C = 30;
const D_WALL = 150;
const MID_X = 98;
const MID_Z = 90;

const FLOOR_Y = GRADE; // 14
const MID_Y = 52;
const PLATE = 92;

const PALETTE = Object.freeze({
  basaltDark: paint('ashlar', 0x4b4f54), // dark_basalt_plinth
  graniteMid: paint('ashlar', 0x6b7075), // dwarf_granite_wall
  graniteLight: paint('ashlar', 0x8d9296), // dressed_granite_trim
  stoneJoint: 0x3b3e42, // recessed_mortar_joint
  slateRoof: paint('tile', 0x3e4752), // heavy_slate_roof
  slateLight: paint('tile', 0x566270), // sunlit_slate_course
  copperBright: paint('metal', 0xc87442), // burnished_copper_furnace
  copperMid: paint('metal', 0xa15830), // forged_copper_band
  copperDark: 0x6e3a20, // shaded_copper_ironwork
  copperPatina: paint('tile', 0x52857a), // verdigris_copper_cap
  bronze: paint('metal', 0xb58942), // cast_bronze_trim
  ironDark: 0x2e3136, // forged_iron_anvil
  ironSteel: 0x626973, // quenched_steel_tool
  oakDark: paint('timber', 0x593c24), // structural_dark_oak
  oakWarm: paint('timber', 0x825836), // sawn_oak_plank
  leatherTan: paint('plaster', 0x99653d), // bellows_tanned_leather
  lamp: 0xffc86b, // emissive_lamp
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

const WATER_BASIN = Object.freeze({
  kind: 'quenching_trough',
  shape: 'rect',
  minX: +((49 - MID_X) * VS).toFixed(4),
  maxX: +((63 - MID_X) * VS).toFixed(4),
  minY: +((FLOOR_Y + 3 - GRADE) * VS).toFixed(4),
  maxY: +((FLOOR_Y + 12 - GRADE) * VS).toFixed(4),
  waterLevelY: +((FLOOR_Y + 10 - GRADE) * VS).toFixed(4),
  minZ: +((111 - MID_Z) * VS).toFixed(4),
  maxZ: +((121 - MID_Z) * VS).toFixed(4),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dwarf_copperfurnace_smithy',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: WATER_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR_Y) * VS).toFixed(4)]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(24 * VS).toFixed(4),
    heightMeters: +(38 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'forging_anvil_and_quenching_bay',
      name: '西侧锻打铁砧与石砌淬火工坊区',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((106 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'copper_furnace_and_bellows_hearth',
      name: '东侧铜炉熔炼与风箱鼓风区',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((106 - MID_X) * VS).toFixed(3),
        maxX: +((B - 16 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) {
    h.groundOffsetY = 0;
    return h;
  }
  const shiftedBounds = new Set();
  const shiftBox = (box) => {
    if (!box?.min || !box?.max || shiftedBounds.has(box)) return;
    shiftedBounds.add(box);
    box.min.y = +(box.min.y + dy).toFixed(5);
    box.max.y = +(box.max.y + dy).toFixed(5);
  };
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += dy;
      }
    }
    shiftBox(buf.bounds);
  }
  shiftBox(h.object3D?.bounds);
  shiftBox(h.bounds);
  h.groundOffsetY = 0;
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
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

function buildDwarfGrilleWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - 4, plane + outDir * 2);
    const zMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    // Heavy chamfered stone sill and copper-clad lintel hood
    g.box(centerU - halfW - 3, y0 - 3, plane - 1, centerU + halfW + 3, y0 - 1, plane + outDir * 3, PALETTE.graniteLight);
    g.box(centerU - halfW - 3, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 4, plane + outDir * 3, PALETTE.copperMid, 'metal');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, PALETTE.basaltDark);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, PALETTE.basaltDark);
    // Dwarven geometric copper-iron mullions
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, PALETTE.bronze, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, PALETTE.bronze, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * 0.2,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd4e2e8,
    });
  } else {
    const xMin = Math.min(plane - 4, plane + outDir * 2);
    const xMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 3, centerU - halfW - 3, plane + outDir * 3, y0 - 1, centerU + halfW + 3, PALETTE.graniteLight);
    g.box(plane - 1, y1 + 1, centerU - halfW - 3, plane + outDir * 3, y1 + 4, centerU + halfW + 3, PALETTE.copperMid, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, PALETTE.basaltDark);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, PALETTE.basaltDark);
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, PALETTE.bronze, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, PALETTE.bronze, 'metal');
    paneRecords.push({
      x: plane + outDir * 0.2,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xd4e2e8,
    });
  }
}

function buildForgeLantern(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, PALETTE.ironDark, 'metal');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.copperMid, 'metal');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lamp, 'emissive_lamp');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, 'metal');
}

function _s2w6BaseBuild(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Heavy Grounded Gray-Stone Dwarven Plinth & Forging Shed Base (100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR_Y + 6, D_WALL + 4, PALETTE.basaltDark);
  for (let sy = 3; sy <= FLOOR_Y + 4; sy += 4) {
    g.box(A - 5, sy, C - 5, B + 5, sy + 1, D_WALL + 5, sy % 8 === 3 ? PALETTE.graniteMid : PALETTE.graniteLight);
  }
  // Front broad stone ramp/steps grounded to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 18, 0, sz, MID_X + 18, sy, sz + 1, PALETTE.graniteLight);
  }

  // 2. Main 1-Story Heavy Stone & Riveted-Copper Smithy Shell
  g.box(A, FLOOR_Y + 7, C, B, PLATE, C + 5, PALETTE.graniteMid);
  g.box(A, FLOOR_Y + 7, D_WALL - 5, B, PLATE, D_WALL, PALETTE.graniteMid);
  g.box(A, FLOOR_Y + 7, C, A + 5, PLATE, D_WALL, PALETTE.graniteMid);
  g.box(B - 5, FLOOR_Y + 7, C, B, PLATE, D_WALL, PALETTE.graniteMid);

  // Carve spacious walkable smithy hall & lay heavy basalt flagstone floor
  g.clearBox(A + 6, FLOOR_Y + 1, C + 6, B - 6, PLATE - 1, D_WALL - 6);
  g.box(A + 5, FLOOR_Y, C + 5, B - 5, FLOOR_Y, D_WALL - 5, PALETTE.basaltDark);

  // Projecting copper-riveted horizontal stringcourses & dwarven stepped cornice bands on all 4 facades
  for (const [by, col, mat] of [
    [FLOOR_Y + 10, PALETTE.graniteLight, undefined],
    [MID_Y - 2, PALETTE.copperMid, 'metal'],
    [MID_Y + 1, PALETTE.bronze, 'metal'],
    [PLATE - 4, PALETTE.copperDark, 'metal'],
    [PLATE - 1, PALETTE.copperBright, 'metal'],
  ]) {
    g.box(A - 2, by, C - 2, B + 2, by + 1, C + 1, col, mat);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, col, mat);
    g.box(A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, col, mat);
    g.box(B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, col, mat);
  }

  // Heavy Dwarven Stepped Buttress Piers & Bronze Eave Corbels on all 4 facades
  for (const px of [A + 4, 62, MID_X - 18, MID_X + 18, 134, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.basaltDark,
      trim: PALETTE.copperBright,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.basaltDark,
      trim: PALETTE.copperBright,
    });
    g.box(px - 1, PLATE - 10, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, PALETTE.bronze, 'metal');
    g.box(px - 1, PLATE - 10, C - 4, px + 1, PLATE - 2, C - 1, PALETTE.bronze, 'metal');
  }
  for (const pz of [C + 4, 62, MID_Z, 118, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.basaltDark,
      trim: PALETTE.copperBright,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.basaltDark,
      trim: PALETTE.copperBright,
    });
    g.box(A - 4, PLATE - 10, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.bronze, 'metal');
    g.box(B + 1, PLATE - 10, pz - 1, B + 4, PLATE - 2, pz + 1, PALETTE.bronze, 'metal');
  }

  // Dwarven geometric vertical bronze ribs & relief ashlar bossing on all 4 walls
  for (let rx = A + 14; rx <= B - 14; rx += 12) {
    g.box(rx, FLOOR_Y + 12, C - 2, rx + 1, MID_Y - 3, C, PALETTE.graniteLight);
    g.box(rx, FLOOR_Y + 12, D_WALL, rx + 1, MID_Y - 3, D_WALL + 2, PALETTE.graniteLight);
  }
  for (let rz = C + 14; rz <= D_WALL - 14; rz += 12) {
    g.box(A - 2, FLOOR_Y + 12, rz, A, MID_Y - 3, rz + 1, PALETTE.graniteLight);
    g.box(B, FLOOR_Y + 12, rz, B + 2, MID_Y - 3, rz + 1, PALETTE.graniteLight);
  }

  // 3. Open Walkable Dwarven Forging Arch Portals (Front wide forge bay + Rear ore-cart gate)
  for (let dx = -12; dx <= 12; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 6, MID_X + dx, FLOOR_Y + archH, D_WALL + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR_Y + 28,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: PALETTE.graniteLight,
    joint: PALETTE.stoneJoint,
    key: PALETTE.copperBright,
  });
  // Copper hammer-and-anvil guild plaque above Front portal
  g.box(MID_X - 8, FLOOR_Y + 46, D_WALL + 1, MID_X + 8, FLOOR_Y + 52, D_WALL + 3, PALETTE.copperMid, 'metal');
  g.box(MID_X - 4, FLOOR_Y + 48, D_WALL + 3, MID_X + 4, FLOOR_Y + 50, D_WALL + 4, PALETTE.bronze, 'metal');

  for (let dx = -9; dx <= 9; dx++) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(68 + dx, FLOOR_Y + 1, C - 5, 68 + dx, FLOOR_Y + archH, C + 6);
  }
  archRing(rearStamp, {
    center: 68,
    spring: FLOOR_Y + 24,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PALETTE.graniteLight,
    joint: PALETTE.stoneJoint,
    key: PALETTE.copperBright,
  });

  // 4. East-Gable Riveted Copper Smelting Furnace & Tall Hollow-Flue Chimney (gy = 0..158, NO flames/smoke!)
  const chimZ0 = MID_Z - 14;
  const chimZ1 = MID_Z + 14;
  // Grounded stone & hammered-copper furnace base (solid down to gy = 0)
  g.box(B - 16, 0, chimZ0, B + 9, FLOOR_Y + 32, chimZ1, PALETTE.basaltDark);
  // Hammered copper smelting hood & riveted bronze bands
  g.box(B - 15, FLOOR_Y + 26, chimZ0 + 1, B + 8, FLOOR_Y + 44, chimZ1 - 1, PALETTE.copperMid, 'metal');
  g.box(B - 16, FLOOR_Y + 26, chimZ0, B + 9, FLOOR_Y + 28, chimZ1, PALETTE.bronze, 'metal');
  g.box(B - 13, FLOOR_Y + 45, chimZ0 + 3, B + 8, PLATE + 8, chimZ1 - 3, PALETTE.copperDark, 'metal');
  // Tall copper-banded basalt chimney stack rising above roof ridge (y = PLATE + 9..158)
  g.box(B - 7, PLATE + 9, MID_Z - 9, B + 7, 156, MID_Z + 9, PALETTE.graniteMid);
  for (const bandY of [PLATE + 16, PLATE + 30, PLATE + 44, 150, 155]) {
    g.box(B - 8, bandY, MID_Z - 10, B + 8, bandY + 2, MID_Z + 10, PALETTE.copperBright, 'metal');
  }
  // Carve CLEAN EMPTY furnace firebox (open westward into smithy) + CONTINUOUS HOLLOW FLUE straight to open sky (y = 160)
  g.clearBox(B - 18, FLOOR_Y + 9, MID_Z - 8, B + 2, FLOOR_Y + 25, MID_Z + 8);
  g.clearBox(B - 3, FLOOR_Y + 25, MID_Z - 4, B + 3, 160, MID_Z + 4);
  // Stone hearth apron ledge in front of empty firebox
  g.box(B - 20, FLOOR_Y + 1, MID_Z - 11, B - 16, FLOOR_Y + 8, MID_Z + 11, PALETTE.graniteLight);

  // 5. Exterior Left-Side Covered Ore Bin & Tool Alcove (grounded to gy = 0)
  g.box(A - 12, 0, 68, A - 1, FLOOR_Y + 10, 112, PALETTE.basaltDark);
  g.clearBox(A - 10, FLOOR_Y + 3, 72, A - 2, FLOOR_Y + 11, 108);
  g.box(A - 9, FLOOR_Y + 3, 74, A - 3, FLOOR_Y + 7, 106, PALETTE.copperDark, 'metal');
  // Grounded copper-trimmed timber shed posts & sloped copper lean-to roof over ore bin
  for (const oz of [70, 90, 110]) {
    g.box(A - 12, 0, oz - 1, A - 10, FLOOR_Y + 34, oz + 1, PALETTE.oakDark);
  }
  for (let i = 0; i <= 12; i++) {
    const oy = FLOOR_Y + 33 + Math.floor(i * 0.6);
    g.box(A - 13 + i, oy, 66, A - 12 + i, oy + 1, 114, i % 3 === 0 ? PALETTE.copperPatina : PALETTE.copperMid, 'metal');
  }

  // 6. Pass-Through Dwarven Grille Real Glass Windows (16 glassPanes)
  // Front Facade: 2 lower + 2 upper clerestory (4 glassPanes)
  for (const wx of [48, 148]) {
    buildDwarfGrilleWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildDwarfGrilleWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: MID_Y + 10,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }

  // Rear Facade: 2 lower + 2 upper clerestory (4 glassPanes)
  for (const wx of [112, 148]) {
    buildDwarfGrilleWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
  }
  for (const wx of [48, 112]) {
    buildDwarfGrilleWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: MID_Y + 10,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }

  // Left Facade: 2 lower (flanking ore bin) + 2 upper clerestory (4 glassPanes)
  for (const wz of [48, 132]) {
    buildDwarfGrilleWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildDwarfGrilleWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: MID_Y + 10,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }

  // Right Facade (flanking copper furnace & chimney): 2 lower + 2 upper (4 glassPanes)
  for (const wz of [50, 130]) {
    buildDwarfGrilleWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildDwarfGrilleWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: MID_Y + 10,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }

  // 7. Heavy Slate & Copper-Ribbed Pitched Gable Roof (East-West Ridge) + Raised Forge Ventilator Monitor
  const roofStartY = PLATE + 1;
  const roofPeakH = 44;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfD = Math.max(4, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.38));
    const gy = roofStartY + dy;
    const isCopperRib = dy % 6 === 0 || dy >= roofPeakH - 2;
    const col = isCopperRib ? PALETTE.copperPatina : (dy % 2 === 0 ? PALETTE.slateRoof : PALETTE.slateLight);
    g.box(A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, col, isCopperRib ? 'metal' : undefined);
    if (halfD > 6 && dy < roofPeakH - 3) {
      g.clearBox(A + 4, gy, MID_Z - halfD + 4, B - 4, gy, MID_Z + halfD - 4);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      g.box(A, gy, MID_Z - gableHalf, A + 4, gy, MID_Z + gableHalf, PALETTE.graniteMid);
      g.box(B - 4, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, PALETTE.graniteMid);
      g.box(A - 2, gy, MID_Z - gableHalf - 2, A, gy, MID_Z - gableHalf, PALETTE.copperMid, 'metal');
      g.box(A - 2, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 2, PALETTE.copperMid, 'metal');
      g.box(B, gy, MID_Z - gableHalf - 2, B + 2, gy, MID_Z - gableHalf, PALETTE.copperMid, 'metal');
      g.box(B, gy, MID_Z + gableHalf, B + 2, gy, MID_Z + gableHalf + 2, PALETTE.copperMid, 'metal');
    }
  }
  // Copper ridge ventilator hood & dwarven bronze ridge cresting
  g.box(56, roofStartY + roofPeakH + 1, MID_Z - 7, 134, roofStartY + roofPeakH + 6, MID_Z + 7, PALETTE.copperDark, 'metal');
  g.box(54, roofStartY + roofPeakH + 7, MID_Z - 9, 136, roofStartY + roofPeakH + 9, MID_Z + 9, PALETTE.copperPatina, 'metal');
  for (let gx = 60; gx <= 130; gx += 14) {
    g.box(gx, roofStartY + roofPeakH + 10, MID_Z, gx + 1, roofStartY + roofPeakH + 14, MID_Z, PALETTE.bronze, 'metal');
  }
  // Re-clear chimney hollow flue cleanly through the roof slope to open sky!
  g.clearBox(B - 3, FLOOR_Y + 25, MID_Z - 4, B + 3, 160, MID_Z + 4);

  // 8. Forge Eave Cloth Awnings & Dwarven Smithy Guild Banners (10 clothParts)
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 4 Front forge eave awnings & portal guild banners
    [48, PLATE - 10, D_WALL + 4, 18, 16, 0x9e3b2e],
    [148, PLATE - 10, D_WALL + 4, 18, 16, 0x9e3b2e],
    [MID_X - 18, PLATE - 16, D_WALL + 5, 10, 24, 0xd4a448],
    [MID_X + 18, PLATE - 16, D_WALL + 5, 10, 24, 0xd4a448],
    // 2 Left smithy awning drapes
    [A - 4, PLATE - 10, 50, 16, 16, 0x456b66],
    [A - 4, PLATE - 10, 130, 16, 16, 0x456b66],
    // 2 Right eave guild banners flanking chimney
    [B + 4, PLATE - 14, 52, 12, 22, 0x9e3b2e],
    [B + 4, PLATE - 14, 128, 12, 22, 0x9e3b2e],
    // 2 Rear eave shade cloths
    [48, PLATE - 10, C - 4, 16, 16, 0xd4a448],
    [148, PLATE - 10, C - 4, 16, 16, 0x456b66],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 9. Walkable Smithy Interior: Anvil, Dry-Laid Stone Quenching Trough Cavity, Bellows, Hammer Rack & Lanterns
  // Heavy iron anvil mounted on iron-banded oak stump (center-west forge floor)
  g.box(71, FLOOR_Y + 1, 86, 81, FLOOR_Y + 10, 96, PALETTE.oakDark);
  g.box(70, FLOOR_Y + 4, 85, 82, FLOOR_Y + 5, 97, PALETTE.ironDark, 'metal');
  g.box(72, FLOOR_Y + 11, 87, 80, FLOOR_Y + 13, 95, PALETTE.ironDark, 'metal');
  g.box(73, FLOOR_Y + 14, 88, 79, FLOOR_Y + 16, 94, PALETTE.ironDark, 'metal');
  g.box(69, FLOOR_Y + 17, 87, 83, FLOOR_Y + 20, 95, PALETTE.ironSteel, 'metal');
  g.box(84, FLOOR_Y + 18, 89, 88, FLOOR_Y + 20, 93, PALETTE.ironSteel, 'metal'); // Anvil horn

  // Dry-Laid Stone Quenching Trough Cavity (NO static water voxels! Matched to spec.waterBasin)
  g.box(46, FLOOR_Y + 1, 108, 66, FLOOR_Y + 13, 124, PALETTE.graniteMid);
  g.box(46, FLOOR_Y + 12, 108, 66, FLOOR_Y + 13, 124, PALETTE.graniteLight);
  g.clearBox(49, FLOOR_Y + 3, 111, 63, FLOOR_Y + 14, 121);

  // Hinged Leather-and-Timber Forge Bellows feeding the Copper Furnace tuyere
  g.box(122, FLOOR_Y + 1, 52, 144, FLOOR_Y + 9, 68, PALETTE.oakWarm);
  g.box(124, FLOOR_Y + 10, 54, 142, FLOOR_Y + 15, 66, PALETTE.leatherTan);
  g.box(122, FLOOR_Y + 16, 52, 144, FLOOR_Y + 18, 68, PALETTE.oakDark);
  // Copper tuyere pipe from bellows into furnace side
  g.box(144, FLOOR_Y + 11, 59, B - 15, FLOOR_Y + 13, 61, PALETTE.copperBright, 'metal');
  g.box(144, FLOOR_Y + 11, 61, 147, FLOOR_Y + 13, 76, PALETTE.copperBright, 'metal');

  // Forging Hammer, Tongs & Copper Ingot Rack along West inner wall
  g.box(A + 7, FLOOR_Y + 1, 50, A + 14, FLOOR_Y + 22, 94, PALETTE.oakDark);
  g.clearBox(A + 8, FLOOR_Y + 12, 52, A + 15, FLOOR_Y + 20, 92);
  // Copper ingots on lower shelf
  for (let iz = 56; iz <= 88; iz += 8) {
    g.box(A + 9, FLOOR_Y + 12, iz, A + 13, FLOOR_Y + 14, iz + 5, PALETTE.copperBright, 'metal');
  }
  // Hanging forging hammers & tongs on upper rail
  for (let hz = 56; hz <= 88; hz += 8) {
    g.box(A + 11, FLOOR_Y + 22, hz, A + 11, FLOOR_Y + 30, hz, PALETTE.oakWarm);
    g.box(A + 10, FLOOR_Y + 30, hz - 2, A + 12, FLOOR_Y + 33, hz + 2, PALETTE.ironSteel, 'metal');
  }

  // Interior overhead timber roof trusses & warm caged forge lanterns (emissive_lamp)
  for (const lx of [66, 126]) {
    g.box(lx - 1, PLATE - 5, C + 5, lx + 1, PLATE - 2, D_WALL - 5, PALETTE.oakDark);
    buildForgeLantern(g, lx, PLATE - 15, 68);
    buildForgeLantern(g, lx, PLATE - 15, 112);
  }
  // Exterior front portal flanking forge lanterns
  buildForgeLantern(g, MID_X - 15, FLOOR_Y + 34, D_WALL + 4);
  buildForgeLantern(g, MID_X + 15, FLOOR_Y + 34, D_WALL + 4);

  // Align glass panes & cloth parts to exact occupied mesh center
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
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.05,
        phase: idx * 0.65,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
    waterBasin: WATER_BASIN,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dwarven_basalt_plinth_and_copper_furnace_base',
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.1875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.2875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.1875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0434,"y":0,"z":0.0844},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0434,"y":0,"z":-0.6656},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0434,"y":0,"z":0.0844},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0434,"y":0,"z":-0.0987},"yaw":3.1416},"contactLocal":{"position":{"x":1.0434,"y":0,"z":-0.7987},"yaw":3.1416},"exitLocal":{"position":{"x":1.0434,"y":0,"z":-0.0987},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.0875},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.2375},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.0875},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.2875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0434,0,-0.6656],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0434,0,-0.7987],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.2375]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.7376,10.675,9.675],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1147,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-1.8126,"z":0,"hx":1.9637,"hz":3.3725,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.0037,"z":0,"hx":1.7726,"hz":3.3725,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.8307,0,0],[1.1174,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-1.8126,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.0037,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.1147,"z":0,"hx":1.6616,"hz":3.3725,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":1.7016,"z":0,"hx":2.0748,"hz":3.3725,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.2839,0,0],[0.6642,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.1147,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[1.7016,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c6_homeland_dwarf_copperfurnace_smithy_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c6_homeland_dwarf_copperfurnace_smithy_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
