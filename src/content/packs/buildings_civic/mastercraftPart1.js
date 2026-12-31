/**
 * @file src/content/packs/buildings_civic/mastercraftPart1.js
 * Session 2 Wave 02 Carbon-01 + Final Polish V3.2 W01 Carbon-02 (L002)
 * Mastercraft Architectural Builders for `pack_c1_buildings_civic_landmarks`.
 *
 * W01 Carbon-02 (L002) upgrades exact 10 civic landmarks with V3.2 capabilities:
 *  - Calm coursed masonry/slate shaders & contoured deep plinths (0 P0/P1 budget bloat, 0 slope gap)
 *  - Procedural `shellSpec` + `interiorMode: 'procedural'` (0 baked movable clutter)
 *  - Real cut-through windows & Gothic rose window tracery + thin `glassPanes` (G)
 *  - Wind-driven heraldic banners & arcade awnings `clothParts` (C)
 *  - Named kinetic submeshes `kineticParts` (K: gantry crane jib, 12-o'clock clock hands, barbican portcullis)
 *  - Multi-tier fountain `waterFeatures` (W: surface, jet, 4 radial cascades, 0 opaque fake water)
 *  - Monumental modular slice `buildTwinBelfrySanctuaryMonumentSlice` (M: 3-LOD instanced bays & independent interior)
 *  - Preserves the other 10 W07 entries byte-for-byte without modification.
 */

import { copyVoxelGeometry } from '../../../core/asset_runtime/SpecialMaterialChannels.js';
import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { assembleMonument } from '../../../core/asset_runtime/MonumentalModularAssembler.js';
import {
  MASTER,
  finish,
  grid,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../core/VoxelV3SurfaceCraft.js';
import * as la02AdventurerGuildHq from './la02_adventurer_guild_headquarters.js';
import * as la02MorningstarAuctionHall from './la02_morningstar_auction_hall.js';
import * as la02BrocadeSilkAtelier from './la02_brocade_silk_couture_atelier.js';
import * as la02ThreeStoryBanquetTavern from './la02_three_story_banquet_tavern.js';
import * as la02GreyharborDrydockShipyard from './la02_greyharbor_drydock_shipyard.js';
import * as la02AstralOrrerySpire from './la02_astral_orrery_alchemical_spire.js';
import * as la02DawnCrownTwinBelfry from './la02_dawn_crown_twin_belfry_sanctuary.js';
import * as la02CopperanvilBlastMint from './la02_copperanvil_blast_mint_armory.js';
import * as la02EmeraldboughConservatory from './la02_emeraldbough_conservatory_herbarium.js';
import * as la02MasterLuthierConservatory from './la02_master_luthier_music_conservatory.js';
import * as la04IronthornBastionWard from './la04_ironthorn_bastion_magistrate_ward.js';
import * as la04RoyalCoachingStables from './la04_royal_coaching_exchange_stables.js';
import * as la04TwinTurretGatehouse from './la04_twin_turret_portcullis_gatehouse.js';
import * as la04CarillonClocktower from './la04_carillon_astronomic_clocktower.js';
import * as la04GriffinFountainPavilion from './la04_griffin_basin_fountain_plaza_pavilion.js';
import * as la04VaultedArcadeMarket from './la04_vaulted_colonnade_arcade_market.js';
import * as la04BridgeheadCustoms from './la04_bridgehead_customs_guardhouse.js';
import * as la04SewerSluiceVault from './la04_masonry_sewer_sluice_gate_vault.js';
import * as la04MerchantSignArchway from './la04_wrought_iron_merchant_sign_archway.js';
import * as la04MunicipalBulletinKiosk from './la04_copper_eave_municipal_bulletin_kiosk.js';

const VS_BLDG = 1 / 16; // 0.0625m exact binary fraction
const VS_CPLX = 5 / 64; // 0.078125m exact binary fraction (<= 0.08m complex ceiling)

function flagstone(baseHex) {
  const tileFn = paint('tile', baseHex);
  const ashFn = paint('ashlar', baseHex);
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 4)) & 1 ? tileFn(x, y, z) : ashFn(x, y + 1, z));
}

function strataStone(lowHex, highHex) {
  const lo = flagstone(lowHex);
  const hi = flagstone(highHex);
  return (x, y, z) => {
    const wave = Math.round(Math.sin(x * 0.12 + z * 0.09) * 2);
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

function stripedCanvas(hexA, hexB) {
  const sA = paint('silk', hexA);
  const sB = paint('silk', hexB);
  return (x, y, z) => (((x >> 2) + (z >> 3)) & 1 ? sA(x, y, z) : sB(x, y, z));
}

function waterRipple(hexA, hexB) {
  const gA = paint('glaze', hexA);
  const gB = paint('glaze', hexB);
  return (x, y, z) => (((x >> 2) + (z >> 2)) & 1 ? gA(x, y, z) : gB(x, y, z));
}

function turnSpire(g, cx, cz, profile, color, mat = 1) {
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

function stampOctagonalDome(g, cx, cz, yBase, radius, height, domeFn, finialFn, peakY) {
  for (let i = 0; i <= height; i += 1) {
    const t = i / Math.max(1, height);
    const r = Math.max(2, Math.round(radius * (1 - t * 0.82)));
    stampOctagonalDrum(g, cx, cz, yBase + i, yBase + i, r, 0, i % 5 === 0 ? finialFn : domeFn);
  }
  const fStart = yBase + height + 1;
  if (peakY >= fStart) {
    g.box(cx - 1, fStart - 1, cz - 1, cx + 1, peakY, cz + 1, finialFn);
  }
}

function placeStreetLamp(g, x, yBase, z, ironFn, glowHex, h = 18) {
  g.box(x - 1, yBase, z - 1, x + 1, yBase + 3, z + 1, ironFn);
  g.box(x, yBase + 4, z, x, yBase + h, z, ironFn);
  g.box(x - 1, yBase + h + 1, z - 1, x + 1, yBase + h + 1, z + 1, ironFn);
  g.box(x - 1, yBase + h + 2, z - 1, x + 1, yBase + h + 5, z + 1, glowHex, 'emissive_lamp');
  g.box(x - 2, yBase + h + 6, z - 2, x + 2, yBase + h + 6, z + 2, ironFn);
  g.set(x, yBase + h + 7, z, ironFn(x, yBase + h + 7, z));
}

function stampGroundedCivicPlinth(g, x0, x1, z0, z1, topY, plinthDarkHex, cobbleHex, trimHex) {
  const stone = strataStone(plinthDarkHex, shadeColorHex(plinthDarkHex, 1.2));
  const cobble = flagstone(cobbleHex);
  const trim = flagstone(trimHex);
  // Pin exact outer grid X/Z corners via continuous low curb apron at y = 0..topY
  g.box(0, 0, 0, g.dimX - 1, Math.max(1, topY - 1), g.dimZ - 1, stone);
  g.box(2, 0, 2, g.dimX - 3, topY, g.dimZ - 3, trim);
  g.box(x0, 0, z0, x1, topY, z1, cobble);
}

function finalizeCivicHandle(id, g, ctx, vs, gradeCells, extra) {
  const yShift = -(gradeCells * vs);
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
 * Core Two-Story Walkable Civic Landmark Shell Builder (`house()` compliant)
 * Supports both `VS_BLDG = 1/16` and `VS_CPLX = 5/64` with exact stair & slab math!
 * ========================================================================== */

function buildCivicHouseCore(cfg) {
  const vs = cfg.vs;
  const isCplx = vs === VS_CPLX;
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = 4;
  const floor = isCplx ? 45 : 51; // isCplx: 4 + 42 - 1 = 45 (21*2=42); bldg: 4 + 48 - 1 = 51 (16*3=48)
  const plate = cfg.plate;

  const g = grid(W, H, D, vs);
  const wall = cfg.halfTimber ? plasterWall(cfg.wallHi) : strataStone(cfg.wallLo, cfg.wallHi);
  const stoneQuoin = strataStone(cfg.quoinLo ?? cfg.wallLo, cfg.quoinHi ?? shadeColorHex(cfg.wallHi, 1.12));
  const oak = plankDeck(cfg.woodHex);
  const plank = plankDeck(cfg.floorHex);
  const cover = roofTiles(cfg.roofHex);
  const metal = metalWork(cfg.metalHex);
  const brass = metalWork(cfg.brassHex);

  // 1. Stepped city cobblestone plaza plinth pinning [0..W-1, 0..D-1] at y=0..3
  stampGroundedCivicPlinth(
    g,
    Math.max(2, a - 8),
    Math.min(W - 3, b + 8),
    Math.max(2, c - 8),
    Math.min(D - 3, d + 12),
    grade - 1,
    cfg.plinthHex ?? shadeColorHex(cfg.wallLo, 0.72),
    cfg.cobbleHex ?? 0x6f6b63,
    cfg.trimHex ?? 0x9b9283
  );
  g.box(a, 1, c, b, grade - 1, d + 5, plank);

  // 2. 5-cell thick load-bearing masonry/half-timber exterior walls (y = grade .. plate + 1)
  g.box(a, grade, c, b, plate + 1, d, wall);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  // Corner quoins, horizontal belt courses & vertical pilaster/stud rhythm
  for (const x of [a, b - 4]) {
    for (const z of [c, d - 4]) {
      g.box(x - 1, grade, z - 1, x + 5, plate - 3, z + 5, cfg.halfTimber ? oak : stoneQuoin);
    }
  }
  for (const by of [grade, floor - 1, plate - 4]) {
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 1, cfg.halfTimber ? oak : stoneQuoin);
    g.box(a - 1, by, d - 1, b + 1, by + 2, d + 1, cfg.halfTimber ? oak : stoneQuoin);
    g.box(a - 1, by, c - 1, a + 1, by + 2, d + 1, cfg.halfTimber ? oak : stoneQuoin);
    g.box(b - 1, by, c - 1, b + 1, by + 2, d + 1, cfg.halfTimber ? oak : stoneQuoin);
  }
  for (let px = a + 18; px <= b - 18; px += 18) {
    if (Math.abs(px - mid) > 20) {
      g.box(px, grade, d, px + 2, plate - 4, d + 1, cfg.halfTimber ? oak : stoneQuoin);
    }
    g.box(px, grade, c - 1, px + 2, plate - 4, c, cfg.halfTimber ? oak : stoneQuoin);
  }

  // 3. Upper floor slab at y = floor - 2 .. floor + exposed ceiling beams + walkable staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, plank);
  for (let z = c + 12; z <= d - 12; z += 14) {
    g.box(a + 4, floor - 4, z, b - 4, floor - 3, z + 2, oak);
  }

  const stairs = isCplx
    ? { x: a + 8, z: d - 14, width: 18, treads: 21, rise: 2, run: 4 }
    : { x: a + 8, z: d - 16, width: 22, treads: 16, rise: 3, run: 4 };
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
  const headClear = Math.ceil(2 / vs) + 2;
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + headClear, tz1);
  }

  // 4. Recessed mullioned windows on front, rear, and side facades (strictly below y = plate - 8)
  const winY1 = grade + 14;
  const winY2 = floor + 10;
  const wxOff = Math.max(30, Math.floor((b - a) * 0.28));
  for (const s of [-1, 1]) {
    windowBay(g, mid + s * wxOff, winY1, d, oak, brass, 1);
    windowBay(g, mid + s * wxOff, winY2, d, oak, brass, 1);
    windowBay(g, mid + s * wxOff, winY1, c, oak, brass, -1);
    windowBay(g, mid + s * wxOff, winY2, c, oak, brass, -1);
  }
  for (const wz of [c + 30, d - 34]) {
    if (wz > c + 20 && wz < d - 20) {
      for (const wy of [winY1 + 2, winY2 + 2]) {
        g.clearBox(b - 5, wy, wz - 6, b + 2, wy + 13, wz + 6);
        g.box(b - 3, wy, wz - 6, b - 3, wy + 13, wz + 6, cfg.glowHex, 'emissive_glass');
        g.box(b - 2, wy - 2, wz - 8, b + 1, wy - 1, wz + 8, oak);
        g.box(b - 2, wy + 14, wz - 8, b + 1, wy + 15, wz + 8, oak);
      }
    }
  }

  // 5. Grand civic front doorway (29 cells clear width: 1.8125m at 1/16, 2.2656m at 5/64)
  const doorCellsW = 29;
  const doorCellsH = isCplx ? 35 : 42;
  g.box(mid - 22, 0, d - 8, mid + 22, grade - 1, d + 10, flagstone(cfg.trimHex ?? 0x9c9282));
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + doorCellsH, d + 5);
  g.box(mid - 17, grade, d - 2, mid - 15, grade + doorCellsH + 2, d + 3, stoneQuoin);
  g.box(mid + 15, grade, d - 2, mid + 17, grade + doorCellsH + 2, d + 3, stoneQuoin);
  g.box(mid - 18, grade + doorCellsH + 1, d - 2, mid + 18, grade + doorCellsH + 5, d + 4, brass);

  // 6. Watertight roof via lockRoof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: cfg.rise,
    hip: cfg.hip,
    kick: cfg.kick ?? 0,
    sag: cfg.sag ?? 0,
    cover,
    wall,
    over: cfg.over ?? 6,
  });

  // 7. Interior civic hall furnishings (counters, tables, chandeliers/lamps on 1F & 2F right half)
  const tx = mid + Math.max(18, Math.floor((b - a) * 0.18));
  const tz = c + Math.max(28, Math.floor((d - c) * 0.36));
  for (const fy of [grade, floor + 1]) {
    g.box(tx - 12, fy, tz - 6, tx + 12, fy + 11, tz + 6, oak);
    g.box(tx - 14, fy + 11, tz - 8, tx + 14, fy + 12, tz + 8, plank);
    g.box(tx - 5, fy + 13, tz - 3, tx + 3, fy + 13, tz + 3, 0xead7a5);
    turnSpire(g, tx + 7, tz, [[fy + 13, 2], [fy + 16, 1.2], [fy + 19, 2]], cfg.glowHex, 'emissive_lamp');
  }

  const storyM = +((floor - grade + 1) * vs).toFixed(6);
  const interiorMeta = {
    floors: [0, storyM],
    rooms: [
      { id: 'main_civic_hall', floor: 0, bounds: [a + 5, grade, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz },
      { floor: 1, x: tx, z: tz },
    ],
    doorClearanceMeters: { width: doorCellsW * vs, height: doorCellsH * vs },
    doorBaseY: 0,
    storyHeightsMeters: [storyM, storyM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * vs).toFixed(5), +((d - c - 9) * vs).toFixed(5)],
  };

  return { g, wall, stoneQuoin, oak, plank, cover, metal, brass, mid, grade, floor, plate, doorCellsH, interiorMeta };
}

function finishCivicHouse(id, ctx, cfg, customizeFn) {
  const core = buildCivicHouseCore(cfg);
  customizeFn(core);
  // Re-guarantee unobstructed doorway threshold & opening
  const [a, b, , d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  core.g.box(mid - 15, 0, d - 6, mid + 15, core.grade - 1, d + 4, flagstone(cfg.trimHex ?? 0x9c9282));
  core.g.clearBox(mid - 14, core.grade, d - 6, mid + 14, core.grade + core.doorCellsH, d + 4);
  return finalizeCivicHandle(id, core.g, ctx, cfg.vs, core.grade, {
    interiorMeta: core.interiorMeta,
    groundOffsetY: 0,
  });
}

/* ============================================================================
 * 12 Town Civic Landmark Builders (`c1_civic_*`)
 * ========================================================================== */


/* ============================================================================
 * V3.2 Calibrated Helpers for W01 Carbon-02 (10 Landmarks Only; W07 Untouched)
 * ========================================================================== */

function makeOctantPaletteV32(baseHex, count = 8) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const d = Math.min(7, i);
    const r = Math.min(255, r0 + d);
    const g = Math.min(255, g0 + d);
    const b = Math.min(255, b0 + d);
    out.push((r << 16) | (g << 8) | b);
  }
  return out;
}

function calmAshlarV32(loHex, hiHex) {
  const pLo = makeOctantPaletteV32(loHex, 6);
  const pHi = makeOctantPaletteV32(hiHex, 6);
  return (x, y, z) => {
    const cy = (y / 6) | 0;
    const cx = ((x + z + (cy & 1) * 6) / 12) | 0;
    const band = ((y / 18) | 0) & 1;
    const pal = band ? pHi : pLo;
    return pal[(cx * 5 + cy * 11) % 6];
  };
}

function calmPlasterV32(baseHex) {
  const pal = makeOctantPaletteV32(baseHex, 8);
  return (x, y, z) => {
    const cy = (y / 8) | 0;
    const cx = ((x + z) / 14) | 0;
    return pal[(cx * 3 + cy * 7) & 7];
  };
}

function calmPlankV32(baseHex) {
  const pal = makeOctantPaletteV32(baseHex, 6);
  return (x, y, z) => {
    const band = (((x / 12) | 0) + ((z / 6) | 0) + ((y / 4) | 0)) % 6;
    return pal[band];
  };
}

function calmRoofV32(baseHex) {
  const pal = makeOctantPaletteV32(baseHex, 8);
  return (x, y, z) => {
    const row = (z / 6) | 0;
    const col = ((x + (row & 1) * 6) / 12) | 0;
    return pal[(col * 7 + row * 13 + ((y / 4) | 0)) & 7];
  };
}

function calmMetalV32(baseHex) {
  const pal = makeOctantPaletteV32(baseHex, 6);
  return (x, y, z) => {
    const h = (((x / 10) | 0) + ((y / 6) | 0) + ((z / 10) | 0)) % 6;
    return pal[h];
  };
}

function lockCalmRoofV32(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 5 }) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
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
        g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      g.box(x, low, z, x, h, z, cover);
    }
  }
}

function stampWingPlinthV32(g, x0, z0, x1, z1, grade, stoneFn, trimFn = null) {
  g.box(x0, 0, z0, x1, grade - 1, z1, stoneFn);
  if (trimFn) {
    g.box(x0, grade - 2, z0, x1, grade - 1, z1, trimFn);
  }
  if (x1 - x0 >= 14 && z1 - z0 >= 14 && grade >= 8) {
    g.clearBox(x0 + 4, 1, z0 + 4, x1 - 4, grade - 4, z1 - 4);
  }
}

function measureOccupiedVoxelBounds(g) {
  const { dimX: w, dimY: h, dimZ: d, cells } = g;
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;
  let minZ = d;
  let maxZ = -1;
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let z = 0; z < d; z += 1) {
      for (let x = 0; x < w; x += 1, i += 1) {
        if (!cells[i]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function makeGridMapperV32(g, gradeCells) {
  const occ = measureOccupiedVoxelBounds(g);
  const vs = g.voxelSizeMeters;
  const midX = (occ.minX + occ.maxX + 1) * 0.5;
  const midZ = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    vs,
    toX: (cellCoord) => +((cellCoord - midX) * vs).toFixed(4),
    toY: (cellCoord) => +((cellCoord - gradeCells) * vs).toFixed(4),
    toZ: (cellCoord) => +((cellCoord - midZ) * vs).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * vs).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * vs).toFixed(4),
    minYM: +(-(gradeCells * vs)).toFixed(5),
  };
}

function makeSlopeFoundationMetaV32(mapper) {
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const y = mapper.minYM;
  return Object.freeze({
    plinthDepthM: +(-y).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y, z: -hd }),
      Object.freeze({ x: hw, y, z: -hd }),
      Object.freeze({ x: -hw, y, z: hd }),
      Object.freeze({ x: hw, y, z: hd }),
    ]),
  });
}

/**
 * Carves a real through-wall window opening, frames it with stone/oak sill, jambs, lintel,
 * and cruciform voxel mullions, and records a thin glassPane spec (zero emissive_glass blocks!).
 */
function cutThroughWindowV32(g, glassSpecs, {
  axis, // 'z' (front/back wall) or 'x' (west/east wall)
  wallOuter,
  inwardSign, // -1 if interior is < wallOuter, +1 if interior is > wallOuter
  centerU,
  y0,
  halfU = 7,
  height = 14,
  frameFn,
  mullionFn,
  tint = 0x9ac6d8,
  recordGlass = true,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 1, wallOuter + inwardSign * 5);
  const d1 = Math.max(wallOuter - inwardSign * 1, wallOuter + inwardSign * 5);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const outerTrim = wallOuter - inwardSign * 1;

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    // Exterior projecting sill, lintel & jambs
    g.box(u0 - 2, y0 - 2, Math.min(outerTrim, wallOuter), u1 + 2, y0 - 1, Math.max(outerTrim, wallOuter), frameFn);
    g.box(u0 - 2, y1 + 1, Math.min(outerTrim, wallOuter), u1 + 2, y1 + 2, Math.max(outerTrim, wallOuter), frameFn);
    g.box(u0 - 1, y0, wallOuter, u0 - 1, y1, wallOuter, frameFn);
    g.box(u1 + 1, y0, wallOuter, u1 + 1, y1, wallOuter, frameFn);
    // Cruciform stone/wood mullion & transom inside opening
    g.box(centerU, y0, mullionPlane, centerU, y1, mullionPlane, mullionFn);
    g.box(u0, y0 + Math.floor(height * 0.52), mullionPlane, u1, y0 + Math.floor(height * 0.52), mullionPlane, mullionFn);
    if (recordGlass) {
      glassSpecs.push({
        axis: 'z',
        cellX: centerU + 0.5,
        cellY: y0 + height * 0.5,
        cellZ: wallOuter + inwardSign * 2.35 + 0.5,
        wCells: u1 - u0 + 1,
        hCells: height,
        tint,
      });
    }
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(Math.min(outerTrim, wallOuter), y0 - 2, u0 - 2, Math.max(outerTrim, wallOuter), y0 - 1, u1 + 2, frameFn);
    g.box(Math.min(outerTrim, wallOuter), y1 + 1, u0 - 2, Math.max(outerTrim, wallOuter), y1 + 2, u1 + 2, frameFn);
    g.box(wallOuter, y0, u0 - 1, wallOuter, y1, u0 - 1, frameFn);
    g.box(wallOuter, y0, u1 + 1, wallOuter, y1, u1 + 1, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y1, centerU, mullionFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.52), u0, mullionPlane, y0 + Math.floor(height * 0.52), u1, mullionFn);
    if (recordGlass) {
      glassSpecs.push({
        axis: 'x',
        cellX: wallOuter + inwardSign * 2.35 + 0.5,
        cellY: y0 + height * 0.5,
        cellZ: centerU + 0.5,
        wCells: u1 - u0 + 1,
        hCells: height,
        tint,
      });
    }
  }
}

/**
 * Carves a real through-wall Gothic Rose Window opening with 3D stone wheel-tracery spokes
 * and an inner masonry pocket framing a recessed stained-glass pane (Screenshot #01 fix!).
 */
function cutGothicRoseWindowV32(g, glassSpecs, { cx, cy, wallZ, radius = 11, ringFn, traceryFn, tint = 0xe6b86a }) {
  const innerR = radius - 2;
  for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
    for (let dx = -radius - 2; dx <= radius + 2; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= innerR) {
        // Cut completely through the 5-cell front nave wall (z = wallZ - 5 .. wallZ + 2)
        g.clearBox(cx + dx, cy + dy, wallZ - 5, cx + dx, cy + dy, wallZ + 2);
      } else if (r <= radius + 1.2) {
        // Stepped carved stone & gilt-brass outer rose hood-mould
        g.box(cx + dx, cy + dy, wallZ - 4, cx + dx, cy + dy, wallZ + 1, ringFn);
      }
    }
  }
  // Sculpt delicate 1-cell stone wheel-tracery spokes & inner hub ring at z = wallZ - 1
  for (let dy = -innerR; dy <= innerR; dy += 1) {
    for (let dx = -innerR; dx <= innerR; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > innerR) continue;
      const onCross = dx === 0 || dy === 0;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1 && r >= 3.5;
      const onHub = r >= 3.4 && r <= 4.6;
      if (onCross || onDiag || onHub) {
        g.set(cx + dx, cy + dy, wallZ - 1, traceryFn(cx + dx, cy + dy, wallZ - 1));
      }
    }
  }
  // Thin stained-glass pane recessed inside the 5-cell masonry pocket at z = wallZ - 2.6
  // (outer wall z = wallZ and inner wall z = wallZ - 4 conceal the square corners cleanly!)
  glassSpecs.push({
    axis: 'z',
    cellX: cx + 0.5,
    cellY: cy + 0.5,
    cellZ: wallZ - 2.1,
    wCells: innerR * 1.9,
    hCells: innerR * 1.9,
    tint,
  });
}

function materializeGlassPanesV32(glassSpecs, mapper) {
  return Object.freeze(
    glassSpecs.map((s) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(s.cellX), mapper.toY(s.cellY), mapper.toZ(s.cellZ)]),
        size: Object.freeze([
          +(s.wCells * mapper.vs).toFixed(4),
          +(s.hCells * mapper.vs).toFixed(4),
        ]),
        ...(s.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: s.tint,
      })
    )
  );
}

function buildHouseShellSpecV32(cfg, core, mapper, glassSpecs) {
  const [a, b, c, d] = cfg.plan;
  const vs = cfg.vs;
  const mid = core.mid;
  const storyM = core.storyM;
  const secondStoryM = +((core.plate - core.floor - 1) * vs).toFixed(4);
  const roomCx = mapper.toX((a + b + 1) * 0.5);
  const roomCz = mapper.toZ((c + d + 1) * 0.5);
  const roomHx = +(((b - a - 9) * vs) * 0.5).toFixed(4);
  const roomHz = +(((d - c - 9) * vs) * 0.5).toFixed(4);
  const doorHalfW = +((29 * vs) * 0.5).toFixed(4);
  const doorCx = mapper.toX(mid + 0.5);

  const st = core.stairs;
  const stairRectBase = {
    x: mapper.toX(st.x + st.width * 0.5),
    z: mapper.toZ(st.z - (st.run * st.treads) * 0.5),
    hx: +((st.width * vs) * 0.5 + 0.12).toFixed(4),
    hz: +((st.run * st.treads * vs) * 0.5).toFixed(4),
  };

  const mkWinRects = (floorIdx) => {
    const yLo = floorIdx === 0 ? core.grade : core.floor;
    const yHi = floorIdx === 0 ? core.floor : core.plate + 20;
    const matched = glassSpecs.filter((gs) => gs.cellY >= yLo && gs.cellY <= yHi);
    const list = matched.slice(0, 6).map((gs) => {
      const halfSpan = Math.max(0.35, +((gs.wCells * vs) * 0.5).toFixed(4));
      if (gs.axis === 'x') {
        const sgn = gs.cellX < (a + b) * 0.5 ? -1 : 1;
        return Object.freeze({
          x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
          z: mapper.toZ(gs.cellZ),
          hx: 0.42,
          hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
        });
      }
      const sgn = gs.cellZ < (c + d) * 0.5 ? -1 : 1;
      return Object.freeze({
        x: mapper.toX(gs.cellX),
        z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
        hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
        hz: 0.42,
      });
    });
    if (list.length === 0) {
      list.push(
        Object.freeze({
          x: +(roomCx - Math.min(2.2, roomHx * 0.5)).toFixed(4),
          z: +(roomCz + Math.max(0.2, roomHz - 0.42)).toFixed(4),
          hx: 0.65,
          hz: 0.42,
        })
      );
    }
    return Object.freeze(list);
  };

  return Object.freeze({
    mode: 'procedural',
    culture: cfg.culture || 'morningstar',
    wealthTier: cfg.wealthTier ?? 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: +storyM.toFixed(4),
        kind: cfg.roomKind0 || 'hall',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: doorHalfW,
            hz: 0.8,
          }),
        ]),
        windows: mkWinRects(0),
        stairs: Object.freeze([Object.freeze({ ...stairRectBase, landing: 'south' })]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: +storyM.toFixed(4),
        ceiling: Math.max(2.65, secondStoryM),
        kind: cfg.roomKind1 || 'gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWinRects(1),
        stairs: Object.freeze([Object.freeze({ ...stairRectBase, landing: 'north' })]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function finalizeCivicHandleV32(id, g, ctx, vs, gradeCells, extra = {}, kineticNodeNames = []) {
  const yShift = -(gradeCells * vs);
  const h = finish(id, g, ctx, extra);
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

function buildCivicHouseCoreV32(cfg) {
  const vs = cfg.vs;
  const isCplx = vs === VS_CPLX;
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = 14; // -1.09375m (5/64m) or -0.875m (1/16m) deep slope-ready plinth!
  const floor = isCplx ? 55 : 61; // 14 + 42 - 1 = 55; 14 + 48 - 1 = 61
  const plate = cfg.plate;

  const g = grid(W, H, D, vs);
  const wall = cfg.halfTimber ? calmPlasterV32(cfg.wallHi) : calmAshlarV32(cfg.wallLo, cfg.wallHi);
  const stoneQuoin = calmAshlarV32(cfg.quoinLo ?? cfg.wallLo, cfg.quoinHi ?? shadeColorHex(cfg.wallHi, 1.1));
  const plinthStone = calmAshlarV32(
    shadeColorHex(cfg.wallLo, 0.72),
    shadeColorHex(cfg.wallLo, 0.88)
  );
  const oak = calmPlankV32(cfg.woodHex);
  const plank = calmPlankV32(cfg.floorHex);
  const cover = calmRoofV32(cfg.roofHex);
  const metal = calmMetalV32(cfg.metalHex);
  const brass = calmMetalV32(cfg.brassHex);
  const glassSpecs = [];

  // 1. Contoured deep stone foundation hugging the hall footprint (NO flat full-canvas plaza pad!)
  stampWingPlinthV32(g, a - 2, c - 2, b + 2, d + 2, grade, plinthStone, stoneQuoin);
  g.box(a + 3, grade - 3, c + 3, b - 3, grade - 1, d + 2, plank);
  // Stepped stone entrance porch stairs leading up to doorway threshold
  g.box(mid - 20, 0, d + 1, mid + 20, grade - 1, d + 7, stoneQuoin);

  // 2. 5-cell thick load-bearing masonry/half-timber exterior walls (y = grade .. plate + 1)
  g.box(a, grade, c, b, plate + 1, d, wall);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  for (const x of [a, b - 4]) {
    for (const z of [c, d - 4]) {
      g.box(x - 1, grade, z - 1, x + 5, plate - 3, z + 5, cfg.halfTimber ? oak : stoneQuoin);
    }
  }
  for (const by of [grade, floor - 1, plate - 4]) {
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 1, cfg.halfTimber ? oak : stoneQuoin);
    g.box(a - 1, by, d - 1, b + 1, by + 2, d + 1, cfg.halfTimber ? oak : stoneQuoin);
    g.box(a - 1, by, c - 1, a + 1, by + 2, d + 1, cfg.halfTimber ? oak : stoneQuoin);
    g.box(b - 1, by, c - 1, b + 1, by + 2, d + 1, cfg.halfTimber ? oak : stoneQuoin);
  }
  for (let px = a + 22; px <= b - 22; px += 22) {
    if (Math.abs(px - mid) > 22) {
      g.box(px, grade, d, px + 2, plate - 4, d + 1, cfg.halfTimber ? oak : stoneQuoin);
    }
    g.box(px, grade, c - 1, px + 2, plate - 4, c, cfg.halfTimber ? oak : stoneQuoin);
  }

  // 3. Upper floor slab + walkable staircase (zero movable baked clutter!)
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, plank);
  const stairs = isCplx
    ? { x: a + 8, z: d - 14, width: 18, treads: 21, rise: 2, run: 4 }
    : { x: a + 8, z: d - 16, width: 22, treads: 16, rise: 3, run: 4 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 10, stairs.z, oak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, plank);
    g.box(stairs.x, grade, tz0, stairs.x + 1, Math.min(plate - 8, ty + 9), tz1, oak);
    g.box(stairs.x + stairs.width - 2, grade, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 9), tz1, oak);
  }
  const headClear = Math.ceil(2 / vs) + 2;
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + headClear, tz1);
  }

  // 4. Real cut-through mullioned windows (zero emissive_glass blocks!)
  const winY1 = grade + 14;
  const winY2 = floor + 10;
  const wxOff = Math.max(30, Math.floor((b - a) * 0.28));
  const useGlass = cfg.enableGlass !== false;
  const winTint = cfg.glassTint ?? 0x9ac6d8;
  for (const s of [-1, 1]) {
    cutThroughWindowV32(g, glassSpecs, {
      axis: 'z',
      wallOuter: d,
      inwardSign: -1,
      centerU: mid + s * wxOff,
      y0: winY1,
      halfU: 7,
      height: 15,
      frameFn: stoneQuoin,
      mullionFn: oak,
      tint: winTint,
      recordGlass: useGlass,
    });
    cutThroughWindowV32(g, glassSpecs, {
      axis: 'z',
      wallOuter: d,
      inwardSign: -1,
      centerU: mid + s * wxOff,
      y0: winY2,
      halfU: 7,
      height: 15,
      frameFn: stoneQuoin,
      mullionFn: oak,
      tint: winTint,
      recordGlass: useGlass,
    });
    cutThroughWindowV32(g, glassSpecs, {
      axis: 'z',
      wallOuter: c,
      inwardSign: 1,
      centerU: mid + s * wxOff,
      y0: winY1,
      halfU: 7,
      height: 15,
      frameFn: stoneQuoin,
      mullionFn: oak,
      tint: winTint,
      recordGlass: useGlass,
    });
    cutThroughWindowV32(g, glassSpecs, {
      axis: 'z',
      wallOuter: c,
      inwardSign: 1,
      centerU: mid + s * wxOff,
      y0: winY2,
      halfU: 7,
      height: 15,
      frameFn: stoneQuoin,
      mullionFn: oak,
      tint: winTint,
      recordGlass: useGlass,
    });
  }

  // 5. Grand civic front doorway (29 cells clear width)
  const doorCellsW = 29;
  const doorCellsH = isCplx ? 35 : 42;
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + doorCellsH, d + 6);
  g.box(mid - 17, grade, d - 2, mid - 15, grade + doorCellsH + 2, d + 3, stoneQuoin);
  g.box(mid + 15, grade, d - 2, mid + 17, grade + doorCellsH + 2, d + 3, stoneQuoin);
  g.box(mid - 18, grade + doorCellsH + 1, d - 2, mid + 18, grade + doorCellsH + 5, d + 4, brass);

  // 6. Calm watertight roof
  lockCalmRoofV32(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: cfg.rise,
    hip: cfg.hip,
    kick: cfg.kick ?? 0,
    sag: cfg.sag ?? 0,
    cover,
    wall,
    over: cfg.over ?? 5,
  });

  // 7. Procedural interior metadata (reservedOnly zones — ZERO baked movable clutter!)
  const tx = mid + Math.max(18, Math.floor((b - a) * 0.18));
  const tz = c + Math.max(28, Math.floor((d - c) * 0.36));
  const storyM = +((floor - grade + 1) * vs).toFixed(6);
  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, storyM],
    rooms: [
      { id: 'main_civic_hall', floor: 0, bounds: [a + 5, grade, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz, reservedOnly: true },
      { floor: 1, x: tx, z: tz, reservedOnly: true },
    ],
    doorClearanceMeters: { width: doorCellsW * vs, height: doorCellsH * vs },
    doorBaseY: 0,
    storyHeightsMeters: [storyM, +((plate - floor - 1) * vs).toFixed(6)],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * vs).toFixed(5), +((d - c - 9) * vs).toFixed(5)],
  };

  return {
    g,
    wall,
    stoneQuoin,
    plinthStone,
    oak,
    plank,
    cover,
    metal,
    brass,
    mid,
    grade,
    floor,
    plate,
    stairs,
    storyM,
    doorCellsH,
    glassSpecs,
    interiorMeta,
  };
}

function finishCivicHouseV32(id, ctx, cfg, customizeFn) {
  const core = buildCivicHouseCoreV32(cfg);
  const runtimeSpec = customizeFn(core) || {};
  const [a, b, , d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  core.g.box(mid - 15, 0, d - 6, mid + 15, core.grade - 1, d + 5, core.stoneQuoin);
  core.g.clearBox(mid - 14, core.grade, d - 6, mid + 14, core.grade + core.doorCellsH, d + 6);

  const mapper = makeGridMapperV32(core.g, core.grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const shellSpec = buildHouseShellSpecV32(cfg, core, mapper, core.glassSpecs);
  const glassPanes = cfg.enableGlass !== false ? materializeGlassPanesV32(core.glassSpecs, mapper) : undefined;
  const extraProps = typeof runtimeSpec.buildSurfaces === 'function' ? runtimeSpec.buildSurfaces(mapper) : {};
  const kineticNodes = (extraProps.kineticParts || []).map((k) => k.node);

  core.interiorMeta.shellSpec = shellSpec;

  return finalizeCivicHandleV32(
    id,
    core.g,
    ctx,
    cfg.vs,
    core.grade,
    {
      interiorMeta: core.interiorMeta,
      shellSpec,
      interiorMode: 'procedural',
      foundationMeta,
      groundOffsetY: 0,
      ...(glassPanes?.length ? { glassPanes } : {}),
      ...extraProps,
    },
    kineticNodes
  );
}
/* ============================================================================
 * 12 Town Civic Landmark Builders (`c1_civic_*`)
 * ========================================================================== */


// 1. Morningstar Stepped-Vault Royal Auction Hall (W01 P0 + G)
function buildAuctionHallV3(id, ctx) {
  const cfg = {
    vs: VS_CPLX,
    dims: [232, 224, 198],
    plan: [34, 202, 24, 162],
    plate: 100,
    rise: 28,
    hip: true,
    over: 5,
    halfTimber: false,
    wallLo: 0xa69882,
    wallHi: 0xcbc0ab,
    quoinLo: 0x877a66,
    woodHex: 0x5c3e2a,
    floorHex: 0x856042,
    roofHex: 0x3b4d63,
    metalHex: 0x4f5661,
    brassHex: 0xc89b43,
    glassTint: 0xd8c394,
    roomKind0: 'auction_hall',
    roomKind1: 'gallery',
  };
  return finishCivicHouseV32(id, ctx, cfg, ({ g, wall, stoneQuoin, plinthStone, cover, brass, mid, grade, glassSpecs }) => {
    // Flanking West (x=6..33) & East (x=203..225) 2F bullion treasury wings with contoured plinths
    for (const [wx0, wx1] of [[6, 33], [203, 225]]) {
      stampWingPlinthV32(g, wx0, 42, wx1, 144, grade, plinthStone, stoneQuoin);
      g.box(wx0, grade, 42, wx1, 84, 144, wall);
      g.clearBox(wx0 + 4, grade, 48, wx1 - 4, 80, 138);
      for (let i = 0; i <= 13; i += 1) {
        g.box(wx0 - 1, 85 + i, 40 + i, wx1 + 1, 86 + i, 146 - i, cover);
      }
      const isWest = wx0 < mid;
      cutThroughWindowV32(g, glassSpecs, {
        axis: 'x',
        wallOuter: isWest ? wx0 : wx1,
        inwardSign: isWest ? 1 : -1,
        centerU: 93,
        y0: grade + 18,
        halfU: 8,
        height: 16,
        frameFn: stoneQuoin,
        mullionFn: brass,
        tint: 0xd8c394,
      });
    }
    // Six-column cut-stone front portico colonnade (z=163..191) with contoured portico steps
    stampWingPlinthV32(g, 46, 163, 190, 191, grade, plinthStone, stoneQuoin);
    for (const cx of [52, 74, 94, 142, 162, 184]) {
      g.box(cx - 3, grade, 182, cx + 3, 86, 188, stoneQuoin);
      g.box(cx - 4, 84, 181, cx + 4, 87, 189, brass);
    }
    g.box(46, 88, 163, 190, 94, 191, stoneQuoin);
    for (let i = 0; i <= 18; i += 1) {
      g.box(48 + i * 2, 95 + i, 163, 188 - i * 2, 96 + i, 192, i % 6 === 0 ? brass : cover);
    }
    // Central stepped octagonal stone vault drum & gilded cupola reaching y = 221
    stampOctagonalDrum(g, mid, 93, 124, 174, 29, 4, wall, brass);
    // Cut real clerestory openings through the 4 cardinal drum faces + glassPanes!
    for (const sgn of [-1, 1]) {
      g.clearBox(mid - 6, 140, 93 + sgn * 24, mid + 6, 158, 93 + sgn * 30);
      g.box(mid, 140, 93 + sgn * 27, mid, 158, 93 + sgn * 27, brass);
      glassSpecs.push({
        axis: 'z',
        cellX: mid + 0.5,
        cellY: 149,
        cellZ: 93 + sgn * 25.8 + 0.5,
        wCells: 12,
        hCells: 18,
        tint: 0xe6cf9c,
      });
      g.clearBox(mid + sgn * 24, 140, 87, mid + sgn * 30, 158, 99);
      g.box(mid + sgn * 27, 140, 93, mid + sgn * 27, 158, 93, brass);
      glassSpecs.push({
        axis: 'x',
        cellX: mid + sgn * 25.8 + 0.5,
        cellY: 149,
        cellZ: 93.5,
        wCells: 12,
        hCells: 18,
        tint: 0xe6cf9c,
      });
    }
    stampOctagonalDome(g, mid, 93, 175, 30, 31, cover, brass, 221);
    return {};
  });
}

// 3. Three-Story Eaves Grand Banquet Tavern (W01 P1 + G + C)
function buildBanquetTavernV3(id, ctx) {
  const cfg = {
    vs: VS_CPLX,
    dims: [220, 214, 186],
    plan: [26, 194, 20, 150],
    plate: 102,
    rise: 30,
    hip: true,
    kick: 5,
    over: 6,
    halfTimber: true,
    wallLo: 0xb09e86,
    wallHi: 0xdfd0ba,
    woodHex: 0x633726,
    floorHex: 0x8a5c3c,
    roofHex: 0x344654,
    metalHex: 0x474e57,
    brassHex: 0xc9963e,
    glassTint: 0xe6be7e,
    roomKind0: 'tavern',
    roomKind1: 'banquet_gallery',
  };
  return finishCivicHouseV32(id, ctx, cfg, ({ g, stoneQuoin, plinthStone, oak, cover, brass, mid, grade, floor, glassSpecs }) => {
    // Wraparound 2F cantilevered exterior dining gallery & balustrade
    g.box(18, floor - 1, 12, 202, floor, 20, oak);
    g.box(18, floor - 1, 150, 202, floor, 158, oak);
    g.box(18, floor - 1, 12, 26, floor, 158, oak);
    g.box(194, floor - 1, 12, 202, floor, 158, oak);
    g.box(18, floor + 1, 12, 202, floor + 8, 13, oak);
    g.box(18, floor + 1, 157, mid - 20, floor + 8, 158, oak);
    g.box(mid + 20, floor + 1, 157, 202, floor + 8, 158, oak);

    // Twin West stone kitchen roast-hearth chimneys with contoured plinths
    for (const cz of [38, 92]) {
      stampWingPlinthV32(g, 4, cz, 25, cz + 18, grade, plinthStone, stoneQuoin);
      g.box(4, grade, cz, 25, 178, cz + 18, stoneQuoin);
      g.box(3, 175, cz - 1, 19, 180, cz + 19, brass);
    }

    // 3rd-story crowning banquet lantern belvedere with hollow interior & real cut-through windows!
    g.box(mid - 34, 114, 60, mid + 34, 174, 110, calmPlasterV32(0xe0d1bb));
    g.clearBox(mid - 29, 118, 65, mid + 29, 170, 105);
    for (const lx of [mid - 18, mid + 18]) {
      cutThroughWindowV32(g, glassSpecs, {
        axis: 'z',
        wallOuter: 110,
        inwardSign: -1,
        centerU: lx,
        y0: 138,
        halfU: 6,
        height: 16,
        frameFn: oak,
        mullionFn: brass,
        tint: 0xf2c87c,
      });
      cutThroughWindowV32(g, glassSpecs, {
        axis: 'z',
        wallOuter: 60,
        inwardSign: 1,
        centerU: lx,
        y0: 138,
        halfU: 6,
        height: 16,
        frameFn: oak,
        mullionFn: brass,
        tint: 0xf2c87c,
      });
    }
    for (let i = 0; i <= 26; i += 1) {
      const kick = i < 4 ? 3 - i : 0;
      g.box(mid - 40 + i - kick, 174 + i, 54 + i - kick, mid + 40 - i + kick, 176 + i, 116 - i + kick, cover);
    }
    g.box(mid - 4, 200, 82, mid + 4, 211, 88, brass);

    // Crimson-lacquer front welcome arch at z = 172..179 with contoured pier bases
    const lacquer = calmPlankV32(0x8c2d27);
    stampWingPlinthV32(g, mid - 33, 150, mid + 33, 179, grade, plinthStone, stoneQuoin);
    g.box(mid - 32, grade, 173, mid - 27, 78, 178, lacquer);
    g.box(mid + 27, grade, 173, mid + 32, 78, 178, lacquer);
    g.box(mid - 38, 76, 171, mid + 38, 84, 180, cover);
    g.box(mid - 34, 85, 173, mid + 34, 89, 178, brass);
    // Outrigger banner crossbars on 2F gallery corners
    g.box(44, floor + 24, 150, 58, floor + 26, 162, oak);
    g.box(162, floor + 24, 150, 176, floor + 26, 162, oak);

    return {
      buildSurfaces: (m) => ({
        clothParts: Object.freeze([
          Object.freeze({
            position: Object.freeze([m.toX(51), m.toY(floor + 6), m.toZ(162.5)]),
            size: Object.freeze([1.15, 2.85]),
            tint: 0x9c2b2b,
            pin: 'top',
            amplitude: 0.1,
            phase: 0.3,
          }),
          Object.freeze({
            position: Object.freeze([m.toX(169), m.toY(floor + 6), m.toZ(162.5)]),
            size: Object.freeze([1.15, 2.85]),
            tint: 0xb8732a,
            pin: 'top',
            amplitude: 0.1,
            phase: 1.7,
          }),
        ]),
      }),
    };
  });
}

// 4. Greyharbor Gantry Drydock Shipyard (W01 P1 + K)
function buildGantryDrydockV3(id, ctx) {
  const cfg = {
    vs: VS_CPLX,
    dims: [248, 196, 212],
    plan: [122, 240, 24, 182],
    plate: 98,
    rise: 28,
    hip: false,
    over: 5,
    halfTimber: true,
    wallLo: 0x5c6470,
    wallHi: 0xc9c2b4,
    woodHex: 0x523928,
    floorHex: 0x7a573d,
    roofHex: 0x3b4856,
    metalHex: 0x454d57,
    brassHex: 0xb88b3e,
    enableGlass: false, // Workshop open louvered bays; keep draw calls <= 3 with gantry_hoist!
    roomKind0: 'shipwright_workshop',
    roomKind1: 'sail_loft',
  };
  return finishCivicHouseV32(id, ctx, cfg, ({ g, stoneQuoin, plinthStone, oak, plank, metal, brass, grade }) => {
    // Contoured drydock masonry basin & slipway floor (x = 8..121, z = 22..184)
    stampWingPlinthV32(g, 8, 22, 121, 184, grade, plinthStone, stoneQuoin);
    g.box(8, grade, 22, 22, 54, 184, stoneQuoin);
    g.box(23, grade, 22, 118, grade + 4, 184, calmAshlarV32(0x4b535e, 0x5c6572));

    // Timber ship keel, stempost, sternpost & curved oak hull ribs under construction (x = 68)
    g.box(65, grade + 5, 38, 71, grade + 14, 168, oak);
    g.box(66, grade + 15, 162, 70, grade + 46, 174, oak);
    g.box(66, grade + 15, 34, 70, grade + 40, 44, oak);
    for (let rz = 52; rz <= 154; rz += 16) {
      const span = Math.max(8, 26 - Math.round(Math.abs(rz - 103) * 0.26));
      g.box(68 - span, grade + 12, rz, 68 + span, grade + 16, rz + 3, plank);
      g.box(68 - span - 2, grade + 16, rz, 68 - span + 1, grade + 38, rz + 3, plank);
      g.box(68 + span - 1, grade + 16, rz, 68 + span + 2, grade + 38, rz + 3, plank);
    }

    // Twin towering heavy-timber gantry frames spanning drydock (peaking at y = 194)
    for (const gz of [66, 142]) {
      g.box(10, 54, gz - 4, 20, 178, gz + 4, oak);
      g.box(110, grade, gz - 4, 120, 178, gz + 4, oak);
      g.box(8, 174, gz - 5, 122, 184, gz + 5, oak);
      g.box(12, 185, gz - 3, 118, 188, gz + 3, metal, 'metal_voxel');
    }
    g.box(62, 184, 60, 74, 194, 148, oak);

    // K: Dedicated named kinetic submesh 'gantry_hoist' — slewing jib crane mast, boom, chain & brass hook block!
    // Pivots around vertical mast axis at (x = 104, z = 104) smoothly over the slipway keel without clipping gantry posts.
    // Vertical slewing mast anchored directly beneath longitudinal tie-beam (x=62..74, y=184) + cantilevered jib arm & tackle!
    g.box(65, 148, 101, 71, 184, 107, brass, 'gantry_hoist');
    g.box(38, 152, 102, 71, 158, 106, oak, 'gantry_hoist');
    strand(g, [[42, 157, 104], [67, 178, 104]], metal, 1.5, 'gantry_hoist');
    g.box(41, 100, 103, 45, 152, 105, metal, 'gantry_hoist');
    g.box(38, 90, 100, 48, 100, 108, brass, 'gantry_hoist');

    return {
      buildSurfaces: (m) => ({
        kineticParts: Object.freeze([
          Object.freeze({
            node: 'gantry_hoist',
            mode: 'actuator',
            axis: Object.freeze([0, 1, 0]),
            pivot: Object.freeze([m.toX(68), m.toY(166), m.toZ(104)]),
            amplitude: 0.48,
            speed: 1.8,
          }),
        ]),
      }),
    };
  });
}

// 5. Starfall Brass Orrery Alchemical Spire (W01 P1 + G)
function buildOrrerySpireV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [174, 255, 154],
    plan: [16, 146, 18, 130],
    plate: 108,
    rise: 28,
    hip: true,
    over: 5,
    halfTimber: false,
    wallLo: 0x3f4659,
    wallHi: 0x67708a,
    woodHex: 0x4d3629,
    floorHex: 0x6e503b,
    roofHex: 0x2c364d,
    metalHex: 0x525a6b,
    brassHex: 0xc99f49,
    glassTint: 0x7fd6f5,
    roomKind0: 'alchemy_hall',
    roomKind1: 'astrolabe_study',
  };
  return finishCivicHouseV32(id, ctx, cfg, ({ g, wall, stoneQuoin, plinthStone, cover, brass, mid, grade, glassSpecs }) => {
    // East copper retort condenser wing with contoured plinth
    stampWingPlinthV32(g, 147, 32, 169, 114, grade, plinthStone, stoneQuoin);
    g.box(147, grade, 32, 169, 86, 114, wall);
    g.clearBox(151, grade, 38, 165, 82, 108);
    for (let i = 0; i <= 14; i += 1) {
      g.box(147, 87 + i, 30 + i, 170, 88 + i, 116 - i, cover);
    }
    g.box(163, grade, 36, 169, 146, 42, brass);

    // Towering octagonal observatory spire rising from roof center (y = 126..203)
    stampOctagonalDrum(g, mid, 74, 126, 203, 24, 4, wall, brass);
    // Cut real observatory lancet windows through the octagonal drum + thin glassPanes!
    for (const wy of [144, 174]) {
      for (const sgn of [-1, 1]) {
        g.clearBox(mid - 4, wy, 74 + sgn * 19, mid + 4, wy + 14, 74 + sgn * 25);
        g.box(mid, wy, 74 + sgn * 22, mid, wy + 14, 74 + sgn * 22, brass);
        glassSpecs.push({
          axis: 'z',
          cellX: mid + 0.5,
          cellY: wy + 7,
          cellZ: 74 + sgn * 21.2 + 0.5,
          wCells: 9,
          hCells: 14,
          tint: 0x82e0ff,
        });
        g.clearBox(mid + sgn * 19, wy, 70, mid + sgn * 25, wy + 14, 78);
        g.box(mid + sgn * 22, wy, 74, mid + sgn * 22, wy + 14, 74, brass);
        glassSpecs.push({
          axis: 'x',
          cellX: mid + sgn * 21.2 + 0.5,
          cellY: wy + 7,
          cellZ: 74.5,
          wCells: 9,
          hCells: 14,
          tint: 0x82e0ff,
        });
      }
    }
    stampOctagonalDrum(g, mid, 74, 204, 207, 26, 0, brass);
    // Giant orthogonal stepped brass armillary orrery & glowing astral core (y = 208..254)
    g.box(mid - 2, 208, 72, mid + 2, 254, 76, brass);
    g.box(mid - 21, 227, 72, mid + 21, 231, 76, brass);
    g.box(mid - 2, 227, 53, mid + 2, 231, 95, brass);
    for (let i = 0; i <= 18; i += 1) {
      const r = Math.round(Math.sqrt(Math.max(1, 324 - i * i)));
      g.box(mid - r, 229 + i, 73, mid - r + 2, 230 + i, 75, brass);
      g.box(mid + r - 2, 229 + i, 73, mid + r, 230 + i, 75, brass);
      g.box(mid - r, 229 - i, 73, mid - r + 2, 230 - i, 75, brass);
      g.box(mid + r - 2, 229 - i, 73, mid + r, 230 - i, 75, brass);
      g.box(mid - 1, 229 + i, 74 - r, mid + 1, 230 + i, 74 - r + 2, brass);
      g.box(mid - 1, 229 + i, 74 + r - 2, mid + 1, 230 + i, 74 + r, brass);
    }
    g.box(mid - 5, 225, 69, mid + 5, 234, 79, 0x8cf4ff, 'emissive_lamp');
    return {};
  });
}

// 6. Adventurers Guild Plate Grand Headquarters (W01 P1 + G + C)
function buildAdventurerGuildHqV3(id, ctx) {
  const cfg = {
    vs: VS_CPLX,
    dims: [238, 208, 178],
    plan: [24, 192, 20, 146],
    plate: 100,
    rise: 32,
    hip: false,
    over: 5,
    halfTimber: true,
    wallLo: 0x8f8270,
    wallHi: 0xd8cbb6,
    woodHex: 0x573a27,
    floorHex: 0x7f583c,
    roofHex: 0x3b4d5e,
    metalHex: 0x4c545e,
    brassHex: 0xc99b42,
    glassTint: 0xe3c78c,
    roomKind0: 'guild_hall',
    roomKind1: 'briefing_gallery',
  };
  return finishCivicHouseV32(id, ctx, cfg, ({ g, stoneQuoin, plinthStone, oak, cover, brass, mid, grade }) => {
    // West magic-stone appraisal annex with contoured plinth
    stampWingPlinthV32(g, 4, 36, 23, 126, grade, plinthStone, stoneQuoin);
    g.box(4, grade, 36, 23, 78, 126, stoneQuoin);
    g.clearBox(8, grade, 42, 19, 74, 120);
    for (let i = 0; i <= 12; i += 1) {
      g.box(3, 79 + i, 34 + i, 23, 80 + i, 128 - i, cover);
    }

    // Towering Southeast octagonal watch-belfry turret (cx = 212, cz = 138, peaking at y = 205)
    stampWingPlinthV32(g, 191, 117, 233, 159, grade, plinthStone, stoneQuoin);
    g.box(193, grade, 118, 212, 102, 146, stoneQuoin);
    stampOctagonalDrum(g, 212, 138, grade, 162, 21, 4, stoneQuoin, brass);
    stampOctagonalDome(g, 212, 138, 163, 22, 28, cover, brass, 205);

    // Asymmetric forecourt elements (left: roofed quest bounty board; right: stone guild milestone lantern!)
    stampWingPlinthV32(g, 42, 146, 66, 166, grade, plinthStone, stoneQuoin);
    g.box(44, grade, 160, 46, 40, 162, oak);
    g.box(60, grade, 160, 62, 40, 162, oak);
    g.box(46, grade + 8, 161, 60, 36, 162, oak);
    g.box(48, grade + 11, 162, 58, 34, 163, calmPlasterV32(0xead8b1));
    g.box(42, 40, 157, 64, 44, 165, cover);

    stampWingPlinthV32(g, 156, 146, 168, 167, grade, plinthStone, stoneQuoin);
    g.box(159, grade, 160, 165, 34, 164, stoneQuoin);
    g.box(160, 35, 161, 164, 42, 163, 0xffcf75, 'emissive_lamp');
    g.box(158, 43, 159, 166, 46, 165, brass);

    // Guild shield emblem & horizontal banner outrigger bars flanking portal
    g.box(mid - 7, 62, 147, mid + 7, 78, 149, brass);
    g.box(mid - 34, 82, 146, mid - 22, 84, 151, oak);
    g.box(mid + 22, 82, 146, mid + 34, 84, 151, oak);

    return {
      buildSurfaces: (m) => ({
        clothParts: Object.freeze([
          Object.freeze({
            position: Object.freeze([m.toX(mid - 28), m.toY(62), m.toZ(150.5)]),
            size: Object.freeze([1.15, 3.1]),
            tint: 0x264c7d,
            pin: 'top',
            amplitude: 0.1,
            phase: 0.2,
          }),
          Object.freeze({
            position: Object.freeze([m.toX(mid + 28), m.toY(62), m.toZ(150.5)]),
            size: Object.freeze([1.15, 3.1]),
            tint: 0xc28a2e,
            pin: 'top',
            amplitude: 0.1,
            phase: 1.4,
          }),
        ]),
      }),
    };
  });
}

// 7. Dawncrown Twin-Belfry Grand Sanctuary (W01 P0 + M双塔圣殿 + G + C, Screenshot #01 REWORK!)
function buildTwinBelfrySanctuaryV3(id, ctx) {
  const cfg = {
    vs: VS_CPLX,
    dims: [226, 248, 208],
    plan: [38, 188, 28, 174],
    plate: 104,
    rise: 38,
    hip: false,
    over: 5,
    halfTimber: false,
    wallLo: 0xc8c0b0,
    wallHi: 0xcfc6b6,
    quoinLo: 0x888070,
    quoinHi: 0x8f8777,
    woodHex: 0x593d2b,
    floorHex: 0x856347,
    roofHex: 0x354a61,
    metalHex: 0x4d5561,
    brassHex: 0xd1a447,
    glassTint: 0x8ec5e6,
    roomKind0: 'sanctuary_nave',
    roomKind1: 'clerestory_gallery',
  };
  return finishCivicHouseV32(id, ctx, cfg, ({ g, wall, stoneQuoin, plinthStone, cover, brass, mid, grade, floor, glassSpecs }) => {
    // 1. Rear semi-octagonal sanctuary apse with contoured plinth (z = 4..27, NO square apron!)
    stampOctagonalDrum(g, mid, 26, 0, grade - 1, 25, 0, plinthStone, stoneQuoin);
    stampOctagonalDrum(g, mid, 26, grade, 106, 24, 4, wall, brass);
    // Open internal apse half-drum into the sanctuary nave while keeping 2F floor slab continuous
    g.clearBox(mid - 26, grade, 33, mid + 26, floor - 3, 52);
    g.clearBox(mid - 26, floor + 1, 33, mid + 26, 102, 52);
    g.clearBox(mid - 13, grade, 14, mid + 13, floor - 3, 33);
    stampOctagonalDome(g, mid, 26, 107, 25, 21, cover, brass, 138);

    // 2. Three pairs of Gothic flying buttresses on West & East with individual pier plinths + cut clerestory lancets between bays!
    for (const bz of [56, 96, 136]) {
      stampWingPlinthV32(g, 8, bz - 1, 38, bz + 9, grade, plinthStone, stoneQuoin);
      stampWingPlinthV32(g, 188, bz - 1, 218, bz + 9, grade, plinthStone, stoneQuoin);
      g.box(8, grade, bz, 18, 100, bz + 8, stoneQuoin);
      g.box(208, grade, bz, 218, 100, bz + 8, stoneQuoin);
      g.box(10, 101, bz + 2, 16, 110, bz + 6, brass);
      g.box(210, 101, bz + 2, 216, 110, bz + 6, brass);
      strand(g, [[17, 82, bz + 4], [39, 98, bz + 4]], stoneQuoin, 2.5);
      strand(g, [[209, 82, bz + 4], [187, 98, bz + 4]], stoneQuoin, 2.5);
    }
    for (const wz of [78, 118]) {
      cutThroughWindowV32(g, glassSpecs, {
        axis: 'x',
        wallOuter: 38,
        inwardSign: 1,
        centerU: wz,
        y0: floor + 12,
        halfU: 6,
        height: 20,
        frameFn: stoneQuoin,
        mullionFn: brass,
        tint: 0x93c5fd,
      });
      cutThroughWindowV32(g, glassSpecs, {
        axis: 'x',
        wallOuter: 188,
        inwardSign: -1,
        centerU: wz,
        y0: floor + 12,
        halfU: 6,
        height: 20,
        frameFn: stoneQuoin,
        mullionFn: brass,
        tint: 0x93c5fd,
      });
    }

    // 3. Screenshot #01 FIX: Real cut-through Gothic Rose Window above main portal (y = 64..92, z = 174)
    //    Zero yellow emissive_glass ellipsoid! True circular through-wall void + 3D stone wheel-tracery + recessed stained-glass pane!
    cutGothicRoseWindowV32(g, glassSpecs, {
      cx: mid,
      cy: 79,
      wallZ: 174,
      radius: 12,
      ringFn: brass,
      traceryFn: stoneQuoin,
      tint: 0xd9a85b,
    });

    // 4. Twin 4-story front belfry towers with contoured stone plinths, hollow cores (huge vertex reduction!),
    //    open belfry arches, bronze bells, banner corbels & soaring octagonal spires reaching y = 246!
    for (const [idx, tx0] of [[0, 22], [1, 162]]) {
      const tx1 = tx0 + 42;
      const tcx = tx0 + 21;
      const tcz = 186;
      stampWingPlinthV32(g, tx0 - 1, 167, tx1 + 1, 205, grade, plinthStone, stoneQuoin);
      g.box(tx0, grade, 168, tx1, 186, 204, wall);
      // Hollow tower shaft strictly forward of z = 176 so main nave wall z = 174 keeps 100% solid eave closure!
      g.clearBox(tx0 + 5, grade + 2, 176, tx1 - 5, 182, 199);
      // Open 4-way belfry bell-chamber arches (y = 148..176)
      g.clearBox(tx0 + 7, 148, 167, tx1 - 7, 176, 205);
      g.clearBox(tx0 - 1, 148, 176, tx1 + 1, 176, 197);
      // West tower houses the great Bourdon bell; East tower houses twin carillon bells
      if (idx === 0) {
        g.box(tcx - 1, 172, tcz - 1, tcx + 1, 182, tcz + 1, brass);
        turnSpire(g, tcx, tcz, [[156, 7.5], [164, 5.5], [172, 2.8]], brass);
      } else {
        for (const bx of [tcx - 6, tcx + 6]) {
          g.box(bx - 1, 173, tcz - 1, bx + 1, 182, tcz + 1, brass);
          turnSpire(g, bx, tcz, [[160, 4.8], [167, 3.6], [173, 2.0]], brass);
        }
      }
      // Brass banner outrigger bar on front belfry tower face (y = 114, z = 204..207)
      g.box(tcx - 9, 114, 204, tcx + 9, 116, 207, brass);
      stampOctagonalDome(g, tcx, tcz, 187, 21, 44, cover, brass, 246);
      g.clearBox(tcx - 6, 189, tcz - 6, tcx + 6, 204, tcz + 6);
    }

    return {
      buildSurfaces: (m) => ({
        clothParts: Object.freeze([
          Object.freeze({
            position: Object.freeze([m.toX(43), m.toY(86), m.toZ(207.2)]),
            size: Object.freeze([1.3, 4.2]),
            tint: 0x992638,
            pin: 'top',
            amplitude: 0.11,
            phase: 0.0,
          }),
          Object.freeze({
            position: Object.freeze([m.toX(183), m.toY(86), m.toZ(207.2)]),
            size: Object.freeze([1.3, 4.2]),
            tint: 0xc89636,
            pin: 'top',
            amplitude: 0.11,
            phase: 1.57,
          }),
        ]),
      }),
    };
  });
}

/* ============================================================================
 * M双塔圣殿: Modular Instanced Monument Slice (08_MONUMENTAL_STRUCTURES_AND_LANDMARKS)
 * Shares instanced Gothic nave-buttress bays & twin belfry towers across 3 aligned
 * micro-voxel LODs (same local origin & outer envelope) with independent interior lifetime.
 * ========================================================================== */

function voxelGridToCenteredGeometry(g, yShiftM = 0) {
  const buf = g.meshWithBakedAO().buffers[0];
  const pos = new Float32Array(buf.positions);
  if (yShiftM !== 0) {
    for (let i = 1; i < pos.length; i += 3) pos[i] += yShiftM;
  }
  const geo = copyVoxelGeometry({
    positions: pos,
    normals: buf.normals,
    colors: buf.colors,
    indices: buf.indices,
  });
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

function buildSanctuaryBayModuleLod(lod) {
  // Exact 16.0m (X) x 14.0m (Y) x 6.0m (Z) Gothic nave bay with flying buttresses & clerestory openings!
  const vs = [0.25, 0.5, 1.0][lod];
  const W = Math.round(16 / vs);
  const H = Math.round(14 / vs);
  const D = Math.round(6 / vs);
  const g = grid(W, H, D, vs);
  const stone = calmAshlarV32(0x9c9282, 0xcfc5b4);
  const quoin = calmAshlarV32(0x7d7466, 0xb5aa98);
  const slate = calmRoofV32(0x354a61);
  const brass = calmMetalV32(0xd1a447);

  const S = (m) => Math.max(0, Math.min(255, Math.round(m / vs)));
  const xL = S(3.0);
  const xR = W - 1 - S(3.0);
  const yWall = S(9.0);

  // Side nave walls (leaving central 9.0m nave aisle completely walkable and open along Z!)
  const wThick = Math.max(1, S(0.75));
  g.box(xL, 0, 0, xL + wThick - 1, yWall, D - 1, stone);
  g.box(xR - wThick + 1, 0, 0, xR, yWall, D - 1, stone);

  // Cut through-wall clerestory window opening in the middle of each bay (LOD0 & LOD1 preserve mullions)
  if (D >= 4) {
    const z0 = Math.max(1, Math.floor(D * 0.28));
    const z1 = Math.min(D - 2, Math.ceil(D * 0.72));
    const wy0 = S(4.0);
    const wy1 = Math.min(yWall - 1, S(7.5));
    if (z1 >= z0 && wy1 >= wy0) {
      g.clearBox(xL, wy0, z0, xL + wThick - 1, wy1, z1);
      g.clearBox(xR - wThick + 1, wy0, z0, xR, wy1, z1);
      if (lod === 0 && z1 - z0 >= 4) {
        const zm = Math.floor((z0 + z1) / 2);
        g.box(xL, wy0, zm, xL, wy1, zm, brass);
        g.box(xR, wy0, zm, xR, wy1, zm, brass);
      }
    }
  }

  // Outer flying buttress piers pinning exact 16.0m X envelope across all 3 LODs
  const bz1 = Math.min(D - 1, Math.max(0, S(1.5) - 1));
  g.box(0, 0, 0, Math.max(0, S(1.25) - 1), S(8.5), bz1, quoin);
  g.box(W - Math.max(1, S(1.25)), 0, 0, W - 1, S(8.5), bz1, quoin);
  g.box(0, S(6.5), 0, xL, Math.min(yWall, S(7.5)), Math.min(D - 1, Math.max(0, S(1.0) - 1)), quoin);
  g.box(xR, S(6.5), 0, W - 1, Math.min(yWall, S(7.5)), Math.min(D - 1, Math.max(0, S(1.0) - 1)), quoin);

  // Pitched Gothic vault roof peaking at exact 14.0m across all 3 LODs (hollow underneath!)
  const roofSteps = Math.max(2, H - 1 - yWall);
  for (let i = 0; i <= roofSteps; i += 1) {
    const t = i / roofSteps;
    const inset = Math.round(((xR - xL) * 0.5) * t);
    const y = Math.min(H - 1, yWall + i);
    const xl = xL + inset;
    const xr = xR - inset;
    g.box(xl, y, 0, Math.min(xr, xl + wThick), y, D - 1, i === roofSteps ? brass : slate);
    g.box(Math.max(xl, xr - wThick), y, 0, xr, y, D - 1, i === roofSteps ? brass : slate);
  }
  return { geometry: voxelGridToCenteredGeometry(g, 0), channel: 'opaque_voxel' };
}

function buildSanctuaryTowerModuleLod(lod) {
  // Exact 5.0m x 22.0m x 5.0m Twin Belfry Tower module across all 3 LODs
  const vs = [0.25, 0.5, 1.0][lod];
  const W = Math.round(5 / vs);
  const H = Math.round(22 / vs);
  const D = Math.round(5 / vs);
  const g = grid(W, H, D, vs);
  const stone = calmAshlarV32(0x9c9282, 0xcfc5b4);
  const slate = calmRoofV32(0x354a61);
  const brass = calmMetalV32(0xd1a447);
  const S = (m) => Math.max(0, Math.min(255, Math.round(m / vs)));

  const yShaft = S(15.0);
  g.box(0, 0, 0, W - 1, yShaft, D - 1, stone);
  if (W >= 6) {
    g.clearBox(1, 1, 1, W - 2, yShaft - 1, D - 2);
    // Open belfry arches near top of shaft
    const arch0 = S(11.0);
    const arch1 = S(14.0);
    g.clearBox(2, arch0, 0, W - 3, arch1, D - 1);
    g.clearBox(0, arch0, 2, W - 1, arch1, D - 3);
    if (lod < 2) {
      const cx = Math.floor(W / 2);
      const cz = Math.floor(D / 2);
      g.box(cx, S(12.5), cz, cx, yShaft, cz, brass);
    }
  }
  const spireH = Math.max(2, H - 1 - yShaft);
  for (let i = 0; i <= spireH; i += 1) {
    const inset = Math.min(Math.floor((W - 1) / 2), Math.floor((i / spireH) * (W * 0.45)));
    const y = Math.min(H - 1, yShaft + i);
    g.box(inset, y, inset, W - 1 - inset, y, D - 1 - inset, i >= spireH - 1 ? brass : slate);
  }
  return { geometry: voxelGridToCenteredGeometry(g, 0), channel: 'opaque_voxel' };
}

function buildSanctuaryPortalModuleLod(lod) {
  // Exact 10.0m x 14.0m x 3.0m Ceremonial Rose-Window Portal Narthex with unobstructed 4.0m x 4.5m archway!
  const vs = [0.25, 0.5, 1.0][lod];
  const W = Math.round(10 / vs);
  const H = Math.round(14 / vs);
  const D = Math.round(3 / vs);
  const g = grid(W, H, D, vs);
  const stone = calmAshlarV32(0x9c9282, 0xcfc5b4);
  const slate = calmRoofV32(0x354a61);
  const brass = calmMetalV32(0xd1a447);
  const S = (m) => Math.max(0, Math.min(255, Math.round(m / vs)));

  const yGable = S(9.5);
  g.box(0, 0, 0, W - 1, yGable, D - 1, stone);
  // Walkable ceremonial portal arch (4.0m wide x 4.5m tall — open at ALL 3 LODs!)
  const mid = Math.floor(W / 2);
  const doorHW = Math.max(1, S(2.0));
  g.clearBox(mid - doorHW, 0, 0, mid + doorHW - 1, S(4.5), D - 1);
  // Cut-through rose window opening above portal
  if (W >= 10) {
    const ry0 = S(5.8);
    const ry1 = S(8.6);
    const rx = Math.max(1, S(1.4));
    g.clearBox(mid - rx, ry0, 0, mid + rx - 1, ry1, D - 1);
    if (lod === 0) {
      const cy = Math.floor((ry0 + ry1) / 2);
      g.box(mid, ry0, 1, mid, ry1, 1, brass);
      g.box(mid - rx, cy, 1, mid + rx - 1, cy, 1, brass);
    }
  }
  const gableSteps = Math.max(2, H - 1 - yGable);
  for (let i = 0; i <= gableSteps; i += 1) {
    const inset = Math.min(mid - 1, Math.round((i / gableSteps) * (W * 0.45)));
    g.box(inset, Math.min(H - 1, yGable + i), 0, W - 1 - inset, Math.min(H - 1, yGable + i), D - 1, i === gableSteps ? brass : slate);
  }
  return { geometry: voxelGridToCenteredGeometry(g, 0), channel: 'opaque_voxel' };
}

export const TWIN_BELFRY_SANCTUARY_MONUMENT_SPEC = Object.freeze({
  id: 'c1_civic_dawn_crown_twin_belfry_sanctuary_monument',
  entrance: Object.freeze([0, 0, 10.5]),
  bays: Object.freeze([
    Object.freeze({ module: 'nave_buttress_bay', position: Object.freeze([0, 0, 6]), count: 4, step: Object.freeze([0, 0, -6]) }),
    Object.freeze({ module: 'belfry_tower', position: Object.freeze([-7.5, 0, 10.5]), count: 2, step: Object.freeze([15.0, 0, 0]) }),
    Object.freeze({ module: 'rose_portal_narthex', position: Object.freeze([0, 0, 10.5]) }),
    Object.freeze({ module: 'rose_portal_narthex', position: Object.freeze([0, 0, -13.5]), yaw: Math.PI }),
  ]),
  surfaces: Object.freeze({
    glassPanes: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 7.2, 10.52]), size: Object.freeze([2.6, 2.6]), tint: 0xd9a85b }),
      Object.freeze({ position: Object.freeze([-4.65, 5.75, 6]), size: Object.freeze([2.4, 3.2]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0x93c5fd }),
      Object.freeze({ position: Object.freeze([4.65, 5.75, 6]), size: Object.freeze([2.4, 3.2]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0x93c5fd }),
      Object.freeze({ position: Object.freeze([-4.65, 5.75, 0]), size: Object.freeze([2.4, 3.2]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0x93c5fd }),
      Object.freeze({ position: Object.freeze([4.65, 5.75, 0]), size: Object.freeze([2.4, 3.2]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0x93c5fd }),
      Object.freeze({ position: Object.freeze([-4.65, 5.75, -6]), size: Object.freeze([2.4, 3.2]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0x93c5fd }),
      Object.freeze({ position: Object.freeze([4.65, 5.75, -6]), size: Object.freeze([2.4, 3.2]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), tint: 0x93c5fd }),
    ]),
    clothParts: Object.freeze([
      Object.freeze({ position: Object.freeze([-7.5, 8.2, 13.22]), size: Object.freeze([1.4, 4.8]), tint: 0x992638, pin: 'top', amplitude: 0.12, phase: 0 }),
      Object.freeze({ position: Object.freeze([7.5, 8.2, 13.22]), size: Object.freeze([1.4, 4.8]), tint: 0xc89636, pin: 'top', amplitude: 0.12, phase: 1.57 }),
    ]),
  }),
});

export function buildTwinBelfrySanctuaryMonumentSlice({ driver, budget, createInterior }) {
  const library = new Map([
    ['nave_buttress_bay', [0, 1, 2].map(buildSanctuaryBayModuleLod)],
    ['belfry_tower', [0, 1, 2].map(buildSanctuaryTowerModuleLod)],
    ['rose_portal_narthex', [0, 1, 2].map(buildSanctuaryPortalModuleLod)],
  ]);
  const monument = assembleMonument(TWIN_BELFRY_SANCTUARY_MONUMENT_SPEC, library, {
    driver,
    budget,
    createInterior,
  });
  let disposed = false;
  return {
    ...monument,
    spec: TWIN_BELFRY_SANCTUARY_MONUMENT_SPEC,
    dispose() {
      if (disposed) return;
      disposed = true;
      monument.dispose();
      for (const lods of library.values()) {
        for (const l of lods) l.geometry.dispose();
      }
    },
  };
}

/* ============================================================================
 * W07 Carbon-03 V3.2 Helpers & 6 Town Civic Landmarks (c1_civic_*, grade=16)
 * Preserves exact FixedHubSitePlans.js X/Z footprints while adding -1.0m slope
 * foundations, procedural 2-story shells, sealed vestibule/attic budgets, and
 * 4-facade physical 3D relief (+Z, -Z, -X, +X).
 * ========================================================================== */

function calmAshlarW07(loHex, hiHex, lodLevel = 0) {
  if (lodLevel >= 1) {
    const cLo = loHex & 0xf8f8f8;
    const cHi = hiHex & 0xf8f8f8;
    return (_x, y, _z) => ((((y / 24) | 0) & 1) ? cHi : cLo);
  }
  return calmAshlarV32(loHex, hiHex);
}

function calmPlasterW07(baseHex, lodLevel = 0) {
  if (lodLevel >= 1) {
    const c0 = baseHex & 0xf8f8f8;
    return () => c0;
  }
  return calmPlasterV32(baseHex);
}

function calmPlankW07(baseHex, lodLevel = 0) {
  if (lodLevel >= 1) {
    const c0 = baseHex & 0xf8f8f8;
    return () => c0;
  }
  return calmPlankV32(baseHex);
}

function calmRoofW07(baseHex, lodLevel = 0) {
  if (lodLevel >= 1) {
    const c0 = baseHex & 0xf8f8f8;
    return () => c0;
  }
  return calmRoofV32(baseHex);
}

function calmMetalW07(baseHex, lodLevel = 0) {
  if (lodLevel >= 1) {
    const c0 = baseHex & 0xf8f8f8;
    return () => c0;
  }
  return calmMetalV32(baseHex);
}

function calmStripedAwningW07(hexA, hexB, lodLevel = 0) {
  const fnA = calmRoofW07(hexA, lodLevel);
  const fnB = calmPlasterW07(hexB, lodLevel);
  return (x, y, z) => ((((x / 6) | 0) & 1) ? fnA(x, y, z) : fnB(x, y, z));
}

function stampExactEnvelopePlinthW07(g, x0, x1, z0, z1, grade, plinthFn, cobbleFn, trimFn) {
  g.box(0, 0, 0, g.dimX - 1, grade - 2, g.dimZ - 1, plinthFn);
  g.box(2, grade - 3, 2, g.dimX - 3, grade - 1, g.dimZ - 3, trimFn);
  g.box(x0, grade - 2, z0, x1, grade - 1, z1, cobbleFn);
  for (const cx of [0, g.dimX - 6]) {
    for (const cz of [0, g.dimZ - 6]) {
      g.box(cx, 0, cz, cx + 5, grade - 1, cz + 5, trimFn);
    }
  }
}

function lockSolidCalmRoofW07(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 5 }) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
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
  const zMin = Math.max(0, z0 - over);
  const zMax = Math.min(g.dimZ - 1, z1 + over);
  const xMin = Math.max(0, x0 - over);
  const xMax = Math.min(g.dimX - 1, x1 + over);
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const h = Math.min(g.dimY - 1, at(x, z));
      const low = Math.max(0, Math.min(h - 2, at(x - 1, z), at(x, z - 1)));
      const inside = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inside && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        const yA = Math.min(plate, low);
        const yB = Math.max(plate, low);
        for (let y = yA; y <= yB; y += 1) {
          g.set(x, y, z, wall(x, y, z));
        }
        (g.roofSeams ??= []).push([x, z, plate, h]);
      } else if (inside) {
        for (let y = plate + 1; y < low; y += 1) {
          g.set(x, y, z, wall(x, y, z));
        }
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, cover(x, y, z));
      }
    }
  }
}

function stampWindowRevealW07(g, windowRecords, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 6,
  height = 14,
  frameFn,
  mullionFn,
  paneFn,
  shutterFn = null,
}) {
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const recessA = Math.min(wallOuter, wallOuter + inwardSign * 1);
  const recessB = Math.max(wallOuter, wallOuter + inwardSign * 1);
  const panePlane = wallOuter + inwardSign * 2;
  const mullionPlane = wallOuter + inwardSign * 1;
  const out1 = Math.max(0, Math.min((axis === 'z' ? g.dimZ : g.dimX) - 1, wallOuter - inwardSign * 1));
  const out2 = Math.max(0, Math.min((axis === 'z' ? g.dimZ : g.dimX) - 1, wallOuter - inwardSign * 2));

  if (axis === 'z') {
    g.clearBox(u0, y0, recessA, u1, y1, recessB);
    g.box(u0, y0, panePlane, u1, y1, panePlane, paneFn);
    g.box(u0 - 2, y0 - 2, Math.min(out2, wallOuter), u1 + 2, y0 - 1, Math.max(out2, wallOuter), frameFn);
    g.box(u0 - 2, y1 + 1, Math.min(out2, wallOuter), u1 + 2, y1 + 3, Math.max(out2, wallOuter), frameFn);
    g.box(u0 - 2, y0, Math.min(out1, wallOuter), u0 - 1, y1, Math.max(out1, wallOuter), shutterFn || frameFn);
    g.box(u1 + 1, y0, Math.min(out1, wallOuter), u1 + 2, y1, Math.max(out1, wallOuter), shutterFn || frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y1, mullionPlane, mullionFn);
    g.box(u0, y0 + Math.floor(height * 0.55), mullionPlane, u1, y0 + Math.floor(height * 0.55), mullionPlane, mullionFn);
    if (windowRecords) {
      windowRecords.push({
        axis: 'z',
        cellX: centerU + 0.5,
        cellY: y0 + height * 0.5,
        cellZ: wallOuter + 0.5,
        wCells: u1 - u0 + 1,
        hCells: height,
      });
    }
  } else {
    g.clearBox(recessA, y0, u0, recessB, y1, u1);
    g.box(panePlane, y0, u0, panePlane, y1, u1, paneFn);
    g.box(Math.min(out2, wallOuter), y0 - 2, u0 - 2, Math.max(out2, wallOuter), y0 - 1, u1 + 2, frameFn);
    g.box(Math.min(out2, wallOuter), y1 + 1, u0 - 2, Math.max(out2, wallOuter), y1 + 3, u1 + 2, frameFn);
    g.box(Math.min(out1, wallOuter), y0, u0 - 2, Math.max(out1, wallOuter), y1, u0 - 1, shutterFn || frameFn);
    g.box(Math.min(out1, wallOuter), y0, u1 + 1, Math.max(out1, wallOuter), y1, u1 + 2, shutterFn || frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y1, centerU, mullionFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.55), u0, mullionPlane, y0 + Math.floor(height * 0.55), u1, mullionFn);
    if (windowRecords) {
      windowRecords.push({
        axis: 'x',
        cellX: wallOuter + 0.5,
        cellY: y0 + height * 0.5,
        cellZ: centerU + 0.5,
        wCells: u1 - u0 + 1,
        hCells: height,
      });
    }
  }
}

function stampRearPosternAndFlueW07(g, { cx, wallZ, grade, floor, plate, frameFn, doorFn, metalFn, roofCapFn }) {
  g.clearBox(cx - 7, grade, wallZ, cx + 7, grade + 28, wallZ + 1);
  g.box(cx - 7, grade, wallZ + 2, cx + 7, grade + 28, wallZ + 2, doorFn);
  g.box(cx - 9, grade, Math.max(0, wallZ - 1), cx - 8, grade + 29, wallZ, frameFn);
  g.box(cx + 8, grade, Math.max(0, wallZ - 1), cx + 9, grade + 29, wallZ, frameFn);
  g.box(cx - 10, grade + 29, Math.max(0, wallZ - 2), cx + 10, grade + 32, wallZ, frameFn);
  g.box(cx - 6, grade + 14, wallZ + 1, cx + 6, grade + 15, wallZ + 1, metalFn);
  const fx = cx + 16;
  const zOut = Math.max(0, wallZ - 3);
  g.box(fx, grade, zOut, fx + 7, plate + 16, wallZ, frameFn);
  g.box(fx - 1, floor - 1, Math.max(0, zOut - 1), fx + 8, floor + 1, wallZ, metalFn);
  g.box(fx - 1, plate + 15, Math.max(0, zOut - 1), fx + 8, plate + 18, wallZ, roofCapFn || metalFn);
}

function buildCivicHouseCoreW07(cfg, ctx) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const vs = cfg.vs;
  const [W, H, D] = cfg.dims;
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const midZ = Math.floor((c + d) / 2);
  const grade = 16; // -1.0000m deep slope-ready foundation @ 1/16m!
  const floor = 63; // 16 + 48 - 1 = 63 (3.00m 1F story height)
  const plate = cfg.plate;

  const g = grid(W, H, D, vs);
  const wall = cfg.halfTimber
    ? calmPlasterW07(cfg.wallHi, lodLevel)
    : calmAshlarW07(cfg.wallLo, cfg.wallHi, lodLevel);
  const stoneQuoin = calmAshlarW07(
    cfg.quoinLo ?? cfg.wallLo,
    cfg.quoinHi ?? shadeColorHex(cfg.wallHi, 1.08),
    lodLevel
  );
  const plinthStone = calmAshlarW07(
    cfg.plinthHex ?? shadeColorHex(cfg.wallLo, 0.72),
    shadeColorHex(cfg.wallLo, 0.86),
    lodLevel
  );
  const cobbleStone = calmAshlarW07(cfg.cobbleHex ?? 0x6f6b63, cfg.trimHex ?? 0x8e8679, lodLevel);
  const trimStone = calmAshlarW07(cfg.trimHex ?? 0x9b9283, shadeColorHex(cfg.trimHex ?? 0x9b9283, 1.06), lodLevel);
  const oak = calmPlankW07(cfg.woodHex, lodLevel);
  const plank = calmPlankW07(cfg.floorHex, lodLevel);
  const cover = calmRoofW07(cfg.roofHex, lodLevel);
  const metal = calmMetalW07(cfg.metalHex, lodLevel);
  const brass = calmMetalW07(cfg.brassHex, lodLevel);
  const pane = calmMetalW07(cfg.paneHex ?? 0x4b697d, lodLevel);
  const windowRecords = [];

  // 1. Deep -1.0m slope-ready foundation pinning exact [0..W-1, 0..D-1] envelope
  stampExactEnvelopePlinthW07(
    g,
    Math.max(2, a - 6),
    Math.min(W - 3, b + 6),
    Math.max(2, c - 6),
    Math.min(D - 3, d + 10),
    grade,
    plinthStone,
    cobbleStone,
    trimStone
  );
  g.box(a, grade - 3, c, b, grade - 1, Math.min(D - 2, d + 5), plank);

  // 2. 5-cell thick load-bearing masonry/half-timber exterior walls (y = grade .. plate + 1)
  g.box(a, grade, c, b, plate + 1, d, wall);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  const trimFn = cfg.halfTimber ? oak : stoneQuoin;
  for (const [qx, sx] of [[a, -1], [b - 4, 1]]) {
    for (const [qz, sz] of [[c, -1], [d - 4, 1]]) {
      g.box(qx, grade, qz, qx + 4, plate - 3, qz + 4, trimFn);
      for (let y = grade; y <= plate - 8; y += 12) {
        const x0 = Math.max(0, qx + (sx < 0 ? -2 : 0));
        const x1 = Math.min(W - 1, qx + 4 + (sx > 0 ? 2 : 0));
        const z0 = Math.max(0, qz + (sz < 0 ? -2 : 0));
        const z1 = Math.min(D - 1, qz + 4 + (sz > 0 ? 2 : 0));
        g.box(x0, y, z0, x1, y + 5, z1, stoneQuoin);
      }
    }
  }

  for (const by of [grade, floor - 2, plate - 6]) {
    g.box(Math.max(0, a - 1), by, Math.max(0, c - 1), Math.min(W - 1, b + 1), by + 2, c + 1, trimFn);
    g.box(Math.max(0, a - 1), by, d - 1, Math.min(W - 1, b + 1), by + 2, Math.min(D - 1, d + 1), trimFn);
    g.box(Math.max(0, a - 1), by, Math.max(0, c - 1), a + 1, by + 2, Math.min(D - 1, d + 1), trimFn);
    g.box(b - 1, by, Math.max(0, c - 1), Math.min(W - 1, b + 1), by + 2, Math.min(D - 1, d + 1), trimFn);
  }

  for (let px = a + 10; px <= b - 10; px += 12) {
    g.box(px, plate - 5, Math.min(D - 1, d + 1), px + 2, plate - 3, Math.min(D - 1, d + 2), oak);
    g.box(px, plate - 5, Math.max(0, c - 2), px + 2, plate - 3, Math.max(0, c - 1), oak);
  }
  for (let pz = c + 10; pz <= d - 10; pz += 12) {
    g.box(Math.max(0, a - 2), plate - 5, pz, Math.max(0, a - 1), plate - 3, pz + 2, oak);
    g.box(Math.min(W - 1, b + 1), plate - 5, pz, Math.min(W - 1, b + 2), plate - 3, pz + 2, oak);
  }

  for (let px = a + 18; px <= b - 18; px += 18) {
    if (Math.abs(px - mid) > 20) {
      g.box(px, grade, d, px + 2, plate - 4, Math.min(D - 1, d + 2), trimFn);
      g.box(px - 1, grade, d, px + 3, grade + 6, Math.min(D - 1, d + 2), stoneQuoin);
    }
    if (Math.abs(px - mid) > 12 && Math.abs(px - (mid + 18)) > 8) {
      g.box(px, grade, Math.max(0, c - 2), px + 2, plate - 4, c, trimFn);
      g.box(px - 1, grade, Math.max(0, c - 2), px + 3, grade + 6, c, stoneQuoin);
    }
  }
  for (let pz = c + 18; pz <= d - 18; pz += 18) {
    if (!cfg.skipWestPilasters) {
      g.box(Math.max(0, a - 2), grade, pz, a, plate - 4, pz + 2, trimFn);
      g.box(Math.max(0, a - 2), grade, pz - 1, a, grade + 6, pz + 3, stoneQuoin);
    }
    if (!cfg.skipEastPilasters) {
      g.box(b, grade, pz, Math.min(W - 1, b + 2), plate - 4, pz + 2, trimFn);
      g.box(b, grade, pz - 1, Math.min(W - 1, b + 2), grade + 6, pz + 3, stoneQuoin);
    }
  }

  // 3. Upper floor slab + walkable staircase
  g.box(a + 3, floor - 2, c + 3, b - 3, floor, d - 3, plank);
  const stairs = { x: a + 8, z: d - 16, width: 22, treads: 16, rise: 3, run: 4 };
  const wellZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 4;
  g.clearBox(stairs.x, floor - 2, wellZ0, stairs.x + stairs.width - 1, floor + 1, stairs.z + 1);
  g.box(stairs.x + stairs.width, floor + 1, wellZ0, stairs.x + stairs.width + 1, floor + 10, stairs.z, oak);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 5), tz0, stairs.x + stairs.width - 1, ty, tz1, plank);
    g.box(stairs.x, grade, tz0, stairs.x + 1, Math.min(plate - 8, ty + 9), tz1, oak);
    g.box(stairs.x + stairs.width - 2, grade, tz0, stairs.x + stairs.width - 1, Math.min(plate - 8, ty + 9), tz1, oak);
  }
  const headClear = Math.ceil(2 / vs) + 2;
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 3;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + headClear, tz1);
  }

  // 4. 3D recessed mullioned windows on ALL 4 facades (+Z, -Z, -X, +X)
  const winY1 = grade + 14;
  const winY2 = floor + 10;
  const wxOff = Math.max(30, Math.floor((b - a) * 0.29));
  for (const s of [-1, 1]) {
    stampWindowRevealW07(g, windowRecords, {
      axis: 'z',
      wallOuter: d,
      inwardSign: -1,
      centerU: mid + s * wxOff,
      y0: winY1,
      halfU: 6,
      height: 14,
      frameFn: stoneQuoin,
      mullionFn: brass,
      paneFn: pane,
      shutterFn: oak,
    });
    stampWindowRevealW07(g, windowRecords, {
      axis: 'z',
      wallOuter: d,
      inwardSign: -1,
      centerU: mid + s * wxOff,
      y0: winY2,
      halfU: 6,
      height: 14,
      frameFn: stoneQuoin,
      mullionFn: brass,
      paneFn: pane,
      shutterFn: oak,
    });
    stampWindowRevealW07(g, windowRecords, {
      axis: 'z',
      wallOuter: c,
      inwardSign: 1,
      centerU: mid + s * wxOff,
      y0: winY1,
      halfU: 6,
      height: 14,
      frameFn: stoneQuoin,
      mullionFn: brass,
      paneFn: pane,
      shutterFn: oak,
    });
    stampWindowRevealW07(g, windowRecords, {
      axis: 'z',
      wallOuter: c,
      inwardSign: 1,
      centerU: mid + s * wxOff,
      y0: winY2,
      halfU: 6,
      height: 14,
      frameFn: stoneQuoin,
      mullionFn: brass,
      paneFn: pane,
      shutterFn: oak,
    });
  }
  stampWindowRevealW07(g, windowRecords, {
    axis: 'z',
    wallOuter: c,
    inwardSign: 1,
    centerU: mid,
    y0: winY2,
    halfU: 6,
    height: 14,
    frameFn: stoneQuoin,
    mullionFn: brass,
    paneFn: pane,
    shutterFn: oak,
  });
  stampRearPosternAndFlueW07(g, {
    cx: mid,
    wallZ: c,
    grade,
    floor,
    plate,
    frameFn: stoneQuoin,
    doorFn: oak,
    metalFn: metal,
    roofCapFn: brass,
  });

  const sideZOffsets = [midZ - 26, midZ + 26].filter((wz) => wz > c + 18 && wz < d - 18);
  for (const wz of sideZOffsets) {
    for (const wy of [winY1, winY2]) {
      if (!cfg.skipWestWindows) {
        stampWindowRevealW07(g, windowRecords, {
          axis: 'x',
          wallOuter: a,
          inwardSign: 1,
          centerU: wz,
          y0: wy,
          halfU: 6,
          height: 14,
          frameFn: stoneQuoin,
          mullionFn: brass,
          paneFn: pane,
          shutterFn: oak,
        });
      }
      if (!cfg.skipEastWindows) {
        stampWindowRevealW07(g, windowRecords, {
          axis: 'x',
          wallOuter: b,
          inwardSign: -1,
          centerU: wz,
          y0: wy,
          halfU: 6,
          height: 14,
          frameFn: stoneQuoin,
          mullionFn: brass,
          paneFn: pane,
          shutterFn: oak,
        });
      }
    }
  }

  // 5. Grand civic front doorway + 5-cell thick sealed interior vestibule pocket behind z = d - 8
  const doorCellsW = 29;
  const doorCellsH = 42;
  g.box(mid - 19, grade, d - 13, mid - 15, floor, d - 4, oak);
  g.box(mid + 15, grade, d - 13, mid + 19, floor, d - 4, oak);
  g.box(mid - 19, grade, d - 13, mid + 19, floor, d - 9, oak);
  g.box(mid - 19, grade + doorCellsH + 1, d - 13, mid + 19, floor, d - 4, oak);
  g.box(mid - 1, grade, d - 8, mid + 1, grade + doorCellsH, d - 8, brass);
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + doorCellsH, Math.min(D - 1, d + 5));
  g.box(mid - 18, grade, d - 2, mid - 15, grade + doorCellsH + 2, Math.min(D - 1, d + 3), stoneQuoin);
  g.box(mid + 15, grade, d - 2, mid + 18, grade + doorCellsH + 2, Math.min(D - 1, d + 3), stoneQuoin);
  g.box(mid - 19, grade + doorCellsH + 1, d - 2, mid + 19, grade + doorCellsH + 5, Math.min(D - 1, d + 4), brass);

  // 6. Solid-core calm roof
  lockSolidCalmRoofW07(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: cfg.rise,
    hip: cfg.hip,
    kick: cfg.kick ?? 0,
    sag: cfg.sag ?? 0,
    cover,
    wall,
    over: cfg.over ?? 6,
  });

  // 7. Procedural interior metadata (reservedOnly zones — ZERO baked movable clutter!)
  const tx = mid + Math.max(18, Math.floor((b - a) * 0.18));
  const tz = c + Math.max(28, Math.floor((d - c) * 0.36));
  const storyM = +((floor - grade + 1) * vs).toFixed(6);
  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, storyM],
    rooms: [
      { id: 'main_civic_hall', floor: 0, bounds: [a + 5, grade, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_gallery', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: tx, z: tz, reservedOnly: true },
      { floor: 1, x: tx, z: tz, reservedOnly: true },
    ],
    doorClearanceMeters: { width: doorCellsW * vs, height: doorCellsH * vs },
    doorBaseY: 0,
    storyHeightsMeters: [storyM, +((plate - floor - 1) * vs).toFixed(6)],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * vs).toFixed(5), +((d - c - 9) * vs).toFixed(5)],
  };

  return {
    g,
    lodLevel,
    wall,
    stoneQuoin,
    plinthStone,
    trimStone,
    oak,
    plank,
    cover,
    metal,
    brass,
    pane,
    mid,
    midZ,
    grade,
    floor,
    plate,
    stairs,
    storyM,
    doorCellsH,
    windowRecords,
    interiorMeta,
  };
}

function finishCivicHouseW07(id, ctx, cfg, customizeFn) {
  const core = buildCivicHouseCoreW07(cfg, ctx);
  customizeFn(core);
  const [a, b, , d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  core.g.box(mid - 15, 0, d - 6, mid + 15, core.grade - 1, Math.min(core.g.dimZ - 1, d + 4), core.trimStone);
  core.g.clearBox(mid - 14, core.grade, d - 6, mid + 14, core.grade + core.doorCellsH, Math.min(core.g.dimZ - 1, d + 4));

  const mapper = makeGridMapperV32(core.g, core.grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const shellSpec = buildHouseShellSpecV32(cfg, core, mapper, core.windowRecords);
  core.interiorMeta.shellSpec = shellSpec;

  return finalizeCivicHandleV32(id, core.g, ctx, cfg.vs, core.grade, {
    interiorMeta: core.interiorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
  });
}

// 2. Brocade Cloud Silk Couture Atelier (166 x 198 x 144 @ 1/16m — exact X=10.375m, Z=9.0m)
function buildSilkAtelierV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [166, 198, 144],
    plan: [14, 144, 14, 122],
    plate: 110,
    rise: 38,
    hip: false,
    sag: 2,
    over: 6,
    halfTimber: true,
    wallLo: 0xb9aa96,
    wallHi: 0xe6dac6,
    woodHex: 0x593927,
    floorHex: 0x8c6244,
    roofHex: 0x5c3648,
    metalHex: 0x4c5059,
    brassHex: 0xc99c49,
    paneHex: 0x526b80,
    roomKind0: 'atelier_showroom',
    roomKind1: 'loom_gallery',
    skipEastWindows: true,
    skipEastPilasters: true,
  };
  return finishCivicHouseW07(id, ctx, cfg, ({ g, lodLevel, wall, stoneQuoin, oak, cover, brass, pane, mid, grade, floor, windowRecords }) => {
    const awning = calmStripedAwningW07(0xa8384b, 0xe6dac6, lodLevel);
    for (let p = 0; p < 12; p += 1) {
      g.box(18, 56 - Math.floor(p / 2), 123 + p, mid - 20, 57 - Math.floor(p / 2), 123 + p, awning);
      g.box(mid + 20, 56 - Math.floor(p / 2), 123 + p, 140, 57 - Math.floor(p / 2), 123 + p, awning);
    }
    for (const bx of [20, mid - 22, mid + 22, 138]) {
      g.box(bx, 46, 123, bx + 1, 55, 128, oak);
    }
    g.box(9, floor - 4, 54, 14, floor + 28, 82, oak);
    g.box(10, floor, 56, 14, floor + 25, 80, wall);
    stampWindowRevealW07(g, windowRecords, {
      axis: 'x',
      wallOuter: 10,
      inwardSign: 1,
      centerU: 68,
      y0: floor + 5,
      halfU: 7,
      height: 14,
      frameFn: oak,
      mullionFn: brass,
      paneFn: pane,
    });

    g.box(145, grade, 28, 162, 90, 108, wall);
    for (const pz of [28, 48, 68, 88, 106]) {
      g.box(161, grade, pz, 164, 88, pz + 2, oak);
    }
    g.box(145, grade + 36, 27, 164, grade + 38, 109, oak);
    for (const wz of [40, 96]) {
      stampWindowRevealW07(g, windowRecords, {
        axis: 'x',
        wallOuter: 162,
        inwardSign: -1,
        centerU: wz,
        y0: grade + 14,
        halfU: 5,
        height: 13,
        frameFn: oak,
        mullionFn: brass,
        paneFn: pane,
      });
    }
    stampWindowRevealW07(g, windowRecords, {
      axis: 'z',
      wallOuter: 28,
      inwardSign: 1,
      centerU: 154,
      y0: grade + 16,
      halfU: 4,
      height: 12,
      frameFn: stoneQuoin,
      mullionFn: brass,
      paneFn: pane,
    });
    stampWindowRevealW07(g, windowRecords, {
      axis: 'z',
      wallOuter: 108,
      inwardSign: -1,
      centerU: 154,
      y0: grade + 16,
      halfU: 4,
      height: 12,
      frameFn: stoneQuoin,
      mullionFn: brass,
      paneFn: pane,
    });
    for (let i = 0; i <= 16; i += 1) {
      g.box(145, 91 + i, 26 + i, Math.min(164, 164 - Math.floor(i / 3)), 93 + i, 110 - i, cover);
    }

    g.box(mid - 26, 146, 48, mid + 26, 154, 88, oak);
    for (const px of [mid - 22, mid + 22]) {
      for (const pz of [52, 84]) {
        g.box(px - 1, 155, pz - 1, px + 1, 186, pz + 1, oak);
      }
    }
    for (let i = 0; i <= 11; i += 1) {
      g.box(mid - 26 + i * 2, 187 + i, 48, mid + 26 - i * 2, 188 + i, 88, i === 11 ? brass : cover);
    }
    g.box(mid - 16, 154, 66, mid - 4, 186, 68, calmStripedAwningW07(0xc23b5a, 0xf2c96b, lodLevel));
    g.box(mid + 4, 154, 66, mid + 16, 186, 68, calmStripedAwningW07(0x3a6ea5, 0xe8dec8, lodLevel));
  });
}

// 8. Copperanvil Blast-Furnace Mint and Armory (194 x 192 x 150 @ 1/16m — exact X=12.125m, Z=9.375m)
function buildBlastMintArmoryV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [194, 192, 150],
    plan: [42, 182, 16, 130],
    plate: 110,
    rise: 32,
    hip: false,
    over: 5,
    halfTimber: false,
    wallLo: 0x3c4048,
    wallHi: 0x585d68,
    quoinLo: 0x6b717d,
    woodHex: 0x4d3526,
    floorHex: 0x6b4e3b,
    roofHex: 0x2d323b,
    metalHex: 0x575f6b,
    brassHex: 0xc28c3e,
    paneHex: 0x3b4d5e,
    culture: 'copperanvil',
    roomKind0: 'mint_foundry',
    roomKind1: 'armory_vault',
    skipWestWindows: true,
    skipWestPilasters: true,
  };
  return finishCivicHouseW07(id, ctx, cfg, ({ g, stoneQuoin, metal, brass, grade, floor }) => {
    for (const ry of [grade + 24, floor + 2]) {
      g.box(41, ry, 14, 184, ry + 2, 16, brass);
      g.box(41, ry, 130, 184, ry + 2, 132, brass);
      g.box(182, ry, 14, 185, ry + 2, 132, brass);
    }
    for (const bz of [32, 73, 114]) {
      g.box(182, grade, bz - 3, 187, 96, bz + 3, stoneQuoin);
      g.box(182, grade, bz - 4, 189, grade + 18, bz + 4, metal);
    }
    for (const bx of [62, 162]) {
      g.box(bx - 3, grade, 11, bx + 3, 96, 16, stoneQuoin);
      g.box(bx - 3, grade, 130, bx + 3, 96, 135, stoneQuoin);
    }
    for (const fz of [44, 98]) {
      stampOctagonalDrum(g, 22, fz, grade, 178, 15, 0, stoneQuoin, metal);
      g.box(5, grade, fz - 3, 8, 168, fz + 3, metal);
      g.box(19, grade, fz - 16, 25, 168, fz - 14, metal);
      g.box(19, grade, fz + 14, 25, 168, fz + 16, metal);
      g.box(14, 179, fz - 8, 30, 187, fz + 8, metal);
      g.box(18, 188, fz - 4, 26, 191, fz + 4, 0xff6a24, 'emissive_lamp');
      g.box(28, 48, fz - 5, 43, 64, fz + 5, brass);
      g.box(5, grade + 8, fz - 6, 8, grade + 24, fz + 6, brass);
      g.box(6, grade + 10, fz - 4, 8, grade + 20, fz + 4, 0xff6a24, 'emissive_lamp');
    }
  });
}

// 9. Emeraldbough Sunlit Conservatory Herbarium (188 x 176 x 156 @ 1/16m — exact X=11.75m, Z=9.75m)
function buildConservatoryHerbariumV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [188, 176, 156],
    plan: [14, 150, 18, 134],
    plate: 109,
    rise: 34,
    hip: true,
    kick: 4,
    over: 6,
    halfTimber: true,
    wallLo: 0x768572,
    wallHi: 0xc7d1be,
    woodHex: 0x4f3b28,
    floorHex: 0x7d5d3f,
    roofHex: 0x2f6e62,
    metalHex: 0x3b7a6c,
    brassHex: 0xb89648,
    paneHex: 0x5c9c92,
    roomKind0: 'herbarium_conservatory',
    roomKind1: 'botanical_gallery',
    skipEastWindows: true,
    skipEastPilasters: true,
  };
  return finishCivicHouseW07(id, ctx, cfg, ({ g, lodLevel, wall, stoneQuoin, oak, cover, metal, brass, pane, mid, grade, windowRecords }) => {
    for (let x = 32; x <= 128; x += 24) {
      g.box(x - 1, 116, 25, x + 11, 125, 32, brass);
      g.box(x + 1, 117, 26, x + 9, 126, 31, pane);
      g.box(x - 1, 116, 121, x + 11, 125, 128, brass);
      g.box(x + 1, 117, 122, x + 9, 126, 127, pane);
    }
    stampOctagonalDrum(g, mid, 76, 138, 158, 18, 0, metal, brass);
    for (const sgn of [-1, 1]) {
      g.box(mid - 5, 143, 76 + sgn * 18, mid + 5, 154, 76 + sgn * 18, pane);
      g.box(mid + sgn * 18, 143, 71, mid + sgn * 18, 154, 81, pane);
    }
    stampOctagonalDome(g, mid, 76, 159, 18, 12, cover, brass, 175);

    g.box(7, grade, 56, 13, grade + 8, 96, oak);
    const foliage = calmRoofW07(0x3b7d4a, lodLevel);
    g.box(8, grade + 9, 58, 12, grade + 16, 94, foliage);

    g.box(151, grade, 34, 182, 86, 118, wall);
    for (const pz of [34, 54, 76, 98, 116]) {
      g.box(181, grade, pz, 184, 84, pz + 2, oak);
    }
    g.box(151, grade + 34, 33, 184, grade + 36, 119, oak);
    for (const wz of [46, 104]) {
      stampWindowRevealW07(g, windowRecords, {
        axis: 'x',
        wallOuter: 182,
        inwardSign: -1,
        centerU: wz,
        y0: grade + 14,
        halfU: 5,
        height: 13,
        frameFn: oak,
        mullionFn: brass,
        paneFn: pane,
      });
    }
    for (const [wz, sgn] of [[34, 1], [118, -1]]) {
      stampWindowRevealW07(g, windowRecords, {
        axis: 'z',
        wallOuter: wz,
        inwardSign: sgn,
        centerU: 167,
        y0: grade + 14,
        halfU: 5,
        height: 13,
        frameFn: stoneQuoin,
        mullionFn: brass,
        paneFn: pane,
      });
    }
    for (let i = 0; i <= 16; i += 1) {
      g.box(151, 87 + i, 32 + i, 184, 88 + i, 120 - i, cover);
    }

    for (const px of [24, 116]) {
      g.box(px, grade, 138, px + 22, grade + 7, 148, oak);
      g.box(px + 2, grade + 8, 140, px + 20, grade + 14, 146, foliage);
    }
  });
}

// 10. Celestial Luthier Workshop and Music Conservatory (178 x 210 x 162 @ 1/16m — exact X=11.125m, Z=10.125m)
function buildLuthierConservatoryV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [178, 210, 162],
    plan: [14, 146, 16, 128],
    plate: 110,
    rise: 36,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x9e8c76,
    wallHi: 0xdfd2be,
    woodHex: 0x663e27,
    floorHex: 0x8f5e3c,
    roofHex: 0x454f63,
    metalHex: 0x525864,
    brassHex: 0xc99c45,
    paneHex: 0x53697d,
    roomKind0: 'luthier_atelier',
    roomKind1: 'recital_conservatory',
    skipEastWindows: true,
    skipEastPilasters: true,
  };
  return finishCivicHouseW07(id, ctx, cfg, ({ g, wall, stoneQuoin, oak, plank, cover, brass, pane, mid, grade, floor, windowRecords }) => {
    g.box(147, grade, 32, 172, 94, 152, wall);
    for (const pz of [32, 56, 80, 104, 128, 150]) {
      g.box(171, grade, pz, 174, 92, pz + 2, oak);
    }
    g.box(147, grade + 38, 31, 174, grade + 40, 153, oak);
    for (const wz of [46, 92, 136]) {
      stampWindowRevealW07(g, windowRecords, {
        axis: 'x',
        wallOuter: 172,
        inwardSign: -1,
        centerU: wz,
        y0: grade + 14,
        halfU: 5,
        height: 14,
        frameFn: oak,
        mullionFn: brass,
        paneFn: pane,
      });
    }
    for (const [wz, sgn] of [[32, 1], [152, -1]]) {
      stampWindowRevealW07(g, windowRecords, {
        axis: 'z',
        wallOuter: wz,
        inwardSign: sgn,
        centerU: 160,
        y0: grade + 14,
        halfU: 5,
        height: 14,
        frameFn: stoneQuoin,
        mullionFn: brass,
        paneFn: pane,
      });
    }
    for (let i = 0; i <= 14; i += 1) {
      g.box(146 + i, 95 + i, 30, 174 - i, 96 + i, 154, cover);
    }

    g.box(9, grade, 60, 14, 102, 84, oak);
    g.box(10, grade + 4, 62, 14, 98, 82, wall);
    stampWindowRevealW07(g, windowRecords, {
      axis: 'x',
      wallOuter: 10,
      inwardSign: 1,
      centerU: 72,
      y0: floor + 8,
      halfU: 5,
      height: 14,
      frameFn: oak,
      mullionFn: brass,
      paneFn: pane,
    });

    g.box(24, floor - 1, 129, 136, floor + 1, 146, plank);
    g.box(24, floor + 2, 145, 136, floor + 11, 146, oak);
    for (let bx = 28; bx <= 132; bx += 8) {
      g.box(bx, floor + 2, 144, bx + 1, floor + 10, 146, brass);
    }
    for (const cx of [28, 132]) {
      g.box(cx - 2, grade, 142, cx + 2, floor - 1, 146, oak);
    }

    stampOctagonalDrum(g, mid, 72, 142, 174, 16, 0, oak, brass);
    for (const sgn of [-1, 1]) {
      g.box(mid - 4, 150, 72 + sgn * 16, mid + 4, 166, 72 + sgn * 16, pane);
      g.box(mid + sgn * 16, 150, 68, mid + sgn * 16, 166, 76, pane);
    }
    stampOctagonalDome(g, mid, 72, 175, 17, 18, cover, brass, 196);
    g.box(mid - 5, 197, 71, mid - 3, 209, 73, brass);
    g.box(mid + 3, 197, 71, mid + 5, 209, 73, brass);
    g.box(mid - 5, 196, 71, mid + 5, 198, 73, brass);
  });
}

// 11. Ironthorn Bastion Magistrate and Prison Ward (202 x 202 x 168 @ 1/16m — exact X=12.625m, Z=10.5m)
function buildBastionMagistrateV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [202, 202, 168],
    plan: [24, 178, 22, 142],
    plate: 112,
    rise: 28,
    hip: true,
    over: 5,
    halfTimber: false,
    wallLo: 0x434750,
    wallHi: 0x646a76,
    quoinLo: 0x767d8a,
    woodHex: 0x4a3426,
    floorHex: 0x6b4e3a,
    roofHex: 0x2e343d,
    metalHex: 0x454b54,
    brassHex: 0xb5883e,
    paneHex: 0x364554,
    culture: 'ironthorn',
    roomKind0: 'magistrate_court',
    roomKind1: 'warden_gallery',
  };
  return finishCivicHouseW07(id, ctx, cfg, ({ g, stoneQuoin, metal, brass, mid, midZ, grade }) => {
    const towers = [
      [6, 6, 32, 32],
      [170, 6, 195, 32],
      [6, 136, 32, 161],
      [170, 136, 195, 161],
    ];
    for (const [x0, z0, x1, z1] of towers) {
      g.box(x0, grade, z0, x1, 178, z1, stoneQuoin);
      g.box(Math.max(2, x0 - 2), grade, Math.max(2, z0 - 2), Math.min(199, x1 + 2), grade + 18, Math.min(165, z1 + 2), metal);
      g.box(x0 - 1, 179, z0 - 1, x1 + 1, 182, z1 + 1, metal);
      for (let mx = x0; mx <= x1 - 3; mx += 6) {
        g.box(mx, 183, z0 - 1, mx + 3, 188, z0 + 1, stoneQuoin);
        g.box(mx, 183, z1 - 1, mx + 3, 188, z1 + 1, stoneQuoin);
      }
      for (let mz = z0 + 6; mz <= z1 - 6; mz += 6) {
        g.box(x0 - 1, 183, mz, x0 + 1, 188, mz + 3, stoneQuoin);
        g.box(x1 - 1, 183, mz, x1 + 1, 188, mz + 3, stoneQuoin);
      }
      const tcx = Math.floor((x0 + x1) / 2);
      const tcz = Math.floor((z0 + z1) / 2);
      const outX = x0 < mid ? x0 : x1;
      const inX = x0 < mid ? x0 + 1 : x1 - 1;
      const outZ = z0 < midZ ? z0 : z1;
      const inZ = z0 < midZ ? z0 + 1 : z1 - 1;
      for (const sy of [grade + 34, grade + 82, grade + 126]) {
        g.clearBox(outX, sy, tcz - 1, outX, sy + 14, tcz + 1);
        g.box(inX, sy, tcz - 1, inX, sy + 14, tcz + 1, metal);
        g.clearBox(tcx - 1, sy, outZ, tcx + 1, sy + 14, outZ);
        g.box(tcx - 1, sy, inZ, tcx + 1, sy + 14, inZ, metal);
      }
    }
    for (const bz of [62, 102]) {
      g.box(19, grade, bz - 3, 24, 104, bz + 3, stoneQuoin);
      g.box(178, grade, bz - 3, 183, 104, bz + 3, stoneQuoin);
    }
    for (const bx of [68, 134]) {
      g.box(bx - 3, grade, 17, bx + 3, 104, 22, stoneQuoin);
    }
    g.box(178, 183, 144, 188, 193, 154, metal);
    g.box(180, 194, 146, 186, 201, 152, 0xff6e24, 'emissive_lamp');
    for (let px = mid - 12; px <= mid + 12; px += 4) {
      g.box(px, 60, 143, px + 1, 69, 144, metal);
    }
    g.box(mid - 13, 67, 143, mid + 13, 69, 144, brass);
  });
}

// 12. Royal Capital Fourways Coaching Exchange and Stables (214 x 184 x 178 @ 1/16m — exact X=13.375m, Z=11.125m)
function buildCoachingStablesV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [214, 184, 178],
    plan: [36, 178, 14, 126],
    plate: 110,
    rise: 36,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x948673,
    wallHi: 0xd9ccb8,
    woodHex: 0x5c3d28,
    floorHex: 0x825b3d,
    roofHex: 0x544034,
    metalHex: 0x4d535c,
    brassHex: 0xc49541,
    paneHex: 0x506578,
    roomKind0: 'coaching_exchange',
    roomKind1: 'wayfarer_gallery',
    skipWestWindows: true,
    skipEastWindows: true,
    skipWestPilasters: true,
    skipEastPilasters: true,
  };
  return finishCivicHouseW07(id, ctx, cfg, ({ g, lodLevel, wall, stoneQuoin, oak, plank, cover, brass, pane, mid, grade, windowRecords }) => {
    const hay = calmPlankW07(0xc99e48, lodLevel);
    for (const [sx0, sx1] of [[6, 35], [179, 208]]) {
      const isWest = sx0 === 6;
      const outerX = isWest ? sx0 : sx1;
      const signIn = isWest ? 1 : -1;
      g.box(sx0, grade, 26, sx1, 68, 168, wall);
      g.box(sx0, grade, 26, sx1, grade + 10, 168, stoneQuoin);
      const openX0 = isWest ? 20 : 179;
      const openX1 = isWest ? 35 : 194;
      g.clearBox(openX0, grade, 34, openX1, 58, 160);
      for (let pz = 26; pz <= 166; pz += 20) {
        g.box(Math.max(2, outerX - 1), grade, pz, Math.min(211, outerX + 1), 66, pz + 2, oak);
      }
      g.box(Math.max(2, outerX - 1), grade + 34, 25, Math.min(211, outerX + 1), grade + 36, 169, oak);
      for (const wz of [46, 86, 126, 152]) {
        stampWindowRevealW07(g, windowRecords, {
          axis: 'x',
          wallOuter: outerX,
          inwardSign: signIn,
          centerU: wz,
          y0: grade + 18,
          halfU: 5,
          height: 12,
          frameFn: oak,
          mullionFn: brass,
          paneFn: pane,
        });
      }
      for (const [wz, sgn] of [[26, 1], [168, -1]]) {
        stampWindowRevealW07(g, windowRecords, {
          axis: 'z',
          wallOuter: wz,
          inwardSign: sgn,
          centerU: Math.floor((sx0 + sx1) / 2),
          y0: grade + 18,
          halfU: 5,
          height: 12,
          frameFn: oak,
          mullionFn: brass,
          paneFn: pane,
        });
      }
      for (let sz = 54; sz <= 142; sz += 28) {
        g.box(sx0 + 4, grade, sz, sx1 - 4, 36, sz + 2, plank);
        const hx0 = isWest ? sx0 + 6 : sx1 - 14;
        g.box(hx0, grade, sz - 10, hx0 + 8, 26, sz - 2, hay);
      }
      for (let i = 0; i <= 15; i += 1) {
        g.box(sx0 - 1 + i, 69 + i, 24, sx1 + 1 - i, 71 + i, 170, cover);
      }
    }
    g.box(mid - 2, 112, 116, mid + 2, 116, 142, oak);
    g.box(mid - 1, 100, 139, mid + 1, 111, 141, brass);
    g.box(mid - 3, 144, 68, mid + 3, 183, 72, brass);
  });
}

/* ============================================================================
 * 8 Urban Fortification & Streetscape Civic Facility Builders (`c5_civ_*`)
 * ========================================================================== */


// 13. Twin-Turret Portcullis Barbican Gatehouse (W01 P1 + K + C)
function buildTwinTurretGatehouseV3(id, ctx) {
  const vs = VS_CPLX;
  const grade = 14; // -1.09375m slope-ready foundation
  const g = grid(212, 198, 166, vs);
  const stone = calmAshlarV32(0x4b5059, 0x6b7280);
  const plinth = calmAshlarV32(0x343840, 0x454b57);
  const quoin = calmAshlarV32(0x7e8591, 0x949ba8);
  const roof = calmRoofV32(0x363e4a);
  const oak = calmPlankV32(0x664730);
  const iron = calmMetalV32(0x3c424b);
  const brass = calmMetalV32(0xb88b3e);

  // H-shaped recessed barbican plinth: projecting octagonal-chamfered flanking towers (z=18..148)
  // framing a recessed central barbican gateway court (z=36..132) -> plan ~0.81 << 0.90 (0 boxiness!)
  for (const tx0 of [14, 143]) {
    const tx1 = tx0 + 54;
    const tcx = tx0 + 27;
    stampOctagonalDrum(g, tcx, 83, 0, grade, 32, 0, plinth, quoin);
    stampWingPlinthV32(g, tx0, 22, tx1, 144, grade + 1, plinth, quoin);
    g.box(tx0 + 2, grade - 2, 24, tx1 - 2, grade, 142, quoin);
  }
  g.box(68, 0, 36, 143, grade, 132, plinth);
  g.box(69, grade - 2, 36, 142, grade, 132, quoin);
  const deck = { x0: 70, x1: 141, z0: 38, z1: 130, y: grade };

  // Twin projecting 3-story crenellated barbican flanking towers (West x=14..68, East x=143..197)
  for (const tx0 of [14, 143]) {
    const tx1 = tx0 + 54;
    const tcx = tx0 + 27;
    g.box(tx0, grade + 1, 24, tx1, 154, 142, stone);
    // Chamfer outer 4 corners of each tower for true fortified bastion silhouette
    for (const cxCorner of [tx0, tx1 - 3]) {
      for (const czCorner of [24, 139]) {
        g.clearBox(cxCorner, 0, czCorner, cxCorner + 3, 164, czCorner + 3);
      }
    }
    g.clearBox(tx0 + 6, grade + 2, 30, tx1 - 6, 148, 136);
    g.box(tx0 + 4, 62, 28, tx1 - 4, 64, 138, oak);
    g.box(tx0 + 4, 108, 28, tx1 - 4, 110, 138, oak);
    // Machicolated parapet & merlons
    g.box(tx0 + 1, 152, 22, tx1 - 1, 156, 144, quoin);
    for (let mx = tx0 + 4; mx <= tx1 - 8; mx += 12) {
      g.box(mx, 157, 22, mx + 5, 162, 25, quoin);
      g.box(mx, 157, 141, mx + 5, 162, 144, quoin);
    }
    // Steep watch-turret pitched roof peaking at y = 197
    for (let i = 0; i <= 22; i += 1) {
      g.box(tx0 + 4 + i, 157 + Math.round(i * 1.6), 30, tx1 - 4 - i, 159 + Math.round(i * 1.6), 136, roof);
    }
    g.box(tcx - 2, 190, 79, tcx + 2, 197, 87, brass, 'metal_voxel');
    // Real cut-through arrow-slit loopholes
    for (const wy of [36, 80, 122]) {
      g.clearBox(tcx - 1, wy, 135, tcx + 1, wy + 14, 144);
      g.clearBox(tcx - 1, wy, 22, tcx + 1, wy + 14, 31);
    }
    // Forged-iron banner bracket on front tower face (y = 114, z = 142..146)
    g.box(tcx - 8, 114, 142, tcx + 8, 116, 146, iron, 'metal_voxel');
  }

  // Central 3-story recessed portcullis winch bridge (x = 69..142, z = 38..130)
  g.box(69, grade + 1, 38, 142, 138, 130, stone);
  g.clearBox(75, 68, 44, 136, 132, 124);
  for (let i = 0; i <= 23; i += 1) {
    g.box(69, 139 + i, 36 + i, 142, 141 + i, 132 - i, roof);
  }
  g.box(69, grade + 1, 124, 142, 88, 132, quoin);

  // Carve wide carriage tunnel straight through +Z to -Z (40 cells = 3.125m wide, 48 cells = 3.75m high)
  const clearPassage = { x0: 86, x1: 125, y0: grade + 1, y1: grade + 48, z0: 38, z1: 130 };
  g.clearBox(86, grade + 1, 35, 125, grade + 48, 134);

  // K: Dedicated named kinetic submesh 'portcullis' suspended at y = grade + 49 .. grade + 68 above clearPassage!
  for (let px = 88; px <= 123; px += 5) {
    g.box(px, grade + 49, 128, px + 1, grade + 68, 130, iron, 'portcullis');
  }
  g.box(86, grade + 54, 128, 125, grade + 56, 130, brass, 'portcullis');
  g.box(86, grade + 64, 128, 125, grade + 66, 130, iron, 'portcullis');

  const mapper = makeGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'portcullis',
      mode: 'actuator',
      axis: Object.freeze([-1, 0, 0]),
      pivot: Object.freeze([0, mapper.toY(grade + 68), mapper.toZ(98)]),
      amplitude: 0.34,
      speed: 2.2,
    }),
  ]);
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(41), mapper.toY(90), mapper.toZ(146.5)]),
      size: Object.freeze([1.2, 3.6]),
      tint: 0x8f2424,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(170), mapper.toY(90), mapper.toZ(146.5)]),
      size: Object.freeze([1.2, 3.6]),
      tint: 0x8f2424,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.5,
    }),
  ]);

  return finalizeCivicHandleV32(
    id,
    g,
    ctx,
    vs,
    grade,
    {
      foundationMeta,
      kineticParts,
      clothParts,
      civicStructureMeta: {
        archetype: 'subterranean_portal_stair',
        mode: 'portal',
        purpose: 'Twin-turret crenellated barbican city gatehouse with actuated iron portcullis carriage arch',
        deck,
        clearPassage,
      },
    },
    ['portcullis']
  );
}

// 14. Octagonal Astronomic Carillon Clocktower (W01 P1 + K: True 1F Octagonal Base + 12-o'clock Kinetic Hands!)
function buildCarillonClocktowerV3(id, ctx) {
  const vs = VS_BLDG;
  const grade = 14; // -0.875m slope-ready foundation (0 slope_foundation_gap!)
  const g = grid(144, 254, 140, vs);
  const stone = calmAshlarV32(0x6e685e, 0x9c9384);
  const plinth = calmAshlarV32(0x45413b, 0x5e5850);
  const quoin = calmAshlarV32(0xa89e8d, 0xc2b7a5);
  const copper = calmRoofV32(0x2f6b60);
  const oak = calmPlankV32(0x573b28);
  const brass = calmMetalV32(0xc99c42);
  const iron = calmMetalV32(0x2e343d);

  // 1. TRUE OCTAGONAL 1F horologist base & stepped octagonal terrace (radius 62 -> 125x254x125 >= 120x90x96, street ~0.82 << 0.94!)
  stampOctagonalDrum(g, 72, 70, 0, grade, 62, 0, plinth, quoin);
  stampOctagonalDrum(g, 72, 70, grade + 1, 48, 52, 6, stone, quoin);
  stampOctagonalDrum(g, 72, 70, 46, 50, 54, 20, copper);
  stampOctagonalDrum(g, 72, 70, 48, 86, 42, 12, stone, quoin);
  g.clearBox(46, grade + 1, 44, 97, 84, 95);
  // Stepped front entrance porch threshold (x = 56..87, z = 114..130)
  g.box(56, 0, 114, 87, grade, 130, quoin);
  g.box(56, grade + 1, 120, 60, 56, 127, quoin);
  g.box(83, grade + 1, 120, 87, 56, 127, quoin);
  g.box(55, 56, 118, 88, 60, 128, copper);

  // 2. Rising octagonal clocktower shaft centered at (72, 70) from y = 85 to y = 202
  stampOctagonalDrum(g, 72, 70, 85, 202, 32, 5, stone, quoin);

  // 3. Three walkable inspection & carillon platforms: y = 14, y = 88, y = 156 (44 x 44 = 2.75m x 2.75m >= 2.0m)
  const platforms = [
    { x0: 50, x1: 93, z0: 48, z1: 91, y: grade },
    { x0: 50, x1: 93, z0: 48, z1: 91, y: 88 },
    { x0: 50, x1: 93, z0: 48, z1: 91, y: 156 },
  ];
  g.box(46, 86, 44, 97, 88, 95, oak);
  g.box(46, 154, 44, 97, 156, 95, oak);
  g.clearBox(50, grade + 1, 48, 93, 50, 91);
  g.clearBox(50, 89, 48, 93, 124, 91);
  g.clearBox(50, 157, 48, 93, 187, 91);

  // 4. Open 4-cardinal carillon belfry arches at y = 162..192 + 3 bronze carillon bells suspended at y = 188..200
  g.clearBox(62, 162, 36, 82, 192, 104);
  g.clearBox(38, 162, 60, 106, 192, 80);
  g.box(44, 198, 69, 100, 200, 71, oak);
  g.box(71, 198, 42, 73, 200, 98, oak);
  turnSpire(g, 72, 70, [[188, 7], [194, 5], [198, 2.5]], brass);
  turnSpire(g, 58, 70, [[190, 4.5], [195, 3.2], [198, 1.8]], brass);
  turnSpire(g, 86, 70, [[190, 4.5], [195, 3.2], [198, 1.8]], brass);

  // 5. K: Front (+Z) grand Astronomic Clock Dial at (cx = 72, cy = 132, wz = 102) with real 12-o'clock kinetic hands!
  g.ellipsoid(72, 132, 102, 13, 13, 2, brass);
  g.ellipsoid(72, 132, 103, 10, 10, 1, 0x8ef0ff, 'emissive_lamp');
  // Hour hand ('hour') pointing 12 o'clock (+Y: y = 132..138 at z = 104)
  g.box(71, 132, 104, 73, 138, 104, brass, 'hour');
  // Minute hand ('minute') pointing 12 o'clock (+Y: y = 132..142 at z = 105, touching hour at z = 104 for 6-connectivity!)
  g.box(72, 132, 105, 72, 142, 105, iron, 'minute');
  g.set(72, 139, 104, iron(72, 139, 104), 'minute');

  // Side & rear faces feature carved brass astrolabe sun-rosette medallions (zero static fake clock hands!)
  g.ellipsoid(72, 132, 38, 11, 11, 2, brass);
  g.ellipsoid(72, 132, 37, 5, 5, 1, 0xffd27d, 'emissive_lamp');
  for (const [sgn, wx] of [[1, 104], [-1, 40]]) {
    g.ellipsoid(wx, 132, 70, 2, 11, 11, brass);
    g.ellipsoid(wx + sgn, 132, 70, 1, 5, 5, 0xffd27d, 'emissive_lamp');
  }

  // 6. Double overhanging copper eaves + octagonal cupola & brass weathervane reaching y = 253
  stampOctagonalDrum(g, 72, 70, 151, 153, 36, 3, copper);
  stampOctagonalDrum(g, 72, 70, 203, 206, 36, 0, copper);
  stampOctagonalDome(g, 72, 70, 207, 32, 32, copper, brass, 253);

  // Ground entrance portal (+Z at z = 92..129, x = 61..82)
  const clearPassage = { x0: 61, x1: 82, y0: grade + 1, y1: grade + 40, z0: 92, z1: 129 };
  g.clearBox(61, grade + 1, 92, 82, grade + 40, 131);

  const mapper = makeGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const dialPivot = Object.freeze([mapper.toX(72.5), mapper.toY(132.5), mapper.toZ(104.5)]);
  const kineticParts = Object.freeze([
    Object.freeze({
      node: 'minute',
      mode: 'clock',
      axis: Object.freeze([0, 0, 1]),
      pivot: dialPivot,
      periodHours: 1,
    }),
    Object.freeze({
      node: 'hour',
      mode: 'clock',
      axis: Object.freeze([0, 0, 1]),
      pivot: dialPivot,
      periodHours: 12,
    }),
  ]);

  return finalizeCivicHandleV32(
    id,
    g,
    ctx,
    vs,
    grade,
    {
      foundationMeta,
      kineticParts,
      civicStructureMeta: {
        archetype: 'tower_belfry_scaffold',
        purpose: 'Four-tier octagonal astronomic clocktower with walkable belfry decks, bronze carillon bells and live clock hands',
        platforms,
        clearPassage,
      },
    },
    ['minute', 'hour']
  );
}

// 15. Octagonal Griffin-Basin Fountain Plaza Pavilion (W01 P1 + W + C: True Octagonal Terrace + Water Shader + Banners!)
function buildFountainPlazaPavilionV3(id, ctx) {
  const vs = VS_BLDG;
  const grade = 14; // -0.875m slope-ready foundation
  const g = grid(154, 188, 150, vs);
  const marble = calmAshlarV32(0xb8afa2, 0xd4cbc0);
  const plinth = calmAshlarV32(0x4f4a43, 0x6b645b);
  const wetBasin = calmAshlarV32(0x3a4a52, 0x4b5e68);
  const roof = calmRoofV32(0x345269);
  const brass = calmMetalV32(0xc79a42);
  const oak = calmPlankV32(0x6b472e);

  // TRUE OCTAGONAL marble plaza terrace plinth centered at (77, 75), radius 64 -> 129x188x129 >= 120x90x96, street ~0.82 << 0.94!
  stampOctagonalDrum(g, 77, 75, 0, grade, 64, 0, plinth, marble);
  stampOctagonalDrum(g, 77, 75, grade - 2, grade, 62, 0, marble);
  const deck = { x0: 36, x1: 118, z0: 35, z1: 115, y: grade };

  // W: Carved octagonal two-tier marble & bronze Griffin fountain basin (cx = 77, cz = 75 — ZERO fake opaque water blocks!)
  stampOctagonalDrum(g, 77, 75, grade + 1, grade + 11, 21, 3, marble, brass);
  stampOctagonalDrum(g, 77, 75, grade + 1, grade + 2, 18, 0, wetBasin);
  g.box(73, grade + 1, 71, 81, grade + 24, 79, marble);
  stampOctagonalDrum(g, 77, 75, grade + 23, grade + 25, 9, 0, brass);
  stampOctagonalDrum(g, 77, 75, grade + 25, grade + 27, 9, 2, brass);
  g.box(75, grade + 26, 73, 79, grade + 38, 77, brass);

  // 8 carved marble colonnade piers Arranged in an OCTAGONAL ring (radius 48) carrying octagonal pavilion roof & cupola!
  const octPiers = [
    [77 - 46, 75 - 19],
    [77 + 46, 75 - 19],
    [77 - 46, 75 + 19],
    [77 + 46, 75 + 19],
    [77 - 19, 75 - 46],
    [77 + 19, 75 - 46],
    [77 - 19, 75 + 46],
    [77 + 19, 75 + 46],
  ];
  for (const [px, pz] of octPiers) {
    g.box(px - 4, grade + 1, pz - 4, px + 4, 72, pz + 4, marble);
    g.box(px - 5, 69, pz - 5, px + 5, 72, pz + 5, brass);
  }
  // Octagonal overhanging double eave canopy & tiered pavilion dome (y = 73..187)
  stampOctagonalDrum(g, 77, 75, 72, 75, 56, 12, marble, brass);
  for (let i = 0; i <= 32; i += 1) {
    const r = Math.max(18, Math.round(58 - i * 1.15));
    stampOctagonalDrum(g, 77, 75, 75 + i, 76 + i, r, Math.min(r, 8), roof);
  }
  stampOctagonalDrum(g, 77, 75, 108, 146, 20, 3, marble, brass);
  g.box(73, 120, 56, 81, 136, 94, 0xffd782, 'emissive_lamp');
  stampOctagonalDome(g, 77, 75, 147, 21, 26, roof, brass, 187);

  // Carved oak plaza benches on East & West octagonal terrace bays outside clearPassage
  g.box(24, grade + 1, 66, 31, grade + 8, 84, oak);
  g.box(123, grade + 1, 66, 130, grade + 8, 84, oak);

  const clearPassage = { x0: 62, x1: 92, y0: grade + 1, y1: grade + 44, z0: 100, z1: 126 };
  g.clearBox(62, grade + 1, 100, 92, grade + 44, 126);

  const mapper = makeGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const fx = mapper.toX(77.5);
  const fz = mapper.toZ(75.5);

  const waterFeatures = Object.freeze([
    Object.freeze({ kind: 'surface', position: Object.freeze([fx, 0.56, fz]), size: Object.freeze([2.0, 2.0]), tint: 0x3ba6b8 }),
    Object.freeze({ kind: 'surface', position: Object.freeze([fx, 1.62, fz]), size: Object.freeze([0.82, 0.82]), tint: 0x54c2d4 }),
    Object.freeze({ kind: 'jet', position: Object.freeze([fx, 2.82, fz]), size: Object.freeze([0.13, 0.88]), tint: 0x7ee7f7 }),
    Object.freeze({ kind: 'cascade', position: Object.freeze([fx, 1.09, +(fz + 0.52).toFixed(4)]), size: Object.freeze([0.36, 0.94]) }),
    Object.freeze({ kind: 'cascade', position: Object.freeze([fx, 1.09, +(fz - 0.52).toFixed(4)]), size: Object.freeze([0.36, 0.94]), rotation: Object.freeze([0, Math.PI, 0]) }),
    Object.freeze({ kind: 'cascade', position: Object.freeze([+(fx + 0.52).toFixed(4), 1.09, fz]), size: Object.freeze([0.36, 0.94]), rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) }),
    Object.freeze({ kind: 'cascade', position: Object.freeze([+(fx - 0.52).toFixed(4), 1.09, fz]), size: Object.freeze([0.36, 0.94]), rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]) }),
  ]);

  const clothParts = Object.freeze([
    Object.freeze({ position: Object.freeze([mapper.toX(58), mapper.toY(grade + 42), mapper.toZ(124.5)]), size: Object.freeze([0.95, 2.1]), tint: 0x2c5680, pin: 'top', amplitude: 0.08, phase: 0.2 }),
    Object.freeze({ position: Object.freeze([mapper.toX(96), mapper.toY(grade + 42), mapper.toZ(124.5)]), size: Object.freeze([0.95, 2.1]), tint: 0xc49438, pin: 'top', amplitude: 0.08, phase: 1.4 }),
    Object.freeze({ position: Object.freeze([mapper.toX(58), mapper.toY(grade + 42), mapper.toZ(26.5)]), size: Object.freeze([0.95, 2.1]), tint: 0xc49438, pin: 'top', amplitude: 0.08, phase: 2.1 }),
    Object.freeze({ position: Object.freeze([mapper.toX(96), mapper.toY(grade + 42), mapper.toZ(26.5)]), size: Object.freeze([0.95, 2.1]), tint: 0x2c5680, pin: 'top', amplitude: 0.08, phase: 3.3 }),
  ]);

  return finalizeCivicHandleV32(id, g, ctx, vs, grade, {
    foundationMeta,
    waterFeatures,
    clothParts,
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Colonnaded octagonal griffin fountain plaza pavilion with multi-tier live water features and civic banners',
      deck,
      clearPassage,
      canopyY: 72,
    },
  });
}

// 16. Vaulted Colonnade Striped-Awning Arcade Market (W01 P1 + C: Soft Wind Awnings + Cut Clerestory + Deep Plinth!)
function buildArcadeMarketV3(id, ctx) {
  const vs = VS_CPLX;
  const grade = 14; // -1.09375m slope-ready foundation
  const g = grid(206, 180, 188, vs);
  const stone = calmAshlarV32(0x8a7f70, 0xb8aa96);
  const plinth = calmAshlarV32(0x4d463e, 0x6b6257);
  const plaster = calmPlasterV32(0xdfd2bc);
  const oak = calmPlankV32(0x5e3e29);
  const roof = calmRoofV32(0x7d3f32);
  const brass = calmMetalV32(0xc79a42);

  // Contoured market colonnade plinth (x = 14..191, z = 16..171, NO flat [0..205, 0..187] square pad!)
  stampWingPlinthV32(g, 14, 16, 191, 171, grade + 1, plinth, stone);
  g.box(16, grade - 2, 18, 189, grade, 169, stone);
  const deck = { x0: 16, x1: 189, z0: 18, z1: 169, y: grade };

  // West (x=16..76) & East (x=129..189) vaulted stone colonnade aisles (voxel block-awnings replaced by C clothParts!)
  for (const [ax0, ax1, isWest] of [[16, 76, true], [129, 189, false]]) {
    g.box(ax0, grade + 1, 18, ax1, 68, 168, stone);
    g.clearBox(ax0 + 6, grade + 1, 24, ax1 - 6, 62, 162);
    for (let bz = 34; bz <= 154; bz += 30) {
      g.clearBox(ax0 - 2, grade + 1, bz - 8, ax1 + 2, 52, bz + 8);
    }
    // Timber stall counters inside arcade bays
    const sx = isWest ? 56 : 135;
    for (const sz of [38, 86, 134]) {
      g.box(sx, grade + 1, sz, sx + 14, grade + 13, sz + 20, oak);
    }
  }

  // High 2F-3F clerestory basilica market nave spanning overhead across x = 44..161, y = 68..179
  g.box(44, 68, 20, 161, 124, 166, plaster);
  g.clearBox(50, 68, 26, 155, 120, 160);
  // Real cut-through open clerestory ventilation arches (zero fake emissive_glass blocks!)
  for (let wz = 38; wz <= 146; wz += 27) {
    g.clearBox(43, 84, wz, 51, 108, wz + 10);
    g.clearBox(154, 84, wz, 162, 108, wz + 10);
  }

  // Vaulted pitched market basilica roof peaking at y = 179
  g.box(38, 122, 20, 167, 125, 166, oak);
  g.clearBox(50, 122, 26, 155, 124, 160);
  for (let i = 0; i <= 62; i += 1) {
    const xl = 38 + i;
    const xr = 167 - i;
    if (xl > xr) break;
    const ry = 125 + Math.floor(i * 0.84);
    g.box(xl, ry - 1, 16, Math.min(xr, xl + 3), ry + 1, 170, roof);
    g.box(Math.max(xl, xr - 3), ry - 1, 16, xr, ry + 1, 170, roof);
  }
  g.box(98, 172, 22, 107, 179, 164, brass);

  // Unobstructed central bazaar thoroughfare straight through +Z to -Z
  const clearPassage = { x0: 84, x1: 121, y0: grade + 1, y1: grade + 48, z0: 18, z1: 169 };
  g.clearBox(84, grade + 1, 16, 121, grade + 48, 171);

  const mapper = makeGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);
  const clothParts = Object.freeze([
    // West colonnade inclined merchant awnings
    Object.freeze({ position: Object.freeze([mapper.toX(11.5), mapper.toY(grade + 38), mapper.toZ(49)]), size: Object.freeze([2.8, 1.45]), rotation: Object.freeze([-0.88, -Math.PI * 0.5, 0]), tint: 0xb53737, pin: 'top', amplitude: 0.07, phase: 0.1 }),
    Object.freeze({ position: Object.freeze([mapper.toX(11.5), mapper.toY(grade + 38), mapper.toZ(94)]), size: Object.freeze([2.8, 1.45]), rotation: Object.freeze([-0.88, -Math.PI * 0.5, 0]), tint: 0xd49a38, pin: 'top', amplitude: 0.07, phase: 0.9 }),
    Object.freeze({ position: Object.freeze([mapper.toX(11.5), mapper.toY(grade + 38), mapper.toZ(139)]), size: Object.freeze([2.8, 1.45]), rotation: Object.freeze([-0.88, -Math.PI * 0.5, 0]), tint: 0xb53737, pin: 'top', amplitude: 0.07, phase: 1.8 }),
    // East colonnade inclined merchant awnings
    Object.freeze({ position: Object.freeze([mapper.toX(194.5), mapper.toY(grade + 38), mapper.toZ(49)]), size: Object.freeze([2.8, 1.45]), rotation: Object.freeze([-0.88, Math.PI * 0.5, 0]), tint: 0x2f5a87, pin: 'top', amplitude: 0.07, phase: 0.4 }),
    Object.freeze({ position: Object.freeze([mapper.toX(194.5), mapper.toY(grade + 38), mapper.toZ(94)]), size: Object.freeze([2.8, 1.45]), rotation: Object.freeze([-0.88, Math.PI * 0.5, 0]), tint: 0xc98b32, pin: 'top', amplitude: 0.07, phase: 1.3 }),
    Object.freeze({ position: Object.freeze([mapper.toX(194.5), mapper.toY(grade + 38), mapper.toZ(139)]), size: Object.freeze([2.8, 1.45]), rotation: Object.freeze([-0.88, Math.PI * 0.5, 0]), tint: 0x2f5a87, pin: 'top', amplitude: 0.07, phase: 2.2 }),
    // Front bazaar entrance hanging guild pennants
    Object.freeze({ position: Object.freeze([mapper.toX(72), mapper.toY(grade + 44), mapper.toZ(170.5)]), size: Object.freeze([1.05, 2.8]), tint: 0xa83232, pin: 'top', amplitude: 0.09, phase: 0.5 }),
    Object.freeze({ position: Object.freeze([mapper.toX(133), mapper.toY(grade + 44), mapper.toZ(170.5)]), size: Object.freeze([1.05, 2.8]), tint: 0x2f5a87, pin: 'top', amplitude: 0.09, phase: 1.9 }),
  ]);

  return finalizeCivicHandleV32(id, g, ctx, vs, grade, {
    foundationMeta,
    clothParts,
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Three-story vaulted colonnade arcade market with wind-animated merchant awnings and bazaar stalls',
      deck,
      clearPassage,
      canopyY: 68,
    },
  });
}

// 17. Stone Bridgehead Iron-Grate Customs Guardhouse (184 x 218 x 148 @ 1/16m — walkable house())
function buildBridgeheadCustomsV3(id, ctx) {
  const cfg = {
    vs: VS_BLDG,
    dims: [184, 218, 148],
    plan: [40, 174, 16, 128],
    plate: 110,
    rise: 34,
    hip: false,
    over: 6,
    halfTimber: true,
    wallLo: 0x676d78,
    wallHi: 0xd6cbb8,
    woodHex: 0x543826,
    floorHex: 0x7d573b,
    roofHex: 0x3b4857,
    metalHex: 0x454c56,
    brassHex: 0xc29340,
    paneHex: 0x4a6275,
    roomKind0: 'customs_inspection',
    roomKind1: 'harbormaster_ledger',
    skipWestWindows: true,
    skipWestPilasters: true,
  };
  return finishCivicHouseW07(id, ctx, cfg, ({ g, lodLevel, stoneQuoin, oak, cover, metal, brass, grade, floor }) => {
    g.box(6, grade, 10, 39, 180, 136, stoneQuoin);
    g.box(4, grade, 8, 40, grade + 16, 138, metal);
    g.box(4, floor - 1, 8, 40, floor + 1, 138, metal);
    g.box(4, 126, 8, 40, 128, 138, metal);
    for (const pz of [22, 56, 90, 124]) {
      g.box(3, grade, pz - 3, 6, 168, pz + 3, stoneQuoin);
    }
    for (const az of [38, 73, 108]) {
      for (const ay of [grade + 28, grade + 78, grade + 126]) {
        g.clearBox(6, ay, az - 1, 7, ay + 14, az + 1);
        g.box(8, ay, az - 1, 8, ay + 14, az + 1, metal);
      }
    }
    for (const ay of [grade + 78, grade + 126]) {
      g.clearBox(21, ay, 10, 24, ay + 14, 11);
      g.box(21, ay, 12, 24, ay + 14, 12, metal);
      g.clearBox(21, ay, 135, 24, ay + 14, 136);
      g.box(21, ay, 134, 24, ay + 14, 134, metal);
    }
    g.box(4, 181, 8, 41, 184, 138, metal);
    for (let mx = 5; mx <= 37; mx += 8) {
      g.box(mx, 185, 8, mx + 4, 191, 11, stoneQuoin);
      g.box(mx, 185, 135, mx + 4, 191, 138, stoneQuoin);
    }
    for (let mz = 16; mz <= 128; mz += 10) {
      g.box(4, 185, mz, 7, 191, mz + 5, stoneQuoin);
      g.box(38, 185, mz, 41, 191, mz + 5, stoneQuoin);
    }
    for (let i = 0; i <= 13; i += 1) {
      g.box(10 + i, 185 + i * 2, 24 + i, 35 - i, 187 + i * 2, 122 - i, cover);
    }
    g.box(21, 210, 70, 24, 217, 76, brass);

    for (const bz of [34, 72, 110]) {
      g.box(174, grade, bz - 3, 179, floor - 2, bz + 3, stoneQuoin);
      g.box(179, grade + 14, bz - 1, 181, grade + 18, bz + 1, brass);
      g.box(174, floor - 3, bz - 2, 178, floor + 2, bz + 2, oak);
    }

    for (let gx = 12; gx <= 32; gx += 4) {
      g.box(gx, 34, 136, gx + 1, 64, 137, metal);
    }
    g.box(10, grade, 140, 15, 38, 144, metal);
    g.box(12, 39, 141, 14, 90, 143, calmStripedAwningW07(0xb83232, 0xf0d26b, lodLevel));
  });
}

// 18. Masonry Sewer Arch Iron-Sluice Gate Vault (172 x 180 x 138 @ 1/16m — bridge_aqueduct)
function buildSewerSluiceVaultV3(id, ctx) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const vs = VS_BLDG;
  const grade = 16;
  const g = grid(172, 180, 138, vs);
  const basalt = calmAshlarW07(0x3b4049, 0x555c69, lodLevel);
  const ashlar = calmAshlarW07(0x747b87, 0x8a92a0, lodLevel);
  const plaster = calmPlasterW07(0xd4c8b4, lodLevel);
  const oak = calmPlankW07(0x573b28, lodLevel);
  const roof = calmRoofW07(0x3a4654, lodLevel);
  const iron = calmMetalW07(0x434a54, lodLevel);
  const brass = calmMetalW07(0xc29340, lodLevel);
  const pane = calmMetalW07(0x4c687c, lodLevel);
  const canalWater = calmRoofW07(0x288291, lodLevel);

  g.box(0, 0, 0, 171, 18, 137, basalt);
  g.box(28, 19, 4, 88, 20, 133, canalWater);
  g.box(0, 19, 0, 27, 54, 137, basalt);
  g.box(89, 19, 0, 171, 54, 137, basalt);

  g.box(0, 34, 0, 27, 36, 137, ashlar);
  g.box(89, 34, 0, 171, 36, 137, ashlar);
  g.box(0, 52, 0, 27, 54, 137, ashlar);
  g.box(89, 52, 0, 171, 54, 137, ashlar);
  for (let pz = 12; pz <= 124; pz += 22) {
    g.box(0, 19, pz, 4, 54, pz + 5, ashlar);
    g.box(167, 19, pz, 171, 54, pz + 5, ashlar);
  }
  for (const px of [10, 106, 132, 156]) {
    g.box(px, 19, 0, px + 5, 54, 4, ashlar);
    g.box(px, 19, 133, px + 5, 54, 137, ashlar);
  }

  const deck = { x0: 14, x1: 141, z0: 86, z1: 119, y: 54 };
  for (let x = 14; x <= 141; x += 1) {
    const inSpan = x >= 28 && x <= 88;
    const t = inSpan ? Math.abs(x - 58) / 30 : 1;
    const archTop = inSpan ? 53 + Math.round((1 - t * t) * 4) : 53;
    const archBot = archTop - 5;
    g.box(x, archBot, 86, x, archTop, 119, ashlar);
    const isPier = (x - 14) % 18 <= 2;
    g.box(x, archTop - 2, 83, x, archTop + (isPier ? 12 : 10), 85, isPier ? brass : ashlar);
    g.box(x, archTop - 2, 120, x, archTop + (isPier ? 12 : 10), 122, isPier ? brass : ashlar);
  }

  const underVoid = { x0: 34, x1: 82, y0: 22, y1: 48, z0: 80, z1: 125 };
  g.clearBox(34, 22, 80, 82, 48, 125);
  g.clearBox(14, 58, 86, 141, 156, 119);

  g.box(24, 50, 70, 92, 66, 78, ashlar);
  for (let sx = 32; sx <= 84; sx += 5) {
    g.box(sx, 21, 74, sx + 1, 64, 76, iron);
  }
  g.box(30, 67, 72, 86, 70, 77, iron);
  g.ellipsoid(42, 72, 75, 5, 5, 3, brass);
  g.ellipsoid(74, 72, 75, 5, 5, 3, brass);

  g.box(94, 55, 12, 165, 130, 78, plaster);
  for (const [qx, qz] of [[94, 12], [161, 12], [94, 74], [161, 74]]) {
    g.box(qx - 1, 55, qz - 1, qx + 5, 128, qz + 5, ashlar);
  }
  for (const by of [55, 90, 125]) {
    g.box(93, by, 11, 166, by + 2, 13, oak);
    g.box(93, by, 77, 166, by + 2, 79, oak);
    g.box(93, by, 11, 95, by + 2, 79, oak);
    g.box(164, by, 11, 166, by + 2, 79, oak);
  }
  for (const px of [112, 130, 148]) {
    g.box(px, 55, 78, px + 2, 126, 80, oak);
    g.box(px, 55, 10, px + 2, 126, 12, oak);
  }
  for (const pz of [28, 46, 62]) {
    g.box(92, 55, pz, 94, 126, pz + 2, oak);
    g.box(165, 55, pz, 167, 126, pz + 2, oak);
  }
  for (const wx of [112, 146]) {
    for (const wy of [66, 100]) {
      stampWindowRevealW07(g, null, { axis: 'z', wallOuter: 78, inwardSign: -1, centerU: wx, y0: wy, halfU: 5, height: 13, frameFn: ashlar, mullionFn: brass, paneFn: pane, shutterFn: oak });
      stampWindowRevealW07(g, null, { axis: 'z', wallOuter: 12, inwardSign: 1, centerU: wx, y0: wy, halfU: 5, height: 13, frameFn: ashlar, mullionFn: brass, paneFn: pane, shutterFn: oak });
    }
  }
  for (const wz of [30, 60]) {
    for (const wy of [66, 100]) {
      stampWindowRevealW07(g, null, { axis: 'x', wallOuter: 94, inwardSign: 1, centerU: wz, y0: wy, halfU: 5, height: 13, frameFn: ashlar, mullionFn: brass, paneFn: pane, shutterFn: oak });
      stampWindowRevealW07(g, null, { axis: 'x', wallOuter: 165, inwardSign: -1, centerU: wz, y0: wy, halfU: 5, height: 13, frameFn: ashlar, mullionFn: brass, paneFn: pane, shutterFn: oak });
    }
  }
  g.clearBox(124, 55, 12, 135, 80, 13);
  g.box(124, 55, 14, 135, 80, 14, oak);
  g.box(122, 81, 10, 137, 83, 12, ashlar);

  for (let i = 0; i <= 32; i += 1) {
    g.box(92, 131 + i, 10 + i, 167, 133 + i, 80 - i, roof);
  }
  g.box(126, 164, 43, 133, 179, 47, brass);

  stampOctagonalDrum(g, 16, 24, 55, 114, 10, 0, basalt, brass);
  stampOctagonalDome(g, 16, 24, 115, 11, 14, roof, brass, 136);

  const mapper = makeGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);

  return finalizeCivicHandleV32(id, g, ctx, vs, grade, {
    foundationMeta,
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: 'Arched masonry canal sluice bridge with iron grate culvert and two-story control vault',
      deck,
      archRiseCells: 5,
      underVoid,
    },
  });
}

// 19. Wrought-Iron Truss Merchant Signboard Archway Arcade (196 x 180 x 136 @ 1/16m — plaza_pavilion_stall)
function buildMerchantSignArchwayV3(id, ctx) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const vs = VS_BLDG;
  const grade = 16;
  const g = grid(196, 180, 136, vs);
  const plinth = calmAshlarW07(0x454039, 0x5c554c, lodLevel);
  const cobble = calmAshlarW07(0x70695f, 0x877e73, lodLevel);
  const stone = calmAshlarW07(0x8c8275, 0xa39889, lodLevel);
  const plaster = calmPlasterW07(0xe0d3be, lodLevel);
  const oak = calmPlankW07(0x593b27, lodLevel);
  const roof = calmRoofW07(0x6e3b31, lodLevel);
  const iron = calmMetalW07(0x333942, lodLevel);
  const brass = calmMetalW07(0xc99c42, lodLevel);
  const pane = calmMetalW07(0x4f687a, lodLevel);
  const awning = calmStripedAwningW07(0x9e3340, 0xe8dcc2, lodLevel);

  const deck = { x0: 12, x1: 183, z0: 12, z1: 123, y: 16 };
  stampExactEnvelopePlinthW07(g, 12, 183, 12, 123, grade + 1, plinth, cobble, stone);

  for (const [px0, px1] of [[14, 60], [135, 181]]) {
    const isWest = px0 < 98;
    const pMidX = Math.floor((px0 + px1) / 2);
    g.box(px0, 17, 18, px1, 116, 116, plaster);
    for (const [qx, qz] of [[px0, 18], [px1 - 4, 18], [px0, 112], [px1 - 4, 112]]) {
      g.box(qx - 1, 17, qz - 1, qx + 5, 114, qz + 5, stone);
    }
    for (const by of [17, 65, 111]) {
      g.box(px0 - 1, by, 17, px1 + 1, by + 2, 19, oak);
      g.box(px0 - 1, by, 115, px1 + 1, by + 2, 117, oak);
      g.box(px0 - 1, by, 17, px0 + 1, by + 2, 117, oak);
      g.box(px1 - 1, by, 17, px1 + 1, by + 2, 117, oak);
    }
    for (const pz of [36, 56, 76, 96]) {
      g.box(px0 - 2, 17, pz, px0, 112, pz + 2, oak);
      g.box(px1, 17, pz, px1 + 2, 112, pz + 2, oak);
    }
    stampWindowRevealW07(g, null, { axis: 'z', wallOuter: 116, inwardSign: -1, centerU: pMidX, y0: 26, halfU: 9, height: 18, frameFn: oak, mullionFn: brass, paneFn: pane });
    stampWindowRevealW07(g, null, { axis: 'z', wallOuter: 116, inwardSign: -1, centerU: pMidX, y0: 78, halfU: 7, height: 15, frameFn: stone, mullionFn: brass, paneFn: pane, shutterFn: oak });
    for (let p = 0; p < 9; p += 1) {
      g.box(px0 + 4, 56 - Math.floor(p / 2), 117 + p, px1 - 4, 57 - Math.floor(p / 2), 117 + p, awning);
    }
    g.clearBox(pMidX - 6, 17, 18, pMidX + 6, 44, 19);
    g.box(pMidX - 6, 17, 20, pMidX + 6, 44, 20, oak);
    g.box(pMidX - 8, 45, 16, pMidX + 8, 47, 18, stone);
    stampWindowRevealW07(g, null, { axis: 'z', wallOuter: 18, inwardSign: 1, centerU: pMidX, y0: 78, halfU: 7, height: 15, frameFn: stone, mullionFn: brass, paneFn: pane, shutterFn: oak });
    const outerX = isWest ? px0 : px1;
    const outerIn = isWest ? 1 : -1;
    const innerX = isWest ? px1 : px0;
    const innerIn = isWest ? -1 : 1;
    for (const wz of [38, 96]) {
      for (const wy of [30, 78]) {
        stampWindowRevealW07(g, null, { axis: 'x', wallOuter: outerX, inwardSign: outerIn, centerU: wz, y0: wy, halfU: 6, height: 14, frameFn: stone, mullionFn: brass, paneFn: pane, shutterFn: oak });
      }
      stampWindowRevealW07(g, null, { axis: 'x', wallOuter: innerX, inwardSign: innerIn, centerU: wz, y0: 30, halfU: 5, height: 14, frameFn: oak, mullionFn: brass, paneFn: pane });
    }

    for (let i = 0; i <= 23; i += 1) {
      g.box(px0 - 2 + i, 117 + Math.round(i * 1.3), 16, px1 + 2 - i, 119 + Math.round(i * 1.3), 118, roof);
    }
  }

  g.box(56, 72, 44, 139, 75, 90, oak);
  for (let c = 0; c < 6; c += 1) {
    g.box(61, 62 + c * 2, 46, 66 + c, 63 + c * 2, 88, oak);
    g.box(129 - c, 62 + c * 2, 46, 134, 63 + c * 2, 88, oak);
  }
  g.box(56, 76, 44, 139, 126, 90, plaster);
  for (const px of [70, 97, 124]) {
    g.box(px, 76, 90, px + 2, 124, 92, oak);
    g.box(px, 76, 42, px + 2, 124, 44, oak);
  }
  for (const wx of [82, 114]) {
    stampWindowRevealW07(g, null, { axis: 'z', wallOuter: 90, inwardSign: -1, centerU: wx, y0: 86, halfU: 6, height: 16, frameFn: oak, mullionFn: brass, paneFn: pane });
    stampWindowRevealW07(g, null, { axis: 'z', wallOuter: 44, inwardSign: 1, centerU: wx, y0: 86, halfU: 6, height: 16, frameFn: oak, mullionFn: brass, paneFn: pane });
  }
  for (let i = 0; i <= 24; i += 1) {
    g.box(54, 127 + i * 2, 42 + i, 141, 129 + i * 2, 92 - i, roof);
  }
  g.box(94, 174, 65, 101, 179, 69, brass);

  g.box(61, 70, 109, 134, 73, 112, iron);
  g.box(61, 88, 109, 134, 91, 112, iron);
  for (let tx = 64; tx <= 132; tx += 6) {
    g.box(tx, 73, 110, tx + 1, 88, 111, iron);
  }
  g.box(82, 92, 109, 113, 102, 112, brass);
  for (const ex of [78, 98, 118]) {
    g.box(ex - 2, 63, 110, ex + 2, 69, 111, ex === 98 ? brass : 0xffc45c, ex === 98 ? 1 : 'emissive_lamp');
  }
  for (const bz of [28, 68, 108]) {
    g.box(63, 17, bz, 66, 25, bz + 3, stone);
    g.box(129, 17, bz, 132, 25, bz + 3, stone);
  }

  const clearPassage = { x0: 70, x1: 125, y0: 17, y1: 60, z0: 14, z1: 121 };
  g.clearBox(70, 17, 14, 125, 60, 121);

  const mapper = makeGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);

  return finalizeCivicHandleV32(id, g, ctx, vs, grade, {
    foundationMeta,
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Wrought-iron merchant signboard archway and two-story skywalk arcade spanning shopping street',
      deck,
      clearPassage,
      canopyY: 72,
    },
  });
}

// 20. Copper-Eave Municipal Bulletin and Newsstand Kiosk (138 x 178 x 128 @ 1/16m — plaza_pavilion_stall)
function buildMunicipalBulletinKioskV3(id, ctx) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const vs = VS_BLDG;
  const grade = 16;
  const g = grid(138, 178, 128, vs);
  const plinth = calmAshlarW07(0x3e4540, 0x525b55, lodLevel);
  const cobble = calmAshlarW07(0x6c756f, 0x828c85, lodLevel);
  const stone = calmAshlarW07(0x88948b, 0x9ca89f, lodLevel);
  const plaster = calmPlasterW07(0xd9d2c0, lodLevel);
  const oak = calmPlankW07(0x5c3e29, lodLevel);
  const copper = calmRoofW07(0x2e6e60, lodLevel);
  const iron = calmMetalW07(0x3a414a, lodLevel);
  const brass = calmMetalW07(0xc79a44, lodLevel);
  const pane = calmMetalW07(0x4b6a78, lodLevel);
  const parchment = calmPlasterW07(0xead9b5, lodLevel);

  const deck = { x0: 12, x1: 125, z0: 12, z1: 115, y: 16 };
  stampExactEnvelopePlinthW07(g, 12, 125, 12, 115, grade + 1, plinth, cobble, stone);

  g.box(20, 17, 24, 44, 66, 102, stone);
  for (const [qx, qz] of [[20, 24], [41, 24], [20, 99], [41, 99]]) {
    g.box(qx - 1, 17, qz - 1, qx + 4, 65, qz + 4, oak);
  }
  g.box(23, 28, 102, 41, 54, 104, oak);
  g.box(25, 31, 104, 39, 51, 105, parchment);
  g.box(22, 54, 102, 42, 56, 106, brass);
  g.box(44, 30, 38, 46, 56, 88, oak);
  g.box(46, 33, 42, 47, 53, 84, parchment);
  g.box(44, 56, 36, 48, 58, 90, brass);
  for (const pz of [44, 64, 82]) {
    g.box(18, 17, pz, 20, 64, pz + 2, oak);
  }
  stampWindowRevealW07(g, null, { axis: 'x', wallOuter: 20, inwardSign: 1, centerU: 54, y0: 32, halfU: 6, height: 15, frameFn: oak, mullionFn: brass, paneFn: pane });
  stampWindowRevealW07(g, null, { axis: 'x', wallOuter: 20, inwardSign: 1, centerU: 74, y0: 32, halfU: 5, height: 15, frameFn: oak, mullionFn: brass, paneFn: pane });
  g.clearBox(27, 17, 24, 37, 46, 25);
  g.box(27, 17, 26, 37, 46, 26, oak);
  g.box(25, 47, 22, 39, 49, 24, brass);

  for (const pz of [26, 64, 100]) {
    g.box(89, 17, pz - 4, 97, 22, pz + 4, stone);
    g.box(90, 23, pz - 3, 96, 66, pz + 3, oak);
    g.box(89, 63, pz - 4, 97, 66, pz + 4, brass);
  }

  g.box(14, 67, 16, 106, 70, 110, copper);
  g.box(24, 71, 28, 94, 116, 98, plaster);
  for (const [qx, qz] of [[24, 28], [91, 28], [24, 95], [91, 95]]) {
    g.box(qx - 1, 71, qz - 1, qx + 4, 115, qz + 4, oak);
  }
  g.box(23, 112, 27, 95, 114, 99, oak);
  stampWindowRevealW07(g, null, { axis: 'z', wallOuter: 98, inwardSign: -1, centerU: 59, y0: 82, halfU: 8, height: 16, frameFn: oak, mullionFn: brass, paneFn: pane });
  stampWindowRevealW07(g, null, { axis: 'z', wallOuter: 28, inwardSign: 1, centerU: 59, y0: 82, halfU: 8, height: 16, frameFn: oak, mullionFn: brass, paneFn: pane });
  stampWindowRevealW07(g, null, { axis: 'x', wallOuter: 24, inwardSign: 1, centerU: 63, y0: 82, halfU: 8, height: 16, frameFn: oak, mullionFn: brass, paneFn: pane });
  stampWindowRevealW07(g, null, { axis: 'x', wallOuter: 94, inwardSign: -1, centerU: 63, y0: 82, halfU: 8, height: 16, frameFn: oak, mullionFn: brass, paneFn: pane });

  for (let i = 0; i <= 36; i += 1) {
    const kick = i < 4 ? 3 - i : 0;
    g.box(16 + i - kick, 117 + i, 20 + i - kick, 102 - i + kick, 119 + i, 106 - i + kick, copper);
  }
  g.box(56, 154, 60, 62, 177, 66, brass);

  placeStreetLamp(g, 114, 17, 98, iron, 0xffcf70, 32);
  g.box(104, 17, 34, 118, 25, 56, oak);
  g.box(104, 17, 66, 118, 25, 88, oak);

  const clearPassage = { x0: 50, x1: 86, y0: 17, y1: 60, z0: 18, z1: 108 };
  g.clearBox(50, 17, 18, 86, 60, 108);

  const mapper = makeGridMapperV32(g, grade);
  const foundationMeta = makeSlopeFoundationMetaV32(mapper);

  return finalizeCivicHandleV32(id, g, ctx, vs, grade, {
    foundationMeta,
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Copper-eave municipal edict bulletin pavilion and newsstand kiosk with gas streetlamp and benches',
      deck,
      clearPassage,
      canopyY: 67,
    },
  });
}

/* ============================================================================
 * Registry & Descriptor Upgrade Table (20 / 20 Full-Pack V3 + 10 W01 V3.2 Polish)
 * ========================================================================== */

export const W01_POLISHED_CIVIC_IDS = Object.freeze(new Set([
  'c1_civic_dawn_crown_twin_belfry_sanctuary',
  'c1_civic_morningstar_stepped_vault_auction_hall',
  'c1_civic_adventurer_guild_grand_headquarters',
  'c1_civic_astral_orrery_alchemical_spire',
  'c1_civic_greyharbor_gantry_drydock_shipyard',
  'c1_civic_three_story_banquet_grand_tavern',
  'c5_civ_carillon_astronomic_clocktower',
  'c5_civ_griffin_basin_fountain_plaza_pavilion',
  'c5_civ_twin_turret_portcullis_gatehouse',
  'c5_civ_vaulted_colonnade_arcade_market',
]));

export const W07_POLISHED_CIVIC_IDS = Object.freeze(new Set([
  'c1_civic_brocade_silk_couture_atelier',
  'c1_civic_copperanvil_blast_mint_armory',
  'c1_civic_emeraldbough_conservatory_herbarium',
  'c1_civic_ironthorn_bastion_magistrate_ward',
  'c1_civic_master_luthier_music_conservatory',
  'c1_civic_royal_coaching_exchange_stables',
  'c5_civ_bridgehead_customs_guardhouse',
  'c5_civ_copper_eave_municipal_bulletin_kiosk',
  'c5_civ_masonry_sewer_sluice_gate_vault',
  'c5_civ_wrought_iron_merchant_sign_archway',
]));

export const LA02_SHIPYARD_KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: 'gantry_hoist',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-4.49219, 11.71875, 0]),
    amplitude: 0.46,
    speed: 1.7,
  }),
]);

const LA02_MODULES = Object.freeze({
  c1_civic_adventurer_guild_grand_headquarters: la02AdventurerGuildHq,
  c1_civic_morningstar_stepped_vault_auction_hall: la02MorningstarAuctionHall,
  c1_civic_brocade_silk_couture_atelier: la02BrocadeSilkAtelier,
  c1_civic_three_story_banquet_grand_tavern: la02ThreeStoryBanquetTavern,
  c1_civic_greyharbor_gantry_drydock_shipyard: la02GreyharborDrydockShipyard,
  c1_civic_astral_orrery_alchemical_spire: la02AstralOrrerySpire,
  c1_civic_dawn_crown_twin_belfry_sanctuary: la02DawnCrownTwinBelfry,
  c1_civic_copperanvil_blast_mint_armory: la02CopperanvilBlastMint,
  c1_civic_emeraldbough_conservatory_herbarium: la02EmeraldboughConservatory,
  c1_civic_master_luthier_music_conservatory: la02MasterLuthierConservatory,
  c1_civic_ironthorn_bastion_magistrate_ward: la04IronthornBastionWard,
  c1_civic_royal_coaching_exchange_stables: la04RoyalCoachingStables,
  c5_civ_twin_turret_portcullis_gatehouse: la04TwinTurretGatehouse,
  c5_civ_carillon_astronomic_clocktower: la04CarillonClocktower,
  c5_civ_griffin_basin_fountain_plaza_pavilion: la04GriffinFountainPavilion,
  c5_civ_vaulted_colonnade_arcade_market: la04VaultedArcadeMarket,
  c5_civ_bridgehead_customs_guardhouse: la04BridgeheadCustoms,
  c5_civ_masonry_sewer_sluice_gate_vault: la04SewerSluiceVault,
  c5_civ_wrought_iron_merchant_sign_archway: la04MerchantSignArchway,
  c5_civ_copper_eave_municipal_bulletin_kiosk: la04MunicipalBulletinKiosk,
});

function normalizeLaHandleGroundY(handle) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const buffers = handle.object3D?.buffers;
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && Array.isArray(buffers) && buffers.length > 0) {
    let bufMinY = Infinity;
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (bufMinY > -0.01 && Number.isFinite(bufMinY)) {
      const seen = new Set();
      for (const buf of buffers) {
        const pos = buf?.positions;
        if (!pos || seen.has(pos)) continue;
        seen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += targetMinY;
        }
        if (buf.bounds?.min && buf.bounds?.max && buf.bounds.min.y > -0.01) {
          buf.bounds.min.y = +(buf.bounds.min.y + targetMinY).toFixed(5);
          buf.bounds.max.y = +(buf.bounds.max.y + targetMinY).toFixed(5);
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + targetMinY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + targetMinY).toFixed(5);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seen.has(arr)) {
          seen.add(arr);
          for (let i = 1; i < arr.length; i += 3) {
            arr[i] += targetMinY;
          }
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && bb.min.y > -0.01) {
          bb.min.y = +(bb.min.y + targetMinY).toFixed(5);
          bb.max.y = +(bb.max.y + targetMinY).toFixed(5);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  return handle;
}

function makeOctagonOutlineXZ(cx, cz, a, b) {
  return Object.freeze([
    Object.freeze([cx + a, cz + b]),
    Object.freeze([cx + b, cz + a]),
    Object.freeze([cx - b, cz + a]),
    Object.freeze([cx - a, cz + b]),
    Object.freeze([cx - a, cz - b]),
    Object.freeze([cx - b, cz - a]),
    Object.freeze([cx + b, cz - a]),
    Object.freeze([cx + a, cz - b]),
  ]);
}

function makeLa04GriffinWaterLayout(lodLevel = 0) {
  const coarse = lodLevel > 0;
  const lowerBottomY = coarse ? 0.5 : 0.4375;
  const lowerRimY = coarse ? 1.125 : 1.0625;
  const upperRimY = 2.5;
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'lower_basin',
        outlineXZ: makeOctagonOutlineXZ(0, 0, 1.04, 0.431),
        bottomY: lowerBottomY,
        levelY: 0.875,
        rimY: lowerRimY,
        waveM: 0.024,
      }),
      Object.freeze({
        id: 'upper_basin',
        outlineXZ: makeOctagonOutlineXZ(0, 0, 0.5, 0.207),
        bottomY: 2.125,
        levelY: 2.3125,
        rimY: upperRimY,
        waveM: 0.018,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'center_jet',
        kind: 'jet',
        source: Object.freeze([0, 2.9375, 0.1875]),
        receiver: 'upper_basin',
        landingXZ: Object.freeze([0, 0.34]),
        apexY: 3.45,
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'cascade_south',
        kind: 'cascade',
        source: Object.freeze([0, upperRimY, 0.8125]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([0, 0.94]),
        widthM: 0.28,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'cascade_north',
        kind: 'cascade',
        source: Object.freeze([0, upperRimY, -0.8125]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([0, -0.94]),
        widthM: 0.28,
        spanXZ: Object.freeze([-1, 0]),
      }),
      Object.freeze({
        id: 'cascade_east',
        kind: 'cascade',
        source: Object.freeze([0.8125, upperRimY, 0]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([0.94, 0]),
        widthM: 0.28,
        spanXZ: Object.freeze([0, -1]),
      }),
      Object.freeze({
        id: 'cascade_west',
        kind: 'cascade',
        source: Object.freeze([-0.8125, upperRimY, 0]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([-0.94, 0]),
        widthM: 0.28,
        spanXZ: Object.freeze([0, 1]),
      }),
    ]),
  });
}

const LA04_GRIFFIN_WATER_LAYOUT_LOD0 = makeLa04GriffinWaterLayout(0);

const LA04_GRIFFIN_WATER_FEATURES = Object.freeze([
  Object.freeze({ kind: 'surface', position: Object.freeze([0, 0.875, 0]), size: Object.freeze([1.96, 1.96]), tint: 0x45abc2, amplitude: 0.024, phase: 0 }),
  Object.freeze({ kind: 'surface', position: Object.freeze([0, 2.3125, 0]), size: Object.freeze([0.96, 0.96]), tint: 0x5bc0d6, amplitude: 0.018, phase: 0.61 }),
  Object.freeze({ kind: 'jet', position: Object.freeze([0, 3.25, 0.1875]), size: Object.freeze([0.12, 0.625]), tint: 0x8ce5f7, amplitude: 0.048, phase: 1.22 }),
  Object.freeze({ kind: 'cascade', position: Object.freeze([0, 1.675, 0.8125]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([0.28, 1.48]), tint: 0x6fd4ea, amplitude: 0.028, phase: 1.83 }),
  Object.freeze({ kind: 'cascade', position: Object.freeze([0, 1.675, -0.8125]), rotation: Object.freeze([0, 3.141593, 0]), size: Object.freeze([0.28, 1.48]), tint: 0x6fd4ea, amplitude: 0.028, phase: 2.44 }),
  Object.freeze({ kind: 'cascade', position: Object.freeze([0.8125, 1.675, 0]), rotation: Object.freeze([0, 1.570796, 0]), size: Object.freeze([0.28, 1.48]), tint: 0x6fd4ea, amplitude: 0.028, phase: 3.05 }),
  Object.freeze({ kind: 'cascade', position: Object.freeze([-0.8125, 1.675, 0]), rotation: Object.freeze([0, -1.570796, 0]), size: Object.freeze([0.28, 1.48]), tint: 0x6fd4ea, amplitude: 0.028, phase: 3.66 }),
]);

function buildLa04GriffinFountainPavilion(id = la04GriffinFountainPavilion.entryId, ctx = {}) {
  const handle = normalizeLaHandleGroundY(la04GriffinFountainPavilion.build(id, ctx));
  handle.waterLayout = makeLa04GriffinWaterLayout(ctx?.lodLevel ?? 0);
  handle.waterFeatures = LA04_GRIFFIN_WATER_FEATURES;
  return handle;
}

function laCivicSpec(mod, vs, span, doorW, doorH, isHouse = true, buildOverride = null) {
  const wrapHandle = (h) => {
    const out = normalizeLaHandleGroundY(h);
    if (out && mod.architecture && !out.architecture) out.architecture = mod.architecture;
    return out;
  };
  return {
    vs,
    gradeCells: mod.spec.grade,
    span,
    isHouse,
    doorW,
    doorH,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    ...(mod.architecture ? { architecture: mod.architecture } : {}),
    ...(mod.buildingMeta ? { buildingMeta: mod.buildingMeta } : {}),
    ...(Array.isArray(mod.colliders) && mod.colliders.length > 0 ? { colliders: mod.colliders } : {}),
    ...(mod.spec.waterBasin ? { waterBasin: mod.spec.waterBasin } : {}),
    build: buildOverride
      ? (id = mod.entryId, ctx = {}) => {
          const out = buildOverride(id, ctx);
          if (out && mod.architecture && !out.architecture) out.architecture = mod.architecture;
          return out;
        }
      : (id = mod.entryId, ctx = {}) => wrapHandle(mod.build(id, ctx)),
  };
}

export const CIVIC_V3_SPECS = Object.freeze({
  c1_civic_morningstar_stepped_vault_auction_hall: laCivicSpec(la02MorningstarAuctionHall, VS_CPLX, [231, 217, 196], 29 * VS_CPLX, 35 * VS_CPLX),
  c1_civic_brocade_silk_couture_atelier: laCivicSpec(la02BrocadeSilkAtelier, VS_BLDG, [185, 220, 140], 29 * VS_BLDG, 42 * VS_BLDG),
  c1_civic_three_story_banquet_grand_tavern: laCivicSpec(la02ThreeStoryBanquetTavern, VS_CPLX, [196, 190, 156], 29 * VS_CPLX, 35 * VS_CPLX),
  c1_civic_greyharbor_gantry_drydock_shipyard: laCivicSpec(la02GreyharborDrydockShipyard, VS_BLDG, [256, 242, 181], 29 * VS_BLDG, 42 * VS_BLDG),
  c1_civic_astral_orrery_alchemical_spire: laCivicSpec(la02AstralOrrerySpire, VS_BLDG, [135, 254, 131], 29 * VS_BLDG, 42 * VS_BLDG),
  c1_civic_adventurer_guild_grand_headquarters: laCivicSpec(la02AdventurerGuildHq, VS_BLDG, [206, 216, 158], 29 * VS_BLDG, 42 * VS_BLDG),
  c1_civic_dawn_crown_twin_belfry_sanctuary: laCivicSpec(la02DawnCrownTwinBelfry, VS_BLDG, [254, 252, 236], 29 * VS_BLDG, 42 * VS_BLDG),
  c1_civic_copperanvil_blast_mint_armory: laCivicSpec(la02CopperanvilBlastMint, VS_BLDG, [187, 182, 158], 29 * VS_BLDG, 42 * VS_BLDG),
  c1_civic_emeraldbough_conservatory_herbarium: laCivicSpec(la02EmeraldboughConservatory, VS_BLDG, [188, 188, 160], 29 * VS_BLDG, 42 * VS_BLDG),
  c1_civic_master_luthier_music_conservatory: laCivicSpec(la02MasterLuthierConservatory, VS_BLDG, [177, 195, 148], 29 * VS_BLDG, 42 * VS_BLDG),
  c1_civic_ironthorn_bastion_magistrate_ward: laCivicSpec(la04IronthornBastionWard, VS_BLDG, [199, 188, 164], 29 * VS_BLDG, 42 * VS_BLDG, true),
  c1_civic_royal_coaching_exchange_stables: laCivicSpec(la04RoyalCoachingStables, VS_BLDG, [209, 180, 180], 29 * VS_BLDG, 42 * VS_BLDG, true),
  c5_civ_twin_turret_portcullis_gatehouse: laCivicSpec(la04TwinTurretGatehouse, VS_BLDG, [233, 224, 119], 40 * VS_BLDG, 48 * VS_BLDG, false),
  c5_civ_carillon_astronomic_clocktower: laCivicSpec(la04CarillonClocktower, VS_BLDG, [133, 249, 135], 1.75, 2.75, false),
  c5_civ_griffin_basin_fountain_plaza_pavilion: laCivicSpec(la04GriffinFountainPavilion, VS_BLDG, [137, 186, 137], 2.25, 2.75, false, buildLa04GriffinFountainPavilion),
  c5_civ_vaulted_colonnade_arcade_market: laCivicSpec(la04VaultedArcadeMarket, VS_BLDG, [227, 199, 166], 38 * VS_BLDG, 48 * VS_BLDG, false),
  c5_civ_bridgehead_customs_guardhouse: laCivicSpec(la04BridgeheadCustoms, VS_BLDG, [187, 177, 156], 29 * VS_BLDG, 42 * VS_BLDG, true),
  c5_civ_masonry_sewer_sluice_gate_vault: laCivicSpec(la04SewerSluiceVault, VS_BLDG, [163, 163, 147], 1.75, 2.75, false),
  c5_civ_wrought_iron_merchant_sign_archway: laCivicSpec(la04MerchantSignArchway, VS_BLDG, [199, 156, 101], 3.25, 2.75, false),
  c5_civ_copper_eave_municipal_bulletin_kiosk: laCivicSpec(la04MunicipalBulletinKiosk, VS_BLDG, [121, 158, 121], 2.0, 2.75, false),
});

export const W01_STATIC_METADATA = Object.freeze({
  c1_civic_dawn_crown_twin_belfry_sanctuary: Object.freeze({
    span: Object.freeze([211, 247, 207]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3.2813,
          kind: "sanctuary_nave",
          x: 0,
          z: -0.2344,
          hx: 5.5078,
          hz: 5.3516,
          doors: Object.freeze([
            Object.freeze({
              x: 0,
              z: 4.3172,
              hx: 1.1328,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -3.2813,
              z: 4.6972,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.2813,
              z: -5.166,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.2813,
              z: 4.6972,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.2813,
              z: -5.166,
              hx: 0.5859,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -4.5703,
              z: 1.0547,
              hx: 0.8231,
              hz: 3.2813,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3.2813,
          ceiling: 3.75,
          kind: "clerestory_gallery",
          x: 0,
          z: -0.2344,
          hx: 5.5078,
          hz: 5.3516,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -3.2813,
              z: 4.6972,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.2813,
              z: -5.166,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.2813,
              z: 4.6972,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.2813,
              z: -5.166,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: -5.0878,
              z: -2.0313,
              hx: 0.42,
              hz: 0.5078,
            }),
            Object.freeze({
              x: 5.0878,
              z: -2.0313,
              hx: 0.42,
              hz: 0.5078,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -4.5703,
              z: 1.0547,
              hx: 0.8231,
              hz: 3.2813,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1.0938,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -8.2422,
          y: -1.09375,
          z: -8.086,
        }),
        Object.freeze({
          x: 8.2422,
          y: -1.09375,
          z: -8.086,
        }),
        Object.freeze({
          x: -8.2422,
          y: -1.09375,
          z: 8.086,
        }),
        Object.freeze({
          x: 8.2422,
          y: -1.09375,
          z: 8.086,
        }),
      ]),
    }),
    clothParts: Object.freeze([
      Object.freeze({
        position: Object.freeze([-5.5078, 5.625, 8.0234]),
        size: Object.freeze([1.3, 4.2]),
        tint: 10036792,
        pin: "top",
        amplitude: 0.11,
        phase: 0,
      }),
      Object.freeze({
        position: Object.freeze([5.4297, 5.625, 8.0234]),
        size: Object.freeze([1.3, 4.2]),
        tint: 13145654,
        pin: "top",
        amplitude: 0.11,
        phase: 1.57,
      }),
    ]),
    glassPanes: Object.freeze([
      Object.freeze({
        position: Object.freeze([-3.2813, 1.6797, 5.2852]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 9356774,
      }),
      Object.freeze({
        position: Object.freeze([-3.2813, 4.5703, 5.2852]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 9356774,
      }),
      Object.freeze({
        position: Object.freeze([-3.2813, 1.6797, -5.7539]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 9356774,
      }),
      Object.freeze({
        position: Object.freeze([-3.2813, 4.5703, -5.7539]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 9356774,
      }),
      Object.freeze({
        position: Object.freeze([3.2813, 1.6797, 5.2852]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 9356774,
      }),
      Object.freeze({
        position: Object.freeze([3.2813, 4.5703, 5.2852]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 9356774,
      }),
      Object.freeze({
        position: Object.freeze([3.2813, 1.6797, -5.7539]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 9356774,
      }),
      Object.freeze({
        position: Object.freeze([3.2813, 4.5703, -5.7539]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 9356774,
      }),
      Object.freeze({
        position: Object.freeze([-5.6758, 4.9219, -2.0313]),
        size: Object.freeze([1.0156, 1.5625]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 9684477,
      }),
      Object.freeze({
        position: Object.freeze([5.6758, 4.9219, -2.0313]),
        size: Object.freeze([1.0156, 1.5625]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 9684477,
      }),
      Object.freeze({
        position: Object.freeze([-5.6758, 4.9219, 1.0938]),
        size: Object.freeze([1.0156, 1.5625]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 9684477,
      }),
      Object.freeze({
        position: Object.freeze([5.6758, 4.9219, 1.0938]),
        size: Object.freeze([1.0156, 1.5625]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 9684477,
      }),
      Object.freeze({
        position: Object.freeze([0, 5.1172, 5.2656]),
        size: Object.freeze([1.4844, 1.4844]),
        tint: 14264411,
      }),
    ]),
  }),
  c1_civic_morningstar_stepped_vault_auction_hall: Object.freeze({
    span: Object.freeze([222, 222, 174]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3.2813,
          kind: "auction_hall",
          x: 0.1953,
          z: -0.9766,
          hx: 6.2109,
          hz: 5.0391,
          doors: Object.freeze([
            Object.freeze({
              x: 0.1953,
              z: 3.2625,
              hx: 1.1328,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -3.4766,
              z: 3.6425,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.4766,
              z: -5.5957,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.8672,
              z: 3.6425,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.8672,
              z: -5.5957,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: -5.5956,
              z: -0.9766,
              hx: 0.42,
              hz: 0.6641,
            }),
            Object.freeze({
              x: 5.9862,
              z: -0.9766,
              hx: 0.42,
              hz: 0.6641,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -5.0781,
              z: 0,
              hx: 0.8231,
              hz: 3.2813,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3.2813,
          ceiling: 3.4375,
          kind: "gallery",
          x: 0.1953,
          z: -0.9766,
          hx: 6.2109,
          hz: 5.0391,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -3.4766,
              z: 3.6425,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.4766,
              z: -5.5957,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.8672,
              z: 3.6425,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.8672,
              z: -5.5957,
              hx: 0.5859,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -5.0781,
              z: 0,
              hx: 0.8231,
              hz: 3.2813,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1.0938,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -8.6719,
          y: -1.09375,
          z: -6.7969,
        }),
        Object.freeze({
          x: 8.6719,
          y: -1.09375,
          z: -6.7969,
        }),
        Object.freeze({
          x: -8.6719,
          y: -1.09375,
          z: 6.7969,
        }),
        Object.freeze({
          x: 8.6719,
          y: -1.09375,
          z: 6.7969,
        }),
      ]),
    }),
    glassPanes: Object.freeze([
      Object.freeze({
        position: Object.freeze([-3.4766, 1.6797, 4.2305]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14205844,
      }),
      Object.freeze({
        position: Object.freeze([-3.4766, 4.5703, 4.2305]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14205844,
      }),
      Object.freeze({
        position: Object.freeze([-3.4766, 1.6797, -6.1836]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14205844,
      }),
      Object.freeze({
        position: Object.freeze([-3.4766, 4.5703, -6.1836]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14205844,
      }),
      Object.freeze({
        position: Object.freeze([3.8672, 1.6797, 4.2305]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14205844,
      }),
      Object.freeze({
        position: Object.freeze([3.8672, 4.5703, 4.2305]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14205844,
      }),
      Object.freeze({
        position: Object.freeze([3.8672, 1.6797, -6.1836]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14205844,
      }),
      Object.freeze({
        position: Object.freeze([3.8672, 4.5703, -6.1836]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14205844,
      }),
      Object.freeze({
        position: Object.freeze([-8.3711, 2.0313, -0.9766]),
        size: Object.freeze([1.3281, 1.25]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 14205844,
      }),
      Object.freeze({
        position: Object.freeze([8.3711, 2.0313, -0.9766]),
        size: Object.freeze([1.3281, 1.25]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 14205844,
      }),
      Object.freeze({
        position: Object.freeze([0.1953, 10.5469, -2.9922]),
        size: Object.freeze([0.9375, 1.4063]),
        tint: 15126428,
      }),
      Object.freeze({
        position: Object.freeze([-1.8203, 10.5469, -0.9766]),
        size: Object.freeze([0.9375, 1.4063]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 15126428,
      }),
      Object.freeze({
        position: Object.freeze([0.1953, 10.5469, 1.0391]),
        size: Object.freeze([0.9375, 1.4063]),
        tint: 15126428,
      }),
      Object.freeze({
        position: Object.freeze([2.2109, 10.5469, -0.9766]),
        size: Object.freeze([0.9375, 1.4063]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 15126428,
      }),
    ]),
  }),
  c1_civic_adventurer_guild_grand_headquarters: Object.freeze({
    span: Object.freeze([232, 206, 153]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3.2813,
          kind: "guild_hall",
          x: -0.8203,
          z: -0.625,
          hx: 6.2109,
          hz: 4.5703,
          doors: Object.freeze([
            Object.freeze({
              x: -0.8203,
              z: 3.1453,
              hx: 1.1328,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -4.4922,
              z: 3.5253,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: -4.4922,
              z: -4.7753,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.8516,
              z: 3.5253,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.8516,
              z: -4.7753,
              hx: 0.5859,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -6.0938,
              z: -0.1172,
              hx: 0.8231,
              hz: 3.2813,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3.2813,
          ceiling: 3.4375,
          kind: "briefing_gallery",
          x: -0.8203,
          z: -0.625,
          hx: 6.2109,
          hz: 4.5703,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -4.4922,
              z: 3.5253,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: -4.4922,
              z: -4.7753,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.8516,
              z: 3.5253,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.8516,
              z: -4.7753,
              hx: 0.5859,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -6.0938,
              z: -0.1172,
              hx: 0.8231,
              hz: 3.2813,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1.0938,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -9.0625,
          y: -1.09375,
          z: -5.9765,
        }),
        Object.freeze({
          x: 9.0625,
          y: -1.09375,
          z: -5.9765,
        }),
        Object.freeze({
          x: -9.0625,
          y: -1.09375,
          z: 5.9765,
        }),
        Object.freeze({
          x: 9.0625,
          y: -1.09375,
          z: 5.9765,
        }),
      ]),
    }),
    clothParts: Object.freeze([
      Object.freeze({
        position: Object.freeze([-3.0469, 3.75, 4.6094]),
        size: Object.freeze([1.15, 3.1]),
        tint: 2509949,
        pin: "top",
        amplitude: 0.1,
        phase: 0.2,
      }),
      Object.freeze({
        position: Object.freeze([1.3281, 3.75, 4.6094]),
        size: Object.freeze([1.15, 3.1]),
        tint: 12749358,
        pin: "top",
        amplitude: 0.1,
        phase: 1.4,
      }),
    ]),
    glassPanes: Object.freeze([
      Object.freeze({
        position: Object.freeze([-4.4922, 1.6797, 4.1133]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14927756,
      }),
      Object.freeze({
        position: Object.freeze([-4.4922, 4.5703, 4.1133]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14927756,
      }),
      Object.freeze({
        position: Object.freeze([-4.4922, 1.6797, -5.3633]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14927756,
      }),
      Object.freeze({
        position: Object.freeze([-4.4922, 4.5703, -5.3633]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14927756,
      }),
      Object.freeze({
        position: Object.freeze([2.8516, 1.6797, 4.1133]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14927756,
      }),
      Object.freeze({
        position: Object.freeze([2.8516, 4.5703, 4.1133]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14927756,
      }),
      Object.freeze({
        position: Object.freeze([2.8516, 1.6797, -5.3633]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14927756,
      }),
      Object.freeze({
        position: Object.freeze([2.8516, 4.5703, -5.3633]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 14927756,
      }),
    ]),
  }),
  c1_civic_astral_orrery_alchemical_spire: Object.freeze({
    span: Object.freeze([160, 255, 125]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3,
          kind: "alchemy_hall",
          x: -0.5938,
          z: -0.0625,
          hx: 3.7813,
          hz: 3.2188,
          doors: Object.freeze([
            Object.freeze({
              x: -0.5938,
              z: 2.3563,
              hx: 0.9063,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -2.8438,
              z: 2.7363,
              hx: 0.4688,
              hz: 0.42,
            }),
            Object.freeze({
              x: -2.8438,
              z: -2.8613,
              hx: 0.4688,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.6563,
              z: 2.7363,
              hx: 0.4688,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.6563,
              z: -2.8613,
              hx: 0.4688,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.5,
              z: 0.4063,
              hx: 0.8075,
              hz: 2,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3,
          ceiling: 2.875,
          kind: "astrolabe_study",
          x: -0.5938,
          z: -0.0625,
          hx: 3.7813,
          hz: 3.2188,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -2.8438,
              z: 2.7363,
              hx: 0.4688,
              hz: 0.42,
            }),
            Object.freeze({
              x: -2.8438,
              z: -2.8613,
              hx: 0.4688,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.6563,
              z: 2.7363,
              hx: 0.4688,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.6563,
              z: -2.8613,
              hx: 0.4688,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.5,
              z: 0.4063,
              hx: 0.8075,
              hz: 2,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 0.875,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -5,
          y: -0.875,
          z: -3.9063,
        }),
        Object.freeze({
          x: 5,
          y: -0.875,
          z: -3.9063,
        }),
        Object.freeze({
          x: -5,
          y: -0.875,
          z: 3.9063,
        }),
        Object.freeze({
          x: 5,
          y: -0.875,
          z: 3.9063,
        }),
      ]),
    }),
    glassPanes: Object.freeze([
      Object.freeze({
        position: Object.freeze([-2.8438, 1.3438, 3.2906]),
        size: Object.freeze([0.9375, 0.9375]),
        tint: 8378101,
      }),
      Object.freeze({
        position: Object.freeze([-2.8438, 4.0313, 3.2906]),
        size: Object.freeze([0.9375, 0.9375]),
        tint: 8378101,
      }),
      Object.freeze({
        position: Object.freeze([-2.8438, 1.3438, -3.4156]),
        size: Object.freeze([0.9375, 0.9375]),
        tint: 8378101,
      }),
      Object.freeze({
        position: Object.freeze([-2.8438, 4.0313, -3.4156]),
        size: Object.freeze([0.9375, 0.9375]),
        tint: 8378101,
      }),
      Object.freeze({
        position: Object.freeze([1.6563, 1.3438, 3.2906]),
        size: Object.freeze([0.9375, 0.9375]),
        tint: 8378101,
      }),
      Object.freeze({
        position: Object.freeze([1.6563, 4.0313, 3.2906]),
        size: Object.freeze([0.9375, 0.9375]),
        tint: 8378101,
      }),
      Object.freeze({
        position: Object.freeze([1.6563, 1.3438, -3.4156]),
        size: Object.freeze([0.9375, 0.9375]),
        tint: 8378101,
      }),
      Object.freeze({
        position: Object.freeze([1.6563, 4.0313, -3.4156]),
        size: Object.freeze([0.9375, 0.9375]),
        tint: 8378101,
      }),
      Object.freeze({
        position: Object.freeze([-0.5938, 8.5625, -1.3875]),
        size: Object.freeze([0.5625, 0.875]),
        tint: 8577279,
      }),
      Object.freeze({
        position: Object.freeze([-1.9188, 8.5625, -0.0625]),
        size: Object.freeze([0.5625, 0.875]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 8577279,
      }),
      Object.freeze({
        position: Object.freeze([-0.5938, 8.5625, 1.2625]),
        size: Object.freeze([0.5625, 0.875]),
        tint: 8577279,
      }),
      Object.freeze({
        position: Object.freeze([0.7313, 8.5625, -0.0625]),
        size: Object.freeze([0.5625, 0.875]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 8577279,
      }),
      Object.freeze({
        position: Object.freeze([-0.5938, 10.4375, -1.3875]),
        size: Object.freeze([0.5625, 0.875]),
        tint: 8577279,
      }),
      Object.freeze({
        position: Object.freeze([-1.9188, 10.4375, -0.0625]),
        size: Object.freeze([0.5625, 0.875]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 8577279,
      }),
      Object.freeze({
        position: Object.freeze([-0.5938, 10.4375, 1.2625]),
        size: Object.freeze([0.5625, 0.875]),
        tint: 8577279,
      }),
      Object.freeze({
        position: Object.freeze([0.7313, 10.4375, -0.0625]),
        size: Object.freeze([0.5625, 0.875]),
        rotation: Object.freeze([0, 1.570796, 0]),
        tint: 8577279,
      }),
    ]),
  }),
  c1_civic_greyharbor_gantry_drydock_shipyard: Object.freeze({
    span: Object.freeze([238, 195, 171]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3.2813,
          kind: "shipwright_workshop",
          x: 4.2578,
          z: -0.0781,
          hx: 4.2578,
          hz: 5.8203,
          doors: Object.freeze([
            Object.freeze({
              x: 4.2578,
              z: 4.9422,
              hx: 1.1328,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: 2.1289,
              z: 5.3222,
              hx: 0.65,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: 0.9375,
              z: 1.6797,
              hx: 0.8231,
              hz: 3.2813,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3.2813,
          ceiling: 3.2813,
          kind: "sail_loft",
          x: 4.2578,
          z: -0.0781,
          hx: 4.2578,
          hz: 5.8203,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: 2.1289,
              z: 5.3222,
              hx: 0.65,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: 0.9375,
              z: 1.6797,
              hx: 0.8231,
              hz: 3.2813,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1.0938,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -9.2969,
          y: -1.09375,
          z: -6.6797,
        }),
        Object.freeze({
          x: 9.2969,
          y: -1.09375,
          z: -6.6797,
        }),
        Object.freeze({
          x: -9.2969,
          y: -1.09375,
          z: 6.6797,
        }),
        Object.freeze({
          x: 9.2969,
          y: -1.09375,
          z: 6.6797,
        }),
      ]),
    }),
    kineticParts: LA02_SHIPYARD_KINETIC_PARTS,
  }),
  c1_civic_three_story_banquet_grand_tavern: Object.freeze({
    span: Object.freeze([200, 212, 169]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3.2813,
          kind: "tavern",
          x: 0.5859,
          z: -0.8594,
          hx: 6.2109,
          hz: 4.7266,
          doors: Object.freeze([
            Object.freeze({
              x: 0.5859,
              z: 3.0672,
              hx: 1.1328,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -3.0859,
              z: 3.4472,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.0859,
              z: -5.166,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 4.2578,
              z: 3.4472,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 4.2578,
              z: -5.166,
              hx: 0.5859,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -4.6875,
              z: -0.1953,
              hx: 0.8231,
              hz: 3.2813,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3.2813,
          ceiling: 3.5938,
          kind: "banquet_gallery",
          x: 0.5859,
          z: -0.8594,
          hx: 6.2109,
          hz: 4.7266,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -3.0859,
              z: 3.4472,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.0859,
              z: -5.166,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 4.2578,
              z: 3.4472,
              hx: 0.5859,
              hz: 0.42,
            }),
            Object.freeze({
              x: 4.2578,
              z: -5.166,
              hx: 0.5859,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -4.6875,
              z: -0.1953,
              hx: 0.8231,
              hz: 3.2813,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1.0938,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -7.8125,
          y: -1.09375,
          z: -6.6015,
        }),
        Object.freeze({
          x: 7.8125,
          y: -1.09375,
          z: -6.6015,
        }),
        Object.freeze({
          x: -7.8125,
          y: -1.09375,
          z: 6.6015,
        }),
        Object.freeze({
          x: 7.8125,
          y: -1.09375,
          z: 6.6015,
        }),
      ]),
    }),
    clothParts: Object.freeze([
      Object.freeze({
        position: Object.freeze([-4.0625, 3.6719, 5.1563]),
        size: Object.freeze([1.15, 2.85]),
        tint: 10234667,
        pin: "top",
        amplitude: 0.1,
        phase: 0.3,
      }),
      Object.freeze({
        position: Object.freeze([5.1563, 3.6719, 5.1563]),
        size: Object.freeze([1.15, 2.85]),
        tint: 12088106,
        pin: "top",
        amplitude: 0.1,
        phase: 1.7,
      }),
    ]),
    glassPanes: Object.freeze([
      Object.freeze({
        position: Object.freeze([-3.0859, 1.6797, 4.0352]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 15122046,
      }),
      Object.freeze({
        position: Object.freeze([-3.0859, 4.5703, 4.0352]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 15122046,
      }),
      Object.freeze({
        position: Object.freeze([-3.0859, 1.6797, -5.7539]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 15122046,
      }),
      Object.freeze({
        position: Object.freeze([-3.0859, 4.5703, -5.7539]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 15122046,
      }),
      Object.freeze({
        position: Object.freeze([4.2578, 1.6797, 4.0352]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 15122046,
      }),
      Object.freeze({
        position: Object.freeze([4.2578, 4.5703, 4.0352]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 15122046,
      }),
      Object.freeze({
        position: Object.freeze([4.2578, 1.6797, -5.7539]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 15122046,
      }),
      Object.freeze({
        position: Object.freeze([4.2578, 4.5703, -5.7539]),
        size: Object.freeze([1.1719, 1.1719]),
        tint: 15122046,
      }),
      Object.freeze({
        position: Object.freeze([-0.8203, 10.3125, 0.9102]),
        size: Object.freeze([1.0156, 1.25]),
        tint: 15911036,
      }),
      Object.freeze({
        position: Object.freeze([-0.8203, 10.3125, -2.6289]),
        size: Object.freeze([1.0156, 1.25]),
        tint: 15911036,
      }),
      Object.freeze({
        position: Object.freeze([1.9922, 10.3125, 0.9102]),
        size: Object.freeze([1.0156, 1.25]),
        tint: 15911036,
      }),
      Object.freeze({
        position: Object.freeze([1.9922, 10.3125, -2.6289]),
        size: Object.freeze([1.0156, 1.25]),
        tint: 15911036,
      }),
    ]),
  }),
  c5_civ_carillon_astronomic_clocktower: Object.freeze({
    span: Object.freeze([125, 254, 125]),
    foundationMeta: Object.freeze({
      plinthDepthM: 0.875,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -3.9063,
          y: -0.875,
          z: -3.9063,
        }),
        Object.freeze({
          x: 3.9063,
          y: -0.875,
          z: -3.9063,
        }),
        Object.freeze({
          x: -3.9063,
          y: -0.875,
          z: 3.9063,
        }),
        Object.freeze({
          x: 3.9063,
          y: -0.875,
          z: 3.9063,
        }),
      ]),
    }),
    kineticParts: Object.freeze([
      Object.freeze({
        node: "minute",
        mode: "clock",
        axis: Object.freeze([0, 0, 1]),
        pivot: Object.freeze([0, 7.4063, 2.125]),
        periodHours: 1,
      }),
      Object.freeze({
        node: "hour",
        mode: "clock",
        axis: Object.freeze([0, 0, 1]),
        pivot: Object.freeze([0, 7.4063, 2.125]),
        periodHours: 12,
      }),
    ]),
  }),
  c5_civ_griffin_basin_fountain_plaza_pavilion: Object.freeze({
    span: Object.freeze([129, 188, 129]),
    foundationMeta: Object.freeze({
      plinthDepthM: 0.875,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -4.0313,
          y: -0.875,
          z: -4.0313,
        }),
        Object.freeze({
          x: 4.0313,
          y: -0.875,
          z: -4.0313,
        }),
        Object.freeze({
          x: -4.0313,
          y: -0.875,
          z: 4.0313,
        }),
        Object.freeze({
          x: 4.0313,
          y: -0.875,
          z: 4.0313,
        }),
      ]),
    }),
    clothParts: Object.freeze([
      Object.freeze({
        position: Object.freeze([-1.2188, 2.625, 3.0625]),
        size: Object.freeze([0.95, 2.1]),
        tint: 2905728,
        pin: "top",
        amplitude: 0.08,
        phase: 0.2,
      }),
      Object.freeze({
        position: Object.freeze([1.1563, 2.625, 3.0625]),
        size: Object.freeze([0.95, 2.1]),
        tint: 12883000,
        pin: "top",
        amplitude: 0.08,
        phase: 1.4,
      }),
      Object.freeze({
        position: Object.freeze([-1.2188, 2.625, -3.0625]),
        size: Object.freeze([0.95, 2.1]),
        tint: 12883000,
        pin: "top",
        amplitude: 0.08,
        phase: 2.1,
      }),
      Object.freeze({
        position: Object.freeze([1.1563, 2.625, -3.0625]),
        size: Object.freeze([0.95, 2.1]),
        tint: 2905728,
        pin: "top",
        amplitude: 0.08,
        phase: 3.3,
      }),
    ]),
    waterFeatures: Object.freeze([
      Object.freeze({
        kind: "surface",
        position: Object.freeze([0, 0.56, 0]),
        size: Object.freeze([2, 2]),
        tint: 3909304,
      }),
      Object.freeze({
        kind: "surface",
        position: Object.freeze([0, 1.62, 0]),
        size: Object.freeze([0.82, 0.82]),
        tint: 5554900,
      }),
      Object.freeze({
        kind: "jet",
        position: Object.freeze([0, 2.82, 0]),
        size: Object.freeze([0.13, 0.88]),
        tint: 8316919,
      }),
      Object.freeze({
        kind: "cascade",
        position: Object.freeze([0, 1.09, 0.52]),
        size: Object.freeze([0.36, 0.94]),
      }),
      Object.freeze({
        kind: "cascade",
        position: Object.freeze([0, 1.09, -0.52]),
        size: Object.freeze([0.36, 0.94]),
        rotation: Object.freeze([0, 3.141592653589793, 0]),
      }),
      Object.freeze({
        kind: "cascade",
        position: Object.freeze([0.52, 1.09, 0]),
        size: Object.freeze([0.36, 0.94]),
        rotation: Object.freeze([0, 1.570796, 0]),
      }),
      Object.freeze({
        kind: "cascade",
        position: Object.freeze([-0.52, 1.09, 0]),
        size: Object.freeze([0.36, 0.94]),
        rotation: Object.freeze([0, -1.570796, 0]),
      }),
    ]),
  }),
  c5_civ_twin_turret_portcullis_gatehouse: Object.freeze({
    span: Object.freeze([194, 198, 125]),
    foundationMeta: Object.freeze({
      plinthDepthM: 1.0938,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -7.5781,
          y: -1.09375,
          z: -4.8828,
        }),
        Object.freeze({
          x: 7.5781,
          y: -1.09375,
          z: -4.8828,
        }),
        Object.freeze({
          x: -7.5781,
          y: -1.09375,
          z: 4.8828,
        }),
        Object.freeze({
          x: 7.5781,
          y: -1.09375,
          z: 4.8828,
        }),
      ]),
    }),
    kineticParts: Object.freeze([
      Object.freeze({
        node: "portcullis",
        mode: "actuator",
        axis: Object.freeze([-1, 0, 0]),
        pivot: Object.freeze([0, 5.3125, 1.0547]),
        amplitude: 0.34,
        speed: 2.2,
      }),
    ]),
    clothParts: Object.freeze([
      Object.freeze({
        position: Object.freeze([-5.0781, 5.9375, 4.8438]),
        size: Object.freeze([1.2, 3.6]),
        tint: 9380900,
        pin: "top",
        amplitude: 0.11,
        phase: 0.1,
      }),
      Object.freeze({
        position: Object.freeze([5, 5.9375, 4.8438]),
        size: Object.freeze([1.2, 3.6]),
        tint: 9380900,
        pin: "top",
        amplitude: 0.11,
        phase: 1.5,
      }),
    ]),
  }),
  c5_civ_vaulted_colonnade_arcade_market: Object.freeze({
    span: Object.freeze([178, 180, 156]),
    foundationMeta: Object.freeze({
      plinthDepthM: 1.0938,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -6.9531,
          y: -1.09375,
          z: -6.0938,
        }),
        Object.freeze({
          x: 6.9531,
          y: -1.09375,
          z: -6.0938,
        }),
        Object.freeze({
          x: -6.9531,
          y: -1.09375,
          z: 6.0938,
        }),
        Object.freeze({
          x: 6.9531,
          y: -1.09375,
          z: 6.0938,
        }),
      ]),
    }),
    clothParts: Object.freeze([
      Object.freeze({
        position: Object.freeze([-7.1484, 2.9688, -3.5156]),
        size: Object.freeze([2.8, 1.45]),
        rotation: Object.freeze([-0.88, -1.5707963267948966, 0]),
        tint: 11876151,
        pin: "top",
        amplitude: 0.07,
        phase: 0.1,
      }),
      Object.freeze({
        position: Object.freeze([-7.1484, 2.9688, 0]),
        size: Object.freeze([2.8, 1.45]),
        rotation: Object.freeze([-0.88, -1.5707963267948966, 0]),
        tint: 13933112,
        pin: "top",
        amplitude: 0.07,
        phase: 0.9,
      }),
      Object.freeze({
        position: Object.freeze([-7.1484, 2.9688, 3.5156]),
        size: Object.freeze([2.8, 1.45]),
        rotation: Object.freeze([-0.88, -1.5707963267948966, 0]),
        tint: 11876151,
        pin: "top",
        amplitude: 0.07,
        phase: 1.8,
      }),
      Object.freeze({
        position: Object.freeze([7.1484, 2.9688, -3.5156]),
        size: Object.freeze([2.8, 1.45]),
        rotation: Object.freeze([-0.88, 1.5707963267948966, 0]),
        tint: 3103367,
        pin: "top",
        amplitude: 0.07,
        phase: 0.4,
      }),
      Object.freeze({
        position: Object.freeze([7.1484, 2.9688, 0]),
        size: Object.freeze([2.8, 1.45]),
        rotation: Object.freeze([-0.88, 1.5707963267948966, 0]),
        tint: 13208370,
        pin: "top",
        amplitude: 0.07,
        phase: 1.3,
      }),
      Object.freeze({
        position: Object.freeze([7.1484, 2.9688, 3.5156]),
        size: Object.freeze([2.8, 1.45]),
        rotation: Object.freeze([-0.88, 1.5707963267948966, 0]),
        tint: 3103367,
        pin: "top",
        amplitude: 0.07,
        phase: 2.2,
      }),
      Object.freeze({
        position: Object.freeze([-2.4219, 3.4375, 5.9766]),
        size: Object.freeze([1.05, 2.8]),
        tint: 11022898,
        pin: "top",
        amplitude: 0.09,
        phase: 0.5,
      }),
      Object.freeze({
        position: Object.freeze([2.3438, 3.4375, 5.9766]),
        size: Object.freeze([1.05, 2.8]),
        tint: 3103367,
        pin: "top",
        amplitude: 0.09,
        phase: 1.9,
      }),
    ]),
  }),
});

export const W07_STATIC_METADATA = Object.freeze({
  c1_civic_brocade_silk_couture_atelier: Object.freeze({
    span: Object.freeze([166, 198, 144]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3,
          kind: "atelier_showroom",
          x: -0.2188,
          z: -0.2188,
          hx: 3.7813,
          hz: 3.0938,
          doors: Object.freeze([
            Object.freeze({
              x: -0.2188,
              z: 2.075,
              hx: 0.9063,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -2.5313,
              z: 2.455,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -2.5313,
              z: -2.8926,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.0938,
              z: 2.455,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.0938,
              z: -2.8926,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.5801,
              z: -1.8438,
              hx: 0.42,
              hz: 0.4063,
            }),
            Object.freeze({
              x: -3.5801,
              z: 1.4063,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.125,
              z: 0.125,
              hx: 0.8075,
              hz: 2,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3,
          ceiling: 2.875,
          kind: "loom_gallery",
          x: -0.2188,
          z: -0.2188,
          hx: 3.7813,
          hz: 3.0938,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -2.5313,
              z: 2.455,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -2.5313,
              z: -2.8926,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.0938,
              z: 2.455,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.0938,
              z: -2.8926,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -0.2188,
              z: -2.8926,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.5801,
              z: -1.8438,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.125,
              z: 0.125,
              hx: 0.8075,
              hz: 2,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -5.1875,
          y: -1,
          z: -4.5,
        }),
        Object.freeze({
          x: 5.1875,
          y: -1,
          z: -4.5,
        }),
        Object.freeze({
          x: -5.1875,
          y: -1,
          z: 4.5,
        }),
        Object.freeze({
          x: 5.1875,
          y: -1,
          z: 4.5,
        }),
      ]),
    }),
  }),
  c1_civic_copperanvil_blast_mint_armory: Object.freeze({
    span: Object.freeze([194, 192, 150]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "copperanvil",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3,
          kind: "mint_foundry",
          x: 0.9688,
          z: -0.0938,
          hx: 4.0938,
          hz: 3.2813,
          doors: Object.freeze([
            Object.freeze({
              x: 0.9688,
              z: 2.3875,
              hx: 0.9063,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -1.5313,
              z: 2.7675,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -1.5313,
              z: -2.9551,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.4688,
              z: 2.7675,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.4688,
              z: -2.9551,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 4.6426,
              z: -1.7188,
              hx: 0.42,
              hz: 0.4063,
            }),
            Object.freeze({
              x: 4.6426,
              z: 1.5313,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -2.25,
              z: 0.4375,
              hx: 0.8075,
              hz: 2,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3,
          ceiling: 2.875,
          kind: "armory_vault",
          x: 0.9688,
          z: -0.0938,
          hx: 4.0938,
          hz: 3.2813,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -1.5313,
              z: 2.7675,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -1.5313,
              z: -2.9551,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.4688,
              z: 2.7675,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.4688,
              z: -2.9551,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 0.9688,
              z: -2.9551,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 4.6426,
              z: -1.7188,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -2.25,
              z: 0.4375,
              hx: 0.8075,
              hz: 2,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -6.0625,
          y: -1,
          z: -4.6875,
        }),
        Object.freeze({
          x: 6.0625,
          y: -1,
          z: -4.6875,
        }),
        Object.freeze({
          x: -6.0625,
          y: -1,
          z: 4.6875,
        }),
        Object.freeze({
          x: 6.0625,
          y: -1,
          z: 4.6875,
        }),
      ]),
    }),
  }),
  c1_civic_emeraldbough_conservatory_herbarium: Object.freeze({
    span: Object.freeze([188, 176, 156]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3,
          kind: "herbarium_conservatory",
          x: -0.7188,
          z: -0.0938,
          hx: 3.9688,
          hz: 3.3438,
          doors: Object.freeze([
            Object.freeze({
              x: -0.7188,
              z: 2.45,
              hx: 0.9063,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -3.1563,
              z: 2.83,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.1563,
              z: -3.0176,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.7188,
              z: 2.83,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.7188,
              z: -3.0176,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -4.2676,
              z: -1.7188,
              hx: 0.42,
              hz: 0.4063,
            }),
            Object.freeze({
              x: -4.2676,
              z: 1.5313,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.8125,
              z: 0.5,
              hx: 0.8075,
              hz: 2,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3,
          ceiling: 2.8125,
          kind: "botanical_gallery",
          x: -0.7188,
          z: -0.0938,
          hx: 3.9688,
          hz: 3.3438,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -3.1563,
              z: 2.83,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.1563,
              z: -3.0176,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.7188,
              z: 2.83,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.7188,
              z: -3.0176,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -0.7188,
              z: -3.0176,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -4.2676,
              z: -1.7188,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.8125,
              z: 0.5,
              hx: 0.8075,
              hz: 2,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -5.875,
          y: -1,
          z: -4.875,
        }),
        Object.freeze({
          x: 5.875,
          y: -1,
          z: -4.875,
        }),
        Object.freeze({
          x: -5.875,
          y: -1,
          z: 4.875,
        }),
        Object.freeze({
          x: 5.875,
          y: -1,
          z: 4.875,
        }),
      ]),
    }),
  }),
  c1_civic_ironthorn_bastion_magistrate_ward: Object.freeze({
    span: Object.freeze([202, 202, 168]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "ironthorn",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3,
          kind: "magistrate_court",
          x: 0.0313,
          z: -0.0938,
          hx: 4.5313,
          hz: 3.4688,
          doors: Object.freeze([
            Object.freeze({
              x: 0.0313,
              z: 2.575,
              hx: 0.9063,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -2.7188,
              z: 2.955,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -2.7188,
              z: -3.1426,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.7813,
              z: 2.955,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.7813,
              z: -3.1426,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -4.08,
              z: -1.7188,
              hx: 0.42,
              hz: 0.4063,
            }),
            Object.freeze({
              x: 4.1426,
              z: -1.7188,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.625,
              z: 0.625,
              hx: 0.8075,
              hz: 2,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3,
          ceiling: 3,
          kind: "warden_gallery",
          x: 0.0313,
          z: -0.0938,
          hx: 4.5313,
          hz: 3.4688,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -2.7188,
              z: 2.955,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -2.7188,
              z: -3.1426,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.7813,
              z: 2.955,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.7813,
              z: -3.1426,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 0.0313,
              z: -3.1426,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -4.08,
              z: -1.7188,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.625,
              z: 0.625,
              hx: 0.8075,
              hz: 2,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -6.3125,
          y: -1,
          z: -5.25,
        }),
        Object.freeze({
          x: 6.3125,
          y: -1,
          z: -5.25,
        }),
        Object.freeze({
          x: -6.3125,
          y: -1,
          z: 5.25,
        }),
        Object.freeze({
          x: 6.3125,
          y: -1,
          z: 5.25,
        }),
      ]),
    }),
  }),
  c1_civic_master_luthier_music_conservatory: Object.freeze({
    span: Object.freeze([178, 210, 162]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3,
          kind: "luthier_atelier",
          x: -0.5313,
          z: -0.5313,
          hx: 3.8438,
          hz: 3.2188,
          doors: Object.freeze([
            Object.freeze({
              x: -0.5313,
              z: 1.8875,
              hx: 0.9063,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -2.9063,
              z: 2.2675,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -2.9063,
              z: -3.3301,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.8438,
              z: 2.2675,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.8438,
              z: -3.3301,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.9551,
              z: -2.1563,
              hx: 0.42,
              hz: 0.4063,
            }),
            Object.freeze({
              x: -3.9551,
              z: 1.0938,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.5,
              z: -0.0625,
              hx: 0.8075,
              hz: 2,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3,
          ceiling: 2.875,
          kind: "recital_conservatory",
          x: -0.5313,
          z: -0.5313,
          hx: 3.8438,
          hz: 3.2188,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -2.9063,
              z: 2.2675,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -2.9063,
              z: -3.3301,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.8438,
              z: 2.2675,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 1.8438,
              z: -3.3301,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -0.5313,
              z: -3.3301,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.9551,
              z: -2.1563,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.5,
              z: -0.0625,
              hx: 0.8075,
              hz: 2,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -5.5625,
          y: -1,
          z: -5.0625,
        }),
        Object.freeze({
          x: 5.5625,
          y: -1,
          z: -5.0625,
        }),
        Object.freeze({
          x: -5.5625,
          y: -1,
          z: 5.0625,
        }),
        Object.freeze({
          x: 5.5625,
          y: -1,
          z: 5.0625,
        }),
      ]),
    }),
  }),
  c1_civic_royal_coaching_exchange_stables: Object.freeze({
    span: Object.freeze([214, 184, 178]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3,
          kind: "coaching_exchange",
          x: 0.0313,
          z: -1.1563,
          hx: 4.1563,
          hz: 3.2188,
          doors: Object.freeze([
            Object.freeze({
              x: 0.0313,
              z: 1.2625,
              hx: 0.9063,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -2.5313,
              z: 1.6425,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -2.5313,
              z: -3.9551,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.5938,
              z: 1.6425,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.5938,
              z: -3.9551,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -3.705,
              z: -2.6563,
              hx: 0.42,
              hz: 0.35,
            }),
            Object.freeze({
              x: -3.705,
              z: -0.1563,
              hx: 0.42,
              hz: 0.35,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.25,
              z: -0.6875,
              hx: 0.8075,
              hz: 2,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3,
          ceiling: 2.875,
          kind: "wayfarer_gallery",
          x: 0.0313,
          z: -1.1563,
          hx: 4.1563,
          hz: 3.2188,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -2.5313,
              z: 1.6425,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -2.5313,
              z: -3.9551,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.5938,
              z: 1.6425,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 2.5938,
              z: -3.9551,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 0.0313,
              z: -3.9551,
              hx: 0.4063,
              hz: 0.42,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -3.25,
              z: -0.6875,
              hx: 0.8075,
              hz: 2,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -6.6875,
          y: -1,
          z: -5.5625,
        }),
        Object.freeze({
          x: 6.6875,
          y: -1,
          z: -5.5625,
        }),
        Object.freeze({
          x: -6.6875,
          y: -1,
          z: 5.5625,
        }),
        Object.freeze({
          x: 6.6875,
          y: -1,
          z: 5.5625,
        }),
      ]),
    }),
  }),
  c5_civ_bridgehead_customs_guardhouse: Object.freeze({
    span: Object.freeze([184, 218, 148]),
    shellSpec: Object.freeze({
      mode: "procedural",
      culture: "morningstar",
      wealthTier: 3,
      rooms: Object.freeze([
        Object.freeze({
          roomId: 1,
          floorId: 0,
          floorY: 0,
          ceiling: 3,
          kind: "customs_inspection",
          x: 0.9688,
          z: -0.0938,
          hx: 3.9063,
          hz: 3.2188,
          doors: Object.freeze([
            Object.freeze({
              x: 0.9688,
              z: 2.325,
              hx: 0.9063,
              hz: 0.8,
            }),
          ]),
          windows: Object.freeze([
            Object.freeze({
              x: -1.4063,
              z: 2.705,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -1.4063,
              z: -2.8926,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.3438,
              z: 2.705,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.3438,
              z: -2.8926,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 4.4551,
              z: -1.7188,
              hx: 0.42,
              hz: 0.4063,
            }),
            Object.freeze({
              x: 4.4551,
              z: 1.5313,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -2.0625,
              z: 0.375,
              hx: 0.8075,
              hz: 2,
              landing: "south",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
        Object.freeze({
          roomId: 2,
          floorId: 1,
          floorY: 3,
          ceiling: 2.875,
          kind: "harbormaster_ledger",
          x: 0.9688,
          z: -0.0938,
          hx: 3.9063,
          hz: 3.2188,
          doors: Object.freeze([]),
          windows: Object.freeze([
            Object.freeze({
              x: -1.4063,
              z: 2.705,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: -1.4063,
              z: -2.8926,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.3438,
              z: 2.705,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 3.3438,
              z: -2.8926,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 0.9688,
              z: -2.8926,
              hx: 0.4063,
              hz: 0.42,
            }),
            Object.freeze({
              x: 4.4551,
              z: -1.7188,
              hx: 0.42,
              hz: 0.4063,
            }),
          ]),
          stairs: Object.freeze([
            Object.freeze({
              x: -2.0625,
              z: 0.375,
              hx: 0.8075,
              hz: 2,
              landing: "north",
            }),
          ]),
          fixed: Object.freeze([]),
        }),
      ]),
    }),
    interiorMode: "procedural",
    foundationMeta: Object.freeze({
      plinthDepthM: 1,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -5.75,
          y: -1,
          z: -4.625,
        }),
        Object.freeze({
          x: 5.75,
          y: -1,
          z: -4.625,
        }),
        Object.freeze({
          x: -5.75,
          y: -1,
          z: 4.625,
        }),
        Object.freeze({
          x: 5.75,
          y: -1,
          z: 4.625,
        }),
      ]),
    }),
  }),
  c5_civ_copper_eave_municipal_bulletin_kiosk: Object.freeze({
    span: Object.freeze([138, 178, 128]),
    foundationMeta: Object.freeze({
      plinthDepthM: 1,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -4.3125,
          y: -1,
          z: -4,
        }),
        Object.freeze({
          x: 4.3125,
          y: -1,
          z: -4,
        }),
        Object.freeze({
          x: -4.3125,
          y: -1,
          z: 4,
        }),
        Object.freeze({
          x: 4.3125,
          y: -1,
          z: 4,
        }),
      ]),
    }),
  }),
  c5_civ_masonry_sewer_sluice_gate_vault: Object.freeze({
    span: Object.freeze([172, 180, 138]),
    foundationMeta: Object.freeze({
      plinthDepthM: 1,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -5.375,
          y: -1,
          z: -4.3125,
        }),
        Object.freeze({
          x: 5.375,
          y: -1,
          z: -4.3125,
        }),
        Object.freeze({
          x: -5.375,
          y: -1,
          z: 4.3125,
        }),
        Object.freeze({
          x: 5.375,
          y: -1,
          z: 4.3125,
        }),
      ]),
    }),
  }),
  c5_civ_wrought_iron_merchant_sign_archway: Object.freeze({
    span: Object.freeze([196, 180, 136]),
    foundationMeta: Object.freeze({
      plinthDepthM: 1,
      slopeAnchors: Object.freeze([
        Object.freeze({
          x: -6.125,
          y: -1,
          z: -4.25,
        }),
        Object.freeze({
          x: 6.125,
          y: -1,
          z: -4.25,
        }),
        Object.freeze({
          x: -6.125,
          y: -1,
          z: 4.25,
        }),
        Object.freeze({
          x: 6.125,
          y: -1,
          z: 4.25,
        }),
      ]),
    }),
  }),
});

function getW01MeasuredSample(id) {
  return W01_STATIC_METADATA[id];
}

function getW07MeasuredSample(id) {
  return W07_STATIC_METADATA[id];
}

function buildV3SplitColliders(id, halfW, halfD, yShift, wallTop, doorW, doorH, throughPassage) {
  const wallT = 0.5;
  const fh = doorW * 0.5;
  const sh = 0.875; // 1.75m side portal half-width
  const sH = 2.75;
  const mk = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) }),
        max: Object.freeze({ x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) }),
      }),
    });

  const back = throughPassage
    ? [
        mk('back_left', 'wall_back_left', -halfW, 0, -halfD, -fh, wallTop, -halfD + wallT),
        mk('back_right', 'wall_back_right', fh, 0, -halfD, halfW, wallTop, -halfD + wallT),
        mk('back_lintel', 'wall_back_lintel', -fh, doorH, -halfD, fh, wallTop, -halfD + wallT),
      ]
    : [mk('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT)];

  return Object.freeze([
    ...(yShift < -1e-4 ? [mk('plinth_base', 'foundation_plinth', -halfW, yShift, -halfD, halfW, 0, halfD)] : []),
    mk('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -fh, wallTop, halfD),
    mk('front_right', 'wall_front_right', fh, 0, halfD - wallT, halfW, wallTop, halfD),
    mk('front_lintel', 'wall_front_lintel', -fh, doorH, halfD - wallT, fh, wallTop, halfD),
    ...back,
    mk('west_wall', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT),
    mk('east_north', 'wall_east_north', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, -sh),
    mk('east_south', 'wall_east_south', halfW - wallT, 0, sh, halfW, wallTop, halfD - wallT),
    mk('east_lintel', 'wall_east_lintel', halfW - wallT, sH, -sh, halfW, wallTop, sh),
  ]);
}

export function upgradeCivicMastercraftEntry(entry) {
  const spec = CIVIC_V3_SPECS[entry.id];
  if (!spec) return entry;

  const la02 = LA02_MODULES[entry.id];
  const isW01 = !la02 && W01_POLISHED_CIVIC_IDS.has(entry.id);
  const isW07 = !la02 && W07_POLISHED_CIVIC_IDS.has(entry.id);
  const isPolished = isW01 || isW07;
  const w01Sample = isW01 ? getW01MeasuredSample(entry.id) : isW07 ? getW07MeasuredSample(entry.id) : null;
  const { vs, doorW, doorH, build } = spec;
  const span = isPolished ? w01Sample.span : spec.span;
  const gradeCells = la02 ? (spec.gradeCells ?? 14) : isPolished ? (spec.gradeCells ?? 14) : 4;
  const yShift = -(gradeCells * vs);
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const halfW = +(w / 2).toFixed(5);
  const halfD = +(d / 2).toFixed(5);

  const base = entry.buildingMeta;
  const storyM = vs === VS_CPLX ? +(42 * vs).toFixed(6) : 3;
  const throughPassage = base.portals.some((pt) => pt.normal.z < 0);

  const portals = Object.freeze(
    base.portals.map((pt, idx) =>
      Object.freeze({
        ...pt,
        center:
          idx === 0
            ? Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(4), z: halfD })
            : pt.normal.z < 0
              ? Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(4), z: -halfD })
              : Object.freeze({ x: halfW, y: 1.375, z: 0 }),
        width: idx === 0 || pt.normal.z < 0 ? +doorW.toFixed(5) : pt.width,
        height: idx === 0 || pt.normal.z < 0 ? +doorH.toFixed(5) : pt.height,
        thresholdY: 0,
      })
    )
  );

  const floors = Object.freeze(
    base.floors.map((fl, idx) => {
      const topY = idx === 0 ? 0 : idx === 1 ? storyM : Math.max(fl.topY, +(storyM * idx).toFixed(4));
      return Object.freeze({
        ...fl,
        floorId: idx,
        bottomY: idx === 0 ? +yShift.toFixed(5) : +(topY - 3 * vs).toFixed(5),
        topY,
        y: topY,
        minX: +(-halfW + 0.75).toFixed(3),
        maxX: +(halfW - 0.75).toFixed(3),
        minZ: +(-halfD + 0.75).toFixed(3),
        maxZ: +(halfD - 0.75).toFixed(3),
      });
    })
  );

  const wallTop = Math.max(6.0, +(h + yShift - 2.0).toFixed(3));
  const defaultColliders = buildV3SplitColliders(entry.id, halfW, halfD, yShift, wallTop, doorW, doorH, throughPassage);
  const modBm = spec.buildingMeta;
  const colliders =
    Array.isArray(spec.colliders) && spec.colliders.length > 0
      ? spec.colliders
      : Array.isArray(modBm?.colliders) && modBm.colliders.length > 0
        ? modBm.colliders
        : defaultColliders;
  const finalFloors = Array.isArray(modBm?.floors) && modBm.floors.length > 0 ? modBm.floors : floors;
  const finalStories = Number.isFinite(modBm?.stories) ? modBm.stories : base.stories;

  const upgraded = upgrade(entry, build, vs, span, {
    colliders,
    allowSubmergedBelowZero: true,
  });

  const shiftedBounds = Object.freeze({
    min: Object.freeze({
      x: upgraded.bounds.min.x,
      y: +yShift.toFixed(5),
      z: upgraded.bounds.min.z,
    }),
    max: Object.freeze({
      x: upgraded.bounds.max.x,
      y: +(h + yShift).toFixed(5),
      z: upgraded.bounds.max.z,
    }),
  });

  const buildingMeta = Object.freeze({
    ...base,
    ...(modBm ?? {}),
    stories: finalStories,
    doorClearWidthM: +doorW.toFixed(5),
    doorClearHeightM: +doorH.toFixed(5),
    floors: finalFloors,
    portals,
    colliders,
    zeroFloatingVoxelsVerified: true,
  });

  if (la02) {
    const minY = +yShift.toFixed(5);
    const foundationMeta = Object.freeze({
      plinthDepthM: +(-yShift).toFixed(4),
      slopeAnchors: Object.freeze([
        Object.freeze({ x: +(-halfW).toFixed(4), y: minY, z: +(-halfD).toFixed(4) }),
        Object.freeze({ x: +halfW.toFixed(4), y: minY, z: +(-halfD).toFixed(4) }),
        Object.freeze({ x: +(-halfW).toFixed(4), y: minY, z: +halfD.toFixed(4) }),
        Object.freeze({ x: +halfW.toFixed(4), y: minY, z: +halfD.toFixed(4) }),
      ]),
    });
    return Object.freeze({
      ...upgraded,
      bounds: shiftedBounds,
      colliders,
      buildingMeta,
      interiorMode: 'procedural',
      spec: la02.spec,
      facadePlan: la02.facadePlan,
      interiorMeta: la02.interiorMeta,
      ...(spec.architecture ? { architecture: spec.architecture } : {}),
      foundationMeta,
      ...(la02.spec.waterBasin ? { waterBasin: la02.spec.waterBasin } : {}),
      ...(entry.id === 'c5_civ_griffin_basin_fountain_plaza_pavilion'
        ? { waterLayout: LA04_GRIFFIN_WATER_LAYOUT_LOD0 }
        : {}),
      ...(entry.id === 'c1_civic_greyharbor_gantry_drydock_shipyard'
        ? { kineticParts: LA02_SHIPYARD_KINETIC_PARTS }
        : {}),
      ...(entry.id === 'c1_civic_dawn_crown_twin_belfry_sanctuary'
        ? {
            monumentSpec: TWIN_BELFRY_SANCTUARY_MONUMENT_SPEC,
            buildMonumentSlice: buildTwinBelfrySanctuaryMonumentSlice,
          }
        : {}),
    });
  }

  if (!isPolished) {
    return Object.freeze({
      ...upgraded,
      bounds: shiftedBounds,
      colliders,
      buildingMeta,
    });
  }

  return Object.freeze({
    ...upgraded,
    bounds: shiftedBounds,
    colliders,
    buildingMeta,
    ...(w01Sample.shellSpec ? { shellSpec: w01Sample.shellSpec } : {}),
    ...(w01Sample.interiorMode ? { interiorMode: w01Sample.interiorMode } : {}),
    ...(w01Sample.foundationMeta ? { foundationMeta: w01Sample.foundationMeta } : {}),
    ...(w01Sample.kineticParts ? { kineticParts: w01Sample.kineticParts } : {}),
    ...(w01Sample.clothParts ? { clothParts: w01Sample.clothParts } : {}),
    ...(w01Sample.glassPanes ? { glassPanes: w01Sample.glassPanes } : {}),
    ...(w01Sample.waterFeatures ? { waterFeatures: w01Sample.waterFeatures } : {}),
    ...(entry.id === 'c1_civic_dawn_crown_twin_belfry_sanctuary'
      ? {
          monumentSpec: TWIN_BELFRY_SANCTUARY_MONUMENT_SPEC,
          buildMonumentSlice: buildTwinBelfrySanctuaryMonumentSlice,
        }
      : {}),
  });
}
