import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_loom_indigo_dyeworks';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 208;
const H = 180;
const D = 208;

const A = 32;
const B = 160;
const C = 32;
const D_WALL = 176;
const MID_X = 96;
const MID_Z = 104;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 68;
const PLATE = 120;

// Twin open-air indigo dye vat cavities on Right side-yard terrace (zero baked water voxels!)
const VAT_BED_Y = 8;
const VAT_RIM_Y = 20;
const VAT_WATER_Y = 16;

const PALETTE = Object.freeze({
  foundation: 0x575652,
  stone: 0xc2b9a7,
  stoneAlt: 0xb1a896,
  trim: 0xddd4c2,
  darkStone: 0x6f6a62,
  indigoStone: 0x3b4a62,
  joint: 0x867f73,
  woodOak: 0x885b35,
  woodDark: 0x52361f,
  tileRoof: 0x455666,
  tileDark: 0x32404d,
  indigoCloth: 0x24487c,
  moonWhite: 0xe6e0d2,
  ochreRed: 0x9c3f30,
  iron: 0x2e3237,
  gold: 0xcfa03e,
  lamp: 0xffd27a,
});

// Semantic material surface craft (VoxelV3SurfaceCraft.paint, 1-voxel native sampling):
// stone_masonry: foundation, stone, stoneAlt, trim, darkStone, indigoStone, joint; timber_frame: woodOak, woodDark; roof_tile: tileRoof, tileDark; forged_metal: iron, gold
const SURF = Object.freeze({
  foundation: paint('ashlar', PALETTE.foundation),
  stone: paint('ashlar', PALETTE.stone),
  stoneAlt: paint('ashlar', PALETTE.stoneAlt),
  trim: paint('ashlar', PALETTE.trim),
  darkStone: paint('ashlar', PALETTE.darkStone),
  indigoStone: paint('ashlar', PALETTE.indigoStone),
  joint: paint('ashlar', PALETTE.joint),
  woodOak: paint('timber', PALETTE.woodOak),
  woodDark: paint('timber', PALETTE.woodDark),
  tileRoof: paint('tile', PALETTE.tileRoof),
  tileDark: paint('tile', PALETTE.tileDark),
  iron: paint('metal', PALETTE.iron),
  gold: paint('metal', PALETTE.gold),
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

const waterBasin = Object.freeze({
  bedY: +((VAT_BED_Y - GRADE) * VS).toFixed(4),
  rimY: +((VAT_RIM_Y - GRADE) * VS).toFixed(4),
  reservedWaterLevelY: +((VAT_WATER_Y - GRADE) * VS).toFixed(4),
  northDyeVat: Object.freeze({
    minX: +((168 - MID_X) * VS).toFixed(4),
    maxX: +((184 - MID_X) * VS).toFixed(4),
    minZ: +((64 - MID_Z) * VS).toFixed(4),
    maxZ: +((96 - MID_Z) * VS).toFixed(4),
  }),
  southDyeVat: Object.freeze({
    minX: +((168 - MID_X) * VS).toFixed(4),
    maxX: +((184 - MID_X) * VS).toFixed(4),
    minZ: +((112 - MID_Z) * VS).toFixed(4),
    maxZ: +((144 - MID_Z) * VS).toFixed(4),
  }),
  hasBakedWaterVoxels: false,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'loom_indigo_dyeworks',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin,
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
    widthMeters: +(20 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'indigo_dye_front_hall_and_cloth_store',
      name: '一层靛蓝浸染前厅与布匹堆栈',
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
      id: 'upper_heavy_loom_weaving_hall',
      name: '二层重型木织布机工坊大厅',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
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

function buildTimberLatticeWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const totalH = straightH + archR;

  for (let dy = 0; dy <= totalH; dy++) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      g.clearBox(plane - outDir * 5, gy, centerU - span, plane + outDir, gy, centerU + span);
    } else {
      g.clearBox(centerU - span, gy, plane - outDir * 5, centerU + span, gy, plane + outDir);
    }
  }

  // Projecting stone sill + timber corbels
  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, SURF.trim);
  stamp(centerU - halfW - 1, y0 - 3, 0, centerU - halfW + 1, y0 - 2, 2, SURF.woodDark);
  stamp(centerU + halfW - 1, y0 - 3, 0, centerU + halfW + 1, y0 - 2, 2, SURF.woodDark);

  // Molded stone jambs
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, SURF.trim);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, SURF.trim);

  // Arched stone hood & keystone
  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: SURF.trim,
    joint: SURF.joint,
    key: PALETTE.indigoCloth,
  });

  // Recessed timber lattice muntins
  const midY1 = y0 + Math.floor(straightH * 0.45);
  const midY2 = y0 + Math.floor(straightH * 0.85);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, SURF.woodDark);
  stamp(centerU - halfW + 1, midY1, -1, centerU + halfW - 1, midY1, -1, SURF.woodDark);
  stamp(centerU - halfW + 1, midY2, -1, centerU + halfW - 1, midY2, -1, SURF.woodDark);

  if (paneRecords) {
    const paneY = y0 + (straightH + archR * 0.5) * 0.5;
    const paneP = plane - outDir * 1.5;
    paneRecords.push({
      x: isSide ? paneP : centerU,
      y: paneY,
      z: isSide ? centerU : paneP,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((straightH + archR * 0.65) * VS).toFixed(4),
      rotY: isSide ? Math.PI / 2 : 0,
      tint: tint || 0xb4d6e8,
    });
  }
}

function buildHeavyWeavingLoom(g, cx, cz, floorY, clothColor) {
  // Heavy timber weaving loom frame on Story 2
  g.box(cx - 10, floorY + 1, cz - 7, cx - 8, floorY + 22, cz - 5, SURF.woodDark);
  g.box(cx + 8, floorY + 1, cz - 7, cx + 10, floorY + 22, cz - 5, SURF.woodDark);
  g.box(cx - 10, floorY + 1, cz + 5, cx - 8, floorY + 22, cz + 7, SURF.woodDark);
  g.box(cx + 8, floorY + 1, cz + 5, cx + 10, floorY + 22, cz + 7, SURF.woodDark);
  // Top harness beam & crossbars
  g.box(cx - 10, floorY + 20, cz - 7, cx + 10, floorY + 22, cz + 7, SURF.woodOak);
  g.clearBox(cx - 7, floorY + 20, cz - 4, cx + 7, floorY + 22, cz + 4);
  // Warp cloth roller & stretched dyed cloth panel inside the loom
  g.box(cx - 7, floorY + 8, cz - 5, cx + 7, floorY + 10, cz + 5, clothColor);
  g.box(cx - 8, floorY + 7, cz - 6, cx + 8, floorY + 9, cz - 5, SURF.woodOak);
  g.box(cx - 8, floorY + 7, cz + 5, cx + 8, floorY + 9, cz + 6, SURF.woodOak);
  // Weaver's bench
  g.box(cx - 6, floorY + 1, cz + 9, cx + 6, floorY + 5, cz + 12, SURF.woodOak);
}

function _s2w6BaseBuild(id, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel >= 1) || false;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Dressed-Stone Workshop Base, Side-Yard Vat Terrace & Porch Steps (gy = 0..14)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, SURF.foundation);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, SURF.darkStone);

  // Front stone entry steps grounded solidly to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const z0 = D_WALL + 4 + (4 - s) * 2;
    g.box(MID_X - 18, 0, z0, MID_X + 18, sy, z0 + 1, SURF.trim);
  }

  // Right Side-Yard Twin Recessed Indigo Dye Vat Stone Terrace (grounded to gy = 0; ZERO baked water!)
  g.box(B + 1, 0, 50, 192, FLOOR1_Y, 158, SURF.foundation);
  g.box(B + 3, FLOOR1_Y + 1, 52, 190, FLOOR1_Y + 1, 156, SURF.trim);
  // Twin raised stone dye vat walls with indigo-stained coping rim
  for (const [vz0, vz1] of [[60, 100], [108, 148]]) {
    g.box(164, 0, vz0, 188, VAT_RIM_Y, vz1, SURF.indigoStone);
    g.box(163, VAT_RIM_Y - 1, vz0 - 1, 189, VAT_RIM_Y, vz1 + 1, SURF.trim);
    // Carve clean hollow recessed vat cavity down to VAT_BED_Y (zero fake water voxels!)
    g.clearBox(168, VAT_BED_Y + 1, vz0 + 4, 184, VAT_RIM_Y + 2, vz1 - 4);
    // Overhead oak dipping rack frame straddling each dye vat
    g.box(166, VAT_RIM_Y + 1, vz0 + 2, 168, VAT_RIM_Y + 24, vz0 + 4, SURF.woodDark);
    g.box(166, VAT_RIM_Y + 1, vz1 - 4, 168, VAT_RIM_Y + 24, vz1 - 2, SURF.woodDark);
    g.box(184, VAT_RIM_Y + 1, vz0 + 2, 186, VAT_RIM_Y + 24, vz0 + 4, SURF.woodDark);
    g.box(184, VAT_RIM_Y + 1, vz1 - 4, 186, VAT_RIM_Y + 24, vz1 - 2, SURF.woodDark);
    g.box(165, VAT_RIM_Y + 22, vz0 + 2, 187, VAT_RIM_Y + 24, vz1 - 2, SURF.woodOak);
    g.clearBox(169, VAT_RIM_Y + 22, vz0 + 5, 183, VAT_RIM_Y + 24, vz1 - 5);
    // Transverse drying/dipping pole above vat center with hanging freshly dyed indigo cloth!
    const vMidZ = Math.floor((vz0 + vz1) * 0.5);
    g.box(166, VAT_RIM_Y + 23, vMidZ, 186, VAT_RIM_Y + 24, vMidZ, SURF.woodDark);
    clothRecords.push({
      x: 176,
      y: VAT_RIM_Y + 14,
      z: vMidZ,
      w: +(12 * VS).toFixed(4),
      h: +(18 * VS).toFixed(4),
      tint: vz0 < 100 ? PALETTE.indigoCloth : PALETTE.ochreRed,
    });
  }

  // 2. Main 2-Story Workshop Masonry Shell
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, SURF.stone);
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, SURF.stone);
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, SURF.stone);
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, SURF.stone);

  // Carve Story 1 & Story 2 walkable interiors cleanly
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, SURF.trim);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, SURF.woodOak);

  // 3. Projecting Belt Courses, Timber Eaves & Corbels on All 4 Facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, SURF.trim);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, SURF.trim);
  g.box(A - 2, FLOOR2_Y - 2, C - 2, A + 1, FLOOR2_Y + 1, D_WALL + 2, SURF.trim);
  g.box(B - 1, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, D_WALL + 2, SURF.trim);

  g.box(A - 5, PLATE - 1, C - 4, B + 5, PLATE + 2, C + 2, SURF.woodDark);
  g.box(A - 5, PLATE - 1, D_WALL - 2, B + 5, PLATE + 2, D_WALL + 4, SURF.woodDark);
  g.box(A - 6, PLATE - 1, C - 4, A + 2, PLATE + 2, D_WALL + 4, SURF.woodDark);
  g.box(B - 2, PLATE - 1, C - 4, B + 6, PLATE + 2, D_WALL + 4, SURF.woodDark);

  for (let gz = C; gz <= D_WALL; gz += 8) {
    g.box(A - 5, PLATE - 5, gz, A - 1, PLATE - 1, gz + 2, SURF.woodOak);
    g.box(B + 1, PLATE - 5, gz, B + 5, PLATE - 1, gz + 2, SURF.woodOak);
  }
  for (let gx = A; gx <= B; gx += 8) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 1, D_WALL + 4, SURF.woodOak);
    g.box(gx, PLATE - 5, C - 4, gx + 2, PLATE - 1, C - 1, SURF.woodOak);
  }

  // 4. Stepped Piers & Buttresses on All 4 Facades (grounded to gy = 0)
  for (const px of [36, 76, 116, 156]) {
    steppedPier(frontStamp, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
    steppedPier(frontStamp, {
      center: px,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
  }
  for (const bz of [36, 80, 128, 172]) {
    steppedPier(leftStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
    steppedPier(leftStamp, {
      center: bz,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: SURF.stoneAlt,
      trim: SURF.trim,
    });
  }

  // 5. Front Facade: Entrance Portal, Twin Arched Display Windows & Elevated Cloth-Drying Gallery
  // Central arched entrance portal (gx = 86..106)
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 5, MID_X + dx, FLOOR1_Y + archH, D_WALL + 2);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 10,
    thickness: 3,
    depth: 2,
    stone: SURF.trim,
    joint: SURF.joint,
    key: SURF.gold,
  });

  // Front Story 1 twin arched display windows (2 panes) + Story 2 triple arched windows (3 panes)
  for (const wx of [56, 136]) {
    buildTimberLatticeWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR1_Y + 12,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
  }
  for (const wx of [56, 96, 136]) {
    buildTimberLatticeWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 9,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
  }

  // 2nd-Story Cantilevered Front Cloth-Drying Gallery with Grounded Stone Column Plinths
  const frontGalZ = D_WALL + 14;
  g.box(A + 4, FLOOR2_Y - 2, D_WALL + 1, B - 4, FLOOR2_Y, frontGalZ, SURF.woodOak);
  for (const px of [38, 76, 116, 154]) {
    // Grounded stone column plinths down to gy = 0
    g.box(px - 3, 0, frontGalZ - 4, px + 3, FLOOR1_Y + 6, frontGalZ + 1, SURF.foundation);
    g.box(px - 3, FLOOR1_Y + 7, frontGalZ - 4, px + 3, FLOOR1_Y + 8, frontGalZ + 1, SURF.trim);
    // Heavy oak gallery posts from plinth up to roof eaves
    g.box(px - 2, FLOOR1_Y + 9, frontGalZ - 3, px + 2, PLATE - 2, frontGalZ, SURF.woodDark);
    // Warm workshop door lanterns (emissive_lamp) on inner posts
    if (px === 76 || px === 116) {
      g.box(px - 1, FLOOR1_Y + 34, frontGalZ + 1, px + 1, FLOOR1_Y + 37, frontGalZ + 3, PALETTE.lamp, 'emissive_lamp');
      g.box(px - 2, FLOOR1_Y + 38, frontGalZ, px + 2, FLOOR1_Y + 39, frontGalZ + 3, SURF.iron, 'metal');
    }
  }
  // Elevated front drying timber rail & hanging dyed cloth bolts (indigo, moon-white, ochre-red -> 6 clothParts)
  g.box(A + 4, FLOOR2_Y + 12, frontGalZ - 1, B - 4, FLOOR2_Y + 13, frontGalZ, SURF.woodDark);
  g.box(A + 4, PLATE - 6, frontGalZ - 1, B - 4, PLATE - 4, frontGalZ + 2, SURF.woodOak);
  for (const [cx, tint] of [
    [48, PALETTE.indigoCloth],
    [66, PALETTE.moonWhite],
    [86, PALETTE.ochreRed],
    [106, PALETTE.indigoCloth],
    [126, PALETTE.moonWhite],
    [144, PALETTE.ochreRed],
  ]) {
    clothRecords.push({
      x: cx,
      y: PLATE - 18,
      z: frontGalZ + 3,
      w: +(9 * VS).toFixed(4),
      h: +(24 * VS).toFixed(4),
      tint,
    });
  }

  // 6. Left Cantilevered Side Cloth-Drying Gallery & 6 Side Windows (3 S1 + 3 S2 = 6 panes)
  const leftGalX = A - 14;
  g.box(leftGalX, FLOOR2_Y - 2, C + 8, A - 1, FLOOR2_Y, D_WALL - 8, SURF.woodOak);
  for (const pz of [44, 84, 124, 164]) {
    // Grounded stone column plinths on Left drying gallery down to gy = 0
    g.box(leftGalX - 1, 0, pz - 3, leftGalX + 4, FLOOR1_Y + 6, pz + 3, SURF.foundation);
    g.box(leftGalX - 1, FLOOR1_Y + 7, pz - 3, leftGalX + 4, FLOOR1_Y + 8, pz + 3, SURF.trim);
    g.box(leftGalX, FLOOR1_Y + 9, pz - 2, leftGalX + 3, PLATE - 2, pz + 2, SURF.woodDark);
  }
  g.box(leftGalX, FLOOR2_Y + 12, C + 8, leftGalX + 1, FLOOR2_Y + 13, D_WALL - 8, SURF.woodDark);
  g.box(leftGalX - 2, PLATE - 6, C + 8, leftGalX + 1, PLATE - 4, D_WALL - 8, SURF.woodOak);
  // 4 hanging dyed cloth bolts along Left drying gallery (total 12 clothParts!)
  for (const [cz, tint] of [
    [58, PALETTE.indigoCloth],
    [88, PALETTE.moonWhite],
    [118, PALETTE.ochreRed],
    [148, PALETTE.indigoCloth],
  ]) {
    clothRecords.push({
      x: leftGalX - 3,
      y: PLATE - 18,
      z: cz,
      w: +(10 * VS).toFixed(4),
      h: +(24 * VS).toFixed(4),
      tint,
    });
  }

  for (const wz of [58, 104, 150]) {
    buildTimberLatticeWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR1_Y + 12,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
    buildTimberLatticeWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2_Y + 9,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
    buildTimberLatticeWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR1_Y + 12,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
    buildTimberLatticeWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2_Y + 9,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
  }

  // 7. Rear Facade: Cloth-Bale Loading Portal & 5 Tall Daylight Windows (2 S1 + 3 S2 = 5 panes)
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 2, MID_X + dx, FLOOR1_Y + archH, C + 5);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 10,
    thickness: 3,
    depth: 2,
    stone: SURF.trim,
    joint: SURF.joint,
    key: PALETTE.indigoCloth,
  });
  for (const wx of [56, 136]) {
    buildTimberLatticeWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 12,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
  }
  for (const wx of [56, 96, 136]) {
    buildTimberLatticeWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 9,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
  }

  // 8. Pitched Slate-Blue Tile Roof, Gable Loft Windows (2 panes) & 4 Skylight Dormers (4 panes)
  // Total glassPanes = 5(front) + 6(left) + 6(right) + 5(rear) + 2(gables) + 4(dormers) = 28 (>= 20)!
  const roofStartY = PLATE + 2;
  const roofPeakH = 44;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 8 - Math.round(dy * 1.5));
    const gy = roofStartY + dy;
    const col = dy >= roofPeakH - 1 ? SURF.gold : (dy % 4 === 0 ? SURF.tileDark : SURF.tileRoof);
    g.box(MID_X - halfW, gy, C - 4, MID_X + halfW, gy, frontGalZ + 2, col);
    if (halfW > 4 && dy < roofPeakH - 2) {
      g.clearBox(MID_X - halfW + 3, gy, C + 3, MID_X + halfW - 3, gy, D_WALL - 3);
    }
    const gableW = Math.max(0, halfW - 5);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, D_WALL - 3, MID_X + gableW, gy, D_WALL, SURF.stone);
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 3, SURF.stone);
      g.box(MID_X - gableW - 2, gy, D_WALL, MID_X - gableW, gy, D_WALL + 2, SURF.woodDark);
      g.box(MID_X + gableW, gy, D_WALL, MID_X + gableW + 2, gy, D_WALL + 2, SURF.woodDark);
      g.box(MID_X - gableW - 2, gy, C - 2, MID_X - gableW, gy, C, SURF.woodDark);
      g.box(MID_X + gableW, gy, C - 2, MID_X + gableW + 2, gy, C, SURF.woodDark);
    }
  }
  // Front & Rear Gable Attic Windows (2 panes)
  buildTimberLatticeWindow(g, {
    face: 'front',
    plane: D_WALL,
    centerU: MID_X,
    y0: roofStartY + 8,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
  });
  buildTimberLatticeWindow(g, {
    face: 'rear',
    plane: C,
    centerU: MID_X,
    y0: roofStartY + 8,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
  });

  // 4 Pitched Skylight Dormers (2 on Left slope + 2 on Right slope -> 4 panes)
  for (const dz of [74, 134]) {
    for (const [xBase, outDir] of [[A + 10, -1], [B - 10, 1]]) {
      const xOuter = xBase + outDir * 6;
      const xInner = xBase - outDir * 12;
      const xLo = Math.min(xOuter, xInner);
      const xHi = Math.max(xOuter, xInner);
      g.box(xLo, roofStartY + 6, dz - 8, xHi, roofStartY + 23, dz + 8, SURF.trim);
      g.clearBox(xLo - 1, roofStartY + 8, dz - 6, xHi + 1, roofStartY + 19, dz + 6);
      for (let dy = 0; dy <= 7; dy++) {
        g.box(xLo - 1, roofStartY + 23 + dy, dz - 9 + dy, xHi + 1, roofStartY + 23 + dy, dz + 9 - dy, SURF.tileDark);
      }
      paneRecords.push({
        x: xOuter - outDir * 1,
        y: roofStartY + 14,
        z: dz,
        w: +(11 * VS).toFixed(4),
        h: +(10 * VS).toFixed(4),
        rotY: Math.PI / 2,
        tint: 0xb6d8ea,
      });
    }
  }

  // 9. True 2-Story Walkable Interior (Story 1 Cloth Warehouse + Stairs; Story 2 Heavy Weaving Looms)
  // Structural oak columns
  for (const cz of [74, 134]) {
    g.box(64, FLOOR1_Y + 1, cz - 2, 67, PLATE - 2, cz + 2, SURF.woodOak);
    g.box(125, FLOOR1_Y + 1, cz - 2, 128, PLATE - 2, cz + 2, SURF.woodOak);
    g.box(A + 4, PLATE - 4, cz - 1, B - 4, PLATE - 1, cz + 1, SURF.woodDark);
  }

  // Story 1 folded dyed cloth bolt racks along side walls (center aisle completely open!)
  for (const [mz, col] of [[60, PALETTE.indigoCloth], [104, PALETTE.moonWhite], [148, PALETTE.ochreRed]]) {
    g.box(B - 14, FLOOR1_Y + 1, mz - 10, B - 6, FLOOR1_Y + 16, mz + 10, SURF.woodDark);
    g.box(B - 13, FLOOR1_Y + 6, mz - 8, B - 7, FLOOR1_Y + 10, mz + 8, col);
    g.box(B - 13, FLOOR1_Y + 12, mz - 8, B - 7, FLOOR1_Y + 15, mz + 8, PALETTE.moonWhite);
  }
  // Open walkable timber staircase climbing from Story 1 to Story 2 along West rear bay
  for (let step = 0; step < 27; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 40 + step * 2;
    if (sz <= 96 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 16, sy, sz + 1, SURF.woodOak);
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 1, 70, A + 17, FLOOR2_Y + 1, 100);
  g.box(A + 18, FLOOR2_Y + 1, 70, A + 19, FLOOR2_Y + 10, 100, SURF.woodDark);

  // Story 2 Heavy Timber Weaving Looms (3 looms across the sunlit weaving hall)
  buildHeavyWeavingLoom(g, 96, 62, FLOOR2_Y, PALETTE.indigoCloth);
  buildHeavyWeavingLoom(g, 134, 104, FLOOR2_Y, PALETTE.ochreRed);
  buildHeavyWeavingLoom(g, 96, 144, FLOOR2_Y, PALETTE.moonWhite);

  // Warm interior chandeliers on both stories
  for (const lz of [76, 132]) {
    g.box(MID_X, FLOOR2_Y - 10, lz, MID_X, FLOOR2_Y - 2, lz, SURF.iron, 'metal');
    g.box(MID_X - 2, FLOOR2_Y - 12, lz - 2, MID_X + 2, FLOOR2_Y - 10, lz + 2, PALETTE.lamp, 'emissive_lamp');
    g.box(MID_X, PLATE - 12, lz, MID_X, PLATE - 2, lz, SURF.iron, 'metal');
    g.box(MID_X - 2, PLATE - 14, lz - 2, MID_X + 2, PLATE - 12, lz + 2, PALETTE.lamp, 'emissive_lamp');
  }

  // Align glass panes & hanging dyed cloth bolts to exact occupied mesh center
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
        amplitude: 0.06,
        phase: idx * 0.55,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    waterBasin,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dressed_stone_dyeworks_and_vat_terrace',
    recessedDyeVats: true,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.9688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.0688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.9688},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1616,"y":0,"z":-0.0328},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1616,"y":0,"z":-0.7828},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1616,"y":0,"z":-0.0328},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1616,"y":0,"z":1.2197},"yaw":3.1416},"contactLocal":{"position":{"x":1.1616,"y":0,"z":0.4697},"yaw":3.1416},"exitLocal":{"position":{"x":1.1616,"y":0,"z":1.2197},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1616,"y":0,"z":-0.2394},"yaw":3.1416},"contactLocal":{"position":{"x":1.1616,"y":0,"z":-0.9394},"yaw":3.1416},"exitLocal":{"position":{"x":1.1616,"y":0,"z":-0.2394},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.8688},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.0188},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.8688},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.0688]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1616,0,-0.7828],"domain":"alchemy"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1616,0,0.4697]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1616,0,-0.9394],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.0188]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.8626,11.2375,11.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3542,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0178,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.3542,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-2.0178,"z":0,"hx":2.186,"hz":3.9663,"floorY":0,"ceiling":3.35},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":2.226,"z":0,"hx":1.9778,"hz":3.9663,"floorY":0,"ceiling":3.35},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-2.0178,"z":0,"hx":2.186,"hz":3.9663,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":2.226,"z":0,"hx":1.9778,"hz":3.9663,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-0.9248,0,0],[1.2371,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-0.9248,3.5,0],[1.2371,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-2.0178,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[2.226,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-2.0178,3.5,0]},{"id":"target_f1_study_chamber","kind":"room","at":[2.226,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-2.3542,"z":0,"hx":1.8497,"hz":3.9663,"floorY":0,"ceiling":3.35},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.8897,"z":0,"hx":2.3142,"hz":3.9663,"floorY":0,"ceiling":3.35},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-2.3542,"z":0,"hx":1.8497,"hz":3.9663,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.8897,"z":0,"hx":2.3142,"hz":3.9663,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.4294,0,0],[0.7326,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-1.4294,3.5,0],[0.7326,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-2.3542,0,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.8897,0,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-2.3542,3.5,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.8897,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c6_guild_loom_indigo_dyeworks_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c6_guild_loom_indigo_dyeworks_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
