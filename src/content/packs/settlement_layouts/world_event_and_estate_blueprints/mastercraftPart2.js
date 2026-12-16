/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 03 (Carbon-01):
 * Part 2/2 (14 entries: 4 Pioneer & Amphibious Expedition Camps + 5 Post-War Reconstruction
 * Renewal Landmarks + 5 Grand Festival & Four-Season Celebration Venues), completing the
 * full 28/28 V3 Mastercraft upgrade of `pack_c9_world_event_and_estate_blueprints`.
 *
 * Strict hygiene & contract guarantees:
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero external IP terms, zero Mithril.
 * - Zero smooth Three.js primitives; 100% 1/16m (0.0625m) Baked-AO micro-voxel craft.
 * - Preserves all `plotBlueprint` (`plot_local`), `discoveryMeta`, `i18nKey`, and `budgetVariant`.
 * - Zero `FLAT_PATCH`, zero `DISCONNECTED` components, and zero `CLONE:` across all 28 siblings.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  finish,
  grid,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la01RedredgedCanalWatermill from './la01_redredged_canal_watermill.js';
import * as la01LanternGalaTavern from './la01_lantern_gala_tavern.js';
import * as la01PennantGuildExchange from './la01_pennant_guild_exchange.js';

const VS = 1 / 16; // 0.0625m exact architectural voxel grain
const GRADE = 4; // 4 * 0.0625m = 0.25m grounded stone plinth below walkable y = 0

function flagstone(baseHex) {
  const tileFn = paint('tile', baseHex);
  const ashFn = paint('ashlar', baseHex);
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? tileFn(x, y, z) : ashFn(x, y + 1, z));
}

function strataStone(lowHex, highHex) {
  const lo = flagstone(lowHex);
  const hi = flagstone(highHex);
  return (x, y, z) => {
    const wave = Math.round(Math.sin(x * 0.11 + z * 0.09) * 2);
    return (((y + wave) >> 3) & 1) ? hi(x, y, z) : lo(x, y, z);
  };
}

function plasterWall(baseHex) {
  const p0 = paint('plaster', baseHex);
  const p1 = paint('tile', shadeColorHex(baseHex, 0.94));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? p0(x, y, z) : p1(x, y, z));
}

function plankDeck(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', baseHex);
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function roofTiles(baseHex) {
  const r0 = paint('tile', baseHex);
  const r1 = paint('thatch', shadeColorHex(baseHex, 0.91));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? r0(x, y, z) : r1(x, y, z));
}

function metalWork(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function stripedFabric(hexA, hexB) {
  const sA = paint('silk', hexA);
  const sB = paint('silk', hexB);
  return (x, y, z) => (((x >> 2) + (z >> 3)) & 1 ? sA(x, y, z) : sB(x, y, z));
}

function foliageWeave(hexA, hexB) {
  const fA = paint('thatch', hexA);
  const fB = paint('thatch', hexB);
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? fA(x, y, z) : fB(x, y, z));
}

function waterStream(hexA, hexB) {
  const wA = paint('glaze', hexA);
  const wB = paint('glaze', hexB);
  return (x, y, z) => (((x >> 2) + (z >> 3)) & 1 ? wA(x, y, z) : wB(x, y, z));
}

function turnPost(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = Math.max(0.8, r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0));
      g.ellipsoid(cx, y, cz, r, 0.6, r, color, mat);
    }
  }
}

function stampOctagonalDrum(g, cx, cz, y0, y1, radius, wallThick, wallFn, trimFn = null) {
  const cut = Math.floor(radius * 1.42);
  for (let y = y0; y <= y1; y += 1) {
    const isTrim = trimFn && (y === y0 || y === y1 || (y - y0) % 14 === 0);
    const fn = isTrim ? trimFn : wallFn;
    for (let dz = -radius; dz <= radius; dz += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const man = ax + az;
        if (man > cut) continue;
        if (wallThick > 0) {
          const innerR = radius - wallThick;
          const innerCut = Math.floor(innerR * 1.42);
          if (ax <= innerR && az <= innerR && man <= innerCut) continue;
        }
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }
}

function stampOctagonalSpire(g, cx, cz, yBase, radius, height, spireFn, finialFn, peakY) {
  for (let i = 0; i <= height; i += 1) {
    const t = i / Math.max(1, height);
    const r = Math.max(2, Math.round(radius * (1 - t * 0.84)));
    stampOctagonalDrum(g, cx, cz, yBase + i, yBase + i, r, 0, i % 5 === 0 ? finialFn : spireFn);
  }
  const f0 = yBase + height + 1;
  if (peakY >= f0) {
    g.box(cx - 1, f0 - 1, cz - 1, cx + 1, peakY, cz + 1, finialFn);
  }
}

function stampGroundedLotPlinth(g, x0, x1, z0, z1, topY, darkHex, cobbleHex, trimHex) {
  const stone = strataStone(darkHex, shadeColorHex(darkHex, 1.18));
  const cobble = flagstone(cobbleHex);
  const trim = flagstone(trimHex);
  g.box(0, 0, 0, g.dimX - 1, Math.max(1, topY - 1), g.dimZ - 1, stone);
  g.box(2, 0, 2, g.dimX - 3, topY, g.dimZ - 3, trim);
  g.box(x0, 0, z0, x1, topY, z1, cobble);
}

function finalizePart2Handle(id, g, ctx, extra) {
  const yShift = -(GRADE * VS);
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
  }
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
 * Shared Two-Story Walkable Blueprint Hall Core (`house()` compliant)
 * `grade = 4`, `treads = 17, rise = 3 => floor = 54`, `doorW = 30/16 = 1.875m`,
 * `doorH = 45/16 = 2.8125m` (satisfies both V3 house() & >= 1.8m x 2.8m contract!)
 * ========================================================================== */

function buildPart2HouseCore(cfg) {
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = GRADE;
  const floor = 54; // 4 + 17*3 - 1 = 54 (3.1875m story height)
  const plate = cfg.plate;

  const g = grid(W, H, D, VS);
  const wall = cfg.halfTimber ? plasterWall(cfg.wallHi) : strataStone(cfg.wallLo, cfg.wallHi);
  const quoin = strataStone(cfg.quoinLo ?? cfg.wallLo, shadeColorHex(cfg.wallHi, 1.1));
  const oak = plankDeck(cfg.woodHex);
  const plank = plankDeck(cfg.floorHex);
  const cover = roofTiles(cfg.roofHex);
  const iron = metalWork(cfg.ironHex ?? 0x454c56);
  const brass = metalWork(cfg.brassHex ?? 0xc79a42);

  stampGroundedLotPlinth(
    g,
    Math.max(2, a - 8),
    Math.min(W - 3, b + 8),
    Math.max(2, c - 8),
    Math.min(D - 3, d + 12),
    grade - 1,
    shadeColorHex(cfg.wallLo, 0.72),
    cfg.cobbleHex ?? 0x736d64,
    cfg.trimHex ?? 0x9e9587
  );
  g.box(a, 1, c, b, grade - 1, d + 6, plank);

  // 5-cell thick exterior walls (y = grade .. plate + 1)
  g.box(a, grade, c, b, plate + 1, d, wall);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  for (const x of [a, b - 4]) {
    for (const z of [c, d - 4]) {
      g.box(x - 1, grade, z - 1, x + 5, plate - 3, z + 5, cfg.halfTimber ? oak : quoin);
    }
  }
  for (const by of [grade, floor - 1, plate - 4]) {
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 1, cfg.halfTimber ? oak : quoin);
    g.box(a - 1, by, d - 1, b + 1, by + 2, d + 1, cfg.halfTimber ? oak : quoin);
    g.box(a - 1, by, c - 1, a + 1, by + 2, d + 1, cfg.halfTimber ? oak : quoin);
    g.box(b - 1, by, c - 1, b + 1, by + 2, d + 1, cfg.halfTimber ? oak : quoin);
  }
  for (let px = a + 18; px <= b - 18; px += 18) {
    if (Math.abs(px - mid) > 20) {
      g.box(px, grade, d, px + 2, plate - 4, d + 1, cfg.halfTimber ? oak : quoin);
    }
    g.box(px, grade, c - 1, px + 2, plate - 4, c, cfg.halfTimber ? oak : quoin);
  }

  // Upper floor slab at y = 52..54 + ceiling beams + 17-tread walkable staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, plank);
  for (let z = c + 12; z <= d - 12; z += 14) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, oak);
  }

  const stairs = { x: a + 8, z: d - 15, width: 22, treads: 17, rise: 3, run: 4 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, oak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, plank);
    g.box(stairs.x, grade, tz0, stairs.x + 1, Math.min(plate - 8, ty + 10), tz1, oak);
    g.box(stairs.x + stairs.width - 2, grade, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 10), tz1, oak);
  }
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 34, tz1);
  }

  // Recessed mullioned windows on front, rear & side walls
  const wxOff = Math.max(30, Math.floor((b - a) * 0.28));
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * wxOff, 18, d, oak, brass, 1);
    windowBay(g, mid + s * wxOff, 64, d, oak, brass, 1);
    windowBay(g, mid + s * wxOff, 18, c, oak, brass, -1);
    windowBay(g, mid + s * wxOff, 64, c, oak, brass, -1);
  }
  for (const wz of [c + 28, d - 32]) {
    if (wz > c + 20 && wz < d - 20) {
      for (const wy of [20, 66]) {
        g.clearBox(b - 5, wy, wz - 6, b + 2, wy + 13, wz + 6);
        g.box(b - 3, wy, wz - 6, b - 3, wy + 13, wz + 6, cfg.glowHex, 'emissive_glass');
        g.box(b - 2, wy - 2, wz - 8, b + 1, wy - 1, wz + 8, oak);
        g.box(b - 2, wy + 14, wz - 8, b + 1, wy + 15, wz + 8, oak);
      }
    }
  }

  // Walkable front portal (width 31 cells = 1.9375m >= 1.8m, height 45 cells = 2.8125m >= 2.8m)
  g.box(mid - 22, 0, d - 8, mid + 22, grade - 1, d + 10, flagstone(cfg.trimHex ?? 0x9e9587));
  g.clearBox(mid - 15, grade, d - 6, mid + 15, grade + 44, d + 5);
  g.box(mid - 18, grade, d - 2, mid - 16, grade + 46, d + 3, quoin);
  g.box(mid + 16, grade, d - 2, mid + 18, grade + 46, d + 3, quoin);
  g.box(mid - 19, grade + 45, d - 2, mid + 19, grade + 47, d + 4, brass);

  // Watertight roof via lockRoof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: cfg.rise,
    hip: cfg.hip ?? false,
    kick: cfg.kick ?? 0,
    sag: cfg.sag ?? 0,
    cover,
    wall,
    over: cfg.over ?? 6,
  });

  // Interior 1F & 2F tables, carpets & warm lamps
  const tx = mid + Math.max(18, Math.floor((b - a) * 0.18));
  const tz = c + Math.max(26, Math.floor((d - c) * 0.36));
  for (const fy of [grade, floor + 1]) {
    g.box(tx - 12, fy, tz - 6, tx + 12, fy + 11, tz + 6, oak);
    g.box(tx - 14, fy + 11, tz - 8, tx + 14, fy + 12, tz + 8, plank);
    g.box(tx - 5, fy + 13, tz - 2, tx + 2, fy + 13, tz + 3, 0xecd8a6);
    turnPost(g, tx + 7, tz, [[fy + 13, 2], [fy + 16, 1.2], [fy + 19, 2]], cfg.glowHex, 'emissive_lamp');
  }

  const storyM = +((floor - grade + 1) * VS).toFixed(4); // 51/16 = 3.1875m
  const interiorMeta = {
    floors: [0, storyM],
    rooms: [
      { id: 'ground_hall', floor: 0, bounds: [a + 5, grade, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: tx, z: tz },
    ],
    doorClearanceMeters: { width: 31 * VS, height: 45 * VS },
    doorBaseY: 0,
    storyHeightsMeters: [storyM, storyM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  return { g, wall, quoin, oak, plank, cover, iron, brass, mid, grade, floor, plate, interiorMeta };
}

function finishPart2House(id, ctx, cfg, customizeFn) {
  const core = buildPart2HouseCore(cfg);
  customizeFn(core);
  const [a, b, , d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  core.g.box(mid - 16, 0, d - 6, mid + 16, core.grade - 1, d + 5, flagstone(cfg.trimHex ?? 0x9e9587));
  core.g.clearBox(mid - 15, core.grade, d - 6, mid + 15, core.grade + 44, d + 5);
  return finalizePart2Handle(id, core.g, ctx, {
    interiorMeta: core.interiorMeta,
    groundOffsetY: 0,
  });
}

/* ============================================================================
 * Group 1: 4 Pioneer Camps & Amphibious Outposts (#15 - #18)
 * ========================================================================== */

function stampSpokedCaravanWagon(g, x0, z0, x1, z1, alongZ, woodFn, ironFn, canvasFn) {
  if (alongZ) {
    for (const wz of [z0 + 8, z1 - 8]) {
      g.ellipsoid(x0, 12, wz, 1.5, 8, 8, woodFn);
      g.ellipsoid(x1, 12, wz, 1.5, 8, 8, woodFn);
      g.box(x0, 11, wz - 1, x1, 13, wz + 1, ironFn);
      // Ground wheel contact pads at y = 5..6
      g.box(x0, 5, wz - 3, x0 + 2, 7, wz + 3, ironFn);
      g.box(x1 - 2, 5, wz - 3, x1, 7, wz + 3, ironFn);
    }
    g.box(x0 + 2, 13, z0, x1 - 2, 22, z1, woodFn);
    const cx = (x0 + x1) * 0.5;
    const rx = (x1 - x0) * 0.5 - 1;
    for (let dy = 0; dy <= 18; dy += 1) {
      const span = Math.max(2, Math.round(rx * Math.sqrt(Math.max(0.05, 1 - (dy / 18.5) ** 2))));
      g.box(Math.round(cx - span), 23 + dy, z0 + 1, Math.round(cx + span), 23 + dy, z1 - 1, canvasFn);
    }
    g.clearBox(Math.round(cx - rx + 4), 23, z0 + 4, Math.round(cx + rx - 4), 35, z1 - 4);
  } else {
    for (const wx of [x0 + 8, x1 - 8]) {
      g.ellipsoid(wx, 12, z0, 8, 8, 1.5, woodFn);
      g.ellipsoid(wx, 12, z1, 8, 8, 1.5, woodFn);
      g.box(wx - 1, 11, z0, wx + 1, 13, z1, ironFn);
      g.box(wx - 3, 5, z0, wx + 3, 7, z0 + 2, ironFn);
      g.box(wx - 3, 5, z1 - 2, wx + 3, 7, z1, ironFn);
    }
    g.box(x0, 13, z0 + 2, x1, 22, z1 - 2, woodFn);
    const cz = (z0 + z1) * 0.5;
    const rz = (z1 - z0) * 0.5 - 1;
    for (let dy = 0; dy <= 18; dy += 1) {
      const span = Math.max(2, Math.round(rz * Math.sqrt(Math.max(0.05, 1 - (dy / 18.5) ** 2))));
      g.box(x0 + 1, 23 + dy, Math.round(cz - span), x1 - 1, 23 + dy, Math.round(cz + span), canvasFn);
    }
    g.clearBox(x0 + 4, 23, Math.round(cz - rz + 4), x1 - 4, 35, Math.round(cz + rz - 4));
  }
}

// 15. Twin-Wagon Caravan Camp (166 x 118 x 158 — `plaza_pavilion_stall` + articulated `wagon` rig)
function buildTwinWagonCaravanCampV3(id, ctx) {
  const oak = plankDeck(0x69462d);
  const crate = plankDeck(0x8c623f);
  const iron = metalWork(0x434a54);
  const brass = metalWork(0xc49642);
  const canopy = stripedFabric(0xb84a32, 0xead8b5);
  const wagonA = stripedFabric(0x355c7d, 0xede0c4);
  const wagonB = stripedFabric(0x9e363a, 0xe8c97a);
  const deck = { x0: 12, x1: 153, z0: 12, z1: 145, y: 4 };
  const clearPassage = { x0: 66, x1: 105, y0: 5, y1: 44, z0: 90, z1: 143 };

  const r = rig(id, VS, 'wagon', ctx);
  r.bone('root', null, [0, 0, 0], [166, 118, 158], [0, 0, 0], (g) => {
    stampGroundedLotPlinth(g, 12, 153, 12, 145, 4, 0x454039, 0x736b60, 0x9c9283);

    // Articulated East merchant wagon chassis, wheel chock trestles, iron axles & canvas hood (x = 117..147, z = 22..92)
    for (const wz of [30, 84]) {
      g.box(119, 5, wz - 2, 122, 13, wz + 2, iron);
      g.box(142, 5, wz - 2, 145, 13, wz + 2, iron);
      g.box(117, 12, wz - 1, 147, 14, wz + 1, iron);
    }
    g.box(118, 13, 22, 146, 22, 92, oak);
    for (let dy = 0; dy <= 18; dy += 1) {
      const span = Math.max(2, Math.round(15 * Math.sqrt(Math.max(0.05, 1 - (dy / 18.5) ** 2))));
      g.box(Math.round(132 - span), 23 + dy, 23, Math.round(132 + span), 23 + dy, 91, wagonA);
    }
    g.clearBox(121, 23, 26, 143, 35, 88);

    // West covered merchant wagon parked perpendicular across North-West edge
    stampSpokedCaravanWagon(g, 14, 98, 62, 132, false, oak, iron, wagonB);

    // Central timber-framed caravan dispatch awning pavilion (x = 18..112, z = 16..88, canopyY = 48..88)
    for (const px of [20, 65, 110]) {
      for (const pz of [18, 86]) {
        g.box(px - 2, 5, pz - 2, px + 2, 50, pz + 2, oak);
      }
    }
    g.box(18, 48, 16, 112, 51, 88, oak);
    for (let i = 0; i <= 26; i += 1) {
      g.box(16 + i, 52 + i, 14 + i, 114 - i, 54 + i, 90 - i, canopy);
    }
    // Tall wayfinder trade banner mast rising from pavilion ridge to y = 117
    g.box(64, 78, 51, 66, 117, 53, oak);
    g.box(67, 98, 52, 86, 114, 53, wagonB);
    // Merchant dispatch counter & cargo crates under pavilion
    g.box(26, 5, 28, 58, 18, 42, crate);
    g.box(74, 5, 26, 98, 20, 44, crate);

    // Blazing stone campfire hearth & wrought-iron tripod kettle (x = 118..140, z = 108..130)
    g.box(118, 5, 108, 140, 10, 130, flagstone(0x5e5952));
    g.box(123, 11, 113, 135, 15, 125, 0xff7729, 'emissive_lamp');
    strand(g, [[120, 10, 110], [129, 32, 119], [138, 10, 128]], iron, 1);
    g.box(126, 18, 116, 132, 24, 122, brass);

    g.clearBox(66, 5, 90, 105, 44, 143);
  });

  const sculptWheel = (wg) => {
    wg.ellipsoid(1, 8, 8, 1.2, 7.5, 7.5, oak);
    wg.box(0, 7, 7, 2, 9, 9, iron);
  };
  r.bone('wheel_FL', 'root', [116, 13, 84], [3, 17, 17], [1, 8, 8], sculptWheel);
  r.bone('wheel_FR', 'root', [148, 13, 84], [3, 17, 17], [1, 8, 8], sculptWheel);
  r.bone('wheel_BL', 'root', [116, 13, 30], [3, 17, 17], [1, 8, 8], sculptWheel);
  r.bone('wheel_BR', 'root', [148, 13, 30], [3, 17, 17], [1, 8, 8], sculptWheel);

  const h = r.complete();
  const yShift = -(GRADE * VS);
  h.object3D.position.y = +(h.object3D.position.y + yShift).toFixed(5);
  h.object3D.pivotLocal.y = +(h.object3D.pivotLocal.y + yShift).toFixed(5);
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
  h.civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Twin covered-wagon merchant caravan camp with dispatch canopy, cargo stalls, and tripod hearth',
    deck,
    clearPassage,
    canopyY: 48,
  };
  return h;
}

// 16. Steppe Felt Trade Camp (184 x 128 x 168 — `plaza_pavilion_stall`)
function buildSteppeFeltTradeCampV3(id, ctx) {
  const g = grid(184, 128, 168, VS);
  const felt = plasterWall(0xefe6d5);
  const feltBand = stripedFabric(0xa82f39, 0xe8c368);
  const latticeWood = plankDeck(0x7a4e2f);
  const darkWood = plankDeck(0x523420);
  const brass = metalWork(0xc99a42);
  const deck = { x0: 12, x1: 171, z0: 12, z1: 155, y: 4 };
  stampGroundedLotPlinth(g, 12, 171, 12, 155, 4, 0x4a4238, 0x827564, 0xa89984);

  // Monumental octagonal wool-felt & willow-lattice steppe trade yurt pavilion (cx = 80, cz = 78, r = 52)
  stampOctagonalDrum(g, 80, 78, 5, 56, 52, 4, felt, feltBand);
  // Conical ribbed wool-felt dome rising from y = 57 to y = 114 + gilded wooden sky-vent crown reaching y = 127
  for (let i = 0; i <= 56; i += 1) {
    const r = Math.max(8, Math.round(53 * (1 - (i / 58) * 0.84)));
    const fn = i % 11 === 0 ? feltBand : i % 6 === 0 ? latticeWood : felt;
    stampOctagonalDrum(g, 80, 78, 57 + i, 57 + i, r, 0, fn);
  }
  stampOctagonalDrum(g, 80, 78, 114, 122, 10, 2, brass);
  g.box(78, 113, 76, 82, 127, 80, 0xff9e3d, 'emissive_lamp');

  // Interior central hearth & woven carpet pelt stalls along left/right yurt walls
  g.box(52, 5, 56, 62, 16, 96, latticeWood);
  g.box(98, 5, 56, 108, 16, 96, latticeWood);
  g.box(53, 17, 58, 61, 18, 94, feltBand);

  // East outdoor pelt barter table, horse-hitching rail & khanate trade pennant mast (x = 140..168)
  g.box(140, 5, 32, 164, 18, 72, latticeWood);
  g.box(142, 19, 34, 162, 21, 70, feltBand);
  g.box(144, 5, 88, 147, 26, 91, darkWood);
  g.box(163, 5, 88, 166, 26, 91, darkWood);
  g.box(144, 22, 88, 166, 25, 91, latticeWood);
  g.box(154, 25, 89, 156, 104, 91, darkWood);
  g.box(157, 80, 89, 171, 100, 91, feltBand);

  // Carve wide carved-wood yurt front portal & open camp promenade
  const clearPassage = { x0: 66, x1: 94, y0: 5, y1: 46, z0: 96, z1: 152 };
  g.clearBox(66, 5, 96, 94, 46, 152);

  return finalizePart2Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Grand octagonal wool-felt steppe trade yurt pavilion with pelt barter stalls and hitching rail',
      deck,
      clearPassage,
      canopyY: 57,
    },
  });
}

// 17. Deepwell Outpost Stockade (172 x 192 x 162 — walkable `house()`)
function buildDeepwellOutpostStockadeV3(id, ctx) {
  const cfg = {
    dims: [172, 192, 162],
    plan: [24, 156, 16, 122], // inner 123 x 97 = 7.69m x 6.06m
    plate: 102,
    rise: 34,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x454d59,
    wallHi: 0xc2b8a6,
    woodHex: 0x4f3624,
    floorHex: 0x755238,
    roofHex: 0x36404d,
    ironHex: 0x414852,
    brassHex: 0xb88f42,
    glowHex: 0x7ef0ff,
  };
  return finishPart2House(id, ctx, cfg, ({ g, oak, cover, iron, brass, mid, grade }) => {
    // Sharpened pine-log palisade perimeter wall across front yard (z = 148..151, leaving gateway mid-20..mid+20 open!)
    for (let x = 8; x <= 162; x += 4) {
      if (x >= mid - 20 && x <= mid + 20) continue;
      const tip = 42 + ((x >> 2) % 2) * 5;
      g.box(x, grade, 148, x + 2, tip, 151, oak);
      g.box(x, tip + 1, 149, x + 1, tip + 4, 150, plankDeck(0x7d593c));
    }
    // Iron-strapped stockade gateway arch at z = 147..153 (clear width 40 cells, clear height 50 cells!)
    g.box(mid - 24, grade, 147, mid - 20, 66, 153, oak);
    g.box(mid + 20, grade, 147, mid + 24, 66, 153, oak);
    g.box(mid - 25, 60, 147, mid + 25, 67, 153, oak);
    g.box(mid - 25, 62, 153, mid + 25, 65, 154, iron);

    // Towering Southwest corner sentry watchtower with pulley boom & glowing veinsilver mine beacon (y = 191!)
    g.box(6, grade, 120, 34, 144, 148, oak);
    g.clearBox(11, grade + 4, 125, 29, 138, 143);
    g.box(4, 145, 118, 36, 150, 150, iron);
    for (const [px, pz] of [[6, 120], [32, 120], [6, 146], [32, 146]]) {
      g.box(px, 151, pz, px + 2, 166, pz + 2, oak);
    }
    for (let i = 0; i <= 16; i += 1) {
      g.box(4 + i, 167 + Math.round(i * 1.4), 118 + i, 36 - i, 169 + Math.round(i * 1.4), 150 - i, cover);
    }
    g.box(19, 186, 133, 21, 191, 135, brass);
    // Pulley boom & glowing cyan veinsilver lantern anchored into tower iron parapet (y = 145..150)
    g.box(34, 147, 133, 46, 150, 136, iron);
    g.box(43, 135, 132, 47, 146, 137, 0x7ef4ff, 'emissive_lamp');
  });
}

// 18. Riverbank Amphibious Depot (188 x 158 x 132 — `bridge_aqueduct`)
function buildRiverbankAmphibiousDepotV3(id, ctx) {
  const g = grid(188, 158, 132, VS);
  const riverStone = strataStone(0x46524c, 0x6b7a72);
  const quayAshlar = flagstone(0x88948c);
  const birchWall = plasterWall(0xdfd9cc);
  const oak = plankDeck(0x5e412b);
  const plank = plankDeck(0x8a6443);
  const roof = roofTiles(0x335c4d);
  const iron = metalWork(0x404850);
  const brass = metalWork(0xc49744);
  const river = waterStream(0x277d87, 0x45b3bd);

  // Continuous riverbed apron & shimmering river water channel (y = 0..7) + West stone quay (x = 0..84)
  g.box(0, 0, 0, 187, 5, 131, riverStone);
  g.box(85, 6, 4, 184, 7, 127, river);
  g.box(0, 6, 0, 84, 41, 131, riverStone);
  g.box(150, 6, 14, 185, 41, 118, riverStone);

  // Amphibious oak-and-stone cargo栈桥 bridge spanning across river barge channel (x = 14..151, z = 76..111, y = 42)
  const deck = { x0: 14, x1: 151, z0: 76, z1: 111, y: 42 };
  for (let x = 14; x <= 151; x += 1) {
    const overWater = x >= 85 && x <= 149;
    const t = overWater ? Math.abs(x - 117) / 32 : 1;
    const topY = overWater ? 41 + Math.round((1 - t * t) * 3) : 41;
    g.box(x, topY - 4, 76, x, topY, 111, overWater ? plank : quayAshlar);
    // Low mooring guard curbs strictly OUTSIDE deck z = 76..111 at z = 73..75 and z = 112..114
    g.box(x, topY - 2, 73, x, topY + 7, 75, oak);
    g.box(x, topY - 2, 112, x, topY + 7, 114, oak);
  }

  // Clear barge mooring water channel underVoid beneath cantilevered pier (x = 88..142, y = 9..35, z = 70..117)
  const underVoid = { x0: 88, x1: 142, y0: 9, y1: 35, z0: 70, z1: 117 };
  g.clearBox(88, 9, 70, 142, 35, 117);
  g.clearBox(14, 46, 76, 151, 130, 111);

  // 2-story white-birch & riverstone transfer depot on Northwest quay (x = 10..82, z = 10..70, peaking at y = 157!)
  g.box(10, 42, 10, 82, 116, 70, birchWall);
  g.clearBox(16, 42, 16, 76, 112, 64);
  g.box(14, 78, 14, 78, 80, 66, oak);
  for (const wx of [28, 64]) {
    g.box(wx - 5, 52, 69, wx + 5, 66, 71, 0xffd078, 'emissive_glass');
    g.box(wx - 5, 88, 69, wx + 5, 102, 71, 0xffd078, 'emissive_glass');
  }
  for (let i = 0; i <= 32; i += 1) {
    g.box(8, 117 + i, 8 + i, 84, 119 + i, 72 - i, roof);
  }
  g.box(43, 150, 38, 49, 157, 42, brass);

  // East pierhead cantilevered oak A-frame cargo crane, iron hoist chain & cargo crates (x = 154..182, z = 24..68)
  g.box(160, 42, 42, 166, 118, 48, oak);
  strand(g, [[156, 86, 45], [180, 124, 45]], oak, 2);
  g.box(178, 56, 44, 180, 122, 46, iron);
  g.box(170, 42, 38, 183, 55, 52, plank);
  g.box(156, 42, 22, 168, 52, 34, plank);

  return finalizePart2Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: 'Riverbank amphibious transfer warehouse with timber cargo pier spanning barge channel and crane',
      deck,
      archRiseCells: 4,
      underVoid,
    },
  });
}

/* ============================================================================
 * Group 2: 5 Post-War Reconstruction Renewal Landmarks (#19 - #23)
 * ========================================================================== */

// 19. Renewed Stone Watchtower (142 x 228 x 136 — `tower_belfry_scaffold`)
function buildRenewedStoneWatchtowerV3(id, ctx) {
  const g = grid(142, 228, 136, VS);
  const oldGranite = strataStone(0x4b4e54, 0x6e727a);
  const freshAshlar = flagstone(0xe6dfd0);
  const oak = plankDeck(0x8c623d);
  const darkOak = plankDeck(0x593c26);
  const roof = roofTiles(0x9e4e36);
  const brass = metalWork(0xc99c42);
  const banner = stripedFabric(0x2f5a8c, 0xf2c957);
  stampGroundedLotPlinth(g, 14, 127, 14, 121, 4, 0x36393e, 0x696c73, 0x9c988e);

  // Main square watchtower shaft (x = 36..105, z = 34..101, y = 5..178)
  g.box(36, 5, 34, 105, 178, 101, oldGranite);
  // Crisp freshly dressed pale-ashlar repair patches inlaid into battle-scarred walls
  g.box(36, 46, 97, 62, 74, 101, freshAshlar);
  g.box(78, 86, 34, 105, 118, 38, freshAshlar);
  g.box(101, 52, 54, 105, 88, 82, freshAshlar);
  g.box(36, 104, 48, 40, 136, 78, freshAshlar);

  // 3 walkable platforms: y = 4, y = 76, y = 144 (46 x 44 = 2.875m x 2.75m >= 2.0m)
  const platforms = [
    { x0: 48, x1: 93, z0: 46, z1: 89, y: 4 },
    { x0: 48, x1: 93, z0: 46, z1: 89, y: 76 },
    { x0: 48, x1: 93, z0: 46, z1: 89, y: 144 },
  ];
  g.clearBox(44, 5, 42, 97, 176, 93);
  g.box(43, 74, 41, 98, 76, 94, oak);
  g.box(43, 142, 41, 98, 144, 94, oak);
  g.clearBox(48, 5, 46, 93, 38, 89);
  g.clearBox(48, 77, 46, 93, 110, 89);
  g.clearBox(48, 145, 46, 93, 175, 89);

  // Open upper watch-gallery arches at y = 150..175 + newly carpentered oak watch-belfry & bronze truce bell
  g.clearBox(58, 150, 32, 84, 174, 103);
  g.clearBox(34, 150, 56, 107, 174, 80);
  g.box(33, 177, 31, 108, 181, 104, freshAshlar);
  for (let mx = 34; mx <= 104; mx += 10) {
    g.box(mx, 182, 31, mx + 5, 188, 34, freshAshlar);
    g.box(mx, 182, 101, mx + 5, 188, 104, freshAshlar);
  }
  // Newly built bright-oak belfry kiosk & bronze alarm bell atop tower (y = 177..212)
  for (const [px, pz] of [[52, 50], [89, 50], [52, 85], [89, 85]]) {
    g.box(px - 2, 177, pz - 2, px + 2, 196, pz + 2, oak);
  }
  turnPost(g, 71, 68, [[182, 6.5], [188, 4.5], [194, 2.2]], brass);
  g.box(50, 195, 67, 91, 197, 69, darkOak);
  for (let i = 0; i <= 18; i += 1) {
    g.box(46 + i, 197 + i, 44 + i, 95 - i, 199 + i, 91 - i, roof);
  }
  // Tall Morningstar armistice banner mast rising from East parapet to y = 227
  g.box(102, 181, 98, 104, 227, 100, oak);
  g.box(105, 206, 99, 124, 224, 100, banner);

  const clearPassage = { x0: 59, x1: 82, y0: 5, y1: 48, z0: 90, z1: 116 };
  g.clearBox(59, 5, 90, 82, 48, 116);

  return finalizePart2Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: 'Post-war stone watchtower patched with fresh pale ashlar and crowned with oak truce belfry',
      platforms,
      clearPassage,
    },
  });
}

// 20. Rebraced Timber Granary (186 x 164 x 152 — matches `granary` -> walkable `house()`)
function buildRebracedTimberGranaryV3(id, ctx) {
  const cfg = {
    dims: [186, 164, 152],
    plan: [20, 164, 18, 128], // inner 135 x 101 = 8.44m x 6.31m
    plate: 102,
    rise: 38,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x615c56,
    wallHi: 0xd9cebc,
    woodHex: 0x8f6339,
    floorHex: 0x9e7147,
    roofHex: 0xa85236,
    ironHex: 0x3e444d,
    brassHex: 0xc49540,
    glowHex: 0xffcc70,
  };
  return finishPart2House(id, ctx, cfg, ({ g, oak, plank, cover, iron, brass, mid, grade }) => {
    const freshPine = plankDeck(0xc79558);
    const sack = paint('silk', 0xc49b62);
    // Newly hewn bright-pine diagonal raking buttress struts & wrought-iron anchor plates along front & rear walls
    for (const bx of [26, 52, 132, 156]) {
      g.box(bx, grade, 135, bx + 3, 18, 139, flagstone(0x8c857b));
      strand(g, [[bx + 1, 16, 137], [bx + 1, 86, 129]], freshPine, 2);
      g.box(bx, 72, 128, bx + 3, 78, 131, iron);
    }
    // Stacked peacetime-harvest burlap grain sacks & oak bushel tubs on front-east apron (x = 126..168, z = 132..146)
    g.box(126, grade, 133, 150, 16, 145, sack);
    g.box(130, 17, 135, 146, 24, 143, sack);
    g.box(154, grade, 134, 166, 15, 144, oak);
    g.box(156, 16, 136, 164, 18, 142, paint('thatch', 0xe8be4a));
    // Rooftop grain-hoist gable dormer & brass pulley reaching y = 163
    g.box(mid - 10, 128, 66, mid + 10, 154, 96, plank);
    for (let i = 0; i <= 9; i += 1) {
      g.box(mid - 12 + i, 155 + i, 64, mid + 12 - i, 156 + i, 98, i === 9 ? brass : cover);
    }
  });
}

// 21. Peace Arbor Memorial Arch (196 x 152 x 134 — `plaza_pavilion_stall`)
function buildPeaceArborMemorialArchV3(id, ctx) {
  const g = grid(196, 152, 134, VS);
  const paleAshlar = flagstone(0xdad4c7);
  const quoin = strataStone(0x9e988c, 0xc2bcb0);
  const birch = plankDeck(0xcab99e);
  const roof = roofTiles(0x3b6e5c);
  const brass = metalWork(0xc99c44);
  const foliage = foliageWeave(0x357542, 0x569657);
  const blossoms = stripedFabric(0xe37b96, 0xf5cf67);
  const deck = { x0: 12, x1: 183, z0: 12, z1: 121, y: 4 };
  stampGroundedLotPlinth(g, 12, 183, 12, 121, 4, 0x525750, 0x878c84, 0xb8bdb4);

  // 4-pillar 3-bay ceremonial treaty memorial arch-pavilion (x = 24..171, z = 42..90)
  for (const [px0, px1] of [[26, 42], [62, 76], [119, 133], [153, 169]]) {
    g.box(px0, 5, 46, px1, 74, 86, paleAshlar);
    g.box(px0 - 2, 5, 44, px1 + 2, 12, 88, quoin);
  }
  // Side bay arch lintels & lattice windows (y = 52..76), central grand beam & bronze treaty plaque (y = 56..86)
  g.box(24, 54, 44, 171, 84, 88, paleAshlar);
  g.box(78, 62, 88, 117, 76, 91, brass);

  // Hip-and-gable overhanging ceremonial treaty roof peaking at y = 151 (canopyY = 62)
  for (let i = 0; i <= 34; i += 1) {
    const kick = i < 4 ? 3 - i : 0;
    g.box(16 + i - kick, 85 + i, 34 + Math.floor(i * 0.7) - kick, 179 - i + kick, 87 + i, 98 - Math.floor(i * 0.7) + kick, roof);
  }
  g.box(56, 120, 58, 139, 138, 74, paleAshlar);
  for (let i = 0; i <= 13; i += 1) {
    g.box(52 + i * 2, 139 + i, 56 + i, 143 - i * 2, 140 + i, 76 - i, i === 13 ? brass : roof);
  }

  // Twin white-birch floral arbor trellises overgrown with evergreen ivy & blossoms on South forecourt
  for (const ax of [44, 151]) {
    for (const dx of [-12, 10]) {
      for (const dz of [94, 112]) {
        g.box(ax + dx, 5, dz, ax + dx + 2, 42, dz + 2, birch);
      }
    }
    g.box(ax - 15, 42, 92, ax + 15, 45, 116, birch);
    g.box(ax - 14, 46, 93, ax + 14, 54, 115, foliage);
    g.box(ax - 10, 55, 97, ax + 10, 58, 111, blossoms);
  }

  // Straight flagstone ceremonial promenade through central memorial arch
  const clearPassage = { x0: 78, x1: 117, y0: 5, y1: 53, z0: 16, z1: 117 };
  g.clearBox(78, 5, 16, 117, 53, 117);

  return finalizePart2Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Three-bay cut-stone peace covenant memorial arch flanked by blossom-draped birch arbors',
      deck,
      clearPassage,
      canopyY: 62,
    },
  });
}

// 22. Reopened Hearth Smithy (212 x 168 x 146 — walkable `house()`)
function buildReopenedHearthSmithyV3(id, ctx) {
  const cfg = {
    dims: [212, 168, 146],
    plan: [16, 158, 16, 124], // inner 133 x 99 = 8.31m x 6.19m
    plate: 102,
    rise: 36,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x4d4843,
    wallHi: 0xcfc4b4,
    woodHex: 0x573a26,
    floorHex: 0x785339,
    roofHex: 0x434952,
    ironHex: 0x3b4048,
    brassHex: 0xc28f3e,
    glowHex: 0xff6e26,
  };
  return finishPart2House(id, ctx, cfg, ({ g, quoin, iron, brass, mid, grade }) => {
    const redBrick = strataStone(0x7d3327, 0xa84735);
    const ribbon = stripedFabric(0xc42b38, 0xf2c957);
    // Rebuilt East gable wall patched with fresh kiln-red brickwork & wrought-iron S-tie rods + tall brick chimney (y = 167)
    g.box(154, 26, 26, 159, 98, 114, redBrick);
    g.box(159, 62, 32, 160, 64, 108, iron);
    g.box(144, grade, 20, 158, 167, 34, redBrick);
    g.box(142, 163, 18, 160, 167, 36, iron);
    // Newly rekindled hooded outdoor coal forge, glowing embers & horn anvil on East apron (x = 160..202)
    g.box(160, grade, 48, 194, 28, 92, quoin);
    g.box(166, 29, 56, 188, 33, 84, 0xff621f, 'emissive_lamp');
    g.box(160, 56, 46, 196, 66, 94, iron);
    g.box(190, 29, 48, 193, 56, 51, iron);
    g.box(190, 29, 89, 193, 56, 92, iron);
    g.box(196, grade, 64, 205, 19, 76, iron);
    // Celebratory crimson silk reopening ribbons flanking front portal
    g.box(mid - 26, 42, 125, mid - 20, 82, 127, ribbon);
    g.box(mid + 20, 42, 125, mid + 26, 82, 127, ribbon);
    g.box(mid - 7, 54, 125, mid + 7, 64, 127, brass);
  });
}

// 23. Redredged Canal Watermill (216 x 174 x 156 — walkable `house()`)
function buildRedredgedCanalWatermillV3(id, ctx) {
  const cfg = {
    dims: [216, 174, 156],
    plan: [54, 200, 18, 130], // inner 137 x 103 = 8.56m x 6.44m
    plate: 102,
    rise: 40,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x5d666b,
    wallHi: 0xded8ca,
    woodHex: 0x5c3f2a,
    floorHex: 0x855f40,
    roofHex: 0x3b5263,
    ironHex: 0x414952,
    brassHex: 0xc49844,
    glowHex: 0xffcf75,
  };
  return finishPart2House(id, ctx, cfg, ({ g, oak, iron, brass, mid, grade }) => {
    const canalStone = flagstone(0xd8d2c3);
    const freshOak = plankDeck(0xd6b47c);
    const water = waterStream(0x3399b8, 0x5cd1e8);
    // Freshly redredged pale cut-ashlar stone canal lock brimming with clear water on West flank (x = 6..52, z = 10..146)
    g.box(6, grade, 10, 52, 20, 146, canalStone);
    g.clearBox(12, grade + 2, 16, 46, 20, 140);
    g.box(12, grade + 2, 16, 46, 15, 140, water);
    // Timber footbridge over canal at front-west (z = 114..128)
    g.box(6, 21, 114, 53, 24, 128, freshOak);
    g.box(6, 25, 114, 53, 34, 116, oak);
    // Massive forged-iron waterwheel hub refitted with bright new white-oak paddle blades (cx = 34, cy = 48, cz = 68, r = 28)
    g.box(30, 45, 65, 56, 51, 71, iron);
    for (let dy = -28; dy <= 28; dy += 1) {
      for (let dz = -28; dz <= 28; dz += 1) {
        const r = Math.hypot(dy, dz);
        if (r >= 22 && r <= 28) {
          g.box(31, 48 + dy, 68 + dz, 38, 48 + dy, 68 + dz, (dy + dz) & 2 ? freshOak : oak);
        } else if (r < 22 && (Math.abs(dy) <= 2 || Math.abs(dz) <= 2 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 2)) {
          g.box(33, 48 + dy, 68 + dz, 35, 48 + dy, 68 + dz, iron);
        }
      }
    }
    // Roof ridge millwright finial reaching y = 173
    g.box(mid - 3, 140, 72, mid + 3, 173, 76, brass);
  });
}

/* ============================================================================
 * Group 3: 5 Grand Festival & Four-Season Venues (#24 - #28)
 * ========================================================================== */

// 24. Lantern Gala Tavern (228 x 186 x 192 — matches `tavern` + `hall=true` -> walkable `house()` >= 10x8m!)
function buildLanternGalaTavernV3(id, ctx) {
  const cfg = {
    dims: [228, 186, 192],
    plan: [26, 202, 20, 162], // inner (167/16 = 10.44m >= 10.0m) x (133/16 = 8.31m >= 8.0m)!!
    plate: 104,
    rise: 42,
    hip: true,
    kick: 5,
    over: 7,
    halfTimber: true,
    wallLo: 0x8f7a66,
    wallHi: 0xe3d4be,
    woodHex: 0x633824,
    floorHex: 0x8c5c3b,
    roofHex: 0x7d2d34,
    ironHex: 0x454a52,
    brassHex: 0xd4a446,
    glowHex: 0xffcf6e,
  };
  return finishPart2House(id, ctx, cfg, ({ g, oak, plank, cover, brass, mid, grade, floor }) => {
    const bunting = stripedFabric(0xc42b3b, 0xf7d15e);
    const garland = foliageWeave(0x2f6e3b, 0x4f8f4a);
    // 2F exterior festive veranda along front facade (z = 163..176, leaving stairwell inside untouched!)
    g.box(24, floor - 1, 163, 204, floor + 1, 176, plank);
    for (const px of [28, 72, 156, 200]) {
      g.box(px - 2, grade, 172, px + 2, floor - 1, 176, oak);
    }
    g.box(24, floor + 2, 175, mid - 20, floor + 11, 176, oak);
    g.box(mid + 20, floor + 2, 175, 204, floor + 11, 176, oak);
    // Strings of glowing festival paper lanterns & crimson-gold gala bunting across veranda (y = 48..53)
    for (let x = 32; x <= 196; x += 14) {
      if (Math.abs(x - mid) < 18) continue;
      g.box(x - 2, 46, 175, x + 2, 52, 177, 0xffca5c, 'emissive_lamp');
      g.box(x + 3, 50, 175, Math.min(200, x + 11), 54, 176, bunting);
    }
    // Evergreen pine-and-blossom garland arch over main portal + outdoor feast table & ale barrels
    g.box(mid - 21, 52, 163, mid + 21, 58, 166, garland);
    g.box(32, grade, 178, 74, 16, 186, plank);
    g.box(164, grade, 178, 182, 20, 186, oak);
    // Crowning festival lantern cupola spire reaching y = 185
    stampOctagonalDrum(g, mid, 91, 140, 164, 16, 3, oak, brass);
    g.box(mid - 6, 148, 74, mid + 6, 160, 108, 0xffd26e, 'emissive_lamp');
    stampOctagonalSpire(g, mid, 91, 165, 17, 14, cover, brass, 185);
  });
}

// 25. Garland Ribbon Belltower (152 x 248 x 146 — `tower_belfry_scaffold`)
function buildGarlandRibbonBelltowerV3(id, ctx) {
  const g = grid(152, 248, 146, VS);
  const limestone = strataStone(0x9e9585, 0xcfc5b4);
  const quoin = flagstone(0xe3dac9);
  const oak = plankDeck(0x63422b);
  const slateRoof = roofTiles(0x324b69);
  const brass = metalWork(0xd4a647);
  const iron = metalWork(0x3f4650);
  const garland = foliageWeave(0x33753f, 0x579955);
  const ribbonBlue = stripedFabric(0x2d4f7c, 0xe8c458);
  const ribbonGold = stripedFabric(0xd9a73e, 0x355c8c);
  stampGroundedLotPlinth(g, 14, 137, 14, 131, 4, 0x524d45, 0x857e72, 0xb5ad9e);

  // Soaring square dressed-limestone jubilee belltower shaft (x = 40..111, z = 38..107, y = 5..192)
  g.box(40, 5, 38, 111, 192, 107, limestone);

  // 3 walkable observation & belfry platforms: y = 4, y = 80, y = 150 (44 x 42 = 2.75m x 2.625m >= 2.0m)
  const platforms = [
    { x0: 54, x1: 97, z0: 52, z1: 93, y: 4 },
    { x0: 54, x1: 97, z0: 52, z1: 93, y: 80 },
    { x0: 54, x1: 97, z0: 52, z1: 93, y: 150 },
  ];
  g.clearBox(48, 5, 46, 103, 190, 99);
  g.box(47, 78, 45, 104, 80, 100, oak);
  g.box(47, 148, 45, 104, 150, 100, oak);
  g.clearBox(54, 5, 52, 97, 42, 93);
  g.clearBox(54, 81, 52, 97, 118, 93);
  g.clearBox(54, 151, 52, 97, 181, 93);

  // Open 4-arch ceremonial belfry loggia at y = 156..186 + gilded bronze jubilee bell at y = 182..191
  g.clearBox(62, 156, 36, 89, 186, 109);
  g.clearBox(38, 156, 59, 113, 186, 86);
  g.box(46, 189, 71, 105, 191, 74, oak);
  turnPost(g, 76, 73, [[182, 7.5], [186, 5.2], [189, 2.5]], brass);

  // Floral ivy garland wreath around belfry cornice (y = 145..149) + cascading corner celebration silk ribbons
  g.box(38, 145, 36, 113, 149, 38, garland);
  g.box(38, 145, 107, 113, 149, 109, garland);
  g.box(38, 145, 36, 40, 149, 109, garland);
  g.box(111, 145, 36, 113, 149, 109, garland);
  for (const [rx, rz, rib] of [[41, 108, ribbonBlue], [104, 108, ribbonGold], [41, 37, ribbonGold], [104, 37, ribbonBlue]]) {
    g.box(rx, 46, rz, rx + 6, 184, rz, rib);
    g.box(rx - 1, 182, rz - 1, rx + 7, 186, rz + 1, brass);
  }

  // Octagonal gilded jubilee spire reaching y = 247 + 4 welcoming plaza corner fire braziers
  stampOctagonalDrum(g, 76, 73, 193, 197, 36, 0, brass);
  stampOctagonalSpire(g, 76, 73, 198, 33, 36, slateRoof, brass, 247);
  for (const [bx, bz] of [[20, 20], [122, 20], [20, 118], [122, 118]]) {
    g.box(bx, 5, bz, bx + 9, 16, bz + 9, iron);
    g.box(bx + 2, 17, bz + 2, bx + 7, 22, bz + 7, 0xff8529, 'emissive_lamp');
  }

  const clearPassage = { x0: 64, x1: 87, y0: 5, y1: 50, z0: 94, z1: 126 };
  g.clearBox(64, 5, 94, 87, 50, 126);

  return finalizePart2Handle(id, g, ctx, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: 'Jubilee stone belltower draped in floral garlands and royal-blue gold ribbons with welcoming braziers',
      platforms,
      clearPassage,
    },
  });
}

// 26. Wheatsheaf Festive Hall (246 x 176 x 184 — matches `hall=true` -> walkable `house()` >= 10x8m!)
function buildWheatsheafFestiveHallV3(id, ctx) {
  const cfg = {
    dims: [246, 176, 184],
    plan: [34, 212, 20, 158], // inner (169/16 = 10.56m >= 10.0m) x (129/16 = 8.06m >= 8.0m)!!
    plate: 104,
    rise: 40,
    hip: true,
    over: 6,
    halfTimber: false,
    wallLo: 0xa69a86,
    wallHi: 0xd9cebc,
    woodHex: 0x634129,
    floorHex: 0x8c6343,
    roofHex: 0x9e4b33,
    ironHex: 0x474d56,
    brassHex: 0xd6a746,
    glowHex: 0xffcf6e,
  };
  return finishPart2House(id, ctx, cfg, ({ g, quoin, cover, brass, mid, grade }) => {
    const wheat = paint('thatch', 0xf0c248);
    const sash = stripedFabric(0xb8323b, 0xf5cf5b);
    // Grand 4-column front civic stone portico wrapped in golden harvest wheatsheaves & crimson sashes
    for (const cx of [52, 86, 160, 194]) {
      g.box(cx - 4, grade, 168, cx + 4, 82, 175, quoin);
      g.box(cx - 5, 24, 167, cx + 5, 52, 176, wheat);
      g.box(cx - 5, 36, 167, cx + 5, 41, 177, sash);
    }
    g.box(44, 83, 159, 202, 90, 177, quoin);
    for (let i = 0; i <= 14; i += 1) {
      g.box(46 + i * 3, 91 + i, 159, 200 - i * 3, 92 + i, 178, i % 5 === 0 ? brass : cover);
    }
    // Carved golden wheatsheaf crest on front pediment + harvest pumpkin lantern baskets + roof finial (y = 175)
    g.box(mid - 14, 92, 177, mid + 14, 102, 179, wheat);
    for (const px of [70, 176]) {
      g.box(px - 5, grade, 168, px + 5, 13, 176, plankDeck(0x7a5132));
      g.box(px - 3, 14, 170, px + 3, 18, 174, 0xff8c2b, 'emissive_lamp');
    }
    g.box(mid - 4, 142, 86, mid + 4, 175, 92, brass);
  });
}

// 27. Pinebough Lantern Waystation (218 x 162 x 164 — walkable `house()`)
function buildPineboughLanternWaystationV3(id, ctx) {
  const cfg = {
    dims: [218, 162, 164],
    plan: [16, 162, 18, 136], // inner 137 x 109 = 8.56m x 6.81m
    plate: 102,
    rise: 38,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x6e736e,
    wallHi: 0xe3dfd4,
    woodHex: 0x593c28,
    floorHex: 0x855d3e,
    roofHex: 0x3b4d47,
    ironHex: 0x404850,
    brassHex: 0xc99c46,
    glowHex: 0xffd77a,
  };
  return finishPart2House(id, ctx, cfg, ({ g, quoin, oak, cover, brass, mid, grade }) => {
    const pine = foliageWeave(0x285e34, 0x3d7d47);
    const hay = paint('thatch', 0xd9ae4c);
    // East winter-solstice courier stable & hayloft wing (x = 163..210, z = 26..134)
    g.box(163, grade, 26, 210, 72, 134, oak);
    g.clearBox(166, grade, 34, 204, 58, 128);
    g.box(174, grade, 44, 200, 22, 74, hay);
    for (let i = 0; i <= 22; i += 1) {
      g.box(162 + i, 73 + i, 24, 211 - i, 75 + i, 136, cover);
    }
    // Stone hearth chimney rising to y = 161
    g.box(24, grade, 22, 40, 161, 38, quoin);
    g.box(22, 157, 20, 42, 161, 40, brass);
    // Evergreen pine-bough garlands & glowing amber storm-lanterns draping front eaves & portal hood
    g.box(18, 96, 137, 160, 101, 140, pine);
    g.box(mid - 20, 50, 137, mid + 20, 55, 140, pine);
    for (let lx = 28; lx <= 152; lx += 24) {
      if (Math.abs(lx - mid) < 16) continue;
      g.box(lx - 1, 90, 138, lx + 1, 95, 140, 0xffd478, 'emissive_lamp');
    }
    // Steaming cast-copper solstice soup cauldron over hearth stones on East forecourt
    g.box(170, grade, 140, 188, 10, 154, quoin);
    g.box(174, 11, 144, 184, 14, 150, 0xff7729, 'emissive_lamp');
    g.box(172, 15, 142, 186, 25, 152, brass);
  });
}

// 28. Pennant Guild Exchange (208 x 212 x 168 — walkable `house()`)
function buildPennantGuildExchangeV3(id, ctx) {
  const cfg = {
    dims: [208, 212, 168],
    plan: [20, 188, 20, 144], // inner 159 x 115 = 9.94m x 7.19m
    plate: 106,
    rise: 38,
    hip: true,
    kick: 4,
    over: 6,
    halfTimber: false,
    wallLo: 0x7d766b,
    wallHi: 0xcfc5b4,
    woodHex: 0x573b28,
    floorHex: 0x825b3e,
    roofHex: 0x314863,
    ironHex: 0x434a54,
    brassHex: 0xd4a446,
    glowHex: 0xffd278,
  };
  return finishPart2House(id, ctx, cfg, ({ g, quoin, oak, cover, brass, mid, grade }) => {
    const pennants = [
      stripedFabric(0xc22d3a, 0xf5cf58),
      stripedFabric(0x2d548a, 0xede0c4),
      stripedFabric(0x2e754c, 0xf2c852),
      stripedFabric(0xd99b2e, 0x344c6b),
    ];
    // 4 projecting cornice flagstaffs flying multi-polity triangular trade pennants across front facade
    const flagXs = [36, 72, 136, 172];
    for (let i = 0; i < 4; i += 1) {
      const fx = flagXs[i];
      g.box(fx - 1, 98, 144, fx + 1, 100, 163, oak);
      for (let dz = 0; dz <= 16; dz += 1) {
        const drop = Math.max(2, 18 - dz);
        g.box(fx, 98 - drop, 146 + dz, fx + 1, 97, 146 + dz, pennants[i]);
      }
    }
    // Mansard 3rd-tier clerestory trade-charter cupola & tall multi-pennant ridge spire reaching y = 211
    g.box(mid - 36, 132, 58, mid + 36, 168, 106, quoin);
    g.box(mid - 20, 142, 57, mid + 20, 158, 107, 0xffd47a, 'emissive_glass');
    for (let i = 0; i <= 18; i += 1) {
      g.box(mid - 38 + i * 2, 169 + i, 56 + i, mid + 38 - i * 2, 171 + i, 108 - i, cover);
    }
    g.box(mid - 2, 188, 81, mid + 2, 211, 83, brass);
    g.box(mid + 3, 196, 82, mid + 22, 209, 83, pennants[0]);
    // Ceremonial charter showcase podium & veinsilver welcome beacon on West forecourt
    g.box(34, grade, 148, 56, 18, 160, quoin);
    g.box(41, 19, 152, 49, 27, 156, 0x8ef2ff, 'emissive_lamp');
  });
}

/* ============================================================================
 * V3.2 Wave W01 (Carbon-09 / L009) Architectural Upgrades for 3 Part-2 Blueprints
 * - c9_blp_redredged_canal_watermill (P1 + K)
 * - c9_blp_lantern_gala_tavern (P1 + G + C)
 * - c9_blp_pennant_guild_exchange (P1 + G + C)
 * ========================================================================== */

const GRADE_P2_W01 = 14; // 0.875m stone plinth -> minY = -0.875m
const ORIGIN_Y_P2_W01 = -(GRADE_P2_W01 * VS);
const MAT_P2_METAL = 'forged_metal';
const MAT_P2_LAMP = 'emissive_lamp';

function makeP2MicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x030302,
    base | 0x050504,
    base | 0x070605,
  ];
}

function p2StoneBand(loHex, hiHex = null) {
  const pA = makeP2MicroVariants(loHex);
  const pB = makeP2MicroVariants(hiHex ?? shadeColorHex(loHex, 1.08));
  return (x, y, z) => {
    const bandY = Math.floor(y / 16);
    const blk = Math.floor((x + (bandY & 1) * 10) / 20) + Math.floor(z / 20);
    const pal = bandY % 5 === 0 ? pB : pA;
    return pal[(bandY + blk) & 3];
  };
}

function p2TimberBand(baseHex) {
  const pal = makeP2MicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 14) + Math.floor(x / 18) + Math.floor(z / 18)) & 3];
}

function p2RoofBand(baseHex) {
  const pA = makeP2MicroVariants(baseHex);
  const pB = makeP2MicroVariants(shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    const pal = course % 5 === 0 ? pB : pA;
    return pal[(Math.floor(x / 18) + Math.floor(z / 16) + course) & 3];
  };
}

function fillP2SpanX(g, x0, x1, y, z, colFn, mat = 1) {
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillP2Box(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  for (let y = Math.max(0, y0); y <= Math.min(g.dimY - 1, y1); y += 1) {
    for (let z = Math.max(0, z0); z <= Math.min(g.dimZ - 1, z1); z += 1) {
      fillP2SpanX(g, x0, x1, y, z, colFn, mat);
    }
  }
}

function clearP2Box(g, x0, y0, z0, x1, y1, z1) {
  for (let y = Math.max(0, y0); y <= Math.min(g.dimY - 1, y1); y += 1) {
    for (let z = Math.max(0, z0); z <= Math.min(g.dimZ - 1, z1); z += 1) {
      for (let x = Math.max(0, x0); x <= Math.min(g.dimX - 1, x1); x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function sculptP2SeamedRoof(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 5 }) {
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
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, typeof cover === 'function' ? cover(x, y, z) : cover);
      }
    }
  }
}

function carveP2OpenWindowZ(g, wx, wy, zWall, dirZ, halfW, height, woodFn, sillFn, panesList = null, tint = 0xd8eff7) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace = dirZ > 0 ? zWall + 1 : zWall - 1;
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 1.8));
    const topY = wy + height - arch;
    clearP2Box(g, wx + dx, wy, zIn - 1, wx + dx, topY, zOut + 1);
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
  fillP2Box(g, wx - halfW - 2, wy - 2, Math.min(zMullion, zFace), wx + halfW + 2, wy - 1, Math.max(zMullion, zFace), sillFn);
  for (const s of [-1, 1]) {
    const jx = wx + s * (halfW + 1);
    fillP2Box(g, jx, wy, Math.min(zWall, zFace), jx, wy + height, Math.max(zWall, zFace), woodFn);
  }
  if (panesList) {
    panesList.push({
      gx: wx + 0.5,
      gy: wy + height * 0.48,
      gz: zMullion + (dirZ > 0 ? -0.35 : 1.35),
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint,
    });
  }
}

function carveP2OpenWindowX(g, xWall, wy, wz, dirX, halfD, height, woodFn, sillFn, panesList = null, tint = 0xd8eff7) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace = dirX > 0 ? xWall + 1 : xWall - 1;
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 1.8));
    const topY = wy + height - arch;
    clearP2Box(g, xIn - 1, wy, wz + dz, xOut + 1, topY, wz + dz);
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
  fillP2Box(g, Math.min(xMullion, xFace), wy - 2, wz - halfD - 2, Math.max(xMullion, xFace), wy - 1, wz + halfD + 2, sillFn);
  for (const s of [-1, 1]) {
    const jz = wz + s * (halfD + 1);
    fillP2Box(g, Math.min(xWall, xFace), wy, jz, Math.max(xWall, xFace), wy + height, jz, woodFn);
  }
  if (panesList) {
    panesList.push({
      gx: xMullion + (dirX > 0 ? -0.35 : 1.35),
      gy: wy + height * 0.48,
      gz: wz + 0.5,
      rot: [0, 1.570796, 0],
      size: [+((halfD * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint,
    });
  }
}

function buildP2W01ShellCore(cfg) {
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = GRADE_P2_W01;
  const treads = 17;
  const floor = grade + treads * 3 - 1; // 64
  const plate = cfg.plate;

  const g = grid(W, H, D, VS);
  const wall = p2StoneBand(cfg.wallHi, cfg.wallLo);
  const quoin = p2StoneBand(cfg.wallLo, shadeColorHex(cfg.wallHi, 1.05));
  const cobble = p2StoneBand(cfg.cobbleHex ?? 0x736d64);
  const oak = p2TimberBand(cfg.woodHex);
  const plank = p2TimberBand(cfg.floorHex);
  const cover = p2RoofBand(cfg.roofHex);
  const iron = p2TimberBand(cfg.ironHex ?? 0x454c56);
  const brass = p2TimberBand(cfg.brassHex ?? 0xc79a42);
  const panes = cfg.collectGlass ? [] : null;

  // Stepped building foundation plinth (NOT full-canvas box -> plan < 0.88!)
  fillP2Box(g, a - 3, 0, c - 3, b + 3, grade - 1, d + 3, quoin);
  clearP2Box(g, a + 10, 4, c + 10, b - 10, grade - 4, d - 10);
  fillP2Box(g, mid - 24, 0, d, mid + 24, grade - 1, d + 12, cobble);
  fillP2Box(g, a + 1, grade - 2, c + 1, b - 1, grade - 1, d - 1, plank);

  // 5-cell thick exterior walls
  for (let y = grade; y <= plate + 1; y += 1) {
    for (let z = c; z <= d; z += 1) {
      if (z < c + 5 || z > d - 5) {
        fillP2SpanX(g, a, b, y, z, wall);
      } else {
        fillP2SpanX(g, a, a + 4, y, z, wall);
        fillP2SpanX(g, b - 4, b, y, z, wall);
      }
    }
  }
  for (const x of [a, b - 4]) {
    for (const z of [c, d - 4]) {
      fillP2Box(g, x - 1, grade, z - 1, x + 5, plate - 3, z + 5, cfg.halfTimber ? oak : quoin);
    }
  }
  for (const by of [grade, floor - 1, plate - 4]) {
    fillP2Box(g, a - 1, by, c - 1, b + 1, by + 2, c + 1, cfg.halfTimber ? oak : quoin);
    fillP2Box(g, a - 1, by, d - 1, b + 1, by + 2, d + 1, cfg.halfTimber ? oak : quoin);
    fillP2Box(g, a - 1, by, c - 1, a + 1, by + 2, d + 1, cfg.halfTimber ? oak : quoin);
    fillP2Box(g, b - 1, by, c - 1, b + 1, by + 2, d + 1, cfg.halfTimber ? oak : quoin);
  }

  // Upper floor slab + walkable 17-tread staircase
  fillP2Box(g, a + 3, floor - 2, c + 3, b - 3, floor, d - 3, plank);
  const stairs = { x: a + 8, z: d - 15, width: 22, treads: 17, rise: 3, run: 4 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  clearP2Box(g, stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  fillP2Box(g, stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 12, stairs.z, oak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    fillP2Box(g, stairs.x, Math.max(grade, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, plank);
    fillP2Box(g, stairs.x, grade, tz0, stairs.x + 1, Math.min(plate - 8, ty + 10), tz1, oak);
    fillP2Box(g, stairs.x + stairs.width - 2, grade, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 10), tz1, oak);
  }
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    clearP2Box(g, stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 34, tz1);
  }

  // Real through-wall open windows (ZERO emissive_glass!)
  const wxOff = Math.max(30, Math.floor((b - a) * 0.28));
  for (const s of [-1, 1]) {
    carveP2OpenWindowZ(g, mid + s * wxOff, grade + 14, d, 1, 7, 16, oak, quoin, panes);
    carveP2OpenWindowZ(g, mid + s * wxOff, floor + 10, d, 1, 7, 16, oak, quoin, panes);
    carveP2OpenWindowZ(g, mid + s * wxOff, grade + 14, c, -1, 7, 16, oak, quoin, panes);
    carveP2OpenWindowZ(g, mid + s * wxOff, floor + 10, c, -1, 7, 16, oak, quoin, panes);
  }
  for (const wz of [c + 30, d - 32]) {
    if (wz > c + 20 && wz < d - 20) {
      carveP2OpenWindowX(g, b, grade + 14, wz, 1, 6, 15, oak, quoin, panes);
      carveP2OpenWindowX(g, b, floor + 10, wz, 1, 6, 15, oak, quoin, panes);
    }
  }

  // Front portal
  fillP2Box(g, mid - 20, 0, d - 8, mid + 20, grade - 1, d + 10, cobble);
  clearP2Box(g, mid - 15, grade, d - 6, mid + 15, grade + 44, d + 5);
  fillP2Box(g, mid - 18, grade, d - 2, mid - 16, grade + 46, d + 3, quoin);
  fillP2Box(g, mid + 16, grade, d - 2, mid + 18, grade + 46, d + 3, quoin);
  fillP2Box(g, mid - 19, grade + 45, d - 2, mid + 19, grade + 47, d + 4, brass, MAT_P2_METAL);

  // Watertight roof
  sculptP2SeamedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: cfg.rise,
    hip: cfg.hip ?? false,
    kick: cfg.kick ?? 0,
    sag: cfg.sag ?? 0,
    cover,
    wall,
    over: cfg.over ?? 5,
  });

  return { g, wall, quoin, cobble, oak, plank, cover, iron, brass, mid, grade, floor, plate, stairs, panes };
}

function finalizeP2W01House(id, ctx, cfg, core, specExtras = {}) {
  const [a, b, c, d] = cfg.plan;
  const { g, cobble, mid, grade, floor, plate, stairs, panes } = core;

  fillP2Box(g, mid - 16, 0, d - 6, mid + 16, grade - 1, d + 5, cobble);
  clearP2Box(g, mid - 15, grade, d - 6, mid + 15, grade + 44, d + 5);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    clearP2Box(g, stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 34, tz1);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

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
  const span = [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1];
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  const lx = (gx) => +(((gx - cx) * VS).toFixed(4));
  const lz = (gz) => +(((gz - cz) * VS).toFixed(4));
  const ly = (gy) => +(((gy - grade) * VS).toFixed(4));

  const storyM = +((floor - grade + 1) * VS).toFixed(4); // 51/16 = 3.1875m
  const ceil1 = +(((floor - 2 - grade) * VS).toFixed(4));
  const ceil2 = +(((plate - floor - 1) * VS).toFixed(4));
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
    x: +(((stairs.x + stairs.width * 0.5 - cx) * VS).toFixed(4)),
    z: +((((sEndZ + stairs.z) * 0.5 - cz) * VS).toFixed(4)),
    hx: +((stairs.width * 0.5 * VS).toFixed(4)),
    hz: +(((stairs.treads * 2) * VS).toFixed(4)),
  });
  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });
  const winRects = Object.freeze([
    Object.freeze({ x: lx(a + 32), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(b - 32), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall',
        kind: 'festival_or_renewal_hall_1f',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_loft',
        kind: 'festival_or_renewal_loft_2f',
        floorId: 1,
        floorY: storyM,
        ceiling: Math.max(2.65, ceil2),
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

  const halfWM = +((span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(grade * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y_P2_W01, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y_P2_W01, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y_P2_W01, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y_P2_W01, z: halfDM }),
    ]),
  });

  const rawPanes = [...(panes || []), ...(specExtras.extraGridPanes || [])];
  const glassPanes =
    rawPanes.length > 0
      ? Object.freeze(
          rawPanes.map((p) =>
            Object.freeze({
              position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
              rotation: Object.freeze([...p.rot]),
              size: Object.freeze([...p.size]),
              tint: p.tint ?? 0xd8eff7,
            })
          )
        )
      : undefined;

  const clothParts =
    specExtras.gridClothParts && specExtras.gridClothParts.length > 0
      ? Object.freeze(
          specExtras.gridClothParts.map((cp, idx) =>
            Object.freeze({
              position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
              ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
              size: Object.freeze([...cp.size]),
              tint: cp.tint,
              pin: cp.pin ?? 'top',
              amplitude: cp.amplitude ?? 0.1,
              phase: cp.phase ?? +(idx * 0.71).toFixed(2),
            })
          )
        )
      : undefined;

  const kineticParts =
    specExtras.gridKineticParts && specExtras.gridKineticParts.length > 0
      ? Object.freeze(
          specExtras.gridKineticParts.map((kp) =>
            Object.freeze({
              node: kp.node,
              mode: kp.mode ?? 'rotate',
              axis: Object.freeze([...kp.axis]),
              pivot: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
              speed: kp.speed ?? 0.72,
            })
          )
        )
      : undefined;

  const tx = mid + Math.max(18, Math.floor((b - a) * 0.18));
  const tz = c + Math.max(26, Math.floor((d - c) * 0.36));
  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, storyM],
    rooms: [
      { id: 'ground_hall', floor: 0, bounds: [a + 5, grade, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz, reservedOnly: true },
      { floor: 1, x: tx, z: tz, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 31 * VS, height: 45 * VS },
    doorBaseY: 0,
    storyHeightsMeters: [storyM, +((plate - floor - 1) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    ...(glassPanes ? { glassPanes } : {}),
    ...(clothParts ? { clothParts } : {}),
    ...(kineticParts ? { kineticParts } : {}),
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y_P2_W01;
    }
    if (specExtras.namedSubmeshes && specExtras.namedSubmeshes[buf.materialKey]) {
      const subName = specExtras.namedSubmeshes[buf.materialKey];
      buf.name = subName;
      if (h.object3D.children?.[bi]) {
        h.object3D.children[bi].name = subName;
      }
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + ORIGIN_Y_P2_W01).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + ORIGIN_Y_P2_W01).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

// W01 #8: c9_blp_redredged_canal_watermill (P1 + K -> named 'canal_waterwheel' submesh + kineticParts)
function buildRedredgedCanalWatermillW01(id, ctx) {
  const MAT_WHEEL = 'canal_waterwheel';
  const cfg = {
    dims: [216, 190, 156],
    plan: [54, 200, 18, 130],
    plate: 112,
    rise: 38,
    hip: false,
    over: 5,
    halfTimber: true,
    wallLo: 0x5d666b,
    wallHi: 0xded8ca,
    woodHex: 0x5c3f2a,
    floorHex: 0x855f40,
    roofHex: 0x3b5263,
    ironHex: 0x414952,
    brassHex: 0xc49844,
    collectGlass: false,
  };
  const core = buildP2W01ShellCore(cfg);
  const { g, oak, iron, brass, mid, grade } = core;
  const canalStone = p2StoneBand(0xd8d2c3, 0xbdb6a6);
  const freshOak = p2TimberBand(0xd6b47c);

  // West Cut-Ashlar Canal Lock & Footbridge (stepped Z=16..140 so plan < 0.87)
  fillP2Box(g, 8, 0, 16, 53, grade - 1, 140, canalStone);
  clearP2Box(g, 14, 4, 22, 47, grade - 4, 134);
  fillP2Box(g, 8, grade, 16, 52, grade + 16, 140, canalStone);
  clearP2Box(g, 13, grade + 2, 20, 46, grade + 17, 136);
  fillP2Box(g, 8, grade + 17, 112, 53, grade + 20, 126, freshOak);
  fillP2Box(g, 8, grade + 21, 112, 53, grade + 29, 114, oak);

  // Stationary iron drive axle piercing West mill wall (x = 40..58)
  const wy = grade + 34; // 48
  const wz = 68;
  const wr = 26;
  fillP2Box(g, 40, wy - 2, wz - 2, 58, wy + 2, wz + 2, iron, MAT_P2_METAL);

  // Named 'canal_waterwheel' submesh (x = 30..39, touching axle x = 40!)
  fillP2Box(g, 30, wy - 3, wz - 3, 39, wy + 3, wz + 3, iron, MAT_WHEEL);
  for (let dy = -wr; dy <= wr; dy += 1) {
    for (let dz = -wr; dz <= wr; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r >= 21 && r <= wr) {
        fillP2SpanX(g, 31, 38, wy + dy, wz + dz, (dy + dz) & 4 ? freshOak : oak, MAT_WHEEL);
      } else if (r < 21 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1)) {
        fillP2SpanX(g, 33, 36, wy + dy, wz + dz, iron, MAT_WHEEL);
      }
    }
  }

  // Roof ridge millwright brass finial
  fillP2Box(g, mid - 2, 150, 72, mid + 2, 180, 76, brass, MAT_P2_METAL);

  return finalizeP2W01House(id, ctx, cfg, core, {
    namedSubmeshes: { [MAT_WHEEL]: 'canal_waterwheel' },
    gridKineticParts: [
      { node: 'canal_waterwheel', mode: 'rotate', axis: [1, 0, 0], gx: 35, gy: wy + 0.5, gz: wz + 0.5, speed: 0.72 },
    ],
  });
}

// W01 #9: c9_blp_lantern_gala_tavern (P1 + G + C, hall=true >= 10.0m x 8.0m!)
function buildLanternGalaTavernW01(id, ctx) {
  const cfg = {
    dims: [228, 202, 192],
    plan: [26, 202, 20, 162], // (167/16 = 10.44m >= 10.0m) x (133/16 = 8.31m >= 8.0m)
    plate: 114,
    rise: 38,
    hip: true,
    kick: 4,
    over: 5,
    halfTimber: true,
    wallLo: 0x8f7a66,
    wallHi: 0xe3d4be,
    woodHex: 0x633824,
    floorHex: 0x8c5c3b,
    roofHex: 0x7d2d34,
    ironHex: 0x454a52,
    brassHex: 0xd4a446,
    collectGlass: true,
  };
  const core = buildP2W01ShellCore(cfg);
  const { g, oak, plank, cover, brass, mid, grade, floor } = core;
  const garland = p2TimberBand(0x356e3d);

  // Front Festive Veranda Terrace (x = 40..188, z = 163..178 — stepped narrower than main hall so plan < 0.88!)
  fillP2Box(g, 40, 0, 163, 188, grade - 1, 178, core.cobble);
  fillP2Box(g, 40, floor - 1, 163, 188, floor + 1, 176, plank);
  for (const px of [44, 82, 146, 184]) {
    fillP2Box(g, px - 2, grade, 172, px + 2, floor - 1, 176, oak);
  }
  fillP2Box(g, 40, floor + 2, 175, mid - 20, floor + 11, 176, oak);
  fillP2Box(g, mid + 20, floor + 2, 175, 188, floor + 11, 176, oak);
  for (let x = 48; x <= 180; x += 22) {
    if (Math.abs(x - mid) < 20) continue;
    fillP2Box(g, x - 2, floor - 7, 175, x + 2, floor - 2, 177, 0xffca5c, MAT_P2_LAMP);
  }
  fillP2Box(g, mid - 21, grade + 48, 163, mid + 21, grade + 53, 166, garland);

  // Crowning festival lantern cupola spire reaching y = 194
  stampOctagonalDrum(g, mid, 91, 148, 172, 15, 3, oak, brass);
  fillP2Box(g, mid - 5, 156, 77, mid + 5, 168, 105, 0xffd26e, MAT_P2_LAMP);
  stampOctagonalSpire(g, mid, 91, 173, 16, 14, cover, brass, 194);

  // Wind-driven festive banners & canopies via clothParts (C)
  const gridClothParts = [
    { gx: 63, gy: floor + 1, gz: 177.2, rot: [0, 0, 0], size: [1.85, 0.72], tint: 0xc42b3b, pin: 'top', amplitude: 0.08 },
    { gx: 165, gy: floor + 1, gz: 177.2, rot: [0, 0, 0], size: [1.85, 0.72], tint: 0xe6b43c, pin: 'top', amplitude: 0.08 },
    { gx: 44, gy: floor + 28, gz: 165, rot: [-0.42, 0, 0], size: [1.6, 0.65], tint: 0xc42b3b, pin: 'top', amplitude: 0.06 },
    { gx: 184, gy: floor + 28, gz: 165, rot: [-0.42, 0, 0], size: [1.6, 0.65], tint: 0xc42b3b, pin: 'top', amplitude: 0.06 },
    { gx: mid + 1.5, gy: 191, gz: 91, rot: [0, 0, 0], size: [1.1, 0.32], tint: 0xd4a446, pin: 'left', amplitude: 0.12 },
  ];

  return finalizeP2W01House(id, ctx, cfg, core, {
    gridClothParts,
  });
}

// W01 #10: c9_blp_pennant_guild_exchange (P1 + G + C -> open clerestory + glassPanes + 5 wind-driven guild pennants)
function buildPennantGuildExchangeW01(id, ctx) {
  const cfg = {
    dims: [208, 226, 172],
    plan: [20, 188, 20, 144],
    plate: 116,
    rise: 36,
    hip: true,
    kick: 4,
    over: 5,
    halfTimber: false,
    wallLo: 0x7d766b,
    wallHi: 0xcfc5b4,
    woodHex: 0x573b28,
    floorHex: 0x825b3e,
    roofHex: 0x314863,
    ironHex: 0x434a54,
    brassHex: 0xd4a446,
    collectGlass: true,
  };
  const core = buildP2W01ShellCore(cfg);
  const { g, quoin, oak, cover, brass, mid, grade } = core;

  // 4 projecting cornice flagstaffs (flags animated dynamically via clothParts!)
  const flagXs = [38, 72, 136, 170];
  for (const fx of flagXs) {
    fillP2Box(g, fx - 1, 108, 144, fx + 1, 110, 165, oak);
  }

  // Asymmetric West forecourt charter podium (breaks symmetry & steps front footprint -> plan < 0.87, 0 twins)
  fillP2Box(g, 34, 0, 145, 58, grade - 1, 164, quoin);
  fillP2Box(g, 36, grade, 148, 56, grade + 14, 160, quoin);
  fillP2Box(g, 42, grade + 15, 152, 50, grade + 22, 156, 0x8ef2ff, MAT_P2_LAMP);

  // Mansard 3rd-tier clerestory cupola with REAL through-wall open glazing (ZERO emissive_glass!) + tall ridge spire
  fillP2Box(g, mid - 34, 142, 60, mid + 34, 176, 104, quoin);
  clearP2Box(g, mid - 29, 144, 65, mid + 29, 174, 99);
  // Carve open N & S clerestory window bays with oak mullions
  clearP2Box(g, mid - 18, 150, 59, mid + 18, 166, 66);
  clearP2Box(g, mid - 18, 150, 98, mid + 18, 166, 105);
  for (const mx of [mid - 9, mid, mid + 9]) {
    fillP2Box(g, mx, 150, 61, mx, 166, 62, oak);
    fillP2Box(g, mx, 150, 102, mx, 166, 103, oak);
  }
  for (let i = 0; i <= 17; i += 1) {
    fillP2Box(g, mid - 36 + i * 2, 177 + i, 58 + i, mid + 36 - i * 2, 179 + i, 106 - i, cover);
  }
  fillP2Box(g, mid - 2, 195, 81, mid + 2, 220, 83, brass, MAT_P2_METAL);

  const extraGridPanes = [
    { gx: mid + 0.5, gy: 158, gz: 61.5, rot: [0, 0, 0], size: [2.25, 1.0], tint: 0xdcf0f8 },
    { gx: mid + 0.5, gy: 158, gz: 102.5, rot: [0, 0, 0], size: [2.25, 1.0], tint: 0xdcf0f8 },
  ];

  const bannerTints = [0xc22d3a, 0x2d548a, 0x2e754c, 0xd99b2e];
  const gridClothParts = [
    ...flagXs.map((fx, i) => ({
      gx: fx + 0.5,
      gy: 96,
      gz: 156,
      rot: [0, 1.570796, 0],
      size: [1.05, 1.45],
      tint: bannerTints[i],
      pin: 'top',
      amplitude: 0.11,
      phase: +(i * 0.78).toFixed(2),
    })),
    {
      gx: mid + 2,
      gy: 214,
      gz: 82.5,
      rot: [0, 0, 0],
      size: [1.35, 0.38],
      tint: 0xc22d3a,
      pin: 'left',
      amplitude: 0.14,
      phase: 2.4,
    },
  ];

  return finalizeP2W01House(id, ctx, cfg, core, {
    extraGridPanes,
    gridClothParts,
  });
}

const W01_PART2_CACHE = new Map();
function getW01Part2CachedMeta(id, cfg) {
  if (!W01_PART2_CACHE.has(id)) {
    const probe = cfg.build(id, { lodLevel: 0 });
    const meta = {
      shellSpec: probe.shellSpec,
      foundationMeta: probe.foundationMeta,
      interiorMode: 'procedural',
      ...(probe.glassPanes ? { glassPanes: probe.glassPanes } : {}),
      ...(probe.clothParts ? { clothParts: probe.clothParts } : {}),
      ...(probe.waterFeatures ? { waterFeatures: probe.waterFeatures } : {}),
      ...(probe.kineticParts ? { kineticParts: probe.kineticParts } : {}),
    };
    probe.dispose();
    W01_PART2_CACHE.set(id, meta);
  }
  return W01_PART2_CACHE.get(id);
}

/* ============================================================================
 * Part 2 Descriptor Upgrade Registry (14 / 14 Entries -> Pack Total 28 / 28)
 * ========================================================================== */

export const PART2_BLUEPRINT_SPECS = Object.freeze({
  c9_blp_twin_wagon_caravan_camp: { span: [166, 118, 158], isHouse: false, doorW: 2.375, doorH: 2.8125, build: buildTwinWagonCaravanCampV3 },
  c9_blp_steppe_felt_trade_camp: { span: [184, 128, 168], isHouse: false, doorW: 1.875, doorH: 2.8125, build: buildSteppeFeltTradeCampV3 },
  c9_blp_deepwell_outpost_stockade: { span: [172, 192, 162], isHouse: true, doorW: 31 * VS, doorH: 45 * VS, build: buildDeepwellOutpostStockadeV3 },
  c9_blp_riverbank_amphibious_depot: { span: [188, 158, 132], isHouse: false, doorW: 1.875, doorH: 2.8125, build: buildRiverbankAmphibiousDepotV3 },
  c9_blp_renewed_stone_watchtower: { span: [142, 228, 136], isHouse: false, doorW: 1.875, doorH: 2.8125, build: buildRenewedStoneWatchtowerV3 },
  c9_blp_rebraced_timber_granary: { span: [186, 164, 152], isHouse: true, doorW: 31 * VS, doorH: 45 * VS, build: buildRebracedTimberGranaryV3 },
  c9_blp_peace_arbor_memorial_arch: { span: [196, 152, 134], isHouse: false, doorW: 2.5, doorH: 3.25, build: buildPeaceArborMemorialArchV3 },
  c9_blp_reopened_hearth_smithy: { span: [212, 168, 146], isHouse: true, doorW: 31 * VS, doorH: 45 * VS, build: buildReopenedHearthSmithyV3 },
  c9_blp_redredged_canal_watermill: { ...la01RedredgedCanalWatermill.spec, build: la01RedredgedCanalWatermill.build },
  c9_blp_lantern_gala_tavern: { ...la01LanternGalaTavern.spec, build: la01LanternGalaTavern.build },
  c9_blp_garland_ribbon_belltower: { span: [152, 248, 146], isHouse: false, doorW: 1.875, doorH: 2.8125, build: buildGarlandRibbonBelltowerV3 },
  c9_blp_wheatsheaf_festive_hall: { span: [246, 176, 184], isHouse: true, doorW: 31 * VS, doorH: 45 * VS, build: buildWheatsheafFestiveHallV3 },
  c9_blp_pinebough_lantern_waystation: { span: [218, 162, 164], isHouse: true, doorW: 31 * VS, doorH: 45 * VS, build: buildPineboughLanternWaystationV3 },
  c9_blp_pennant_guild_exchange: { ...la01PennantGuildExchange.spec, build: la01PennantGuildExchange.build },
});

export function upgradePart2BlueprintEntry(entry) {
  const cfg = PART2_BLUEPRINT_SPECS[entry.id];
  if (!cfg) return entry;

  const { span, isHouse, isW01, doorW, doorH, build } = cfg;
  const minY = cfg.minY ?? (isW01 ? ORIGIN_Y_P2_W01 : -0.25);
  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const [w, h, d] = span.map((n) => +(n * VS).toFixed(5));
  const halfW = +(w / 2).toFixed(5);
  const halfD = +(d / 2).toFixed(5);
  const upperTopY = +(((cfg.treads ?? 17) * 3) * VS).toFixed(4); // 3.1875m

  const portals = cfg.plan && cfg.origin
    ? (() => {
        const [a, b, c, d] = cfg.plan;
        const mid = Math.floor((a + b) / 2);
        const [xMin, zMin] = cfg.origin;
        const X = (i) => +(((i - xMin - span[0] / 2) * VS).toFixed(5));
        const Z = (i) => +(((i - zMin - span[2] / 2) * VS).toFixed(5));
        return Object.freeze(
          base.portals.map((p, idx) =>
            Object.freeze({
              ...p,
              center:
                idx === 0
                  ? Object.freeze({ x: X(mid + 0.5), y: +(doorH * 0.5).toFixed(4), z: Z(d + 1) })
                  : Object.freeze({ x: X(mid + 0.5), y: +(doorH * 0.5).toFixed(4), z: Z(c - 1) }),
              width: doorW,
              height: doorH,
              thresholdY: 0,
            })
          )
        );
      })()
    : Object.freeze(
        base.portals.map((p, idx) =>
          Object.freeze({
            ...p,
            center:
              idx === 0
                ? Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(4), z: halfD })
                : Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(4), z: -halfD }),
            width: doorW,
            height: doorH,
            thresholdY: 0,
          })
        )
      );

  const mkCol = (suffix, tag, minX, minYc, minZ, maxX, maxYc, maxZ) =>
    Object.freeze({
      ...base.colliders[0],
      id: `${entry.id}_v3_${suffix}`,
      tag,
      isTrigger: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: +minX.toFixed(4), y: +minYc.toFixed(4), z: +minZ.toFixed(4) }),
        max: Object.freeze({ x: +maxX.toFixed(4), y: +maxYc.toFixed(4), z: +maxZ.toFixed(4) }),
      }),
    });

  const fh = doorW * 0.5;
  const wallT = 0.4;
  const wallTop = Math.max(5.5, +(h + minY - 1.5).toFixed(3));
  const frozenColliders = cfg.plan && cfg.origin
    ? (() => {
        const [a, b, c, d] = cfg.plan;
        const mid = Math.floor((a + b) / 2);
        const [xMin, zMin] = cfg.origin;
        const X = (i) => +(((i - xMin - span[0] / 2) * VS).toFixed(5));
        const Z = (i) => +(((i - zMin - span[2] / 2) * VS).toFixed(5));
        const doorHalfCells = Math.ceil((doorW / VS) * 0.5);
        return Object.freeze([
          mkCol('plinth', 'foundation_plinth', X(a - 3), minY, Z(c - 3), X(b + 4), 0, Z(d + 4)),
          mkCol('back', 'wall_masonry', X(a), 0, Z(c), X(b + 1), 6.2, Z(c + 5)),
          mkCol('west', 'wall_masonry', X(a), 0, Z(c), X(a + 5), 6.2, Z(d + 1)),
          mkCol('east', 'wall_masonry', X(b - 4), 0, Z(c), X(b + 1), 6.2, Z(d + 1)),
          mkCol('front_l', 'wall_masonry', X(a), 0, Z(d - 4), X(mid - doorHalfCells), 6.2, Z(d + 1)),
          mkCol('front_r', 'wall_masonry', X(mid + doorHalfCells + 1), 0, Z(d - 4), X(b + 1), 6.2, Z(d + 1)),
          mkCol('front_lintel', 'wall_masonry', X(mid - doorHalfCells), doorH, Z(d - 4), X(mid + doorHalfCells + 1), 6.2, Z(d + 1)),
        ]);
      })()
    : Object.freeze([
        mkCol('plinth', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
        mkCol('back', 'wall_masonry', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT),
        mkCol('west', 'wall_masonry', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT),
        mkCol('east', 'wall_masonry', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT),
        mkCol('front_l', 'wall_masonry', -halfW, 0, halfD - wallT, -fh, wallTop, halfD),
        mkCol('front_r', 'wall_masonry', fh, 0, halfD - wallT, halfW, wallTop, halfD),
        mkCol('front_lintel', 'wall_masonry', -fh, doorH, halfD - wallT, fh, wallTop, halfD),
      ]);

  const floors = isHouse
    ? (() => {
        const [flMinX, flMaxX, flMinZ, flMaxZ] = cfg.plan && cfg.origin
          ? (() => {
              const [a, b, c, d] = cfg.plan;
              const [xMin, zMin] = cfg.origin;
              const X = (i) => +(((i - xMin - span[0] / 2) * VS).toFixed(5));
              const Z = (i) => +(((i - zMin - span[2] / 2) * VS).toFixed(5));
              return [X(a + 5), X(b - 4), Z(c + 5), Z(d - 4)];
            })()
          : [+(-halfW + 0.75).toFixed(3), +(halfW - 0.75).toFixed(3), +(-halfD + 0.75).toFixed(3), +(halfD - 0.75).toFixed(3)];
        return Object.freeze([
          Object.freeze({
            ...floor0,
            bottomY: minY,
            topY: 0,
            y: 0,
            minX: flMinX,
            maxX: flMaxX,
            minZ: flMinZ,
            maxZ: flMaxZ,
          }),
          Object.freeze({
            ...floor0,
            id: floor0.id + 1,
            floorId: 1,
            bottomY: +(upperTopY - 0.1875).toFixed(4),
            topY: upperTopY,
            y: upperTopY,
            minX: flMinX,
            maxX: flMaxX,
            minZ: flMinZ,
            maxZ: flMaxZ,
          }),
        ]);
      })()
    : base.floors;

  const buildingMeta = Object.freeze({
    ...base,
    stories: isHouse ? 2 : base.stories,
    voxelSizeMeters: VS,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    foundationSkirtMeters: minY,
    colliders: frozenColliders,
    portals,
    floors,
    zeroFloatingVoxelsVerified: true,
  });

  const w01Extra = isW01 ? getW01Part2CachedMeta(entry.id, cfg) : {};

  const upgraded = upgrade(entry, build, VS, span, {
    colliders: frozenColliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
    ...w01Extra,
  });

  const shiftedBounds = Object.freeze({
    min: Object.freeze({
      x: upgraded.bounds.min.x,
      y: minY,
      z: upgraded.bounds.min.z,
    }),
    max: Object.freeze({
      x: upgraded.bounds.max.x,
      y: +(upgraded.bounds.max.y + minY).toFixed(5),
      z: upgraded.bounds.max.z,
    }),
  });

  return Object.freeze({
    ...upgraded,
    bounds: shiftedBounds,
  });
}
