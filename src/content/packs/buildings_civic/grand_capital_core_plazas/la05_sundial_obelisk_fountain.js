import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials: ashlar/stone (marble, plaza, basin), metal/brass/iron (copper, bronze, gold, iron), emissive_rune/glaze (lamp)
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_dc_sundial_obelisk_fountain';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m
const W = 192;
const H = 208;
const D = 192;

const A = 24;
const B = 168;
const C = 24;
const D_WALL = 168;
const MID = 96;
const PLATE = 76;

const LOWER_BED_Y = 10;
const LOWER_RIM_Y = 24;
const LOWER_WATER_Y = 19;
const UPPER_BED_Y = 28;
const UPPER_RIM_Y = 36;
const UPPER_WATER_Y = 34;
const SPOUT_Y = 35;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const waterBasin = Object.freeze({
  lowerBasin: Object.freeze({
    shape: 'octagonal',
    radiusMeters: +(40 * VS).toFixed(4),
    bedY: +((LOWER_BED_Y - GRADE) * VS).toFixed(4),
    rimY: +((LOWER_RIM_Y - GRADE) * VS).toFixed(4),
    reservedWaterLevelY: +((LOWER_WATER_Y - GRADE) * VS).toFixed(4),
  }),
  upperTrough: Object.freeze({
    shape: 'octagonal',
    radiusMeters: +(19 * VS).toFixed(4),
    bedY: +((UPPER_BED_Y - GRADE) * VS).toFixed(4),
    rimY: +((UPPER_RIM_Y - GRADE) * VS).toFixed(4),
    reservedWaterLevelY: +((UPPER_WATER_Y - GRADE) * VS).toFixed(4),
  }),
  spouts: Object.freeze([
    Object.freeze({ dir: 'north', position: Object.freeze([0, +((SPOUT_Y - GRADE) * VS).toFixed(4), +((-21) * VS).toFixed(4)]) }),
    Object.freeze({ dir: 'south', position: Object.freeze([0, +((SPOUT_Y - GRADE) * VS).toFixed(4), +((21) * VS).toFixed(4)]) }),
    Object.freeze({ dir: 'west', position: Object.freeze([+((-21) * VS).toFixed(4), +((SPOUT_Y - GRADE) * VS).toFixed(4), 0]) }),
    Object.freeze({ dir: 'east', position: Object.freeze([+((21) * VS).toFixed(4), +((SPOUT_Y - GRADE) * VS).toFixed(4), 0]) }),
  ]),
  hasBakedWaterVoxels: false,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'sundial_obelisk_fountain',
  category: 'building',
  stories: 1,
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
    +((PLATE - GRADE) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID) * VS).toFixed(4),
    widthMeters: +(32 * VS).toFixed(4),
    heightMeters: +(44 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sundial_fountain_colonnade_plaza',
      name: '日晷方尖泉柱廊广场',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 6 - MID) * VS).toFixed(3),
        maxX: +((B - 6 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID) * VS).toFixed(3),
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

function fillOctagon(g, cx, cz, y0, y1, r, color, mat) {
  const cut = Math.round(r * 1.42);
  for (let dx = -r; dx <= r; dx++) {
    for (let dz = -r; dz <= r; dz++) {
      if (Math.abs(dx) + Math.abs(dz) <= cut) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, mat);
      }
    }
  }
}

function clearOctagon(g, cx, cz, y0, y1, r) {
  const cut = Math.round(r * 1.42);
  for (let dx = -r; dx <= r; dx++) {
    for (let dz = -r; dz <= r; dz++) {
      if (Math.abs(dx) + Math.abs(dz) <= cut) {
        g.clearBox(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz);
      }
    }
  }
}

function buildCornerLanternColumn(g, cx, cz, colors, paneRecords) {
  const { foundation, marble, trim, darkStone, copper, gold, iron, lamp } = colors;
  // 100% solid grounded pedestal from gy = 0 .. GRADE + 16
  g.box(cx - 8, 0, cz - 8, cx + 8, GRADE + 2, cz + 8, foundation);
  g.box(cx - 7, GRADE + 3, cz - 7, cx + 7, GRADE + 14, cz + 7, marble);
  g.box(cx - 8, GRADE + 15, cz - 8, cx + 8, GRADE + 16, cz + 8, trim);

  // Fluted square classical column shaft (gy = 31 .. 74)
  g.box(cx - 5, GRADE + 17, cz - 5, cx + 5, PLATE - 2, cz + 5, marble);
  for (const s of [-1, 1]) {
    g.box(cx + s * 5, GRADE + 19, cz - 2, cx + s * 5, PLATE - 4, cz + 2, darkStone);
    g.box(cx - 2, GRADE + 19, cz + s * 5, cx + 2, PLATE - 4, cz + s * 5, darkStone);
  }
  g.box(cx - 8, PLATE - 1, cz - 8, cx + 8, PLATE + 2, cz + 8, trim);

  // Glazed Lantern Cage (gy = 77 .. 94) with 4 true glassPanes + warm brazier core (emissive_lamp)
  const lY0 = PLATE + 3;
  const lY1 = PLATE + 18;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(cx + sx * 5, lY0, cz + sz * 5, cx + sx * 6, lY1, cz + sz * 6, iron, 'forged_metal');
    }
  }
  // Brazier pedestal & glowing core inside lantern
  g.box(cx - 3, lY0, cz - 3, cx + 3, lY0 + 3, cz + 3, darkStone);
  g.box(cx - 2, lY0 + 4, cz - 2, cx + 2, lY0 + 11, cz + 2, lamp, 'emissive_lamp');

  // 4 true glass panes enclosing the lantern cage (4 corners x 4 = 16 glassPanes!)
  const paneH = (lY1 - lY0 - 1) * VS;
  const paneW = 9 * VS;
  const paneY = (lY0 + lY1) * 0.5;
  paneRecords.push({ x: cx, y: paneY, z: cz + 5.5, w: paneW, h: paneH, isSide: false, tint: 0xb6d6e0 });
  paneRecords.push({ x: cx, y: paneY, z: cz - 5.5, w: paneW, h: paneH, isSide: false, tint: 0xb6d6e0 });
  paneRecords.push({ x: cx - 5.5, y: paneY, z: cz, w: paneW, h: paneH, isSide: true, tint: 0xb6d6e0 });
  paneRecords.push({ x: cx + 5.5, y: paneY, z: cz, w: paneW, h: paneH, isSide: true, tint: 0xb6d6e0 });

  // Stepped copper pyramid cap & gilded finial (gy = 95 .. 106)
  for (let i = 0; i <= 6; i++) {
    const r = Math.max(1, 7 - i);
    g.box(cx - r, lY1 + 1 + i, cz - r, cx + r, lY1 + 1 + i, cz + r, i === 0 ? trim : copper);
  }
  g.box(cx, lY1 + 8, cz, cx, lY1 + 12, cz, gold, 'forged_metal');
}

function buildMonumentalSundialObelisk(g, colors) {
  const { foundation, dampStone, basinBed, marble, trim, darkStone, bronze, gold, iron, lamp } = colors;

  // 1. LOWER GRAND OCTAGONAL FOUNTAIN BASIN (clean recessed cavity, ZERO baked water!)
  fillOctagon(g, MID, MID, 0, LOWER_RIM_Y, 44, foundation);
  fillOctagon(g, MID, MID, LOWER_RIM_Y - 2, LOWER_RIM_Y, 45, trim);
  // Carve recessed basin cavity down to LOWER_BED_Y = 10
  clearOctagon(g, MID, MID, LOWER_BED_Y + 1, LOWER_RIM_Y + 2, 39);
  // Solid granite basin bed at gy = 0 .. 10 + damp waterline masonry ring on inner rim
  fillOctagon(g, MID, MID, 0, LOWER_BED_Y, 39, basinBed);
  fillOctagon(g, MID, MID, LOWER_BED_Y + 1, LOWER_WATER_Y, 40, dampStone);
  clearOctagon(g, MID, MID, LOWER_BED_Y + 1, LOWER_WATER_Y, 38);

  // 2. UPPER FOUR-WAY SUN-WHEEL / LION-HEAD FOUNTAIN TROUGH (solid grounded core from gy = 0)
  fillOctagon(g, MID, MID, 0, UPPER_RIM_Y, 22, marble);
  fillOctagon(g, MID, MID, UPPER_RIM_Y - 1, UPPER_RIM_Y, 23, trim);
  // Carve upper catch trough cavity down to UPPER_BED_Y = 28 (leaving central obelisk pier solid)
  clearOctagon(g, MID, MID, UPPER_BED_Y + 1, UPPER_RIM_Y + 2, 18);
  fillOctagon(g, MID, MID, 0, UPPER_BED_Y, 18, basinBed);

  // 4 Cardinal Gilded Bronze Lion-Head / Sun-Wheel Spouts projecting over lower basin
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const sx = MID + dx * 21;
    const sz = MID + dz * 21;
    // Sculpted bronze medallion head & projecting spout trough
    g.box(sx - 3, SPOUT_Y - 2, sz - 3, sx + 3, SPOUT_Y + 3, sz + 3, bronze, 'forged_metal');
    g.box(sx + dx * 2 - 1, SPOUT_Y - 1, sz + dz * 2 - 1, sx + dx * 4 + 1, SPOUT_Y + 1, sz + dz * 4 + 1, gold, 'forged_metal');
    g.clearBox(sx + dx * 3, SPOUT_Y, sz + dz * 3, sx + dx * 4, SPOUT_Y + 1, sz + dz * 4);
  }

  // 3. SOLID GROUNDED OBELISK PLINTH & 3D GILDED BRONZE SUNDIAL HOUR RING
  g.box(MID - 13, 0, MID - 13, MID + 13, 44, MID + 13, marble);
  g.box(MID - 15, 36, MID - 15, MID + 15, 38, MID + 15, trim);
  g.box(MID - 14, 43, MID - 14, MID + 14, 45, MID + 14, trim);

  // 3D Gilded Bronze Sundial Dial Ring (r = 25..28) supported on 4 cardinal bronze brackets
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(MID + Math.cos(rad) * 25);
    const rz = Math.round(MID + Math.sin(rad) * 25);
    const tiltY = Math.round(41 + Math.sin(rad) * 3);
    g.box(rx - 1, tiltY, rz - 1, rx + 1, tiltY + 1, rz + 1, bronze, 'forged_metal');
    if (deg % 30 === 0) {
      // 12 raised gilded bronze hour-numeral studs around sundial ring
      g.box(rx - 1, tiltY + 2, rz - 1, rx + 1, tiltY + 3, rz + 1, gold, 'forged_metal');
    }
  }
  // 4 cardinal bronze struts connecting obelisk plinth to sundial dial ring
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    for (let r = 13; r <= 25; r++) {
      const y = 39 + Math.round((r - 13) * 0.2);
      g.box(MID + dx * r - 1, y, MID + dz * r - 1, MID + dx * r + 1, y + 1, MID + dz * r + 1, iron, 'forged_metal');
    }
  }
  // Angled Gilded Bronze Gnomon Pointer Blade (pointing North)
  for (let i = 0; i <= 18; i++) {
    g.box(MID - 1, 46 + i, MID - 13 - Math.round(i * 0.65), MID + 1, 47 + i, MID - 11 - Math.round(i * 0.65), gold, 'forged_metal');
  }

  // 4. MONUMENTAL TAPERING OBELISK SHAFT (gy = 46 .. 170) + GILDED PYRAMIDION (gy = 170 .. 198)
  for (let y = 46; y <= 170; y++) {
    const t = (y - 46) / 124;
    const half = Math.max(5, Math.round(11 - t * 5.2));
    const isBand = (y - 46) % 24 === 0 || (y - 46) % 24 === 1;
    g.box(MID - half, y, MID - half, MID + half, y, MID + half, isBand ? trim : marble);
    // Recessed gilded solar relief cartouches on all 4 obelisk faces
    if (!isBand && y > 54 && y < 164 && (y % 12 === 4 || y % 12 === 5)) {
      g.box(MID - 2, y, MID + half, MID + 2, y, MID + half + 1, gold, 'forged_metal');
      g.box(MID - 2, y, MID - half - 1, MID + 2, y, MID - half, gold, 'forged_metal');
      g.box(MID + half, y, MID - 2, MID + half + 1, y, MID + 2, gold, 'forged_metal');
      g.box(MID - half - 1, y, MID - 2, MID - half, y, MID + 2, gold, 'forged_metal');
    }
    // Corner vertical bevel channels
    if (!isBand && y % 3 !== 0) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          g.set(MID + sx * half, y, MID + sz * half, darkStone(MID + sx * half, y, MID + sz * half));
        }
      }
    }
  }

  // Gilded Pyramidion (gy = 171 .. 188) + Glowing Solar Crown Finial (gy = 188 .. 198)
  for (let i = 0; i <= 16; i++) {
    const r = Math.max(1, Math.round(6 * (1 - i / 17)));
    g.box(MID - r, 171 + i, MID - r, MID + r, 171 + i, MID + r, gold, 'forged_metal');
  }
  g.box(MID - 2, 188, MID - 2, MID + 2, 192, MID + 2, lamp, 'emissive_lamp');
  g.box(MID - 5, 190, MID, MID + 5, 191, MID, gold, 'forged_metal');
  g.box(MID, 190, MID - 5, MID, 191, MID + 5, gold, 'forged_metal');
  g.box(MID, 193, MID, MID, 198, MID, gold, 'forged_metal');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const colors = {
    foundation: paint('ashlar', 0x6c6862),
    dampStone: paint('ashlar', 0x4b534d),
    basinBed: paint('ashlar', 0x5c605e),
    marble: paint('ashlar', 0xe3dac9),
    plazaTile: paint('ashlar', 0xd4cab7),
    trim: paint('ashlar', 0xf1eadc),
    darkStone: paint('ashlar', 0x8f8678),
    copper: paint('metal', 0x487d72),
    bronze: paint('metal', 0x9b7438),
    gold: paint('metal', 0xdca93c),
    iron: paint('metal', 0x2c2f34),
    lamp: paint('glaze', 0xffdc88),
  };

  const paneRecords = [];
  const bannerRecords = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED OCTAGONAL STEPPED PLAZA BASE (gy = 0 .. GRADE = 14)
  // =========================================================================
  g.box(A - 12, 0, C - 12, B + 12, 5, D_WALL + 12, colors.foundation);
  g.box(A - 8, 6, C - 8, B + 8, 9, D_WALL + 8, colors.darkStone);
  g.box(A - 4, 10, C - 4, B + 4, GRADE - 1, D_WALL + 4, colors.darkStone);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D_WALL + 2, colors.plazaTile);

  // Cardinal broad ceremonial approach steps descending on all 4 sides (solid to gy = 0)
  for (let s = 0; s < 4; s++) {
    const stepY = GRADE - s;
    const ext = 4 + s * 3;
    g.box(MID - 24 - s * 2, 0, D_WALL + ext, MID + 24 + s * 2, stepY, D_WALL + ext + 2, colors.trim);
    g.box(MID - 24 - s * 2, 0, C - ext - 2, MID + 24 + s * 2, stepY, C - ext, colors.trim);
    g.box(A - ext - 2, 0, MID - 24 - s * 2, A - ext, stepY, MID + 24 + s * 2, colors.trim);
    g.box(B + ext, 0, MID - 24 - s * 2, B + ext + 2, stepY, MID + 24 + s * 2, colors.trim);
  }

  // =========================================================================
  // 2. FOUR-SIDED CLASSICAL COLONNADE PORTALS & CARVED BALUSTRADES
  // =========================================================================
  const faces = [
    { face: 'front', plane: D_WALL },
    { face: 'rear', plane: C },
    { face: 'left', plane: A },
    { face: 'right', plane: B },
  ];

  for (const { face, plane } of faces) {
    const wall = wallFrame(g, face, plane);

    // 4 classical colonnade piers per side framing the central archway & flanking balustrade bays
    for (const pu of [A + 28, MID - 19, MID + 19, B - 28]) {
      steppedPier(wall, {
        center: pu,
        base: GRADE + 1,
        spring: PLATE - 18,
        half: 3,
        stone: colors.marble,
        trim: colors.trim,
      });
    }

    // Grand central classical portal arch (walkthrough open beneath)
    archRing(wall, {
      center: MID,
      spring: PLATE - 24,
      radius: 16,
      thickness: 4,
      depth: 6,
      stone: colors.marble,
      joint: colors.darkStone,
      key: colors.gold,
    });

    // Flanking carved stone balustrades & recessed blind-arch colonnade bays (between corner & portal)
    for (const bayCenter of [A + 40, B - 40]) {
      // Lower carved balustrade rail & open baluster slots
      wall(bayCenter - 11, GRADE + 1, -2, bayCenter + 11, GRADE + 4, 3, colors.darkStone);
      for (let u = bayCenter - 9; u <= bayCenter + 9; u += 4) {
        wall(u, GRADE + 5, -1, u + 1, GRADE + 13, 2, colors.marble);
      }
      wall(bayCenter - 12, GRADE + 14, -2, bayCenter + 12, GRADE + 16, 4, colors.trim);

      // Upper classical arch spanning between balustrade piers
      archRing(wall, {
        center: bayCenter,
        spring: PLATE - 20,
        radius: 10,
        thickness: 3,
        depth: 5,
        stone: colors.marble,
        joint: colors.darkStone,
        key: colors.trim,
      });
    }

    // Continuous classical entablature, dentil frieze & projecting cornice at gy = PLATE - 6 .. PLATE
    wall(A + 8, PLATE - 6, -3, B - 8, PLATE - 4, 3, colors.marble);
    for (let u = A + 10; u <= B - 10; u += 5) {
      wall(u, PLATE - 4, 2, u + 2, PLATE - 2, 4, colors.trim);
    }
    wall(A + 6, PLATE - 2, -4, B - 6, PLATE, 5, colors.trim);

    // Gilded bronze pediment sunburst crest above each cardinal archway
    for (let row = 0; row <= 10; row++) {
      const hw = Math.max(2, 22 - row * 2);
      wall(MID - hw, PLATE + 1 + row, -2, MID + hw, PLATE + 1 + row, 3, row === 10 || row === 0 ? colors.trim : colors.marble);
    }
    wall(MID - 4, PLATE + 4, 3, MID + 4, PLATE + 6, 4, colors.gold, 'forged_metal');
    wall(MID - 1, PLATE + 2, 3, MID + 1, PLATE + 8, 4, colors.gold, 'forged_metal');

    // Warm glowing classical wall braziers flanking each cardinal portal (emissive_lamp)
    for (const s of [-1, 1]) {
      const lx = MID + s * 19;
      wall(lx - 2, GRADE + 30, 3, lx + 2, GRADE + 32, 7, colors.bronze, 'forged_metal');
      wall(lx - 1, GRADE + 33, 4, lx + 1, GRADE + 36, 6, colors.lamp, 'emissive_lamp');
    }
  }

  // 4 Ceremonial Solar Banners (clothParts) hung from gilded iron crossbars on front & rear portal piers
  for (const sz of [-1, 1]) {
    const zPlane = sz > 0 ? D_WALL : C;
    const face = sz > 0 ? 'front' : 'rear';
    const wFrame = wallFrame(g, face, zPlane);
    for (const bx of [MID - 19, MID + 19]) {
      const bY = PLATE - 8;
      wFrame(bx - 5, bY, 2, bx + 5, bY + 1, 7, colors.bronze, 'forged_metal');
      bannerRecords.push({
        x: bx,
        y: bY - 12,
        z: zPlane + sz * 7,
        w: 0.72,
        h: 1.85,
        tint: 0xb68425,
      });
    }
  }

  // =========================================================================
  // 3. FOUR CORNER GLAZED LANTERN COLUMNS (16 true glassPanes + 4 braziers)
  // =========================================================================
  for (const cx of [A + 4, B - 4]) {
    for (const cz of [C + 4, D_WALL - 4]) {
      buildCornerLanternColumn(g, cx, cz, colors, paneRecords);
    }
  }

  // =========================================================================
  // 4. CENTRAL DUAL-TIER RECESSED FOUNTAIN BASIN & MONUMENTAL SUNDIAL OBELISK
  // =========================================================================
  buildMonumentalSundialObelisk(g, colors);

  // =========================================================================
  // 5. LOCAL METER SPACE CONVERSION FOR TRUE GLASS PANES & BANNERS
  // =========================================================================
  const { cx, cz } = measureOccupiedCenter(g);
  const toLocal = (x, y, z) => [
    +((x - cx) * VS).toFixed(4),
    +((y - GRADE) * VS).toFixed(4),
    +((z - cz) * VS).toFixed(4),
  ];

  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [+p.w.toFixed(4), +p.h.toFixed(4)],
        ...(p.isSide ? { rotation: [0, Math.PI / 2, 0] } : {}),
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
        phase: idx * 0.75,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    waterBasin,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'octagonal_stepped_plaza_and_obelisk_plinth',
    dualTierRecessedBasin: true,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.2188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.3188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.2188},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9844,"y":0.9,"z":0.0437},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9844,"y":0.9,"z":-0.6563},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9844,"y":0.9,"z":0.0437},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1484,"y":0,"z":-0.2844},"yaw":3.1416},"contactLocal":{"position":{"x":1.1484,"y":0,"z":-0.9844},"yaw":3.1416},"exitLocal":{"position":{"x":1.1484,"y":0,"z":-0.2844},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":5.1188},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.2688},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":5.1188},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.3188]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9844,0.9,-0.6563]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1484,0,-0.9844],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.2688]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.7376,13.2375,11.7376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3275,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.995,"z":0,"hx":2.1613,"hz":4.1563,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.2013,"z":0,"hx":1.955,"hz":4.1563,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.9143,0,0],[1.2238,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.995,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.2013,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.3275,"z":0,"hx":1.8288,"hz":4.1563,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8688,"z":0,"hx":2.2876,"hz":4.1563,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.4131,0,0],[0.725,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.3275,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8688,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c9_cap_dc_sundial_obelisk_fountain_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c9_cap_dc_sundial_obelisk_fountain_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
