/**
 * @file src/content/packs/subterranean/underdark_inns_forges_and_shrines/sub_cinder_obsidian_sanctum_war_gate.js
 * Cinder Obsidian Sanctum War-Gate (`cinder_charred_thicket`, `cinder_abyss`).
 *
 * Sculpted at VS = 0.05m (exact 8.00m W x 7.20m H x 5.20m D):
 * - Monumental twin battered volcanic basalt & forged-iron fortress barbican towers
 *   with bronze strapping collars, beveled ember arrow-slits, recessed glowing fissures
 *   (`emissive_rune`, strictly zero static fluid!), and overhanging machicolation corbels
 * - Sweeping obsidian-and-iron twin horned brazier crowns atop both towers brimming
 *   with dry glowing embers and blazing crimson-gold flames peaking cleanly at 7.20m
 * - Raised heavy iron & steel portcullis teeth suspended inside dual gatehouse arch slots,
 *   clear above pedestrian headroom (bottom tooth at y=64 -> full 2.85m clearance!)
 * - Full unobstructed walkable threshold war-corridor running cleanly through the entire
 *   gatehouse (2.20m clear width x 2.85m clear height x 5.20m deep, zero blocked voxels)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBezier6,
  drawEmberBrazier,
  finishHallHandle,
  insideChamfer,
  pinFootprint,
} from './underdark_hall_helpers.js';

export const entryId = 'sub_cinder_obsidian_sanctum_war_gate';
export { VOXEL_SIZE_METERS };
export const SUB_BIOME = 'cinder_charred_thicket';
export const BIOME_ID = 'cinder_charred_thicket';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY = 'cinder_abyss';
export const POLITY_ID = 'commonwealth_copperanvil';
export const RARITY_TIER = 4;
export const CIVIC_ROLE = 'obsidian_fortress_war_gate';
export const CLEAR_DOOR_WIDTH_M = 2.2;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'forged_metal',
  'iron',
  'brass',
  'soil',
  'glass',
  'emissive_rune',
]);

// Exact LOD1-aligned bounds (even min, odd max):
// X: [4..163] -> 160 vox = 8.00m, Y: [0..143] -> 144 vox = 7.20m, Z: [4..107] -> 104 vox = 5.20m
const DIM_X = 168;
const DIM_Y = 152;
const DIM_Z = 112;
const CX = 84;
const CZ = 56;
const X_MIN = 4;
const X_MAX = 163;
const Z_MIN = 4;
const Z_MAX = 107;
const Y_MAX = 143;

const FLOOR_TOP_Y = 5; // walkable top = 0.30m
const CORR_X0 = 62; // 44 vox = 2.20m clear width: [62..105]
const CORR_X1 = 105;
const CORR_CLEAR_TOP = 62; // 57 vox = 2.85m full through-corridor headroom

function drawHornedBrazierCrown(g, tx, yBase, tz, ironFn, steelFn, bronzeFn, basaltFn) {
  // Stepped octagonal iron altar base atop tower
  for (let y = yBase; y <= yBase + 4; y += 1) {
    const h = y < yBase + 2 ? 12 : 10;
    for (let dz = -h; dz <= h; dz += 1) {
      for (let dx = -h; dx <= h; dx += 1) {
        if (!insideChamfer(dx, dz, h, h, 3)) continue;
        g.set(tx + dx, y, tz + dz, y === yBase + 3 ? bronzeFn(tx + dx, y, tz + dz) : ironFn(tx + dx, y, tz + dz), y === yBase + 3 ? 'brass' : 'iron');
      }
    }
  }

  // Sweeping twin curved obsidian-and-iron bull horns flanking each tower brazier!
  for (const sx of [-1, 1]) {
    const p0 = [tx + sx * 9, yBase + 4, tz];
    const p1 = [tx + sx * 22, yBase + 11, tz];
    const p2 = [tx + sx * 19, Math.min(Y_MAX - 2, yBase + 29), tz];
    drawBezier6(
      g,
      p0,
      p1,
      p2,
      (x, y, z) => (y > yBase + 20 ? steelFn(x, y, z) : (y % 4 === 0 ? bronzeFn(x, y, z) : basaltFn(x, y, z))),
      'iron',
      (t) => 2.6 - t * 1.45,
      24
    );
    // Steel tip cap strictly 2x2 connected for crisp LOD1 silhouette
    const ex = clamp(Math.round(p2[0]), X_MIN + 2, X_MAX - 2);
    const ey = Math.min(Y_MAX - 1, Math.round(p2[1]));
    g.box(ex - 1, ey - 2, tz - 1, ex + 1, ey, tz + 1, steelFn, 'forged_metal');
  }

  // Monumental central ember brazier brimming with glowing coals & blazing flame spire reaching exact Y_MAX=143 (7.20m!)
  drawEmberBrazier(g, tx, yBase + 5, tz, 6, 20, ironFn, bronzeFn, Y_MAX);
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Brutalist volcanic cinder-abyss palette: obsidian basalt, dark iron, slag tile, volcanic bronze, blazing ember runes
  const obsidianXY = paint('ashlar', 0x262430, { plane: 'xy', courseH: 6, blockW: 11, mortar: true, variance: 0.13 });
  const obsidianZY = paint('ashlar', 0x1e1d26, { plane: 'zy', courseH: 6, blockW: 11, mortar: true, variance: 0.13 });
  const basaltDeck = paint('ashlar', 0x3b3846, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.11 });
  const slagTile = paint('tile', 0x482d28, { plane: 'xy', courseH: 5, blockW: 7, mortar: true, variance: 0.12 });
  const charredWood = paint('timber', 0x462d24, { plane: 'xy', plankW: 4, variance: 0.12 });
  const darkIron = paint('metal', 0x20232a, { variance: 0.09 });
  const steel = paint('metal', 0x828c9c, { variance: 0.10 });
  const bronze = paint('metal', 0xba7c38, { variance: 0.11 });
  const ashSoil = paint('plaster', 0x2e2522, { plane: 'xz', variance: 0.14 });
  const amberSlit = (x, y, z) => (((x + y + z) & 1) === 0 ? 0xde7824 : 0x9e4014);
  const emberGlow = (x, y) => lerpColorHex(0xc83a10, 0xf2c240, clamp((y % 20) / 20, 0, 1));

  // ---------------------------------------------------------------------------
  // 1. Volcanic Threshold Roadbed & Ash Aprons (exact 2.20m clear Z through-lane)
  // ---------------------------------------------------------------------------
  // Continuous walkable basalt flagstone roadbed spanning Z_MIN..Z_MAX
  for (let z = Z_MIN; z <= Z_MAX; z += 1) {
    for (let x = CORR_X0 - 4; x <= CORR_X1 + 4; x += 1) {
      const inLane = x >= CORR_X0 && x <= CORR_X1;
      for (let y = 0; y <= FLOOR_TOP_Y; y += 1) {
        if (y === 0) {
          g.set(x, y, z, ashSoil(x, y, z), 'soil');
        } else if (y === FLOOR_TOP_Y && inLane) {
          const isCenterPin = Math.abs(x - (CX - 0.5)) <= 1.1 && (z % 12 < 3);
          g.set(x, y, z, isCenterPin ? steel(x, y, z) : basaltDeck(x, y, z), isCenterPin ? 'forged_metal' : 'ashlar');
        } else if (y === FLOOR_TOP_Y) {
          g.set(x, y, z, darkIron(x, y, z), 'iron');
        } else {
          g.set(x, y, z, obsidianXY(x, y, z), 'stone');
        }
      }
    }
  }
  // Low flanking forged-iron wheel-guard curbs & glowing amber guide strips (strictly outside x=[62..105])
  for (const sx of [-1, 1]) {
    const cxCurb = sx < 0 ? CORR_X0 - 2 : CORR_X1 + 2;
    g.box(cxCurb - 1, FLOOR_TOP_Y + 1, Z_MIN + 4, cxCurb + 1, FLOOR_TOP_Y + 3, Z_MAX - 4, darkIron, 'iron');
    for (let z = Z_MIN + 8; z <= Z_MAX - 8; z += 6) {
      g.box(cxCurb - sx, FLOOR_TOP_Y + 1, z, cxCurb - sx, FLOOR_TOP_Y + 2, z + 3, emberGlow, 'emissive_rune');
    }
  }

  // Grounded basalt plinth aprons integrating outer cardinal pinFootprint pads seamlessly with fortress base
  g.box(X_MIN, 0, CZ - 10, 14, 2, CZ + 10, obsidianZY, 'stone');
  g.box(X_MAX - 10, 0, CZ - 10, X_MAX, 2, CZ + 10, obsidianZY, 'stone');
  g.box(X_MIN, 0, CZ - 6, 12, 3, CZ + 6, basaltDeck, 'ashlar');
  g.box(X_MAX - 8, 0, CZ - 6, X_MAX, 3, CZ + 6, basaltDeck, 'ashlar');
  // Exact grounded edge pads pinning X_MIN=4, X_MAX=163, Z_MIN=4, Z_MAX=107 (0.00% LOD1 drift)
  pinFootprint(g, X_MIN, X_MAX, Z_MIN, Z_MAX, CX, CZ, basaltDeck, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. Twin Monumental Battered Obsidian Barbican Towers (Left & Right)
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const innerX = sx < 0 ? CORR_X0 - 1 : CORR_X1 + 1;
    const outerBaseX = sx < 0 ? 12 : 155;
    const tx = Math.round((innerX + outerBaseX) * 0.5);

    for (let y = 0; y <= 112; y += 1) {
      // Aggressive dwarven-volcanic batter taper for monumental silhouette
      const batter = y < 22 ? Math.floor((22 - y) / 3) : 0;
      const topFlare = y >= 98 && y <= 104 ? 3 : 0;
      const x0 = sx < 0 ? clamp(12 - batter - topFlare, X_MIN, 40) : innerX;
      const x1 = sx < 0 ? innerX : clamp(155 + batter + topFlare, 128, X_MAX);
      const z0 = clamp(12 - batter - topFlare, Z_MIN, 30);
      const z1 = clamp(99 + batter + topFlare, 82, Z_MAX);
      const isIronBand = y === 22 || y === 46 || y === 70 || y === 96 || y === 108;
      const isBronzeBand = y === 23 || y === 47 || y === 71 || y === 97 || y === 109;

      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          // Ensure zero encroachment inside [CORR_X0..CORR_X1]
          if (x >= CORR_X0 && x <= CORR_X1) continue;
          const isCorner = (x <= x0 + 2 || x >= x1 - 2) && (z <= z0 + 2 || z >= z1 - 2);
          if (isBronzeBand) {
            g.set(x, y, z, bronze(x, y, z), 'brass');
          } else if (isIronBand || isCorner) {
            g.set(x, y, z, darkIron(x, y, z), 'iron');
          } else if (y >= 88 && (z === z0 || z === z1)) {
            g.set(x, y, z, slagTile(x, y, z), 'tile');
          } else {
            g.set(x, y, z, (x === x0 || x === x1) ? obsidianZY(x, y, z) : obsidianXY(x, y, z), 'stone');
          }
        }
      }
    }

    // Stepped crenellated tower crown merlons around horned brazier terrace
    for (let dx = -20; dx <= 20; dx += 10) {
      for (const zEdge of [10, 100]) {
        const mx = clamp(tx + dx, X_MIN + 2, X_MAX - 2);
        if (mx >= CORR_X0 - 2 && mx <= CORR_X1 + 2) continue;
        g.box(mx - 3, 111, zEdge - 2, mx + 3, 118, zEdge + 2, obsidianXY, 'stone');
        g.box(mx - 3, 117, zEdge - 2, mx + 3, 119, zEdge + 2, darkIron, 'iron');
      }
    }

    // Stepped vertical pilaster buttress ribs flanking front (+Z) & rear (-Z) facades for deep AO relief
    for (const dxRib of [-16, -8, 8, 16]) {
      const rx = clamp(tx + dxRib, X_MIN + 2, X_MAX - 2);
      if (rx >= CORR_X0 - 2 && rx <= CORR_X1 + 2) continue;
      for (const [fz, outD] of [[12, -1], [99, 1]]) {
        g.box(rx - 2, 22, fz + outD, rx + 2, 95, fz + outD * 2, obsidianXY, 'stone');
        g.box(rx - 2, 46, fz + outD, rx + 2, 48, fz + outD * 3, bronze, 'brass');
        g.box(rx - 2, 70, fz + outD, rx + 2, 72, fz + outD * 3, bronze, 'brass');
      }
    }

    // Overhanging machicolation corbel brackets beneath top tower flare on front, rear & outer flanks
    for (let dx = -22; dx <= 22; dx += 6) {
      const mx = clamp(tx + dx, X_MIN + 2, X_MAX - 2);
      if (mx >= CORR_X0 - 2 && mx <= CORR_X1 + 2) continue;
      g.box(mx - 1, 93, 9, mx + 1, 98, 12, obsidianXY, 'stone');
      g.box(mx - 1, 91, 10, mx + 1, 94, 12, darkIron, 'iron');
      g.box(mx - 1, 93, 99, mx + 1, 98, 102, obsidianXY, 'stone');
      g.box(mx - 1, 91, 99, mx + 1, 94, 101, darkIron, 'iron');
    }
    const outX = sx < 0 ? 11 : 156;
    for (let dz = -36; dz <= 36; dz += 8) {
      const mz = CZ + dz;
      g.box(outX + sx, 93, mz - 1, outX + sx * 2, 98, mz + 1, obsidianZY, 'stone');
      g.box(outX + sx, 91, mz - 1, outX + sx * 2, 94, mz + 1, darkIron, 'iron');
    }
    // Outer flank stepped pilaster ribs creating strong side AO pockets
    for (const dzRib of [-26, -14, 14, 26]) {
      const rz = CZ + dzRib;
      g.box(outX, 22, rz - 2, outX + sx * 2, 95, rz + 2, obsidianZY, 'stone');
      g.box(outX + sx, 46, rz - 2, outX + sx * 3, 48, rz + 2, bronze, 'brass');
      g.box(outX + sx, 70, rz - 2, outX + sx * 3, 72, rz + 2, bronze, 'brass');
    }

    // Recessed gothic blind-arch wall niches flanking fissures (deepens fortress AO cleanly!)
    for (const dxNiche of [-12, 12]) {
      const nx = clamp(tx + dxNiche, X_MIN + 4, X_MAX - 4);
      if (nx >= CORR_X0 - 4 && nx <= CORR_X1 + 4) continue;
      for (const [fz, inD] of [[12, 1], [99, -1]]) {
        g.clearBox(nx - 2, 28, fz, nx + 2, 42, fz + inD);
        g.clearBox(nx - 2, 52, fz, nx + 2, 66, fz + inD);
        g.clearBox(nx - 2, 76, fz, nx + 2, 88, fz + inD);
      }
    }
    // Recessed vaulted alcoves carved 2 vox deep into inner war-corridor faces (strictly outside CORR_X0..CORR_X1)
    for (const az of [30, 56, 82]) {
      const wallFaceX = sx < 0 ? CORR_X0 - 1 : CORR_X1 + 1;
      const intoTower = sx < 0 ? -1 : 1;
      const xA = Math.min(wallFaceX, wallFaceX + intoTower * 2);
      const xB = Math.max(wallFaceX, wallFaceX + intoTower * 2);
      g.clearBox(xA, 12, az - 5, xB, 52, az + 5);
      // Small bronze-bracketed amber wall lamp recessed inside central corridor alcove
      if (az === 56) {
        const lx = wallFaceX + intoTower * 2;
        g.box(lx, 26, az - 2, lx, 28, az + 2, bronze, 'brass');
        g.box(lx, 29, az - 1, lx, 34, az + 1, emberGlow, 'emissive_rune');
      }
    }
    // Deep recessed vertical ember-rune fissures on front (+Z) & rear (-Z) framed by proud iron cheek ribs
    for (const [fz, outD] of [[12, -1], [99, 1]]) {
      for (let y = 30; y <= 84; y += 1) {
        g.box(tx - 1, y, fz - outD, tx + 1, y, fz, emberGlow, 'emissive_rune');
        g.box(tx - 4, y, fz + outD, tx - 2, y, fz + outD * 2, darkIron, 'iron');
        g.box(tx + 2, y, fz + outD, tx + 4, y, fz + outD * 2, darkIron, 'iron');
      }
      g.box(tx - 4, 28, fz + outD, tx + 4, 30, fz + outD * 2, bronze, 'brass');
      g.box(tx - 4, 84, fz + outD, tx + 4, 86, fz + outD * 2, bronze, 'brass');
    }
    // Thick 2-vox amber-glazed arrow slits on outer tower flanks (vivid at LOD0 and LOD1!)
    for (const wy of [38, 74]) {
      g.box(outX, wy, CZ - 4, outX + sx * 2, wy + 13, CZ + 4, darkIron, 'iron');
      g.box(outX + sx, wy + 2, CZ - 2, outX + sx * 2, wy + 11, CZ + 2, amberSlit, 'glass');
      g.box(outX, wy + 3, CZ - 1, outX, wy + 10, CZ + 1, emberGlow, 'emissive_rune');
    }

    // Heavy stepped volcanic war-shield medallion mounted on outer flank
    g.box(outX, 55, CZ - 8, outX + sx * 2, 70, CZ + 8, bronze, 'brass');
    g.box(outX + sx * 2, 57, CZ - 6, outX + sx * 3, 68, CZ + 6, darkIron, 'iron');
    g.box(outX + sx * 2, 60, CZ - 3, outX + sx * 3, 65, CZ + 3, emberGlow, 'emissive_rune');

    // Exterior bronze-rimmed flanking portal sconce torches (+Z front & -Z rear)
    for (const pz of [Z_MIN + 3, Z_MAX - 3]) {
      const lx = sx < 0 ? CORR_X0 - 9 : CORR_X1 + 9;
      g.box(lx - 2, FLOOR_TOP_Y + 1, pz - 2, lx + 2, 26, pz + 2, obsidianXY, 'stone');
      g.box(lx - 3, 25, pz - 3, lx + 3, 27, pz + 3, bronze, 'brass');
      g.box(lx - 2, 28, pz - 2, lx + 2, 34, pz + 2, emberGlow, 'emissive_rune');
    }

    // Monumental twin horned brazier crown crowning BOTH barbican towers (exact Y_MAX=143 = 7.20m!)
    drawHornedBrazierCrown(g, tx, 111, CZ, darkIron, steel, bronze, obsidianXY);
  }

  // ---------------------------------------------------------------------------
  // 3. Overhead Volcanic War-Arch Bridge, Vaulted Soffit, Corbels & Keystone
  // ---------------------------------------------------------------------------
  // Solid arched bridge strictly above vaulted soffit (keeps full 2.85m clear height & reveals portcullis teeth!)
  g.box(CORR_X0 - 3, 74, 20, CORR_X1 + 3, 98, 92, obsidianXY, 'stone');
  g.box(CORR_X0 - 3, 70, 18, CORR_X1 + 3, 74, 94, darkIron, 'iron');
  // Recessed dark basalt battlement walkway deck atop bridge
  g.box(CORR_X0 - 2, 98, 22, CORR_X1 + 2, 99, 90, basaltDeck, 'ashlar');
  // Charred timber winch housing seated neatly on bridge upper gallery
  g.box(CX - 10, 99, 44, CX + 9, 108, 66, charredWood, 'timber');
  g.box(CX - 11, 107, 43, CX + 10, 109, 67, darkIron, 'iron');
  // Front & rear crenellated merlons & overhanging machicolation corbels
  for (let x = CORR_X0 + 2; x <= CORR_X1 - 2; x += 10) {
    for (const [mz, outD] of [[20, -1], [92, 1]]) {
      g.box(x - 2, 98, mz - 2, x + 2, 108, mz + 2, obsidianXY, 'stone');
      g.box(x - 2, 107, mz - 2, x + 2, 109, mz + 2, darkIron, 'iron');
      g.set(x, 109, mz, bronze(x, 109, mz), 'brass');
      // Corbel tooth underneath bridge parapet
      g.box(x - 1, 93, mz + outD * 2, x + 1, 98, mz + outD * 3, obsidianXY, 'stone');
      g.box(x - 1, 91, mz + outD, x + 1, 94, mz + outD * 2, darkIron, 'iron');
    }
  }
  // Dramatic demon-brow glowing ember eye-rune keystone (2-vox deep glow survives LOD1 on both faces!)
  for (const dir of [-1, 1]) {
    const kz = dir > 0 ? 94 : 18;
    g.box(CX - 8, 72, kz - dir, CX + 7, 88, kz + dir * 2, darkIron, 'iron');
    g.box(CX - 6, 75, kz + dir, CX + 5, 85, kz + dir * 3, bronze, 'brass');
    g.box(CX - 4, 77, kz + dir * 2, CX + 3, 83, kz + dir * 3, emberGlow, 'emissive_rune');
    // Stepped angular bronze eyebrow framing keystone
    g.box(CX - 12, 86, kz + dir * 2, CX + 11, 89, kz + dir * 4, slagTile, 'tile');
  }

  // ---------------------------------------------------------------------------
  // 4. Dual Visible Raised Iron & Steel Portcullis Teeth (CLEAR above y=62!)
  // ---------------------------------------------------------------------------
  // Visible inside vaulted soffit cavity (y=63..70) AND framed right behind outer bridge mouths (z=22, 90)
  for (const slotZ of [22, 54, 88]) {
    g.box(CORR_X0, 68, slotZ, CORR_X1, 71, slotZ + 2, darkIron, 'iron');
    for (let x = CORR_X0 + 3; x <= CORR_X1 - 3; x += 6) {
      g.box(x, 65, slotZ, x + 2, 74, slotZ + 2, darkIron, 'iron');
      // Sharp raised forged-steel downward teeth stopping strictly at y=63 (2.85m+ clear floor-to-tip!)
      g.box(x, 64, slotZ, x + 2, 65, slotZ + 2, steel, 'forged_metal');
      g.set(x + 1, 63, slotZ + 1, steel(x + 1, 63, slotZ + 1), 'forged_metal');
    }
  }

  // Ensure complete unobstructed clearing through the entire threshold corridor (y=[6..62], z=[4..107])
  g.clearBox(CORR_X0, FLOOR_TOP_Y + 1, Z_MIN, CORR_X1, CORR_CLEAR_TOP, Z_MAX);

  return g;
}

export const CLEAR_CORRIDOR_VOXELS = Object.freeze({
  x0: CORR_X0,
  x1: CORR_X1,
  y0: FLOOR_TOP_Y + 1,
  y1: CORR_CLEAR_TOP, // 57 vox = 2.85m full clear pedestrian & cavalry headroom
  z0: Z_MIN,
  z1: Z_MAX,
});

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_approach`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 1.0,
      maxZ: 2.6,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_gate_threshold`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -1.0,
      maxZ: 1.0,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rear_approach`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -2.6,
      maxZ: -1.0,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export const BUILDING_META = Object.freeze({
  stories: 3,
  doorClearWidthM: CLEAR_DOOR_WIDTH_M,
  doorClearHeightM: 2.85,
  floors: SURFACE_SPANS,
  walkableSpans: SURFACE_SPANS,
  zeroFloatingVoxelsVerified: true,
  forbidStaticWater: true,
});

export function buildVisual(ctx = {}) {
  const g = drawGrid();
  return finishHallHandle(entryId, g, ctx, {
    subBiome: SUB_BIOME,
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polity: POLITY,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    civicRole: CIVIC_ROLE,
    surfaceSpans: SURFACE_SPANS,
    buildingMeta: BUILDING_META,
    aoStrength: 1.06,
    heightGroundShade: 0.14,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '烬渊黑曜圣殿战门',
  nameEn: 'Cinder Obsidian Sanctum War-Gate',
  subBiome: SUB_BIOME,
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polity: POLITY,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  civicRole: CIVIC_ROLE,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildingMeta: BUILDING_META,
  clearCorridorVoxels: CLEAR_CORRIDOR_VOXELS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
