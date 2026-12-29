import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_porridge_cauldron_shed';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 160;
const D = 176;

const A = 24;
const B = 168;
const C = 32;
const D_WALL = 136;
const MID_X = 96;
const MID_Z = 84;

const FLOOR1_Y = GRADE; // 14
const PLATE = 76;

const PALETTE = Object.freeze({
  foundation: paint('ashlar', 0x565450), // fieldstone_plinth
  stone: paint('ashlar', 0xa49d90), // dressed_ashlar_wall
  stoneAlt: paint('ashlar', 0x918a7e), // weathered_stone
  trim: paint('ashlar', 0xcbc4b5), // carved_limestone_trim
  darkStone: paint('ashlar', 0x67625b), // dark_socle_stone
  joint: paint('ashlar', 0x787268), // mortar_joint_stone
  brick: paint('ashlar', 0x8f4c3d), // stove_kiln_brick
  brickDark: paint('ashlar', 0x6b362b), // soot_hearth_brick
  woodOak: paint('timber', 0x855a34), // oak_serving_counter
  woodDark: paint('timber', 0x52361e), // dark_timber_beam
  shingle: paint('tile', 0x5c4738), // timber_roof_shingle
  shingleDark: paint('tile', 0x423226), // weathered_shingle
  sack: paint('thatch', 0xc2b08e), // burlap_grain_sack
  iron: paint('metal', 0x2a2e33), // cast_iron_cauldron
  gold: paint('metal', 0xc99c3c), // cast_brass_trim
  lamp: paint('glaze', 0xffd27a), // warm_hearth_lantern
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: 45,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'porridge_cauldron_shed',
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
    widthMeters: +(24 * VS).toFixed(4),
    heightMeters: +(38 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'porridge_distribution_and_cauldron_hall',
      name: '施粥发放与双锅灶备料操作厅',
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

function buildWindproofWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, height, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const y1 = y0 + height;

  if (isSide) {
    g.clearBox(plane - outDir * 5, y0, centerU - halfW, plane + outDir, y1, centerU + halfW);
  } else {
    g.clearBox(centerU - halfW, y0, plane - outDir * 5, centerU + halfW, y1, plane + outDir);
  }

  // Projecting stone sill + timber corbels + timber hood lintel
  stamp(centerU - halfW - 2, y0 - 2, -1, centerU + halfW + 2, y0 - 1, 3, PALETTE.trim, 'ashlar');
  stamp(centerU - halfW - 1, y0 - 4, 1, centerU - halfW + 1, y0 - 2, 2, PALETTE.woodDark, 'timber');
  stamp(centerU + halfW - 1, y0 - 4, 1, centerU + halfW + 1, y0 - 2, 2, PALETTE.woodDark, 'timber');
  stamp(centerU - halfW - 3, y1 + 1, -1, centerU + halfW + 3, y1 + 3, 3, PALETTE.woodDark, 'timber');
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y1, 2, PALETTE.woodOak, 'timber');
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y1, 2, PALETTE.woodOak, 'timber');

  // Recessed timber lattice muntins
  const midY = Math.floor((y0 + y1) * 0.5);
  stamp(centerU, y0, -1, centerU, y1, -1, PALETTE.woodDark, 'timber');
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, -1, PALETTE.woodDark, 'timber');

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
      tint: tint || 0xb6d6e6,
    });
  }
}

function buildGiantCauldron(g, cx, cz, stoveTopY) {
  // Giant dark cast-iron porridge cauldron seated in brick hearth ring
  const rOuter = 11;
  for (let dy = 0; dy <= 10; dy++) {
    const r = dy < 3 ? rOuter - 2 : (dy < 8 ? rOuter : rOuter + 1);
    const gy = stoveTopY + dy;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= r * r && d2 >= (r - 2) * (r - 2)) {
          g.box(cx + dx, gy, cz + dz, cx + dx, gy, cz + dz, PALETTE.iron, 'iron');
        }
      }
    }
  }
  // Cauldron bottom bowl
  g.box(cx - 7, stoveTopY, cz - 7, cx + 7, stoveTopY + 1, cz + 7, PALETTE.iron, 'iron');
  // Half-open timber cauldron lid resting on rear rim
  g.box(cx - 10, stoveTopY + 11, cz - 10, cx + 10, stoveTopY + 12, cz, PALETTE.woodOak, 'timber');
  g.box(cx - 4, stoveTopY + 13, cz - 6, cx + 4, stoveTopY + 14, cz - 4, PALETTE.woodDark, 'timber');
  // Long oak porridge stirring ladle propped inside the cauldron
  for (let i = 0; i <= 14; i++) {
    g.box(cx + 2 + Math.floor(i * 0.35), stoveTopY + 6 + i, cz + 3, cx + 3 + Math.floor(i * 0.35), stoveTopY + 7 + i, cz + 4, PALETTE.woodOak, 'timber');
  }
}

function _buildRoomKitBase(id, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel >= 1) || false;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const _frontStampRaw = wallFrame(g, 'front', D_WALL);
  const frontStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _frontStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _rearStampRaw = wallFrame(g, 'rear', C);
  const rearStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _rearStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _leftStampRaw = wallFrame(g, 'left', A);
  const leftStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _leftStampRaw(u0, v0, d0, u1, v1, d1, c, k);
  const _rightStampRaw = wallFrame(g, 'right', B);
  const rightStamp = (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _rightStampRaw(u0, v0, d0, u1, v1, d1, c, k);

  // 1. Solid Grounded Masonry Plinth, Queue Railing Stone Piers & Front Steps (gy = 0..14)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.foundation, 'stone');
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.darkStone, 'ashlar');

  // Front Serving Apron & Queue-Guide Timber Guardrails on Grounded Stone Piers (gy = 0..14)
  g.box(A - 4, 0, D_WALL + 4, B + 4, FLOOR1_Y, D_WALL + 14, PALETTE.foundation, 'stone');
  g.box(A - 2, FLOOR1_Y, D_WALL + 4, B + 2, FLOOR1_Y, D_WALL + 13, PALETTE.trim, 'ashlar');
  // Queue-guide stone piers & oak guide rails in front of the 3 serving bays (grounded to gy = 0)
  for (const qx of [28, 66, 126, 164]) {
    g.box(qx - 3, 0, D_WALL + 20, qx + 3, FLOOR1_Y + 6, D_WALL + 26, PALETTE.foundation, 'stone');
    g.box(qx - 3, FLOOR1_Y + 7, D_WALL + 20, qx + 3, FLOOR1_Y + 8, D_WALL + 26, PALETTE.trim, 'ashlar');
    g.box(qx - 1, FLOOR1_Y + 9, D_WALL + 22, qx + 1, FLOOR1_Y + 20, D_WALL + 24, PALETTE.woodDark, 'timber');
  }
  // Left & Right queue guide rails (center lane open for smooth flow)
  g.box(28, FLOOR1_Y + 17, D_WALL + 22, 66, FLOOR1_Y + 19, D_WALL + 24, PALETTE.woodOak, 'timber');
  g.box(126, FLOOR1_Y + 17, D_WALL + 22, 164, FLOOR1_Y + 19, D_WALL + 24, PALETTE.woodOak, 'timber');

  // 2. Main Shed Masonry & Timber-Framed Enclosure Walls (gy = 14..PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.stone, 'ashlar');
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stone, 'ashlar');
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stone, 'ashlar');
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stone, 'ashlar');

  // Carve spacious interior hall & lay dressed flagstone floor
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim, 'ashlar');

  // Exposed horizontal timber beam bands & eaves corbels on all 4 facades
  g.box(A - 2, FLOOR1_Y + 16, C - 2, B + 2, FLOOR1_Y + 18, C + 1, PALETTE.woodDark, 'timber');
  g.box(A - 2, FLOOR1_Y + 16, C - 2, A + 1, FLOOR1_Y + 18, D_WALL + 2, PALETTE.woodDark, 'timber');
  g.box(B - 1, FLOOR1_Y + 16, C - 2, B + 2, FLOOR1_Y + 18, D_WALL + 2, PALETTE.woodDark, 'timber');

  g.box(A - 5, PLATE - 2, C - 4, B + 5, PLATE + 1, C + 2, PALETTE.woodDark, 'timber');
  g.box(A - 5, PLATE - 2, D_WALL - 2, B + 5, PLATE + 1, D_WALL + 5, PALETTE.woodDark, 'timber');
  g.box(A - 5, PLATE - 2, C - 4, A + 2, PLATE + 1, D_WALL + 5, PALETTE.woodDark, 'timber');
  g.box(B - 2, PLATE - 2, C - 4, B + 5, PLATE + 1, D_WALL + 5, PALETTE.woodDark, 'timber');

  for (let gx = A; gx <= B; gx += 8) {
    g.box(gx, PLATE - 6, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 4, PALETTE.woodOak, 'timber');
    g.box(gx, PLATE - 6, C - 4, gx + 2, PLATE - 2, C - 1, PALETTE.woodOak, 'timber');
  }
  for (let gz = C; gz <= D_WALL; gz += 8) {
    g.box(A - 4, PLATE - 6, gz, A - 1, PLATE - 2, gz + 2, PALETTE.woodOak, 'timber');
    g.box(B + 1, PLATE - 6, gz, B + 4, PLATE - 2, gz + 2, PALETTE.woodOak, 'timber');
  }

  // 3. Graduated Stepped Piers & Timber Column Plinths on All 4 Facades (grounded to gy = 0)
  for (const px of [28, 72, 120, 164]) {
    steppedPier(frontStamp, {
      center: px,
      base: 0,
      spring: PLATE - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: 0,
      spring: PLATE - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }
  for (const bz of [36, 68, 100, 132]) {
    steppedPier(leftStamp, {
      center: bz,
      base: 0,
      spring: PLATE - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: 0,
      spring: PLATE - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }

  // 4. Front Facade: Triple-Bay Open Porridge Serving Counter, Rain Porch Eaves, Lanterns & Relief Banners
  for (const ax of [50, 96, 142]) {
    const r = ax === 96 ? 14 : 13;
    const springY = 44;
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
    // Left & Right bays feature solid masonry-and-oak porridge serving counters (center bay stays open for walking in!)
    if (ax !== 96) {
      g.box(ax - r, 0, D_WALL - 5, ax + r, FLOOR1_Y + 13, D_WALL + 2, PALETTE.stoneAlt, 'ashlar');
      g.box(ax - r - 1, FLOOR1_Y + 14, D_WALL - 6, ax + r + 1, FLOOR1_Y + 15, D_WALL + 4, PALETTE.woodOak, 'timber');
      // Stacked ceramic porridge bowls on counter
      for (const bx of [ax - 6, ax, ax + 6]) {
        g.box(bx - 1, FLOOR1_Y + 16, D_WALL, bx + 1, FLOOR1_Y + 17, D_WALL + 2, PALETTE.trim, 'ashlar');
      }
    }
  }

  // Front Overhanging Rain-Shelter Porch Eave Supported by Grounded Timber Columns & Knee Braces
  const porchZ = D_WALL + 14;
  for (const px of [28, 72, 120, 164]) {
    g.box(px - 3, 0, porchZ - 4, px + 3, FLOOR1_Y + 5, porchZ + 1, PALETTE.foundation, 'stone');
    g.box(px - 2, FLOOR1_Y + 6, porchZ - 3, px + 2, PLATE - 5, porchZ, PALETTE.woodDark, 'timber');
    for (let i = 0; i <= 6; i++) {
      g.box(px - 1, PLATE - 13 + i, porchZ - 3 - i, px + 1, PLATE - 12 + i, porchZ - 2 - i, PALETTE.woodOak, 'timber');
    }
    // Warm hanging shed lanterns (emissive_lamp)
    g.box(px, PLATE - 10, porchZ + 1, px, PLATE - 6, porchZ + 1, PALETTE.iron, 'iron');
    g.box(px - 2, PLATE - 14, porchZ - 1, px + 2, PLATE - 11, porchZ + 3, PALETTE.lamp, 'emissive_rune');
  }
  // Sloping rain-shelter wood-shingle porch canopy
  for (let i = 0; i <= 14; i++) {
    const gy = PLATE - 1 - Math.floor(i * 0.35);
    g.box(A - 4, gy, D_WALL + 1 + i, B + 4, gy + 1, D_WALL + 2 + i, i % 3 === 0 ? PALETTE.shingleDark : PALETTE.shingle, 'tile');
  }

  // Charity Relief Drapes & Banners (6 on front porch eaves + 4 on sides = 10 clothParts >= 8)
  for (const [cx, tint] of [
    [36, 0x99382c],
    [56, 0xd4a640],
    [80, 0x2f5a78],
    [112, 0x2f5a78],
    [136, 0xd4a640],
    [156, 0x99382c],
  ]) {
    clothRecords.push({
      x: cx,
      y: PLATE - 14,
      z: porchZ + 3,
      w: +(9 * VS).toFixed(4),
      h: +(18 * VS).toFixed(4),
      tint,
    });
  }

  // 5. Rear Facade: Twin Brick Cauldron Stoves, Towering Hollow-Flue Stepped Brick Chimney & Grain Alcoves
  // Towering stepped brick chimney centered on Rear wall (gx = 82..110, gz = 18..36, grounded to gy = 0)
  g.box(MID_X - 14, 0, C - 14, MID_X + 14, FLOOR1_Y + 26, C + 4, PALETTE.brick, 'ashlar');
  g.box(MID_X - 11, FLOOR1_Y + 27, C - 11, MID_X + 11, PLATE + 12, C + 3, PALETTE.brickDark, 'ashlar');
  g.box(MID_X - 8, PLATE + 13, C - 8, MID_X + 8, 142, C + 2, PALETTE.brick, 'ashlar');
  // Stepped stone chimney shoulders, relief bands, iron tie-anchors & corbelled crown cap
  g.box(MID_X - 15, FLOOR1_Y + 25, C - 15, MID_X + 15, FLOOR1_Y + 27, C + 4, PALETTE.trim, 'ashlar');
  g.box(MID_X - 12, PLATE + 10, C - 12, MID_X + 12, PLATE + 12, C + 3, PALETTE.trim, 'ashlar');
  g.box(MID_X - 10, 140, C - 10, MID_X + 10, 144, C + 4, PALETTE.trim, 'ashlar');
  for (let gy = FLOOR1_Y + 6; gy <= PLATE - 2; gy += 8) {
    const zFace = gy <= FLOOR1_Y + 24 ? C - 15 : C - 12;
    const xHalf = gy <= FLOOR1_Y + 24 ? 14 : 11;
    g.box(MID_X - xHalf, gy, zFace, MID_X - xHalf + 3, gy + 2, zFace, PALETTE.trim, 'ashlar');
    g.box(MID_X + xHalf - 3, gy, zFace, MID_X + xHalf, gy + 2, zFace, PALETTE.trim, 'ashlar');
  }
  g.box(MID_X - 7, FLOOR1_Y + 40, C - 12, MID_X - 5, FLOOR1_Y + 46, C - 12, PALETTE.iron, 'iron');
  g.box(MID_X + 5, FLOOR1_Y + 40, C - 12, MID_X + 7, FLOOR1_Y + 46, C - 12, PALETTE.iron, 'iron');

  // Twin Brick Cauldron Hearth Stoves inside Rear Hall (gx = 56..136, gz = 34..64, grounded to gy = 0)
  const stoveTopY = FLOOR1_Y + 15;
  g.box(56, 0, C + 2, 136, stoveTopY, C + 32, PALETTE.brick, 'ashlar');
  g.box(55, stoveTopY - 1, C + 2, 137, stoveTopY, C + 33, PALETTE.trim, 'ashlar');
  // Two giant cast-iron porridge cauldrons seated on West (gx=76) & East (gx=116) stoves
  buildGiantCauldron(g, 76, C + 17, stoveTopY);
  buildGiantCauldron(g, 116, C + 17, stoveTopY);

  // GENUINE HOLLOW FIREBOXES & CONTINUOUS HOLLOW VERTICAL CHIMNEY FLUE (ZERO static flames or fake smoke!)
  // Open firebox cavities under both cauldrons (clean empty hearths)
  g.clearBox(68, FLOOR1_Y + 2, C + 8, 84, stoveTopY - 2, C + 34);
  g.clearBox(108, FLOOR1_Y + 2, C + 8, 124, stoveTopY - 2, C + 34);
  // Connecting horizontal smoke duct behind the twin fireboxes into the rear chimney shaft
  g.clearBox(72, FLOOR1_Y + 6, C - 4, 120, stoveTopY - 2, C + 10);
  // Continuous hollow vertical flue running straight from firebox junction out through chimney top!
  g.clearBox(MID_X - 4, FLOOR1_Y + 6, C - 5, MID_X + 4, 148, C - 1);

  // Rear flanking windproof glazed windows (2 panes) & exterior grain-sack storage alcoves
  for (const wx of [50, 142]) {
    buildWindproofWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 24,
      halfW: 7,
      height: 22,
      paneRecords,
    });
    // Covered rear grain-sack storage alcove grounded to gy = 0
    g.box(wx - 10, 0, C - 10, wx + 10, FLOOR1_Y + 1, C - 1, PALETTE.foundation, 'stone');
    g.box(wx - 8, FLOOR1_Y + 2, C - 8, wx + 8, FLOOR1_Y + 10, C - 2, PALETTE.sack, 'fabric');
    g.box(wx - 6, FLOOR1_Y + 11, C - 7, wx + 6, FLOOR1_Y + 16, C - 2, PALETTE.sack, 'fabric');
    g.box(wx - 11, FLOOR1_Y + 18, C - 11, wx + 11, FLOOR1_Y + 20, C - 1, PALETTE.shingleDark, 'tile');
  }

  // 6. Left & Right Facades: 6 Windproof Glazed Side Windows (3 per side) + Side Banners
  for (const wz of [52, 84, 116]) {
    buildWindproofWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR1_Y + 18,
      halfW: 7,
      height: 26,
      paneRecords,
    });
    buildWindproofWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR1_Y + 18,
      halfW: 7,
      height: 26,
      paneRecords,
    });
  }
  for (const bz of [68, 100]) {
    g.box(A - 5, PLATE - 5, bz, A, PLATE - 4, bz, PALETTE.iron, 'iron');
    g.box(B, PLATE - 5, bz, B + 5, PLATE - 4, bz, PALETTE.iron, 'iron');
    clothRecords.push({
      x: A - 5,
      y: PLATE - 17,
      z: bz,
      w: +(9 * VS).toFixed(4),
      h: +(20 * VS).toFixed(4),
      tint: 0x99382c,
    });
    clothRecords.push({
      x: B + 5,
      y: PLATE - 17,
      z: bz,
      w: +(9 * VS).toFixed(4),
      h: +(20 * VS).toFixed(4),
      tint: 0xd4a640,
    });
  }

  // 7. Ventilated Double-Eaved Wood-Shingle Roof with Raised Glazed Clerestory Monitor
  // Lower wide pitched wood-shingle skirt (gy = PLATE..PLATE+22)
  const roofStartY = PLATE;
  for (let dy = 0; dy <= 22; dy++) {
    const halfD = Math.max(20, Math.floor((D_WALL - C) * 0.5) + 6 - Math.round(dy * 1.45));
    const gy = roofStartY + dy;
    const col = dy % 4 === 0 ? PALETTE.shingleDark : PALETTE.shingle;
    g.box(A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, col, 'tile');
    if (halfD > 22 && dy > 1) {
      g.clearBox(A + 4, gy, MID_Z - halfD + 4, B - 4, gy, MID_Z + halfD - 4);
    }
  }

  // Raised Ventilated Clerestory Monitor Box (gy = PLATE+22..PLATE+38, gz = MID_Z-22..MID_Z+22)
  const monY0 = roofStartY + 22;
  const monY1 = roofStartY + 38;
  const monZ0 = MID_Z - 22;
  const monZ1 = MID_Z + 22;
  g.box(A + 8, monY0, monZ0, B - 8, monY1, monZ1, PALETTE.woodDark, 'timber');
  g.clearBox(A + 12, monY0, monZ0 + 4, B - 12, monY1 - 1, monZ1 - 4);
  // 8 Clerestory glazed skylight windows (4 Front + 4 Rear -> total glassPanes = 2+6+8 = 16 >= 14!)
  for (const mx of [48, 80, 112, 144]) {
    g.clearBox(mx - 8, monY0 + 3, monZ1 - 4, mx + 8, monY1 - 3, monZ1 + 1);
    g.clearBox(mx - 8, monY0 + 3, monZ0 - 1, mx + 8, monY1 - 3, monZ0 + 4);
    paneRecords.push({
      x: mx,
      y: (monY0 + monY1) * 0.5,
      z: monZ1 - 1,
      w: +(15 * VS).toFixed(4),
      h: +(9 * VS).toFixed(4),
      rotY: 0,
      tint: 0xb8dcf0,
    });
    paneRecords.push({
      x: mx,
      y: (monY0 + monY1) * 0.5,
      z: monZ0 + 1,
      w: +(15 * VS).toFixed(4),
      h: +(9 * VS).toFixed(4),
      rotY: 0,
      tint: 0xb8dcf0,
    });
  }

  // Upper Double-Eave Wood-Shingle Cap Roof above Clerestory Monitor (gy = monY1..monY1+20)
  for (let dy = 0; dy <= 20; dy++) {
    const halfD = Math.max(2, 26 - Math.round(dy * 1.2));
    const gy = monY1 + dy;
    const col = dy >= 19 ? PALETTE.woodDark : (dy % 4 === 0 ? PALETTE.shingleDark : PALETTE.shingle);
    g.box(A + 4, gy, MID_Z - halfD, B - 4, gy, MID_Z + halfD, col, dy >= 19 ? 'timber' : 'tile');
    if (halfD > 5 && dy < 18) {
      g.clearBox(A + 8, gy, MID_Z - halfD + 3, B - 8, gy, MID_Z + halfD - 3);
    }
  }

  // Re-ensure Rear Brick Chimney & Hollow Vertical Flue pierce roof cleanly!
  g.box(MID_X - 8, PLATE + 13, C - 8, MID_X + 8, 142, C + 2, PALETTE.brick, 'ashlar');
  g.box(MID_X - 10, 140, C - 10, MID_X + 10, 144, C + 4, PALETTE.trim, 'ashlar');
  g.clearBox(MID_X - 4, FLOOR1_Y + 6, C - 5, MID_X + 4, 148, C - 1);

  // 8. Walkable Interior Furnishings (Grain-Sack Shelves, Prep Table, Beams & Lanterns)
  for (const bx of [64, 128]) {
    g.box(bx - 1, PLATE - 4, C + 4, bx + 1, PLATE - 1, D_WALL - 4, PALETTE.woodDark, 'timber');
  }
  // West & East interior grain-sack wooden racks
  g.box(A + 6, FLOOR1_Y + 1, 50, A + 16, FLOOR1_Y + 16, 86, PALETTE.woodOak, 'timber');
  g.box(A + 7, FLOOR1_Y + 6, 54, A + 15, FLOOR1_Y + 11, 82, PALETTE.sack, 'fabric');
  g.box(B - 16, FLOOR1_Y + 1, 50, B - 6, FLOOR1_Y + 16, 86, PALETTE.woodOak, 'timber');
  g.box(B - 15, FLOOR1_Y + 6, 54, B - 7, FLOOR1_Y + 11, 82, PALETTE.sack, 'fabric');

  // Interior warm hanging shed lanterns (emissive_lamp)
  for (const lx of [64, 128]) {
    g.box(lx, PLATE - 12, 92, lx, PLATE - 2, 92, PALETTE.iron, 'iron');
    g.box(lx - 2, PLATE - 15, 90, lx + 2, PLATE - 12, 94, PALETTE.lamp, 'emissive_rune');
  }

  // Align glass panes & cloth banners to exact occupied mesh center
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
        phase: idx * 0.6,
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
    hollowChimneyAndFireboxes: true,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'masonry_shed_plinth_and_queue_piers',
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.875,8.25,9.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.95,"hz":3.7,"floorY":0,"ceiling":7.0125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.3125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.4125},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.3125},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8831,"y":0.9,"z":0.1525},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8831,"y":0.9,"z":-0.5475},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8831,"y":0.9,"z":0.1525},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0303,"y":0,"z":-0.1212},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0,"z":-0.8212},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0,"z":-0.1212},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.4125]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8831,0.9,-0.5475]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0303,0,-0.8212],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
