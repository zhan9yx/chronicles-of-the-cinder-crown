import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_blueprint_model_wharf';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 188;
const D = 224;

const A = 24;
const B = 168;
const C = 28;
const D_WALL = 196;
const MID_X = 96;
const MID_Z = 112;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 70;
const PLATE = 122;

// Semantic materials: ashlar, timber, forged_metal, brass, tile, fabric, emissive_lamp
const PALETTE = Object.freeze({
  foundation: 0x585754,
  stone: paint('ashlar', 0xc2b9a7),
  stoneAlt: paint('ashlar', 0xb1a795),
  trim: 0xddd4c1,
  darkStone: 0x736d64,
  joint: 0x898174,
  woodOak: paint('timber', 0x875c36),
  woodDark: 0x533720,
  iron: 0x2e3237,
  copper: paint('tile', 0x458276),
  copperDark: paint('tile', 0x326158),
  gold: paint('metal', 0xcfa03e),
  blueAccent: paint('silk', 0x2b557a),
  lamp: 0xffd27d,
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
  shortName: 'blueprint_model_wharf',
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
    widthMeters: +(24 * VS).toFixed(4),
    heightMeters: +(42 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_blueprint_model_exhibition_hall',
      name: '一层建筑模型与庄园蓝图沙盘展厅',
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
      id: 'upper_drafting_gallery_and_review_loft',
      name: '二层环廊绘图工作室与总工审查阁',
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

function buildTallExhibitionWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const totalH = straightH + archR;

  // Deep window reveal carved cleanly through masonry wall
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

  // Projecting stone sill + twin corbel brackets
  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim);
  stamp(centerU - halfW - 1, y0 - 3, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.darkStone);
  stamp(centerU + halfW - 1, y0 - 3, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.darkStone);

  // Molded stone jambs
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.trim);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.trim);

  // Arched stone hood & gilded keystone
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

  // Fine dark timber glazing muntins
  const midY1 = y0 + Math.floor(straightH * 0.4);
  const midY2 = y0 + Math.floor(straightH * 0.78);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, PALETTE.woodDark);
  stamp(centerU - halfW + 1, midY1, -1, centerU + halfW - 1, midY1, -1, PALETTE.woodDark);
  stamp(centerU - halfW + 1, midY2, -1, centerU + halfW - 1, midY2, -1, PALETTE.woodDark);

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
      tint: tint || 0xaad2e6,
    });
  }
}

function buildDownspout(g, xCenter, zWall, outDir, y0, y1) {
  const pz = zWall + outDir * 2;
  // Catch hopper at eaves
  g.box(xCenter - 2, y1 - 3, zWall + outDir, xCenter + 2, y1, pz + outDir, PALETTE.copperDark, 'metal');
  // Vertical copper pipe
  g.box(xCenter, y0 + 2, pz, xCenter + 1, y1 - 3, pz, PALETTE.copper, 'metal');
  // Iron wall mounting straps
  for (let gy = y0 + 10; gy < y1 - 6; gy += 16) {
    g.box(xCenter - 1, gy, zWall + outDir, xCenter + 2, gy + 1, pz + outDir, PALETTE.iron, 'metal');
  }
  // Curved discharge shoe at wharf plinth
  g.box(xCenter, y0, pz, xCenter + 1, y0 + 2, pz + outDir * 2, PALETTE.copperDark, 'metal');
}

function buildRearHoistBeam(g, cx, zWall, yBase) {
  // Cantilevered heavy oak lifting beam projecting rearward (negative Z)
  const reach = 14;
  for (let i = 0; i <= reach; i++) {
    const gz = zWall - i;
    g.box(cx - 2, yBase, gz, cx + 2, yBase + 3, gz, PALETTE.woodOak);
  }
  // Diagonal timber knee brace anchored to rear gable wall
  for (let i = 0; i <= 10; i++) {
    const gz = zWall - i;
    const gy = yBase - 11 + i;
    g.box(cx - 1, gy, gz, cx + 1, gy + 1, gz, PALETTE.woodDark);
  }
  g.box(cx - 3, yBase - 14, zWall - 2, cx + 3, yBase - 10, zWall, PALETTE.trim);
  // Pulley housing + hanging iron hoist chain & lifting hook
  const tipZ = zWall - reach + 2;
  g.box(cx - 1, yBase - 3, tipZ - 1, cx + 1, yBase, tipZ + 1, PALETTE.iron, 'metal');
  g.box(cx, yBase - 28, tipZ, cx, yBase - 3, tipZ, PALETTE.iron, 'metal');
  g.box(cx - 1, yBase - 30, tipZ - 1, cx + 1, yBase - 28, tipZ + 1, PALETTE.gold, 'metal');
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

  // 1. Solid Grounded Coastal Timber-and-Stone Wharf Platform & Foundation (gy = 0..14)
  // Full solid masonry wharf foundation under main pavilion down to gy = 0
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.foundation);
  // Front & rear coastal wharf deck aprons supported by solid grounded stone-and-oak pilings
  g.box(A - 4, FLOOR1_Y - 2, D_WALL + 4, B + 4, FLOOR1_Y, D_WALL + 18, PALETTE.woodOak);
  g.box(A - 4, FLOOR1_Y - 2, C - 12, B + 4, FLOOR1_Y, C - 4, PALETTE.woodOak);
  for (const px of [24, 52, 80, 112, 140, 168]) {
    g.box(px - 3, 0, D_WALL + 11, px + 3, FLOOR1_Y - 2, D_WALL + 17, PALETTE.foundation);
    g.box(px - 2, 0, C - 11, px + 2, FLOOR1_Y - 2, C - 5, PALETTE.foundation);
  }
  // Wide front harbor stone steps grounded solidly to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const z0 = D_WALL + 18 + (4 - s) * 2;
    g.box(MID_X - 24, 0, z0, MID_X + 24, sy, z0 + 1, PALETTE.trim);
  }
  // Stone plinth trim around perimeter
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.darkStone);

  // 2. Main 2-Story Pavilion Masonry Shell
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stone);
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stone);

  // Carve Story 1 & Story 2 walkable interiors cleanly
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // Story 1 dressed stone floor & Story 2 oak plank floor deck
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak);

  // 3. Projecting Belt Courses, Bracketed Overhanging Eaves (牛腿挑檐) & Cornices
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, C - 2, A + 1, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(B - 1, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);

  // Heavy overhanging timber-and-stone eaves with carved oak corbels on all 4 facades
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

  // 4. Stepped Piers & Buttresses on All 4 Facades (solid grounded to gy = 0)
  for (const px of [28, 72, 120, 164]) {
    steppedPier(frontStamp, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(frontStamp, {
      center: px,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }

  for (const bz of [32, 72, 112, 152, 192]) {
    steppedPier(leftStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(leftStamp, {
      center: bz,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }

  // 5. Front Facade: Harbor Timber-and-Stone Arcade Entrance & 2nd-Story Sea-View Timber Veranda
  // Story 1 triple harbor arcade arches
  for (const ax of [50, 96, 142]) {
    const r = ax === 96 ? 13 : 10;
    const springY = ax === 96 ? 44 : 42;
    for (let dx = -r; dx <= r; dx++) {
      const archH = springY - FLOOR1_Y + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(ax + dx, FLOOR1_Y + 1, D_WALL - 5, ax + dx, FLOOR1_Y + archH, D_WALL + 2);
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
    // Timber portal frame & coastal blue lintel plaque
    g.box(ax - r, FLOOR1_Y + 1, D_WALL - 2, ax - r + 1, springY, D_WALL - 1, PALETTE.woodDark);
    g.box(ax + r - 1, FLOOR1_Y + 1, D_WALL - 2, ax + r, springY, D_WALL - 1, PALETTE.woodDark);
  }

  // 2nd-Story Cantilevered Sea-View Blueprint Review Timber Veranda (外挑海景审图木廊)
  const verZ1 = D_WALL + 14;
  // Veranda floor deck & heavy diagonal oak brackets from Story 1 piers
  g.box(A + 4, FLOOR2_Y - 2, D_WALL + 1, B - 4, FLOOR2_Y, verZ1, PALETTE.woodOak);
  g.box(A + 4, FLOOR2_Y - 3, verZ1 - 1, B - 4, FLOOR2_Y - 2, verZ1 + 1, PALETTE.woodDark);
  for (const bx of [32, 72, 120, 160]) {
    for (let i = 0; i <= 11; i++) {
      g.box(bx - 1, FLOOR2_Y - 14 + i, D_WALL + 1 + i, bx + 1, FLOOR2_Y - 12 + i, D_WALL + 2 + i, PALETTE.woodDark);
    }
    // Veranda timber columns rising to eaves beam
    g.box(bx - 1, FLOOR2_Y + 1, verZ1 - 2, bx + 1, PLATE - 2, verZ1, PALETTE.woodOak);
    g.box(bx - 2, FLOOR2_Y + 1, verZ1 - 2, bx + 2, FLOOR2_Y + 4, verZ1, PALETTE.trim);
    g.box(bx - 2, PLATE - 5, verZ1 - 2, bx + 2, PLATE - 2, verZ1, PALETTE.woodDark);
  }
  // Carved timber veranda handrail & rhythmic balusters
  g.box(A + 4, FLOOR2_Y + 12, verZ1 - 1, B - 4, FLOOR2_Y + 13, verZ1, PALETTE.woodDark);
  g.box(A + 4, FLOOR2_Y + 1, verZ1 - 1, B - 4, FLOOR2_Y + 2, verZ1, PALETTE.woodDark);
  for (let gx = A + 6; gx <= B - 6; gx += 4) {
    g.box(gx, FLOOR2_Y + 3, verZ1 - 1, gx + 1, FLOOR2_Y + 11, verZ1 - 1, PALETTE.woodOak);
  }
  // Veranda overhanging copper lean-to canopy
  for (let i = 0; i <= 14; i++) {
    const gy = PLATE - 1 - Math.floor(i * 0.35);
    g.box(A + 2, gy, D_WALL + 1 + i, B - 2, gy + 1, D_WALL + 2 + i, i % 4 === 0 ? PALETTE.copperDark : PALETTE.copper, 'metal');
  }

  // Front 2nd-story tall arched gallery windows opening onto the veranda (3 panes)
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

  // Front warm pavilion lanterns (emissive_lamp) & blueprint guild banners (4 banners)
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
  // Wide central model loading arch portal (gx = 80..112, gy = 14..58)
  for (let dx = -16; dx <= 16; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 256 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 2, MID_X + dx, FLOOR1_Y + archH, C + 5);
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
  // Heavy double oak loading door jambs & lintel
  g.box(MID_X - 16, FLOOR1_Y + 1, C + 1, MID_X - 14, FLOOR1_Y + 28, C + 3, PALETTE.woodDark);
  g.box(MID_X + 14, FLOOR1_Y + 1, C + 1, MID_X + 16, FLOOR1_Y + 28, C + 3, PALETTE.woodDark);

  // Rear Story 1 flanking arched windows (2 panes) + Story 2 drafting windows (2 panes)
  for (const wx of [48, 144]) {
    buildTallExhibitionWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 10,
      halfW: 6,
      straightH: 22,
      archR: 6,
      paneRecords,
      tint: 0xaad2e6,
    });
    buildTallExhibitionWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 10,
      halfW: 6,
      straightH: 22,
      archR: 6,
      paneRecords,
      tint: 0xaad2e6,
    });
  }
  // Rear Story 2 central model hoist hatch window (1 pane) + cantilevered hoist beam
  buildTallExhibitionWindow(g, {
    face: 'rear',
    plane: C,
    centerU: MID_X,
    y0: FLOOR2_Y + 8,
    halfW: 8,
    straightH: 22,
    archR: 8,
    paneRecords,
    tint: 0xaad2e6,
  });
  buildRearHoistBeam(g, MID_X, C, PLATE - 4);

  // Rear vertical copper downspouts (落水管) with catch hoppers & iron wall straps
  buildDownspout(g, 34, C, -1, FLOOR1_Y + 2, PLATE - 1);
  buildDownspout(g, 158, C, -1, FLOOR1_Y + 2, PLATE - 1);

  // Rear loading bay warm lanterns
  for (const lx of [72, 120]) {
    g.box(lx - 1, FLOOR1_Y + 34, C - 3, lx + 1, FLOOR1_Y + 37, C - 1, PALETTE.lamp, 'emissive_lamp');
    g.box(lx - 2, FLOOR1_Y + 38, C - 3, lx + 2, FLOOR1_Y + 39, C - 1, PALETTE.iron, 'metal');
  }

  // 7. Left & Right Facades: Continuous Tall Daylight Exhibition Glass Windows (16 panes)
  for (const wz of [52, 92, 132, 172]) {
    // Molded spandrel panels between Story 1 and Story 2
    leftStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim);
    leftStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.blueAccent);
    rightStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim);
    rightStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.blueAccent);

    // Story 1 tall exhibition windows
    buildTallExhibitionWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR1_Y + 10,
      halfW: 7,
      straightH: 24,
      archR: 7,
      paneRecords,
      tint: 0xb2d8ec,
    });
    buildTallExhibitionWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR1_Y + 10,
      halfW: 7,
      straightH: 24,
      archR: 7,
      paneRecords,
      tint: 0xb2d8ec,
    });
    // Story 2 tall drafting studio windows
    buildTallExhibitionWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2_Y + 10,
      halfW: 7,
      straightH: 22,
      archR: 7,
      paneRecords,
      tint: 0xb2d8ec,
    });
    buildTallExhibitionWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2_Y + 10,
      halfW: 7,
      straightH: 22,
      archR: 7,
      paneRecords,
      tint: 0xb2d8ec,
    });
  }

  // Side wall sconce lanterns on center pilasters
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
    // Solid gable masonry triangles at Front & Rear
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
  // Ornate gilded roof ridge finials & cupola weathervane
  for (let gz = C + 12; gz <= D_WALL - 12; gz += 28) {
    g.box(MID_X, roofStartY + roofPeakH + 1, gz, MID_X, roofStartY + roofPeakH + 7, gz, PALETTE.gold, 'metal');
  }

  // Front Gable Pediment: 3D Gilded Architect's Compass & Carpenter's Square Relief (规矩圆规建筑师浮雕山花)
  const pedY0 = roofStartY + 4;
  // Circular recessed medallion backing in coastal blueprint blue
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
  // Gilded Compass (圆规: apex at top + two angled legs)
  g.box(MID_X - 2, pedY0 + 27, D_WALL + 2, MID_X + 2, pedY0 + 30, D_WALL + 3, PALETTE.gold, 'metal');
  for (let i = 0; i <= 14; i++) {
    const legDx = Math.round(i * 0.65);
    g.box(MID_X - legDx - 1, pedY0 + 27 - i, D_WALL + 2, MID_X - legDx, pedY0 + 27 - i, D_WALL + 3, PALETTE.gold, 'metal');
    g.box(MID_X + legDx, pedY0 + 27 - i, D_WALL + 2, MID_X + legDx + 1, pedY0 + 27 - i, D_WALL + 3, PALETTE.gold, 'metal');
  }
  // Gilded Carpenter's Square (矩尺: inverted V crossing lower half)
  for (let i = 0; i <= 10; i++) {
    g.box(MID_X - i, pedY0 + 8 + i, D_WALL + 3, MID_X - i + 1, pedY0 + 9 + i, D_WALL + 3, PALETTE.gold, 'metal');
    g.box(MID_X + i - 1, pedY0 + 8 + i, D_WALL + 3, MID_X + i, pedY0 + 9 + i, D_WALL + 3, PALETTE.gold, 'metal');
  }

  // Front gable flanking workshop banners (2 more banners -> total 6 clothParts)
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

  // Rear gable circular drafting loft oculus window (1 pane)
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
    rotY: 0,
    tint: 0xb6d8ea,
  });

  // 6 Pitched Copper Roof Skylight Dormers (3 on Left slope + 3 on Right slope -> 6 glassPanes)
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
        rotY: Math.PI / 2,
        tint: 0xb8dcf0,
      });
    }
  }

  // 9. True 2-Story Walkable Interior (No aisle-blocking central sand table!)
  // Structural oak columns flanking the wide open central exhibition nave
  for (const cz of [68, 112, 156]) {
    g.box(64, FLOOR1_Y + 1, cz - 2, 68, PLATE - 2, cz + 2, PALETTE.woodOak);
    g.box(124, FLOOR1_Y + 1, cz - 2, 128, PLATE - 2, cz + 2, PALETTE.woodOak);
    // Overhead transverse timber roof beams
    g.box(A + 4, PLATE - 4, cz - 1, B - 4, PLATE - 1, cz + 1, PALETTE.woodDark);
  }

  // Story 1 compact side blueprint model display benches (keeping central aisle gx=70..122 100% open!)
  for (const mz of [64, 112, 160]) {
    // West aisle architectural model table + miniature tower model
    g.box(34, FLOOR1_Y + 1, mz - 10, 54, FLOOR1_Y + 10, mz + 10, PALETTE.woodOak);
    g.box(36, FLOOR1_Y + 11, mz - 8, 52, FLOOR1_Y + 11, mz + 8, PALETTE.blueAccent);
    g.box(42, FLOOR1_Y + 12, mz - 3, 46, FLOOR1_Y + 18, mz + 3, PALETTE.trim);
    // East aisle estate blueprint sand-table + miniature pavilion model
    g.box(138, FLOOR1_Y + 1, mz - 10, 158, FLOOR1_Y + 10, mz + 10, PALETTE.woodOak);
    g.box(140, FLOOR1_Y + 11, mz - 8, 156, FLOOR1_Y + 11, mz + 8, PALETTE.blueAccent);
    g.box(146, FLOOR1_Y + 12, mz - 3, 150, FLOOR1_Y + 17, mz + 3, PALETTE.gold, 'metal');
  }

  // Story 1 -> Story 2 open walkable staircase along West rear bay
  for (let step = 0; step < 28; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 36 + step * 2;
    if (sz <= 94 && sy <= FLOOR2_Y) {
      g.box(32, FLOOR1_Y + 1, sz, 44, sy, sz + 1, PALETTE.woodOak);
    }
  }
  // Open stairwell cutout + guard balustrade on Story 2
  g.clearBox(32, FLOOR2_Y - 1, 68, 45, FLOOR2_Y + 1, 98);
  g.box(46, FLOOR2_Y + 1, 68, 47, FLOOR2_Y + 11, 98, PALETTE.woodDark);

  // Story 2 Drafting Studio Tables along sunlit walls & Chief Architect's Review Desk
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
    skirtStyle: 'coastal_wharf_pilings_and_harbor_steps',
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":7.3125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.4125},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":7.3125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0303,"y":0,"z":-0.2344},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0303,"y":0,"z":-0.9844},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0303,"y":0,"z":-0.2344},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0303,"y":0,"z":1.3406},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0,"z":0.5906},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0,"z":1.3406},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0303,"y":0,"z":-0.4812},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0,"z":-1.1812},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0,"z":-0.4812},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,6.4125]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0303,0,-0.9844],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0303,0,0.5906]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0303,0,-1.1812],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.6126,12.05,13.925],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0881,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.7898,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.0881,0,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-1.7898,"z":0,"hx":1.939,"hz":4.9875,"floorY":0,"ceiling":3.35},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.979,"z":0,"hx":1.7498,"hz":4.9875,"floorY":0,"ceiling":3.35},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-1.7898,"z":0,"hx":1.939,"hz":4.9875,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":1.979,"z":0,"hx":1.7498,"hz":4.9875,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-0.8203,0,0],[1.1041,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-0.8203,3.5,0],[1.1041,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-1.7898,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.979,0,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-1.7898,3.5,0]},{"id":"target_f1_clerk_office","kind":"room","at":[1.979,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.0881,"z":0,"hx":1.6407,"hz":4.9875,"floorY":0,"ceiling":3.35},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.6807,"z":0,"hx":2.0482,"hz":4.9875,"floorY":0,"ceiling":3.35},{"roomId":"f1_rigging_loft","floorId":1,"kind":"storage","x":-2.0881,"z":0,"hx":1.6407,"hz":4.9875,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_clerk_office","floorId":1,"kind":"bedroom","x":1.6807,"z":0,"hx":2.0482,"hz":4.9875,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.2677,0,0],[0.6566,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_rigging_loft","to":"f1_clerk_office","points":[[-1.2677,3.5,0],[0.6566,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_loading_bay","to":"f1_rigging_loft"}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.0881,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.6807,0,0]},{"id":"target_f1_rigging_loft","kind":"room","at":[-2.0881,3.5,0]},{"id":"target_f1_clerk_office","kind":"room","at":[1.6807,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
