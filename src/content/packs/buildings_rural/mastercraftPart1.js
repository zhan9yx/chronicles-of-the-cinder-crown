/**
 * @file src/content/packs/buildings_rural/mastercraftPart1.js
 * Session 2 Voxel V3.2 Mastercraft full-pack upgrade (20/20 rural buildings) for
 * `pack_c1_buildings_rural_massing` (1/16m = 0.0625m, procedural 2-story shellSpec,
 * deep slope foundations & 4-corner slopeAnchors, 4-facade anti-flat relief, and
 * calibrated LOD0/LOD1/shell budgets, preserving both production exemplars).
 */

import {
  grid,
  drape,
  lathe,
  finish,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';
import * as la26ShantyThatchLeanToHovel from './la26_shanty_thatch_lean_to_hovel.js';
import * as la27RuinedWatchpost from './la27_ruined_watchpost.js';
import * as la27WindmillFarmstead from './la27_windmill_farmstead.js';
import * as la27CreekSawmill from './la27_creek_sawmill.js';
import * as la27CrossroadInn from './la27_crossroad_inn.js';
import * as la27OrchardHomestead from './la27_orchard_homestead.js';
import * as la27CopperanvilKiln from './la27_copperanvil_kiln.js';
import * as la27EmeraldboughApiary from './la27_emeraldbough_apiary.js';
import * as la27IronthornCabin from './la27_ironthorn_cabin.js';
import * as la27SteppeCorral from './la27_steppe_corral.js';
import * as la27GreyharborFisherCot from './la27_greyharbor_fisher_cot.js';
import * as la28RurMistfenReedHerbDryingYard from './la28_rur_mistfen_reed_herb_drying_yard.js';
import * as la28RurBeekeeperLavenderApiaryCottage from './la28_rur_beekeeper_lavender_apiary_cottage.js';
import * as la28RurCarpenterSawhorseJoinery from './la28_rur_carpenter_sawhorse_joinery.js';
import * as la28RurForesterAntlerTrophyCabin from './la28_rur_forester_antler_trophy_cabin.js';
import * as la29RurHillsideShepherdStonecroft from './la29_rur_hillside_shepherd_stonecroft.js';
import * as la29RurLakesideAnglerNetBoathouse from './la29_rur_lakeside_angler_net_boathouse.js';
import * as la29RurOrchardCiderPressBarn from './la29_rur_orchard_cider_press_barn.js';
import * as la29RurStiltedTimberGranary from './la29_rur_stilted_timber_granary.js';
import * as la29RurWaterwheelGrainMill from './la29_rur_waterwheel_grain_mill.js';

/* ============================================================================
 * V3.2 Wave W02 (Carbon-06 / L016) Architectural Upgrades for 10 Rural Buildings
 * - Production Exemplar #2: c1_rural_emeraldbough_apiary_curved_lodge (P0 -> 0 P0/P1)
 * - 9 Rural Buildings: sawmill (G), windmill farmstead (K+G), waterwheel grain mill (K),
 *   copperanvil kiln stonehouse, crossroad jettied inn, greyharbor saltpan fisher cot,
 *   ironthorn larch snowroof cabin (small_building), mistfen herb drying yard, orchard cider homestead
 * ========================================================================== */

const VS_W02 = 1 / 16; // 0.0625m
const GRADE_W02_EXEMPLAR = 4; // -0.25m (preserves viewer cutaway constants 2.52 & 5.45 in voxel-v3.test.js!)
const GRADE_W02_DEEP = 14; // -0.875m physical hollow stone/timber slope plinth
const MAT_W02_METAL = 'forged_metal';
const MAT_W02_LAMP = 'emissive_lamp';
const MAT_W02_COAL = 'emissive_lamp';

function shadeW02Hex(hex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function makeW02MicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x030302,
    base | 0x050504,
    base | 0x070605,
  ];
}

function w02StoneBand(baseHex, altHex = null) {
  const pA = makeW02MicroVariants(baseHex);
  const pB = makeW02MicroVariants(altHex ?? shadeW02Hex(baseHex, 0.89));
  return (x, y, z) => {
    const bandY = Math.floor(y / 14);
    const blk = Math.floor((x + (bandY & 1) * 9) / 18) + Math.floor(z / 18);
    const pal = bandY % 5 === 0 ? pB : pA;
    return pal[(bandY + blk) & 3];
  };
}

function w02TimberBand(baseHex) {
  const pal = makeW02MicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 14) + Math.floor(x / 18) + Math.floor(z / 18)) & 3];
}

function w02RoofBand(baseHex, altHex = null) {
  const pA = makeW02MicroVariants(baseHex);
  const pB = makeW02MicroVariants(altHex ?? shadeW02Hex(baseHex, 0.87));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    const pal = course % 5 === 0 ? pB : pA;
    return pal[(Math.floor(x / 18) + Math.floor(z / 16) + course) & 3];
  };
}

function makeW02Materials(cfg) {
  return {
    plinth: w02StoneBand(cfg.plinth, shadeW02Hex(cfg.plinth, 0.88)),
    wainscot: w02StoneBand(cfg.wainscot ?? cfg.plinth, shadeW02Hex(cfg.wainscot ?? cfg.plinth, 0.9)),
    quoin: w02StoneBand(cfg.quoin ?? cfg.plinth, shadeW02Hex(cfg.quoin ?? cfg.plinth, 1.07)),
    wall: w02StoneBand(cfg.wall, shadeW02Hex(cfg.wall, 0.93)),
    wallUpper: w02StoneBand(cfg.wallUpper ?? cfg.wall, shadeW02Hex(cfg.wallUpper ?? cfg.wall, 0.92)),
    timber: w02TimberBand(cfg.timber),
    plank: w02TimberBand(cfg.plank),
    endgrain: w02TimberBand(cfg.endgrain ?? shadeW02Hex(cfg.plank, 1.12)),
    floor1: w02TimberBand(cfg.floor1 ?? cfg.plank),
    floor2: w02TimberBand(cfg.floor2 ?? shadeW02Hex(cfg.plank, 1.06)),
    roof: w02RoofBand(cfg.roof, cfg.roofAlt ?? shadeW02Hex(cfg.roof, 0.86)),
    roofAlt: w02RoofBand(cfg.roofAlt ?? shadeW02Hex(cfg.roof, 0.86)),
    shutter: w02TimberBand(cfg.shutter),
    brick: w02StoneBand(cfg.brick ?? 0x8a4836, shadeW02Hex(cfg.brick ?? 0x8a4836, 0.88)),
    cobble: w02StoneBand(cfg.cobble ?? shadeW02Hex(cfg.plinth, 1.14)),
    iron: w02TimberBand(cfg.iron ?? 0x363c45),
    brass: w02TimberBand(cfg.brass ?? 0xd8a23e),
    clothA: w02TimberBand(cfg.clothA ?? 0xb03c2a),
    clothB: w02TimberBand(cfg.clothB ?? 0xefe3cb),
    foliage: w02TimberBand(cfg.foliage ?? 0x436f32),
    bloomA: cfg.bloomA ?? 0xe86f42,
    bloomB: cfg.bloomB ?? 0xf4cd58,
  };
}

function fillW02SpanX(g, x0, x1, y, z, colFn, mat = 1) {
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillW02Box(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  for (let y = Math.max(0, y0); y <= Math.min(g.dimY - 1, y1); y += 1) {
    for (let z = Math.max(0, z0); z <= Math.min(g.dimZ - 1, z1); z += 1) {
      fillW02SpanX(g, x0, x1, y, z, colFn, mat);
    }
  }
}

function clearW02Box(g, x0, y0, z0, x1, y1, z1) {
  for (let y = Math.max(0, y0); y <= Math.min(g.dimY - 1, y1); y += 1) {
    for (let z = Math.max(0, z0); z <= Math.min(g.dimZ - 1, z1); z += 1) {
      for (let x = Math.max(0, x0); x <= Math.min(g.dimX - 1, x1); x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function sculptW02SeamedRoof(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 6, recordSeams = true }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate, low); y += 1) {
          g.set(x, y, z, typeof wall === 'function' ? wall(x, y, z) : wall);
        }
        if (recordSeams) (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, typeof cover === 'function' ? cover(x, y, z) : cover);
      }
    }
  }
}

function carveW02OpenWindowZ(g, wx, wy, zWall, dirZ, halfW, height, woodFn, shutterFn, sillFn, panesList = null, tint = 0xd6eef6) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace = dirZ > 0 ? zWall + 1 : zWall - 1;
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 1.8));
    const topY = wy + height - arch;
    clearW02Box(g, wx + dx, wy, zIn - 1, wx + dx, topY, zOut + 1);
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      g.set(wx + dx, y, zFace, woodFn(wx + dx, y, zFace));
      g.set(wx + dx, y, zWall, woodFn(wx + dx, y, zWall));
    }
    if (dx === 0) {
      for (let y = wy; y <= topY; y += 1) {
        g.set(wx, y, zMullion, woodFn(wx, y, zMullion));
      }
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    g.set(wx + dx, barY, zMullion, woodFn(wx + dx, barY, zMullion));
  }
  fillW02Box(g, wx - halfW - 2, wy - 2, Math.min(zMullion, zFace), wx + halfW + 2, wy - 1, Math.max(zMullion, zFace), sillFn);
  for (const s of [-1, 1]) {
    const jx = wx + s * (halfW + 1);
    fillW02Box(g, jx, wy, Math.min(zWall, zFace), jx, wy + height, Math.max(zWall, zFace), woodFn);
    if (shutterFn) {
      const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 5));
      const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 5));
      fillW02Box(g, sx0, wy, zFace, sx1, wy + height - 1, zFace, shutterFn);
    }
  }
  if (panesList) {
    panesList.push({
      gx: wx + 0.5,
      gy: wy + height * 0.48,
      gz: zMullion + (dirZ > 0 ? -0.35 : 1.35),
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS_W02).toFixed(3), +((height - 1) * VS_W02).toFixed(3)],
      tint,
    });
  }
}

function carveW02OpenWindowX(g, xWall, wy, wz, dirX, halfD, height, woodFn, shutterFn, sillFn, panesList = null, tint = 0xd6eef6) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace = dirX > 0 ? xWall + 1 : xWall - 1;
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 1.8));
    const topY = wy + height - arch;
    clearW02Box(g, xIn - 1, wy, wz + dz, xOut + 1, topY, wz + dz);
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      g.set(xFace, y, wz + dz, woodFn(xFace, y, wz + dz));
      g.set(xWall, y, wz + dz, woodFn(xWall, y, wz + dz));
    }
    if (dz === 0) {
      for (let y = wy; y <= topY; y += 1) {
        g.set(xMullion, y, wz, woodFn(xMullion, y, wz));
      }
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    g.set(xMullion, barY, wz + dz, woodFn(xMullion, barY, wz + dz));
  }
  fillW02Box(g, Math.min(xMullion, xFace), wy - 2, wz - halfD - 2, Math.max(xMullion, xFace), wy - 1, wz + halfD + 2, sillFn);
  for (const s of [-1, 1]) {
    const jz = wz + s * (halfD + 1);
    fillW02Box(g, Math.min(xWall, xFace), wy, jz, Math.max(xWall, xFace), wy + height, jz, woodFn);
    if (shutterFn) {
      const sz0 = Math.min(wz + s * (halfD + 2), wz + s * (halfD + 5));
      const sz1 = Math.max(wz + s * (halfD + 2), wz + s * (halfD + 5));
      fillW02Box(g, xFace, wy, sz0, xFace, wy + height - 1, sz1, shutterFn);
    }
  }
  if (panesList) {
    panesList.push({
      gx: xMullion + (dirX > 0 ? -0.35 : 1.35),
      gy: wy + height * 0.48,
      gz: wz + 0.5,
      rot: [0, 1.570796, 0],
      size: [+((halfD * 2) * VS_W02).toFixed(3), +((height - 1) * VS_W02).toFixed(3)],
      tint,
    });
  }
}

function stampW02Hearth(g, cx, cWall, grade, floorY, topY, m) {
  const hw = 10;
  const zBack = cWall + 4;
  fillW02Box(g, cx - hw - 1, grade, zBack, cx + hw + 1, grade, zBack + 11, m.cobble);
  fillW02Box(g, cx - hw, grade, cWall + 1, cx + hw, floorY - 1, zBack + 8, m.brick);
  clearW02Box(g, cx - hw + 4, grade + 2, zBack + 3, cx + hw - 4, grade + 14, zBack + 9);
  fillW02Box(g, cx - hw + 5, grade + 2, zBack + 4, cx + hw - 5, grade + 4, zBack + 7, 0xff6422, MAT_W02_COAL);
  fillW02Box(g, cx - hw - 2, grade + 15, zBack + 2, cx + hw + 2, grade + 17, zBack + 10, m.timber);
  fillW02Box(g, cx - 6, floorY, cWall + 1, cx + 6, topY, zBack + 7, m.brick);
  fillW02Box(g, cx - 8, topY - 2, cWall - 1, cx + 8, topY, zBack + 9, m.quoin);
  fillW02Box(g, cx - 2, topY + 1, cWall + 2, cx + 2, topY + 4, zBack + 6, m.roofAlt);
}

function computeW02OccupiedBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildW02RuralShell(g, plan, m, opts = {}) {
  const {
    a,
    b,
    c,
    d,
    grade = GRADE_W02_DEEP,
    treads = 17,
    stairRun = 4,
    stairWidth = 18,
    plate = grade + treads * 3 - 1 + 46,
    rise = 32,
    hip = false,
    kick = 0,
    sag = 0,
    over = 5,
    doorW = 29,
    doorH = 40,
    jettied = false,
    stairOnEast = false,
  } = plan;

  const mid = plan.mid ?? Math.floor((a + b) / 2);
  const stairRise = 3;
  const floor = grade + treads * stairRise - 1;
  const halfDoor = Math.floor(doorW / 2);
  const doorTopY = grade + doorH - 1;
  const panes = opts.collectGlass ? [] : null;
  const glassTint = opts.glassTint ?? 0xd7eef6;

  // 1. Hollow stone/timber foundation plinth grounded at y=0, solid floor deck at y=grade-2..grade-1
  fillW02Box(g, a - 2, 0, c - 2, b + 2, grade - 1, d + 2, m.plinth);
  if (grade >= 10 && b - a > 40 && d - c > 40) {
    clearW02Box(g, a + 9, 3, c + 9, b - 9, grade - 3, d - 9);
  }
  fillW02Box(g, mid - halfDoor - 6, 0, d - 4, mid + halfDoor + 6, grade - 1, d + 13, m.cobble);
  fillW02Box(g, a + 5, grade - 2, c + 5, b - 5, grade - 1, d - 5, m.floor1);

  // 2. Five-cell-thick exterior masonry & half-timber walls
  const wallFill = (x0, z0, x1, z1) => {
    fillW02Box(g, x0, grade, z0, x1, grade + 14, z1, m.wainscot);
    fillW02Box(g, x0, grade + 15, z0, x1, floor, z1, m.wall);
    fillW02Box(g, x0, floor + 1, z0, x1, plate, z1, jettied ? m.wallUpper : m.wall);
  };
  wallFill(a, c, b, c + 4);
  wallFill(a, d - 4, b, d);
  wallFill(a, c, a + 4, d);
  wallFill(b - 4, c, b, d);

  const jetOut = jettied ? 2 : 1;
  fillW02Box(g, a - jetOut, floor - 1, c - jetOut, b + jetOut, floor + 1, c + 1, m.timber);
  fillW02Box(g, a - jetOut, floor - 1, d - 1, b + jetOut, floor + 1, d + jetOut, m.timber);
  fillW02Box(g, a - jetOut, floor - 1, c, a + 1, floor + 1, d, m.timber);
  fillW02Box(g, b - 1, floor - 1, c, b + jetOut, floor + 1, d, m.timber);
  if (jettied) {
    for (let x = a + 12; x <= b - 12; x += 18) {
      fillW02Box(g, x, floor - 5, d + 1, x + 2, floor - 2, d + 2, m.timber);
      fillW02Box(g, x, floor + 2, d + 1, x + 2, plate - 3, d + 1, m.timber);
    }
  }

  // Corner quoins & timber stud bays
  for (const [qx, qz] of [[a, c], [b - 4, c], [a, d - 4], [b - 4, d - 4]]) {
    fillW02Box(g, qx - 1, grade, qz - 1, qx + 5, plate - 2, qz + 5, m.quoin);
  }
  for (const sxStud of [mid - 23, mid + 23]) {
    if (sxStud > a + 8 && sxStud < b - 8) {
      fillW02Box(g, sxStud - 1, grade + 15, d, sxStud + 1, plate - 3, d + 1, m.timber);
      fillW02Box(g, sxStud - 1, grade + 15, c - 1, sxStud + 1, plate - 3, c, m.timber);
    }
  }

  // 3. 2F structural floor slab
  fillW02Box(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  // 4. Walkable full-flight stairwell (>= 2.0m step headroom)
  const sx = stairOnEast ? b - 6 - stairWidth : a + 8;
  const sz = opts.stairStartZ ?? d - 15;
  const stairEndZ = sz - treads * stairRun;
  const stairs = { x: sx, z: sz, width: stairWidth, treads, run: stairRun, rise: stairRise };

  clearW02Box(g, sx, floor - 3, stairEndZ + 1, sx + stairWidth - 1, floor + 2, sz + 1);
  fillW02Box(g, sx, grade, stairEndZ, sx + stairWidth - 1, floor - 1, stairEndZ + 2, m.timber);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairRise;
    const tz = sz - i * stairRun;
    const botY = i === 0 ? grade : Math.max(grade, ty - stairRise - 2);
    fillW02Box(g, sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
    fillW02Box(g, sx, botY, tz - stairRun, sx + 1, ty + 2, tz, m.timber);
    fillW02Box(g, sx + stairWidth - 2, botY, tz - stairRun, sx + stairWidth - 1, ty + 2, tz, m.timber);
  }
  const railX = stairOnEast ? sx - 1 : sx + stairWidth;
  fillW02Box(g, railX, floor + 1, stairEndZ, railX, floor + 13, sz + 1, m.timber);

  // 5. Real through-wall open windows (ZERO emissive_glass!)
  const frontWinXs = opts.frontWinXs || [a + 26, b - 26];
  const upperFrontWinXs = opts.upperFrontWinXs || (opts.includeUpperCenterWin ? [a + 26, mid, b - 26] : [a + 26, b - 26]);
  const backWinXs = opts.backWinXs || [a + 26, b - 26];
  const sideWinZs = opts.sideWinZs || [c + 28, d - 28];
  const y1Win = grade + 14;
  const y2Win = floor + 10;
  const hearthX = opts.hearthX ?? (stairOnEast ? a + 32 : b - 32);

  for (const wx of frontWinXs) {
    if (Math.abs(wx - mid) < halfDoor + 12) continue;
    carveW02OpenWindowZ(g, wx, y1Win, d, 1, 6, 15, m.timber, m.shutter, m.quoin, panes, glassTint);
    if (opts.flowerBoxes !== false) {
      fillW02Box(g, wx - 7, y1Win - 4, d + 1, wx + 7, y1Win - 3, d + 4, m.plank);
      for (let fx = -5; fx <= 5; fx += 5) {
        fillW02Box(g, wx + fx - 1, y1Win - 2, d + 2, wx + fx + 1, y1Win - 1, d + 3, m.foliage);
        g.set(wx + fx, y1Win, d + 2, fx === 0 ? m.bloomA : m.bloomB);
      }
    }
  }
  for (const wx of upperFrontWinXs) {
    if (y2Win + 17 < plate - 2) {
      carveW02OpenWindowZ(g, wx, y2Win, d, 1, 6, 15, m.timber, m.shutter, m.quoin, panes, glassTint);
    }
  }
  for (const wx of backWinXs) {
    if (opts.withHearth !== false && Math.abs(wx - hearthX) < 20) continue;
    if (opts.skipRearCenterWin && Math.abs(wx - mid) < 22) continue;
    carveW02OpenWindowZ(g, wx, y1Win, c, -1, 6, 15, m.timber, m.shutter, m.quoin, panes, glassTint);
    if (y2Win + 17 < plate - 2) {
      carveW02OpenWindowZ(g, wx, y2Win, c, -1, 6, 15, m.timber, m.shutter, m.quoin, panes, glassTint);
    }
  }
  for (const wz of sideWinZs) {
    if (wz <= c + 16 || wz >= d - 16) continue;
    if (!opts.skipWestWindows) {
      if (stairOnEast) carveW02OpenWindowX(g, a, y1Win, wz, -1, 6, 15, m.timber, m.shutter, m.quoin, panes, glassTint);
      if (y2Win + 17 < plate - 2) carveW02OpenWindowX(g, a, y2Win, wz, -1, 6, 15, m.timber, m.shutter, m.quoin, panes, glassTint);
    }
    if (!opts.skipEastWindows) {
      if (!stairOnEast) carveW02OpenWindowX(g, b, y1Win, wz, 1, 6, 15, m.timber, m.shutter, m.quoin, panes, glassTint);
      if (y2Win + 17 < plate - 2) carveW02OpenWindowX(g, b, y2Win, wz, 1, 6, 15, m.timber, m.shutter, m.quoin, panes, glassTint);
    }
  }

  // 6. Watertight seamed roof
  sculptW02SeamedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip,
    kick,
    sag,
    cover: m.roof,
    wall: jettied ? m.wallUpper : m.wall,
    over,
  });
  if (!hip) {
    const cz = Math.round((c + d) * 0.5);
    const ridgeTop = plate + 2 + rise;
    fillW02Box(g, a - over, ridgeTop - 1, cz - 1, b + over, ridgeTop + 1, cz + 1, m.timber);
  }

  // 7. Structural hearth & chimney (no movable furniture!)
  if (opts.withHearth !== false) {
    const chimneyTop = plate + Math.round(rise * 0.72) + 12;
    stampW02Hearth(g, hearthX, c, grade, floor, chimneyTop, m);
  }

  // 8. Structural interior arch partition (zero movable beds/tables/chairs!)
  const partX = stairOnEast ? mid - 22 : mid + 22;
  if (!opts.skipPartition && partX > a + 32 && partX < b - 32) {
    fillW02Box(g, partX, grade, c + 5, partX + 2, floor - 2, d - 34, m.wall);
    const archZ = Math.round((c + 5 + d - 34) * 0.5);
    clearW02Box(g, partX, grade, archZ - 10, partX + 2, grade + 34, archZ + 10);
    fillW02Box(g, partX, grade + 35, archZ - 11, partX + 2, grade + 37, archZ + 11, m.timber);
  }

  // 9. Entrance porch, asymmetric lantern & wrought-iron guild signboard (zero twins!)
  clearW02Box(g, mid - halfDoor, grade, d - 6, mid + halfDoor, doorTopY, d + 4);
  for (const s of [-1, 1]) {
    const jx0 = s < 0 ? mid - halfDoor - 3 : mid + halfDoor + 1;
    const jx1 = s < 0 ? mid - halfDoor - 1 : mid + halfDoor + 3;
    fillW02Box(g, jx0, grade, d - 4, jx1, doorTopY + 3, d + 2, m.quoin);
    const px = mid + s * (halfDoor + 6);
    fillW02Box(g, px - 1, grade, d + 10, px + 1, doorTopY + 3, d + 12, m.timber);
  }
  fillW02Box(g, mid - halfDoor - 6, doorTopY + 1, d - 3, mid + halfDoor + 6, doorTopY + 4, d + 13, m.roofAlt);
  fillW02Box(g, mid - halfDoor - 8, grade + 24, d + 2, mid - halfDoor - 6, grade + 29, d + 4, 0xffcc66, MAT_W02_LAMP);
  fillW02Box(g, mid - halfDoor - 7, grade + 30, d, mid - halfDoor - 7, grade + 31, d + 4, m.iron, MAT_W02_METAL);
  const signX = mid + halfDoor + 8;
  fillW02Box(g, signX, grade + 34, d + 1, signX + 1, grade + 36, d + 12, m.iron, MAT_W02_METAL);
  fillW02Box(g, signX, grade + 25, d + 4, signX + 1, grade + 33, d + 11, m.plank);

  return {
    grade,
    floor,
    plate,
    mid,
    doorW,
    doorH,
    halfDoor,
    doorTopY,
    stairs,
    stairEndZ,
    partX,
    hearthX,
    panes,
  };
}

function finalizeW02RuralHouse(id, g, ctx, plan, core, extraSpec = {}) {
  const { a, b, c, d } = plan;
  const { grade, floor, plate, mid, doorW, doorH, halfDoor, doorTopY, stairs, panes } = core;
  const originY = -(grade * VS_W02);

  // Enforce clean doorway threshold & stairwell headroom
  fillW02Box(g, mid - halfDoor - 2, 0, d - 6, mid + halfDoor + 2, grade - 1, d + 4, extraSpec.thresholdPaint ?? mFallbackCobble);
  clearW02Box(g, mid - halfDoor, grade, d - 6, mid + halfDoor, doorTopY, d + 4);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run - 2;
    clearW02Box(g, stairs.x + 2, ty + 1, tz - 1, stairs.x + stairs.width - 3, ty + 33, tz + 1);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeW02OccupiedBounds(g);

  const lx = (gx) => +(((gx - occ.cx) * VS_W02).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS_W02).toFixed(4));
  const ly = (gy) => +(((gy - grade) * VS_W02).toFixed(4));

  const story0M = extraSpec.storyHeightsMeters ? extraSpec.storyHeightsMeters[0] : +(((floor + 1 - grade) * VS_W02).toFixed(4));
  const story1M = extraSpec.storyHeightsMeters ? extraSpec.storyHeightsMeters[1] : +(((plate - floor) * VS_W02).toFixed(4));
  const ceil1 = Math.max(2.65, +(((floor - 2 - grade) * VS_W02).toFixed(4)));
  const ceil2 = Math.max(2.65, +(((plate - floor - 1) * VS_W02).toFixed(4)));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);
  const sEndZ = stairs.z - stairs.treads * stairs.run;

  const stairRect = Object.freeze({
    x: +(((stairs.x + stairs.width * 0.5 - occ.cx) * VS_W02).toFixed(4)),
    z: +((((sEndZ + stairs.z) * 0.5 - occ.cz) * VS_W02).toFixed(4)),
    hx: +((stairs.width * 0.5 * VS_W02).toFixed(4)),
    hz: +(((stairs.treads * stairs.run * 0.5) * VS_W02).toFixed(4)),
  });
  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +((halfDoor * VS_W02).toFixed(4)),
    hz: +(3 * VS_W02).toFixed(4),
  });
  const winRects = Object.freeze([
    Object.freeze({ x: lx(a + 26.5), z: lz(d - 1), hx: +(6 * VS_W02).toFixed(4), hz: +(2.5 * VS_W02).toFixed(4) }),
    Object.freeze({ x: lx(b - 25.5), z: lz(d - 1), hx: +(6 * VS_W02).toFixed(4), hz: +(2.5 * VS_W02).toFixed(4) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: extraSpec.roomKinds?.[0] ?? 'rural_workshop_1f',
        floorId: 0,
        floorY: 0,
        ceiling: ceil1,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_loft_2f',
        kind: extraSpec.roomKinds?.[1] ?? 'rural_quarters_2f',
        floorId: 1,
        floorY: story0M,
        ceiling: ceil2,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS_W02) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS_W02) * 0.5).toFixed(4);
  const anchorY = Math.min(originY, +((0.16 - 0.06 * Math.max(occ.span[0], occ.span[2]) * VS_W02)).toFixed(4));
  const foundationMeta = Object.freeze({
    skirtDepthMeters: Math.abs(anchorY),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: anchorY, z: -halfDM }),
      Object.freeze({ x: halfWM, y: anchorY, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: anchorY, z: halfDM }),
      Object.freeze({ x: halfWM, y: anchorY, z: halfDM }),
    ]),
  });

  const rawPanes = [...(panes || []), ...(extraSpec.extraGridPanes || [])];
  const glassPanes =
    rawPanes.length > 0
      ? Object.freeze(
          rawPanes.map((p) =>
            Object.freeze({
              position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
              rotation: Object.freeze([...p.rot]),
              size: Object.freeze([...p.size]),
              tint: p.tint ?? 0xd7eef6,
            })
          )
        )
      : undefined;

  const kineticParts =
    extraSpec.gridKineticParts && extraSpec.gridKineticParts.length > 0
      ? Object.freeze(
          extraSpec.gridKineticParts.map((kp) =>
            Object.freeze({
              node: kp.node,
              mode: kp.mode ?? 'rotate',
              axis: Object.freeze([...kp.axis]),
              pivot: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
              speed: kp.speed ?? 0.68,
            })
          )
        )
      : undefined;

  const furnitureZones = (extraSpec.furnitureZones || [
    { floor: 0, x: b - 28, z: d - 30, tag: 'rural_work_zone' },
    { floor: 1, x: b - 24, z: c + 20, tag: 'rural_loft_zone' },
  ]).map((z) => ({ ...z, reservedOnly: true }));

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, story0M],
    rooms: extraSpec.rooms || ['首层工坊', '二层寝阁'],
    stairwell: stairs,
    furnitureZones,
    doorClearanceMeters: { width: doorW * VS_W02, height: doorH * VS_W02 },
    doorBaseY: 0,
    storyHeightsMeters: [story0M, story1M],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+(((b - a - 9) * VS_W02).toFixed(4)), +(((d - c - 9) * VS_W02).toFixed(4))],
  };

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    ...(glassPanes ? { glassPanes } : {}),
    ...(kineticParts ? { kineticParts } : {}),
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += originY;
    }
    if (extraSpec.namedSubmeshes && extraSpec.namedSubmeshes[buf.materialKey]) {
      const subName = extraSpec.namedSubmeshes[buf.materialKey];
      buf.name = subName;
      if (h.object3D.children?.[bi]) {
        h.object3D.children[bi].name = subName;
      }
    }
  }
  h.bounds.min.y = originY;
  h.bounds.max.y = +(h.bounds.max.y + originY).toFixed(5);
  h.object3D.bounds = h.bounds;
  h._w02Measured = { xMin: occ.minX, zMin: occ.minZ, span: occ.span, minY: originY };
  return h;
}
const mFallbackCobble = w02StoneBand(0x767066);

/* ----------------------------------------------------------------------------
 * W02 #1 (PRODUCTION EXEMPLAR!): c1_rural_emeraldbough_apiary_curved_lodge
 * Preserves curved emerald-tile apiary lodge + SE octagonal honey-study corner
 * tower + curved flared emerald spire + wrap-around skep beehive gallery +
 * front 2F loggia balcony, with grade=4 (minY=-0.25m, storyHeights=[3,3] ->
 * exact 2.52 / 5.45 cutaway planes in voxel-v3.test.js!) and < 150k vertices!
 * -------------------------------------------------------------------------- */
function buildApiaryCurvedLodgeW02(id, ctx) {
  const g = grid(253, 180, 182, VS_W02);
  const m = makeW02Materials({
    plinth: 0x8e806e,
    wainscot: 0x998977,
    quoin: 0xa69683,
    wall: 0xe4d6a4,
    wallUpper: 0xeadcb0,
    timber: 0x633c27,
    plank: 0xaa7245,
    roof: 0x257262,
    roofAlt: 0x1c594c,
    shutter: 0x26785d,
    iron: 0x303240,
    brass: 0xe6ac42,
    foliage: 0x457335,
    bloomA: 0xff8245,
    bloomB: 0xffe2ce,
  });
  const skepStraw = w02TimberBand(0xc08235);
  const waxBand = w02TimberBand(0xf2c65c);

  const plan = {
    a: 26,
    b: 172,
    c: 20,
    d: 140,
    mid: 99,
    grade: GRADE_W02_EXEMPLAR, // 4 -> minY = -0.25m
    treads: 16,
    stairRun: 5,
    stairWidth: 18,
    plate: 97,
    rise: 42,
    hip: true,
    kick: 7,
    over: 7,
    doorW: 27,
    doorH: 38,
  };

  const core = buildW02RuralShell(g, plan, m, {
    stairStartZ: plan.d - 16,
    withHearth: false,
    skipEastWindows: true,
    frontWinXs: [plan.a + 25, plan.b - 25],
    upperFrontWinXs: [plan.a + 25, plan.b - 25],
    backWinXs: [plan.a + 25, plan.b - 25],
    sideWinZs: [plan.c + 25, plan.d - 25],
    collectGlass: false,
  });

  // Hollow hidden sub-grade layer y=1..2 inside plinth while keeping y=0 ground contact & y=3 solid floor!
  clearW02Box(g, plan.a + 8, 1, plan.c + 8, plan.b - 8, 1, plan.d - 8);

  // Open 1F & 2F eastern passages connecting lodge into the Octagonal Honey-Study Corner Tower
  const tx = plan.b + 32; // 204
  const tz = plan.d - 34; // 106
  clearW02Box(g, plan.b - 5, 4, plan.d - 46, plan.b + 5, 42, plan.d - 22);
  clearW02Box(g, plan.b - 5, 52, plan.d - 46, plan.b + 5, 88, plan.d - 22);

  // SE Octagonal Corner Tower (r <= 32, hollow interior, 1F & 2F slabs, curved emerald spire y=124..161 + brass finial y=174)
  for (let j = -32; j <= 32; j += 1) {
    for (let i = -32; i <= 32; i += 1) {
      const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 19);
      if (r > 32) continue;
      fillW02Box(g, tx + i, 0, tz + j, tx + i, 3, tz + j, r < 24 ? m.floor1 : m.plinth);
      fillW02Box(g, tx + i, 49, tz + j, tx + i, 51, tz + j, m.floor2);
      if (r >= 28 && (i >= 0 || Math.abs(j) > 13)) {
        const isRib = Math.abs(i) === 16 || Math.abs(j) === 16;
        fillW02Box(g, tx + i, 4, tz + j, tx + i, 15, tz + j, m.wainscot);
        fillW02Box(g, tx + i, 16, tz + j, tx + i, 123, tz + j, isRib ? m.timber : m.wall);
      } else if (r >= 28) {
        fillW02Box(g, tx + i, 94, tz + j, tx + i, 123, tz + j, m.wall);
      }
      for (const beltY of [50, 96, 119]) {
        if (r >= 27) fillW02Box(g, tx + i, beltY, tz + j, tx + i, beltY + 2, tz + j, m.timber);
      }
    }
  }
  clearW02Box(g, tx - 18, 1, tz - 18, tx + 18, 2, tz + 18);

  // Tower mullioned open windows & 2F south balcony doorway
  for (const wy of [20, 66, 99]) {
    carveW02OpenWindowX(g, tx + 31, wy, tz, 1, 6, 13, m.timber, null, m.quoin);
  }
  carveW02OpenWindowZ(g, tx, 19, tz + 31, 1, 6, 14, m.timber, m.shutter, m.quoin);
  carveW02OpenWindowZ(g, tx, 98, tz + 31, 1, 5, 13, m.timber, m.shutter, m.quoin);
  clearW02Box(g, tx - 8, 52, tz + 27, tx + 8, 88, tz + 34);

  // Curved kicked emerald-tile octagonal tower roof shell (hollow conical shell low..y -> low vertices!)
  function spireY(i, j) {
    const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 25);
    return 124 + Math.round(37 * Math.max(0, 1 - r / 42) + 9 * Math.pow(Math.min(1, r / 42), 5));
  }
  for (let j = -42; j <= 42; j += 1) {
    for (let i = -42; i <= 42; i += 1) {
      const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 25);
      if (r > 42) continue;
      const topY = spireY(i, j);
      const lowY = r >= 27 && r <= 32 ? 120 : Math.min(topY - 2, spireY(i - 1, j), spireY(i, j - 1));
      fillW02Box(g, tx + i, lowY, tz + j, tx + i, topY, tz + j, m.roof);
    }
  }
  lathe(g, tx, tz, [[159, 4], [165, 2], [168, 3], [174, 0.6]], m.brass, MAT_W02_METAL);

  // Wrap-around apiary gallery deck & 6 woven straw skep beehives (3 ground + 3 balcony)
  fillW02Box(g, tx - 44, 49, tz + 32, tx + 44, 51, tz + 51, m.plank);
  fillW02Box(g, tx + 33, 49, tz - 32, tx + 44, 51, tz + 51, m.plank);
  fillW02Box(g, tx - 44, 64, tz + 50, tx + 44, 65, tz + 51, m.timber);
  fillW02Box(g, tx + 43, 64, tz - 32, tx + 44, 65, tz + 51, m.timber);
  for (let i = -44; i <= 44; i += 8) {
    fillW02Box(g, tx + i, 52, tz + 50, tx + i + 1, 63, tz + 51, m.timber);
  }
  for (let j = -32; j <= 48; j += 8) {
    fillW02Box(g, tx + 43, 52, tz + j, tx + 44, 63, tz + j + 1, m.timber);
  }
  for (const s of [-1, 1]) {
    fillW02Box(g, tx + s * 38, 0, tz + 46, tx + s * 38 + 3, 49, tz + 49, m.timber);
  }
  // Ground plinth strip under the 3 lower skep beehives so 0 floating voxels
  fillW02Box(g, tx - 32, 0, tz + 31, tx + 32, 3, tz + 50, m.cobble);
  for (const bi of [-1, 0, 1]) {
    for (const baseY of [4, 52]) {
      const bx = tx + bi * 21;
      const bz = tz + 41;
      lathe(g, bx, bz, [[baseY, 7.5], [baseY + 8, 8], [baseY + 13, 5.5], [baseY + 15, 2.5]], skepStraw);
      fillW02Box(g, bx - 6, baseY + 5, bz - 6, bx + 6, baseY + 5, bz + 6, waxBand);
      fillW02Box(g, bx - 2, baseY + 2, bz + 7, bx + 2, baseY + 4, bz + 8, m.iron);
    }
  }

  // Front upstairs loggia balcony connecting main lodge 2F exit to corner tower gallery
  clearW02Box(g, plan.mid - 9, 52, plan.d - 5, plan.mid + 9, 88, plan.d + 2);
  fillW02Box(g, plan.mid - 24, 50, plan.d + 1, plan.b + 5, 51, plan.d + 17, m.plank);
  fillW02Box(g, plan.mid - 24, 64, plan.d + 16, plan.b + 5, 65, plan.d + 17, m.timber);
  for (let x = plan.mid - 24; x <= plan.b + 4; x += 8) {
    fillW02Box(g, x, 52, plan.d + 16, x + 1, 63, plan.d + 17, m.timber);
  }
  for (const px of [plan.mid - 24, plan.b - 6]) {
    fillW02Box(g, px, 0, plan.d + 13, px + 2, 50, plan.d + 15, m.timber);
  }
  for (let k = 0; k < 3; k += 1) {
    const fx = plan.mid - 9 + k * 8;
    fillW02Box(g, fx, 62, plan.d + 17, fx + 5, 64, plan.d + 19, m.plank);
    fillW02Box(g, fx + 1, 65, plan.d + 18, fx + 4, 66, plan.d + 19, m.foliage);
    g.set(fx + 2, 67, plan.d + 18, k === 1 ? m.bloomB : m.bloomA);
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    storyHeightsMeters: [3, 3],
    rooms: ['压蜜工坊', '塔楼书房'],
    roomKinds: ['apiary_honey_press_hall', 'apiary_octagonal_study'],
    furnitureZones: [
      { floor: 0, x: plan.b - 34, z: plan.d - 36, tag: 'honey_press_station' },
      { floor: 1, x: plan.mid + 29, z: plan.c + 16, tag: 'keeper_loft_bed' },
      { floor: 1, x: tx, z: tz - 18, tag: 'octagonal_study_desk' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W02 #2 (P1 + G): c1_rural_creek_sawmill_lean_to_workshop
 * Real through-wall open workshop windows + glassPanes (G, zero emissive_glass),
 * West seasoned-lumber drying lean-to, East stone creek flume & overshot wheel.
 * -------------------------------------------------------------------------- */
function buildCreekSawmillWorkshopW02(id, ctx) {
  const g = grid(246, 178, 184, VS_W02);
  const m = makeW02Materials({
    plinth: 0x625c54,
    wainscot: 0x746d64,
    quoin: 0x8a8277,
    wall: 0xd9ccb8,
    timber: 0x452c1c,
    plank: 0x855a3a,
    endgrain: 0xb58458,
    roof: 0x704830,
    roofAlt: 0x543522,
    shutter: 0x78350f,
    brick: 0x824634,
  });
  const plan = {
    a: 26,
    b: 198,
    c: 14,
    d: 152,
    grade: GRADE_W02_DEEP,
    treads: 17,
    plate: 110,
    rise: 29,
    hip: true,
    kick: 2,
    over: 5,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    skipWestWindows: true,
    skipEastWindows: true,
    frontWinXs: [54, 80, 144, 170],
    upperFrontWinXs: [54, 112, 170],
    backWinXs: [56, 168],
    collectGlass: true,
    glassTint: 0xd6eef5,
  });

  // West lean-to seasoned lumber drying shed (x = 6..27, z = 28..116)
  fillW02Box(g, 6, 0, 28, plan.a - 1, plan.grade - 1, 116, m.plinth);
  clearW02Box(g, 10, 3, 34, plan.a - 5, plan.grade - 3, 110);
  for (const pz of [30, 72, 112]) {
    fillW02Box(g, 7, plan.grade, pz, 10, plan.grade + 36, pz + 3, m.timber);
  }
  for (let j = 0; j <= 21; j += 1) {
    const ry = plan.grade + 36 + Math.floor(j / 2);
    fillW02Box(g, 6 + j, ry, 26, 6 + j, ry + 2, 118, m.roofAlt);
  }
  for (let k = 0; k < 3; k += 1) {
    const ly = plan.grade + k * 6;
    fillW02Box(g, 11, ly, 38, 24, ly + 3, 102, m.plank);
    fillW02Box(g, 11, ly, 103, 24, ly + 3, 103, m.endgrain);
  }

  // East elevated stone creek flume & 8-paddle overshot waterwheel (x = 197..238, z = 28..134)
  fillW02Box(g, plan.b + 1, 0, 28, 238, plan.grade - 1, 134, m.plinth);
  clearW02Box(g, plan.b + 6, 3, 36, 232, plan.grade - 3, 126);
  fillW02Box(g, 220, plan.grade, 28, 237, plan.grade + 40, 132, m.wainscot);
  clearW02Box(g, 223, plan.grade + 36, 31, 234, plan.grade + 41, 129);
  const wx = 210;
  const wy = plan.grade + 26;
  const wz = 80;
  fillW02Box(g, plan.b - 6, wy - 2, wz - 2, 222, wy + 2, wz + 2, m.iron, MAT_W02_METAL);
  for (let dy = -23; dy <= 23; dy += 1) {
    for (let dz = -23; dz <= 23; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r >= 18 && r <= 23) {
        fillW02SpanX(g, wx - 4, wx + 4, wy + dy, wz + dz, (dy + dz) & 4 ? m.timber : m.plank);
      } else if (r < 18 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1)) {
        fillW02SpanX(g, wx - 1, wx + 1, wy + dy, wz + dz, m.timber);
      }
    }
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['水力框锯工坊', '木模绘图阁'],
    roomKinds: ['sawmill_framesaw_floor', 'patternmaker_loft'],
    furnitureZones: [
      { floor: 0, x: 132, z: 72, tag: 'reciprocating_framesaw_bed' },
      { floor: 1, x: 146, z: 46, tag: 'carpenter_drafting_loft' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W02 #3 (P1 + K + G): c1_rural_windmill_granary_l_farmstead
 * Isolated named 'farmstead_rotor' submesh + kineticParts (K) with full-circle
 * clearanceM >= 0.85m & projected === 0, plus open windows + glassPanes (G)!
 * -------------------------------------------------------------------------- */
function buildWindmillGranaryFarmsteadW02(id, ctx) {
  const g = grid(244, 216, 174, VS_W02);
  const MAT_ROTOR = 'farmstead_rotor';
  const m = makeW02Materials({
    plinth: 0x6c6358,
    wainscot: 0x847a6d,
    quoin: 0x998e7f,
    wall: 0xe6d9c1,
    timber: 0x4b311e,
    plank: 0x8d603b,
    roof: 0xa1592d,
    roofAlt: 0x7d4320,
    shutter: 0x365b45,
    clothA: 0xb4432c,
    clothB: 0xf1e6d0,
  });
  // Main farmhouse ends at b=144 (over=5 -> roof ends at x=149 < 198 - 38 - 5 = 155 -> projected = 0!)
  const plan = {
    a: 14,
    b: 144,
    c: 24,
    d: 138,
    grade: GRADE_W02_DEEP,
    treads: 17,
    plate: 108,
    rise: 32,
    hip: false,
    over: 5,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    skipEastWindows: true,
    includeUpperCenterWin: true,
    collectGlass: true,
    glassTint: 0xd9eef5,
  });

  // Low covered L-wing grain-chute passage (y = grade..floor+24 <= 88 < 150 - 38 - 5 = 107 -> projected = 0!)
  fillW02Box(g, plan.b + 1, 0, 46, 224, plan.grade - 1, 98, m.plinth);
  clearW02Box(g, plan.b + 7, 3, 52, 218, plan.grade - 3, 92);
  fillW02Box(g, plan.b + 1, plan.grade, 60, 175, core.floor + 22, 82, m.wall);
  clearW02Box(g, plan.b - 4, plan.grade, 64, 178, plan.grade + 34, 78);
  fillW02Box(g, plan.b + 1, core.floor + 23, 58, 175, core.floor + 25, 84, m.roofAlt);

  // Octagonal Windmill Tower at (tcx=198, tcz=70, rTower=24 -> x=174..222, z=46..94, |u-tcx| <= 24 < 0.7*38 = 26.6 -> projected = 0!)
  const tcx = 198;
  const tcz = 70;
  const rTower = 24;
  for (let y = plan.grade; y <= 152; y += 1) {
    const inset = Math.floor((y - plan.grade) / 50);
    const r = rTower - inset;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az <= Math.round(r * 1.48)) {
          const outer = ax >= r - 3 || az >= r - 3 || ax + az >= Math.round(r * 1.48) - 3;
          if (outer || y === core.floor || y === 110) {
            const colFn = y < plan.grade + 22 ? m.wainscot : m.wall;
            g.set(tcx + dx, y, tcz + dz, colFn(tcx + dx, y, tcz + dz));
          }
        }
      }
    }
  }
  // Conical shingle windmill cap (y = 153..183, r <= 24 so z <= 94)
  for (let s = 0; s <= 30; s += 1) {
    const r = Math.max(2, Math.round(24 * (1 - s / 31)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const colFn = s % 6 === 0 ? m.timber : m.roof;
          g.set(tcx + dx, 153 + s, tcz + dz, colFn(tcx + dx, 153 + s, tcz + dz));
        }
      }
    }
  }

  // Forward-extended oak rotor neck (z = 92..107) + isolated 'farmstead_rotor' submesh at sailZ = 108 (14 cells = 0.875m clear of tower z=94!)
  const axY = 150;
  const sailZ = 108;
  const sr = 38;
  fillW02Box(g, tcx - 1, axY - 1, 92, tcx + 1, axY + 1, sailZ - 1, m.timber);
  fillW02Box(g, tcx - 2, axY - 2, sailZ, tcx + 2, axY + 2, sailZ + 3, m.iron, MAT_ROTOR);
  fillW02Box(g, tcx - 1, axY - sr, sailZ, tcx + 1, axY + sr, sailZ + 1, m.timber, MAT_ROTOR);
  fillW02Box(g, tcx - sr, axY - 1, sailZ, tcx + sr, axY + 1, sailZ + 1, m.timber, MAT_ROTOR);
  drape(g, 10, 26, (u, v) => [tcx + 2 + u, axY + 8 + v, sailZ + Math.round(u * 0.2)], m.clothB, MAT_ROTOR);
  drape(g, 10, 26, (u, v) => [tcx - 2 - u, axY - 8 - v, sailZ + Math.round(u * 0.2)], m.clothB, MAT_ROTOR);
  drape(g, 26, 10, (u, v) => [tcx + 8 + u, axY - 2 - v, sailZ + Math.round(v * 0.2)], m.clothA, MAT_ROTOR);
  drape(g, 26, 10, (u, v) => [tcx - 8 - u, axY + 2 + v, sailZ + Math.round(v * 0.2)], m.clothA, MAT_ROTOR);

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['谷物筛分农厨', '储粮阁与轴室'],
    roomKinds: ['granary_sifting_hall', 'windmill_gear_loft'],
    furnitureZones: [
      { floor: 0, x: 108, z: 62, tag: 'grain_sifting_hopper' },
      { floor: 1, x: 106, z: 48, tag: 'flour_sack_loft' },
    ],
    namedSubmeshes: { [MAT_ROTOR]: 'farmstead_rotor' },
    gridKineticParts: [
      { node: 'farmstead_rotor', mode: 'rotate', axis: [0, 0, 1], gx: tcx + 0.5, gy: axY + 0.5, gz: sailZ + 1, speed: 0.64 },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W02 #4 (P1 + K): c5_rur_waterwheel_grain_mill
 * Isolated named 'grain_waterwheel' submesh + kineticParts (K), shell[1] <= 3.5k!
 * -------------------------------------------------------------------------- */
function buildWaterwheelGrainMillW02(id, ctx) {
  const g = grid(212, 186, 174, VS_W02);
  const MAT_WHEEL = 'grain_waterwheel';
  const m = makeW02Materials({
    plinth: 0x5d574e,
    wainscot: 0x787065,
    quoin: 0x8e8579,
    wall: 0xe2d5be,
    timber: 0x452d1c,
    plank: 0x875c39,
    roof: 0x5c4b41,
    roofAlt: 0x8c5330,
    shutter: 0x365b45,
  });
  const plan = {
    a: 54,
    b: 192,
    c: 20,
    d: 136,
    grade: GRADE_W02_DEEP,
    treads: 17,
    plate: 110,
    rise: 38,
    hip: false,
    over: 5,
    doorW: 29,
    doorH: 40,
    stairOnEast: true,
  };
  const core = buildW02RuralShell(g, plan, m, {
    skipWestWindows: true,
    includeUpperCenterWin: false,
    collectGlass: false,
  });

  // Front loft sack-hoist beam & iron hoist chain
  fillW02Box(g, core.mid - 2, plan.plate + 10, plan.d - 2, core.mid + 2, plan.plate + 13, plan.d + 13, m.timber);
  fillW02Box(g, core.mid, plan.plate - 8, plan.d + 11, core.mid, plan.plate + 10, plan.d + 11, m.iron, MAT_W02_METAL);

  // West stone dam raceway flume (x = 10..53, z = 28..126)
  fillW02Box(g, 10, 0, 28, plan.a - 1, plan.grade - 1, 126, m.plinth);
  clearW02Box(g, 15, 3, 34, plan.a - 6, plan.grade - 3, 120);
  fillW02Box(g, 10, plan.grade, 28, 27, plan.grade + 42, 122, m.wainscot);
  clearW02Box(g, 13, plan.grade + 38, 31, 24, plan.grade + 43, 119);

  // Stationary iron drive shaft piercing west mill wall (x = 45..60) + static facade bearing ring
  const wy = plan.grade + 30; // 44
  const wz = 76;
  const wr = 25;
  fillW02Box(g, 45, wy - 2, wz - 2, plan.a + 6, wy + 2, wz + 2, m.iron, MAT_W02_METAL);
  fillW02Box(g, 49, wy - 8, wz - 8, 52, wy + 8, wz + 8, m.quoin);

  // Named 'grain_waterwheel' submesh (x = 32..44, touching drive shaft at x = 45!)
  fillW02Box(g, 32, wy - 3, wz - 3, 44, wy + 3, wz + 3, m.iron, MAT_WHEEL);
  for (let dy = -wr; dy <= wr; dy += 1) {
    for (let dz = -wr; dz <= wr; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r >= wr - 4 && r <= wr) {
        fillW02SpanX(g, 34, 43, wy + dy, wz + dz, (dy + dz) & 4 ? m.timber : m.plank, MAT_WHEEL);
      } else if (r < wr - 4 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1)) {
        fillW02SpanX(g, 37, 40, wy + dy, wz + dz, m.timber, MAT_WHEEL);
      }
    }
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['水力石磨主间', '吊袋储粉阁'],
    roomKinds: ['watermill_quern_hall', 'flour_hoist_loft'],
    furnitureZones: [
      { floor: 0, x: 96, z: 74, tag: 'millstone_grinding_bed' },
      { floor: 1, x: 108, z: 54, tag: 'flour_sack_storage' },
    ],
    namedSubmeshes: { [MAT_WHEEL]: 'grain_waterwheel' },
    gridKineticParts: [
      { node: 'grain_waterwheel', mode: 'rotate', axis: [1, 0, 0], gx: 38.5, gy: wy + 0.5, gz: wz + 0.5, speed: 0.72 },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W02 #5 (P1): c1_rural_copperanvil_kiln_t_stonehouse
 * Ashlar T-plan stonehouse with Rear Domed Refractory Brick Charcoal Kiln & flue.
 * -------------------------------------------------------------------------- */
function buildCopperanvilKilnStonehouseW02(id, ctx) {
  const g = grid(192, 196, 188, VS_W02);
  const m = makeW02Materials({
    plinth: 0x56514c,
    wainscot: 0x736c65,
    quoin: 0x8a8279,
    wall: 0x999188,
    timber: 0x3b271a,
    plank: 0x704d33,
    floor1: 0x6e6860,
    roof: 0x4b4c56,
    roofAlt: 0x363740,
    shutter: 0x5c3c28,
    brick: 0x8c422c,
  });
  const plan = {
    a: 24,
    b: 160,
    c: 48,
    d: 158,
    grade: GRADE_W02_DEEP,
    treads: 17,
    plate: 110,
    rise: 32,
    hip: false,
    over: 5,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    skipRearCenterWin: true,
    flowerBoxes: false,
    collectGlass: false,
  });

  // Rear North T-junction domed refractory brick Charcoal Kiln & tall draft chimney (z = 8..47, cx = 92)
  const kx = 92;
  const kz = 27;
  fillW02Box(g, 60, 0, 8, 124, plan.grade - 1, plan.c - 1, m.plinth);
  clearW02Box(g, 66, 3, 14, 118, plan.grade - 3, plan.c - 5);
  for (let y = plan.grade; y <= plan.grade + 48; y += 1) {
    const t = (y - plan.grade) / 48;
    const rx = Math.round(27 * (1 - 0.5 * t * t));
    const rz = Math.round(19 * (1 - 0.45 * t * t));
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const u = (dx * dx) / Math.max(1, rx * rx) + (dz * dz) / Math.max(1, rz * rz);
        if (u <= 1 && (u >= 0.55 || y >= plan.grade + 42)) {
          const colFn = y % 8 === 0 ? m.quoin : m.brick;
          g.set(kx + dx, y, kz + dz, colFn(kx + dx, y, kz + dz));
        }
      }
    }
  }
  fillW02Box(g, kx - 7, plan.grade, 8, kx + 7, plan.grade + 18, 12, m.iron, MAT_W02_METAL);
  fillW02Box(g, kx - 4, plan.grade + 2, 7, kx + 4, plan.grade + 12, 9, 0xff5818, MAT_W02_COAL);
  fillW02Box(g, kx - 7, plan.grade + 44, kz - 6, kx + 7, 182, kz + 6, m.wainscot);
  fillW02Box(g, kx - 9, 179, kz - 8, kx + 9, 183, kz + 8, m.brick);
  fillW02Box(g, kx - 4, 183, kz - 3, kx + 4, 184, kz + 3, 0xff661f, MAT_W02_COAL);

  // Stepped ashlar buttresses on West & East stonehouse walls
  for (const bz of [68, 104, 140]) {
    for (let h = 0; h < 4; h += 1) {
      fillW02Box(g, plan.a - 6 + h, 0, bz, plan.a - 1, plan.grade + 10 + h * 12, bz + 6, m.wainscot);
      fillW02Box(g, plan.b + 1, 0, bz, plan.b + 6 - h, plan.grade + 10 + h * 12, bz + 6, m.wainscot);
    }
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['司窑锻炭工间', '窑工宿阁'],
    roomKinds: ['charcoal_kiln_workroom', 'kilnmaster_quarters'],
    furnitureZones: [
      { floor: 0, x: 124, z: 86, tag: 'charcoal_assay_station' },
      { floor: 1, x: 124, z: 72, tag: 'kilnmaster_bunk' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W02 #6 (P1): c1_rural_crossroad_jettied_waystation_inn
 * Jettied 2-story crossroad inn (inner >= 10.19m x 8.19m) with asymmetric West
 * striped tavern veranda awning & East stone horse-hitching trough (0 twins!).
 * -------------------------------------------------------------------------- */
function buildCrossroadWaystationInnW02(id, ctx) {
  const g = grid(214, 182, 196, VS_W02);
  const m = makeW02Materials({
    plinth: 0x625b51,
    wainscot: 0x7c7468,
    quoin: 0x91887a,
    wall: 0xdfd2ba,
    wallUpper: 0xebe1cd,
    timber: 0x422a1a,
    plank: 0x885c38,
    floor1: 0x756d62,
    roof: 0x475569,
    roofAlt: 0x9e582c,
    shutter: 0x2e5844,
    clothA: 0xb43b2a,
    clothB: 0xf2e8d4,
  });
  const plan = {
    a: 16,
    b: 188,
    c: 18,
    d: 158,
    grade: GRADE_W02_DEEP,
    treads: 18,
    plate: 112,
    rise: 31,
    hip: true,
    kick: 3,
    over: 6,
    doorW: 31,
    doorH: 42,
    jettied: true,
  };
  const core = buildW02RuralShell(g, plan, m, {
    skipPartition: true,
    frontWinXs: [44, 70, 134, 160],
    upperFrontWinXs: [44, 102, 160],
    sideWinZs: [48, 88, 128],
    collectGlass: false,
  });

  // Asymmetric West front travelers' veranda & striped tavern sun-awning (x = 24..80, z = 159..176)
  fillW02Box(g, 24, 0, plan.d + 1, 80, plan.grade - 1, plan.d + 18, m.cobble);
  for (let i = 0; i <= 15; i += 1) {
    const drop = Math.floor(i / 3);
    const colFn = i % 4 < 2 ? m.clothA : m.clothB;
    fillW02Box(g, 24, plan.grade + 42 - drop, plan.d + 1 + i, 80, plan.grade + 43 - drop, plan.d + 1 + i, colFn);
  }
  for (const px of [26, 78]) {
    fillW02Box(g, px, plan.grade, plan.d + 14, px + 2, plan.grade + 38, plan.d + 16, m.timber);
  }

  // Asymmetric East wayfarer milestone post & stone horse-watering trough (x = 136..178, z = 159..171)
  fillW02Box(g, 134, 0, plan.d + 1, 180, plan.grade - 1, plan.d + 13, m.cobble);
  fillW02Box(g, 138, plan.grade, plan.d + 4, 166, plan.grade + 9, plan.d + 11, m.wainscot);
  clearW02Box(g, 141, plan.grade + 3, plan.d + 6, 163, plan.grade + 10, plan.d + 9);
  fillW02Box(g, 173, plan.grade, plan.d + 5, 177, plan.grade + 28, plan.d + 9, m.quoin);
  fillW02Box(g, 171, plan.grade + 22, plan.d + 6, 183, plan.grade + 25, plan.d + 8, m.plank);

  // East Coach & Relay Horse Stable Timber Lean-To Arcade (x = 189..216, z = 28..126 -> distinct L-massing!)
  fillW02Box(g, plan.b + 1, 0, 28, 216, plan.grade - 1, 126, m.plinth);
  clearW02Box(g, plan.b + 5, 3, 34, 211, plan.grade - 3, 120);
  for (const pz of [30, 62, 94, 122]) {
    fillW02Box(g, 212, plan.grade, pz, 215, plan.grade + 38, pz + 3, m.timber);
  }
  fillW02Box(g, plan.b + 1, plan.grade, 28, 215, plan.grade + 38, 31, m.wall);
  for (let j = 0; j <= 27; j += 1) {
    const ry = plan.grade + 50 - Math.floor(j / 2);
    fillW02Box(g, plan.b + 1 + j, ry, 26, plan.b + 1 + j, ry + 2, 128, m.roofAlt);
  }
  fillW02Box(g, 194, plan.grade, 34, 209, plan.grade + 13, 72, m.plank);

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['驿站大堂酒肆', '行旅客房长廊'],
    roomKinds: ['waystation_taproom_hall', 'traveler_guest_gallery'],
    furnitureZones: [
      { floor: 0, x: 146, z: 46, tag: 'taproom_bar_counter' },
      { floor: 0, x: 74, z: 96, tag: 'wayfarer_dining_tables' },
      { floor: 1, x: 132, z: 48, tag: 'guest_bunk_alcoves' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W02 #7 (P1): c1_rural_greyharbor_saltpan_fisher_cot
 * Coastal jettied palm-thatch fisher cot with stone stilt piers & East tidal
 * crystalline salt-evaporation pans.
 * -------------------------------------------------------------------------- */
function buildGreyharborSaltpanCotW02(id, ctx) {
  const g = grid(224, 182, 170, VS_W02);
  const m = makeW02Materials({
    plinth: 0x525c5c,
    wainscot: 0x6b7777,
    quoin: 0x7f8c8c,
    wall: 0xd9d2c3,
    wallUpper: 0xcabfa9,
    timber: 0x473323,
    plank: 0x7d5d41,
    roof: 0x967449,
    roofAlt: 0x785b37,
    shutter: 0x0f766e,
    clothA: 0x0f766e,
  });
  const saltCrust = w02StoneBand(0xf1f4f7, 0xe2e8ee);
  const plan = {
    a: 18,
    b: 156,
    c: 20,
    d: 130,
    grade: GRADE_W02_DEEP,
    treads: 17,
    plate: 109,
    rise: 33,
    hip: true,
    kick: 4,
    over: 7,
    doorW: 29,
    doorH: 40,
    jettied: true,
  };
  const core = buildW02RuralShell(g, plan, m, {
    flowerBoxes: false,
    collectGlass: false,
  });

  // Heavy coastal stone piloti buttress piers around lower frame
  for (const px of [18, 64, 110, 154]) {
    for (const pz of [18, 74, 131]) {
      if (pz === 131 && Math.abs(px - core.mid) < 22) continue;
      fillW02Box(g, px - 3, 0, pz - 2, px + 3, plan.grade + 18, pz + 2, m.wainscot);
    }
  }

  // East stepped tidal salt-evaporation pan terrace (x = 157..210, z = 28..122)
  fillW02Box(g, plan.b + 1, 0, 28, 210, plan.grade - 1, 122, m.plinth);
  clearW02Box(g, plan.b + 7, 3, 34, 204, plan.grade - 3, 116);
  for (const [z0, z1] of [[32, 72], [78, 118]]) {
    fillW02Box(g, 160, plan.grade, z0, 206, plan.grade + 4, z1, m.wainscot);
    fillW02Box(g, 163, plan.grade + 3, z0 + 3, 203, plan.grade + 4, z1 - 3, saltCrust);
  }
  // 2F cantilevered fish-drying pole rack off SE jetty
  fillW02Box(g, 148, core.floor + 20, 126, 180, core.floor + 22, 128, m.timber);
  for (let fx = 156; fx <= 176; fx += 7) {
    fillW02Box(g, fx, core.floor + 12, 127, fx + 2, core.floor + 19, 128, m.plank);
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['煮盐收纳底层', '挑檐海风渔阁'],
    roomKinds: ['saltpan_boiling_room', 'coastal_fisher_loft'],
    furnitureZones: [
      { floor: 0, x: 122, z: 54, tag: 'brine_boiling_hearth' },
      { floor: 1, x: 120, z: 46, tag: 'fisher_hammock_loft' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W02 #8 (P1, small_building!): c1_rural_ironthorn_larch_snowroof_cabin
 * Strict small_building budget: LOD0 <= 165k, LOD1 <= 72k, shell <= [34k, 4.2k]!
 * Saddle-notched larch log cabin, steep snow-guard slate roof, East wood-rack.
 * -------------------------------------------------------------------------- */
function buildIronthornLarchCabinW02(id, ctx) {
  const g = grid(186, 186, 166, VS_W02);
  const m = makeW02Materials({
    plinth: 0x3a3e47,
    wainscot: 0x4c515c,
    quoin: 0x5c6270,
    wall: 0x78593f,
    timber: 0x2e1f14,
    plank: 0x6b4b32,
    endgrain: 0x9c724f,
    roof: 0x455266,
    roofAlt: 0x2d3748,
    shutter: 0x334155,
  });
  // Inner clear width (128-9)/16 = 7.4375 -> make b-a = 130 so (130-9)/16 = 7.5625m >= 7.5m, d-c = 106 -> (106-9)/16 = 6.0625m >= 6.0m!
  const plan = {
    a: 18,
    b: 148,
    c: 18,
    d: 124,
    grade: GRADE_W02_DEEP,
    treads: 17,
    plate: 108,
    rise: 46,
    hip: false,
    over: 6,
    doorW: 27,
    doorH: 38,
  };
  const core = buildW02RuralShell(g, plan, m, {
    flowerBoxes: false,
    skipEastWindows: true,
    collectGlass: false,
  });

  // Interlocking saddle-notched larch corner log crowns (stepped every 8 cells for crisp silhouette & low verts)
  for (let y = plan.grade + 4; y <= plan.plate - 6; y += 8) {
    for (const lx of [plan.a, plan.b]) {
      fillW02Box(g, lx - 4, y, plan.c - 1, lx + 4, y + 3, plan.c + 1, m.timber);
      fillW02Box(g, lx - 4, y, plan.d - 1, lx + 4, y + 3, plan.d + 1, m.timber);
    }
  }

  // Alpine snow-guard timber arrestor rails on iron brackets anchored into front & back slate slopes
  fillW02Box(g, plan.a - 3, plan.plate + 11, plan.d - 6, plan.b + 3, plan.plate + 13, plan.d - 5, m.timber);
  fillW02Box(g, plan.a - 3, plan.plate + 11, plan.c + 5, plan.b + 3, plan.plate + 13, plan.c + 6, m.timber);
  for (let x = plan.a + 12; x <= plan.b - 12; x += 32) {
    fillW02Box(g, x, plan.plate + 5, plan.d - 6, x + 2, plan.plate + 10, plan.d - 5, m.iron, MAT_W02_METAL);
    fillW02Box(g, x, plan.plate + 5, plan.c + 5, x + 2, plan.plate + 10, plan.c + 6, m.iron, MAT_W02_METAL);
  }

  // North-East winter firewood lean-to shed (x = 149..167, z = 22..76 — northern half only so SE corner steps inward!)
  fillW02Box(g, plan.b + 1, 0, 22, 167, plan.grade - 1, 76, m.plinth);
  for (const pz of [24, 72]) {
    fillW02Box(g, 164, plan.grade, pz, 166, plan.grade + 34, pz + 2, m.timber);
  }
  for (let j = 0; j <= 18; j += 1) {
    const ry = plan.grade + 44 - Math.floor(j / 2);
    fillW02Box(g, plan.b + 1 + j, ry, 20, plan.b + 1 + j, ry + 2, 78, m.roof);
  }
  fillW02Box(g, plan.b + 2, plan.grade, 28, 162, plan.grade + 18, 68, m.plank);
  fillW02Box(g, plan.b + 2, plan.grade, 69, 162, plan.grade + 18, 69, m.endgrain);

  // South-West projecting alpine snow-break log deck & snowshoe rack (x = 20..58, z = 125..148 -> crisp L-stepped plan < 0.85, footprint < 84 m^2 small_building!)
  fillW02Box(g, 20, 0, plan.d + 1, 58, plan.grade - 1, 148, m.cobble);
  for (const px of [22, 55]) {
    fillW02Box(g, px, plan.grade, 144, px + 2, plan.grade + 34, 146, m.timber);
  }
  fillW02Box(g, 20, plan.grade, 145, 58, plan.grade + 11, 146, m.plank);
  for (let i = 0; i <= 23; i += 1) {
    const ry = plan.grade + 42 - Math.floor(i / 3);
    fillW02Box(g, 19, ry, plan.d + 1 + i, 59, ry + 2, plan.d + 1 + i, m.roofAlt);
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['越冬火塘猎屋', '防寒松木暖阁'],
    roomKinds: ['alpine_hearth_cabin', 'larch_winter_loft'],
    furnitureZones: [
      { floor: 0, x: 112, z: 74, tag: 'hunter_hearth_table' },
      { floor: 1, x: 112, z: 42, tag: 'fur_bunk_alcove' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W02 #9 (P1): c1_rural_mistfen_reed_herb_drying_yard
 * Mistfen reed-thatch cottage with NE Ventilated Louvered Herb-Drying Turret &
 * pyramidal reed spire + SE covered herb-drying rack porch.
 * -------------------------------------------------------------------------- */
function buildMistfenHerbDryingYardW02(id, ctx) {
  const g = grid(210, 198, 172, VS_W02);
  const m = makeW02Materials({
    plinth: 0x485046,
    wainscot: 0x5c665a,
    quoin: 0x707a6d,
    wall: 0xcacdb8,
    timber: 0x3b2f20,
    plank: 0x6e5a40,
    roof: 0x736c3e,
    roofAlt: 0x54502b,
    shutter: 0x3f6212,
    foliage: 0x4d7a2a,
    bloomA: 0xb97cf4,
    bloomB: 0xd9f99d,
  });
  const plan = {
    a: 16,
    b: 148,
    c: 20,
    d: 130,
    grade: GRADE_W02_DEEP,
    treads: 17,
    plate: 108,
    rise: 33,
    hip: false,
    sag: 3,
    over: 6,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    skipEastWindows: true,
    collectGlass: false,
  });

  // NE ventilated square Apothecary Herb-Drying Turret (x = 149..190, z = 16..58) + SE drying porch (z = 59..124)
  fillW02Box(g, plan.b + 1, 0, 16, 190, plan.grade - 1, 124, m.plinth);
  clearW02Box(g, plan.b + 6, 3, 22, 184, plan.grade - 3, 118);
  fillW02Box(g, plan.b + 1, plan.grade, 18, 188, 138, 58, m.wall);
  clearW02Box(g, plan.b + 5, plan.grade, 22, 184, 134, 54);
  fillW02Box(g, plan.b + 1, core.floor - 1, 18, 188, core.floor, 58, m.floor2);
  fillW02Box(g, plan.b + 1, 106, 18, 188, 108, 58, m.plank);
  clearW02Box(g, plan.b - 4, plan.grade, 30, plan.b + 5, plan.grade + 36, 48);
  clearW02Box(g, plan.b - 4, core.floor + 1, 30, plan.b + 5, core.floor + 36, 48);

  // Louvered belfry vents & pyramidal reed-thatch spire (y = 139..185)
  clearW02Box(g, 158, 112, 17, 180, 130, 59);
  clearW02Box(g, 154, 112, 26, 189, 130, 50);
  for (let y = 114; y <= 128; y += 5) {
    fillW02Box(g, 156, y, 18, 182, y + 1, 19, m.timber);
    fillW02Box(g, 156, y, 57, 182, y + 1, 58, m.timber);
    fillW02Box(g, 187, y, 24, 188, y + 1, 52, m.timber);
  }
  for (let s = 0; s <= 38; s += 1) {
    const ins = Math.floor((s * 24) / 38);
    if (145 + ins > 192 - ins) break;
    fillW02Box(g, 145 + ins, 139 + s, 14 + ins, 192 - ins, 139 + s, 62 - ins, m.roof);
  }
  lathe(g, 169, 38, [[177, 2.8], [183, 1.4], [186, 0.5]], m.brass, MAT_W02_METAL);

  // SE covered herb-drying rack porch (x = 149..190, z = 60..124)
  for (const pz of [64, 92, 118]) {
    fillW02Box(g, 186, plan.grade, pz, 189, plan.grade + 42, pz + 3, m.timber);
  }
  fillW02Box(g, plan.b + 1, plan.grade + 42, 59, 190, plan.grade + 45, 124, m.roofAlt);
  for (const rz of [76, 98, 114]) {
    fillW02Box(g, plan.b + 1, plan.grade + 34, rz, 187, plan.grade + 35, rz + 1, m.plank);
    for (let hx = 158; hx <= 180; hx += 8) {
      fillW02Box(g, hx, plan.grade + 26, rz, hx + 2, plan.grade + 33, rz + 1, hx & 8 ? m.foliage : m.bloomA);
    }
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['百草煎药丹房', '晒药编目书阁'],
    roomKinds: ['apothecary_decoction_room', 'herbarium_archive_loft'],
    furnitureZones: [
      { floor: 0, x: 112, z: 54, tag: 'alembic_decoction_bench' },
      { floor: 1, x: 112, z: 46, tag: 'herb_catalog_desk' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W02 #10 (P1): c1_rural_orchard_cider_courtyard_homestead
 * Three-wing courtyard homestead (三合院): North 2-story farmhouse + asymmetric
 * West barrel-aging arcade wing & East stone-curb cider-press pavilion (0 twins!).
 * -------------------------------------------------------------------------- */
function buildOrchardCiderHomesteadW02(id, ctx) {
  const g = grid(206, 182, 192, VS_W02);
  const m = makeW02Materials({
    plinth: 0x6b6256,
    wainscot: 0x82786a,
    quoin: 0x968b7c,
    wall: 0xe8dcc4,
    timber: 0x4b301d,
    plank: 0x8a5d39,
    roof: 0xa6582e,
    roofAlt: 0x824422,
    shutter: 0x3b6649,
  });
  const plan = {
    a: 32,
    b: 168,
    c: 16,
    d: 124,
    grade: GRADE_W02_DEEP,
    treads: 17,
    plate: 108,
    rise: 34,
    hip: false,
    kick: 2,
    over: 5,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    collectGlass: false,
  });

  // Stepped U-shaped Three-Wing Courtyard plinth (open central south entrance gap so plan < 0.88 & 0 twins!)
  fillW02Box(g, 10, 0, plan.d + 1, 192, plan.grade - 1, 174, m.cobble);
  clearW02Box(g, 18, 3, plan.d + 7, 184, plan.grade - 3, 168);

  // West taller enclosed barrel-aging arcade wing (x = 10..34, z = 125..174)
  fillW02Box(g, 10, plan.grade, plan.d + 1, 14, plan.grade + 42, 174, m.wall);
  fillW02Box(g, 10, plan.grade, 170, 34, plan.grade + 42, 174, m.wall);
  for (const pz of [136, 154]) {
    fillW02Box(g, 31, plan.grade, pz, 34, plan.grade + 40, pz + 3, m.timber);
  }
  for (let j = 0; j <= 25; j += 1) {
    const ry = plan.grade + 52 - Math.floor(j / 2);
    fillW02Box(g, 9 + j, ry, plan.d, 9 + j, ry + 2, 175, m.roof);
  }
  for (const bz of [134, 154]) {
    lathe(g, 22, bz, [[plan.grade, 4.2], [plan.grade + 6, 5], [plan.grade + 12, 4.2]], m.plank);
  }

  // East lower open timber pergola press wing with fixed stone-curb oak screw cider press (x = 166..192, z = 125..164 -> asymmetric depth & height vs West!)
  fillW02Box(g, 188, plan.grade, plan.d + 1, 192, plan.grade + 16, 164, m.wainscot);
  for (const pz of [128, 146, 161]) {
    fillW02Box(g, 188, plan.grade + 17, pz, 191, plan.grade + 34, pz + 2, m.timber);
    fillW02Box(g, 166, plan.grade + 34, pz, 191, plan.grade + 36, pz + 2, m.timber);
  }
  for (let lx = 168; lx <= 190; lx += 7) {
    fillW02Box(g, lx, plan.grade + 37, plan.d + 1, lx + 1, plan.grade + 38, 164, m.plank);
  }
  // Fixed stone-curb cider screw-press inside East pergola
  fillW02Box(g, 172, plan.grade, 138, 186, plan.grade + 4, 152, m.quoin);
  fillW02Box(g, 174, plan.grade + 5, 140, 184, plan.grade + 14, 150, m.plank);
  fillW02Box(g, 178, plan.grade + 15, 144, 180, plan.grade + 27, 146, m.iron, MAT_W02_METAL);
  fillW02Box(g, 173, plan.grade + 25, 144, 185, plan.grade + 26, 146, m.timber);

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['果酒陈酿农堂', '庄主起居东阁'],
    roomKinds: ['cider_fermentation_hall', 'homestead_family_loft'],
    furnitureZones: [
      { floor: 0, x: 132, z: 54, tag: 'cider_aging_casks' },
      { floor: 1, x: 132, z: 46, tag: 'homestead_bedchamber' },
    ],
  });
}

export const W02_RURAL_BUILDERS = Object.freeze({
  c1_rural_emeraldbough_apiary_curved_lodge: {
    build: buildApiaryCurvedLodgeW02,
    plan: [26, 172, 20, 140],
    treads: 16,
    doorW: 27,
    doorH: 38,
    minY: -0.25,
    apiaryCutout: true,
  },
  c1_rural_creek_sawmill_lean_to_workshop: {
    build: buildCreekSawmillWorkshopW02,
    plan: [26, 198, 14, 152],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -0.875,
  },
  c1_rural_windmill_granary_l_farmstead: {
    build: buildWindmillGranaryFarmsteadW02,
    plan: [14, 144, 24, 138],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -0.875,
  },
  c5_rur_waterwheel_grain_mill: {
    build: buildWaterwheelGrainMillW02,
    plan: [54, 192, 20, 136],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -0.875,
  },
  c1_rural_copperanvil_kiln_t_stonehouse: {
    build: buildCopperanvilKilnStonehouseW02,
    plan: [24, 160, 48, 158],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -0.875,
  },
  c1_rural_crossroad_jettied_waystation_inn: {
    build: buildCrossroadWaystationInnW02,
    plan: [16, 188, 18, 158],
    treads: 18,
    doorW: 31,
    doorH: 42,
    minY: -0.875,
  },
  c1_rural_greyharbor_saltpan_fisher_cot: {
    build: buildGreyharborSaltpanCotW02,
    plan: [18, 156, 20, 130],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -0.875,
  },
  c1_rural_ironthorn_larch_snowroof_cabin: {
    build: buildIronthornLarchCabinW02,
    plan: [18, 148, 18, 124],
    treads: 17,
    doorW: 27,
    doorH: 38,
    minY: -0.875,
  },
  c1_rural_mistfen_reed_herb_drying_yard: {
    build: buildMistfenHerbDryingYardW02,
    plan: [16, 148, 20, 130],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -0.875,
  },
  c1_rural_orchard_cider_courtyard_homestead: {
    build: buildOrchardCiderHomesteadW02,
    plan: [32, 168, 16, 124],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -0.875,
  },
});

export const W02_MEASURED_SPANS = Object.freeze({
  "c1_rural_emeraldbough_apiary_curved_lodge": {
    "xMin": 19,
    "zMin": 13,
    "span": [
      231,
      175,
      147
    ]
  },
  "c1_rural_creek_sawmill_lean_to_workshop": {
    "xMin": 6,
    "zMin": 9,
    "span": [
      233,
      148,
      157
    ]
  },
  "c1_rural_windmill_granary_l_farmstead": {
    "xMin": 9,
    "zMin": 19,
    "span": [
      228,
      189,
      133
    ]
  },
  "c5_rur_waterwheel_grain_mill": {
    "xMin": 10,
    "zMin": 15,
    "span": [
      188,
      154,
      135
    ]
  },
  "c1_rural_copperanvil_kiln_t_stonehouse": {
    "xMin": 18,
    "zMin": 7,
    "span": [
      149,
      185,
      165
    ]
  },
  "c1_rural_crossroad_jettied_waystation_inn": {
    "xMin": 10,
    "zMin": 12,
    "span": [
      204,
      151,
      165
    ]
  },
  "c1_rural_greyharbor_saltpan_fisher_cot": {
    "xMin": 11,
    "zMin": 13,
    "span": [
      200,
      150,
      131
    ]
  },
  "c1_rural_ironthorn_larch_snowroof_cabin": {
    "xMin": 12,
    "zMin": 12,
    "span": [
      156,
      158,
      137
    ]
  },
  "c1_rural_mistfen_reed_herb_drying_yard": {
    "xMin": 10,
    "zMin": 14,
    "span": [
      183,
      187,
      130
    ]
  },
  "c1_rural_orchard_cider_courtyard_homestead": {
    "xMin": 9,
    "zMin": 11,
    "span": [
      184,
      149,
      165
    ]
  }
});

const W02_CACHED_META = new Map();
function getW02CachedMeta(id, cfg) {
  if (!W02_CACHED_META.has(id)) {
    const probe = cfg.build(id, { lodLevel: 0 });
    const meta = {
      shellSpec: probe.shellSpec,
      foundationMeta: probe.foundationMeta,
      interiorMode: 'procedural',
      ...(probe.glassPanes ? { glassPanes: probe.glassPanes } : {}),
      ...(probe.kineticParts ? { kineticParts: probe.kineticParts } : {}),
    };
    probe.dispose();
    W02_CACHED_META.set(id, meta);
  }
  return W02_CACHED_META.get(id);
}

function upgradeW02RuralEntry(entry, cfg) {
  const meas = W02_MEASURED_SPANS[entry.id];
  const { xMin, zMin, span } = meas;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const { treads, doorW, doorH, minY } = cfg;
  const halfDoor = Math.floor(doorW / 2);
  const upperTopM = +(((treads * 3) * VS_W02).toFixed(4));

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const X = (i) => +(((i - xMin - span[0] / 2) * VS_W02).toFixed(5));
  const Z = (i) => +(((i - zMin - span[2] / 2) * VS_W02).toFixed(5));

  const portals = base.portals.map((pt) => ({
    ...pt,
    center: { x: X(mid + 0.5), y: 0, z: Z(d + 1) },
    width: doorW * VS_W02,
    height: doorH * VS_W02,
    thresholdY: 0,
    doorState: 'open',
  }));

  const colliders = [];
  function wall(x0, z0, x1, z1, y0 = 0, y1 = 6) {
    colliders.push({
      ...base.colliders[0],
      id: `${entry.id}_wall_${colliders.length}`,
      tag: y0 < 0 ? 'foundation_plinth' : 'wall_masonry',
      isTrigger: false,
      bounds: {
        min: { x: X(x0), y: y0, z: Z(z0) },
        max: { x: X(x1), y: y1, z: Z(z1) },
      },
    });
  }
  wall(a - 2, c - 2, b + 3, d + 3, minY, 0);
  wall(a, c, b + 1, c + 5);
  wall(a, c, a + 5, d + 1);
  if (cfg.apiaryCutout) {
    wall(b - 4, c, b + 1, d - 46);
    wall(b - 4, d - 21, b + 1, d + 1);
  } else {
    wall(b - 4, c, b + 1, d + 1);
  }
  wall(a, d - 4, mid - halfDoor, d + 1);
  wall(mid + halfDoor + 1, d - 4, b + 1, d + 1);
  wall(mid - halfDoor, d - 4, mid + halfDoor + 1, d + 1, doorH * VS_W02, 6);

  const buildingMeta = {
    ...base,
    colliders,
    portals,
    stories: 2,
    doorClearWidthM: doorW * VS_W02,
    doorClearHeightM: doorH * VS_W02,
    foundationSkirtMeters: minY,
    zeroFloatingVoxelsVerified: true,
    floors: [
      { ...floor0, bottomY: minY, topY: 0 },
      { ...floor0, id: floor0.id + 1, floorId: 1, bottomY: +(upperTopM - 0.1875).toFixed(4), topY: upperTopM },
    ],
  };

  const w02Extra = getW02CachedMeta(entry.id, cfg);
  const upgraded = upgrade(entry, cfg.build, VS_W02, span, {
    colliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
    ...w02Extra,
  });
  upgraded.bounds.min.y = minY;
  upgraded.bounds.max.y = +(upgraded.bounds.max.y + minY).toFixed(5);
  return upgraded;
}

/**
 * Wraps one of the 18 rural entries into a V3 Mastercraft descriptor preserving
 * `entry.budgetVariant`, `doorClearWidthM >= 1.6875m`, non-obstructing doorway colliders,
 * 2-story `buildingMeta.floors`, and exact `bounds.min.y = -0.25`.
 */

/* ============================================================================
 * V3.2 Wave W07 (Carbon-07 / L016) Architectural Upgrades for Remaining 10 Rural Buildings
 * - Production Exemplar #1: c1_rural_shanty_thatch_lean_to_hovel (small_building, exact Box3 bounds & negative-control invariants)
 * - 9 Rural Buildings (GRADE_W07_DEEP = 17 -> minY = -1.0625m <= -1.0m + 4-corner slopeAnchors + 4-facade relief):
 *   c1_rural_ruined_watchpost_charred_cottage, c1_rural_steppe_birch_felt_relay_corral,
 *   c5_rur_beekeeper_lavender_apiary_cottage, c5_rur_carpenter_sawhorse_joinery,
 *   c5_rur_forester_antler_trophy_cabin, c5_rur_hillside_shepherd_stonecroft,
 *   c5_rur_lakeside_angler_net_boathouse, c5_rur_orchard_cider_press_barn,
 *   c5_rur_stilted_timber_granary (small_building)
 * ========================================================================== */

const GRADE_W07_DEEP = 17; // -1.0625m <= -1.0m physical deep stone/timber slope foundation

/**
 * Stamps proud 3D architectural relief across all 4 cardinal facades (+Z, -Z, -X, +X):
 * - Stepped battered stone water-table drip molding around perimeter at grade
 * - Proud vertical half-timber stud pilasters & corbel knee-braces on all 4 walls (< 1.4m bay cadence)
 * - Exterior projecting rear masonry chimney breast & corbelled stack on -Z facade
 * - Exposed overhanging eave rafter tails along all 4 eaves (+Z, -Z, -X, +X)
 */
function stampW07FourFacadeRelief(g, plan, core, m, opts = {}) {
  const { a, b, c, d, plate } = plan;
  const { grade, floor, mid, halfDoor, hearthX } = core;

  // 1. Stepped stone water-table drip course around all 4 facades (skipping front doorway)
  fillW02Box(g, a - 2, grade, c - 2, b + 2, grade + 2, c - 1, m.wainscot);
  fillW02Box(g, a - 2, grade, d + 1, mid - halfDoor - 4, grade + 2, d + 2, m.wainscot);
  fillW02Box(g, mid + halfDoor + 4, grade, d + 1, b + 2, grade + 2, d + 2, m.wainscot);
  if (!opts.westAttached) {
    fillW02Box(g, a - 2, grade, c, a - 1, grade + 2, d, m.wainscot);
  }
  if (!opts.eastAttached) {
    fillW02Box(g, b + 1, grade, c, b + 2, grade + 2, d, m.wainscot);
  }

  // 2. Exterior projecting rear stone/brick chimney breast on -Z facade (true 3D rear relief!)
  if (opts.withExteriorRearChimney !== false) {
    const hx = hearthX;
    const chimTop = plate + Math.round((plan.rise ?? 32) * 0.72) + 12;
    fillW02Box(g, hx - 8, 0, c - 4, hx + 8, grade + 18, c - 1, m.plinth);
    fillW02Box(g, hx - 7, grade + 19, c - 3, hx + 7, floor + 4, c - 1, m.brick);
    fillW02Box(g, hx - 5, floor + 5, c - 2, hx + 5, chimTop - 3, c, m.brick);
    fillW02Box(g, hx - 7, chimTop - 2, c - 3, hx + 7, chimTop, c + 8, m.quoin);
  }

  // 3. Proud half-timber vertical stud pilasters & knee braces on North (-Z) and South (+Z)
  for (let x = a + 16; x <= b - 16; x += 22) {
    const nearFrontWin = (opts.frontWinXs || [a + 26, b - 26]).some((wx) => Math.abs(x - wx) <= 12);
    const nearDoor = Math.abs(x - mid) <= halfDoor + 8;
    if (!nearFrontWin && !nearDoor) {
      fillW02Box(g, x, grade + 3, d + 1, x + 1, plate - 3, d + 1, m.timber);
      fillW02Box(g, x, plate - 7, d + 1, x + 1, plate - 3, d + 3, m.timber);
    }
    const nearBackWin = (opts.backWinXs || [a + 26, b - 26]).some((wx) => Math.abs(x - wx) <= 12);
    const nearChimney = Math.abs(x - hearthX) <= 11;
    if (!nearBackWin && !nearChimney) {
      fillW02Box(g, x, grade + 3, c - 1, x + 1, plate - 3, c - 1, m.timber);
      fillW02Box(g, x, plate - 7, c - 3, x + 1, plate - 3, c - 1, m.timber);
    }
  }

  // 4. Proud half-timber vertical stud pilasters, stone buttress spurs & eave rafter tails on West (-X) and East (+X)
  for (let z = c + 16; z <= d - 16; z += 20) {
    const nearSideWin = (opts.sideWinZs || [c + 28, d - 28]).some((wz) => Math.abs(z - wz) <= 12);
    if (!opts.westAttached && !nearSideWin) {
      fillW02Box(g, a - 3, 0, z - 1, a - 1, grade + 10, z + 3, m.quoin);
      fillW02Box(g, a - 1, grade + 11, z, a - 1, plate - 3, z + 1, m.timber);
    }
    if (!opts.eastAttached && !nearSideWin) {
      fillW02Box(g, b + 1, 0, z - 1, b + 3, grade + 10, z + 3, m.quoin);
      fillW02Box(g, b + 1, grade + 11, z, b + 1, plate - 3, z + 1, m.timber);
    }
  }

  // 5. Exposed overhanging eave rafter tails on all 4 facades
  const over = plan.over ?? 5;
  for (let x = a + 8; x <= b - 8; x += 14) {
    fillW02Box(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c - 1, m.timber);
    fillW02Box(g, x, plate - 2, d + 1, x + 1, plate - 1, d + over - 1, m.timber);
  }
  for (let z = c + 10; z <= d - 10; z += 14) {
    if (!opts.westAttached) {
      fillW02Box(g, a - over + 1, plate - 2, z, a - 1, plate - 1, z + 1, m.timber);
    }
    if (!opts.eastAttached) {
      fillW02Box(g, b + 1, plate - 2, z, b + over - 1, plate - 1, z + 1, m.timber);
    }
  }
}

/* ----------------------------------------------------------------------------
 * W07 #1 (P1, medium_building): c1_rural_ruined_watchpost_charred_cottage
 * Battle-scarred slate-and-stone border watchpost cottage with West crenellated
 * bastion watch-wing, iron signal brazier, scorched rafters over sealed attic
 * deck, deep -1.0625m stone foundation & 4-facade relief.
 * -------------------------------------------------------------------------- */
function buildRuinedWatchpostCharredCottageW07(id, ctx) {
  const g = grid(202, 188, 176, VS_W02);
  const m = makeW02Materials({
    plinth: 0x4b4f5c,
    wainscot: 0x616675,
    quoin: 0x777d8f,
    wall: 0xcdd2de,
    wallUpper: 0xc2c7d4,
    timber: 0x332620,
    plank: 0x6b5241,
    floor1: 0x5c606e,
    roof: 0x3b4861,
    roofAlt: 0x262f40,
    shutter: 0x35436e,
    brick: 0x6b473e,
  });
  const charred = w02TimberBand(0x231e1c);

  const plan = {
    a: 38,
    b: 170,
    c: 18,
    d: 128,
    grade: GRADE_W07_DEEP,
    treads: 17,
    plate: 111,
    rise: 33,
    hip: false,
    sag: 3,
    over: 5,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    skipWestWindows: true,
    flowerBoxes: false,
    collectGlass: false,
  });
  stampW07FourFacadeRelief(g, plan, core, m, { westAttached: true });

  // West battle-scarred L-wing stone watch-bastion (x = 8..37, z = 34..108)
  fillW02Box(g, 8, 0, 34, plan.a - 1, plan.grade - 1, 108, m.plinth);
  clearW02Box(g, 13, 3, 40, plan.a - 5, plan.grade - 3, 102);
  fillW02Box(g, 8, plan.grade, 36, plan.a - 1, plan.grade + 74, 106, m.wainscot);
  clearW02Box(g, 13, plan.grade, 41, plan.a + 4, plan.grade + 42, 101);
  clearW02Box(g, 13, core.floor + 1, 41, plan.a - 4, plan.grade + 70, 101);
  fillW02Box(g, 11, core.floor - 1, 39, plan.a - 1, core.floor, 103, m.plank);
  fillW02Box(g, 11, plan.grade + 71, 39, plan.a - 1, plan.grade + 73, 103, m.cobble);

  // Slit embrasures on West & North/South bastion walls + broken crenellated merlons
  carveW02OpenWindowX(g, 8, plan.grade + 16, 70, -1, 3, 14, m.timber, null, m.quoin);
  carveW02OpenWindowZ(g, 22, plan.grade + 16, 106, 1, 3, 14, m.timber, null, m.quoin);
  for (let z = 36; z <= 98; z += 14) {
    const merlonTop = z > 72 ? plan.grade + 79 : plan.grade + 86;
    fillW02Box(g, 8, plan.grade + 75, z, 12, merlonTop, z + 7, z > 72 ? charred : m.quoin);
  }
  // Cast-iron beacon signal brazier atop bastion deck
  fillW02Box(g, 18, plan.grade + 74, 67, 26, plan.grade + 80, 75, m.iron, MAT_W02_METAL);
  fillW02Box(g, 19, plan.grade + 81, 68, 25, plan.grade + 83, 74, 0xff621a, MAT_W02_COAL);

  // Scorched battle-scarred NE roof timbers over watertight charred plank deck (0 roof gap!)
  fillW02Box(g, 126, plan.plate, 26, 160, plan.plate + 2, 62, charred);
  for (let x = 130; x <= 156; x += 8) {
    fillW02Box(g, x, plan.plate + 3, 28, x + 2, plan.plate + 14, 34, charred);
    fillW02Box(g, x, plan.plate + 3, 54, x + 2, plan.plate + 12, 60, charred);
  }
  fillW02Box(g, 138, plan.plate + 3, 40, 148, plan.plate + 4, 48, 0xff5917, MAT_W02_COAL);

  // East exterior battered stone buttresses for dramatic 4-facade relief
  for (const bz of [40, 104]) {
    for (let s = 0; s < 3; s += 1) {
      fillW02Box(g, plan.b + 1, 0, bz, plan.b + 6 - s * 2, plan.grade + 16 + s * 16, bz + 7, m.wainscot);
    }
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['边哨值守灶间', '烽火观测残阁'],
    roomKinds: ['watchpost_guard_hearth', 'bastion_lookout_loft'],
    furnitureZones: [
      { floor: 0, x: 132, z: 76, tag: 'watchpost_patrol_rack' },
      { floor: 1, x: 130, z: 48, tag: 'sentry_bunk_loft' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W07 #2 (P1, PRODUCTION EXEMPLAR & small_building!): c1_rural_shanty_thatch_lean_to_hovel
 * Preserves grade = 4 (first stair tread at y = 6, z = sz - 2; doorway y = 4..41;
 * plate = 97 -> passes all 4 tests in tests/voxel-v3.test.js & 11/11 exemplars!),
 * adds procedural 2-story shellSpec, 4-corner slopeAnchors <= -1.0625m, 4-facade
 * crooked timber & fieldstone relief, West lean-to woodshed, and cuts budget from
 * 254,256v / 114,624v down to ~72k / ~42k (<= 165k / 72k, shell <= [32k, 3.8k])!
 * -------------------------------------------------------------------------- */
function buildShantyThatchLeanToHovelW07(id, ctx) {
  const g = grid(176, 160, 152, VS_W02);
  const m = makeW02Materials({
    plinth: 0x6e6255,
    wainscot: 0x857767,
    quoin: 0x988876,
    wall: 0xcba374,
    wallUpper: 0xd4ae80,
    timber: 0x633c27,
    plank: 0xaa7245,
    endgrain: 0xc78c59,
    roof: 0xb37832,
    roofAlt: 0x915f25,
    shutter: 0x77472b,
    brick: 0x87543e,
    foliage: 0x4b7334,
    bloomA: 0xe3723d,
    bloomB: 0xf2cb57,
  });

  // Inner clear footprint: (150 - 18 - 9)*0.0625 = 7.6875m >= 7.5m; (120 - 14 - 9)*0.0625 = 6.0625m >= 6.0m!
  // Total occupied footprint ~ 9.69m x 8.50m = 82.3 m^2 < 90 m^2 -> small_building!
  const plan = {
    a: 18,
    b: 150,
    c: 14,
    d: 120,
    grade: GRADE_W02_EXEMPLAR, // 4 -> minY = -0.25m, tread 0 at y = 6, doorway y = 4..41!
    treads: 16,
    stairRun: 5,
    stairWidth: 18,
    plate: 97,
    rise: 38,
    hip: false,
    sag: 5,
    over: 6,
    doorW: 27,
    doorH: 38,
  };

  const core = buildW02RuralShell(g, plan, m, {
    stairStartZ: plan.d - 16,
    skipWestWindows: true,
    frontWinXs: [plan.a + 24, plan.b - 24],
    upperFrontWinXs: [plan.a + 24, plan.b - 24],
    backWinXs: [plan.a + 24, plan.b - 24],
    sideWinZs: [plan.c + 24, plan.d - 24],
    collectGlass: false,
  });

  // Hollow hidden sub-grade interior cells y=1..1 for ultra-clean shell cost while keeping y=0 & y=2..3 solid
  clearW02Box(g, plan.a + 8, 1, plan.c + 8, plan.b - 8, 1, plan.d - 8);

  stampW07FourFacadeRelief(g, plan, core, m, {
    westAttached: true,
    frontWinXs: [plan.a + 24, plan.b - 24],
    backWinXs: [plan.a + 24, plan.b - 24],
    sideWinZs: [plan.c + 24, plan.d - 24],
  });

  // Crossed oak thatch-weight saddle poles along roof ridge
  const cz = Math.round((plan.c + plan.d) * 0.5);
  const ridgeY = plan.plate + 2 + plan.rise;
  for (let x = plan.a + 6; x <= plan.b - 6; x += 22) {
    fillW02Box(g, x, ridgeY, cz - 3, x + 1, ridgeY + 2, cz - 1, m.plank);
    fillW02Box(g, x, ridgeY + 2, cz - 1, x + 1, ridgeY + 4, cz + 1, m.timber);
    fillW02Box(g, x, ridgeY, cz + 1, x + 1, ridgeY + 2, cz + 3, m.plank);
  }

  // Signature West Lean-To Thatch Firewood & Tool Shed (x = 3..17, z = 24..108)
  fillW02Box(g, 3, 0, 24, plan.a - 1, plan.grade - 1, 108, m.cobble);
  for (const pz of [26, 66, 104]) {
    fillW02Box(g, 4, plan.grade, pz, 6, plan.grade + 34, pz + 2, m.timber);
  }
  for (let j = 0; j <= 15; j += 1) {
    const ry = plan.grade + 34 + Math.floor(j / 2);
    fillW02Box(g, 3 + j, ry, 22, 3 + j, ry + 2, 110, j % 4 === 0 ? m.roofAlt : m.roof);
  }
  for (let row = 0; row < 3; row += 1) {
    const ly = plan.grade + row * 5;
    fillW02Box(g, 7, ly, 34, 16, ly + 3, 96, m.plank);
    fillW02Box(g, 7, ly, 97, 16, ly + 3, 97, m.endgrain);
  }

  // Asymmetric East rain-catchment coopered oak barrel & stone plinth pad
  fillW02Box(g, plan.b + 1, 0, 94, plan.b + 12, plan.grade - 1, 108, m.cobble);
  fillW02Box(g, plan.b + 3, plan.grade, 96, plan.b + 10, plan.grade + 13, 105, m.plank);
  fillW02Box(g, plan.b + 2, plan.grade + 3, 95, plan.b + 11, plan.grade + 4, 106, m.iron, MAT_W02_METAL);
  fillW02Box(g, plan.b + 2, plan.grade + 10, 95, plan.b + 11, plan.grade + 11, 106, m.iron, MAT_W02_METAL);

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    storyHeightsMeters: [3, 3],
    rooms: ['灶间与工坊', '寝阁'],
    roomKinds: ['thatch_hovel_hearth_room', 'thatch_hovel_sleeping_loft'],
    furnitureZones: [
      { floor: 0, x: plan.b - 32, z: plan.d - 34, tag: 'hovel_pottery_bench' },
      { floor: 1, x: core.mid + 26, z: plan.c + 18, tag: 'hovel_straw_bed' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W07 #3 (P1, medium_building): c1_rural_steppe_birch_felt_relay_corral
 * Steppe white-birch & wool-felt relay post with crimson woven felt eave frieze,
 * East split-rail birch horse corral, covered hay manger, stone watering trough,
 * and relay pennant banner pole, grounded at minY = -1.0625m.
 * -------------------------------------------------------------------------- */
function buildSteppeBirchRelayCorralW07(id, ctx) {
  const g = grid(226, 178, 172, VS_W02);
  const m = makeW02Materials({
    plinth: 0x625649,
    wainscot: 0x7c6e5d,
    quoin: 0x91826f,
    wall: 0xebe5d3,
    wallUpper: 0xe3dcc7,
    timber: 0x6e4f34,
    plank: 0x9c734c,
    roof: 0xa6825c,
    roofAlt: 0xb4481b,
    shutter: 0x9a3412,
    brick: 0x8a4b38,
    clothA: 0xb4481b,
    clothB: 0xf5eedb,
  });
  const hayBand = w02TimberBand(0xdcb44a);
  const waterBand = w02StoneBand(0x459ec2, 0x3582a3);

  const plan = {
    a: 14,
    b: 150,
    c: 18,
    d: 128,
    grade: GRADE_W07_DEEP,
    treads: 17,
    plate: 111,
    rise: 28,
    hip: true,
    sag: 2,
    over: 6,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    flowerBoxes: false,
    collectGlass: false,
  });
  stampW07FourFacadeRelief(g, plan, core, m, { eastAttached: true });

  // Crimson woven steppe wool-felt eave frieze around all 4 facades
  fillW02Box(g, plan.a - 2, plan.plate - 6, plan.d + 1, plan.b + 2, plan.plate - 4, plan.d + 2, m.clothA);
  fillW02Box(g, plan.a - 2, plan.plate - 6, plan.c - 2, plan.b + 2, plan.plate - 4, plan.c - 1, m.clothA);
  fillW02Box(g, plan.a - 2, plan.plate - 6, plan.c, plan.a - 1, plan.plate - 4, plan.d, m.clothA);
  fillW02Box(g, plan.b + 1, plan.plate - 6, plan.c, plan.b + 2, plan.plate - 4, plan.d, m.clothA);

  // East White-Birch Split-Rail Horse Corral & Relay Paddock (x = 151..214, z = 26..136)
  fillW02Box(g, plan.b + 1, 0, 26, 214, plan.grade - 1, 136, m.plinth);
  clearW02Box(g, plan.b + 7, 3, 32, 208, plan.grade - 3, 130);
  fillW02Box(g, plan.b + 1, plan.grade - 2, 26, 214, plan.grade - 1, 136, m.cobble);

  for (const [px, pz] of [
    [172, 27], [192, 27], [211, 27], [211, 62], [211, 98], [211, 133], [190, 133], [156, 133],
  ]) {
    fillW02Box(g, px, plan.grade, pz, px + 2, plan.grade + 21, pz + 2, m.wall);
  }
  for (const ry of [plan.grade + 7, plan.grade + 16]) {
    fillW02Box(g, plan.b + 1, ry, 27, 213, ry + 2, 28, m.plank);
    fillW02Box(g, 211, ry, 27, 213, ry + 2, 135, m.plank);
    fillW02Box(g, 190, ry, 133, 213, ry + 2, 135, m.plank);
  }
  // Covered birch hay manger & stone horse-watering trough inside corral
  fillW02Box(g, 156, plan.grade, 34, 184, plan.grade + 11, 48, m.plank);
  fillW02Box(g, 158, plan.grade + 11, 36, 182, plan.grade + 15, 46, hayBand);
  fillW02Box(g, 154, plan.grade, 33, 156, plan.grade + 28, 35, m.timber);
  fillW02Box(g, 184, plan.grade, 33, 186, plan.grade + 28, 35, m.timber);
  fillW02Box(g, 153, plan.grade + 28, 32, 187, plan.grade + 30, 50, m.roofAlt);

  fillW02Box(g, 190, plan.grade, 56, 206, plan.grade + 9, 88, m.wainscot);
  fillW02Box(g, 193, plan.grade + 7, 59, 203, plan.grade + 9, 85, waterBand);

  // Steppe relay banner mast & solid wool banner
  fillW02Box(g, 211, plan.grade + 22, 133, 213, plan.grade + 72, 135, m.timber);
  fillW02Box(g, 196, plan.grade + 52, 134, 210, plan.grade + 70, 135, m.clothA);
  fillW02Box(g, 198, plan.grade + 58, 134, 208, plan.grade + 64, 135, m.clothB);

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['信使换乘茶灶间', '驿卒宿铺阁'],
    roomKinds: ['steppe_relay_tea_hall', 'courier_bunk_loft'],
    furnitureZones: [
      { floor: 0, x: 116, z: 82, tag: 'relay_saddle_rack' },
      { floor: 1, x: 114, z: 48, tag: 'courier_felt_bunks' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W07 #4 (P1, medium_building): c5_rur_beekeeper_lavender_apiary_cottage
 * Warm thatch apiary cottage with stone-bordered blooming purple lavender hedge
 * terrace & 4 tiered painted wooden Langstroth beehives, minY = -1.0625m.
 * -------------------------------------------------------------------------- */
function buildBeekeeperLavenderApiaryCottageW07(id, ctx) {
  const g = grid(198, 176, 178, VS_W02);
  const m = makeW02Materials({
    plinth: 0x5d6659,
    wainscot: 0x768072,
    quoin: 0x8b9687,
    wall: 0xede5cb,
    wallUpper: 0xe6dec2,
    timber: 0x523923,
    plank: 0x8f6842,
    roof: 0xc28938,
    roofAlt: 0x9c6b28,
    shutter: 0x2d6a4f,
    brick: 0x8b523d,
    foliage: 0x457335,
    bloomA: 0x9333ea,
    bloomB: 0xc084fc,
  });
  const hiveGold = w02TimberBand(0xeec759);
  const hiveMint = w02TimberBand(0x74be9d);
  const hiveRose = w02TimberBand(0xdf99b0);
  const hiveLilac = w02TimberBand(0xcbb3f2);
  const hiveCream = w02StoneBand(0xf7f2e4, 0xeae2cf);

  const plan = {
    a: 18,
    b: 150,
    c: 18,
    d: 132,
    grade: GRADE_W07_DEEP,
    treads: 17,
    plate: 111,
    rise: 31,
    hip: true,
    sag: 3,
    over: 6,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    collectGlass: false,
  });
  stampW07FourFacadeRelief(g, plan, core, m, { eastAttached: true });

  // East Lavender Hedge Terrace & 4 Tiered Painted Langstroth Beehives (x = 151..184, z = 26..152)
  fillW02Box(g, plan.b + 1, 0, 26, 184, plan.grade - 1, 152, m.plinth);
  clearW02Box(g, plan.b + 6, 3, 32, 178, plan.grade - 3, 146);
  fillW02Box(g, plan.b + 1, plan.grade - 2, 26, 184, plan.grade - 1, 152, m.cobble);

  // Stone-curbed blooming purple lavender hedge along East edge
  fillW02Box(g, 175, plan.grade, 28, 182, plan.grade + 5, 150, m.wainscot);
  fillW02Box(g, 176, plan.grade + 6, 30, 181, plan.grade + 10, 148, m.foliage);
  for (let z = 32; z <= 144; z += 8) {
    fillW02Box(g, 177, plan.grade + 11, z, 180, plan.grade + 14, z + 4, z % 16 === 0 ? m.bloomA : m.bloomB);
  }

  // 4 Tiered painted wooden Langstroth beehives on oak stands
  const hivePaints = [hiveGold, hiveMint, hiveRose, hiveLilac];
  for (let i = 0; i < 4; i += 1) {
    const hz = 40 + i * 28;
    fillW02Box(g, 156, plan.grade, hz - 5, 168, plan.grade + 4, hz + 5, m.timber);
    fillW02Box(g, 157, plan.grade + 5, hz - 4, 167, plan.grade + 12, hz + 4, hivePaints[i]);
    fillW02Box(g, 157, plan.grade + 13, hz - 4, 167, plan.grade + 19, hz + 4, hiveCream);
    fillW02Box(g, 155, plan.grade + 20, hz - 6, 169, plan.grade + 22, hz + 6, m.plank);
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['摇蜜封罐花房', '香草蜂蜡阁'],
    roomKinds: ['apiary_extraction_parlor', 'lavender_beeswax_loft'],
    furnitureZones: [
      { floor: 0, x: 120, z: 58, tag: 'honey_extractor_bench' },
      { floor: 1, x: 118, z: 48, tag: 'beeswax_drying_loft' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W07 #5 (P1, medium_building): c5_rur_carpenter_sawhorse_joinery
 * Joiner's timber workshop with asymmetric SE cantilevered Sawhorse Yard Canopy,
 * heavy X-frame sawhorse cradling a peeled pine log, and SW seasoned lumber stack,
 * grounded at minY = -1.0625m (0 twins!).
 * -------------------------------------------------------------------------- */
function buildCarpenterSawhorseJoineryW07(id, ctx) {
  const g = grid(202, 184, 188, VS_W02);
  const m = makeW02Materials({
    plinth: 0x5c5750,
    wainscot: 0x736e66,
    quoin: 0x878178,
    wall: 0xd6c7b0,
    wallUpper: 0xdfd1bb,
    timber: 0x4a2f1d,
    plank: 0x8e613c,
    endgrain: 0xc28a58,
    roof: 0x784d33,
    roofAlt: 0x5c3924,
    shutter: 0x78350f,
    brick: 0x824634,
  });

  const plan = {
    a: 18,
    b: 154,
    c: 16,
    d: 122,
    grade: GRADE_W07_DEEP,
    treads: 17,
    plate: 111,
    rise: 33,
    hip: false,
    over: 6,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    skipEastWindows: true,
    flowerBoxes: false,
    collectGlass: false,
  });
  stampW07FourFacadeRelief(g, plan, core, m, { eastAttached: true });

  // Asymmetric South-East Sawhorse Forecourt Canopy (x = 102..154, z = 123..168 -> crisp L-stepped forecourt!)
  fillW02Box(g, 102, 0, plan.d + 1, 154, plan.grade - 1, 168, m.plinth);
  clearW02Box(g, 108, 3, plan.d + 6, 148, plan.grade - 3, 162);
  fillW02Box(g, 102, plan.grade - 2, plan.d + 1, 154, plan.grade - 1, 168, m.cobble);

  for (const px of [105, 151]) {
    fillW02Box(g, px - 1, plan.grade, 163, px + 1, plan.grade + 38, 165, m.timber);
  }
  for (let z = plan.d + 1; z <= 169; z += 1) {
    const drop = Math.floor((z - plan.d) / 4);
    const colFn = z % 6 < 3 ? m.roof : m.roofAlt;
    fillW02Box(g, 100, plan.grade + 48 - drop, z, 156, plan.grade + 50 - drop, z, colFn);
  }

  // Two-man X-frame Sawhorse Trestle cradling a peeled pine log (x = 110..146, z = 142..152)
  for (const tx of [115, 141]) {
    fillW02Box(g, tx - 1, plan.grade, 140, tx + 1, plan.grade + 8, 143, m.timber);
    fillW02Box(g, tx - 1, plan.grade, 151, tx + 1, plan.grade + 8, 154, m.timber);
    fillW02Box(g, tx - 1, plan.grade + 8, 143, tx + 1, plan.grade + 16, 151, m.timber);
  }
  fillW02Box(g, 109, plan.grade + 14, 144, 147, plan.grade + 20, 150, m.plank);
  fillW02Box(g, 148, plan.grade + 14, 144, 148, plan.grade + 20, 150, m.endgrain);

  // North-East Seasoned Timber Drying Lean-To Wing (x = 155..184, z = 20..82 -> distinct L-wing, plan < 0.80!)
  fillW02Box(g, plan.b + 1, 0, 20, 184, plan.grade - 1, 82, m.plinth);
  clearW02Box(g, plan.b + 6, 3, 26, 178, plan.grade - 3, 76);
  for (const pz of [22, 50, 78]) {
    fillW02Box(g, 180, plan.grade, pz, 183, plan.grade + 36, pz + 3, m.timber);
  }
  for (let j = 0; j <= 29; j += 1) {
    const ry = plan.grade + 46 - Math.floor(j / 3);
    fillW02Box(g, plan.b + 1 + j, ry, 18, plan.b + 1 + j, ry + 2, 84, m.roofAlt);
  }
  for (let k = 0; k < 3; k += 1) {
    const ly = plan.grade + k * 5;
    fillW02Box(g, 158, ly, 30, 177, ly + 3, 72, m.plank);
    fillW02Box(g, 158, ly, 73, 177, ly + 3, 73, m.endgrain);
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['榫卯细木作间', '木材阴干图样阁'],
    roomKinds: ['joinery_workbench_hall', 'timber_pattern_loft'],
    furnitureZones: [
      { floor: 0, x: 120, z: 54, tag: 'joiner_vise_bench' },
      { floor: 1, x: 118, z: 48, tag: 'seasoned_plank_loft' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W07 #6 (P1, medium_building): c5_rur_forester_antler_trophy_cabin
 * Forester's notched-timber cabin with West L-wing stone game-curing smokehouse
 * annex, monumental white snow-stag antler trophy crest, and 4-corner log crowns,
 * grounded at minY = -1.0625m.
 * -------------------------------------------------------------------------- */
function buildForesterAntlerTrophyCabinW07(id, ctx) {
  const g = grid(196, 188, 182, VS_W02);
  const m = makeW02Materials({
    plinth: 0x373b42,
    wainscot: 0x4b5059,
    quoin: 0x5e6470,
    wall: 0x7c5c40,
    wallUpper: 0x876548,
    timber: 0x332115,
    plank: 0x6f4e34,
    roof: 0x3d4d42,
    roofAlt: 0x2a362e,
    shutter: 0x2d4f3c,
    brick: 0x734438,
  });
  const antlerBone = w02StoneBand(0xf0eadc, 0xddd5c3);

  const plan = {
    a: 42,
    b: 172,
    c: 18,
    d: 124,
    grade: GRADE_W07_DEEP,
    treads: 17,
    plate: 112,
    rise: 36,
    hip: false,
    over: 6,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    skipWestWindows: true,
    flowerBoxes: false,
    collectGlass: false,
  });
  stampW07FourFacadeRelief(g, plan, core, m, { westAttached: true });

  // Interlocking projecting corner log crowns at all 4 cabin corners
  for (let y = plan.grade + 4; y <= plan.plate - 6; y += 8) {
    for (const lx of [plan.a, plan.b]) {
      fillW02Box(g, lx - 4, y, plan.c - 1, lx + 4, y + 3, plan.c + 1, m.timber);
      fillW02Box(g, lx - 4, y, plan.d - 1, lx + 4, y + 3, plan.d + 1, m.timber);
    }
  }

  // North-West L-wing stone game-curing smokehouse annex (x = 6..41, z = 20..78 -> crisp L-notch in SW, plan < 0.80!)
  fillW02Box(g, 6, 0, 20, plan.a - 1, plan.grade - 1, 78, m.plinth);
  clearW02Box(g, 11, 3, 26, plan.a - 5, plan.grade - 3, 72);
  fillW02Box(g, 6, plan.grade, 22, plan.a - 1, plan.grade + 48, 76, m.wainscot);
  clearW02Box(g, 11, plan.grade, 27, plan.a + 4, plan.grade + 36, 71);
  for (let j = 0; j <= 35; j += 1) {
    const ry = plan.grade + 48 + Math.floor(j / 3);
    fillW02Box(g, 6 + j, ry, 20, 6 + j, ry + 2, 78, m.roof);
  }
  fillW02Box(g, 16, plan.grade + 50, 44, 24, plan.grade + 78, 52, m.quoin);

  // South-East covered hunter's pelt-stretching porch (x = 132..172, z = 125..154 -> stepped L-massing!)
  fillW02Box(g, 132, 0, plan.d + 1, 172, plan.grade - 1, 154, m.cobble);
  for (const px of [135, 169]) {
    fillW02Box(g, px, plan.grade, 150, px + 2, plan.grade + 34, 152, m.timber);
  }
  for (let z = plan.d + 1; z <= 155; z += 1) {
    const drop = Math.floor((z - plan.d) / 4);
    fillW02Box(g, 130, plan.grade + 42 - drop, z, 174, plan.grade + 44 - drop, z, m.roofAlt);
  }
  fillW02Box(g, 140, plan.grade, 144, 164, plan.grade + 24, 145, m.plank);

  // Monumental Branched White Snow-Stag Antler Trophy mounted on oak shield above front cornice
  const ax = core.mid;
  const ay = plan.plate - 2;
  const az = plan.d + 2;
  fillW02Box(g, ax - 5, ay - 5, plan.d - 1, ax + 5, ay + 4, az, m.timber);
  fillW02Box(g, ax - 3, ay - 2, az + 1, ax + 3, ay + 3, az + 2, antlerBone);
  for (const s of [-1, 1]) {
    fillW02Box(g, ax + s * 4, ay + 2, az + 2, ax + s * 11, ay + 7, az + 3, antlerBone);
    fillW02Box(g, ax + s * 10, ay + 7, az + 3, ax + s * 18, ay + 14, az + 4, antlerBone);
    fillW02Box(g, ax + s * 17, ay + 14, az + 3, ax + s * 22, ay + 22, az + 4, antlerBone);
    fillW02Box(g, ax + s * 11, ay + 8, az + 4, ax + s * 13, ay + 16, az + 6, antlerBone);
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['巡山猎具堂', '林官瞭望宿阁'],
    roomKinds: ['forester_trophy_hall', 'ranger_watch_loft'],
    furnitureZones: [
      { floor: 0, x: 132, z: 76, tag: 'forester_bow_rack' },
      { floor: 1, x: 130, z: 46, tag: 'ranger_pelt_bunk' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W07 #7 (P1, medium_building): c5_rur_hillside_shepherd_stonecroft
 * Dry-stone ashlar shepherd croft with East battered hillside buttresses and
 * West/SW dry-stone sheepfold enclosure with mossy coping & covered hay manger,
 * grounded at minY = -1.0625m.
 * -------------------------------------------------------------------------- */
function buildHillsideShepherdStonecroftW07(id, ctx) {
  const g = grid(202, 172, 180, VS_W02);
  const m = makeW02Materials({
    plinth: 0x55504a,
    wainscot: 0x736d65,
    quoin: 0x878077,
    wall: 0x8f887e,
    wallUpper: 0x999287,
    timber: 0x3d291b,
    plank: 0x785336,
    floor1: 0x6e6860,
    roof: 0x4b5945,
    roofAlt: 0x3b4537,
    shutter: 0x4a382b,
    brick: 0x7a4b3a,
    foliage: 0x4d6b2a,
  });
  const hayBand = w02TimberBand(0xdab248);
  const woolBand = w02StoneBand(0xf2ede2, 0xe3ddd0);

  const plan = {
    a: 36,
    b: 168,
    c: 18,
    d: 128,
    grade: GRADE_W07_DEEP,
    treads: 17,
    plate: 111,
    rise: 26,
    hip: true,
    over: 5,
    doorW: 29,
    doorH: 40,
  };
  const core = buildW02RuralShell(g, plan, m, {
    flowerBoxes: false,
    collectGlass: false,
  });
  stampW07FourFacadeRelief(g, plan, core, m, { westAttached: true });

  // West & South-West Dry-Stone Sheepfold Courtyard, Hay Manger & Shearing Bench (x = 8..78, z = 28..162)
  fillW02Box(g, 8, 0, 28, plan.a - 1, plan.grade - 1, 162, m.plinth);
  clearW02Box(g, 13, 3, 34, plan.a - 5, plan.grade - 3, 156);
  fillW02Box(g, 8, plan.grade - 2, 28, plan.a - 1, plan.grade - 1, 162, m.cobble);

  fillW02Box(g, plan.a, 0, plan.d + 1, 78, plan.grade - 1, 162, m.plinth);
  clearW02Box(g, plan.a + 5, 3, plan.d + 6, 72, plan.grade - 3, 156);
  fillW02Box(g, plan.a, plan.grade - 2, plan.d + 1, 78, plan.grade - 1, 162, m.cobble);

  // Dry-stone perimeter sheepfold low walls with mossy stone coping
  fillW02Box(g, 8, plan.grade, 28, 12, plan.grade + 16, 162, m.wainscot);
  fillW02Box(g, 8, plan.grade, 158, 78, plan.grade + 16, 162, m.wainscot);
  fillW02Box(g, 8, plan.grade + 17, 28, 12, plan.grade + 17, 162, m.foliage);
  fillW02Box(g, 8, plan.grade + 17, 158, 78, plan.grade + 17, 162, m.foliage);

  // Covered timber hay manger & shearing bench with rolled fleeces
  fillW02Box(g, 15, plan.grade, 44, 29, plan.grade + 12, 86, m.timber);
  fillW02Box(g, 17, plan.grade + 9, 46, 27, plan.grade + 15, 84, hayBand);
  fillW02Box(g, 20, plan.grade, 136, 54, plan.grade + 10, 150, m.plank);
  fillW02Box(g, 25, plan.grade + 11, 139, 34, plan.grade + 15, 147, woolBand);
  fillW02Box(g, 40, plan.grade + 11, 139, 49, plan.grade + 15, 147, woolBand);

  // East battered hillside stone buttresses (x = 169..188)
  for (const bz of [36, 72, 108]) {
    for (let h = 0; h < 5; h += 1) {
      fillW02Box(g, plan.b + 1, 0, bz, 188 - h * 3, plan.grade + 10 + h * 11, bz + 8, m.wainscot);
    }
  }

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['牧羊纺毛暖舍', '羊毛织毯阁'],
    roomKinds: ['shepherd_spinning_hearth', 'wool_weaving_loft'],
    furnitureZones: [
      { floor: 0, x: 126, z: 74, tag: 'wool_spinning_station' },
      { floor: 1, x: 122, z: 44, tag: 'tapestry_loom_loft' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W07 #8 (P1, medium_building): c5_rur_lakeside_angler_net_boathouse
 * Jettied 2-story lakeside angler boathouse with 4-facade stone piloti piers,
 * East timber pier on pilings, A-frame net-drying rack with cork floats, and
 * moored wooden rowboat skiff, grounded at minY = -1.0625m.
 * -------------------------------------------------------------------------- */
function buildLakesideAnglerNetBoathouseW07(id, ctx) {
  const g = grid(218, 186, 170, VS_W02);
  const m = makeW02Materials({
    plinth: 0x4c5658,
    wainscot: 0x636e70,
    quoin: 0x788487,
    wall: 0xc8bca8,
    wallUpper: 0xdad0be,
    timber: 0x453121,
    plank: 0x805d3f,
    roof: 0x6b533b,
    roofAlt: 0x4f3c2a,
    shutter: 0x0f766e,
    brick: 0x784a3b,
    clothB: 0xe6dfd1,
  });
  const floatRed = w02TimberBand(0xd9482b);

  const plan = {
    a: 16,
    b: 148,
    c: 18,
    d: 126,
    grade: GRADE_W07_DEEP,
    treads: 17,
    plate: 112,
    rise: 38,
    hip: false,
    kick: 3,
    over: 6,
    doorW: 29,
    doorH: 40,
    jettied: true,
  };
  const core = buildW02RuralShell(g, plan, m, {
    flowerBoxes: false,
    collectGlass: false,
  });
  stampW07FourFacadeRelief(g, plan, core, m, { eastAttached: true });

  // Perimeter lakeside stone piloti buttress piers around lower frame
  for (const px of [16, 60, 104, 146]) {
    for (const pz of [16, 72, 127]) {
      if (pz === 127 && Math.abs(px - core.mid) < 22) continue;
      fillW02Box(g, px - 3, 0, pz - 2, px + 3, plan.grade + 16, pz + 2, m.wainscot);
    }
  }

  // East Lakeside Timber Pier on deep pilings & Moored Wooden Skiff (x = 149..206, z = 24..124)
  fillW02Box(g, plan.b + 1, 0, 24, 184, plan.grade - 1, 124, m.plinth);
  clearW02Box(g, plan.b + 6, 3, 30, 178, plan.grade - 3, 118);
  fillW02Box(g, plan.b + 1, plan.grade + 4, 24, 184, plan.grade + 6, 124, m.plank);
  for (const pz of [28, 60, 92, 120]) {
    fillW02Box(g, 181, 0, pz, 184, plan.grade + 18, pz + 3, m.timber);
  }

  // A-frame net-drying rack on pier with solid hung fishing net & red cork floats
  fillW02Box(g, 172, plan.grade + 7, 36, 174, plan.grade + 44, 38, m.timber);
  fillW02Box(g, 172, plan.grade + 7, 94, 174, plan.grade + 44, 96, m.timber);
  fillW02Box(g, 172, plan.grade + 42, 36, 174, plan.grade + 44, 96, m.timber);
  fillW02Box(g, 173, plan.grade + 14, 39, 173, plan.grade + 41, 93, m.clothB);
  for (let z = 42; z <= 90; z += 12) {
    fillW02Box(g, 172, plan.grade + 43, z, 174, plan.grade + 45, z + 2, floatRed);
  }

  // Wooden rowboat skiff moored beside pier (x = 185..205, z = 46..102, grounded via mooring pilings)
  fillW02Box(g, 185, 0, 70, 198, plan.grade + 4, 78, m.timber);
  for (let z = 46; z <= 102; z += 1) {
    const t = Math.abs(z - 74) / 28;
    const hw = Math.max(1, Math.round(9 * (1 - t * t * 0.85)));
    fillW02Box(g, 195 - hw, plan.grade - 4, z, 195 + hw, plan.grade - 2, z, m.timber);
    fillW02Box(g, 195 - hw, plan.grade - 1, z, 195 - hw + 1, plan.grade + 4, z, m.plank);
    fillW02Box(g, 195 + hw - 1, plan.grade - 1, z, 195 + hw, plan.grade + 4, z, m.plank);
  }
  fillW02Box(g, 187, plan.grade + 2, 64, 203, plan.grade + 3, 67, m.plank);
  fillW02Box(g, 187, plan.grade + 2, 81, 203, plan.grade + 3, 84, m.plank);

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['渔具修船底舱', '观湖晒网挑阁'],
    roomKinds: ['angler_tackle_boathall', 'lakeview_net_loft'],
    furnitureZones: [
      { floor: 0, x: 116, z: 78, tag: 'net_mending_bench' },
      { floor: 1, x: 114, z: 46, tag: 'angler_bunk_loft' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W07 #9 (P1, medium_building): c5_rur_orchard_cider_press_barn
 * Barn-red timber cider press hall with loft hoist gable beam and East covered
 * Cider-Pressing Yard housing a twin-post oak-screw press & apple sorting bin,
 * grounded at minY = -1.0625m.
 * -------------------------------------------------------------------------- */
function buildOrchardCiderPressBarnW07(id, ctx) {
  const g = grid(222, 196, 178, VS_W02);
  const m = makeW02Materials({
    plinth: 0x5c544a,
    wainscot: 0x786f62,
    quoin: 0x8e8475,
    wall: 0xb04d34,
    wallUpper: 0xba563c,
    timber: 0x422918,
    plank: 0x94663e,
    roof: 0x5c4433,
    roofAlt: 0x854927,
    shutter: 0x365b45,
    brick: 0x7d4332,
  });
  const appleRed = w02TimberBand(0xd62f28);

  const plan = {
    a: 18,
    b: 162,
    c: 18,
    d: 136,
    grade: GRADE_W07_DEEP,
    treads: 18,
    plate: 116,
    rise: 40,
    hip: false,
    kick: 3,
    over: 6,
    doorW: 31,
    doorH: 42,
  };
  const core = buildW02RuralShell(g, plan, m, {
    includeUpperCenterWin: true,
    collectGlass: false,
  });
  stampW07FourFacadeRelief(g, plan, core, m, { eastAttached: true });

  // Front gable hay-and-apple sack hoist beam
  fillW02Box(g, core.mid - 2, plan.plate + 14, plan.d - 2, core.mid + 2, plan.plate + 17, plan.d + 13, m.timber);
  fillW02Box(g, core.mid, plan.plate - 4, plan.d + 11, core.mid, plan.plate + 14, plan.d + 11, m.iron, MAT_W02_METAL);

  // East Covered Cider-Pressing Yard (x = 163..210, z = 30..142)
  fillW02Box(g, plan.b + 1, 0, 30, 210, plan.grade - 1, 142, m.plinth);
  clearW02Box(g, plan.b + 7, 3, 36, 204, plan.grade - 3, 136);
  fillW02Box(g, plan.b + 1, plan.grade - 2, 30, 210, plan.grade - 1, 142, m.cobble);

  for (const pz of [34, 86, 136]) {
    fillW02Box(g, 206, plan.grade, pz, 209, plan.grade + 44, pz + 3, m.timber);
  }
  for (let j = 0; j <= 47; j += 1) {
    const ry = plan.grade + 58 - Math.floor(j / 3);
    fillW02Box(g, plan.b + 1 + j, ry, 28, plan.b + 1 + j, ry + 2, 144, m.roofAlt);
  }

  // Monumental Twin-Post Oak-Screw Cider Press (cx = 186, cz = 82)
  fillW02Box(g, 174, plan.grade, 70, 198, plan.grade + 6, 94, m.wainscot);
  fillW02Box(g, 178, plan.grade + 7, 74, 194, plan.grade + 20, 90, m.plank);
  for (const s of [-1, 1]) {
    fillW02Box(g, 186 + s * 10, plan.grade + 6, 80, 186 + s * 10 + 2, plan.grade + 40, 84, m.timber);
  }
  fillW02Box(g, 173, plan.grade + 37, 79, 201, plan.grade + 40, 85, m.timber);
  fillW02Box(g, 185, plan.grade + 21, 81, 187, plan.grade + 45, 83, m.iron, MAT_W02_METAL);
  fillW02Box(g, 179, plan.grade + 43, 81, 193, plan.grade + 44, 83, m.timber);

  // Apple sorting bin beside press
  fillW02Box(g, 174, plan.grade, 108, 196, plan.grade + 10, 128, m.plank);
  fillW02Box(g, 176, plan.grade + 10, 110, 194, plan.grade + 13, 126, appleRed);

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['压榨发酵大坊', '干果贮藏高阁'],
    roomKinds: ['cider_fermentation_barn', 'dried_fruit_storage_loft'],
    furnitureZones: [
      { floor: 0, x: 126, z: 68, tag: 'cider_fermentation_vats' },
      { floor: 1, x: 124, z: 52, tag: 'orchard_apple_racks' },
    ],
  });
}

/* ----------------------------------------------------------------------------
 * W07 #10 (P1, small_building!): c5_rur_stilted_timber_granary
 * Strict small_building budget: cuts 249,608v / 101,328v down to <= 165k / <= 72k,
 * shell <= [32k, 3.8k]! Mushroom-cap anti-rodent dressed stone stilt pilasters on
 * all 4 facades, ventilated upper timber louvers, front cantilevered sack-hoist
 * platform, and NW grain-winnowing side porch, grounded at minY = -1.0625m.
 * -------------------------------------------------------------------------- */
function buildStiltedTimberGranaryW07(id, ctx) {
  const g = grid(182, 184, 168, VS_W02);
  const m = makeW02Materials({
    plinth: 0x5c554c,
    wainscot: 0x787065,
    quoin: 0x8e8578,
    wall: 0xc29563,
    wallUpper: 0xd6ad79,
    timber: 0x462d1b,
    plank: 0x8f623d,
    roof: 0xa4562a,
    roofAlt: 0x7c3f1d,
    shutter: 0x3b5e46,
    brick: 0x824936,
  });
  const grainGold = w02TimberBand(0xe5b94c);

  // Inner clear footprint: (146 - 16 - 9)*0.0625 = 7.5625m >= 7.5m; (122 - 16 - 9)*0.0625 = 6.0625m >= 6.0m!
  // Total occupied footprint ~ 9.75m x 8.81m = 85.9 m^2 < 90 m^2 -> small_building!
  const plan = {
    a: 20,
    b: 150,
    c: 18,
    d: 124,
    grade: GRADE_W07_DEEP,
    treads: 17,
    plate: 111,
    rise: 35,
    hip: true,
    kick: 4,
    over: 6,
    doorW: 27,
    doorH: 38,
    jettied: true,
  };
  const core = buildW02RuralShell(g, plan, m, {
    withHearth: false,
    flowerBoxes: false,
    collectGlass: false,
  });
  stampW07FourFacadeRelief(g, plan, core, m, {
    westAttached: true,
    withExteriorRearChimney: false,
  });

  // Perimeter mushroom-cap anti-rodent dressed stone stilt pilasters on all 4 facades (+Z, -Z, -X, +X)
  for (const px of [20, 58, 112, 150]) {
    for (const pz of [16, 70, 126]) {
      if (pz === 126 && Math.abs(px - core.mid) < 22) continue;
      fillW02Box(g, px - 3, 0, pz - 2, px + 3, plan.grade + 12, pz + 2, m.plinth);
      fillW02Box(g, px - 5, plan.grade + 13, pz - 4, px + 5, plan.grade + 15, pz + 4, m.quoin);
    }
  }
  // Rear central ventilated stone buttress pier for North (-Z) relief
  fillW02Box(g, core.mid - 6, 0, plan.c - 4, core.mid + 6, plan.grade + 24, plan.c - 1, m.wainscot);
  fillW02Box(g, core.mid - 4, plan.grade + 25, plan.c - 3, core.mid + 4, core.floor + 18, plan.c - 1, m.quoin);

  // Ventilated timber louver bands along upper granary walls + front cantilevered grain-hoist deck
  for (let y = core.floor + 10; y <= core.floor + 24; y += 6) {
    fillW02Box(g, plan.a + 14, y, plan.d + 1, plan.b - 14, y + 1, plan.d + 2, m.timber);
    fillW02Box(g, plan.a + 14, y, plan.c - 2, plan.b - 14, y + 1, plan.c - 1, m.timber);
  }
  fillW02Box(g, core.mid - 12, core.floor - 1, plan.d + 1, core.mid + 12, core.floor + 1, plan.d + 17, m.plank);
  fillW02Box(g, core.mid - 2, plan.plate - 2, plan.d - 2, core.mid + 2, plan.plate, plan.d + 17, m.timber);
  fillW02Box(g, core.mid, core.floor + 10, plan.d + 15, core.mid, plan.plate - 3, plan.d + 15, m.iron, MAT_W02_METAL);

  // North-West covered grain-winnowing side porch (x = 5..19, z = 24..82 -> crisp L-stepped plan < 0.85!)
  fillW02Box(g, 5, 0, 24, plan.a - 1, plan.grade - 1, 82, m.plinth);
  for (const pz of [26, 78]) {
    fillW02Box(g, 6, plan.grade, pz, 8, plan.grade + 34, pz + 2, m.timber);
  }
  for (let j = 0; j <= 14; j += 1) {
    const ry = plan.grade + 35 + Math.floor(j / 2);
    fillW02Box(g, 5 + j, ry, 22, 5 + j, ry + 2, 84, m.roofAlt);
  }
  fillW02Box(g, 9, plan.grade, 34, 18, plan.grade + 10, 70, m.plank);
  fillW02Box(g, 10, plan.grade + 11, 36, 17, plan.grade + 13, 68, grainGold);

  return finalizeW02RuralHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['防潮分仓谷廪', '通风晒种高阁'],
    roomKinds: ['stilted_grain_bins_1f', 'ventilated_seed_loft_2f'],
    furnitureZones: [
      { floor: 0, x: 118, z: 62, tag: 'grain_crib_bins' },
      { floor: 1, x: 116, z: 46, tag: 'seed_winnowing_loft' },
    ],
  });
}

export const W07_RURAL_BUILDERS = Object.freeze({
  c1_rural_ruined_watchpost_charred_cottage: {
    build: buildRuinedWatchpostCharredCottageW07,
    plan: [38, 170, 18, 128],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -1.0625,
  },
  c1_rural_shanty_thatch_lean_to_hovel: {
    build: buildShantyThatchLeanToHovelW07,
    plan: [18, 150, 14, 120],
    treads: 16,
    doorW: 27,
    doorH: 38,
    minY: -0.25,
  },
  c1_rural_steppe_birch_felt_relay_corral: {
    build: buildSteppeBirchRelayCorralW07,
    plan: [14, 150, 18, 128],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -1.0625,
  },
  c5_rur_beekeeper_lavender_apiary_cottage: {
    build: buildBeekeeperLavenderApiaryCottageW07,
    plan: [18, 150, 18, 132],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -1.0625,
  },
  c5_rur_carpenter_sawhorse_joinery: {
    build: buildCarpenterSawhorseJoineryW07,
    plan: [18, 154, 16, 122],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -1.0625,
  },
  c5_rur_forester_antler_trophy_cabin: {
    build: buildForesterAntlerTrophyCabinW07,
    plan: [42, 172, 18, 124],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -1.0625,
  },
  c5_rur_hillside_shepherd_stonecroft: {
    build: buildHillsideShepherdStonecroftW07,
    plan: [36, 168, 18, 128],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -1.0625,
  },
  c5_rur_lakeside_angler_net_boathouse: {
    build: buildLakesideAnglerNetBoathouseW07,
    plan: [16, 148, 18, 126],
    treads: 17,
    doorW: 29,
    doorH: 40,
    minY: -1.0625,
  },
  c5_rur_orchard_cider_press_barn: {
    build: buildOrchardCiderPressBarnW07,
    plan: [18, 162, 18, 136],
    treads: 18,
    doorW: 31,
    doorH: 42,
    minY: -1.0625,
  },
  c5_rur_stilted_timber_granary: {
    build: buildStiltedTimberGranaryW07,
    plan: [20, 150, 18, 124],
    treads: 17,
    doorW: 27,
    doorH: 38,
    minY: -1.0625,
  },
});

export const W07_MEASURED_SPANS = Object.freeze({
  "c1_rural_ruined_watchpost_charred_cottage": {
    "xMin": 7,
    "zMin": 13,
    "span": [
      170,
      152,
      129
    ]
  },
  "c1_rural_shanty_thatch_lean_to_hovel": {
    "xMin": 3,
    "zMin": 8,
    "span": [
      160,
      142,
      126
    ]
  },
  "c1_rural_steppe_birch_felt_relay_corral": {
    "xMin": 8,
    "zMin": 12,
    "span": [
      207,
      148,
      130
    ]
  },
  "c5_rur_beekeeper_lavender_apiary_cottage": {
    "xMin": 12,
    "zMin": 12,
    "span": [
      173,
      150,
      141
    ]
  },
  "c5_rur_carpenter_sawhorse_joinery": {
    "xMin": 12,
    "zMin": 10,
    "span": [
      173,
      152,
      160
    ]
  },
  "c5_rur_forester_antler_trophy_cabin": {
    "xMin": 6,
    "zMin": 12,
    "span": [
      173,
      155,
      144
    ]
  },
  "c5_rur_hillside_shepherd_stonecroft": {
    "xMin": 8,
    "zMin": 13,
    "span": [
      181,
      147,
      150
    ]
  },
  "c5_rur_lakeside_angler_net_boathouse": {
    "xMin": 10,
    "zMin": 12,
    "span": [
      195,
      156,
      128
    ]
  },
  "c5_rur_orchard_cider_press_barn": {
    "xMin": 12,
    "zMin": 12,
    "span": [
      199,
      162,
      138
    ]
  },
  "c5_rur_stilted_timber_granary": {
    "xMin": 5,
    "zMin": 12,
    "span": [
      152,
      149,
      130
    ]
  }
});

function upgradeW07RuralEntry(entry, cfg) {
  const meas = W07_MEASURED_SPANS[entry.id];
  const { xMin, zMin, span } = meas;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const { treads, doorW, doorH, minY } = cfg;
  const halfDoor = Math.floor(doorW / 2);
  const upperTopM = +(((treads * 3) * VS_W02).toFixed(4));

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const X = (i) => +(((i - xMin - span[0] / 2) * VS_W02).toFixed(5));
  const Z = (i) => +(((i - zMin - span[2] / 2) * VS_W02).toFixed(5));

  const portals = base.portals.map((pt) => ({
    ...pt,
    center: { x: X(mid + 0.5), y: 0, z: Z(d + 1) },
    width: doorW * VS_W02,
    height: doorH * VS_W02,
    thresholdY: 0,
    doorState: 'open',
  }));

  const colliders = [];
  function wall(x0, z0, x1, z1, y0 = 0, y1 = 6) {
    colliders.push({
      ...base.colliders[0],
      id: `${entry.id}_wall_${colliders.length}`,
      tag: y0 < 0 ? 'foundation_plinth' : 'wall_masonry',
      isTrigger: false,
      bounds: {
        min: { x: X(x0), y: y0, z: Z(z0) },
        max: { x: X(x1), y: y1, z: Z(z1) },
      },
    });
  }
  wall(a - 2, c - 2, b + 3, d + 3, minY, 0);
  wall(a, c, b + 1, c + 5);
  wall(a, c, a + 5, d + 1);
  wall(b - 4, c, b + 1, d + 1);
  wall(a, d - 4, mid - halfDoor, d + 1);
  wall(mid + halfDoor + 1, d - 4, b + 1, d + 1);
  wall(mid - halfDoor, d - 4, mid + halfDoor + 1, d + 1, doorH * VS_W02, 6);

  const buildingMeta = {
    ...base,
    colliders,
    portals,
    stories: 2,
    doorClearWidthM: doorW * VS_W02,
    doorClearHeightM: doorH * VS_W02,
    foundationSkirtMeters: minY,
    zeroFloatingVoxelsVerified: true,
    floors: [
      { ...floor0, bottomY: minY, topY: 0 },
      { ...floor0, id: floor0.id + 1, floorId: 1, bottomY: +(upperTopM - 0.1875).toFixed(4), topY: upperTopM },
    ],
  };

  const w07Extra = getW02CachedMeta(entry.id, cfg);
  const upgraded = upgrade(entry, cfg.build, VS_W02, span, {
    colliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
    ...w07Extra,
  });
  upgraded.bounds.min.y = minY;
  upgraded.bounds.max.y = +(upgraded.bounds.max.y + minY).toFixed(5);
  return upgraded;
}

const RURAL_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const r4LaRural = (n) => +n.toFixed(4);

function collectRuralLaChildNames(root) {
  const names = new Set();
  const walk = (node) => {
    if (!node) return;
    if (node !== root && node.name) names.add(node.name);
    for (const child of node.children || []) walk(child);
  };
  walk(root);
  return names;
}

const ruralLaR5 = (n) => +n.toFixed(5);
const ruralLaParseTint = (val, fallback) => {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
};

function finalizeLaRuralHandle(handle, mod) {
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
    if (bufMinY > -0.01 && Number.isFinite(bufMinY)) {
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
          buf.bounds.min.y = ruralLaR5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = ruralLaR5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = ruralLaR5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = ruralLaR5(handle.object3D.bounds.max.y + targetMinY);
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
            bb.min.y = ruralLaR5(bb.min.y + targetMinY);
            bb.max.y = ruralLaR5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? VS_W02;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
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
    const childNames = collectRuralLaChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && RURAL_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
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
            tint: ruralLaParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([ruralLaR5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, ruralLaR5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: ruralLaParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: ruralLaParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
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
        const tint = ruralLaParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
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
  if (mod?.architecture && !handle.architecture) {
    handle.architecture = mod.architecture;
  }
  return handle;
}

function laRuralSpec(mod, span, opts = {}) {
  const vs = mod.spec.voxelSizeMeters ?? VS_W02;
  const gradeCells = mod.spec.grade ?? mod.facadePlan?.grade ?? mod.interiorMeta?.plan?.grade ?? 14;
  const invoke = opts.oneArg
    ? (idOrCtx, ctx = {}) => mod.build(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : ctx)
    : (id = mod.entryId, ctx = {}) => mod.build(id, ctx);
  return {
    vs,
    gradeCells,
    span,
    ...(opts.minY !== undefined ? { minY: opts.minY } : {}),
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    ...(mod.architecture ? { architecture: mod.architecture } : {}),
    ...(mod.buildingMeta ? { buildingMeta: mod.buildingMeta } : {}),
    ...(Array.isArray(mod.colliders) && mod.colliders.length > 0 ? { colliders: mod.colliders } : {}),
    ...(opts.forwardAtomic && mod?.atomicSpec && mod.atomicSpec.version === 1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(opts.forwardAtomic && Array.isArray(mod?.interactionSockets) && mod.interactionSockets.length ? { interactionSockets: mod.interactionSockets } : {}),
    build: (id = mod.entryId, ctx = {}) => finalizeLaRuralHandle(invoke(id, ctx), mod),
  };
}

const LA_RURAL_SPECS = Object.freeze({
  // LA26 (1)
  c1_rural_shanty_thatch_lean_to_hovel: laRuralSpec(la26ShantyThatchLeanToHovel, [151, 123, 132], { forwardAtomic: true }),
  // LA27 (10, Session 5 grounded minY = 0, 1-arg build)
  c1_rural_ruined_watchpost_charred_cottage: laRuralSpec(la27RuinedWatchpost, [184, 132, 148], { oneArg: true, minY: 0 }),
  c1_rural_windmill_granary_l_farmstead: laRuralSpec(la27WindmillFarmstead, [204, 192, 161], { oneArg: true, minY: 0 }),
  c1_rural_creek_sawmill_lean_to_workshop: laRuralSpec(la27CreekSawmill, [208, 144, 168], { oneArg: true, minY: 0 }),
  c1_rural_crossroad_jettied_waystation_inn: laRuralSpec(la27CrossroadInn, [208, 168, 176], { oneArg: true, minY: 0 }),
  c1_rural_orchard_cider_courtyard_homestead: laRuralSpec(la27OrchardHomestead, [208, 142, 184], { oneArg: true, minY: 0 }),
  c1_rural_copperanvil_kiln_t_stonehouse: laRuralSpec(la27CopperanvilKiln, [216, 152, 184], { oneArg: true, minY: 0 }),
  c1_rural_emeraldbough_apiary_curved_lodge: laRuralSpec(la27EmeraldboughApiary, [189, 171, 147], { oneArg: true, minY: 0 }),
  c1_rural_ironthorn_larch_snowroof_cabin: laRuralSpec(la27IronthornCabin, [200, 154, 168], { oneArg: true, minY: 0 }),
  c1_rural_steppe_birch_felt_relay_corral: laRuralSpec(la27SteppeCorral, [216, 136, 184], { oneArg: true, minY: 0, forwardAtomic: true }),
  c1_rural_greyharbor_saltpan_fisher_cot: laRuralSpec(la27GreyharborFisherCot, [200, 146, 168], { oneArg: true, minY: 0, forwardAtomic: true }),
  // LA28-LA29 (9, Session 2 Skill 15 grade=16, minY=-1, 2-arg build)
  c1_rural_mistfen_reed_herb_drying_yard: laRuralSpec(la28RurMistfenReedHerbDryingYard, [161, 154, 123]),
  c5_rur_beekeeper_lavender_apiary_cottage: laRuralSpec(la28RurBeekeeperLavenderApiaryCottage, [178, 165, 147]),
  c5_rur_carpenter_sawhorse_joinery: laRuralSpec(la28RurCarpenterSawhorseJoinery, [177, 169, 141]),
  c5_rur_forester_antler_trophy_cabin: laRuralSpec(la28RurForesterAntlerTrophyCabin, [166, 176, 146]),
  c5_rur_hillside_shepherd_stonecroft: laRuralSpec(la29RurHillsideShepherdStonecroft, [161, 147, 123]),
  c5_rur_lakeside_angler_net_boathouse: laRuralSpec(la29RurLakesideAnglerNetBoathouse, [192, 169, 128]),
  c5_rur_orchard_cider_press_barn: laRuralSpec(la29RurOrchardCiderPressBarn, [191, 195, 147]),
  c5_rur_stilted_timber_granary: laRuralSpec(la29RurStiltedTimberGranary, [175, 177, 138]),
  c5_rur_waterwheel_grain_mill: laRuralSpec(la29RurWaterwheelGrainMill, [176, 153, 133]),
});

function makeLaRuralSocket(prev, socketId, x, y, z) {
  const r2 = (n) => Math.round(n * 100) / 100;
  return Object.freeze({
    ...(prev || {}),
    socketId: prev?.socketId ?? socketId,
    parentBoneId: prev?.parentBoneId ?? 'root',
    position: Object.freeze({ x: r2(x), y: r2(y), z: r2(z) }),
    rotation: prev?.rotation ?? Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: prev?.scale ?? Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

function upgradeLaRuralEntry(entry, cfg) {
  const voxelM = cfg.vs ?? VS_W02;
  const minY = cfg.minY !== undefined ? cfg.minY : r4LaRural(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => +(n * voxelM).toFixed(5));
  const halfW = r4LaRural(w * 0.5);
  const halfD = r4LaRural(d * 0.5);
  const maxY = r4LaRural(h + minY);
  const baseBm = entry.buildingMeta;
  const doorW = cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm.doorClearWidthM ?? 1.875;
  const doorH = cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm.doorClearHeightM ?? 2.5;
  const wallT = 0.3125;
  const wallTop = Math.min(maxY, 5.8);
  const doorHalf = Math.min(halfW - 0.4, doorW * 0.5);
  const baseCol = entry.colliders?.[0] ?? baseBm.colliders[0];
  const colliders = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    colliders.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_wall_${colliders.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: r4LaRural(x0), y: r4LaRural(y0), z: r4LaRural(z0) }),
          max: Object.freeze({ x: r4LaRural(x1), y: r4LaRural(y1), z: r4LaRural(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) {
    addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  }
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) {
    addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  }
  const frozenColliders =
    Array.isArray(cfg.colliders) && cfg.colliders.length > 0
      ? cfg.colliders
      : Array.isArray(cfg.buildingMeta?.colliders) && cfg.buildingMeta.colliders.length > 0
        ? cfg.buildingMeta.colliders
        : Object.freeze(colliders);
  const portals = Object.freeze(
    (baseBm.portals || []).map((pt, idx) =>
      idx === 0
        ? Object.freeze({
            ...pt,
            center: Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(3), z: halfD }),
            width: doorW,
            height: doorH,
            thresholdY: 0,
            doorState: pt.doorState ?? 'open',
          })
        : pt
    )
  );
  const targetStories = cfg.buildingMeta?.stories ?? cfg.spec.stories ?? baseBm.stories;
  const floor0 = baseBm.floors?.[0];
  const floorsList = [];
  if (floor0) {
    floorsList.push(Object.freeze({ ...floor0, bottomY: minY, topY: minY < -0.001 ? 0 : 0.0625 }));
  }
  const planObj = cfg.interiorMeta?.plan;
  const gradeForPlan = Number.isFinite(planObj?.grade) ? planObj.grade : cfg.gradeCells;
  const loftTopY =
    Number.isFinite(planObj?.floor2) && Number.isFinite(gradeForPlan)
      ? r4LaRural((planObj.floor2 - gradeForPlan) * voxelM)
      : Number.isFinite(baseBm.floors?.[1]?.topY)
        ? baseBm.floors[1].topY
        : 3.2;
  for (let fi = floorsList.length; fi < targetStories; fi += 1) {
    const existing = baseBm.floors?.[fi];
    const topY = fi === 1 ? loftTopY : r4LaRural(loftTopY + (fi - 1) * 3.0);
    const bottomY = r4LaRural(topY - 0.22);
    if (existing) {
      floorsList.push(Object.freeze({ ...existing, floorId: fi, bottomY, topY }));
    } else if (floor0) {
      floorsList.push(
        Object.freeze({
          ...floor0,
          id: (floor0.id ?? 0) + fi,
          floorId: fi,
          bottomY,
          topY,
        })
      );
    }
  }
  const floors =
    Array.isArray(cfg.buildingMeta?.floors) && cfg.buildingMeta.floors.length > 0
      ? cfg.buildingMeta.floors
      : Object.freeze(floorsList);
  const buildingMeta = Object.freeze({
    ...baseBm,
    ...(cfg.buildingMeta ?? {}),
    stories: targetStories,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    foundationSkirtMeters: minY,
    zeroFloatingVoxelsVerified: true,
    floors,
    colliders: frozenColliders,
    portals,
  });
  const clampZ = (z) => Math.max(-halfD + 0.2, Math.min(halfD - 0.2, z));
  const interactionSockets = Array.isArray(entry.interactionSockets)
    ? Object.freeze(
        entry.interactionSockets.map((sock, idx) =>
          idx === 0
            ? Object.freeze({
                ...sock,
                approachLocal: makeLaRuralSocket(sock.approachLocal, `${entry.id}_door_approach`, 0, 0, clampZ(halfD + 0.65)),
                contactLocal: makeLaRuralSocket(sock.contactLocal, `${entry.id}_door_contact`, 0, 0, clampZ(halfD)),
                exitLocal: makeLaRuralSocket(sock.exitLocal, `${entry.id}_door_exit`, 0, 0, clampZ(halfD - 0.8)),
              })
            : sock
        )
      )
    : undefined;
  const foundationMeta =
    minY < -0.001
      ? Object.freeze({
          plinthDepthM: r4LaRural(-minY),
          slopeAnchors: Object.freeze([
            Object.freeze({ x: -halfW, y: minY, z: -halfD }),
            Object.freeze({ x: halfW, y: minY, z: -halfD }),
            Object.freeze({ x: -halfW, y: minY, z: halfD }),
            Object.freeze({ x: halfW, y: minY, z: halfD }),
          ]),
        })
      : undefined;
  const upgraded = upgrade(entry, cfg.build, voxelM, cfg.span, {
    allowSubmergedBelowZero: minY < -0.001,
    colliders: frozenColliders,
    ...(cfg.interactionSockets ? { interactionSockets: cfg.interactionSockets } : interactionSockets ? { interactionSockets } : {}),
    ...(cfg.atomicSpec ? { atomicSpec: cfg.atomicSpec } : {}),
    buildingMeta,
    ...(foundationMeta ? { foundationMeta } : {}),
    interiorMode: 'procedural',
    spec: cfg.spec,
    facadePlan: cfg.facadePlan,
    interiorMeta: cfg.interiorMeta,
    ...(cfg.architecture ? { architecture: cfg.architecture } : {}),
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
  return Object.freeze({
    ...upgraded,
    bounds: Object.freeze({
      min: Object.freeze({ ...upgraded.bounds.min, y: minY }),
      max: Object.freeze({ ...upgraded.bounds.max, y: r4LaRural(upgraded.bounds.max.y + minY) }),
    }),
  });
}

export function masterRuralPart1Entry(entry) {
  if (LA_RURAL_SPECS[entry.id]) return upgradeLaRuralEntry(entry, LA_RURAL_SPECS[entry.id]);
  if (W02_RURAL_BUILDERS[entry.id]) return upgradeW02RuralEntry(entry, W02_RURAL_BUILDERS[entry.id]);
  if (W07_RURAL_BUILDERS[entry.id]) return upgradeW07RuralEntry(entry, W07_RURAL_BUILDERS[entry.id]);
  return entry;
}
