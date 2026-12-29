/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/p6a_c8_fest_spring_outing_swing.js
 * Phase 6 Wave P6A07 (Wave-26F Rework) standalone deterministic voxel furnishing module:
 * `c8_fest_spring_outing_swing` (`pack_c8_seasonal_festivals_and_fairs`).
 *
 * Spring Outing Timber Swing (春游木架秋千):
 * - Grounded twin seasoned-cedar A-frame trestle posts with smooth oriented-beam edges
 *   anchored via forged-iron base shoes into chamfered two-tier mossy cobblestone footing
 *   pads trimmed with corner stone bollards and wildflower grass tufts.
 * - Heavy mortised ridge crossbeam with stepped carved finials, diagonal knee braces,
 *   forged-iron apex gusset plates & clevis hangers, hanging tip lanterns (`emissive_glow`),
 *   and draping spring blossom garlands (emerald vines + rose/peach/cream blossoms).
 * - Braided two-tone hemp suspension ropes with iron ferrules and Y-bridle eye-rings
 *   clasping a contoured slatted oak swing seat with low curved backrest rail, turned
 *   armrests, and a quilted meadow-green & cream spring cushion with corner tassels.
 * - Pure deterministic JS (zero `three` imports), 1-voxel (0.020m) fine `paint()` sampling,
 *   closed solid grounding at y = 0, zero floating voxels, zero static water voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c8_fest_spring_outing_swing';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c8_seasonal_festivals_and_fairs';
export const VOXEL_SIZE = 0.02;

const VS = VOXEL_SIZE;
const GRID_W = 132;
const GRID_H = 126;
const GRID_D = 84;
const CX = 66;
const CZ = 42;

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '春游木架秋千',
  nameEn: 'Spring Outing Timber Swing',
  category: 'furnishing',
  subCategory: 'spring_festival_swing',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterialCategories: Object.freeze([
    'mossy_cobble_footing',
    'seasoned_cedar_timber',
    'braided_hemp_rope',
    'forged_iron_clevis',
    'woven_spring_cushion',
    'spring_garland_blossom',
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spring_swing_seat',
      kind: 'seat',
      socket: 'swing_front_sit',
      at: Object.freeze([0, 0.56, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  footprintM: Object.freeze({ x: 2.52, y: 2.40, z: 1.56 }),
  placement: 'ground',
  semanticMaterialCategory: 'seasoned_cedar_timber',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'swing_front_sit',
      kind: 'sit_swing',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.16 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.56, z: 0.0 }),
        yawRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.22 }),
        yawRad: 0,
      }),
    }),
  ]),
});

/**
 * Rasterizes a smooth, chamfered rectangular beam along the segment (x0,y0,z0)->(x1,y1,z1)
 * using perpendicular Euclidean distance to eliminate coarse stair-stepping on angled legs.
 */
function drawSmoothBeam(g, x0, y0, z0, x1, y1, z1, halfX, halfPerp, mat, key) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const lenSq = dx * dx + dy * dy + dz * dz || 1;
  const minX = Math.max(0, Math.floor(Math.min(x0, x1) - halfX - 1));
  const maxX = Math.min(g.dimX - 1, Math.ceil(Math.max(x0, x1) + halfX + 1));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1) - halfPerp - 2));
  const maxY = Math.min(g.dimY - 1, Math.ceil(Math.max(y0, y1) + halfPerp + 2));
  const minZ = Math.max(0, Math.floor(Math.min(z0, z1) - halfPerp - 2));
  const maxZ = Math.min(g.dimZ - 1, Math.ceil(Math.max(z0, z1) + halfPerp + 2));

  for (let y = minY; y <= maxY; y += 1) {
    for (let z = minZ; z <= maxZ; z += 1) {
      const ry = y - y0;
      const rz = z - z0;
      const tRaw = (ry * dy + rz * dz) / (dy * dy + dz * dz || 1);
      if (tRaw < -0.04 || tRaw > 1.04) continue;
      const t = tRaw < 0 ? 0 : tRaw > 1 ? 1 : tRaw;
      const py = y0 + dy * t;
      const pz = z0 + dz * t;
      const dPerp = Math.hypot(y - py, z - pz);
      if (dPerp > halfPerp) continue;
      for (let x = minX; x <= maxX; x += 1) {
        const px = x0 + dx * ((x - x0) * dx + (y - y0) * dy + (z - z0) * dz) / lenSq;
        const rx = Math.abs(x - (Math.abs(dx) < 0.01 ? x0 : px));
        if (rx > halfX) continue;
        // Soft chamfer on the outer corners of the beam cross-section
        if (rx > halfX - 0.6 && dPerp > halfPerp - 0.6) continue;
        const col = typeof mat === 'function' ? mat(x, y, z) : mat;
        if (key) g.set(x, y, z, col, key);
        else g.set(x, y, z, col);
      }
    }
  }
}

/**
 * Rasterizes a smooth angled beam primarily along the XY plane (for diagonal knee braces).
 */
function drawSmoothBraceXY(g, x0, y0, zCenter, x1, y1, halfZ, halfPerp, mat, key) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const lenSq = dx * dx + dy * dy || 1;
  const minX = Math.max(0, Math.floor(Math.min(x0, x1) - halfPerp - 1));
  const maxX = Math.min(g.dimX - 1, Math.ceil(Math.max(x0, x1) + halfPerp + 1));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1) - halfPerp - 1));
  const maxY = Math.min(g.dimY - 1, Math.ceil(Math.max(y0, y1) + halfPerp + 1));
  const z0 = Math.max(0, Math.floor(zCenter - halfZ));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(zCenter + halfZ));

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const t = ((x - x0) * dx + (y - y0) * dy) / lenSq;
      if (t < -0.05 || t > 1.05) continue;
      const tc = t < 0 ? 0 : t > 1 ? 1 : t;
      const dist = Math.hypot(x - (x0 + dx * tc), y - (y0 + dy * tc));
      if (dist > halfPerp) continue;
      for (let z = z0; z <= z1; z += 1) {
        if (Math.abs(z - zCenter) > halfZ) continue;
        const col = typeof mat === 'function' ? mat(x, y, z) : mat;
        if (key) g.set(x, y, z, col, key);
        else g.set(x, y, z, col);
      }
    }
  }
}

/**
 * Draws a connected 1-voxel-radius rope line (used for braided Y-bridles and catenary garlands).
 */
function drawRopeLine(g, x0, y0, z0, x1, y1, z1, radius, matA, matB, key) {
  const steps = Math.max(
    Math.abs(x1 - x0),
    Math.abs(y1 - y0),
    Math.abs(z1 - z0),
    1
  ) * 2;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    const mat = (Math.floor(i / 3) % 2 === 0 || !matB) ? matA : matB;
    if (radius <= 0) {
      const col = typeof mat === 'function' ? mat(x, y, z) : mat;
      if (key) g.set(x, y, z, col, key);
      else g.set(x, y, z, col);
    } else {
      g.box(x - radius, y - radius, z - radius, x + radius, y + radius, z + radius, mat, key);
    }
  }
}

export function buildSpringOutingSwing(idOrCtx = ASSET_ID, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? ASSET_ID : (idOrCtx || ASSET_ID);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});
  const lod = ctx?.lodLevel ?? (ctx?.lod === 'LOD1' ? 1 : 0);
  const isHighDetail = lod === 0;

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    defaultRoughness: 0.78,
  });

  // semantic: mossy_cobble_footing (1-voxel fine paint)
  const stoneDark = paint('ashlar', 0x626662);
  const stoneBase = paint('ashlar', 0x7e837c);
  const stoneTrim = paint('ashlar', 0x9aa097);
  const mossPad = paint('plaster', 0x567d43);
  const grassBright = paint('plaster', 0x6ea04c);

  // semantic: seasoned_cedar_timber (1-voxel fine paint)
  const cedarMain = paint('timber', 0x8a5b36);
  const cedarWarm = paint('timber', 0xa06b3f);
  const cedarDark = paint('timber', 0x59371f);
  const oakSeat = paint('timber', 0xb07c49);
  const oakTrim = paint('timber', 0x6e4425);

  // semantic: braided_hemp_rope (1-voxel fine paint)
  const hempLight = paint('silk', 0xd4b986);
  const hempDark = paint('silk', 0xa68959);

  // semantic: forged_iron_clevis & brass hardware (1-voxel fine paint)
  const ironDark = paint('metal', 0x2b3138);
  const ironEdge = paint('metal', 0x454d58);
  const brassBell = paint('metal', 0xd9ad4a);
  const brassDeep = paint('metal', 0xa67c28);
  const lanternGlow = paint('plaster', 0xffdf7a);
  const lanternWarm = paint('plaster', 0xffa840);

  // semantic: woven_spring_cushion & spring_garland_blossom (1-voxel fine paint)
  const cushionGreen = paint('silk', 0x578f5c);
  const cushionDeep = paint('silk', 0x3e6b43);
  const ribbonCream = paint('silk', 0xf2e6cc);
  const vineGreen = paint('plaster', 0x447539);
  const blossomPink = paint('silk', 0xe68da0);
  const blossomPeach = paint('silk', 0xf2b39c);
  const blossomCream = paint('silk', 0xfaf0e2);

  const LEFT_X = 18;
  const RIGHT_X = 114;
  const FOOT_FRONT_Z = CZ + 30;
  const FOOT_BACK_Z = CZ - 30;
  const TOP_Y = 111;

  // 1. Chamfered two-tier mossy cobblestone footing pads & carved side curbs (y = 0..8)
  for (const lx of [LEFT_X, RIGHT_X]) {
    // Grounded connecting curb slab between front and rear feet
    g.box(lx - 6, 0, FOOT_BACK_Z + 5, lx + 6, 3, FOOT_FRONT_Z - 5, stoneDark, 'ashlar');
    g.box(lx - 5, 4, FOOT_BACK_Z + 6, lx + 5, 4, FOOT_FRONT_Z - 6, stoneBase, 'ashlar');
    // Decorative dressed coping stones along curb center
    for (let czCurb = FOOT_BACK_Z + 11; czCurb <= FOOT_FRONT_Z - 11; czCurb += 8) {
      g.box(lx - 4, 5, czCurb - 2, lx + 4, 5, czCurb + 2, stoneTrim, 'ashlar');
    }

    for (const lz of [FOOT_BACK_Z, FOOT_FRONT_Z]) {
      // Lower wide stepped plinth pad (y = 0..4)
      g.box(lx - 9, 0, lz - 9, lx + 9, 3, lz + 9, stoneDark, 'ashlar');
      g.box(lx - 8, 4, lz - 8, lx + 8, 4, lz + 8, stoneBase, 'ashlar');
      // Chamfered upper ashlar pier cap (y = 5..7)
      g.box(lx - 7, 5, lz - 7, lx + 7, 6, lz + 7, stoneBase, 'ashlar');
      g.box(lx - 6, 7, lz - 6, lx + 6, 7, lz + 6, stoneTrim, 'ashlar');
      // Subtle moss collar framing top pad edge
      g.box(lx - 6, 5, lz - 8, lx + 6, 5, lz - 7, mossPad, 'foliage');
      g.box(lx - 6, 5, lz + 7, lx + 6, 5, lz + 8, mossPad, 'foliage');
      // Forged-iron bolted anchor shoe wrapping base of angled timber leg (y = 7..11)
      g.box(lx - 4, 7, lz - 4, lx + 4, 10, lz + 4, ironDark, 'forged_metal');
      g.box(lx - 5, 8, lz - 5, lx - 4, 9, lz - 4, ironEdge, 'forged_metal');
      g.box(lx + 4, 8, lz - 5, lx + 5, 9, lz - 4, ironEdge, 'forged_metal');
      g.box(lx - 5, 8, lz + 4, lx - 4, 9, lz + 5, ironEdge, 'forged_metal');
      g.box(lx + 4, 8, lz + 4, lx + 5, 9, lz + 5, ironEdge, 'forged_metal');

      // Tiny spring grass & wildflower tufts around outer base corners
      if (isHighDetail) {
        const outX = lx < CX ? -8 : 8;
        const outZ = lz < CZ ? -8 : 8;
        g.box(lx + outX, 4, lz + outZ, lx + outX, 6, lz + outZ, grassBright, 'foliage');
        g.set(lx + outX, 7, lz + outZ, blossomPink(lx + outX, 7, lz + outZ), 'silk');
        g.box(lx + outX, 4, lz + (lz < CZ ? -5 : 5), lx + outX, 5, lz + (lz < CZ ? -5 : 5), mossPad, 'foliage');
        g.set(lx + outX, 6, lz + (lz < CZ ? -5 : 5), blossomCream(lx + outX, 6, lz), 'silk');
      }
    }
  }

  // 2. Smooth-swept cedar A-frame side trestles with mortised cross-bars & iron gussets
  for (const lx of [LEFT_X, RIGHT_X]) {
    // Smooth angled front & back legs converging cleanly into apex
    drawSmoothBeam(g, lx, 8, FOOT_BACK_Z, lx, TOP_Y, CZ, 3.2, 3.2, cedarMain, 'timber');
    drawSmoothBeam(g, lx, 8, FOOT_FRONT_Z, lx, TOP_Y, CZ, 3.2, 3.2, cedarMain, 'timber');

    // Subtle warm edge inlay along outer leg faces for crisp silhouette definition
    if (isHighDetail) {
      drawSmoothBeam(g, lx, 12, FOOT_BACK_Z + 1, lx, TOP_Y - 6, CZ, 1.2, 2.0, cedarWarm, 'timber');
      drawSmoothBeam(g, lx, 12, FOOT_FRONT_Z - 1, lx, TOP_Y - 6, CZ, 1.2, 2.0, cedarWarm, 'timber');
    }

    // Iron reinforcement strap bands mid-leg
    g.box(lx - 4, 38, CZ - 25, lx + 4, 41, CZ - 19, ironDark, 'forged_metal');
    g.box(lx - 4, 38, CZ + 19, lx + 4, 41, CZ + 25, ironDark, 'forged_metal');

    // Lower A-frame horizontal tie bar (y = 36..41) with mortised shoulder caps
    g.box(lx - 3, 36, CZ - 22, lx + 3, 41, CZ + 22, cedarDark, 'timber');
    g.box(lx - 4, 37, CZ - 21, lx + 4, 40, CZ + 21, cedarMain, 'timber');
    // Brass bolt heads pinning the tie bar
    for (const bz of [CZ - 21, CZ + 21]) {
      g.set(lx - 4, 38, bz, brassBell(lx - 4, 38, bz), 'forged_metal');
      g.set(lx + 4, 38, bz, brassBell(lx + 4, 38, bz), 'forged_metal');
    }

    // Upper A-frame collar tie (y = 79..84)
    g.box(lx - 3, 79, CZ - 11, lx + 3, 84, CZ + 11, cedarDark, 'timber');
    g.box(lx - 4, 80, CZ - 10, lx + 4, 83, CZ + 10, cedarMain, 'timber');

    // Forged-iron apex gusset plates & brass rivets capping A-frame top
    g.box(lx - 5, TOP_Y - 5, CZ - 6, lx + 5, TOP_Y + 5, CZ + 6, ironDark, 'forged_metal');
    g.box(lx - 4, TOP_Y - 4, CZ - 7, lx + 4, TOP_Y + 4, CZ + 7, ironEdge, 'forged_metal');
    for (const rz of [CZ - 5, CZ + 5]) {
      for (const ry of [TOP_Y - 3, TOP_Y + 3]) {
        g.set(lx - 5, ry, rz, brassBell(lx - 5, ry, rz), 'forged_metal');
        g.set(lx + 5, ry, rz, brassBell(lx + 5, ry, rz), 'forged_metal');
      }
    }
  }

  // 3. Heavy mortised top crossbeam, carved end finials, diagonal knee braces & tip lanterns
  g.box(6, TOP_Y - 4, CZ - 5, 126, TOP_Y + 4, CZ + 5, cedarMain, 'timber');
  // Dark chamfered upper cap & lower drip ridge along top crossbeam
  g.box(6, TOP_Y + 4, CZ - 4, 126, TOP_Y + 5, CZ + 4, cedarDark, 'timber');
  g.box(6, TOP_Y - 5, CZ - 4, 126, TOP_Y - 4, CZ + 4, cedarDark, 'timber');

  // Carved stepped beam-end finials + forged-iron collars + hanging warm miniature lanterns
  for (const ex of [6, 126]) {
    const dir = ex < CX ? 1 : -1;
    // End collar iron band
    g.box(ex - 1, TOP_Y - 5, CZ - 6, ex + 1, TOP_Y + 5, CZ + 6, ironDark, 'forged_metal');
    // Carved wood finial cap
    g.box(ex - dir * 2, TOP_Y - 3, CZ - 4, ex, TOP_Y + 3, CZ + 4, cedarWarm, 'timber');
    g.box(ex - dir * 3, TOP_Y - 2, CZ - 2, ex - dir * 2, TOP_Y + 2, CZ + 2, brassBell, 'forged_metal');
    // Hanging brass festival lantern suspended cleanly below beam tip
    const lx = ex + dir * 2;
    g.box(lx, TOP_Y - 10, CZ, lx, TOP_Y - 5, CZ, ironDark, 'forged_metal');
    g.box(lx - 2, TOP_Y - 12, CZ - 2, lx + 2, TOP_Y - 10, CZ + 2, brassDeep, 'forged_metal');
    g.box(lx - 1, TOP_Y - 17, CZ - 1, lx + 1, TOP_Y - 12, CZ + 1, lanternGlow, 'emissive_glow');
    g.set(lx, TOP_Y - 15, CZ + 1, lanternWarm(lx, TOP_Y - 15, CZ + 1), 'emissive_glow');
    g.set(lx, TOP_Y - 15, CZ - 1, lanternWarm(lx, TOP_Y - 15, CZ - 1), 'emissive_glow');
    // Corner iron lantern ribs
    for (const [rx, rz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
      g.box(lx + rx, TOP_Y - 17, CZ + rz, lx + rx, TOP_Y - 12, CZ + rz, ironDark, 'forged_metal');
    }
    g.box(lx - 2, TOP_Y - 19, CZ - 2, lx + 2, TOP_Y - 17, CZ + 2, brassDeep, 'forged_metal');
    g.box(lx, TOP_Y - 22, CZ, lx, TOP_Y - 19, CZ, blossomPink, 'silk');
  }

  // Smooth diagonal knee braces tying A-frames up into the top crossbeam
  drawSmoothBraceXY(g, LEFT_X + 3, 84, CZ, LEFT_X + 22, TOP_Y - 3, 2.5, 2.6, cedarDark, 'timber');
  drawSmoothBraceXY(g, RIGHT_X - 3, 84, CZ, RIGHT_X - 22, TOP_Y - 3, 2.5, 2.6, cedarDark, 'timber');
  // Brass dowel pins at knee brace ends
  for (const [px, py] of [
    [LEFT_X + 4, 86], [LEFT_X + 20, TOP_Y - 4],
    [RIGHT_X - 4, 86], [RIGHT_X - 20, TOP_Y - 4],
  ]) {
    g.set(px, py, CZ - 3, brassBell(px, py, CZ - 3), 'forged_metal');
    g.set(px, py, CZ + 3, brassBell(px, py, CZ + 3), 'forged_metal');
  }

  // 4. Forged-iron clevis hangers & twin braided hemp suspension ropes (y = 28..TOP_Y-5)
  const ROPE_L = CX - 21;
  const ROPE_R = CX + 21;
  for (const rx of [ROPE_L, ROPE_R]) {
    // Sculpted forged-iron clevis saddle wrapping beam
    g.box(rx - 3, TOP_Y - 6, CZ - 6, rx + 3, TOP_Y + 6, CZ + 6, ironDark, 'forged_metal');
    g.box(rx - 2, TOP_Y - 7, CZ - 3, rx + 2, TOP_Y - 6, CZ + 3, ironEdge, 'forged_metal');
    // Hanging brass U-ring / shackle
    g.box(rx - 2, TOP_Y - 11, CZ - 2, rx + 2, TOP_Y - 7, CZ + 2, brassBell, 'forged_metal');
    g.box(rx - 1, TOP_Y - 10, CZ - 1, rx + 1, TOP_Y - 8, CZ + 1, ironDark, 'forged_metal');

    // Braided two-tone vertical hemp rope descending cleanly from shackle to Y-bridle knot
    for (let y = 39; y <= TOP_Y - 11; y += 1) {
      const twist = Math.floor(y / 3) % 2;
      const cMain = twist === 0 ? hempLight : hempDark;
      const cSide = twist === 0 ? hempDark : hempLight;
      g.box(rx - 1, y, CZ - 1, rx + 1, y, CZ + 1, cMain, 'fabric');
      // Slight diagonal braid highlight along corners
      g.set(rx + (twist ? -1 : 1), y, CZ + (twist ? 1 : -1), cSide(rx, y, CZ), 'fabric');
    }
    // Iron ferrule collar where main rope splits into Y-bridle
    g.box(rx - 2, 39, CZ - 2, rx + 2, 42, CZ + 2, ironDark, 'forged_metal');
    g.set(rx, 40, CZ + 2, brassBell(rx, 40, CZ + 2), 'forged_metal');
    g.set(rx, 40, CZ - 2, brassBell(rx, 40, CZ - 2), 'forged_metal');

    // Split Y-bridle braided hemp ropes anchoring cleanly to front & rear iron seat eyes
    drawRopeLine(g, rx, 40, CZ, rx, 29, CZ - 10, 0, hempLight, hempDark, 'fabric');
    drawRopeLine(g, rx, 40, CZ, rx, 29, CZ + 10, 0, hempLight, hempDark, 'fabric');
    // Forged-iron seat eye-bolts clasping the bridle ends
    for (const sz of [CZ - 10, CZ + 10]) {
      g.box(rx - 1, 28, sz - 1, rx + 1, 31, sz + 1, ironDark, 'forged_metal');
      g.set(rx, 30, sz, brassBell(rx, 30, sz), 'forged_metal');
    }
  }

  // 5. Lush botanical spring blossom garlands draped gracefully along top crossbeam & upper legs
  if (isHighDetail) {
    // Center catenary garland between ROPE_L and ROPE_R (front & back faces of crossbeam)
    for (const faceZ of [CZ - 6, CZ + 6]) {
      const spanSteps = 32;
      for (let i = 0; i <= spanSteps; i += 1) {
        const t = i / spanSteps;
        const gx = Math.round(ROPE_L + 3 + (ROPE_R - ROPE_L - 6) * t);
        const sag = Math.round(Math.sin(t * Math.PI) * 5);
        const gy = TOP_Y - 1 - sag;
        g.box(gx, gy - 1, faceZ, gx, gy + 1, faceZ, vineGreen, 'foliage');
        // Anchor upper end into crossbeam face
        if (i === 0 || i === spanSteps || sag <= 1) {
          g.box(gx, gy, faceZ < CZ ? faceZ + 1 : faceZ - 1, gx, TOP_Y, faceZ < CZ ? faceZ + 1 : faceZ - 1, vineGreen, 'foliage');
        }
        // Clusters of pink, peach, and cream spring blossoms along the vine
        if (i % 4 === 2) {
          const bCol = (i / 4) % 3 === 0 ? blossomPink : ((i / 4) % 3 === 1 ? blossomPeach : blossomCream);
          g.box(gx - 1, gy - 1, faceZ, gx + 1, gy + 1, faceZ, bCol, 'silk');
          g.set(gx, gy, faceZ + (faceZ < CZ ? -1 : 1), bCol(gx, gy, faceZ), 'silk');
        }
      }
    }

    // Outer beam blossom swags bridging from A-frame apex to iron rope hangers
    for (const [xStart, xEnd] of [[LEFT_X + 6, ROPE_L - 3], [ROPE_R + 3, RIGHT_X - 6]]) {
      for (const faceZ of [CZ - 6, CZ + 6]) {
        const steps = 16;
        for (let i = 0; i <= steps; i += 1) {
          const t = i / steps;
          const gx = Math.round(xStart + (xEnd - xStart) * t);
          const sag = Math.round(Math.sin(t * Math.PI) * 4);
          const gy = TOP_Y - 1 - sag;
          g.box(gx, gy - 1, faceZ, gx, gy + 1, faceZ, vineGreen, 'foliage');
          if (i % 4 === 1) {
            const bCol = ((i + (xStart > CX ? 1 : 0)) % 2 === 0) ? blossomPink : blossomCream;
            g.box(gx - 1, gy - 1, faceZ, gx + 1, gy + 1, faceZ, bCol, 'silk');
          }
        }
      }
    }

    // Top beam creeping vine crown for rich top-down 3/4 view
    for (let vx = LEFT_X + 4; vx <= RIGHT_X - 4; vx += 4) {
      if (Math.abs(vx - ROPE_L) <= 4 || Math.abs(vx - ROPE_R) <= 4) continue;
      const vz = CZ + ((vx / 4) % 2 === 0 ? -2 : 2);
      g.box(vx - 1, TOP_Y + 6, vz - 1, vx + 1, TOP_Y + 6, vz + 1, vineGreen, 'foliage');
      if ((vx / 4) % 2 === 0) {
        g.set(vx, TOP_Y + 7, vz, blossomPink(vx, TOP_Y + 7, vz), 'silk');
      } else {
        g.set(vx, TOP_Y + 7, vz, blossomCream(vx, TOP_Y + 7, vz), 'silk');
      }
    }
  }

  // 6. Contoured slatted oak swing seat, low curved backrest rail, armrests & quilted cushion
  // Underside cross cleats anchored solidly into seat plank (y = 24..25)
  g.box(ROPE_L - 5, 24, CZ - 11, ROPE_L + 2, 25, CZ + 11, oakTrim, 'timber');
  g.box(ROPE_R - 2, 24, CZ - 11, ROPE_R + 5, 25, CZ + 11, oakTrim, 'timber');
  // Wide slatted oak seat deck (y = 26..28)
  for (let sz = CZ - 12; sz <= CZ + 12; sz += 1) {
    // Subtle dark groove lines between oak seat planks
    const isGap = (sz === CZ - 6 || sz === CZ || sz === CZ + 6);
    g.box(ROPE_L - 6, 26, sz, ROPE_R + 6, 28, sz, isGap ? cedarDark : oakSeat, 'timber');
  }
  // Rounded iron side trim brackets holding plank ends together
  g.box(ROPE_L - 6, 26, CZ - 12, ROPE_L - 5, 29, CZ + 12, ironDark, 'forged_metal');
  g.box(ROPE_R + 5, 26, CZ - 12, ROPE_R + 6, 29, CZ + 12, ironDark, 'forged_metal');

  // Turned wooden side armrests & corner posts rising from seat to meet bridle ropes
  for (const ax of [ROPE_L - 3, ROPE_R + 3]) {
    g.box(ax - 1, 29, CZ - 11, ax + 1, 37, CZ - 9, oakTrim, 'timber');
    g.box(ax - 1, 29, CZ + 9, ax + 1, 34, CZ + 11, oakTrim, 'timber');
    g.box(ax - 1, 34, CZ - 10, ax + 1, 36, CZ + 10, cedarWarm, 'timber');
  }
  // Low sculpted slatted backrest rail along rear edge (-Z)
  g.box(ROPE_L - 3, 35, CZ - 11, ROPE_R + 3, 38, CZ - 9, oakSeat, 'timber');
  g.box(ROPE_L - 4, 38, CZ - 11, ROPE_R + 4, 39, CZ - 9, cedarDark, 'timber');
  for (let bx = ROPE_L + 4; bx <= ROPE_R - 4; bx += 6) {
    g.box(bx - 1, 29, CZ - 10, bx + 1, 35, CZ - 10, oakTrim, 'timber');
  }

  // Quilted woven meadow-green & cream spring cushion with piped border & 4 corner tassels
  g.box(ROPE_L + 1, 29, CZ - 8, ROPE_R - 1, 31, CZ + 9, cushionGreen, 'silk');
  // Subtle quilted diamond tufting & raised center loft
  g.box(ROPE_L + 3, 32, CZ - 6, ROPE_R - 3, 32, CZ + 7, cushionGreen, 'silk');
  if (isHighDetail) {
    // Cream piped border frame around cushion top
    g.box(ROPE_L + 2, 32, CZ - 7, ROPE_R - 2, 32, CZ - 7, ribbonCream, 'silk');
    g.box(ROPE_L + 2, 32, CZ + 8, ROPE_R - 2, 32, CZ + 8, ribbonCream, 'silk');
    g.box(ROPE_L + 2, 32, CZ - 7, ROPE_L + 2, 32, CZ + 8, ribbonCream, 'silk');
    g.box(ROPE_R - 2, 32, CZ - 7, ROPE_R - 2, 32, CZ + 8, ribbonCream, 'silk');
    // Tufted button indentations
    for (const tx of [ROPE_L + 10, CX, ROPE_R - 10]) {
      g.set(tx, 32, CZ - 2, cushionDeep(tx, 32, CZ - 2), 'silk');
      g.set(tx, 32, CZ + 3, cushionDeep(tx, 32, CZ + 3), 'silk');
    }
    // Small pink fabric tassels at the 4 cushion corners
    for (const [tx, tz] of [
      [ROPE_L + 1, CZ - 8], [ROPE_R - 1, CZ - 8],
      [ROPE_L + 1, CZ + 9], [ROPE_R - 1, CZ + 9],
    ]) {
      g.set(tx, 30, tz, blossomPink(tx, 30, tz), 'silk');
    }
  }

  ctx?.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: lod };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.76,
    metalness: 0.16,
    groundOffsetY: 0,
    atomicSpec,
    furnishingMeta,
  });

  handle.voxelSize = VS;
  handle.voxelSizeMeters = VS;
  handle.boundingBox = handle.bounds;
  handle.meta = ASSET_META;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  return handle;
}

export const build = buildSpringOutingSwing;
export default buildSpringOutingSwing;
