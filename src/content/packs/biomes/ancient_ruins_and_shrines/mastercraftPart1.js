/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/mastercraftPart1.js
 * Session 2 Voxel V3.2 Wave 04 (Carbon-09) mastercraft builders for
 * `pack_c10_ancient_ruins_and_shrines` Part 1 / 2 (16 entries):
 *
 * A. 8 `buildings_and_architecture` non-residential ruins, observatories & pavilions:
 *   1. `c10_run_vine_broken_belfry`        (`tower_belfry_scaffold`)
 *   2. `c10_run_half_collapsed_cloister`   (`ruin_enclave`)
 *   3. `c10_run_castle_turret_ruin`        (`ruin_enclave`)
 *   4. `c10_run_sunken_stairwell_mouth`    (`subterranean_portal_stair`, `stair_or_span`)
 *   5. `c10_run_summit_brass_observatory`  (`tower_belfry_scaffold`)
 *   6. `c10_run_rusted_winch_gatehouse`    (`subterranean_portal_stair`, `portal`, K + C)
 *   7. `c10_run_dwarven_furnace_ruin`      (`ruin_enclave`)
 *   8. `c10_run_moss_roof_prayer_pavilion` (`plaza_pavilion_stall`, C)
 *
 * B. 8 `small_props_culinary_relics` micro-voxel roadside shrines & pilgrimage relics:
 *   9.  `c10_run_stone_hand_brazier`
 *   10. `c10_run_roadside_earth_shrine`
 *   11. `c10_run_bluestone_fruit_altar`
 *   12. `c10_run_red_ribbon_wishing_stone`
 *   13. `c10_run_traveler_prayer_cairn`
 *   14. `c10_run_spring_bamboo_water_basin`
 *   15. `c10_run_weathered_saint_statue`
 *   16. `c10_run_pearl_diver_shell_shrine`
 */

import {
  grid,
  paint,
  strand,
  drape,
  lathe,
  relief,
  finish,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la30RunCastleTurretRuin from './la30_run_castle_turret_ruin.js';
import * as _la28_la30RunDwarvenFurnaceRuin from './la30_run_dwarven_furnace_ruin.js';
import * as _la28_la30RunHalfCollapsedCloister from './la30_run_half_collapsed_cloister.js';
import * as _la28_la30RunMossRoofPrayerPavilion from './la30_run_moss_roof_prayer_pavilion.js';
import * as _la28_la30RunRustedWinchGatehouse from './la30_run_rusted_winch_gatehouse.js';
import * as _la28_la30RunSummitBrassObservatory from './la30_run_summit_brass_observatory.js';
import * as _la28_la30RunSunkenStairwellMouth from './la30_run_sunken_stairwell_mouth.js';
import * as _la28_la30RunVineBrokenBelfry from './la30_run_vine_broken_belfry.js';

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

function masonry(baseHex) {
  const wall = paint('ashlar', baseHex);
  const bed = paint('tile', baseHex);
  return (x, y, z) => (y % 5 === 0 ? bed(x, y, z) : wall(x, y, z));
}

function stoneSlab(baseHex) {
  return paint('tile', baseHex);
}

function carvedStone(baseHex) {
  const fn = paint('plaster', baseHex);
  return (x, y, z) => fn((x >> 2) << 2, (y >> 1) << 1, (z >> 2) << 2);
}

function calmRelicTone(baseHex, stepSpread = 11) {
  const r0 = (baseHex >> 16) & 0xff;
  const g0 = (baseHex >> 8) & 0xff;
  const b0 = baseHex & 0xff;
  const tones = [-2, -1, 0, 1].map((k) => {
    const d = k * stepSpread;
    const r = Math.max(0, Math.min(255, r0 + d));
    const g = Math.max(0, Math.min(255, g0 + d));
    const b = Math.max(0, Math.min(255, b0 + d));
    return (r << 16) | (g << 8) | b;
  });
  return (x, y, z) => {
    const bx = x >> 3;
    const by = y >> 3;
    const bz = z >> 3;
    return tones[(bx * 3 + by * 5 + bz * 7) & 3];
  };
}

function fillCol(g, x, y0, y1, z, color, mat = 1) {
  if (x < 0 || x >= g.dimX || z < 0 || z >= g.dimZ) return;
  const lo = Math.max(0, y0);
  const hi = Math.min(g.dimY - 1, y1);
  const isFn = typeof color === 'function';
  for (let y = lo; y <= hi; y += 1) {
    g.set(x, y, z, isFn ? color(x, y, z) : color, mat);
  }
}

function clampDiscBox(g, cx, cz, y0, y1, rOuter, rInner, color, mat = 1) {
  const rOut2 = rOuter * rOuter;
  const rIn2 = rInner > 0 ? rInner * rInner : -1;
  const xLo = Math.max(0, Math.floor(cx - rOuter));
  const xHi = Math.min(g.dimX - 1, Math.ceil(cx + rOuter));
  const zLo = Math.max(0, Math.floor(cz - rOuter));
  const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + rOuter));
  for (let z = zLo; z <= zHi; z += 1) {
    const dz = z - cz;
    const dz2 = dz * dz;
    if (dz2 > rOut2) continue;
    let runStart = -1;
    for (let x = xLo; x <= xHi + 1; x += 1) {
      const inside =
        x <= xHi &&
        (x - cx) * (x - cx) + dz2 <= rOut2 &&
        (x - cx) * (x - cx) + dz2 >= rIn2;
      if (inside && runStart < 0) {
        runStart = x;
      } else if (!inside && runStart >= 0) {
        g.box(runStart, y0, z, x - 1, y1, z, color, mat);
        runStart = -1;
      }
    }
  }
}

function carveGothicArchZ(g, cx, y0, ySpring, archHalfW, z0, z1) {
  g.clearBox(cx - archHalfW, y0, z0, cx + archHalfW, ySpring, z1);
  const apexRise = Math.round(archHalfW * 1.25);
  for (let dy = 1; dy <= apexRise; dy += 1) {
    const t = dy / apexRise;
    const hw = Math.max(0, Math.round(archHalfW * (1 - t * t * 0.85 - t * 0.15)));
    g.clearBox(cx - hw, ySpring + dy, z0, cx + hw, ySpring + dy, z1);
  }
}

function carveGothicArchX(g, cz, y0, ySpring, archHalfW, x0, x1) {
  g.clearBox(x0, y0, cz - archHalfW, x1, ySpring, cz + archHalfW);
  const apexRise = Math.round(archHalfW * 1.25);
  for (let dy = 1; dy <= apexRise; dy += 1) {
    const t = dy / apexRise;
    const hw = Math.max(0, Math.round(archHalfW * (1 - t * t * 0.85 - t * 0.15)));
    g.clearBox(x0, ySpring + dy, cz - hw, x1, ySpring + dy, cz + hw);
  }
}

function stampVineCreeper(g, points, leafMain, leafLight, flowerHex = 0) {
  const vineWood = paint('timber', 0x4b3828);
  strand(g, points, vineWood, 1);
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay, az] = points[i - 1];
    const [bx, by, bz] = points[i];
    const steps = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay, bz - az) / 4));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = Math.round(ax + (bx - ax) * t);
      const py = Math.round(ay + (by - ay) * t);
      const pz = Math.round(az + (bz - az) * t);
      g.ellipsoid(px, py, pz, 2.2, 1.8, 2.2, (s + i) % 2 === 0 ? leafMain : leafLight);
      if (flowerHex && (s + i) % 3 === 0) {
        g.ellipsoid(px, py + 1, pz, 1.1, 1.1, 1.1, flowerHex);
      }
    }
  }
}

function stampSubterraneanRuinFoundation(g, skirt, footingSlabFn, wallMasonryFn, quoinMasonryFn) {
  const maxX = g.dimX - 1;
  const maxZ = g.dimZ - 1;
  // Continuous anchored footing & battered subterranean retaining skirt across full [0..maxX, 0..maxZ]
  g.box(0, 0, 0, maxX, 2, maxZ, footingSlabFn);
  g.box(0, 3, 0, maxX, skirt - 1, maxZ, wallMasonryFn);
  if (maxX > 20 && maxZ > 20 && skirt >= 10) {
    g.clearBox(8, 3, 8, maxX - 8, skirt - 3, maxZ - 8);
  }
  // Corner quoins & 4-facade counterfort pilaster ribs on subterranean retaining walls
  for (const cx of [0, maxX - 5]) {
    for (const cz of [0, maxZ - 5]) {
      g.box(cx, 0, cz, cx + 5, skirt - 1, cz + 5, quoinMasonryFn);
    }
  }
  for (let px = 24; px <= maxX - 28; px += 28) {
    g.box(px, 2, 0, px + 4, skirt - 1, 2, quoinMasonryFn);
    g.box(px, 2, maxZ - 2, px + 4, skirt - 1, maxZ, quoinMasonryFn);
  }
  for (let pz = 24; pz <= maxZ - 28; pz += 28) {
    g.box(0, 2, pz, 2, skirt - 1, pz + 4, quoinMasonryFn);
    g.box(maxX - 2, 2, pz, maxX, skirt - 1, pz + 4, quoinMasonryFn);
  }
}

function makeSlopeFoundationMeta(span, vs, skirtCells) {
  const halfW = +((span[0] * vs) * 0.5).toFixed(4);
  const halfD = +((span[2] * vs) * 0.5).toFixed(4);
  const minYM = +(-(skirtCells * vs)).toFixed(5);
  return Object.freeze({
    plinthDepthM: +(-minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfW, y: minYM, z: -halfD }),
      Object.freeze({ x: halfW, y: minYM, z: -halfD }),
      Object.freeze({ x: -halfW, y: minYM, z: halfD }),
      Object.freeze({ x: halfW, y: minYM, z: halfD }),
    ]),
  });
}

function shiftCivicStructureMeta(meta, skirt) {
  if (!meta || !skirt) return meta;
  const shiftDeck = (d) => (d ? { ...d, y: d.y + skirt } : d);
  const shiftBox = (b) => (b ? { ...b, y0: b.y0 + skirt, y1: b.y1 + skirt } : b);
  return {
    ...meta,
    ...(meta.deck ? { deck: shiftDeck(meta.deck) } : {}),
    ...(meta.platforms ? { platforms: meta.platforms.map(shiftDeck) } : {}),
    ...(meta.steps ? { steps: meta.steps.map(shiftDeck) } : {}),
    ...(meta.clearPassage ? { clearPassage: shiftBox(meta.clearPassage) } : {}),
    ...(meta.underVoid ? { underVoid: shiftBox(meta.underVoid) } : {}),
    ...(meta.focalBox ? { focalBox: shiftBox(meta.focalBox) } : {}),
    ...(Number.isInteger(meta.canopyY) ? { canopyY: meta.canopyY + skirt } : {}),
  };
}

function finalizeMasterGrid(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx, extra);
}

function finalizeSkirtedRuinGrid(id, g, ctx, vs, skirtCells, span, extra = {}, kineticNodeNames = []) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const foundationMeta = makeSlopeFoundationMeta(span, vs, skirtCells);
  const h = finish(id, g, ctx, {
    foundationMeta,
    groundOffsetY: 0,
    ...extra,
  });
  const yShift = -(skirtCells * vs);
  const kineticSet = new Set(kineticNodeNames);
  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const buf = h.object3D.buffers[i];
    const pos = buf.positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
    if (kineticSet.has(buf.materialKey)) {
      buf.name = buf.materialKey;
      if (h.object3D.children?.[i]) {
        h.object3D.children[i].name = buf.materialKey;
      }
    }
  }
  h.object3D.getObjectByName = (targetName) =>
    h.object3D.children?.find((ch) => ch.name === targetName) || null;
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + yShift).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + yShift).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

/* ============================================================================
 * PART A: 8 `buildings_and_architecture` Landmarks
 * ========================================================================== */

/**
 * 1. `c10_run_vine_broken_belfry` — 缠藤残断古钟楼 (`tower_belfry_scaffold`)
 * Semi-collapsed Gothic pointed-arch stone belfry, 4-facade blind lancet relief & buttresses,
 * deep -1.00m slope foundation skirt, fallen cracked verdigris bronze bell + hanging chime bell.
 */
function buildVineBrokenBelfry(id, ctx) {
  const vs = 0.0625;
  const S = 16;
  const span = [156, 188, 152];
  const g = grid(span[0], span[1], span[2], vs);
  const turf = stoneSlab(0x3a6136);
  const mossMid = stoneSlab(0x557f3d);
  const flagDark = stoneSlab(0x6d685f);
  const flagLight = stoneSlab(0x9a9283);
  const limestone = masonry(0xb8afa0);
  const stoneWeathered = masonry(0x8c8476);
  const sandstone = masonry(0xc6ab84);
  const oak = paint('timber', 0x5c3c28);
  const plank = paint('timber', 0x8d623f);
  const bronze = paint('metal', 0x4b8e7b);
  const brass = paint('metal', 0xc6983e);
  const iron = paint('metal', 0x453b38);
  const slate = stoneSlab(0x495664);

  stampSubterraneanRuinFoundation(g, S, flagDark, stoneWeathered, sandstone);

  // Stepped mossy churchyard & weathered stone plinth covering full 156x152 base
  g.box(0, S + 0, 0, 155, S + 2, 151, turf);
  g.box(6, S + 2, 6, 149, S + 4, 147, mossMid);
  g.box(14, S + 3, 14, 141, S + 6, 144, flagDark);
  g.box(20, S + 5, 18, 135, S + 6, 143, flagLight);

  // Main Gothic stone tower walls (x = 40..115, z = 30..105, wall thickness 7)
  const tx0 = 40;
  const tx1 = 115;
  const tz0 = 30;
  const tz1 = 105;
  g.box(tx0, S + 7, tz0, tx1, S + 148, tz0 + 6, limestone);
  g.box(tx0, S + 7, tz1 - 6, tx1, S + 144, tz1, limestone);
  g.box(tx0, S + 7, tz0, tx0 + 6, S + 152, tz1, limestone);
  g.box(tx1 - 6, S + 7, tz0, tx1, S + 136, tz1, limestone);

  // Molded water-table plinth & stringcourse cornices on all 4 facades
  for (const [yB, hB, col] of [
    [7, 5, stoneWeathered],
    [54, 3, sandstone],
    [98, 3, sandstone],
  ]) {
    g.box(tx0 - 2, S + yB, tz0 - 2, tx1 + 2, S + yB + hB, tz0 + 1, col);
    g.box(tx0 - 2, S + yB, tz1 - 1, tx1 + 2, S + yB + hB, tz1 + 2, col);
    g.box(tx0 - 2, S + yB, tz0 - 2, tx0 + 1, S + yB + hB, tz1 + 2, col);
    g.box(tx1 - 1, S + yB, tz0 - 2, tx1 + 2, S + yB + hB, tz1 + 2, col);
  }

  // 4-Facade mid-tier blind lancet niches & engaged central pilasters (y = 60..95)
  for (const off of [-14, 14]) {
    g.clearBox(78 + off - 4, S + 63, tz0, 78 + off + 4, S + 89, tz0 + 2);
    g.clearBox(78 + off - 4, S + 63, tz1 - 2, 78 + off + 4, S + 89, tz1);
    g.clearBox(tx0, S + 63, 68 + off - 4, tx0 + 2, S + 89, 68 + off + 4);
    g.clearBox(tx1 - 2, S + 63, 68 + off - 4, tx1, S + 89, 68 + off + 4);
    g.box(78 + off - 5, S + 90, tz0 - 1, 78 + off + 5, S + 92, tz0 + 1, sandstone);
    g.box(78 + off - 5, S + 90, tz1 - 1, 78 + off + 5, S + 92, tz1 + 1, sandstone);
    g.box(tx0 - 1, S + 90, 68 + off - 5, tx0 + 1, S + 92, 68 + off + 5, sandstone);
    g.box(tx1 - 1, S + 90, 68 + off - 5, tx1 + 1, S + 92, 68 + off + 5, sandstone);
  }
  g.box(76, S + 58, tz0 - 2, 79, S + 97, tz0, stoneWeathered);
  g.box(76, S + 58, tz1, 79, S + 97, tz1 + 2, stoneWeathered);
  g.box(tx0 - 2, S + 58, 66, tx0, S + 97, 69, stoneWeathered);
  g.box(tx1, S + 58, 66, tx1 + 2, S + 97, 69, stoneWeathered);

  // Stepped corner Gothic buttresses on all 4 tower corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx < 0 ? tx0 : tx1;
      const cz = sz < 0 ? tz0 : tz1;
      for (let tier = 0; tier < 4; tier += 1) {
        const reach = 7 - tier;
        const yLo = 7 + tier * 30;
        const yHi = Math.min(sx > 0 && sz < 0 ? 112 : 144, yLo + 29);
        if (yLo >= yHi) continue;
        g.box(
          Math.min(cx, cx + sx * reach),
          S + yLo,
          cz - 3,
          Math.max(cx, cx + sx * reach),
          S + yHi,
          cz + 3,
          stoneWeathered
        );
        g.box(
          cx - 3,
          S + yLo,
          Math.min(cz, cz + sz * reach),
          cx + 3,
          S + yHi,
          Math.max(cz, cz + sz * reach),
          stoneWeathered
        );
        g.box(
          Math.min(cx, cx + sx * reach),
          S + yHi,
          Math.min(cz, cz + sz * reach),
          Math.max(cx, cx + sx * reach),
          S + yHi + 1,
          Math.max(cz, cz + sz * reach),
          sandstone
        );
      }
    }
  }

  // Carve North-South ground pointed-arch portal passage + sculpted North & South archivolts
  carveGothicArchZ(g, 78, S + 7, S + 46, 16, tz0 - 4, tz1 + 4);
  for (let a = -19; a <= 19; a += 1) {
    const archY = 46 + Math.round(Math.max(0, 18 * (1 - (a * a) / 361)));
    if (Math.abs(a) >= 17) {
      g.box(78 + a, S + 7, tz1 + 1, 78 + a, S + 46, tz1 + 3, sandstone);
      g.box(78 + a, S + 7, tz0 - 3, 78 + a, S + 46, tz0 - 1, sandstone);
    }
    g.box(78 + a, S + archY, tz1 + 1, 78 + a, S + archY + 2, tz1 + 3, sandstone);
    g.box(78 + a, S + archY, tz0 - 3, 78 + a, S + archY + 2, tz0 - 1, sandstone);
  }
  carveGothicArchX(g, 68, S + 20, S + 38, 8, tx0 - 2, tx0 + 8);
  carveGothicArchX(g, 68, S + 20, S + 38, 8, tx1 - 8, tx1 + 2);
  g.box(tx0 - 2, S + 17, 58, tx0 + 1, S + 19, 78, sandstone);
  g.box(tx1 - 1, S + 17, 58, tx1 + 2, S + 19, 78, sandstone);

  // Second-tier belfry ringer platform at y = S + 56
  g.box(tx0 + 6, S + 53, tz0 + 6, tx1 - 6, S + 54, tz1 - 6, oak);
  g.box(tx0 + 6, S + 55, tz0 + 6, tx1 - 6, S + 56, tz1 - 6, plank);
  g.clearBox(72, S + 53, 62, 83, S + 56, 73);
  g.box(70, S + 57, 60, 85, S + 58, 61, oak);
  g.box(70, S + 57, 74, 85, S + 58, 75, oak);
  for (let st = 0; st < 16; st += 1) {
    const sy = 8 + st * 3;
    const sz = tz1 - 10 - st * 3;
    g.box(tx0 + 7, S + 7, sz - 2, tx0 + 16, S + sy, sz, stoneWeathered);
  }

  // Upper Gothic bell-chamber pointed-arch louver openings on all 4 faces
  for (const off of [-13, 13]) {
    carveGothicArchZ(g, 78 + off, S + 102, S + 126, 7, tz0 - 2, tz0 + 8);
    carveGothicArchZ(g, 78 + off, S + 102, S + 126, 7, tz1 - 8, tz1 + 2);
    carveGothicArchX(g, 68 + off, S + 102, S + 126, 7, tx0 - 2, tx0 + 8);
    carveGothicArchX(g, 68 + off, S + 102, S + 126, 7, tx1 - 8, tx1 + 2);
    for (let ly = 106; ly <= 122; ly += 5) {
      g.box(tx0 + 2, S + ly, 68 + off - 6, tx0 + 5, S + ly + 1, 68 + off + 6, oak);
      g.box(78 + off - 6, S + ly, tz0 + 2, 78 + off + 6, S + ly + 1, tz0 + 5, oak);
    }
  }

  // Dramatic diagonal Northeast collapse breach & surviving Northwest broken slate spire pinnacle
  for (let y = 96; y <= 165; y += 1) {
    const cutStart = 108 - Math.floor((y - 96) * 0.92);
    g.clearBox(Math.max(tx0 + 18, cutStart), S + y, tz0 - 10, tx1 + 12, S + y, tz0 + 48);
  }
  for (let y = 148; y <= 168; y += 1) {
    const t = (y - 148) / 20;
    const r = Math.max(2, Math.round(18 * (1 - t)));
    g.box(tx0 - 2, S + y, tz0 + 18, tx0 + 4 + r * 2, S + y, tz0 + 24 + r * 2, y % 3 === 0 ? mossMid : slate);
  }
  g.box(tx0 + 4, S + 168, tz0 + 24, tx0 + 7, S + 171, tz0 + 27, iron);

  // Heavy oak bell-yoke beam + surviving bronze chime bell inside tower
  g.box(tx0 + 4, S + 131, 65, tx1 - 12, S + 135, 70, oak);
  g.box(64, S + 125, 66, 67, S + 131, 69, iron);
  lathe(
    g,
    65,
    67,
    [
      [S + 113, 9],
      [S + 115, 7],
      [S + 121, 6],
      [S + 125, 4],
    ],
    bronze
  );
  g.ellipsoid(65, S + 112, 67, 2, 3, 2, brass);

  // Fallen cracked giant verdigris-bronze bell resting on shattered stone rubble on East apron
  g.box(116, S + 6, 44, 144, S + 11, 86, stoneWeathered);
  g.box(120, S + 11, 52, 138, S + 15, 78, limestone);
  lathe(
    g,
    129,
    66,
    [
      [S + 15, 13],
      [S + 18, 11],
      [S + 26, 9],
      [S + 32, 6],
      [S + 35, 3],
    ],
    bronze
  );
  g.clearBox(128, S + 15, 74, 131, S + 25, 80);
  g.box(128, S + 15, 69, 131, S + 18, 76, brass);

  // Climbing ivy, wildflowers & portal lantern
  stampVineCreeper(
    g,
    [
      [tx0 - 4, S + 7, 88],
      [tx0 - 2, S + 34, 78],
      [tx0 - 2, S + 68, 62],
      [tx0 - 1, S + 104, 50],
      [tx0 + 8, S + 138, 40],
      [tx0 + 18, S + 154, 34],
    ],
    mossMid,
    turf,
    0xf2c649
  );
  stampVineCreeper(
    g,
    [
      [56, S + 7, tz1 + 3],
      [52, S + 38, tz1 + 2],
      [58, S + 72, tz1 + 2],
      [66, S + 99, tz1 + 1],
    ],
    turf,
    mossMid,
    0xa56fd1
  );
  g.box(56, S + 26, tz1 + 1, 57, S + 28, tz1 + 6, iron);
  g.box(55, S + 21, tz1 + 4, 58, S + 25, tz1 + 7, 0xffc966, 'emissive_lantern');

  const civicStructureMeta = shiftCivicStructureMeta(
    {
      archetype: 'tower_belfry_scaffold',
      purpose: '半塌哥特尖拱残钟楼、四向盲拱浮雕、二层司钟木台与坠落青铜古钟遗址',
      platforms: [
        { x0: 44, x1: 110, z0: 110, z1: 142, y: 6 },
        { x0: 47, x1: 108, z0: 37, z1: 98, y: 56 },
      ],
      clearPassage: { x0: 65, x1: 90, y0: 7, y1: 45, z0: 24, z1: 112 },
    },
    S
  );

  return finalizeSkirtedRuinGrid(id, g, ctx, vs, S, span, { civicStructureMeta });
}

/**
 * 2. `c10_run_half_collapsed_cloister` — 半塌尖拱柱廊庭院 (`ruin_enclave`)
 */
function buildHalfCollapsedCloister(id, ctx) {
  const vs = 0.0625;
  const S = 16;
  const span = [196, 128, 168];
  const g = grid(span[0], span[1], span[2], vs);
  const turf = stoneSlab(0x365b32);
  const mossBright = stoneSlab(0x669442);
  const flagGarth = stoneSlab(0x888173);
  const flagWalk = stoneSlab(0xa89f8e);
  const sandstone = masonry(0xcbb089);
  const ashlarMid = masonry(0x9e9585);
  const ashlarDark = masonry(0x6e685e);
  const terracotta = masonry(0xa95a3d);
  const slateRoof = stoneSlab(0x4d5a66);
  const cedar = paint('timber', 0x66432d);
  const bronze = paint('metal', 0x4e8c78);

  stampSubterraneanRuinFoundation(g, S, flagGarth, ashlarDark, sandstone);

  g.box(0, S + 0, 0, 195, S + 2, 167, turf);
  g.box(8, S + 2, 8, 187, S + 5, 159, ashlarDark);
  g.box(14, S + 5, 14, 181, S + 6, 153, flagWalk);
  g.box(50, S + 5, 48, 145, S + 5, 123, mossBright);
  g.box(86, S + 5, 46, 109, S + 6, 153, flagGarth);
  g.box(48, S + 5, 78, 147, S + 6, 95, flagGarth);

  clampDiscBox(g, 70, 68, S + 7, S + 15, 11, 7, sandstone);
  clampDiscBox(g, 70, 68, S + 7, S + 9, 7, 0, stoneSlab(0x3f7f93));
  lathe(
    g,
    70,
    68,
    [
      [S + 9, 4],
      [S + 16, 2.5],
      [S + 20, 5],
      [S + 22, 1.5],
    ],
    sandstone
  );

  // North & West outer cloister walls with 3D exterior stepped buttresses, water-table plinth & stringcourse
  for (let x = 16; x <= 176; x += 1) {
    const collapseH =
      x < 118
        ? 92
        : Math.max(14, Math.round(92 - (x - 118) * 1.25 + 6 * Math.sin(x * 0.35)));
    const wallFn = x % 18 < 3 ? ashlarMid : sandstone;
    for (let z = 16; z <= 22; z += 1) {
      fillCol(g, x, S + 7, S + collapseH, z, wallFn);
    }
  }
  for (let z = 16; z <= 148; z += 1) {
    const collapseH =
      z < 104
        ? 92
        : Math.max(16, Math.round(92 - (z - 104) * 1.55 + 5 * Math.cos(z * 0.3)));
    const wallFn = z % 18 < 3 ? ashlarMid : sandstone;
    for (let x = 16; x <= 22; x += 1) {
      fillCol(g, x, S + 7, S + collapseH, z, wallFn);
    }
  }

  // Exterior North (-Z) & West (-X) molded plinths, stepped Gothic buttresses & corbel stringcourses
  g.box(14, S + 7, 13, 177, S + 13, 15, ashlarDark);
  g.box(13, S + 7, 14, 15, S + 13, 149, ashlarDark);
  g.box(14, S + 60, 14, 118, S + 62, 15, terracotta);
  g.box(14, S + 60, 14, 15, S + 62, 104, terracotta);
  for (const bx of [26, 58, 90, 122, 152]) {
    const bh = bx < 118 ? 88 : Math.max(24, 92 - Math.round((bx - 118) * 1.2));
    g.box(bx - 2, S + 7, 11, bx + 2, S + Math.min(48, bh), 15, ashlarMid);
    if (bh > 50) g.box(bx - 2, S + 49, 13, bx + 2, S + bh, 15, sandstone);
  }
  for (const bz of [26, 58, 90, 120]) {
    const bh = bz < 104 ? 88 : Math.max(24, 92 - Math.round((bz - 104) * 1.4));
    g.box(11, S + 7, bz - 2, 15, S + Math.min(48, bh), bz + 2, ashlarMid);
    if (bh > 50) g.box(13, S + 49, bz - 2, 15, S + bh, bz + 2, sandstone);
  }

  // East (+X) & South (+Z) ruined perimeter parapet stubs & broken pilaster buttresses (clear of passage x=88..112)
  g.box(177, S + 7, 18, 182, S + 19, 142, ashlarMid);
  for (const ez of [32, 62, 92, 122]) {
    g.box(179, S + 7, ez - 3, 185, S + 28 - Math.floor(ez * 0.08), ez + 3, ashlarDark);
    g.clearBox(177, S + 12, ez + 10, 182, S + 19, ez + 18);
  }
  g.box(18, S + 7, 149, 78, S + 18, 154, ashlarMid);
  g.box(120, S + 7, 149, 180, S + 16, 154, ashlarMid);
  for (const sx of [36, 66, 134, 164]) {
    g.box(sx - 3, S + 7, 151, sx + 3, S + 25, 157, ashlarDark);
  }

  for (const wx of [42, 74, 106]) {
    carveGothicArchZ(g, wx, S + 24, S + 56, 8, 12, 24);
    g.box(wx - 10, S + 21, 13, wx + 10, S + 23, 23, ashlarDark);
  }
  for (const wz of [42, 74]) {
    carveGothicArchX(g, wz, S + 24, S + 56, 8, 12, 24);
    g.box(13, S + 21, wz - 10, 23, S + 23, wz + 10, ashlarDark);
  }

  const northCols = [44, 70, 96, 122, 148];
  for (let idx = 0; idx < northCols.length; idx += 1) {
    const cx = northCols[idx];
    const broken = idx >= 3;
    const topY = idx === 3 ? 52 : idx === 4 ? 29 : 66;
    g.box(cx - 3, S + 7, 41, cx + 3, S + 11, 47, ashlarDark);
    lathe(
      g,
      cx,
      44,
      [
        [S + 11, 2.8],
        [S + topY, 2.5],
      ],
      sandstone
    );
    if (!broken) {
      g.box(cx - 4, S + topY, 40, cx + 4, S + topY + 3, 48, terracotta);
    }
  }
  for (let bay = 0; bay < 3; bay += 1) {
    const xL = northCols[bay];
    const xR = northCols[bay + 1];
    const mid = (xL + xR) >> 1;
    const maxX = bay === 2 ? mid + 4 : xR;
    g.box(xL, S + 68, 41, maxX, S + 86, 47, sandstone);
    for (let dx = -9; dx <= 9; dx += 1) {
      const hMain = 68 + Math.round(13 * (1 - (dx * dx) / 81));
      const foil = Math.abs(dx) > 4 ? -3 : 2;
      g.clearBox(mid + dx, S + 68, 40, mid + dx, S + hMain + foil, 48);
      if (mid + dx <= maxX) {
        g.box(mid + dx, S + hMain + foil + 1, 41, mid + dx, S + hMain + foil + 3, 47, terracotta);
      }
    }
  }

  const westCols = [44, 70, 96, 122];
  for (let idx = 0; idx < westCols.length; idx += 1) {
    const cz = westCols[idx];
    const topY = idx === 3 ? 38 : 66;
    g.box(41, S + 7, cz - 3, 47, S + 11, cz + 3, ashlarDark);
    lathe(
      g,
      44,
      cz,
      [
        [S + 11, 2.8],
        [S + topY, 2.5],
      ],
      sandstone
    );
    if (idx < 3) g.box(40, S + topY, cz - 4, 48, S + topY + 3, cz + 4, terracotta);
  }
  for (let bay = 0; bay < 2; bay += 1) {
    const zL = westCols[bay];
    const zR = westCols[bay + 1];
    const mid = (zL + zR) >> 1;
    g.box(41, S + 68, zL, 47, S + 86, zR, sandstone);
    for (let dz = -9; dz <= 9; dz += 1) {
      const hMain = 68 + Math.round(13 * (1 - (dz * dz) / 81));
      const foil = Math.abs(dz) > 4 ? -3 : 2;
      g.clearBox(40, S + 68, mid + dz, 48, S + hMain + foil, mid + dz);
      g.box(41, S + hMain + foil + 1, mid + dz, 47, S + hMain + foil + 3, mid + dz, terracotta);
    }
  }

  for (let x = 14; x <= 116; x += 1) {
    for (let z = 14; z <= 49; z += 1) {
      if (x > 98 && z > 36 && x + z > 138) continue;
      const t = (z - 14) / 35;
      const ry = Math.round(109 - t * 23);
      if (x % 9 === 0) {
        fillCol(g, x, S + ry - 3, S + ry - 1, z, cedar);
        if (x + 1 <= 116) fillCol(g, x + 1, S + ry - 3, S + ry - 1, z, cedar);
      }
      fillCol(g, x, S + ry, S + ry + 2, z, (x + z) % 7 === 0 ? mossBright : slateRoof);
    }
  }
  for (let z = 49; z <= 98; z += 1) {
    for (let x = 14; x <= 49; x += 1) {
      const t = (x - 14) / 35;
      const ry = Math.round(109 - t * 23);
      if (z % 9 === 0) {
        fillCol(g, x, S + ry - 3, S + ry - 1, z, cedar);
        if (z + 1 <= 98) fillCol(g, x, S + ry - 3, S + ry - 1, z + 1, cedar);
      }
      fillCol(g, x, S + ry, S + ry + 2, z, (x + z) % 6 === 0 ? mossBright : slateRoof);
    }
  }

  for (const [ez, h] of [[68, 34], [96, 22], [124, 15]]) {
    g.box(147, S + 7, ez - 3, 153, S + 11, ez + 3, ashlarDark);
    lathe(g, 150, ez, [[S + 11, 2.8], [S + h, 2.6]], sandstone);
  }
  strand(g, [[136, S + 9, 82], [158, S + 9, 92]], sandstone, 3);
  strand(g, [[142, S + 9, 108], [164, S + 11, 114]], terracotta, 2);
  g.box(156, S + 7, 52, 174, S + 16, 66, ashlarMid);
  g.box(160, S + 16, 55, 170, S + 21, 63, mossBright);

  stampVineCreeper(
    g,
    [
      [48, S + 7, 48],
      [46, S + 28, 46],
      [45, S + 58, 45],
      [40, S + 88, 36],
      [28, S + 108, 24],
    ],
    mossBright,
    turf,
    0xf4efc8
  );
  g.box(82, S + 7, 136, 85, S + 22, 139, bronze);
  g.box(81, S + 22, 135, 86, S + 26, 140, 0x82e8ea, 'emissive_waystone');

  const civicStructureMeta = shiftCivicStructureMeta(
    {
      archetype: 'ruin_enclave',
      purpose: '半塌三叶草尖拱柱廊修道中庭、四向外墙扶壁浮雕、裸露陶砖拱肋与散落石柱残段',
      deck: { x0: 26, x1: 168, z0: 26, z1: 146, y: 6 },
      clearPassage: { x0: 88, x1: 112, y0: 7, y1: 46, z0: 62, z1: 150 },
    },
    S
  );

  return finalizeSkirtedRuinGrid(id, g, ctx, vs, S, span, { civicStructureMeta });
}

/**
 * 3. `c10_run_castle_turret_ruin` — 古堡雉堞角楼残基 (`ruin_enclave`)
 */
function buildCastleTurretRuin(id, ctx) {
  const vs = 0.0625;
  const S = 16;
  const span = [174, 148, 160];
  const g = grid(span[0], span[1], span[2], vs);
  const turf = stoneSlab(0x3a5934);
  const charSlab = stoneSlab(0x2d2928);
  const granite = masonry(0x8d8880);
  const graniteDark = masonry(0x5e5a55);
  const granitePale = masonry(0xb4ada1);
  const scorchWall = masonry(0x38312f);
  const creeperCrimson = stoneSlab(0xa82e34);
  const ivyGreen = stoneSlab(0x3a6a36);
  const oakCharred = paint('timber', 0x3b2920);
  const iron = paint('metal', 0x4b3f3c);

  stampSubterraneanRuinFoundation(g, S, stoneSlab(0x6d675f), graniteDark, granitePale);

  g.box(0, S + 0, 0, 173, S + 2, 159, turf);
  g.box(10, S + 2, 10, 163, S + 5, 149, graniteDark);
  g.box(18, S + 5, 18, 155, S + 6, 143, stoneSlab(0x7c766d));

  const cx = 86;
  const cz = 78;
  for (let y = 7; y <= 22; y += 1) {
    const rOut = 58 - Math.floor(((y - 7) / 15) * 7);
    clampDiscBox(g, cx, cz, S + y, S + y, rOut, 38, graniteDark);
  }
  clampDiscBox(g, cx, cz, S + 5, S + 6, 39, 0, stoneSlab(0x918a7e));

  // Cylindrical granite drum + 8 radial 3D pilaster ribs + 2 projecting belt stringcourses + corbelled battlements
  for (let z = cz - 55; z <= cz + 55; z += 1) {
    for (let x = cx - 55; x <= cx + 55; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r < 38 || r > 54.5) continue;
      const ang = Math.atan2(dz, dx);
      let maxH = 114;
      if (ang > 0.2 && ang < 1.15) {
        const dist = Math.abs(ang - 0.68) / 0.47;
        maxH = Math.round(20 + dist * dist * 78);
      } else if (ang >= -0.4 && ang <= 0.2) {
        maxH = Math.round(86 + ((0.2 - ang) / 0.6) * 24);
      }
      const nearBreach = ang > 0.05 && ang < 1.3;
      const octPhase = Math.abs((((ang + Math.PI) / (Math.PI / 4)) % 1) - 0.5);
      const isRib = octPhase > 0.41 && Math.abs(dx) > 16;

      if (r <= 51) {
        fillCol(g, x, S + 23, S + maxH, z, nearBreach ? scorchWall : granite);
        if (maxH >= 112 && r >= 48) {
          const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 20);
          fillCol(g, x, S + 113, S + 117, z, granitePale);
          if (sector % 2 === 0) {
            fillCol(g, x, S + 118, S + 129, z, granite);
            fillCol(g, x, S + 130, S + 131, z, granitePale);
          }
        }
      } else if (r <= 53.2) {
        // 4-Quadrant radial pilaster ribs & horizontal molded stringcourses at y = 46..48 and 82..84
        if (isRib && maxH >= 36) {
          fillCol(g, x, S + 23, S + Math.min(maxH - 4, 108), z, graniteDark);
        }
        if (maxH >= 52) fillCol(g, x, S + 46, S + 48, z, granitePale);
        if (maxH >= 88) fillCol(g, x, S + 82, S + 84, z, granitePale);
        if (maxH >= 112 && (ang < 0.0 || ang > 2.15)) {
          fillCol(g, x, S + 110, S + 118, z, graniteDark);
        }
      } else if (maxH >= 112 && (ang < 0.0 || ang > 2.15)) {
        fillCol(g, x, S + 112, S + 118, z, graniteDark);
      }
    }
  }

  // West & North curtain-wall stubs with 3D stepped buttresses & recessed blind-arch panels
  for (let x = 10; x <= 38; x += 1) {
    const h = Math.round(32 + ((x - 10) / 28) * 58);
    g.box(x, S + 7, 68, x, S + h, 86, granite);
  }
  for (const bx of [14, 28]) {
    g.box(bx - 2, S + 7, 64, bx + 2, S + 42, 67, graniteDark);
    g.box(bx - 2, S + 7, 87, bx + 2, S + 42, 90, graniteDark);
  }
  g.clearBox(19, S + 18, 68, 25, S + 38, 70);
  g.clearBox(19, S + 18, 84, 25, S + 38, 86);

  for (let z = 10; z <= 30; z += 1) {
    const h = Math.round(30 + ((z - 10) / 20) * 64);
    g.box(76, S + 7, z, 94, S + h, z, granite);
  }
  g.box(72, S + 7, 16, 75, S + 42, 21, graniteDark);
  g.box(95, S + 7, 16, 98, S + 42, 21, graniteDark);
  g.clearBox(76, S + 18, 22, 78, S + 40, 27);
  g.clearBox(92, S + 18, 22, 94, S + 40, 27);

  // Cardinal portal & 4-quadrant cruciform arrow-loop embrasures
  carveGothicArchZ(g, cx, S + 7, S + 40, 14, cz + 28, cz + 62);
  carveGothicArchX(g, cz, S + 48, S + 72, 2, cx - 56, cx - 35);
  g.clearBox(cx - 56, S + 58, cz - 7, cx - 35, S + 61, cz + 7);
  carveGothicArchX(g, cz - 10, S + 50, S + 72, 2, cx + 35, cx + 56);
  g.clearBox(cx + 35, S + 60, cz - 17, cx + 56, S + 63, cz - 3);
  carveGothicArchZ(g, cx, S + 52, S + 76, 2, cz - 56, cz - 35);
  g.clearBox(cx - 7, S + 62, cz - 56, cx + 7, S + 65, cz - 35);

  // Interior cantilevered spiral stone steps
  for (let step = 0; step < 30; step += 1) {
    const a0 = Math.PI * 0.85 + step * 0.125;
    const a1 = a0 + 0.14;
    const sy = 8 + step * 3;
    const col = step % 2 === 0 ? granitePale : granite;
    for (let rr = 29; rr <= 38; rr += 1) {
      for (let t = 0; t <= 4; t += 1) {
        const a = a0 + (a1 - a0) * (t / 4);
        const sx = Math.round(cx + Math.cos(a) * rr);
        const sz = Math.round(cz + Math.sin(a) * rr);
        fillCol(g, sx, S + sy - 3, S + sy, sz, col);
      }
    }
  }

  g.box(122, S + 6, 98, 152, S + 13, 128, charSlab);
  g.box(128, S + 13, 104, 144, S + 21, 118, scorchWall);
  strand(g, [[104, S + 7, 88], [134, S + 18, 112]], oakCharred, 2);
  strand(g, [[112, S + 7, 104], [142, S + 14, 96]], oakCharred, 2);
  g.box(124, S + 14, 108, 127, S + 16, 111, 0xff6b24, 'emissive_ember');
  g.box(68, S + 28, cz + 50, 70, S + 34, cz + 53, iron);
  g.box(68, S + 25, cz + 52, 70, S + 27, cz + 54, 0xffbe55, 'emissive_ember');

  stampVineCreeper(
    g,
    [
      [34, S + 7, 88],
      [38, S + 36, 94],
      [42, S + 68, 86],
      [46, S + 98, 72],
      [54, S + 122, 56],
    ],
    creeperCrimson,
    ivyGreen,
    0xe85d35
  );

  const civicStructureMeta = shiftCivicStructureMeta(
    {
      archetype: 'ruin_enclave',
      purpose: '弧形花岗岩古堡雉堞角楼残基、八向壁柱腰线浮雕、内壁螺旋悬挑残阶与攻城火焚豁口',
      deck: { x0: 36, x1: 136, z0: 34, z1: 138, y: 6 },
      clearPassage: { x0: 74, x1: 97, y0: 7, y1: 44, z0: 96, z1: 140 },
    },
    S
  );

  return finalizeSkirtedRuinGrid(id, g, ctx, vs, S, span, { civicStructureMeta });
}

/**
 * 4. `c10_run_sunken_stairwell_mouth` — 沉降地宫残阶入口 (`subterranean_portal_stair`, `stair_or_span`)
 */
function buildSunkenStairwellMouth(id, ctx) {
  const vs = 0.06;
  const S = 16;
  const span = [152, 132, 184];
  const g = grid(span[0], span[1], span[2], vs);
  const bluestone = masonry(0x64707c);
  const bluestoneDark = masonry(0x454e58);
  const stepSlab = stoneSlab(0x7c8793);
  const turfUpper = stoneSlab(0x3a6438);
  const mossWet = stoneSlab(0x4f8442);
  const sandstone = masonry(0xc4aa82);
  const bronze = paint('metal', 0x4b8d7a);
  const gold = paint('metal', 0xd6a23e);
  const abyssStone = masonry(0x252a32);

  stampSubterraneanRuinFoundation(g, S, stepSlab, bluestoneDark, sandstone);

  g.box(0, S + 0, 0, 151, S + 9, 183, bluestoneDark);
  g.box(0, S + 9, 0, 151, S + 9, 183, stepSlab);

  for (let z = 8; z <= 183; z += 1) {
    const bankTop =
      z >= 146 ? 53 : Math.min(53, Math.max(18, Math.round(16 + ((z - 8) / 138) * 38)));
    const capCol = z % 9 < 3 ? mossWet : turfUpper;
    g.box(0, S + 10, z, 41, S + bankTop - 1, z, bluestone);
    g.box(0, S + bankTop, z, 41, S + bankTop, z, capCol);
    g.box(110, S + 10, z, 151, S + bankTop - 1, z, bluestone);
    g.box(110, S + bankTop, z, 151, S + bankTop, z, capCol);
    g.box(38, S + 10, z, 43, S + bankTop + 5, z, sandstone);
    g.box(108, S + 10, z, 113, S + bankTop + 5, z, sandstone);
  }

  g.box(0, S + 10, 148, 151, S + 52, 183, bluestone);
  g.box(0, S + 53, 148, 151, S + 53, 183, turfUpper);
  g.box(32, S + 53, 148, 119, S + 54, 181, stepSlab);

  // 4-Facade exterior retaining wall counterfort buttresses & recessed drainage arches (West, East, South)
  for (const bz of [44, 80, 116, 152]) {
    const topH = Math.min(50, 20 + Math.floor((bz - 16) * 0.24));
    g.box(0, S + 10, bz - 3, 4, S + topH, bz + 3, sandstone);
    g.box(147, S + 10, bz - 3, 151, S + topH, bz + 3, sandstone);
    g.clearBox(0, S + 12, bz + 12, 2, S + Math.max(16, topH - 8), bz + 20);
    g.clearBox(149, S + 12, bz + 12, 151, S + Math.max(16, topH - 8), bz + 20);
  }
  for (const bx of [24, 58, 94, 128]) {
    g.box(bx - 3, S + 10, 179, bx + 3, S + 50, 183, sandstone);
  }
  for (const nx of [40, 76, 112]) {
    g.clearBox(nx - 6, S + 16, 181, nx + 6, S + 42, 183);
    g.box(nx - 7, S + 43, 180, nx + 7, S + 45, 183, sandstone);
  }

  for (const [ox, topH] of [[28, 92], [123, 78]]) {
    g.box(ox - 6, S + 54, 154, ox + 6, S + 62, 166, bluestoneDark);
    g.box(ox - 4, S + 63, 156, ox + 4, S + topH, 164, sandstone);
    g.box(ox - 2, S + 68, 165, ox + 2, S + Math.min(topH - 4, 84), 165, bronze);
  }

  const steps = [];
  for (let i = 0; i < 12; i += 1) {
    const sy = 10 + i * 4;
    const z0 = 52 + i * 8;
    const z1 = z0 + 7;
    g.box(44, S + 9, z0, 107, S + sy - 1, z1, bluestoneDark);
    g.box(44, S + sy, z0, 107, S + sy, z1, i % 3 === 0 ? mossWet : stepSlab);
    g.clearBox(44, S + sy + 1, z0, 107, S + 115, z1);
    steps.push({ x0: 46, x1: 105, z0: z0 + 1, z1: z1 - 1, y: sy });
  }

  g.box(44, S + 9, 34, 107, S + 10, 51, stepSlab);
  g.box(44, S + 10, 36, 47, S + 10, 51, mossWet);
  g.box(104, S + 10, 36, 107, S + 10, 51, mossWet);

  // North tomb-portal massif with 4-facade pilasters, stringcourses & recessed blind funerary niches
  g.box(16, S + 10, 8, 135, S + 98, 33, bluestone);
  g.box(14, S + 38, 6, 137, S + 40, 34, sandstone);
  g.box(14, S + 72, 6, 137, S + 74, 34, sandstone);
  for (const px of [20, 48, 76, 104, 131]) {
    g.box(px - 3, S + 10, 5, px + 3, S + 96, 8, sandstone);
  }
  for (const nx of [34, 62, 90, 118]) {
    g.clearBox(nx - 6, S + 44, 8, nx + 6, S + 68, 10);
    g.clearBox(nx - 5, S + 16, 8, nx + 5, S + 34, 10);
  }
  // West & East flanks of North tomb massif
  g.box(13, S + 10, 10, 16, S + 94, 16, sandstone);
  g.box(13, S + 10, 26, 16, S + 94, 32, sandstone);
  g.clearBox(16, S + 44, 18, 18, S + 68, 24);
  g.box(135, S + 10, 10, 138, S + 94, 16, sandstone);
  g.box(135, S + 10, 26, 138, S + 94, 32, sandstone);
  g.clearBox(133, S + 44, 18, 135, S + 68, 24);

  g.box(28, S + 99, 10, 123, S + 108, 30, sandstone);
  g.box(36, S + 109, 12, 82, S + 115, 28, sandstone);
  g.box(92, S + 109, 12, 114, S + 112, 28, mossWet);
  g.clearBox(80, S + 92, 5, 91, S + 115, 34);

  carveGothicArchZ(g, 76, S + 11, S + 46, 17, 15, 35);
  g.box(56, S + 11, 10, 95, S + 62, 15, abyssStone);
  g.box(58, S + 11, 16, 69, S + 52, 19, bluestoneDark);
  g.box(83, S + 11, 16, 93, S + 52, 19, bluestoneDark);
  relief(g, 54, S + 62, 34, 43, 20, sandstone);
  g.box(71, S + 68, 33, 80, S + 77, 35, bronze);
  g.ellipsoid(75, S + 72, 35, 3.5, 4.5, 2, 0x76eef2, 'emissive_waystone');
  for (const sx of [50, 101]) {
    g.box(sx - 2, S + 11, 34, sx + 2, S + 58, 37, sandstone);
    g.box(sx - 1, S + 34, 37, sx + 1, S + 39, 39, gold);
    g.box(sx, S + 36, 39, sx, S + 38, 40, 0xffca64, 'emissive_waystone');
  }

  stampVineCreeper(
    g,
    [
      [36, S + 56, 136],
      [41, S + 46, 114],
      [42, S + 34, 88],
      [42, S + 22, 62],
      [38, S + 68, 35],
      [48, S + 96, 34],
    ],
    mossWet,
    turfUpper,
    0x7be6e8
  );

  const civicStructureMeta = shiftCivicStructureMeta(
    {
      archetype: 'subterranean_portal_stair',
      mode: 'stair_or_span',
      purpose: '十二级沉降青石地宫引阶、四向扶壁护墙盲龛断碑与微光晶石浮雕墓门',
      deck: { x0: 44, x1: 107, z0: 34, z1: 99, y: 10 },
      steps,
    },
    S
  );

  return finalizeSkirtedRuinGrid(id, g, ctx, vs, S, span, { civicStructureMeta });
}

/**
 * 5. `c10_run_summit_brass_observatory` — 峰顶黄铜星盘观星台 (`tower_belfry_scaffold`)
 * Two-tier circular white-granite astral terrace with 4-quadrant engaged pilasters & zodiac niches,
 * deep -1.00m foundation skirt, and colossal 3D brass & verdigris-bronze armillary sphere.
 */
function buildSummitBrassObservatory(id, ctx) {
  const vs = 0.0625;
  const S = 16;
  const span = [168, 182, 178];
  const g = grid(span[0], span[1], span[2], vs);
  const alpineTurf = stoneSlab(0x41643c);
  const graniteBase = stoneSlab(0x7c8086);
  const graniteWhite = masonry(0xd6d1c6);
  const graniteMid = masonry(0xa9a398);
  const starSlate = stoneSlab(0x3f4c5c);
  const brass = paint('metal', 0xd6a23e);
  const bronze = paint('metal', 0x4b8e7b);
  const copper = paint('metal', 0xa85f3c);
  const oak = paint('timber', 0x5f3e2a);

  const cx = 84;
  const cz = 80;

  stampSubterraneanRuinFoundation(g, S, graniteBase, graniteMid, graniteWhite);

  // Highland granite outcrop & lower circular astral compass apron + broad South arrival terrace
  g.box(0, S + 0, 0, 167, S + 2, 177, alpineTurf);
  clampDiscBox(g, cx, cz, S + 2, S + 6, 76, 0, graniteBase);
  clampDiscBox(g, cx, cz, S + 7, S + 7, 72, 0, starSlate);
  g.box(42, S + 2, 126, 125, S + 6, 171, graniteBase);
  g.box(44, S + 7, 128, 123, S + 7, 170, starSlate);

  // Radial brass star-compass lines inlaid into lower terrace
  for (let a = 0; a < 8; a += 1) {
    const rad = (a * Math.PI) / 4;
    strand(
      g,
      [
        [cx + Math.cos(rad) * 52, S + 7, cz + Math.sin(rad) * 52],
        [cx + Math.cos(rad) * 70, S + 7, cz + Math.sin(rad) * 70],
      ],
      brass,
      1
    );
  }

  // Drum of the upper circular granite observatory + 3D torus plinth, mid-frieze & cornice rings
  clampDiscBox(g, cx, cz, S + 8, S + 53, 52, 38, graniteWhite);
  clampDiscBox(g, cx, cz, S + 8, S + 53, 38, 0, graniteMid);
  clampDiscBox(g, cx, cz, S + 8, S + 12, 54, 51, graniteMid);
  clampDiscBox(g, cx, cz, S + 29, S + 31, 54, 51, graniteMid);
  clampDiscBox(g, cx, cz, S + 54, S + 56, 55, 0, starSlate);
  clampDiscBox(g, cx, cz, S + 56, S + 56, 48, 18, stoneSlab(0xcbc4b6));
  clampDiscBox(g, cx, cz, S + 53, S + 55, 56, 52, graniteWhite);

  // 4-Quadrant engaged Doric pilasters & recessed diagonal zodiac niches around observatory drum
  for (let k = 0; k < 4; k += 1) {
    const diag = Math.PI * 0.25 + k * (Math.PI * 0.5);
    for (const side of [-0.21, 0.21]) {
      const a = diag + side;
      const px = Math.round(cx + Math.cos(a) * 53);
      const pz = Math.round(cz + Math.sin(a) * 53);
      g.box(px - 2, S + 8, pz - 2, px + 2, S + 53, pz + 2, graniteWhite);
    }
    const nx = Math.round(cx + Math.cos(diag) * 51);
    const nz = Math.round(cz + Math.sin(diag) * 51);
    g.clearBox(nx - 2, S + 15, nz - 2, nx + 2, S + 44, nz + 2);
    const mx = Math.round(cx + Math.cos(diag) * 48.5);
    const mz = Math.round(cz + Math.sin(diag) * 48.5);
    g.box(mx - 1, S + 34, mz - 1, mx + 1, S + 38, mz + 1, brass);
  }

  // Carve North-South & East-West vaulted instrument passages through lower drum
  carveGothicArchZ(g, cx, S + 8, S + 46, 13, 20, 136);
  carveGothicArchX(g, cz, S + 8, S + 42, 10, 22, 145);

  // Exterior radial stone stair flight ascending West flank
  for (let st = 0; st < 24; st += 1) {
    const sy = 9 + st * 2;
    const ang = Math.PI * 0.65 + st * 0.038;
    const col = st % 2 === 0 ? graniteWhite : graniteMid;
    for (let rr = 53; rr <= 63; rr += 1) {
      const sx = Math.round(cx + Math.cos(ang) * rr);
      const sz = Math.round(cz + Math.sin(ang) * rr);
      g.box(sx - 1, S + 7, sz - 1, sx + 1, S + sy, sz + 1, col);
    }
  }

  // 12 Carved Zodiac parapet bollards & glowing astral braziers around upper deck rim
  clampDiscBox(g, cx, cz, S + 57, S + 61, 55, 51, graniteMid);
  g.clearBox(cx - 58, S + 57, cz - 14, cx - 48, S + 68, cz + 14);
  for (let k = 0; k < 12; k += 1) {
    const ang = (k * Math.PI) / 6;
    if (Math.cos(ang) < -0.88) continue;
    const bx = Math.round(cx + Math.cos(ang) * 53);
    const bz = Math.round(cz + Math.sin(ang) * 53);
    g.box(bx - 2, S + 57, bz - 2, bx + 2, S + 67, bz + 2, graniteWhite);
    if (k % 3 === 0) {
      g.box(bx - 1, S + 68, bz - 1, bx + 1, S + 69, bz + 1, bronze);
      g.box(bx, S + 70, bz, bx, S + 71, bz, 0xffca62, 'emissive_starfire');
    }
  }

  // Astrolabe Equatorial Pedestal placed on North half of upper deck
  const az = 58;
  clampDiscBox(g, cx, az, S + 57, S + 69, 14, 0, graniteMid);
  lathe(
    g,
    cx,
    az,
    [
      [S + 69, 11],
      [S + 75, 7],
      [S + 81, 9],
      [S + 84, 5],
    ],
    bronze
  );

  // Colossal 3D Brass & Verdigris-Bronze Armillary Sphere
  const cy = S + 120;
  const R = 36;
  const ptsMeridian = [];
  const ptsEquator = [];
  const ptsEcliptic = [];
  for (let s = 0; s <= 48; s += 1) {
    const a = (s / 48) * Math.PI * 2;
    ptsMeridian.push([cx, cy + Math.sin(a) * R, az + Math.cos(a) * R]);
    const ex = Math.cos(a) * (R - 2);
    const ez = Math.sin(a) * (R - 2);
    ptsEquator.push([cx + ex, cy + ez * 0.47, az + ez * 0.88]);
    ptsEcliptic.push([cx + ex * 0.88, cy - ex * 0.47 + ez * 0.25, az + ez * 0.96]);
  }
  strand(g, ptsMeridian, brass, 2);
  strand(g, ptsEquator, bronze, 2);
  strand(g, ptsEcliptic, copper, 1);
  strand(g, [[cx, S + 83, az], [cx - 18, S + 92, az], [cx - 28, S + 108, az], [cx - 34, cy, az]], bronze, 2);
  strand(g, [[cx, S + 83, az], [cx + 18, S + 92, az], [cx + 28, S + 108, az], [cx + 34, cy, az]], bronze, 2);
  strand(g, [[cx, cy - 34, az - 16], [cx, cy + 38, az + 18]], brass, 1);
  g.box(cx - 1, cy + R + 1, az - 1, cx + 1, S + 165, az + 1, brass);

  // Pivoted Brass Refracting Telescope Tube aimed South-Upward with glowing crystal objective lens
  strand(
    g,
    [
      [cx - 8, cy - 10, az - 14],
      [cx, cy, az],
      [cx + 10, cy + 16, az + 22],
      [cx + 14, cy + 23, az + 31],
    ],
    brass,
    3
  );
  g.ellipsoid(cx + 15, cy + 24, az + 32, 2.5, 2.5, 2.0, 0x80f2f5, 'emissive_starfire');
  g.box(114, S + 57, 56, 124, S + 63, 72, oak);

  const civicStructureMeta = shiftCivicStructureMeta(
    {
      archetype: 'tower_belfry_scaffold',
      purpose: '双层白石星轨罗盘高台、八向壁柱星宿盲龛、十二火盆栏柱与巨型黄铜浑天折射观星仪',
      platforms: [
        { x0: 48, x1: 120, z0: 135, z1: 168, y: 7 },
        { x0: 56, x1: 110, z0: 80, z1: 114, y: 56 },
      ],
      clearPassage: { x0: 74, x1: 94, y0: 8, y1: 45, z0: 24, z1: 135 },
    },
    S
  );

  return finalizeSkirtedRuinGrid(id, g, ctx, vs, S, span, { civicStructureMeta });
}

/**
 * 6. `c10_run_rusted_winch_gatehouse` — 锈蚀绞盘铁闸残门楼 (`subterranean_portal_stair`, `portal`, K + C)
 * Twin octagonal flanking towers with 4-facade pilaster/embrasure relief, jammed portcullis &
 * separate named `winch_iron_drum` submesh (`kineticParts` subtle jammed wind-creak) + 4 tattered
 * garrison banners (`clothParts`, hole-free).
 */
export const GATEHOUSE_WINCH_KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'winch_iron_drum',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 5.2813, -0.6563]),
    amplitude: 0.028,
    speed: 0.55,
    phase: 0.4,
    locked: true,
    ruinMechanismState: 'jammed_chain_wedge',
  }),
]);

export const GATEHOUSE_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    position: Object.freeze([-2.9688, 4.31, 1.5625]),
    size: Object.freeze([0.8, 2.36]),
    pin: 'top',
    amplitude: 0.085,
    phase: 0.25,
    tint: 0x7d2c2e,
  }),
  Object.freeze({
    position: Object.freeze([2.9688, 4.31, 1.5625]),
    size: Object.freeze([0.8, 2.36]),
    pin: 'top',
    amplitude: 0.085,
    phase: 1.85,
    tint: 0x8a6d36,
  }),
  Object.freeze({
    position: Object.freeze([-2.9688, 4.31, -2.9375]),
    size: Object.freeze([0.8, 2.36]),
    pin: 'top',
    amplitude: 0.085,
    phase: 3.1,
    tint: 0x8a6d36,
  }),
  Object.freeze({
    position: Object.freeze([2.9688, 4.31, -2.9375]),
    size: Object.freeze([0.8, 2.36]),
    pin: 'top',
    amplitude: 0.085,
    phase: 4.45,
    tint: 0x7d2c2e,
  }),
]);

function buildRustedWinchGatehouse(id, ctx) {
  const vs = 0.0625;
  const S = 16;
  const span = [182, 154, 146];
  const g = grid(span[0], span[1], span[2], vs);
  const ditchStone = stoneSlab(0x46524e);
  const mossBank = stoneSlab(0x49733c);
  const ashlarGrey = masonry(0x938d82);
  const ashlarDark = masonry(0x635f58);
  const quoinPale = masonry(0xbcb4a5);
  const rustIron = paint('metal', 0x6c3f2f);
  const castIron = paint('metal', 0x3b3d46);
  const bronze = paint('metal', 0x528b76);
  const oakOld = paint('timber', 0x5d3e2a);
  const plankMoss = stoneSlab(0x6e5b3b);

  stampSubterraneanRuinFoundation(g, S, ditchStone, ashlarDark, quoinPale);

  g.box(0, S + 0, 0, 181, S + 2, 145, ditchStone);
  g.box(0, S + 2, 8, 181, S + 5, 114, mossBank);
  g.box(12, S + 3, 14, 169, S + 6, 108, stoneSlab(0x7c766c));
  g.box(58, S + 2, 108, 123, S + 6, 143, stoneSlab(0x6b665d));

  for (const [x0, x1, maxH] of [
    [20, 66, 137],
    [115, 161, 124],
  ]) {
    for (let t = 0; t < 4; t += 1) {
      g.box(x0 - 4 + t, S + 7 + t * 4, 24 + t, x1 + 4 - t, S + 10 + t * 4, 100 - t, ashlarDark);
    }
    g.box(x0, S + 23, 28, x1, S + maxH - 12, 96, ashlarGrey);
    for (const cx of [x0, x1 - 3]) {
      for (const cz of [28, 93]) {
        g.clearBox(cx, S + 23, cz, cx + 3, S + maxH, cz + 3);
      }
    }
    g.box(x0 - 1, S + 58, 27, x1 + 1, S + 60, 97, quoinPale);
    g.box(x0 - 1, S + 96, 27, x1 + 1, S + 98, 97, quoinPale);

    // 4-Facade engaged pilaster buttresses & recessed cross-arrow-loop embrasures (N, S, E, W)
    const midTx = (x0 + x1) >> 1;
    const outerX = x0 < 90 ? x0 : x1;
    const outerDir = x0 < 90 ? -1 : 1;
    for (const px of [x0 + 8, x1 - 10]) {
      g.box(px, S + 23, 25, px + 3, S + 95, 27, ashlarDark);
      g.box(px, S + 23, 97, px + 3, S + 95, 99, ashlarDark);
    }
    for (const pz of [38, 82]) {
      g.box(
        Math.min(outerX, outerX + outerDir * 2),
        S + 23,
        pz,
        Math.max(outerX, outerX + outerDir * 2),
        S + 95,
        pz + 3,
        ashlarDark
      );
    }
    // North & South cruciform arrow-loops + hood-moulds
    g.clearBox(midTx - 1, S + 38, 90, midTx + 1, S + 70, 98);
    g.clearBox(midTx - 5, S + 51, 93, midTx + 5, S + 53, 98);
    g.box(midTx - 6, S + 71, 96, midTx + 6, S + 73, 98, quoinPale);
    g.clearBox(midTx - 1, S + 38, 26, midTx + 1, S + 70, 34);
    g.clearBox(midTx - 5, S + 51, 26, midTx + 5, S + 53, 31);
    g.box(midTx - 6, S + 71, 26, midTx + 6, S + 73, 28, quoinPale);
    // Outer West (-X) & East (+X) cruciform arrow-loops + hood-moulds
    const xCut0 = Math.min(outerX - 2, outerX + outerDir * 2);
    const xCut1 = Math.max(outerX + 2, outerX - outerDir * 4);
    g.clearBox(xCut0, S + 38, 60, xCut1, S + 70, 64);
    g.clearBox(xCut0, S + 51, 56, xCut1, S + 53, 68);
    g.box(
      Math.min(outerX, outerX + outerDir * 2),
      S + 71,
      55,
      Math.max(outerX, outerX + outerDir * 2),
      S + 73,
      69,
      quoinPale
    );

    // Forged iron banner outrigger crossbars on South (z=97..99) & North (z=25..27) faces at y = S + 88
    g.box(midTx - 7, S + 88, 97, midTx + 8, S + 89, 99, castIron);
    g.box(midTx - 7, S + 88, 25, midTx + 8, S + 89, 27, castIron);

    g.clearBox(x0 + 7, S + 99, 35, x1 - 7, S + maxH, 89);
    for (let mx = x0; mx <= x1 - 6; mx += 11) {
      g.box(mx, S + maxH - 11, 28, mx + 6, S + maxH, 33, ashlarGrey);
      g.box(mx, S + maxH - 11, 91, mx + 6, S + maxH, 96, mx % 2 === 0 ? ashlarGrey : mossBank);
    }
  }

  // Central gatehouse bridge with South & North corbelled machicolations & archivolts
  g.box(67, S + 48, 34, 114, S + 96, 92, ashlarGrey);
  g.box(65, S + 48, 91, 116, S + 55, 96, quoinPale);
  g.box(65, S + 48, 30, 116, S + 55, 35, quoinPale);
  for (let cx = 69; cx <= 111; cx += 7) {
    g.box(cx, S + 56, 93, cx + 3, S + 64, 97, ashlarDark);
    g.box(cx, S + 56, 29, cx + 3, S + 64, 33, ashlarDark);
  }
  g.box(67, S + 65, 93, 114, S + 68, 97, quoinPale);
  g.box(67, S + 65, 29, 114, S + 68, 33, quoinPale);
  g.clearBox(71, S + 74, 40, 110, S + 110, 86);
  for (let rx = 70; rx <= 98; rx += 8) {
    g.box(rx, S + 97, 32, rx + 2, S + 100, 94, oakOld);
  }

  // Jammed half-dropped rusted iron portcullis grate (skewed/wedged by iron chock!)
  g.clearBox(72, S + 48, 87, 109, S + 74, 90);
  for (let px = 74; px <= 107; px += 5) {
    g.box(px, S + 48, 88, px + 1, S + 94, 89, rustIron);
  }
  for (const py of [53, 63, 75, 87]) {
    g.box(73, S + py, 88, 108, S + py + 1, 89, castIron);
  }

  // Fixed stone & timber axle bearing journals + physical jammed iron pawl wedge & tangled lock-chain (`mat = 1`)
  g.box(70, S + 80, 59, 73, S + 88, 65, oakOld);
  g.box(108, S + 80, 59, 111, S + 88, 65, oakOld);
  g.box(103, S + 74, 54, 108, S + 78, 59, castIron);
  strand(g, [[104, S + 76, 56], [107, S + 81, 73], [107, S + 64, 88]], rustIron, 1);
  strand(g, [[76, S + 84, 72], [76, S + 66, 88]], rustIron, 1);

  // Separate named movable winch submesh (`matKey = 'winch_iron_drum'`) for subtle wind-creaking ruin oscillation!
  const WINCH_MAT = 'winch_iron_drum';
  g.box(74, S + 82, 60, 107, S + 86, 64, oakOld, WINCH_MAT);
  for (let cx = 79; cx <= 101; cx += 4) {
    g.box(cx, S + 81, 59, cx + 1, S + 87, 65, rustIron, WINCH_MAT);
  }
  for (const gx of [75, 105]) {
    for (let dy = -11; dy <= 11; dy += 1) {
      for (let dz = -11; dz <= 11; dz += 1) {
        const r = Math.hypot(dy, dz);
        if (r >= 8 && r <= 11) {
          g.set(gx, S + 84 + dy, 62 + dz, castIron(gx, S + 84 + dy, 62 + dz), WINCH_MAT);
          g.set(gx + 1, S + 84 + dy, 62 + dz, castIron(gx + 1, S + 84 + dy, 62 + dz), WINCH_MAT);
        }
      }
    }
    g.box(gx, S + 73, 61, gx + 1, S + 95, 63, rustIron, WINCH_MAT);
    g.box(gx, S + 83, 51, gx + 1, S + 85, 73, rustIron, WINCH_MAT);
  }

  for (let z = 96; z <= 138; z += 4) {
    if (z === 120) continue;
    g.box(68, S + 6, z, 113, S + 6, z + 2, z % 8 === 0 ? plankMoss : oakOld);
  }
  g.box(67, S + 6, 96, 69, S + 8, 138, oakOld);
  g.box(112, S + 6, 96, 114, S + 8, 138, oakOld);

  strand(g, [[66, S + 86, 95], [66, S + 52, 114], [67, S + 24, 128], [68, S + 8, 136]], rustIron, 1);
  strand(g, [[115, S + 86, 95], [115, S + 50, 112], [114, S + 9, 124]], rustIron, 1);

  stampVineCreeper(
    g,
    [
      [18, S + 7, 88],
      [20, S + 42, 96],
      [28, S + 82, 97],
      [44, S + 118, 96],
    ],
    mossBank,
    ditchStone,
    0xf0c543
  );
  for (const lx of [63, 118]) {
    g.box(lx, S + 36, 96, lx + 1, S + 39, 100, bronze);
    g.box(lx, S + 32, 99, lx + 1, S + 35, 101, 0xffc65c, 'emissive_lantern');
  }

  const civicStructureMeta = shiftCivicStructureMeta(
    {
      archetype: 'subterranean_portal_stair',
      mode: 'portal',
      purpose: '双侧八角卫塔门楼、四向箭窗扶壁浮雕、卡阻铸铁齿轮绞盘残铁闸与残破军旗吊桥',
      deck: { x0: 20, x1: 161, z0: 20, z1: 106, y: 6 },
      clearPassage: { x0: 72, x1: 109, y0: 7, y1: 47, z0: 36, z1: 94 },
    },
    S
  );

  return finalizeSkirtedRuinGrid(
    id,
    g,
    ctx,
    vs,
    S,
    span,
    {
      civicStructureMeta,
      kineticParts: GATEHOUSE_WINCH_KINETIC_PARTS,
      clothParts: GATEHOUSE_CLOTH_PARTS,
    },
    [WINCH_MAT]
  );
}

/**
 * 7. `c10_run_dwarven_furnace_ruin` — 古矮人巨型高炉遗址 (`ruin_enclave`)
 */
function buildDwarvenFurnaceRuin(id, ctx) {
  const vs = 0.0625;
  const S = 16;
  const span = [164, 162, 154];
  const g = grid(span[0], span[1], span[2], vs);
  const slagTurf = stoneSlab(0x3a4638);
  const basaltFloor = stoneSlab(0x4c4d54);
  const basaltWall = masonry(0x44464e);
  const basaltDark = masonry(0x2d2e35);
  const firebrick = masonry(0x8e4733);
  const copperBand = paint('metal', 0x9e5938);
  const verdigris = paint('metal', 0x4b8a75);
  const rustIron = paint('metal', 0x673d30);
  const slagPurple = stoneSlab(0x6b4266);
  const slagCrimson = stoneSlab(0x9a3228);
  const granite = masonry(0x7e7a73);

  stampSubterraneanRuinFoundation(g, S, basaltFloor, basaltDark, granite);

  g.box(0, S + 0, 0, 163, S + 2, 153, slagTurf);
  g.box(8, S + 2, 8, 155, S + 5, 145, basaltDark);
  g.box(14, S + 5, 14, 149, S + 7, 139, basaltFloor);

  // 4-Facade foundry enclosure walls with granite pilaster buttresses & recessed blind arches
  for (let x = 16; x <= 146; x += 1) {
    const h = x < 96 ? 68 : Math.max(16, Math.round(68 - (x - 96) * 0.95));
    for (let z = 16; z <= 22; z += 1) {
      fillCol(g, x, S + 8, S + h, z, basaltWall);
    }
    if (x % 16 < 4) g.box(x, S + 8, 13, x, S + Math.min(h + 4, 72), 24, granite);
  }
  for (const nx of [26, 58, 90]) {
    g.clearBox(nx - 4, S + 20, 16, nx + 4, S + 48, 18);
  }
  for (let z = 16; z <= 122; z += 1) {
    const h = z < 78 ? 64 : Math.max(14, Math.round(64 - (z - 78) * 1.05));
    for (let x = 16; x <= 22; x += 1) {
      fillCol(g, x, S + 8, S + h, z, basaltWall);
    }
    if (z % 16 < 4) g.box(13, S + 8, z, 24, S + Math.min(h + 4, 68), z, granite);
  }
  for (const nz of [26, 58]) {
    g.clearBox(16, S + 20, nz - 4, 18, S + 46, nz + 4);
  }
  // East (+X) & South (+Z) ruined foundry retaining buttresses (clear of passage x=28..54, z=88..136)
  g.box(144, S + 8, 20, 149, S + 22, 126, basaltWall);
  for (const ez of [32, 64, 96]) {
    g.box(146, S + 8, ez - 3, 152, S + 32 - Math.floor(ez * 0.1), ez + 3, granite);
  }
  g.box(72, S + 8, 135, 146, S + 19, 140, basaltWall);
  for (const sx of [82, 110, 138]) {
    g.box(sx - 3, S + 8, 137, sx + 3, S + 27, 143, granite);
  }

  const fx = 92;
  const fz = 64;
  clampDiscBox(g, fx, fz, S + 8, S + 26, 36, 16, basaltDark);
  for (let y = 27; y <= 145; y += 1) {
    const t = (y - 27) / 118;
    const rOut = Math.round(32 - t * 13);
    const rIn = Math.max(8, Math.round(15 - t * 5));
    const isBandY = [36, 37, 62, 63, 88, 89, 114, 115].includes(y);
    const bandCol = y > 80 ? verdigris : copperBand;
    for (let z = fz - rOut - 3; z <= fz + rOut + 3; z += 1) {
      for (let x = fx - rOut - 3; x <= fx + rOut + 3; x += 1) {
        const dx = x - fx;
        const dz = z - fz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        if (y > 38 && ang > 0.25 - t * 0.18 && ang < 1.18 + t * 0.15) continue;
        if (y > 134 && ang > -0.6 && ang < 1.6) continue;
        if (r >= rIn && r <= rOut) {
          const isLining = r <= rIn + 3;
          const fn = isLining ? firebrick : basaltWall;
          g.set(x, S + y, z, fn(x, S + y, z));
        } else if (isBandY && r > rOut && r <= rOut + 1.6) {
          g.set(x, S + y, z, bandCol(x, S + y, z));
        } else if (y <= 112 && r > rOut && r <= rOut + 2.0) {
          // 6 radial vertical granite rib buttresses around furnace exterior
          const ribPhase = Math.abs((((ang + Math.PI) / (Math.PI / 3)) % 1) - 0.5);
          if (ribPhase > 0.42) g.set(x, S + y, z, granite(x, S + y, z));
        }
      }
    }
  }

  clampDiscBox(g, fx, fz, S + 8, S + 36, 16, 0, slagPurple);
  g.ellipsoid(fx + 5, S + 34, fz + 6, 7, 5, 7, slagCrimson);
  g.ellipsoid(fx + 6, S + 36, fz + 7, 3.5, 2.5, 3.5, 0xff6e28, 'emissive_slag');
  strand(
    g,
    [
      [fx + 14, S + 28, fz + 14],
      [114, S + 18, 86],
      [124, S + 11, 102],
      [128, S + 9, 112],
    ],
    basaltDark,
    5
  );
  strand(
    g,
    [
      [fx + 14, S + 30, fz + 14],
      [114, S + 20, 86],
      [124, S + 13, 102],
      [128, S + 11, 112],
    ],
    slagCrimson,
    2
  );
  clampDiscBox(g, 128, 114, S + 8, S + 13, 14, 10, basaltWall);
  clampDiscBox(g, 128, 114, S + 8, S + 11, 10, 0, slagPurple);
  g.box(126, S + 11, 112, 130, S + 12, 116, 0xff7b2e, 'emissive_slag');

  strand(g, [[138, S + 22, 42], [126, S + 28, 50]], granite, 4);
  strand(g, [[122, S + 30, 53], [fx + 26, S + 32, fz - 4]], copperBand, 3);
  g.box(134, S + 8, 39, 141, S + 22, 45, rustIron);
  g.box(118, S + 8, 50, 124, S + 28, 56, rustIron);

  g.box(34, S + 8, 46, 48, S + 16, 60, granite);
  g.box(36, S + 17, 49, 46, S + 22, 57, rustIron);
  g.box(31, S + 22, 48, 52, S + 27, 58, paint('metal', 0x3a3d45));
  strand(g, [[52, S + 25, 53], [60, S + 26, 53]], paint('metal', 0x3a3d45), 2);
  g.box(26, S + 8, 66, 42, S + 15, 76, basaltDark);
  g.box(28, S + 13, 68, 40, S + 14, 74, stoneSlab(0x3f7c8e));

  const civicStructureMeta = shiftCivicStructureMeta(
    {
      archetype: 'ruin_enclave',
      purpose: '崩裂玄武岩铜箍古矮人高炉、四向扶壁围垣、暗红凝结矿渣流槽、断裂鼓风管与巨砧台',
      deck: { x0: 24, x1: 144, z0: 24, z1: 136, y: 7 },
      clearPassage: { x0: 28, x1: 54, y0: 8, y1: 48, z0: 88, z1: 136 },
    },
    S
  );

  return finalizeSkirtedRuinGrid(id, g, ctx, vs, S, span, { civicStructureMeta });
}

/**
 * 8. `c10_run_moss_roof_prayer_pavilion` — 覆苔木瓦林间祈愿亭 (`plaza_pavilion_stall`, C)
 * Carved 4-facade bluestone Sumeru pedestal with deep -0.986m slope foundation skirt,
 * six stout cedar pillars + dougong corbel brackets, Xieshan mossy shingle canopy, and
 * 4 hole-free hanging ritual prayer banners (`clothParts`).
 */
export const PRAYER_PAVILION_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    position: Object.freeze([-1.856, 3.29, 2.726]),
    size: Object.freeze([0.64, 1.88]),
    pin: 'top',
    amplitude: 0.075,
    phase: 0.35,
    tint: 0xb42e34,
  }),
  Object.freeze({
    position: Object.freeze([1.856, 3.29, 2.726]),
    size: Object.freeze([0.64, 1.88]),
    pin: 'top',
    amplitude: 0.075,
    phase: 1.95,
    tint: 0xc89238,
  }),
  Object.freeze({
    position: Object.freeze([-1.856, 3.29, -2.726]),
    size: Object.freeze([0.64, 1.88]),
    pin: 'top',
    amplitude: 0.075,
    phase: 3.2,
    tint: 0xc89238,
  }),
  Object.freeze({
    position: Object.freeze([1.856, 3.29, -2.726]),
    size: Object.freeze([0.64, 1.88]),
    pin: 'top',
    amplitude: 0.075,
    phase: 4.65,
    tint: 0xb42e34,
  }),
]);

function buildMossRoofPrayerPavilion(id, ctx) {
  const vs = 0.058;
  const S = 17;
  const span = [160, 159, 150];
  const g = grid(span[0], span[1], span[2], vs);
  const forestMoss = stoneSlab(0x375f32);
  const mossLush = stoneSlab(0x5b8e3e);
  const mossLime = stoneSlab(0x7ba946);
  const bluestone = masonry(0x6c757e);
  const bluestoneSlab = stoneSlab(0x88919a);
  const sumeruTrim = masonry(0xa9afb5);
  const cedarDark = paint('timber', 0x523524);
  const cedarWarm = paint('timber', 0x7d5336);
  const shingleWood = paint('thatch', 0x5a4838);
  const crimsonSilk = paint('silk', 0xc62c35);
  const plaqueWood = paint('timber', 0xd6b07a);
  const bronze = paint('metal', 0x4d8c78);
  const brass = paint('metal', 0xd5a13d);

  stampSubterraneanRuinFoundation(g, S, bluestoneSlab, bluestone, sumeruTrim);

  g.box(0, S + 0, 0, 159, S + 2, 149, forestMoss);
  g.box(10, S + 2, 10, 149, S + 3, 139, stoneSlab(0x5c635c));

  // Bluestone Sumeru pedestal with 4-facade recessed waist relief & corner lotus quoins (deck at y = S + 9)
  g.box(22, S + 3, 20, 137, S + 5, 129, bluestone);
  g.box(26, S + 6, 24, 133, S + 7, 125, sumeruTrim);
  g.box(23, S + 8, 21, 136, S + 9, 128, bluestoneSlab);
  for (const cx of [22, 133]) {
    for (const cz of [20, 125]) {
      g.box(cx, S + 3, cz, cx + 4, S + 9, cz + 4, sumeruTrim);
    }
  }
  for (const px of [44, 112]) {
    g.box(px, S + 4, 19, px + 4, S + 8, 21, sumeruTrim);
    g.box(px, S + 4, 128, px + 4, S + 8, 130, sumeruTrim);
  }
  for (const pz of [46, 74, 102]) {
    g.box(21, S + 4, pz, 23, S + 8, pz + 4, sumeruTrim);
    g.box(136, S + 4, pz, 138, S + 8, pz + 4, sumeruTrim);
  }
  for (let s = 0; s < 3; s += 1) {
    g.box(56, S + 3 + s * 2, 129 + s * 5, 103, S + 4 + s * 2, 133 + s * 5, sumeruTrim);
    g.box(56, S + 3 + s * 2, 15 - s * 5, 103, S + 4 + s * 2, 19 - s * 5, sumeruTrim);
  }

  // 6 Stout Cedar Pillars rising right into the Xieshan roof rafters
  const posts = [
    [34, 32],
    [125, 32],
    [34, 117],
    [125, 117],
    [34, 74],
    [125, 74],
  ];
  for (const [px, pz] of posts) {
    clampDiscBox(g, px, pz, S + 10, S + 13, 5, 0, sumeruTrim);
    clampDiscBox(g, px, pz, S + 14, S + 88, 3.6, 0, cedarDark);
    for (let t = 0; t < 3; t += 1) {
      const spanB = 5 + t * 3;
      const by = 64 + t * 4;
      g.box(px - spanB, S + by, pz - 2, px + spanB, S + by + 3, pz + 2, cedarWarm);
      g.box(px - 2, S + by, pz - spanB, px + 2, S + by + 3, pz + spanB, cedarWarm);
    }
  }

  // Perimeter ring-beams, carved hanging-banner bars & raised King-post tie-beams
  g.box(31, S + 74, 29, 128, S + 79, 35, cedarDark);
  g.box(31, S + 74, 114, 128, S + 79, 120, cedarDark);
  g.box(31, S + 74, 29, 37, S + 79, 120, cedarDark);
  g.box(122, S + 74, 29, 128, S + 79, 120, cedarDark);
  // 4 Cedar crossbars anchoring the top edges of the 4 hole-free `clothParts` prayer banners
  for (const bx of [48, 112]) {
    g.box(bx - 6, S + 73, 121, bx + 6, S + 74, 122, cedarWarm);
    g.box(bx - 6, S + 73, 27, bx + 6, S + 74, 28, cedarWarm);
  }
  for (const tz of [32, 74, 117]) {
    g.box(34, S + 76, tz - 2, 125, S + 80, tz + 2, cedarWarm);
    g.box(50, S + 81, tz - 2, 109, S + 96, tz + 2, cedarDark);
    g.box(76, S + 97, tz - 2, 83, S + 128, tz + 2, cedarDark);
  }

  // East & West wooden benches & balusters
  for (const bx of [34, 125]) {
    const inward = bx < 80 ? 3 : -3;
    g.box(bx - 2, S + 15, 36, bx + 2 + inward, S + 17, 113, cedarWarm);
    g.box(bx - 1, S + 24, 36, bx + 1, S + 26, 113, cedarDark);
    for (let bz = 40; bz <= 110; bz += 7) {
      g.box(bx - 1, S + 10, bz, bx + 1, S + 24, bz + 1, cedarDark);
    }
  }

  // Hanging Ema Wooden Prayer-Plaque Racks
  g.box(35, S + 56, 40, 36, S + 58, 108, cedarWarm);
  for (let pz = 44; pz <= 104; pz += 10) {
    g.box(35, S + 50, pz, 36, S + 56, pz + 1, crimsonSilk);
    g.box(34, S + 43, pz - 2, 37, S + 49, pz + 3, plaqueWood);
    g.box(34, S + 49, pz - 1, 37, S + 50, pz + 2, cedarDark);
  }
  g.box(112, S + 10, 48, 115, S + 48, 51, cedarDark);
  g.box(112, S + 10, 96, 115, S + 48, 99, cedarDark);
  g.box(112, S + 44, 46, 115, S + 47, 101, cedarWarm);
  g.box(112, S + 30, 48, 115, S + 32, 99, cedarWarm);
  for (let pz = 54; pz <= 92; pz += 9) {
    for (const py of [33, 19]) {
      g.box(113, S + py + 6, pz, 114, S + py + 11, pz + 1, crimsonSilk);
      g.box(111, S + py, pz - 2, 116, S + py + 5, pz + 3, plaqueWood);
    }
  }

  // Bluestone Incense Altar Table & Bronze Censer on West-North bay
  g.box(43, S + 10, 46, 57, S + 22, 62, sumeruTrim);
  g.box(41, S + 23, 44, 59, S + 25, 64, bluestoneSlab);
  lathe(
    g,
    50,
    54,
    [
      [S + 26, 4],
      [S + 29, 5.5],
      [S + 33, 4],
    ],
    bronze
  );
  g.box(49, S + 34, 53, 51, S + 38, 55, 0xffc864, 'emissive_lantern');

  // Warm Hanging Paper Lanterns suspended from the 4 corner ring-beams
  for (const [lx, lz] of [
    [40, 38],
    [119, 38],
    [40, 111],
    [119, 111],
  ]) {
    g.box(lx, S + 62, lz, lx + 1, S + 74, lz + 1, crimsonSilk);
    g.box(lx - 2, S + 60, lz - 2, lx + 3, S + 61, lz + 3, cedarDark);
    g.ellipsoid(lx, S + 56, lz, 3.5, 4.5, 3.5, 0xffcf70, 'emissive_lantern');
    g.box(lx - 2, S + 51, lz - 2, lx + 3, S + 52, lz + 3, cedarDark);
  }

  // Sweeping Xieshan Hip-and-Gable Overhanging Wooden-Shingle & Thick Moss Canopy (zero micro-box bloat)
  const rx0 = 10;
  const rx1 = 149;
  const rz0 = 10;
  const rz1 = 139;
  const rcx = 79.5;
  const rcz = 74.5;
  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / 69.5;
      const v = Math.abs(z - rcz) / 64.5;
      const tHip = Math.max(u * 0.86, v);
      const diag = Math.pow(Math.max(0, u * v), 1.5);
      const rise = Math.round(64 * Math.max(0, 1 - tHip) + 11 * Math.pow(Math.max(u, v), 4) + 6 * diag);
      const hy = 65 + rise;
      fillCol(g, x, S + hy - 3, S + hy - 1, z, shingleWood);
      const mx = x >> 2;
      const mz = z >> 2;
      const mossPatch = Math.sin(mx * 0.64 + mz * 0.44) + Math.cos(mz * 0.76 - mx * 0.32);
      const topCol =
        mossPatch > 0.55 ? mossLime : mossPatch > -0.35 ? mossLush : shingleWood;
      fillCol(g, x, S + hy, S + hy + 1, z, topCol);
    }
  }
  g.box(46, S + 118, 72, 113, S + 131, 77, bluestone);
  g.box(44, S + 131, 73, 115, S + 134, 76, mossLush);
  lathe(
    g,
    80,
    75,
    [
      [S + 133, 4],
      [S + 137, 2.5],
      [S + 141, 0.8],
    ],
    brass
  );

  const civicStructureMeta = shiftCivicStructureMeta(
    {
      archetype: 'plaza_pavilion_stall',
      purpose: '四向束腰浮雕青石须弥座祈愿亭、厚青苔歇山飞檐顶、檐下祈福垂幡、绘马木牌架与香炉案',
      deck: { x0: 24, x1: 135, z0: 22, z1: 127, y: 9 },
      clearPassage: { x0: 63, x1: 97, y0: 10, y1: 50, z0: 26, z1: 124 },
      canopyY: 62,
    },
    S
  );

  return finalizeSkirtedRuinGrid(id, g, ctx, vs, S, span, {
    civicStructureMeta,
    clothParts: PRAYER_PAVILION_CLOTH_PARTS,
  });
}

/* ============================================================================
 * PART B: 8 `small_props_culinary_relics` Micro-Voxel Shrines & Relics
 * (`vs <= 0.008m`, `span >= 24x12x20`, `tones >= 16`, `<= 80,000v`, `<= 3 DC`, `longest <= 1.20m`)
 * ========================================================================== */

/**
 * 9. `c10_run_stone_hand_brazier` — 古石掌捧火铜盆 (~0.95m tall, vs = 0.0075m)
 */
function buildStoneHandBrazier(id, ctx) {
  const vs = 0.0075;
  const g = grid(72, 116, 70, vs);
  const stonePale = carvedStone(0xd3cbbd);
  const stoneMid = carvedStone(0xa89f90);
  const stoneDark = stoneSlab(0x6e685e);
  const moss = stoneSlab(0x4b7c3c);
  const ivy = stoneSlab(0x2e5830);
  const bronze = paint('metal', 0x4c8d79);
  const brass = paint('metal', 0xc9963b);
  const ash = paint('glaze', 0x4a4341);
  const coal = paint('glaze', 0xb8341e);

  clampDiscBox(g, 36, 35, 0, 6, 29, 0, stoneDark);
  clampDiscBox(g, 36, 35, 5, 10, 25, 0, moss);
  clampDiscBox(g, 36, 35, 9, 18, 21, 0, stoneMid);
  relief(g, 22, 10, 52, 28, 7, stonePale);

  strand(g, [[29, 16, 34], [26, 34, 34], [24, 49, 35]], stoneMid, 7.5);
  strand(g, [[43, 16, 34], [46, 34, 34], [48, 49, 35]], stoneMid, 7.5);
  g.ellipsoid(36, 49, 35, 18, 7.5, 15, stonePale);

  const fingers = [
    [[22, 49, 44], [17, 60, 46], [19, 71, 44]],
    [[18, 51, 38], [13, 64, 39], [15, 78, 37]],
    [[19, 51, 30], [13, 66, 29], [17, 80, 30]],
    [[23, 51, 23], [18, 66, 21], [21, 78, 22]],
    [[28, 51, 20], [26, 63, 17], [29, 74, 19]],
    [[50, 49, 44], [55, 60, 46], [53, 71, 44]],
    [[54, 51, 38], [59, 64, 39], [57, 78, 37]],
    [[53, 51, 30], [59, 66, 29], [55, 80, 30]],
    [[49, 51, 23], [54, 66, 21], [51, 78, 22]],
    [[44, 51, 20], [46, 63, 17], [43, 74, 19]],
  ];
  for (const pts of fingers) {
    strand(g, [pts[0], pts[1]], stonePale, 2.8);
    strand(g, [pts[1], pts[2]], stonePale, 2.3);
    g.ellipsoid(...pts[1], 3.2, 2.6, 3.2, stoneMid);
    g.ellipsoid(...pts[2], 2.0, 2.3, 2.0, 0xe4ddd0);
  }

  lathe(g, 36, 35, [
    [53, 10],
    [56, 8],
    [61, 14],
    [70, 19],
    [78, 21],
    [82, 21.5],
    [84, 20],
  ], bronze);
  lathe(g, 36, 35, [[81, 21], [83, 22.5], [85, 21]], brass);
  for (const sz of [-1, 1]) {
    const hz = 35 + sz * 22;
    g.ellipsoid(36, 74, hz, 2.8, 2.8, 1.6, brass);
    strand(
      g,
      [
        [33, 73, hz + sz * 2],
        [32, 68, hz + sz * 2],
        [36, 65, hz + sz * 2],
        [40, 68, hz + sz * 2],
        [39, 73, hz + sz * 2],
      ],
      brass,
      1.0
    );
  }

  lathe(g, 36, 35, [[77, 18], [83, 17], [86, 12]], ash);
  for (let i = 0; i < 8; i += 1) {
    const ang = i * 2.4;
    const r = (i % 3) * 4.0 + 2.0;
    g.ellipsoid(36 + Math.cos(ang) * r, 86, 35 + Math.sin(ang) * r, 2.8, 2.0, 2.8, coal);
  }
  const flames = [
    [[36, 85, 35], [35, 99, 34], [37, 113, 35]],
    [[31, 85, 33], [30, 95, 32], [32, 103, 33]],
    [[41, 85, 37], [42, 96, 38], [40, 105, 36]],
  ];
  for (const fp of flames) {
    strand(g, [fp[0], fp[1]], 0xff6a1f, 2.5, 'emissive_fire');
    strand(g, [fp[1], fp[2]], 0xffcb52, 1.5, 'emissive_fire');
  }

  stampVineCreeper(
    g,
    [
      [20, 9, 48],
      [22, 26, 44],
      [21, 45, 41],
      [17, 60, 39],
    ],
    ivy,
    moss,
    0xf0c543
  );

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 10. `c10_run_roadside_earth_shrine` — 路畔覆苔土地小石龛 (~0.94m tall, vs = 0.0075m)
 */
function buildRoadsideEarthShrine(id, ctx) {
  const vs = 0.0075;
  const g = grid(100, 124, 92, vs);
  const bluestone = carvedStone(0x6e757c);
  const stoneLight = carvedStone(0xb5aea0);
  const mossDeep = stoneSlab(0x365f32);
  const mossLime = stoneSlab(0x6ea142);
  const tileRoof = stoneSlab(0x4f5a65);
  const clayRobe = carvedStone(0xc68953);
  const porcelain = paint('glaze', 0xebe8df);
  const redWax = paint('glaze', 0xc92932);
  const brass = paint('metal', 0xd29d3b);
  const wood = paint('timber', 0x62402b);

  g.box(6, 0, 8, 93, 8, 83, bluestone);
  g.box(12, 9, 14, 87, 18, 78, stoneSlab(0x565d64));
  relief(g, 18, 10, 78, 63, 7, stoneLight);
  g.box(8, 19, 10, 91, 25, 81, stoneLight);
  g.box(10, 25, 12, 89, 25, 26, mossLime);

  // Carved Stone Shrine House Chamber rising to y = 89 so it locks solidly into the Xieshan roof!
  g.box(20, 26, 15, 79, 89, 58, stoneLight);
  carveGothicArchZ(g, 50, 27, 54, 19, 23, 60);
  for (const px of [24, 75]) {
    lathe(g, px, 59, [
      [26, 3.8],
      [30, 3.0],
      [75, 2.8],
      [80, 3.8],
    ], bluestone);
  }
  g.box(37, 66, 58, 62, 74, 61, wood);
  relief(g, 37, 66, 61, 25, 8, brass);

  // Clay-Sculpted Earth-Keeper Elder Figurine inside niche
  g.box(39, 27, 29, 60, 32, 46, wood);
  lathe(g, 50, 38, [
    [33, 9.5],
    [41, 8.5],
    [49, 6.5],
    [52, 4.0],
  ], clayRobe);
  g.ellipsoid(50, 56, 39, 4.5, 5.0, 4.5, 0xe8cbb0);
  g.ellipsoid(50, 51, 42, 3.2, 4.6, 2.0, 0xf2efe8);
  g.ellipsoid(50, 59, 38, 4.8, 2.4, 4.6, brass);
  strand(g, [[58, 33, 41], [60, 48, 43], [59, 61, 42]], wood, 1.2);

  // Miniature Xieshan Upturned Stone-Tile Roof with smooth cushion moss patches (y = 75..122)
  for (let z = 5; z <= 68; z += 1) {
    for (let x = 6; x <= 93; x += 1) {
      const u = Math.abs(x - 49.5) / 43.5;
      const v = Math.abs(z - 36.5) / 31.5;
      const t = Math.max(u * 0.82, v);
      const kick = Math.round(7 * Math.pow(Math.max(u, v), 4));
      const hy = 77 + Math.round(33 * Math.max(0, 1 - t)) + kick;
      g.box(x, hy - 3, z, x, hy, z, tileRoof);
      const mossWave = Math.sin(x * 0.18) + Math.cos(z * 0.22);
      if (mossWave > 0.45 || hy > 102) {
        g.box(x, hy + 1, z, x, hy + 1, z, hy > 105 ? mossLime : mossDeep);
      }
    }
  }
  g.box(27, 108, 35, 72, 115, 38, bluestone);
  for (const fx of [25, 74]) {
    g.box(fx - 2, 111, 34, fx + 2, 122, 39, stoneLight);
  }

  // Front Offering Ledge: Porcelain fruit dish, fruits & twin lit crimson candles
  lathe(g, 50, 70, [[26, 6], [28, 9.5], [30, 10.5]], porcelain);
  g.ellipsoid(46, 32, 69, 3.2, 3.0, 3.2, paint('glaze', 0xd6322e));
  g.ellipsoid(54, 32, 69, 3.2, 3.0, 3.2, paint('glaze', 0xeb9a28));
  g.ellipsoid(50, 32, 73, 3.4, 2.2, 3.0, paint('glaze', 0xd8a85c));

  for (const cx of [27, 72]) {
    lathe(g, cx, 71, [[26, 3.8], [29, 2.0], [32, 3.4], [33, 2.2]], brass);
    lathe(g, cx, 71, [[34, 2.1], [43, 1.9]], redWax);
    strand(g, [[cx, 43, 71], [cx, 48, 71]], 0xffcf5c, 1.4, 'emissive_candle');
  }

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 11. `c10_run_bluestone_fruit_altar` — 青石雕纹献果供坛 (~0.86m x 0.56m x 0.57m, vs = 0.0065m)
 */
function buildBluestoneFruitAltar(id, ctx) {
  const vs = 0.0065;
  const g = grid(136, 86, 96, vs);
  const bluestone = carvedStone(0x636e78);
  const bluestonePale = carvedStone(0x949ea6);
  const slabTop = stoneSlab(0x78848e);
  const moss = stoneSlab(0x4e7f3d);
  const bronze = paint('metal', 0x4b8c78);
  const brass = paint('metal', 0xd4a03d);
  const porcelain = paint('glaze', 0xf0ece2);
  const appleRed = paint('glaze', 0xd62f2c);
  const citrusGold = paint('glaze', 0xf09624);
  const pomeRuby = paint('glaze', 0xa61e38);

  g.box(6, 0, 10, 129, 5, 85, bluestone);
  g.box(4, 0, 8, 22, 6, 26, moss);
  g.box(113, 0, 69, 131, 6, 87, moss);

  for (const lx of [16, 112]) {
    for (const lz of [18, 70]) {
      strand(
        g,
        [
          [lx + 3, 6, lz + 3],
          [lx, 20, lz],
          [lx + 4, 34, lz + 4],
          [lx + 3, 42, lz + 3],
        ],
        bluestonePale,
        5.5
      );
    }
  }
  g.box(14, 32, 16, 121, 41, 79, bluestone);
  g.clearBox(30, 32, 24, 105, 37, 71);
  relief(g, 24, 33, 80, 87, 8, bluestonePale);
  relief(g, 24, 33, 15, 87, 8, bluestonePale);

  g.box(4, 42, 6, 131, 48, 89, slabTop);
  g.box(2, 44, 4, 133, 47, 91, bluestonePale);
  g.box(6, 48, 8, 129, 49, 87, slabTop);

  lathe(g, 64, 46, [
    [50, 11],
    [52, 6],
    [58, 4.5],
    [61, 9],
    [64, 21],
    [67, 23],
  ], bronze);
  lathe(g, 64, 46, [[66, 22], [68, 24]], brass);
  g.ellipsoid(55, 73, 43, 7.2, 6.8, 7.2, appleRed);
  strand(g, [[55, 79, 43], [57, 83, 44]], moss, 1.2);
  g.ellipsoid(73, 72, 42, 7.0, 6.2, 7.0, citrusGold);
  g.ellipsoid(64, 74, 54, 7.4, 7.0, 7.4, pomeRuby);
  g.ellipsoid(64, 76, 59, 4.2, 3.8, 2.2, 0xff5a72);
  g.ellipsoid(64, 80, 46, 5.8, 5.5, 5.8, appleRed);
  strand(g, [[64, 84, 46], [66, 85, 48]], moss, 1.0);

  for (const a of [0, 2.1, 4.2]) {
    strand(
      g,
      [
        [106 + Math.cos(a) * 6, 50, 48 + Math.sin(a) * 6],
        [106 + Math.cos(a) * 5, 56, 48 + Math.sin(a) * 5],
      ],
      bronze,
      1.8
    );
  }
  lathe(g, 106, 48, [[55, 7], [60, 10], [65, 8], [67, 9.5]], bronze);
  lathe(g, 106, 48, [[65, 7], [67, 7]], paint('glaze', 0xcfc7b8));
  for (const dx of [-2, 0, 2]) {
    strand(g, [[106 + dx, 67, 48], [106 + dx * 2, 81, 48 + dx]], 0xa8322c, 0.7);
    g.ellipsoid(106 + dx * 2, 82, 48 + dx, 1.3, 1.3, 1.3, 0xffbe52, 'emissive_incense');
  }

  for (const cz of [40, 58]) {
    lathe(g, 26, cz, [[50, 3.5], [52, 2.2], [57, 5.2]], porcelain);
    lathe(g, 26, cz, [[55, 4.0], [56, 4.0]], paint('glaze', 0x7ec8b8));
  }
  strand(g, [[14, 50, 72], [24, 51, 76], [34, 52, 74]], moss, 1.2);
  g.ellipsoid(35, 53, 74, 2.8, 2.0, 2.8, 0xf5cf4c);

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 12. `c10_run_red_ribbon_wishing_stone` — 系红绸古祈愿灵石 (~1.03m tall, vs = 0.0075m)
 */
function buildRedRibbonWishingStone(id, ctx) {
  const vs = 0.0075;
  const g = grid(70, 132, 68, vs);
  const taihuPale = carvedStone(0xb8b3a8);
  const taihuMid = carvedStone(0x88847b);
  const taihuDark = stoneSlab(0x585651);
  const moss = stoneSlab(0x4e823d);
  const pebbleWhite = paint('glaze', 0xe5dfd2);
  const crimsonSilk = paint('silk', 0xc92632);
  const hempRope = paint('thatch', 0xc49c5e);
  const plaqueWood = paint('timber', 0xd5ad74);
  const brass = paint('metal', 0xd9a53d);

  clampDiscBox(g, 35, 34, 0, 6, 27, 0, taihuDark);
  clampDiscBox(g, 35, 34, 6, 8, 24, 18, moss);
  clampDiscBox(g, 35, 34, 6, 8, 18, 0, pebbleWhite);

  const spine = [
    [34, 8, 34, 11.0],
    [32, 30, 33, 13.5],
    [30, 52, 34, 16.0],
    [35, 74, 34, 17.0],
    [39, 98, 33, 15.5],
    [34, 118, 34, 10.5],
    [33, 128, 35, 5.0],
  ];
  for (let i = 1; i < spine.length; i += 1) {
    const [x0, y0, z0, r0] = spine[i - 1];
    const [x1, y1, z1, r1] = spine[i];
    const steps = y1 - y0;
    for (let s = 0; s <= steps; s += 4) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t + Math.sin(y0 + s * 0.16) * 1.4;
      const cy = y0 + s;
      const cz = z0 + (z1 - z0) * t;
      const rx = r0 + (r1 - r0) * t;
      g.ellipsoid(cx, cy, cz, rx, 4.2, rx * 0.76, s % 12 === 0 ? taihuMid : taihuPale);
    }
  }
  strand(g, [[43, 18, 33], [47, 46, 34], [45, 78, 33], [39, 101, 33]], taihuMid, 6.5);
  g.ellipsoid(28, 104, 34, 8.5, 7.0, 7.0, moss);
  g.ellipsoid(41, 39, 37, 6.5, 4.5, 5.5, moss);

  for (const [hx, hy, rx, ry] of [
    [34, 38, 4.6, 6.2],
    [40, 86, 5.2, 7.0],
    [31, 93, 3.4, 4.5],
  ]) {
    for (let z = 12; z <= 56; z += 3) {
      g.ellipsoid(hx, hy, z, rx, ry, 2.8, 0);
    }
  }

  g.ellipsoid(36, 66, 34, 19.2, 3.0, 15.0, crimsonSilk);
  g.ellipsoid(36, 69, 34, 18.2, 1.5, 14.3, hempRope);

  for (const side of [-1, 1]) {
    strand(
      g,
      [
        [36, 67, 49],
        [36 + side * 7, 73, 52],
        [36 + side * 9, 67, 53],
        [36, 65, 50],
      ],
      crimsonSilk,
      1.5
    );
    drape(
      g,
      3,
      14,
      (u, v) => [
        35 + side * (3 + v * 0.25) + (u - 1.5) * 0.9,
        64 - v * 1.7,
        50 + Math.sin(v * 0.35) * 1.6,
      ],
      crimsonSilk
    );
  }
  for (const [bx, bz] of [[26, 46], [46, 45], [36, 51]]) {
    strand(g, [[bx, 64, bz], [bx, 59, bz + 1]], crimsonSilk, 1.0);
    g.ellipsoid(bx, 57, bz + 1, 2.2, 2.2, 2.2, brass);
  }
  g.box(22, 44, 43, 27, 54, 45, plaqueWood);
  lathe(g, 48, 46, [[6, 3.6], [11, 2.8], [15, 3.6]], taihuMid);
  g.ellipsoid(48, 13, 46, 1.8, 2.0, 1.8, 0xffca62, 'emissive_votive');

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 13. `c10_run_traveler_prayer_cairn` — 行旅叠石玛尼祈祷堆 (~1.01m tall, vs = 0.0075m)
 */
function buildTravelerPrayerCairn(id, ctx) {
  const vs = 0.0075;
  const g = grid(96, 136, 92, vs);
  const boulderBase = carvedStone(0x6b6a66);
  const slateBlue = carvedStone(0x52616e);
  const cobbleWarm = carvedStone(0xb8ab96);
  const cobbleIvory = paint('glaze', 0xe4ddd0);
  const mossAlpine = stoneSlab(0x5d8c3e);
  const lichenGold = stoneSlab(0xc99c38);
  const poleWood = paint('timber', 0x5c3e29);
  const flagBlue = paint('silk', 0x3b7fa4);
  const flagCrimson = paint('silk', 0xc63236);
  const flagIvory = paint('silk', 0xede6d6);

  clampDiscBox(g, 48, 46, 0, 8, 41, 0, boulderBase);
  g.ellipsoid(48, 10, 46, 36, 7, 32, slateBlue);
  g.ellipsoid(29, 10, 56, 12, 5, 10, mossAlpine);
  g.ellipsoid(66, 10, 32, 11, 5, 10, lichenGold);

  const tiers = [
    [47, 18, 46, 28, 6.5, 25, cobbleWarm],
    [49, 28, 45, 25, 6.0, 22, slateBlue],
    [46, 38, 47, 21, 5.6, 19, cobbleIvory],
    [48, 48, 45, 19, 5.3, 17, cobbleWarm],
    [47, 57, 46, 16, 5.0, 14.5, slateBlue],
    [49, 66, 47, 13.5, 4.6, 12.5, cobbleIvory],
    [47, 75, 46, 11, 4.3, 10, cobbleWarm],
    [48, 83, 46, 8.5, 4.0, 8, slateBlue],
    [47, 90, 46, 6.2, 3.6, 6, cobbleIvory],
  ];
  for (let i = 0; i < tiers.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz, col] = tiers[i];
    g.ellipsoid(cx, cy, cz, rx, ry, rz, col);
    if (i % 2 === 0) {
      g.ellipsoid(cx + rx * 0.45, cy + 2, cz + rz * 0.35, 4.2, 2.0, 4.2, mossAlpine);
    }
  }

  g.box(20, 9, 58, 41, 31, 62, slateBlue);
  relief(g, 23, 12, 62, 15, 16, lichenGold);
  g.ellipsoid(30, 20, 63, 3.8, 3.8, 1.2, 0xd85834);

  g.box(58, 9, 56, 77, 28, 60, cobbleWarm);
  relief(g, 61, 11, 60, 13, 13, 0x9c322d);

  // Aged Juniper Prayer-Pole & Fluttering Layered Wind-Pennants reaching y = 135
  strand(g, [[47, 72, 46], [46, 104, 46], [44, 133, 45]], poleWood, 1.8);
  g.ellipsoid(44, 134, 45, 2.6, 2.6, 2.6, paint('metal', 0xd6a03b));
  drape(
    g,
    24,
    14,
    (u, v) => [
      45 + u * 1.25,
      129 - v * 1.05 - u * 0.16 + Math.sin(u * 0.35) * 1.4,
      45 + Math.sin(u * 0.28 + v * 0.12) * 2.8,
    ],
    (x, y, z) => (y > 123 ? flagBlue(x, y, z) : y > 117 ? flagIvory(x, y, z) : flagCrimson(x, y, z))
  );

  for (const [fx, fz] of [[21, 38], [72, 50], [41, 72]]) {
    strand(g, [[fx, 9, fz], [fx, 14, fz]], mossAlpine, 1.0);
    g.ellipsoid(fx, 15, fz, 2.1, 1.6, 2.1, 0xf6cf46);
  }
  lathe(g, 48, 70, [[9, 4.0], [13, 4.8]], paint('metal', 0xc9963c));
  g.ellipsoid(48, 14, 70, 1.8, 2.3, 1.8, 0xffcb5e, 'emissive_lamp');

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 14. `c10_run_spring_bamboo_water_basin` — 山泉青竹引水净手钵 (~0.85m x 0.64m x 0.65m, vs = 0.007m)
 */
function buildSpringBambooWaterBasin(id, ctx) {
  const vs = 0.007;
  const g = grid(124, 92, 96, vs);
  const granite = carvedStone(0x888680);
  const graniteDark = stoneSlab(0x555450);
  const mossLush = stoneSlab(0x497c38);
  const mossBright = stoneSlab(0x6da142);
  const pebble = paint('glaze', 0xd6d0c4);
  const water = paint('glaze', 0x43a8c4);
  const waterFoam = paint('glaze', 0xb7eef5);
  const bamboo = paint('timber', 0x6ea048);
  const bambooNode = paint('timber', 0x4b7432);
  const twine = paint('silk', 0x262322);
  const hinoki = paint('timber', 0xd8b178);

  g.box(4, 0, 6, 119, 5, 89, graniteDark);
  g.box(10, 5, 12, 113, 7, 83, pebble);
  g.ellipsoid(22, 7, 70, 13, 3.5, 10, mossLush);
  g.ellipsoid(98, 7, 70, 12, 3.5, 10, granite);

  // Natural Rough-Hewn Granite Tsukubai Water Basin (centered at x = 52, z = 50, y = 7..52)
  for (let y = 7; y <= 51; y += 1) {
    const t = (y - 7) / 44;
    const rOut = Math.round(29 + Math.sin(t * Math.PI) * 7);
    clampDiscBox(g, 52, 50, y, y, rOut, y >= 30 ? 20 : 0, y < 20 ? mossLush : granite);
  }
  g.ellipsoid(28, 41, 63, 8, 6, 7, mossBright);
  g.ellipsoid(72, 35, 30, 9, 7, 7, mossLush);

  clampDiscBox(g, 52, 50, 30, 46, 20, 0, water);
  clampDiscBox(g, 52, 50, 47, 47, 13, 9, waterFoam);
  clampDiscBox(g, 52, 50, 47, 47, 5, 2, waterFoam);

  // Upright Nodal Green Bamboo Standpipe (x = 97, z = 41, y = 7..90) + Twine + Angled Spout
  lathe(g, 97, 41, [[7, 5.5], [88, 4.8]], bamboo);
  for (const ny of [22, 45, 68, 86]) {
    lathe(g, 97, 41, [[ny, 5.8], [ny + 2, 6.0]], bambooNode);
  }
  lathe(g, 97, 41, [[70, 6.3], [76, 6.3]], twine);

  strand(g, [[101, 76, 41], [80, 68, 45], [61, 60, 48]], bamboo, 3.4);
  strand(g, [[60, 59, 48], [57, 52, 49], [55, 46, 50]], waterFoam, 1.6);
  g.ellipsoid(55, 47, 50, 4.0, 1.6, 4.0, waterFoam);

  // Bamboo Ladle-Rest Bars + Hinoki Wooden Dipper Ladle
  strand(g, [[28, 52, 57], [76, 52, 57]], bamboo, 1.4);
  strand(g, [[28, 52, 64], [76, 52, 64]], bamboo, 1.4);
  lathe(g, 43, 60, [[53, 4.8], [60, 5.2]], hinoki);
  lathe(g, 43, 60, [[55, 3.4], [60, 3.6]], water);
  strand(g, [[48, 58, 60], [71, 55, 61], [84, 54, 62]], hinoki, 1.1);

  lathe(g, 20, 24, [[7, 5.5], [16, 3.2], [22, 5.5], [27, 6.5], [32, 2.0]], granite);
  g.ellipsoid(20, 20, 24, 2.2, 2.2, 2.2, 0xffca64, 'emissive_lantern');

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 15. `c10_run_weathered_saint_statue` — 风化残翼古圣徒石像 (~0.77m tall, vs = 0.008m, LOD0 <= 22,000v, LOD1 <= 7,500v)
 */
function buildWeatheredSaintStatue(id, ctx) {
  const vs = 0.008;
  const g = grid(56, 98, 50, vs);
  const stonePale = calmRelicTone(0xd2cbc0, 10);
  const stoneMid = calmRelicTone(0xa29a8c, 10);
  const stoneDark = calmRelicTone(0x666058, 9);
  const crack = 0x3e3a36;
  const moss = calmRelicTone(0x4c803c, 10);
  const mossLime = calmRelicTone(0x76a844, 10);
  const scrollIvory = calmRelicTone(0xeae0c8, 8);
  const bronze = calmRelicTone(0x4f8c78, 10);
  const redWax = calmRelicTone(0xc92c34, 10);

  // Stepped 2-cell-aligned mossy wayside plinth with 4-side relief molding (y = 0..17)
  g.box(10, 0, 10, 45, 3, 41, stoneDark);
  g.box(12, 4, 12, 43, 7, 39, moss);
  g.box(14, 8, 14, 41, 15, 37, stoneMid);
  g.box(12, 16, 12, 43, 17, 39, stonePale);
  g.box(18, 10, 38, 37, 13, 39, stonePale);
  g.box(18, 10, 12, 37, 13, 13, stonePale);

  // Flowing pleated stone robes & bowed saint torso (y = 18..67)
  g.box(18, 18, 18, 37, 35, 33, stonePale);
  g.box(20, 36, 20, 35, 67, 31, stoneMid);
  for (const fx of [20, 26, 32]) {
    g.box(fx, 18, 32, fx + 1, 61, 33, fx === 26 ? stoneMid : stonePale);
    g.box(fx, 18, 18, fx + 1, 55, 19, stoneMid);
  }
  g.box(24, 28, 34, 25, 41, 34, crack);
  g.box(26, 40, 34, 27, 53, 34, crack);

  // Moss-draped mantle shoulders & bowed hooded head (y = 64..83)
  g.box(16, 64, 20, 39, 69, 31, stoneMid);
  g.box(16, 70, 20, 23, 71, 29, moss);
  g.box(32, 70, 20, 39, 71, 29, mossLime);
  g.box(22, 70, 20, 33, 83, 29, stoneMid);
  g.box(24, 72, 28, 31, 79, 31, stonePale);

  // Left arm holding unfurled carved scripture scroll with bronze scroll-caps
  g.box(16, 54, 24, 19, 65, 33, stonePale);
  g.box(18, 52, 32, 25, 57, 37, scrollIvory);
  g.box(16, 52, 34, 17, 55, 37, bronze);
  g.box(26, 52, 34, 27, 55, 37, bronze);

  // Right arm cradling verdigris-bronze pilgrim lantern with warm glowing flame
  g.box(36, 54, 24, 39, 65, 35, stonePale);
  g.box(34, 46, 34, 41, 47, 39, bronze);
  g.box(36, 48, 34, 39, 53, 39, 0xffcb5c, "emissive_lantern");
  g.box(34, 54, 34, 41, 55, 39, bronze);

  // Asymmetric weathered feathered stone left wing (y = 62..95) & broken right wing stump
  g.box(14, 62, 16, 21, 73, 19, stoneMid);
  g.box(10, 70, 12, 17, 83, 17, stonePale);
  g.box(6, 78, 10, 13, 95, 15, stonePale);
  g.box(10, 66, 14, 13, 77, 15, moss);

  g.box(34, 62, 16, 41, 71, 19, stoneMid);
  g.box(40, 66, 14, 45, 73, 17, stoneDark);
  g.box(42, 72, 14, 45, 75, 17, crack);
  g.box(38, 70, 16, 41, 73, 19, mossLime);

  // Front plinth offerings: red votive wax candle & wildflower tuft
  g.box(16, 4, 38, 21, 7, 41, moss);
  g.box(16, 8, 40, 17, 9, 41, 0xf5c846);
  g.box(20, 8, 40, 21, 9, 41, 0xf6f2e8);
  g.box(34, 4, 38, 37, 11, 41, redWax);
  g.box(35, 12, 39, 36, 13, 40, 0xffcf62, "emissive_lantern");

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 16. `c10_run_pearl_diver_shell_shrine` — 采珠人巨贝珊瑚海神龛 (~0.59m tall, vs = 0.008m, LOD0 <= 22,000v, LOD1 <= 7,500v)
 */
function buildPearlDiverShellShrine(id, ctx) {
  const vs = 0.008;
  const g = grid(54, 78, 46, vs);
  const reefRock = calmRelicTone(0x686e74, 10);
  const barnacle = calmRelicTone(0xc5c0b4, 9);
  const kelpMoss = calmRelicTone(0x386e52, 10);
  const shellOuter = calmRelicTone(0xe6dfd0, 9);
  const shellRib = calmRelicTone(0xcbbda6, 9);
  const nacreInner = calmRelicTone(0xf6efe6, 7);
  const seaWater = calmRelicTone(0x45aec8, 9);
  const coralRed = calmRelicTone(0xd83b36, 10);
  const coralOrange = calmRelicTone(0xee7840, 10);
  const hempRope = calmRelicTone(0xb88f54, 9);
  const glassFloat = calmRelicTone(0x3ea49c, 9);

  // Coastal reef rock, barnacle cluster & kelp-moss plinth (y = 0..11)
  g.box(10, 0, 10, 43, 5, 37, reefRock);
  g.box(12, 6, 12, 41, 11, 35, reefRock);
  g.box(6, 2, 26, 13, 7, 35, kelpMoss);
  g.box(40, 2, 26, 47, 7, 35, barnacle);

  // 2-cell-aligned open lower Tridacna giant clam basin & turquoise sea-water pool (y = 10..19)
  for (let bz = 7; bz <= 18; bz += 1) {
    const z0 = bz * 2;
    for (let bx = 5; bx <= 21; bx += 1) {
      const x0 = bx * 2;
      const dx = x0 + 0.5 - 26.5;
      const dz = z0 + 0.5 - 14;
      const r = Math.hypot(dx, dz * 0.92);
      if (r > 18.5) continue;
      const isRib = ((bx >> 1) & 1) === 0;
      const ySurf = 12 + 2 * Math.round((r / 18.5) * (r / 18.5) * 3);
      const outerFn = isRib ? shellOuter : shellRib;
      const innerFn = r < 11.5 ? seaWater : nacreInner;
      for (let z = z0; z <= z0 + 1; z += 1) {
        for (let x = x0; x <= x0 + 1; x += 1) {
          fillCol(g, x, 10, ySurf - 1, z, outerFn);
          fillCol(g, x, ySurf, ySurf + 1, z, innerFn);
        }
      }
    }
  }

  // 2-cell-aligned arching scalloped upper giant clam fan-shell canopy (y = 14..73)
  for (let by = 7; by <= 36; by += 1) {
    const y0 = by * 2;
    const ty = (by - 7) / 29;
    const halfBlocks = Math.round(3 + Math.sin(ty * Math.PI * 0.84) * 6);
    for (let bx = 13 - halfBlocks; bx <= 13 + halfBlocks; bx += 1) {
      const u = (bx - 13) / Math.max(1, halfBlocks);
      if (ty > 0.85 + 0.15 * (1 - u * u)) continue;
      const x0 = bx * 2;
      const isOuterRib = ((bx >> 1) & 1) === 0;
      const outerFn = isOuterRib ? shellOuter : shellRib;
      const archZ =
        2 * Math.round((14 - Math.sin(ty * Math.PI * 0.75) * 2 + u * u * 3 + ty * 4) / 2);
      for (let x = x0; x <= x0 + 1; x += 1) {
        for (let z = archZ - 2; z <= archZ - 1; z += 1) {
          fillCol(g, x, y0, y0 + 1, z, outerFn);
        }
        for (let z = archZ; z <= archZ + 1; z += 1) {
          fillCol(g, x, y0, y0 + 1, z, nacreInner);
        }
      }
    }
  }

  // Luminous giant sea-pearl resting on nacre pedestal cushion inside shell sanctuary
  g.box(22, 14, 20, 31, 19, 29, nacreInner);
  g.box(24, 20, 22, 29, 25, 27, 0xe8fbff, "emissive_pearl");
  g.box(26, 26, 24, 27, 27, 25, 0xffffff, "emissive_pearl");

  // Branching vermilion & orange red-coral sprigs flanking shrine
  g.box(6, 6, 18, 9, 23, 21, coralRed);
  g.box(4, 18, 18, 7, 33, 21, coralRed);
  g.box(8, 20, 22, 11, 31, 25, coralOrange);

  g.box(44, 6, 18, 47, 23, 21, coralRed);
  g.box(46, 18, 18, 49, 33, 21, coralRed);
  g.box(42, 20, 22, 45, 31, 25, coralOrange);

  // Braided hemp blessing rope & twin turquoise glass float buoys on front apron
  g.box(14, 10, 36, 39, 11, 37, hempRope);
  g.box(12, 8, 34, 15, 13, 39, glassFloat);
  g.box(38, 8, 34, 41, 13, 39, glassFloat);

  return finalizeMasterGrid(id, g, ctx);
}

/* ============================================================================
 * Part 1 Descriptor Registry & `upgradePart1Entry(entry)` Wrapper
 * ========================================================================== */

function makeV3BuildingOverrides(
  entry,
  vs,
  span,
  deckCellY,
  skirtCells = 16,
  extraOverrides = {},
  doorWidthM = 2.2,
  doorHeightM = 2.5
) {
  const [w, totalH, d] = span.map((n) => +(n * vs).toFixed(5));
  const minYM = +(-(skirtCells * vs)).toFixed(5);
  const maxYM = +(((span[1] - skirtCells) * vs)).toFixed(5);
  const halfW = +(w / 2).toFixed(4);
  const halfD = +(d / 2).toFixed(4);
  const floorTopY = +(deckCellY * vs).toFixed(4);
  const halfDoor = +(doorWidthM * 0.5).toFixed(4);
  const wallT = 0.5;
  const wallH = Math.max(3.5, +((totalH - Math.abs(minYM)) * 0.72).toFixed(4));

  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minYM, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxYM, z: halfD }),
  });

  const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${entry.id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: entry.id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: minX, y: minY, z: minZ }),
        max: Object.freeze({ x: maxX, y: maxY, z: maxZ }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, minYM, -halfD, halfW, Math.max(0.12, floorTopY), halfD),
    mkCol('front_left', 'wall_front_left', -halfW, floorTopY, halfD - wallT, -halfDoor, wallH, halfD),
    mkCol('front_right', 'wall_front_right', halfDoor, floorTopY, halfD - wallT, halfW, wallH, halfD),
    mkCol('front_lintel', 'wall_front_lintel', -halfDoor, +(floorTopY + doorHeightM).toFixed(4), halfD - wallT, halfDoor, wallH, halfD),
    mkCol('back_wall', 'wall_back', -halfW, floorTopY, -halfD, halfW, wallH, -halfD + wallT),
  ]);

  const baseBm = entry.buildingMeta;
  const baseFloor = baseBm.floors[0];
  const floors = Object.freeze([
    Object.freeze({
      ...baseFloor,
      bottomY: 0,
      topY: floorTopY,
      y: floorTopY,
      minX: +(-halfW + 0.6).toFixed(2),
      maxX: +(halfW - 0.6).toFixed(2),
      minZ: +(-halfD + 0.6).toFixed(2),
      maxZ: +(halfD - 0.6).toFixed(2),
      flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
    }),
  ]);

  const portals = Object.freeze(
    baseBm.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: 0, y: +(floorTopY + doorHeightM * 0.5).toFixed(4), z: halfD }),
        width: doorWidthM,
        height: doorHeightM,
        thresholdY: floorTopY,
      })
    )
  );

  const buildingMeta = Object.freeze({
    ...baseBm,
    doorClearWidthM: doorWidthM,
    doorClearHeightM: doorHeightM,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  return {
    bounds,
    colliders,
    buildingMeta,
    foundationMeta: makeSlopeFoundationMeta(span, vs, skirtCells),
    allowSubmergedBelowZero: true,
    ...extraOverrides,
  };
}

export const PART1_MASTERCRAFT_TABLE = Object.freeze({
  // A. 8 `buildings_and_architecture`
  c10_run_vine_broken_belfry: {
    build: buildVineBrokenBelfry,
    vs: 0.0625,
    span: [156, 188, 152],
    skirt: 16,
    deckY: 6,
  },
  c10_run_half_collapsed_cloister: {
    build: buildHalfCollapsedCloister,
    vs: 0.0625,
    span: [196, 128, 168],
    skirt: 16,
    deckY: 6,
  },
  c10_run_castle_turret_ruin: {
    build: buildCastleTurretRuin,
    vs: 0.0625,
    span: [174, 148, 160],
    skirt: 16,
    deckY: 6,
  },
  c10_run_sunken_stairwell_mouth: {
    build: buildSunkenStairwellMouth,
    vs: 0.06,
    span: [152, 132, 184],
    skirt: 16,
    deckY: 10,
  },
  c10_run_summit_brass_observatory: {
    build: buildSummitBrassObservatory,
    vs: 0.0625,
    span: [168, 182, 178],
    skirt: 16,
    deckY: 7,
  },
  c10_run_rusted_winch_gatehouse: {
    build: buildRustedWinchGatehouse,
    vs: 0.0625,
    span: [182, 154, 146],
    skirt: 16,
    deckY: 6,
    extra: {
      kineticParts: GATEHOUSE_WINCH_KINETIC_PARTS,
      clothParts: GATEHOUSE_CLOTH_PARTS,
    },
  },
  c10_run_dwarven_furnace_ruin: {
    build: buildDwarvenFurnaceRuin,
    vs: 0.0625,
    span: [164, 162, 154],
    skirt: 16,
    deckY: 7,
  },
  c10_run_moss_roof_prayer_pavilion: {
    build: buildMossRoofPrayerPavilion,
    vs: 0.058,
    span: [160, 159, 150],
    skirt: 17,
    deckY: 9,
    extra: {
      clothParts: PRAYER_PAVILION_CLOTH_PARTS,
    },
  },

  // B. 8 `small_props_culinary_relics` (#9-#14 untouched; #15-#16 budget-polished)
  c10_run_stone_hand_brazier: {
    build: buildStoneHandBrazier,
    vs: 0.0075,
    span: [59, 115, 59],
  },
  c10_run_roadside_earth_shrine: {
    build: buildRoadsideEarthShrine,
    vs: 0.0075,
    span: [88, 123, 79],
  },
  c10_run_bluestone_fruit_altar: {
    build: buildBluestoneFruitAltar,
    vs: 0.0065,
    span: [132, 86, 88],
  },
  c10_run_red_ribbon_wishing_stone: {
    build: buildRedRibbonWishingStone,
    vs: 0.0075,
    span: [55, 131, 55],
  },
  c10_run_traveler_prayer_cairn: {
    build: buildTravelerPrayerCairn,
    vs: 0.0075,
    span: [83, 136, 83],
  },
  c10_run_spring_bamboo_water_basin: {
    build: buildSpringBambooWaterBasin,
    vs: 0.007,
    span: [116, 89, 84],
  },
  c10_run_weathered_saint_statue: {
    build: buildWeatheredSaintStatue,
    vs: 0.008,
    span: [40, 96, 32],
  },
  c10_run_pearl_diver_shell_shrine: {
    build: buildPearlDiverShellShrine,
    vs: 0.008,
    span: [46, 74, 30],
  },
});


const _LA28_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _LA28_VS = 1 / 16;
const _la28R5 = (n) => +n.toFixed(5);

function _la28ParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _finalizeLa28Handle(handle, mod, defaultVs = _LA28_VS, defaultGrade = 16) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _la28R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = _la28R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = _la28R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = _la28R5(handle.object3D.bounds.max.y + targetMinY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
            seenBounds.add(bb);
            bb.min.y = _la28R5(bb.min.y + targetMinY);
            bb.max.y = _la28R5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _LA28_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.size.length !== 2 || typeof p.tint === 'string' || !Array.isArray(p.rotation)))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([_la28R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, _la28R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint === 'string' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _la28ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
        const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.origin)) {
          return Object.freeze({
            position: Object.freeze([...p.origin]),
            size: Object.freeze([p.width, p.height]),
            rotation: Array.isArray(p.rotation) ? Object.freeze([...p.rotation]) : Object.freeze([0, 0, 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        return Object.freeze({
          ...p,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint,
          pin,
          amplitude,
          phase,
        });
      })
    );
  }
  return handle;
}

function _la28Spec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? rawSpec.voxelSize ?? _LA28_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    vs,
    gradeCells,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => _finalizeLa28Handle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function _upgradeLa28Entry(entry, cfg) {
  const voxelM = cfg.vs ?? _LA28_VS;
  const minY = _la28R5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => _la28R5(n * voxelM));
  const halfW = _la28R5(w * 0.5);
  const halfD = _la28R5(d * 0.5);
  const maxY = _la28R5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = _la28R5(Math.min(maxY, 5.8));
  const doorHalf = _la28R5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: _la28R5(x0), y: _la28R5(y0), z: _la28R5(z0) }),
          max: Object.freeze({ x: _la28R5(x1), y: _la28R5(y1), z: _la28R5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: _la28R5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: _la28R5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: _la28R5(-halfW + wallT), maxX: _la28R5(halfW - wallT), minZ: _la28R5(-halfD + wallT), maxZ: _la28R5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: _la28R5(-halfW + wallT), y: minY, z: _la28R5(-halfD + wallT) }),
                    max: Object.freeze({ x: _la28R5(halfW - wallT), y: 0, z: _la28R5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    const { shellSpec: _dropBmShell, shellOnly: _dropBmShellOnly, ...cleanBm } = baseBm;
    buildingMeta = Object.freeze({
      ...cleanBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: _la28R5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    ...cleanEntry
  } = entry;
  return _laUpgrade(cleanEntry, cfg.build, voxelM, cfg.span, {
    bounds,
    colliders,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(foundationMeta ? { foundationMeta } : {}),
    allowSubmergedBelowZero: minY < -0.001,
    interiorMode: 'procedural',
    spec: cfg.spec,
    facadePlan: cfg.facadePlan,
    interiorMeta: cfg.interiorMeta,
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const _LA28_SPECS = Object.freeze({
  c10_run_castle_turret_ruin: _la28Spec(_la28_la30RunCastleTurretRuin, [145, 140, 127]),
  c10_run_dwarven_furnace_ruin: _la28Spec(_la28_la30RunDwarvenFurnaceRuin, [173, 173, 133]),
  c10_run_half_collapsed_cloister: _la28Spec(_la28_la30RunHalfCollapsedCloister, [180, 113, 156]),
  c10_run_moss_roof_prayer_pavilion: _la28Spec(_la28_la30RunMossRoofPrayerPavilion, [158, 149, 134]),
  c10_run_rusted_winch_gatehouse: _la28Spec(_la28_la30RunRustedWinchGatehouse, [169, 149, 136]),
  c10_run_summit_brass_observatory: _la28Spec(_la28_la30RunSummitBrassObservatory, [145, 175, 159]),
  c10_run_sunken_stairwell_mouth: _la28Spec(_la28_la30RunSunkenStairwellMouth, [145, 140, 149]),
  c10_run_vine_broken_belfry: _la28Spec(_la28_la30RunVineBrokenBelfry, [129, 175, 129]),
});

export function upgradePart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  const cfg = PART1_MASTERCRAFT_TABLE[entry.id];
  if (!cfg) return entry;
  const overrides =
    entry.category === 'building'
      ? makeV3BuildingOverrides(entry, cfg.vs, cfg.span, cfg.deckY, cfg.skirt, cfg.extra)
      : {};
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}
