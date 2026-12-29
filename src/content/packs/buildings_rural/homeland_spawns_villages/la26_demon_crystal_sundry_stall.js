import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_demon_crystal_sundry_stall';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 196;
const H = 168;
const D = 184;

const A = 32;
const B = 164;
const C = 32;
const D_WALL = 152;
const MID_X = 98;
const MID_Z = 92;

const FLOOR_Y = GRADE; // 14
const MID_Y = 52;
const PLATE = 90;

const PALETTE = Object.freeze({
  slateDeep: paint('ashlar', 0x363142), // deep_ravine_slate
  slateMid: paint('ashlar', 0x4d465c), // dressed_slate_wall
  slateLight: paint('ashlar', 0x6c637d), // chamfered_slate_pier
  stoneTrim: paint('ashlar', 0x89809c), // carved_stone_trim
  ironDark: paint('metal', 0x26242e), // forged_dark_iron
  silverTrim: paint('metal', 0xb8bcc9), // chased_silver_trim
  violetRoof: paint('tile', 0x4a3161), // glazed_violet_slate_tile
  violetDark: paint('tile', 0x332045), // dark_violet_ridge
  violetTileHi: paint('tile', 0x5c3e78), // highlighted_violet_tile
  awningViolet: paint('silk', 0x4c2b6d), // stall_awning_violet
  awningLilac: paint('silk', 0x7d4ca8), // stall_awning_lilac
  amethystBright: paint('glaze', 0xb566e8), // crystal_amethyst_bright
  amethystDeep: paint('glaze', 0x7a3ba8), // crystal_amethyst_deep
  cyanDust: paint('glaze', 0x64c2d4), // alchemical_cyan_powder
  goldDust: paint('glaze', 0xe3b854), // alchemical_gold_powder
  woodDark: paint('timber', 0x4a3540), // dark_plum_timber
  woodWarm: paint('timber', 0x6e4e59), // counter_timber_plank
  parchment: paint('plaster', 0xe6dac2), // vellum_label_scroll
  lampGlow: 0xe3b5ff, // emissive_rune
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

export const spec = Object.freeze({
  id: entryId,
  shortName: 'demon_crystal_sundry_stall',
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
      id: 'front_crystal_sundry_market_arcade',
      name: '前敞晶尘奇物杂货摊通道',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((89 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'rear_stockroom_and_accounting_chamber',
      name: '后侧紫晶储货与算账间',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((85 - MID_Z) * VS).toFixed(3),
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

function buildPointedArchWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - outDir * 4, plane + outDir * 2);
    const zMax = Math.max(plane - outDir * 4, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    // Pointed gothic stone hood & sill
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, PALETTE.stoneTrim);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, PALETTE.slateLight);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, PALETTE.slateLight);
    for (let dy = 0; dy <= 4; dy++) {
      const span = Math.max(1, halfW + 2 - dy);
      g.box(centerU - span, y1 + dy, plane - 1, centerU + span, y1 + dy, plane + outDir * 3, dy >= 3 ? PALETTE.silverTrim : PALETTE.ironDark, 'metal');
    }
    // Silver-iron gothic tracery mullions on outer face plane
    const mulZ = plane + outDir;
    g.box(centerU, y0, mulZ, centerU, y1, mulZ, PALETTE.silverTrim, 'metal');
    g.box(centerU - halfW, midY, mulZ, centerU + halfW, midY, mulZ, PALETTE.silverTrim, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane - outDir * 1.5,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd9cef0,
    });
  } else {
    const xMin = Math.min(plane - outDir * 4, plane + outDir * 2);
    const xMax = Math.max(plane - outDir * 4, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 3, y0 - 1, centerU + halfW + 2, PALETTE.stoneTrim);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, PALETTE.slateLight);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, PALETTE.slateLight);
    for (let dy = 0; dy <= 4; dy++) {
      const span = Math.max(1, halfW + 2 - dy);
      g.box(plane - 1, y1 + dy, centerU - span, plane + outDir * 3, y1 + dy, centerU + span, dy >= 3 ? PALETTE.silverTrim : PALETTE.ironDark, 'metal');
    }
    const mulX = plane + outDir;
    g.box(mulX, y0, centerU, mulX, y1, centerU, PALETTE.silverTrim, 'metal');
    g.box(mulX, midY, centerU - halfW, mulX, midY, centerU + halfW, PALETTE.silverTrim, 'metal');
    paneRecords.push({
      x: plane - outDir * 0.8,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xd9cef0,
    });
  }
}

function buildIronGlowLantern(g, cx, cy, cz, hangToY = cy + 8) {
  const topY = Math.max(cy + 4, hangToY);
  g.box(cx, cy + 4, cz, cx, topY, cz, PALETTE.ironDark, 'iron');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.silverTrim, 'metal');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lampGlow, 'emissive_rune');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, 'iron');
  // Corner iron cage bars connecting top & bottom frames
  g.box(cx - 2, cy - 1, cz - 2, cx - 2, cy + 2, cz - 2, PALETTE.ironDark, 'iron');
  g.box(cx + 2, cy - 1, cz - 2, cx + 2, cy + 2, cz - 2, PALETTE.ironDark, 'iron');
  g.box(cx - 2, cy - 1, cz + 2, cx - 2, cy + 2, cz + 2, PALETTE.ironDark, 'iron');
  g.box(cx + 2, cy - 1, cz + 2, cx + 2, cy + 2, cz + 2, PALETTE.ironDark, 'iron');
}

function buildFacetedCrystalCluster(g, cx, baseY, cz, h, matPrimary, matSecondary) {
  // Base shard socket
  g.box(cx - 1, baseY, cz - 1, cx + 1, baseY + Math.max(1, h - 3), cz + 1, matSecondary, 'glaze');
  // Glowing core & tapered tip
  g.box(cx, baseY + 1, cz, cx, baseY + Math.max(2, h - 2), cz + 1, matPrimary, 'glaze');
  g.box(cx, baseY + Math.max(2, h - 1), cz, cx, baseY + h, cz, PALETTE.lampGlow, 'emissive_rune');
}

function buildCurioDisplayCounter(g, x0, x1, zWall) {
  // Grounded dark-slate display counter base solid to gy = 0
  g.box(x0, 0, zWall - 2, x1, FLOOR_Y + 11, zWall + 7, PALETTE.slateDeep, 'ashlar');
  // Front recessed decorative timber wainscot panel
  g.box(x0 + 2, FLOOR_Y + 2, zWall + 7, x1 - 2, FLOOR_Y + 9, zWall + 7, PALETTE.woodDark, 'timber');
  g.box(x0 - 1, FLOOR_Y + 11, zWall - 2, x1 + 1, FLOOR_Y + 13, zWall + 8, PALETTE.stoneTrim, 'ashlar');
  // Stepped wooden curio tiers on top of counter
  g.box(x0 + 1, FLOOR_Y + 14, zWall - 1, x1 - 1, FLOOR_Y + 17, zWall + 2, PALETTE.woodDark, 'timber');
  g.box(x0 + 1, FLOOR_Y + 14, zWall + 3, x1 - 1, FLOOR_Y + 15, zWall + 7, PALETTE.woodWarm, 'timber');
  // Crystal-dust jars, faceted amethyst clusters & parchment scrolls
  for (let gx = x0 + 3; gx <= x1 - 3; gx += 6) {
    const idx = Math.floor((gx - x0) / 6);
    if (idx % 3 === 0) {
      buildFacetedCrystalCluster(g, gx, FLOOR_Y + 18, zWall, 7 + (idx % 2) * 2, PALETTE.amethystBright, PALETTE.amethystDeep);
    } else {
      const col = idx % 3 === 1 ? PALETTE.cyanDust : PALETTE.goldDust;
      g.box(gx - 1, FLOOR_Y + 18, zWall, gx + 1, FLOOR_Y + 22, zWall + 1, col, 'sand');
      g.box(gx, FLOOR_Y + 23, zWall, gx, FLOOR_Y + 24, zWall + 1, PALETTE.silverTrim, 'metal');
    }
    // Lower tier rolled parchment scrolls & violet crystal shards
    if (idx % 2 === 0) {
      g.box(gx - 1, FLOOR_Y + 16, zWall + 4, gx + 1, FLOOR_Y + 17, zWall + 6, PALETTE.parchment, 'plaster');
    } else {
      buildFacetedCrystalCluster(g, gx, FLOOR_Y + 16, zWall + 4, 3, PALETTE.amethystBright, PALETTE.amethystDeep);
    }
  }
}

function buildSlopedAwningCanopy(g, x0, x1, zWall, outDepth, yWallTop) {
  const zOut = zWall + outDepth;
  const frontEaveY = yWallTop - 8;
  // Horizontal iron header bar anchored firmly into front facade
  g.box(x0 - 1, yWallTop, zWall - 1, x1 + 1, yWallTop + 1, zWall + 1, PALETTE.ironDark, 'iron');
  // Grounded front porch posts resting on stone plinth bases down to gy = 0
  for (const px of [x0, x1]) {
    g.box(px - 2, 0, zOut - 2, px + 2, FLOOR_Y + 5, zOut + 2, PALETTE.slateDeep, 'ashlar');
    g.box(px - 2, FLOOR_Y + 5, zOut - 2, px + 2, FLOOR_Y + 6, zOut + 2, PALETTE.stoneTrim, 'ashlar');
    g.box(px - 1, FLOOR_Y + 7, zOut - 1, px + 1, frontEaveY, zOut + 1, PALETTE.ironDark, 'iron');
    // Silver collar rings for craft relief
    g.box(px - 1, FLOOR_Y + 12, zOut - 1, px + 1, FLOOR_Y + 13, zOut + 1, PALETTE.silverTrim, 'metal');
    g.box(px - 1, frontEaveY - 4, zOut - 1, px + 1, frontEaveY - 3, zOut + 1, PALETTE.silverTrim, 'metal');
    // Diagonal iron knee-braces tying post to outer eave beam
    for (let s = 1; s <= 4; s++) {
      const sign = px === x0 ? 1 : -1;
      g.box(px + sign * s, frontEaveY - 5 + s, zOut - 1, px + sign * s, frontEaveY - 4 + s, zOut + 1, PALETTE.ironDark, 'iron');
    }
    // Side iron tie-beam from post top straight back to wall
    g.box(px - 1, frontEaveY, zWall, px + 1, frontEaveY + 1, zOut + 1, PALETTE.ironDark, 'iron');
  }
  // Front canopy beam connecting both posts
  g.box(x0 - 1, frontEaveY, zOut - 1, x1 + 1, frontEaveY + 1, zOut + 1, PALETTE.ironDark, 'iron');
  // Sloped striped plum-violet fabric canopy (thick 2-voxel shell, zero gaps)
  for (let dz = 0; dz <= outDepth + 1; dz++) {
    const sy = yWallTop - Math.round((dz / (outDepth + 1)) * 8);
    const sz = zWall + dz;
    for (let sx = x0 - 1; sx <= x1 + 1; sx++) {
      const stripe = Math.floor((sx - x0 + 1) / 4) % 2 === 0;
      g.box(sx, sy, sz, sx, sy + 1, sz, stripe ? PALETTE.awningViolet : PALETTE.awningLilac, 'fabric');
    }
  }
  // Scalloped front valance fringe hanging from outer lip
  for (let sx = x0 - 1; sx <= x1 + 1; sx++) {
    const isDrop = Math.floor((sx - x0 + 1) / 2) % 2 === 0;
    const isBorder = sx === x0 - 1 || sx === x1 + 1;
    const dropH = isDrop ? 3 : 2;
    g.box(sx, frontEaveY - dropH, zOut + 1, sx, frontEaveY, zOut + 1, isBorder || isDrop ? PALETTE.silverTrim : PALETTE.awningViolet, isBorder || isDrop ? 'metal' : 'fabric');
  }
}

const _SEM_MAT_BY_COL = new Map([
  [PALETTE.slateDeep, 'ashlar'],
  [PALETTE.slateMid, 'ashlar'],
  [PALETTE.slateLight, 'ashlar'],
  [PALETTE.stoneTrim, 'ashlar'],
  [PALETTE.ironDark, 'iron'],
  [PALETTE.silverTrim, 'metal'],
  [PALETTE.violetRoof, 'tile'],
  [PALETTE.violetDark, 'tile'],
  [PALETTE.violetTileHi, 'tile'],
  [PALETTE.awningViolet, 'silk'],
  [PALETTE.awningLilac, 'silk'],
  [PALETTE.amethystBright, 'glaze'],
  [PALETTE.amethystDeep, 'glaze'],
  [PALETTE.cyanDust, 'sand'],
  [PALETTE.goldDust, 'sand'],
  [PALETTE.woodDark, 'timber'],
  [PALETTE.woodWarm, 'timber'],
  [PALETTE.parchment, 'plaster'],
  [PALETTE.lampGlow, 'emissive_rune'],
]);

function _attachSemanticMatResolver(g) {
  const resolveMat = (col, m) => {
    if (m !== undefined && m !== null && m !== 1 && m !== 'matte_voxel' && m !== 'unknown_solid' && m !== 'matte') {
      return m;
    }
    return _SEM_MAT_BY_COL.get(col) ?? 'ashlar';
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = typeof g.ellipsoid === 'function' ? g.ellipsoid.bind(g) : null;
  g.set = (x, y, z, col, m) => origSet(x, y, z, col, resolveMat(col, m));
  g.box = (x0, y0, z0, x1, y1, z1, col, m) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  if (origEllipsoid) {
    g.ellipsoid = (cx, cy, cz, rx, ry, rz, col, m) => origEllipsoid(cx, cy, cz, rx, ry, rz, col, resolveMat(col, m));
  }
}

function _s2w6BaseBuild(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  _attachSemanticMatResolver(g);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded Dark Purple-Gray Slate Plinth & Front Stone Entry Steps (100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR_Y + 5, D_WALL + 4, PALETTE.slateDeep);
  for (let sy = 2; sy <= FLOOR_Y + 3; sy += 4) {
    g.box(A - 5, sy, C - 5, B + 5, sy + 1, D_WALL + 5, sy % 8 === 2 ? PALETTE.slateMid : PALETTE.slateLight);
  }
  // Front entry steps grounded down to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 16, 0, sz, MID_X + 16, sy, sz + 1, s % 2 === 0 ? PALETTE.stoneTrim : PALETTE.slateLight);
  }

  // 2. Main 1-Story Dark-Slate & Wrought-Iron Stall Shell
  g.box(A, FLOOR_Y + 6, C, B, PLATE, C + 4, PALETTE.slateMid);
  g.box(A, FLOOR_Y + 6, C, A + 4, PLATE, D_WALL, PALETTE.slateMid);
  g.box(B - 4, FLOOR_Y + 6, C, B, PLATE, D_WALL, PALETTE.slateMid);
  // Front facade: upper gothic iron-and-slate transom apron above MID_Y + 2
  g.box(A, MID_Y + 2, D_WALL - 4, B, PLATE, D_WALL, PALETTE.slateMid);

  // Carve walkable front arcade & rear stockroom, lay checkered slate floor
  g.clearBox(A + 5, FLOOR_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR_Y, C + 4, B - 4, FLOOR_Y, D_WALL - 4, PALETTE.slateDeep);
  for (let gx = A + 8; gx <= B - 8; gx += 12) {
    g.box(gx, FLOOR_Y, C + 8, gx + 4, FLOOR_Y, D_WALL - 8, PALETTE.slateLight);
  }

  // Interior partition wall separating Front Stall Passage & Rear Stockroom with wide open arch
  g.box(A + 4, FLOOR_Y + 1, 86, B - 4, PLATE - 2, 88, PALETTE.slateMid);
  for (let dx = -13; dx <= 13; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 169 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, 85, MID_X + dx, FLOOR_Y + archH, 89);
  }

  // Projecting silver-iron & slate horizontal stringcourses and gothic cornice bands on all 4 facades
  for (const [by, col, mat] of [
    [FLOOR_Y + 9, PALETTE.stoneTrim, undefined],
    [MID_Y - 1, PALETTE.ironDark, 'metal'],
    [MID_Y + 2, PALETTE.silverTrim, 'metal'],
    [PLATE - 4, PALETTE.ironDark, 'metal'],
    [PLATE - 1, PALETTE.silverTrim, 'metal'],
  ]) {
    g.box(A - 2, by, C - 2, B + 2, by + 1, C + 1, col, mat);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, col, mat);
    g.box(A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, col, mat);
    g.box(B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, col, mat);
  }

  // Grounded Wrought-Iron & Slate Stepped Piers + Gothic Eave Brackets on all 4 facades
  for (const px of [A + 4, 62, MID_X - 14, MID_X + 14, 134, B - 4]) {
    g.box(px - 3, 0, D_WALL - 3, px + 3, FLOOR_Y + 6, D_WALL + 3, PALETTE.slateDeep);
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.ironDark,
      trim: PALETTE.silverTrim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.slateDeep,
      trim: PALETTE.silverTrim,
    });
    g.box(px - 1, PLATE - 9, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, PALETTE.ironDark, 'metal');
    g.box(px - 1, PLATE - 9, C - 4, px + 1, PLATE - 2, C - 1, PALETTE.ironDark, 'metal');
  }
  for (const pz of [C + 4, 62, MID_Z, 122, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.slateDeep,
      trim: PALETTE.silverTrim,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.slateDeep,
      trim: PALETTE.silverTrim,
    });
    g.box(A - 4, PLATE - 9, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.ironDark, 'metal');
    g.box(B + 1, PLATE - 9, pz - 1, B + 4, PLATE - 2, pz + 1, PALETTE.ironDark, 'metal');
  }

  // Vertical wrought-iron relief ribs & crystal-alcove ledges on Rear, Left, Right walls
  for (let rx = A + 14; rx <= B - 14; rx += 12) {
    g.box(rx, FLOOR_Y + 11, C - 2, rx + 1, MID_Y - 2, C, PALETTE.ironDark, 'metal');
  }
  for (let rz = C + 14; rz <= D_WALL - 14; rz += 12) {
    g.box(A - 2, FLOOR_Y + 11, rz, A, MID_Y - 2, rz + 1, PALETTE.ironDark, 'metal');
    g.box(B, FLOOR_Y + 11, rz, B + 2, MID_Y - 2, rz + 1, PALETTE.ironDark, 'metal');
  }

  // 3. Front Pointed-Arch Stall Portal, Stepped Curio Counters & Wrought-Iron Hanging Signboard
  for (let dx = -12; dx <= 12; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 5, MID_X + dx, FLOOR_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR_Y + 28,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: PALETTE.ironDark,
    joint: PALETTE.slateLight,
    key: PALETTE.amethystBright,
  });
  // Twin grounded front stepped curio & crystal-dust display counters flanking portal
  buildCurioDisplayCounter(g, A + 8, MID_X - 18, D_WALL);
  buildCurioDisplayCounter(g, MID_X + 18, B - 8, D_WALL);
  // Real sloped striped plum-violet awning canopies on grounded iron porch posts
  buildSlopedAwningCanopy(g, A + 7, MID_X - 18, D_WALL, 13, MID_Y + 1);
  buildSlopedAwningCanopy(g, MID_X + 18, B - 7, D_WALL, 13, MID_Y + 1);

  // Wrought-iron hanging crystal shop signboard cantilevered above Front portal (no overlapping banners)
  g.box(MID_X - 1, PLATE - 9, D_WALL - 1, MID_X + 1, PLATE - 7, D_WALL + 14, PALETTE.ironDark, 'iron');
  // Diagonal iron scroll brace back to facade wall
  for (let s = 0; s < 5; s++) {
    g.box(MID_X - 1, PLATE - 10 - s, D_WALL + 6 - s, MID_X + 1, PLATE - 9 - s, D_WALL + 7 - s, PALETTE.ironDark, 'iron');
  }
  // Dual iron suspension chains down to sign frame
  g.box(MID_X - 6, PLATE - 11, D_WALL + 11, MID_X - 6, PLATE - 9, D_WALL + 11, PALETTE.silverTrim, 'metal');
  g.box(MID_X + 6, PLATE - 11, D_WALL + 11, MID_X + 6, PLATE - 9, D_WALL + 11, PALETTE.silverTrim, 'metal');
  // Carved plum-wood signboard with silver trim border & glowing faceted amethyst emblem
  g.box(MID_X - 9, PLATE - 21, D_WALL + 10, MID_X + 9, PLATE - 11, D_WALL + 12, PALETTE.violetDark, 'timber');
  g.box(MID_X - 10, PLATE - 22, D_WALL + 10, MID_X + 10, PLATE - 21, D_WALL + 12, PALETTE.silverTrim, 'metal');
  g.box(MID_X - 10, PLATE - 11, D_WALL + 10, MID_X + 10, PLATE - 10, D_WALL + 12, PALETTE.silverTrim, 'metal');
  g.box(MID_X - 10, PLATE - 21, D_WALL + 10, MID_X - 9, PLATE - 11, D_WALL + 12, PALETTE.silverTrim, 'metal');
  g.box(MID_X + 9, PLATE - 21, D_WALL + 10, MID_X + 10, PLATE - 11, D_WALL + 12, PALETTE.silverTrim, 'metal');
  // Diamond amethyst crystal emblem on signboard front
  g.box(MID_X - 4, PLATE - 17, D_WALL + 13, MID_X + 4, PLATE - 15, D_WALL + 13, PALETTE.amethystDeep, 'glaze');
  g.box(MID_X - 3, PLATE - 18, D_WALL + 13, MID_X + 3, PLATE - 14, D_WALL + 13, PALETTE.amethystBright, 'glaze');
  g.box(MID_X - 1, PLATE - 19, D_WALL + 13, MID_X + 1, PLATE - 13, D_WALL + 13, PALETTE.lampGlow, 'emissive_rune');

  // Rear service door arch into stockroom
  for (let dx = -8; dx <= 8; dx++) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 64 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, C - 4, MID_X + dx, FLOOR_Y + archH, C + 5);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR_Y + 24,
    radius: 8,
    thickness: 2,
    depth: 3,
    stone: PALETTE.slateLight,
    joint: PALETTE.slateDeep,
    key: PALETTE.amethystBright,
  });

  // 4. Pointed-Arch Pass-Through Real Glass Windows (16 glassPanes >= 14)
  // Front Upper Clerestory Transoms: 4 glassPanes
  for (const wx of [48, 72, 124, 148]) {
    buildPointedArchWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: MID_Y + 8,
      halfW: 5,
      height: 16,
      paneRecords,
    });
  }
  // Rear Stockroom: 2 lower + 2 upper (4 glassPanes)
  for (const wx of [54, 142]) {
    buildPointedArchWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildPointedArchWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: MID_Y + 8,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }
  // Left Facade: 2 lower + 2 upper (4 glassPanes)
  for (const wz of [56, 128]) {
    buildPointedArchWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildPointedArchWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: MID_Y + 8,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }
  // Right Facade: 2 lower + 2 upper (4 glassPanes)
  for (const wz of [56, 128]) {
    buildPointedArchWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildPointedArchWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: MID_Y + 8,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }

  // 5. Layered Violet-Slate Pitched Roof + Front Gable Dormer + Sculpted Ridge Finials
  const roofStartY = PLATE + 1;
  const roofPeakH = 42;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfD = Math.max(3, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.45));
    const gy = roofStartY + dy;
    const isEaveTrim = dy === 0;
    const isRidgeBeam = dy >= roofPeakH - 2;
    const col = isEaveTrim || isRidgeBeam ? PALETTE.ironDark : (dy % 2 === 0 ? PALETTE.violetRoof : PALETTE.violetDark);
    const mat = isEaveTrim || isRidgeBeam ? 'iron' : 'tile';
    g.box(A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, col, mat);
    // Subtle staggered slate shingle courses (avoid flat zebra striping)
    if (!isEaveTrim && !isRidgeBeam && dy % 3 === 1) {
      const offset = (dy * 3) % 8;
      for (let sx = A - 4 + offset; sx <= B + 2; sx += 10) {
        g.box(sx, gy, MID_Z + halfD, Math.min(B + 6, sx + 4), gy, MID_Z + halfD, PALETTE.violetTileHi, 'tile');
        g.box(sx, gy, MID_Z - halfD, Math.min(B + 6, sx + 4), gy, MID_Z - halfD, PALETTE.violetTileHi, 'tile');
      }
    }
    if (halfD > 5 && dy < roofPeakH - 2) {
      g.clearBox(A + 4, gy, MID_Z - halfD + 4, B - 4, gy, MID_Z + halfD - 4);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      g.box(A, gy, MID_Z - gableHalf, A + 4, gy, MID_Z + gableHalf, PALETTE.slateMid, 'ashlar');
      g.box(B - 4, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, PALETTE.slateMid, 'ashlar');
      g.box(A - 2, gy, MID_Z - gableHalf - 2, A, gy, MID_Z - gableHalf, PALETTE.silverTrim, 'metal');
      g.box(A - 2, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 2, PALETTE.silverTrim, 'metal');
      g.box(B, gy, MID_Z - gableHalf - 2, B + 2, gy, MID_Z - gableHalf, PALETTE.silverTrim, 'metal');
      g.box(B, gy, MID_Z + gableHalf, B + 2, gy, MID_Z + gableHalf + 2, PALETTE.silverTrim, 'metal');
    }
  }
  // Crisp silver cornice line only at the eave edge and ridge cap
  g.box(A - 6, roofStartY + 1, MID_Z + Math.floor((D_WALL - C) * 0.5) + 6, B + 6, roofStartY + 1, MID_Z + Math.floor((D_WALL - C) * 0.5) + 7, PALETTE.silverTrim, 'metal');
  g.box(A - 6, roofStartY + 1, MID_Z - Math.floor((D_WALL - C) * 0.5) - 7, B + 6, roofStartY + 1, MID_Z - Math.floor((D_WALL - C) * 0.5) - 6, PALETTE.silverTrim, 'metal');

  // Front central peaked gothic gable dormer over portal (breaks rectangular silhouette)
  const dormerHalfW = 17;
  const dormerZ0 = MID_Z + 12;
  const dormerZ1 = D_WALL + 4;
  for (let dy = 0; dy <= 24; dy++) {
    const span = Math.max(1, dormerHalfW - Math.round(dy * 0.68));
    const gy = roofStartY + 2 + dy;
    g.box(MID_X - span, gy, dormerZ0, MID_X + span, gy, dormerZ1, dy % 2 === 0 ? PALETTE.violetDark : PALETTE.violetRoof, 'tile');
    // Front dormer face in dressed slate with silver verge trim
    g.box(MID_X - span + 2, gy, dormerZ1 - 2, MID_X + span - 2, gy, dormerZ1, PALETTE.slateMid, 'ashlar');
    g.box(MID_X - span - 1, gy, dormerZ1 - 1, MID_X - span + 1, gy, dormerZ1 + 1, PALETTE.silverTrim, 'metal');
    g.box(MID_X + span - 1, gy, dormerZ1 - 1, MID_X + span + 1, gy, dormerZ1 + 1, PALETTE.silverTrim, 'metal');
  }
  // Glowing amethyst crystal rose-oculus medallion in front gable dormer
  const ocY = roofStartY + 12;
  g.box(MID_X - 5, ocY - 5, dormerZ1 + 1, MID_X + 5, ocY + 5, dormerZ1 + 1, PALETTE.ironDark, 'iron');
  g.box(MID_X - 4, ocY - 4, dormerZ1 + 1, MID_X + 4, ocY + 4, dormerZ1 + 1, PALETTE.silverTrim, 'metal');
  g.box(MID_X - 2, ocY - 2, dormerZ1 + 1, MID_X + 2, ocY + 2, dormerZ1 + 1, PALETTE.amethystBright, 'glaze');
  g.box(MID_X - 1, ocY - 1, dormerZ1 + 1, MID_X + 1, ocY + 1, dormerZ1 + 1, PALETTE.lampGlow, 'emissive_rune');
  // Dormer peak finial spire
  g.box(MID_X - 1, roofStartY + 27, dormerZ1 - 1, MID_X + 1, roofStartY + 32, dormerZ1 + 1, PALETTE.silverTrim, 'metal');
  g.box(MID_X, roofStartY + 33, dormerZ1, MID_X, roofStartY + 36, dormerZ1, PALETTE.amethystBright, 'glaze');

  // Upturned violet-and-silver gothic eave tips at all 4 roof corners (thickened & connected)
  for (const [cx, dxSign] of [[A - 6, -1], [B + 6, 1]]) {
    for (const [cz, dzSign] of [[C - 6, -1], [D_WALL + 6, 1]]) {
      for (let step = 0; step < 5; step++) {
        const ex = cx + dxSign * step;
        const ez = cz + dzSign * step;
        const ey = roofStartY + Math.floor((step * step) / 3);
        g.box(ex - 2, ey - 1, ez - 2, ex + 2, ey + 2, ez + 2, step >= 3 ? PALETTE.silverTrim : PALETTE.violetDark, step >= 3 ? 'metal' : 'tile');
      }
    }
  }

  // Sculpted ridge beam, low continuous iron cresting, central amethyst lantern spire & twin gable horns
  const ridgeY = roofStartY + roofPeakH + 1;
  g.box(A - 5, ridgeY - 1, MID_Z - 2, B + 5, ridgeY + 1, MID_Z + 2, PALETTE.silverTrim, 'metal');
  // Low connected iron cresting bar along ridge
  g.box(A + 4, ridgeY + 2, MID_Z, B - 4, ridgeY + 3, MID_Z, PALETTE.ironDark, 'iron');
  for (let rx = A + 12; rx <= B - 12; rx += 12) {
    if (Math.abs(rx - MID_X) < 10) continue;
    g.box(rx - 1, ridgeY + 4, MID_Z, rx + 1, ridgeY + 5, MID_Z, PALETTE.silverTrim, 'metal');
  }
  // Tall central amethyst crystal lantern spire
  g.box(MID_X - 4, ridgeY + 1, MID_Z - 3, MID_X + 4, ridgeY + 3, MID_Z + 3, PALETTE.ironDark, 'iron');
  g.box(MID_X - 3, ridgeY + 4, MID_Z - 2, MID_X + 3, ridgeY + 6, MID_Z + 2, PALETTE.silverTrim, 'metal');
  g.box(MID_X - 2, ridgeY + 7, MID_Z - 2, MID_X + 2, ridgeY + 11, MID_Z + 2, PALETTE.lampGlow, 'emissive_rune');
  g.box(MID_X - 3, ridgeY + 7, MID_Z - 3, MID_X - 2, ridgeY + 11, MID_Z - 2, PALETTE.ironDark, 'iron');
  g.box(MID_X + 2, ridgeY + 7, MID_Z - 3, MID_X + 3, ridgeY + 11, MID_Z - 2, PALETTE.ironDark, 'iron');
  g.box(MID_X - 3, ridgeY + 7, MID_Z + 2, MID_X - 2, ridgeY + 11, MID_Z + 3, PALETTE.ironDark, 'iron');
  g.box(MID_X + 2, ridgeY + 7, MID_Z + 2, MID_X + 3, ridgeY + 11, MID_Z + 3, PALETTE.ironDark, 'iron');
  g.box(MID_X - 2, ridgeY + 12, MID_Z - 2, MID_X + 2, ridgeY + 14, MID_Z + 2, PALETTE.silverTrim, 'metal');
  g.box(MID_X - 1, ridgeY + 15, MID_Z - 1, MID_X + 1, ridgeY + 19, MID_Z + 1, PALETTE.amethystBright, 'glaze');
  g.box(MID_X, ridgeY + 20, MID_Z, MID_X, ridgeY + 22, MID_Z, PALETTE.lampGlow, 'emissive_rune');
  // Twin solid demonkin gable horn finials at left & right ridge ends
  for (const [hx, sign] of [[A - 2, -1], [B + 2, 1]]) {
    g.box(hx - 2, ridgeY + 1, MID_Z - 2, hx + 2, ridgeY + 5, MID_Z + 2, PALETTE.ironDark, 'iron');
    g.box(hx + sign * 1, ridgeY + 6, MID_Z - 1, hx + sign * 3, ridgeY + 9, MID_Z + 1, PALETTE.silverTrim, 'metal');
    g.box(hx + sign * 2, ridgeY + 10, MID_Z - 1, hx + sign * 4, ridgeY + 12, MID_Z + 1, PALETTE.amethystBright, 'glaze');
  }

  // 6. Clean Properly-Oriented Demonkin Merchant Banners (8 clothParts, zero window/signboard clipping)
  for (const [cx, cy, cz, cw, ch, tint, rotY] of [
    // 2 Front outer corner pier pennants (clear of windows and signboard)
    [A + 4, PLATE - 15, D_WALL + 4, 9, 20, 0x4b2c6b, 0],
    [B - 4, PLATE - 15, D_WALL + 4, 9, 20, 0x4b2c6b, 0],
    // 2 Left side central pier banners (rotY = PI/2, between windows)
    [A - 4, PLATE - 14, MID_Z, 11, 22, 0x6b3f96, Math.PI / 2],
    [A - 4, FLOOR_Y + 28, MID_Z, 10, 18, 0x4b2c6b, Math.PI / 2],
    // 2 Right side central pier banners (rotY = PI/2, between windows)
    [B + 4, PLATE - 14, MID_Z, 11, 22, 0x6b3f96, Math.PI / 2],
    [B + 4, FLOOR_Y + 28, MID_Z, 10, 18, 0x4b2c6b, Math.PI / 2],
    // 2 Rear outer corner pier pennants
    [A + 4, PLATE - 15, C - 4, 9, 20, 0x4b2c6b, 0],
    [B - 4, PLATE - 15, C - 4, 9, 20, 0x4b2c6b, 0],
  ]) {
    const topY = Math.round(cy + ch * 0.5);
    const halfW = Math.ceil(cw * 0.5);
    if (cz > D_WALL) {
      g.box(cx - halfW, topY - 1, D_WALL, cx + halfW, topY, cz, PALETTE.ironDark, 'iron');
      g.box(cx, topY, cz, cx, topY, cz, PALETTE.silverTrim, 'metal');
    } else if (cz < C) {
      g.box(cx - halfW, topY - 1, cz, cx + halfW, topY, C, PALETTE.ironDark, 'iron');
      g.box(cx, topY, cz, cx, topY, cz, PALETTE.silverTrim, 'metal');
    } else if (cx < A) {
      g.box(cx, topY - 1, cz - halfW, A, topY, cz + halfW, PALETTE.ironDark, 'iron');
      g.box(cx, topY, cz, cx, topY, cz, PALETTE.silverTrim, 'metal');
    } else if (cx > B) {
      g.box(B, topY - 1, cz - halfW, cx, topY, cz + halfW, PALETTE.ironDark, 'iron');
      g.box(cx, topY, cz, cx, topY, cz, PALETTE.silverTrim, 'metal');
    }
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
      rotY,
    });
  }

  // 7. Walkable Interior: Front Curio Stall Passage + Rear Stockroom & Accounting Chamber
  // Front Arcade side crystal-ore showcase pedestals
  for (const sx of [A + 10, B - 16]) {
    g.box(sx, FLOOR_Y + 1, 102, sx + 8, FLOOR_Y + 10, 134, PALETTE.woodDark, 'timber');
    buildFacetedCrystalCluster(g, sx + 4, FLOOR_Y + 11, 110, 6, PALETTE.amethystBright, PALETTE.amethystDeep);
    g.box(sx + 2, FLOOR_Y + 11, 120, sx + 6, FLOOR_Y + 15, 128, PALETTE.cyanDust, 'sand');
  }
  // Rear Stockroom: Accounting ledger desk + crystal scale + tall sundry shelves
  g.box(52, FLOOR_Y + 1, 56, 82, FLOOR_Y + 11, 70, PALETTE.woodDark, 'timber');
  g.box(51, FLOOR_Y + 12, 55, 83, FLOOR_Y + 13, 71, PALETTE.woodWarm, 'timber');
  g.box(58, FLOOR_Y + 14, 60, 68, FLOOR_Y + 15, 66, PALETTE.parchment, 'plaster');
  g.box(74, FLOOR_Y + 14, 62, 76, FLOOR_Y + 20, 64, PALETTE.silverTrim, 'metal');
  // Tall crystal-dust & crate storage racks along Rear-East wall
  for (const bx of [118, 138]) {
    g.box(bx - 6, FLOOR_Y + 1, C + 8, bx + 6, FLOOR_Y + 22, C + 18, PALETTE.woodDark, 'timber');
    g.box(bx - 4, FLOOR_Y + 12, C + 10, bx + 4, FLOOR_Y + 16, C + 16, bx === 118 ? PALETTE.amethystBright : PALETTE.goldDust, bx === 118 ? 'glaze' : 'sand');
  }

  // Wrought-iron ghostly-glow lanterns (emissive_rune) hung from ceiling beams & bracketed to portal
  for (const [lx, lz] of [
    [66, 62],
    [130, 62],
    [66, 118],
    [130, 118],
  ]) {
    buildIronGlowLantern(g, lx, PLATE - 15, lz, PLATE);
  }
  // Bracketed exterior portal lanterns (anchored solidly back into facade at D_WALL)
  for (const lx of [MID_X - 15, MID_X + 15]) {
    g.box(lx - 1, FLOOR_Y + 42, D_WALL, lx + 1, FLOOR_Y + 43, D_WALL + 5, PALETTE.ironDark, 'iron');
    buildIronGlowLantern(g, lx, FLOOR_Y + 34, D_WALL + 4, FLOOR_Y + 42);
  }

  // Prune any disconnected/floating voxels against ground
  g.pruneFloatingVoxels?.({ policy: 'ground' });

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
        rotation: [0, b.rotY || 0, 0],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.045,
        phase: idx * 0.58,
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
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dark_purple_slate_plinth_and_curio_counter_bases',
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    dryShell: true,
    groundOffsetY: 0,
  });

  return shiftHandleY(handle, MIN_Y);
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.475},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0434,"y":0,"z":0.0563},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0434,"y":0,"z":-0.6937},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0434,"y":0,"z":0.0563},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0434,"y":0,"z":-0.1325},"yaw":3.1416},"contactLocal":{"position":{"x":1.0434,"y":0,"z":-0.8325},"yaw":3.1416},"exitLocal":{"position":{"x":1.0434,"y":0,"z":-0.1325},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.475]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0434,0,-0.6937],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0434,0,-0.8325],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.7376,9.8625,10.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1147,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.8126,"z":0,"hx":1.9637,"hz":3.515,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0037,"z":0,"hx":1.7726,"hz":3.515,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8307,0,0],[1.1174,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.8126,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0037,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1147,"z":0,"hx":1.6616,"hz":3.515,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7016,"z":0,"hx":2.0748,"hz":3.515,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.2839,0,0],[0.6642,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1147,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7016,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
