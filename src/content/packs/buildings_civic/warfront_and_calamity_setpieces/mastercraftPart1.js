/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/mastercraftPart1.js
 * Session 2 Voxel V3.2 Wave W06 (Carbon-09): Part 1 V3.2 Mastercraft polish for
 * pack_c8_warfront_and_calamity_setpieces (10 civic/warfront/relief structures with deep
 * stepped slope foundations, 4-facade architectural relief, and soft clothParts + 2 micro-props).
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth Three.js primitives,
 *   zero external IP terms, and zero module-top-level Three.js / VoxelCraftGrid allocations.
 */

import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la14FrontlineCommandCamp from './la14_frontline_command_camp.js';
import * as la14BeaconSignalTower from './la14_beacon_signal_tower.js';
import * as la14FieldTriagePavilion from './la14_field_triage_pavilion.js';
import * as la14PatrolWatchPost from './la14_patrol_watch_post.js';
import * as la14CalamityObservatoryPavilion from './la14_calamity_observatory_pavilion.js';
import * as la14AlarmBronzeBelfry from './la14_alarm_bronze_belfry.js';
import * as la14RefugeeReliefShelter from './la14_refugee_relief_shelter.js';
import * as la14PostwarRepairScaffolding from './la14_postwar_repair_scaffolding.js';
import * as la14PorridgeCauldronShed from './la14_porridge_cauldron_shed.js';
import * as la14DonationSupplyDepot from './la14_donation_supply_depot.js';

const BLDG_VS = 0.0625;
const PROP_VS = 0.0075;
const DY = 18;
const SUB_SHIFT_M = DY * BLDG_VS; // 1.125m exact dyadic float

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';

// Quantized directional material painters (each produces a 17-step coherent material palette)
const graniteAshlar = paint('ashlar', 0x7e786e);
const darkBastionStone = paint('ashlar', 0x58544e);
const warmLimestone = paint('ashlar', 0xa69b88);
const calamitySlateStone = paint('ashlar', 0x5e6577);
const blueBrick = paint('ashlar', 0x67717c);
const redHearthBrick = paint('ashlar', 0x8e4733);

// Horizontal stone-flagging painters (tile courses modulate in X & Z on every Y slice, preventing >1.5m flat quads)
const darkFlagstone = paint('tile', 0x5c5750);
const warmFlagstone = paint('tile', 0x9c917e);
const slateFlagstone = paint('tile', 0x555d6f);

const darkOak = paint('timber', 0x533421);
const warmFir = paint('timber', 0x825536);
const pinePlank = paint('timber', 0xab7649);
const bambooPole = paint('timber', 0x9b8e56);
const paleLimePlaster = paint('plaster', 0xdccfb8);
const cutEndgrain = paint('endgrain', 0xc2864c);

const terracottaTile = paint('tile', 0x8f432c);
const slateRoofTile = paint('tile', 0x384b5e);
const darkWatchTile = paint('tile', 0x47515c);
const quiltedThatch = paint('thatch', 0xb3833d);
const sandbagWeave = paint('thatch', 0xb79e72);

const forgedIron = paint('metal', 0x363d49);
const brightSteel = paint('metal', 0x697789);
const agedBronze = paint('metal', 0x9d7a3c);
const chasedBrass = paint('metal', 0xdca340);
const copperSheet = paint('metal', 0xb86339);

const marshalCanvas = paint('silk', 0xd6c7ad);
const bleachCanvas = paint('silk', 0xe7e1d4);
const crimsonCloth = paint('silk', 0x9e2b29);
const oliveTarp = paint('silk', 0x536b4c);
const herbalBlanket = paint('silk', 0x467255);
const indigoCloth = paint('silk', 0x384f73);

const waterGlaze = paint('glaze', 0x3b7fa1);
const milletPorridge = paint('glaze', 0xebb542);
const veinsilverGlaze = paint('glaze', 0x62c8e8);

const OBSERVATORY_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    position: Object.freeze([0, 2.52, 3.88]),
    size: Object.freeze([2.2, 0.42]),
    tint: 0x385078,
    pin: 'top',
    amplitude: 0.045,
    phase: 0.0,
  }),
  Object.freeze({
    position: Object.freeze([0, 2.52, -3.88]),
    rotation: Object.freeze([0, Math.PI, 0]),
    size: Object.freeze([2.2, 0.42]),
    tint: 0x385078,
    pin: 'top',
    amplitude: 0.045,
    phase: 0.8,
  }),
  Object.freeze({
    position: Object.freeze([3.88, 2.52, 0]),
    rotation: Object.freeze([0, Math.PI / 2, 0]),
    size: Object.freeze([2.2, 0.42]),
    tint: 0x435c87,
    pin: 'top',
    amplitude: 0.045,
    phase: 1.6,
  }),
  Object.freeze({
    position: Object.freeze([-3.88, 2.52, 0]),
    rotation: Object.freeze([0, -Math.PI / 2, 0]),
    size: Object.freeze([2.2, 0.42]),
    tint: 0x435c87,
    pin: 'top',
    amplitude: 0.045,
    phase: 2.4,
  }),
  Object.freeze({
    position: Object.freeze([1.68, 6.24, 0]),
    size: Object.freeze([0.96, 0.36]),
    tint: 0x6b3fa0,
    pin: 'left',
    amplitude: 0.14,
    phase: 3.1,
  }),
]);

const TRIAGE_CLOTH_PARTS = Object.freeze([
  Object.freeze({
    position: Object.freeze([0.48, 5.86, -0.18]),
    size: Object.freeze([0.84, 0.36]),
    tint: 0x9e2b29,
    pin: 'left',
    amplitude: 0.12,
    phase: 0.0,
  }),
  Object.freeze({
    position: Object.freeze([-2.62, 2.18, 3.22]),
    size: Object.freeze([1.56, 1.82]),
    tint: 0xe7e1d4,
    pin: 'top',
    amplitude: 0.055,
    phase: 0.7,
  }),
  Object.freeze({
    position: Object.freeze([2.62, 2.18, 3.22]),
    size: Object.freeze([1.56, 1.82]),
    tint: 0xe7e1d4,
    pin: 'top',
    amplitude: 0.055,
    phase: 1.4,
  }),
  Object.freeze({
    position: Object.freeze([-4.44, 2.94, 0]),
    rotation: Object.freeze([0, -Math.PI / 2, 0]),
    size: Object.freeze([4.6, 0.42]),
    tint: 0xdccfb8,
    pin: 'top',
    amplitude: 0.045,
    phase: 2.1,
  }),
  Object.freeze({
    position: Object.freeze([4.44, 2.94, 0]),
    rotation: Object.freeze([0, Math.PI / 2, 0]),
    size: Object.freeze([4.6, 0.42]),
    tint: 0xdccfb8,
    pin: 'top',
    amplitude: 0.045,
    phase: 2.8,
  }),
]);

function makeSlopeFoundationMeta(halfW, halfD) {
  const minY = -SUB_SHIFT_M;
  return Object.freeze({
    skirtDepthMeters: SUB_SHIFT_M,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      Object.freeze({ x: halfW, y: minY, z: -halfD }),
      Object.freeze({ x: -halfW, y: minY, z: halfD }),
      Object.freeze({ x: halfW, y: minY, z: halfD }),
    ]),
  });
}

function finishV3(id, g, ctx, extra = {}) {
  if (!g.drapes || g.drapes.length === 0) {
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  }
  const h = finish(id, g, ctx, extra);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function finishSubmergedBuildingV3(id, g, ctx, extra = {}) {
  const h = finishV3(id, g, ctx, extra);
  for (const buf of h.object3D.buffers || []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] -= SUB_SHIFT_M;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y - SUB_SHIFT_M).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y - SUB_SHIFT_M).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  const halfW = +((shiftedBounds.max.x - shiftedBounds.min.x) * 0.5).toFixed(5);
  const halfD = +((shiftedBounds.max.z - shiftedBounds.min.z) * 0.5).toFixed(5);
  h.foundationMeta = makeSlopeFoundationMeta(halfW, halfD);
  return h;
}

/**
 * Stamps a deep (-1.125m = 18-cell) stepped masonry & corner-buttress slope foundation:
 * - Corner & mid-span stone piers descend all the way to y = 0 (tile-coursed bottom cap for 0 FLAT_PATCH)
 * - Continuous upper masonry skirt (y = 10..17) with hollow earth-vault core connects solidly to y = 18 plinth
 * - Projects stepped battered buttress spurs on all 4 facades (+X, -X, +Z, -Z) for anti-flat relief
 */
function stampSlopeFoundationSkirt(
  g,
  x0,
  x1,
  z0,
  z1,
  footTile = darkFlagstone,
  wallStone = darkBastionStone,
  pierStone = graniteAshlar
) {
  const pw = Math.min(18, Math.max(12, Math.floor((x1 - x0) * 0.14)));
  const pd = Math.min(18, Math.max(12, Math.floor((z1 - z0) * 0.14)));
  const mx = (x0 + x1) >> 1;
  const mz = (z0 + z1) >> 1;

  // Continuous upper skirt wall shell (y = 10..DY-1) bridged directly under y = DY plinth
  g.box(x0 + 2, 10, z0 + 2, x1 - 2, DY - 1, z1 - 2, wallStone);
  g.box(x0 + 2, 10, z0 + 2, x1 - 2, 11, z1 - 2, footTile);
  if (x1 - x0 > 24 && z1 - z0 > 24) {
    g.clearBox(x0 + 10, 10, z0 + 10, x1 - 10, DY - 1, z1 - 10);
  }
  // Stepped grade water-table molding at y = 15..17
  g.box(x0, 15, z0, x1, DY - 1, z0 + 3, pierStone);
  g.box(x0, 15, z1 - 3, x1, DY - 1, z1, pierStone);
  g.box(x0, 15, z0, x0 + 3, DY - 1, z1, pierStone);
  g.box(x1 - 3, 15, z0, x1, DY - 1, z1, pierStone);

  // 4 full-depth corner buttress piers reaching y = 0..DY-1
  for (const [cx0, cx1] of [
    [x0, x0 + pw],
    [x1 - pw, x1],
  ]) {
    for (const [cz0, cz1] of [
      [z0, z0 + pd],
      [z1 - pd, z1],
    ]) {
      g.box(cx0, 0, cz0, cx1, 2, cz1, footTile);
      g.box(cx0, 3, cz0, cx1, DY - 1, cz1, pierStone);
    }
  }

  // 4 cardinal mid-facade buttress piers reaching y = 0..DY+4 for 4-facade relief
  const mw = Math.min(12, Math.floor(pw * 0.75));
  const md = Math.min(12, Math.floor(pd * 0.75));
  for (const [bx0, bx1, bz0, bz1] of [
    [mx - mw, mx + mw, z0, z0 + 8],
    [mx - mw, mx + mw, z1 - 8, z1],
    [x0, x0 + 8, mz - md, mz + md],
    [x1 - 8, x1, mz - md, mz + md],
  ]) {
    g.box(bx0, 0, bz0, bx1, 2, bz1, footTile);
    g.box(bx0, 3, bz0, bx1, DY - 1, bz1, wallStone);
  }
}

function buildLadder(g, x, y0, y1, z, alongX = false) {
  if (alongX) {
    g.box(x, y0, z - 3, x + 1, y1, z - 2, darkOak);
    g.box(x, y0, z + 2, x + 1, y1, z + 3, darkOak);
    for (let y = y0 + 3; y <= y1 - 1; y += 4) {
      g.box(x, y, z - 2, x + 1, y, z + 2, warmFir);
    }
  } else {
    g.box(x - 3, y0, z, x - 2, y1, z + 1, darkOak);
    g.box(x + 2, y0, z, x + 3, y1, z + 1, darkOak);
    for (let y = y0 + 3; y <= y1 - 1; y += 4) {
      g.box(x - 2, y, z, x + 2, y, z + 1, warmFir);
    }
  }
}

function buildPerimeterRail(g, x0, x1, y, z0, z1, gap = null) {
  const inGap = (x, z) =>
    gap && x >= gap.x0 && x <= gap.x1 && z >= gap.z0 && z <= gap.z1;

  for (let x = x0; x <= x1; x += 1) {
    if (!inGap(x, z0)) {
      if (x % 7 === 0 || x === x0 || x === x1) g.box(x, y, z0, x, y + 11, z0 + 1, darkOak);
      g.box(x, y + 5, z0, x, y + 5, z0 + 1, warmFir);
      g.box(x, y + 10, z0, x, y + 11, z0 + 1, darkOak);
    }
    if (!inGap(x, z1)) {
      if (x % 7 === 0 || x === x0 || x === x1) g.box(x, y, z1 - 1, x, y + 11, z1, darkOak);
      g.box(x, y + 5, z1 - 1, x, y + 5, z1, warmFir);
      g.box(x, y + 10, z1 - 1, x, y + 11, z1, darkOak);
    }
  }
  for (let z = z0; z <= z1; z += 1) {
    if (!inGap(x0, z)) {
      if (z % 7 === 0 || z === z0 || z === z1) g.box(x0, y, z, x0 + 1, y + 11, z, darkOak);
      g.box(x0, y + 5, z, x0 + 1, y + 5, z, warmFir);
      g.box(x0, y + 10, z, x0 + 1, y + 11, z, darkOak);
    }
    if (!inGap(x1, z)) {
      if (z % 7 === 0 || z === z0 || z === z1) g.box(x1 - 1, y, z, x1, y + 11, z, darkOak);
      g.box(x1 - 1, y + 5, z, x1, y + 5, z, warmFir);
      g.box(x1 - 1, y + 10, z, x1, y + 11, z, darkOak);
    }
  }
}

function stampLantern(g, x, y, z, glowHex = 0xffc456) {
  g.box(x - 1, y, z - 1, x + 1, y + 1, z + 1, forgedIron, MAT_METAL);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 5, z + 1, glowHex, MAT_GLOW);
  g.box(x - 2, y + 6, z - 2, x + 2, y + 7, z + 2, forgedIron, MAT_METAL);
}

function stampSupplyCrate(g, x0, y0, z0, x1, y1, z1, bodyPaint = pinePlank) {
  g.box(x0, y0, z0, x1, y1, z1, darkOak);
  if (x1 - x0 >= 4 && y1 - y0 >= 4 && z1 - z0 >= 4) {
    g.box(x0 + 1, y0 + 1, z0, x1 - 1, y1 - 1, z1, bodyPaint);
    g.box(x0, y0 + 1, z0 + 1, x1, y1 - 1, z1 - 1, bodyPaint);
  }
  for (const cx of [x0, x1 - 1]) {
    for (const cz of [z0, z1 - 1]) {
      g.box(cx, y0, cz, cx + 1, y0 + 2, cz + 1, forgedIron, MAT_METAL);
      g.box(cx, y1 - 2, cz, cx + 1, y1, cz + 1, forgedIron, MAT_METAL);
    }
  }
}

function stampGrainSack(g, cx, y0, cz, rx, ry, rz) {
  g.ellipsoid(cx, y0 + ry, cz, rx, ry, rz, sandbagWeave);
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + 2, cz + 2, sandbagWeave);
  g.ellipsoid(cx, y0 + ry * 2, cz, Math.max(1.5, rx * 0.45), 1.5, Math.max(1.5, rz * 0.45), crimsonCloth);
}

// Row-batched octagonal slab (1 horizontal span box per dz row -> 100x fewer box calls, 0 stamp_density_outlier)
function stampOctagonSlab(g, cx, cz, y0, y1, r, cut, colorFn, mat = 1) {
  for (let dz = -r; dz <= r; dz += 1) {
    const maxDx = Math.min(r, r * 2 - cut - Math.abs(dz));
    if (maxDx >= 0) {
      g.box(cx - maxDx, y0, cz + dz, cx + maxDx, y1, cz + dz, colorFn, mat);
    }
  }
}

function stampVoxelLoop(g, cx, cy, cz, radius, tiltX, tiltZ, colorFn, mat = MAT_METAL) {
  const steps = 72;
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const ux = Math.cos(a) * radius;
    const uz = Math.sin(a) * radius;
    const px = cx + ux;
    const py = cy + ux * tiltX + uz * tiltZ;
    const pz = cz + uz * Math.sqrt(Math.max(0.15, 1 - tiltZ * tiltZ));
    pts.push([Math.round(px), Math.round(py), Math.round(pz)]);
  }
  strand(g, pts, colorFn, 1, mat);
}

// ============================================================================
// A1-1: c8_war_beacon_signal_tower (tower_belfry_scaffold)
// ============================================================================
function buildBeaconSignalTower(id, ctx) {
  const g = grid(136, 166 + DY, 128, BLDG_VS);

  // Deep stepped slope foundation (-1.125m..0m) + 4-facade battered masonry spurs
  stampSlopeFoundationSkirt(g, 2, 133, 2, 125, darkFlagstone, darkBastionStone, graniteAshlar);

  // Ground cobbled apron (flagged with tile-coursed stone)
  g.box(2, DY + 0, 2, 133, DY + 3, 125, darkFlagstone);
  g.box(16, DY + 4, 14, 118, DY + 8, 114, warmFlagstone);

  // Battered stone bastion tower lower story
  for (let h = 0; h < 4; h += 1) {
    const ins = h * 2;
    g.box(20 + ins, DY + 9 + h * 10, 18 + ins, 114 - ins, DY + 18 + h * 10, 110 - ins, graniteAshlar);
  }
  g.clearBox(32, DY + 9, 30, 102, DY + 46, 98);
  g.box(32, DY + 8, 30, 102, DY + 9, 98, pinePlank);

  // 4-facade corner & mid-wall battered stone buttresses + iron tie-plates
  for (const x of [20, 108]) {
    for (const z of [18, 104]) {
      g.box(x, DY + 9, z, x + 6, DY + 48, z + 6, darkBastionStone);
      g.box(x - 1, DY + 9, z - 1, x + 7, DY + 22, z + 7, darkBastionStone);
    }
  }
  g.box(63, DY + 9, 15, 71, DY + 20, 19, darkBastionStone);
  g.box(113, DY + 9, 58, 117, DY + 20, 68, darkBastionStone);

  windowBay(g, 67, DY + 22, 22, darkOak, 0x723d28, -1);
  for (const sx of [-1, 1]) {
    const wx = sx < 0 ? 25 : 109;
    g.clearBox(wx - 4, DY + 22, 58, wx + 4, DY + 35, 70);
    g.box(wx, DY + 22, 58, wx, DY + 35, 70, 0xffbe55, MAT_GLOW);
    g.box(wx - 1, DY + 22, 64, wx + 1, DY + 35, 64, darkOak);
    g.box(wx - 2, DY + 20, 56, wx + 2, DY + 21, 72, darkBastionStone);
    g.box(wx - 2, DY + 36, 56, wx + 2, DY + 37, 72, darkOak);
  }

  // Side split-pine firewood & resin shed (x = 3..20, z = 26..96)
  for (const z of [28, 60, 92]) g.box(4, DY + 4, z, 7, DY + 34, z + 3, darkOak);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const lx = 7 + (row % 2) + col * 2;
      const ly = DY + 4 + row * 4;
      g.box(lx, ly, 32, lx + 2, ly + 3, 88, warmFir);
      g.box(lx, ly, 89, lx + 2, ly + 3, 89, cutEndgrain);
      g.box(lx, ly, 31, lx + 2, ly + 3, 31, cutEndgrain);
    }
  }
  for (let i = 0; i <= 18; i += 1) {
    const ry = DY + 42 - Math.floor(i * 0.45);
    g.box(22 - i, ry, 24, 22 - i, ry + 2, 98, terracottaTile);
  }
  lathe(g, 122, 86, [[DY + 4, 6], [DY + 10, 8], [DY + 18, 6]], warmFir);
  lathe(g, 122, 86, [[DY + 7, 8], [DY + 8, 8]], forgedIron, MAT_METAL);

  // Platform 1: cantilevered heavy timber patrol gallery
  g.box(16, DY + 47, 14, 118, DY + 49, 114, pinePlank);
  for (const k of [24, 46, 67, 88, 110]) {
    g.box(k, DY + 45, 12, k + 2, DY + 47, 116, darkOak);
    g.box(14, DY + 45, k - 2, 120, DY + 47, k, darkOak);
    strand(g, [[k, DY + 35, 22], [k, DY + 46, 14]], darkOak, 1);
    strand(g, [[k, DY + 35, 106], [k, DY + 46, 114]], darkOak, 1);
  }
  g.clearBox(94, DY + 47, 88, 103, DY + 50, 97);
  buildLadder(g, 98, DY + 4, DY + 52, 96);
  buildPerimeterRail(g, 16, 118, DY + 50, 14, 114, { x0: 92, x1: 105, z0: 110, z1: 115 });
  for (const [lx, lz] of [[18, 16], [116, 16], [18, 112], [116, 112]]) {
    stampLantern(g, lx, DY + 61, lz);
  }

  // Heavy X-braced timber watch superstructure
  for (const px of [28, 102]) {
    for (const pz of [26, 98]) {
      g.box(px, DY + 50, pz, px + 5, DY + 102, pz + 5, darkOak);
    }
  }
  for (const z of [28, 99]) {
    strand(g, [[31, DY + 52, z], [103, DY + 99, z]], warmFir, 1);
    strand(g, [[103, DY + 52, z], [31, DY + 99, z]], warmFir, 1);
  }
  for (const x of [30, 104]) {
    strand(g, [[x, DY + 52, 29], [x, DY + 99, 99]], warmFir, 1);
    strand(g, [[x, DY + 52, 99], [x, DY + 99, 29]], warmFir, 1);
  }

  // Platform 2: top stone-flagged & oak-joisted beacon deck
  g.box(22, DY + 100, 20, 112, DY + 101, 108, pinePlank);
  g.box(22, DY + 102, 20, 112, DY + 102, 108, warmFlagstone);
  for (const k of [30, 54, 78, 102]) {
    g.box(k, DY + 98, 20, k + 2, DY + 99, 108, darkOak);
  }
  g.clearBox(34, DY + 98, 82, 43, DY + 103, 91);
  buildLadder(g, 38, DY + 50, DY + 105, 90);

  buildPerimeterRail(g, 22, 112, DY + 103, 20, 108);
  for (let m = 24; m <= 104; m += 16) {
    g.box(m, DY + 103, 20, m + 7, DY + 114, 23, graniteAshlar);
    g.box(m, DY + 103, 105, m + 7, DY + 114, 108, graniteAshlar);
    if (m <= 96) {
      g.box(22, DY + 103, m, 25, DY + 114, m + 7, graniteAshlar);
      g.box(109, DY + 103, m, 112, DY + 114, m + 7, graniteAshlar);
    }
  }

  // Central cast-iron signal brazier & roaring pine-resin beacon fire
  for (const dx of [-8, 8]) {
    for (const dz of [-8, 8]) {
      strand(
        g,
        [[67 + dx, DY + 103, 64 + dz], [67 + Math.sign(dx) * 4, DY + 113, 64 + Math.sign(dz) * 4]],
        forgedIron,
        1,
        MAT_METAL
      );
    }
  }
  lathe(g, 67, 64, [[DY + 111, 5], [DY + 115, 11], [DY + 122, 13], [DY + 124, 11]], forgedIron, MAT_METAL);
  for (let k = -8; k <= 8; k += 4) {
    g.box(61, DY + 123, 64 + k, 73, DY + 125, 65 + k, warmFir);
  }
  g.ellipsoid(67, DY + 128, 64, 9, 6, 9, 0xff7b1c, MAT_GLOW);
  g.ellipsoid(67, DY + 136, 64, 6, 8, 6, 0xffb838, MAT_GLOW);
  strand(g, [[67, DY + 138, 64], [69, DY + 145, 63], [66, DY + 151, 65]], 0xffe885, 2, MAT_GLOW);

  // Corner forged-iron signal mast + pleated crimson warfront banner
  g.box(25, DY + 103, 103, 27, DY + 163, 105, forgedIron, MAT_METAL);
  g.box(24, DY + 161, 102, 28, DY + 163, 106, chasedBrass, MAT_METAL);
  drape(
    g,
    20,
    14,
    (u, v) => [
      27 + u,
      DY + 160 - v - Math.round(Math.sin(u * 0.45) * 1.5),
      104 + Math.round(Math.sin(u * 0.5 + v * 0.2) * 2),
    ],
    crimsonCloth
  );

  // Unobstructed ground clearPassage (+Z archway)
  const clearPassage = { x0: 54, x1: 80, y0: DY + 4, y1: DY + 42, z0: 72, z1: 118 };
  g.box(50, DY + 4, 106, 53, DY + 45, 115, darkBastionStone);
  g.box(81, DY + 4, 106, 84, DY + 45, 115, darkBastionStone);
  g.box(50, DY + 43, 106, 84, DY + 46, 115, forgedIron, MAT_METAL);
  g.box(65, DY + 43, 114, 69, DY + 47, 116, chasedBrass, MAT_METAL);
  g.box(clearPassage.x0, DY + 0, clearPassage.z0, clearPassage.x1, DY + 3, clearPassage.z1, darkFlagstone);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '边防石基重木烽火信号塔，含深嵌坡地石墩、两层巡防木台、松脂柴棚、顶层铸铁狼烟铜盆与军情旗杆',
    platforms: [
      { x0: 22, x1: 110, z0: 20, z1: 108, y: DY + 49 },
      { x0: 28, x1: 106, z0: 26, z1: 102, y: DY + 102 },
    ],
    clearPassage,
  };
  return finishSubmergedBuildingV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A1-2: c8_war_patrol_watch_post (tower_belfry_scaffold)
// ============================================================================
function buildPatrolWatchPost(id, ctx) {
  const g = grid(160, 144 + DY, 116, BLDG_VS);

  // Deep stepped slope foundation (-1.125m..0m)
  stampSlopeFoundationSkirt(g, 2, 157, 4, 111, darkFlagstone, darkBastionStone, graniteAshlar);

  // Bastion roadbed plinth & flanking cheval-de-frise breastwork wings
  g.box(2, DY + 0, 4, 157, DY + 3, 111, darkFlagstone);
  g.box(40, DY + 4, 16, 119, DY + 46, 98, graniteAshlar);
  // 4-facade corner bastion quoins & belt stringcourse
  for (const [qx, qz] of [[38, 14], [115, 14], [38, 94], [115, 94]]) {
    g.box(qx, DY + 4, qz, qx + 6, DY + 46, qz + 6, darkBastionStone);
  }
  g.box(38, DY + 28, 15, 121, DY + 30, 99, darkOak);
  g.clearBox(50, DY + 8, 26, 109, DY + 45, 88);
  g.box(50, DY + 4, 26, 109, DY + 7, 88, pinePlank);

  for (const [wx0, wx1] of [[6, 39], [120, 153]]) {
    g.box(wx0, DY + 4, 34, wx1, DY + 14, 86, sandbagWeave);
    g.box(wx0 + 2, DY + 15, 56, wx1 - 2, DY + 22, 64, darkOak);
    for (let x = wx0 + 4; x <= wx1 - 4; x += 7) {
      strand(g, [[x, DY + 12, 58], [x, DY + 30, 78]], warmFir, 1);
      strand(g, [[x, DY + 28, 76], [x, DY + 33, 82]], brightSteel, 1, MAT_METAL);
      strand(g, [[x + 3, DY + 12, 62], [x + 3, DY + 29, 42]], warmFir, 1);
      strand(g, [[x + 3, DY + 27, 44], [x + 3, DY + 32, 38]], brightSteel, 1, MAT_METAL);
    }
    stampLantern(g, (wx0 + wx1) >> 1, DY + 23, 60);
  }

  windowBay(g, 54, DY + 18, 98, darkOak, 0x365c4d, 1);
  windowBay(g, 105, DY + 18, 98, darkOak, 0x365c4d, 1);
  windowBay(g, 80, DY + 18, 16, darkOak, 0x365c4d, -1);

  // Platform 1: jettied mid-level shooting & lantern gallery
  g.box(34, DY + 46, 12, 125, DY + 48, 102, pinePlank);
  for (let x = 36; x <= 124; x += 11) {
    g.box(x, DY + 43, 10, x + 2, DY + 45, 104, darkOak);
  }
  g.clearBox(108, DY + 46, 76, 117, DY + 49, 85);
  buildLadder(g, 112, DY + 8, DY + 51, 84);
  buildPerimeterRail(g, 34, 125, DY + 49, 12, 102);

  // Brass patrol alarm gong frame
  g.box(38, DY + 49, 96, 40, DY + 66, 98, darkOak);
  g.box(52, DY + 49, 96, 54, DY + 66, 98, darkOak);
  g.box(37, DY + 65, 95, 55, DY + 67, 99, darkOak);
  g.ellipsoid(46, DY + 58, 97, 5, 5, 1.2, chasedBrass, MAT_METAL);
  strand(g, [[43, DY + 65, 97], [43, DY + 61, 97]], forgedIron, 0, MAT_METAL);
  strand(g, [[49, DY + 65, 97], [49, DY + 61, 97]], forgedIron, 0, MAT_METAL);

  for (const px of [44, 111]) {
    for (const pz of [20, 90]) {
      g.box(px, DY + 49, pz, px + 4, DY + 90, pz + 4, darkOak);
      strand(g, [[px + 2, DY + 74, pz + 2], [px + (px < 80 ? 12 : -10), DY + 88, pz + 2]], warmFir, 1);
    }
  }

  // Platform 2: top sentry lookout deck
  g.box(42, DY + 88, 18, 117, DY + 90, 96, pinePlank);
  g.clearBox(50, DY + 88, 26, 59, DY + 91, 35);
  buildLadder(g, 54, DY + 49, DY + 93, 26);
  buildPerimeterRail(g, 42, 117, DY + 91, 18, 96);

  for (const px of [44, 113]) {
    for (const pz of [20, 92]) {
      g.box(px, DY + 91, pz, px + 3, DY + 121, pz + 3, darkOak);
    }
  }
  lockRoof(g, {
    x0: 44,
    x1: 115,
    z0: 20,
    z1: 94,
    plate: DY + 121,
    rise: 16,
    hip: true,
    kick: 4,
    cover: darkWatchTile,
    wall: darkOak,
    over: 5,
  });

  g.box(79, DY + 134, 56, 81, DY + 143, 58, forgedIron, MAT_METAL);
  strand(g, [[81, DY + 139, 57], [88, DY + 141, 57], [91, DY + 143, 57]], chasedBrass, 1, MAT_METAL);
  drape(
    g,
    14,
    8,
    (u, v) => [79 - u, DY + 142 - v, 57 + Math.round(Math.sin(u * 0.5) * 1.5)],
    indigoCloth
  );

  const clearPassage = { x0: 68, x1: 91, y0: DY + 4, y1: DY + 41, z0: 60, z1: 104 };
  g.box(64, DY + 4, 94, 67, DY + 43, 101, darkBastionStone);
  g.box(92, DY + 4, 94, 95, DY + 43, 101, darkBastionStone);
  g.box(64, DY + 42, 94, 95, DY + 45, 101, forgedIron, MAT_METAL);
  g.box(clearPassage.x0, DY + 0, clearPassage.z0, clearPassage.x1, DY + 3, clearPassage.z1, darkFlagstone);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '前线棱堡木石瞭望哨塔，含深坡石基、两侧铁尖拒马防线、中层巡锣射击廊台与顶层尖顶号角哨棚',
    platforms: [
      { x0: 38, x1: 121, z0: 16, z1: 98, y: DY + 48 },
      { x0: 46, x1: 113, z0: 22, z1: 92, y: DY + 90 },
    ],
    clearPassage,
  };
  return finishSubmergedBuildingV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A1-3: c8_war_alarm_bronze_belfry (tower_belfry_scaffold)
// ============================================================================
function buildAlarmBronzeBelfry(id, ctx) {
  const g = grid(126, 156 + DY, 124, BLDG_VS);

  // Deep stepped calamity-slate slope foundation (-1.125m..0m)
  stampSlopeFoundationSkirt(g, 2, 123, 2, 121, slateFlagstone, calamitySlateStone, graniteAshlar);

  // Flagged calamity-slate plinth & 4 massive corner masonry piers with 4-facade relief
  g.box(2, DY + 0, 2, 123, DY + 4, 121, slateFlagstone);
  for (const [px0, px1] of [[14, 38], [87, 111]]) {
    for (const [pz0, pz1] of [[14, 38], [85, 109]]) {
      g.box(px0 - 2, DY + 5, pz0 - 2, px1 + 2, DY + 11, pz1 + 2, darkBastionStone);
      g.box(px0, DY + 5, pz0, px1, DY + 43, pz1, calamitySlateStone);
      g.box(px0 + 2, DY + 12, pz0 - 1, px1 - 2, DY + 37, pz1 + 1, graniteAshlar);
      g.box(px0 - 1, DY + 12, pz0 + 2, px1 + 1, DY + 37, pz1 - 2, graniteAshlar);
    }
  }
  // 4-facade arched timber header knee-braces linking corner piers
  for (const z of [16, 107]) {
    strand(g, [[38, DY + 32, z], [47, DY + 42, z]], darkOak, 1);
    strand(g, [[87, DY + 32, z], [78, DY + 42, z]], darkOak, 1);
  }
  for (const x of [16, 109]) {
    strand(g, [[x, DY + 32, 38], [x, DY + 42, 48]], darkOak, 1);
    strand(g, [[x, DY + 32, 85], [x, DY + 42, 75]], darkOak, 1);
  }
  g.box(14, DY + 42, 14, 111, DY + 43, 109, darkOak);

  g.box(20, DY + 18, 110, 32, DY + 33, 111, veinsilverGlaze, MAT_GLOW);
  relief(g, 19, DY + 17, 111, 14, 17, chasedBrass);

  // Platform 1: lower rope-windlass & inspection deck
  g.box(14, DY + 43, 14, 111, DY + 45, 109, pinePlank);
  g.clearBox(90, DY + 43, 84, 99, DY + 46, 93);
  buildLadder(g, 94, DY + 5, DY + 48, 92);
  buildPerimeterRail(g, 14, 111, DY + 46, 14, 109);

  // Bell-rope capstan drum on Platform 1
  g.box(28, DY + 46, 54, 31, DY + 58, 57, darkOak);
  g.box(45, DY + 46, 54, 48, DY + 58, 57, darkOak);
  g.box(31, DY + 53, 55, 45, DY + 56, 56, warmFir);
  lathe(g, 38, 55, [[DY + 51, 4], [DY + 57, 4]], sandbagWeave);

  // 4 heavy ironwood corner columns + diagonal X-bracing rising to Platform 2
  for (const px of [18, 102]) {
    for (const pz of [18, 100]) {
      g.box(px, DY + 46, pz, px + 5, DY + 88, pz + 5, darkOak);
    }
  }
  for (const z of [20, 102]) {
    strand(g, [[22, DY + 48, z], [103, DY + 86, z]], warmFir, 1);
    strand(g, [[103, DY + 48, z], [22, DY + 86, z]], warmFir, 1);
  }
  for (const x of [20, 104]) {
    strand(g, [[x, DY + 48, 22], [x, DY + 86, 101]], warmFir, 1);
    strand(g, [[x, DY + 48, 101], [x, DY + 86, 22]], warmFir, 1);
  }

  // Platform 2: belfry striker gallery
  g.box(16, DY + 86, 16, 109, DY + 88, 107, pinePlank);
  g.clearBox(26, DY + 86, 26, 35, DY + 89, 35);
  buildLadder(g, 30, DY + 46, DY + 91, 26);
  buildPerimeterRail(g, 16, 109, DY + 89, 16, 107);

  for (const px of [18, 103]) {
    for (const pz of [18, 101]) {
      g.box(px, DY + 89, pz, px + 4, DY + 123, pz + 4, darkOak);
      stampLantern(g, px + 2, DY + 102, pz + (pz < 60 ? -2 : 6), 0x62e3ff);
    }
  }
  g.box(18, DY + 120, 59, 107, DY + 123, 64, darkOak);
  g.box(60, DY + 120, 18, 65, DY + 123, 105, darkOak);

  // Monumental engraved bronze alarm bell
  g.box(61, DY + 117, 60, 64, DY + 121, 63, forgedIron, MAT_METAL);
  lathe(
    g,
    63,
    61,
    [
      [DY + 99, 13],
      [DY + 101, 11],
      [DY + 108, 9],
      [DY + 115, 7],
      [DY + 118, 4],
    ],
    agedBronze,
    MAT_METAL
  );
  lathe(g, 63, 61, [[DY + 101, 12], [DY + 102, 12]], chasedBrass, MAT_METAL);
  lathe(g, 63, 61, [[DY + 111, 8.5], [DY + 112, 8.5]], chasedBrass, MAT_METAL);
  g.box(62, DY + 96, 60, 64, DY + 102, 62, 0x62e8ff, MAT_GLOW);

  // Suspended horizontal hardwood striker beam
  g.box(61, DY + 104, 74, 64, DY + 107, 98, warmFir);
  g.box(61, DY + 104, 73, 64, DY + 107, 75, chasedBrass, MAT_METAL);
  strand(g, [[62, DY + 120, 78], [62, DY + 107, 78]], forgedIron, 0, MAT_METAL);
  strand(g, [[63, DY + 120, 93], [63, DY + 107, 93]], forgedIron, 0, MAT_METAL);

  lockRoof(g, {
    x0: 18,
    x1: 107,
    z0: 18,
    z1: 105,
    plate: DY + 123,
    rise: 23,
    hip: true,
    kick: 6,
    cover: slateRoofTile,
    wall: darkOak,
    over: 7,
  });
  lathe(g, 63, 61, [[DY + 146, 4], [DY + 150, 2], [DY + 154, 0.6]], chasedBrass, MAT_METAL);

  const clearPassage = { x0: 48, x1: 77, y0: DY + 5, y1: DY + 41, z0: 16, z1: 108 };
  g.box(clearPassage.x0, DY + 0, clearPassage.z0, clearPassage.x1, DY + 4, clearPassage.z1, slateFlagstone);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '灾潮警报青铜重钟高台，含深坡青石基座、四墩花岗岩敞廊、绞盘检修层、悬吊刻纹青铜巨钟与硬木撞槌',
    platforms: [
      { x0: 18, x1: 107, z0: 18, z1: 105, y: DY + 45 },
      { x0: 20, x1: 105, z0: 20, z1: 103, y: DY + 88 },
    ],
    clearPassage,
  };
  return finishSubmergedBuildingV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A1-4: c8_war_postwar_repair_scaffolding (tower_belfry_scaffold)
// ============================================================================
function buildPostwarRepairScaffolding(id, ctx) {
  const g = grid(186, 134 + DY, 106, BLDG_VS);

  // Deep stepped slope foundation (-1.125m..0m)
  stampSlopeFoundationSkirt(g, 2, 183, 2, 103, darkFlagstone, darkBastionStone, graniteAshlar);

  // Flagged stone workyard ground apron
  g.box(2, DY + 0, 2, 183, DY + 3, 103, darkFlagstone);

  // Breached historic stone curtain-wall segment along rear (x = 6..179, z = 12..36)
  for (let x = 6; x <= 179; x += 1) {
    let topY = DY + 108;
    if (x >= 76 && x <= 140) {
      const dist = Math.abs(x - 108);
      topY = DY + 66 + Math.round((dist / 32) * 36);
    }
    const isFreshPatch = x >= 88 && x <= 128 && topY >= DY + 66;
    g.box(x, DY + 4, 12, x, topY, 36, graniteAshlar);
    if (isFreshPatch) {
      g.box(x, Math.max(DY + 54, topY - 14), 13, x, topY, 35, warmLimestone);
    }
  }
  // Rear & flank battered masonry pilaster buttresses for 4-facade relief
  for (const bx of [12, 62, 152, 174]) {
    g.box(bx, DY + 4, 8, bx + 6, DY + 58, 12, darkBastionStone);
  }
  g.box(4, DY + 4, 14, 7, DY + 64, 34, darkBastionStone);
  g.box(178, DY + 4, 14, 181, DY + 64, 34, darkBastionStone);

  for (const mx of [10, 26, 42, 58, 148, 164]) {
    g.box(mx, DY + 109, 12, mx + 9, DY + 118, 17, graniteAshlar);
    g.box(mx, DY + 109, 31, mx + 9, DY + 118, 36, graniteAshlar);
  }

  // Three-tier lashed fir & bamboo scaffolding on front face
  const poleXs = [58, 86, 114, 142, 170];
  const poleZs = [40, 64, 88];
  for (const px of poleXs) {
    for (const pz of poleZs) {
      const hTop = pz === 88 && px === 142 ? DY + 124 : DY + 104;
      g.box(px, DY + 4, pz, px + 2, hTop, pz + 2, bambooPole);
      for (const ly of [DY + 42, DY + 82, DY + 100]) {
        if (ly <= hTop) g.box(px - 1, ly, pz - 1, px + 3, ly + 1, pz + 3, sandbagWeave);
      }
    }
  }
  for (const ly of [DY + 42, DY + 82]) {
    g.box(58, ly, 40, 172, ly + 1, 42, warmFir);
    g.box(58, ly, 88, 172, ly + 1, 90, warmFir);
    for (const px of poleXs) g.box(px, ly, 40, px + 2, ly + 1, 90, warmFir);
  }
  strand(g, [[59, DY + 6, 89], [87, DY + 42, 89]], bambooPole, 1);
  strand(g, [[143, DY + 6, 89], [171, DY + 42, 89]], bambooPole, 1);
  strand(g, [[59, DY + 45, 89], [87, DY + 82, 89]], bambooPole, 1);
  strand(g, [[143, DY + 45, 89], [171, DY + 82, 89]], bambooPole, 1);

  // Platform 1
  g.box(58, DY + 43, 40, 172, DY + 44, 88, pinePlank);
  g.clearBox(156, DY + 43, 72, 165, DY + 45, 82);
  buildLadder(g, 160, DY + 4, DY + 47, 81);
  buildPerimeterRail(g, 58, 172, DY + 45, 40, 88, { x0: 58, x1: 172, z0: 39, z1: 42 });

  lathe(g, 74, 54, [[DY + 45, 4], [DY + 52, 5]], warmFir);
  g.ellipsoid(74, DY + 52, 54, 4, 1, 4, paleLimePlaster);
  g.box(96, DY + 45, 46, 112, DY + 52, 56, warmLimestone);

  // Platform 2
  g.box(58, DY + 83, 40, 172, DY + 84, 86, pinePlank);
  g.clearBox(64, DY + 83, 70, 73, DY + 85, 80);
  buildLadder(g, 68, DY + 45, DY + 87, 79);
  buildPerimeterRail(g, 58, 172, DY + 85, 40, 86, { x0: 58, x1: 172, z0: 39, z1: 42 });

  g.box(102, DY + 85, 44, 120, DY + 91, 53, warmLimestone);
  lathe(g, 128, 52, [[DY + 85, 3.5], [DY + 91, 4.5]], warmFir);
  stampLantern(g, 170, DY + 96, 86);

  // Cantilevered timber hoist jib + pulley wheel + suspended stone basket
  g.box(140, DY + 85, 64, 145, DY + 128, 68, darkOak);
  g.box(138, DY + 124, 52, 147, DY + 128, 101, darkOak);
  strand(g, [[142, DY + 108, 88], [142, DY + 124, 98]], darkOak, 1);
  g.ellipsoid(142, DY + 121, 98, 2, 5, 5, chasedBrass, MAT_METAL);
  strand(g, [[142, DY + 116, 98], [142, DY + 56, 98]], sandbagWeave, 0);
  g.box(135, DY + 48, 92, 149, DY + 50, 102, darkOak);
  g.box(137, DY + 51, 94, 147, DY + 56, 100, warmLimestone);
  for (const sx of [136, 148]) {
    for (const sz of [93, 101]) {
      strand(g, [[sx, DY + 50, sz], [142, DY + 57, 98]], sandbagWeave, 0);
    }
  }
  g.box(142, DY + 128, 66, 144, DY + 132, 68, forgedIron, MAT_METAL);
  drape(g, 14, 8, (u, v) => [144 + u, DY + 131 - v, 67 + Math.round(Math.sin(u * 0.4))], crimsonCloth);

  g.box(10, DY + 4, 56, 22, DY + 12, 86, darkOak);
  g.box(12, DY + 8, 58, 20, DY + 11, 84, paleLimePlaster);

  const clearPassage = { x0: 26, x1: 48, y0: DY + 4, y1: DY + 42, z0: 8, z1: 94 };
  g.box(22, DY + 4, 10, 25, DY + 45, 38, darkBastionStone);
  g.box(49, DY + 4, 10, 52, DY + 45, 38, darkBastionStone);
  g.box(22, DY + 43, 10, 52, DY + 46, 38, darkBastionStone);
  g.box(clearPassage.x0, DY + 0, clearPassage.z0, clearPassage.x1, DY + 3, clearPassage.z1, darkFlagstone);
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '战后残损石墙修缮多层竹木脚手架，含深坡石基、城垣破口补砌作业面、双层绑扎跳板与滑轮吊石臂',
    platforms: [
      { x0: 60, x1: 168, z0: 42, z1: 86, y: DY + 44 },
      { x0: 60, x1: 168, z0: 42, z1: 84, y: DY + 84 },
    ],
    clearPassage,
  };
  return finishSubmergedBuildingV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A2-5: c8_war_frontline_command_camp (plaza_pavilion_stall)
// ============================================================================
function buildFrontlineCommandCamp(id, ctx) {
  const g = grid(178, 110 + DY, 150, BLDG_VS);

  // Deep stepped slope foundation (-1.125m..0m)
  stampSlopeFoundationSkirt(g, 8, 169, 8, 147, darkFlagstone, darkBastionStone, graniteAshlar);

  // Raised stone-curbed & timber-planked command platform
  g.box(8, DY + 0, 8, 169, DY + 4, 139, darkFlagstone);
  g.box(12, DY + 4, 12, 165, DY + 6, 135, pinePlank);
  for (let s = 0; s < 3; s += 1) {
    g.box(64, DY + 0, 136 + s * 4, 113, DY + 5 - s * 2, 139 + s * 4, warmFlagstone);
  }

  // 4-facade low timber palisade breastworks & corner sandbag fortifications
  for (const [sx0, sx1] of [[10, 44], [133, 167]]) {
    g.box(sx0, DY + 5, 128, sx1, DY + 16, 136, sandbagWeave);
    const bx = (sx0 + sx1) >> 1;
    g.box(bx - 2, DY + 4, 136, bx + 2, DY + 26, 140, forgedIron, MAT_METAL);
    lathe(g, bx, 138, [[DY + 26, 3], [DY + 30, 6]], forgedIron, MAT_METAL);
    g.ellipsoid(bx, DY + 31, 138, 4, 3, 4, 0xff9b2f, MAT_GLOW);
  }
  for (const fx of [13, 163]) {
    for (let pz = 28; pz <= 112; pz += 14) {
      g.box(fx - 1, DY + 7, pz, fx + 1, DY + 22, pz + 8, warmFir);
      g.box(fx - 2, DY + 14, pz - 1, fx + 2, DY + 16, pz + 9, darkOak);
    }
  }

  // Rear half-timber windbreak screen & exterior buttress ribs + strategic map board
  g.box(28, DY + 7, 14, 149, DY + 48, 18, darkOak);
  g.box(34, DY + 11, 15, 143, DY + 44, 18, paleLimePlaster);
  for (const rx of [32, 62, 88, 115, 145]) {
    g.box(rx - 2, DY + 5, 11, rx + 2, DY + 48, 14, darkOak);
  }
  g.box(64, DY + 18, 18, 113, DY + 40, 19, marshalCanvas);
  relief(g, 62, DY + 16, 19, 53, 25, darkOak);
  strand(g, [[68, DY + 24, 19], [84, DY + 31, 19], [102, DY + 27, 19], [109, DY + 35, 19]], crimsonCloth, 1);

  for (const px of [18, 62, 115, 159]) {
    for (const pz of [20, 124]) {
      g.box(px - 2, DY + 7, pz - 2, px + 2, DY + 56, pz + 2, darkOak);
      g.box(px - 3, DY + 7, pz - 3, px + 3, DY + 13, pz + 3, graniteAshlar);
      strand(g, [[px, DY + 42, pz], [px + (px < 90 ? 10 : -10), DY + 55, pz]], warmFir, 1);
    }
  }
  g.box(16, DY + 54, 18, 161, DY + 56, 22, darkOak);
  g.box(16, DY + 54, 122, 161, DY + 56, 126, darkOak);

  lockRoof(g, {
    x0: 16,
    x1: 161,
    z0: 18,
    z1: 126,
    plate: DY + 56,
    rise: 32,
    hip: false,
    sag: 6,
    cover: marshalCanvas,
    wall: crimsonCloth,
    over: 6,
  });
  g.box(10, DY + 88, 70, 167, DY + 91, 74, darkOak);
  for (const mx of [48, 129]) {
    g.box(mx, DY + 88, 71, mx + 2, DY + 108, 73, forgedIron, MAT_METAL);
    g.box(mx - 1, DY + 106, 70, mx + 3, DY + 108, 74, chasedBrass, MAT_METAL);
    drape(
      g,
      18,
      10,
      (u, v) => [mx + 2 + u, DY + 105 - v, 72 + Math.round(Math.sin(u * 0.45) * 2)],
      crimsonCloth
    );
  }

  // Central 3D Tactical Terrain Sand-Table
  for (const lx of [60, 115]) {
    for (const lz of [46, 78]) {
      g.box(lx, DY + 7, lz, lx + 3, DY + 19, lz + 3, darkOak);
    }
  }
  g.box(58, DY + 19, 44, 119, DY + 22, 82, darkOak);
  g.box(61, DY + 22, 47, 116, DY + 23, 79, sandbagWeave);
  strand(g, [[63, DY + 23, 56], [85, DY + 23, 63], [113, DY + 23, 69]], waterGlaze, 2);
  g.ellipsoid(76, DY + 25, 53, 8, 4, 6, herbalBlanket);
  g.ellipsoid(101, DY + 26, 56, 9, 5, 7, warmLimestone);
  g.box(98, DY + 28, 54, 104, DY + 32, 59, graniteAshlar);
  for (const [fx, fz, col] of [[76, 53, 0xff4538], [101, 56, 0xffcf48], [88, 71, 0x52d9ff]]) {
    g.box(fx, DY + 23, fz, fx, DY + 34, fz, forgedIron, MAT_METAL);
    g.box(fx + 1, DY + 31, fz, fx + 4, DY + 34, fz, col, MAT_GLOW);
  }

  g.box(24, DY + 7, 46, 38, DY + 28, 86, darkOak);
  for (let z = 50; z <= 82; z += 8) {
    g.box(30, DY + 10, z, 32, DY + 38, z + 1, warmFir);
    g.box(30, DY + 38, z, 32, DY + 43, z + 1, brightSteel, MAT_METAL);
  }
  g.box(134, DY + 7, 50, 152, DY + 19, 84, warmFir);
  g.box(132, DY + 19, 48, 154, DY + 21, 86, pinePlank);
  g.box(138, DY + 21, 56, 148, DY + 22, 66, bleachCanvas);
  stampLantern(g, 144, DY + 21, 76);

  const clearPassage = { x0: 72, x1: 105, y0: DY + 7, y1: DY + 48, z0: 90, z1: 132 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '前线沙盘指挥大帐营台，含深坡石基、挑高木栈台基、双脊军帐篷顶、中央立体地形沙盘案与家书投递台',
    deck: { x0: 14, x1: 163, z0: 14, z1: 133, y: DY + 6 },
    clearPassage,
    canopyY: DY + 54,
  };
  return finishSubmergedBuildingV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A2-6: c8_war_field_triage_pavilion (plaza_pavilion_stall + C clothParts)
// ============================================================================
function buildFieldTriagePavilion(id, ctx) {
  const g = grid(164, 100 + DY, 134, BLDG_VS);

  // Deep stepped slope foundation (-1.125m..0m)
  stampSlopeFoundationSkirt(g, 4, 159, 6, 129, warmFlagstone, graniteAshlar, darkBastionStone);

  // Clean elevated sanitary pine deck
  g.box(4, DY + 0, 6, 159, DY + 3, 123, warmFlagstone);
  g.box(8, DY + 3, 10, 155, DY + 5, 119, pinePlank);
  for (let i = 0; i < 10; i += 1) {
    g.box(64, DY + 0, 120 + i, 99, DY + Math.max(1, 5 - Math.floor(i / 2)), 120 + i, pinePlank);
  }

  // 4-facade carved stone column plinths, exterior timber balustrades & bracing
  for (const px of [14, 58, 105, 149]) {
    for (const pz of [14, 114]) {
      g.box(px - 3, DY + 6, pz - 3, px + 4, DY + 12, pz + 4, graniteAshlar);
      g.box(px - 1, DY + 6, pz - 1, px + 2, DY + 52, pz + 2, warmFir);
      strand(g, [[px, DY + 38, pz], [px + (px < 82 ? 9 : -9), DY + 51, pz]], darkOak, 1);
    }
  }
  // West, East & North ventilated wainscot timber rails for 4-facade relief
  buildPerimeterRail(g, 14, 150, DY + 6, 14, 114, { x0: 56, x1: 107, z0: 110, z1: 116 });
  g.box(12, DY + 50, 13, 151, DY + 52, 16, darkOak);
  g.box(12, DY + 50, 113, 151, DY + 52, 116, darkOak);
  g.box(12, DY + 50, 13, 15, DY + 52, 116, darkOak);
  g.box(148, DY + 50, 13, 151, DY + 52, 116, darkOak);

  // Carved medical cross wooden relief plaque over South entrance lintel
  g.box(73, DY + 47, 116, 90, DY + 55, 118, bleachCanvas);
  relief(g, 72, DY + 46, 118, 19, 10, darkOak);
  g.box(80, DY + 48, 118, 83, DY + 54, 119, crimsonCloth);
  g.box(77, DY + 50, 118, 86, DY + 52, 119, crimsonCloth);

  lockRoof(g, {
    x0: 12,
    x1: 151,
    z0: 14,
    z1: 115,
    plate: DY + 52,
    rise: 28,
    hip: false,
    sag: 4,
    cover: bleachCanvas,
    wall: warmFir,
    over: 5,
  });
  for (const zCenter of [38, 91]) {
    for (let dx = -12; dx <= 12; dx += 1) {
      for (let dz = -12; dz <= 12; dz += 1) {
        if (Math.abs(dx) <= 3 || Math.abs(dz) <= 3) {
          const z = zCenter + dz;
          const x = 81 + dx;
          for (let y = DY + 52; y <= DY + 84; y += 1) {
            if (g.isSolid(x, y, z) && !g.isSolid(x, y + 1, z)) {
              g.set(x, y, z, crimsonCloth(x, y, z));
            }
          }
        }
      }
    }
  }
  g.box(74, DY + 78, 57, 89, DY + 88, 72, warmFir);
  g.box(76, DY + 80, 59, 87, DY + 86, 70, 0xffe49c, MAT_GLOW);
  g.box(72, DY + 88, 55, 91, DY + 90, 74, terracottaTile);
  g.box(81, DY + 90, 64, 82, DY + 98, 65, darkOak);

  for (let i = 0; i < 3; i += 1) {
    const cz = 26 + i * 28;
    g.box(20, DY + 6, cz - 8, 54, DY + 11, cz + 8, warmFir);
    g.box(22, DY + 12, cz - 7, 52, DY + 14, cz + 7, bleachCanvas);
    g.box(30, DY + 14, cz - 7, 51, DY + 15, cz + 7, herbalBlanket);
    g.box(23, DY + 15, cz - 5, 28, DY + 16, cz + 5, 0xf6f0e2);
  }

  g.box(114, DY + 6, 20, 146, DY + 42, 30, darkOak);
  for (const sy of [DY + 16, DY + 27, DY + 38]) {
    g.box(116, sy, 22, 144, sy + 1, 31, pinePlank);
    for (let j = 119; j <= 141; j += 6) {
      lathe(g, j, 26, [[sy + 2, 1.8], [sy + 6, 2.2], [sy + 8, 1.2]], j % 2 ? veinsilverGlaze : terracottaTile);
    }
  }
  g.box(122, DY + 6, 48, 146, DY + 18, 82, warmFir);
  g.box(120, DY + 18, 46, 148, DY + 20, 84, pinePlank);
  lathe(g, 134, 58, [[DY + 21, 5], [DY + 26, 6], [DY + 31, 3], [DY + 35, 1.5]], copperSheet, MAT_METAL);
  strand(g, [[134, DY + 34, 58], [134, DY + 37, 66], [134, DY + 26, 74]], copperSheet, 1, MAT_METAL);
  lathe(g, 134, 74, [[DY + 21, 3], [DY + 26, 3.5]], veinsilverGlaze, MAT_GLOW);

  g.box(126, DY + 6, 94, 138, DY + 17, 106, darkOak);
  lathe(g, 132, 100, [[DY + 17, 4], [DY + 21, 8], [DY + 22, 8]], copperSheet, MAT_METAL);
  g.ellipsoid(132, DY + 21, 100, 6, 1, 6, waterGlaze);

  const clearPassage = { x0: 66, x1: 97, y0: DY + 6, y1: DY + 45, z0: 46, z1: 116 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '战地伤员救护医疗亭棚，含深坡石基、洁净木铺台面、十字徽白帆布敞棚顶、软布门帘檐幔、担架床列与草药蒸馏柜',
    deck: { x0: 12, x1: 151, z0: 12, z1: 117, y: DY + 5 },
    clearPassage,
    canopyY: DY + 50,
  };
  return finishSubmergedBuildingV3(id, g, ctx, {
    civicStructureMeta,
    clothParts: TRIAGE_CLOTH_PARTS,
  });
}

// ============================================================================
// A2-7: c8_war_calamity_observatory_pavilion (plaza_pavilion_stall + C clothParts)
// ============================================================================
function buildCalamityObservatoryPavilion(id, ctx) {
  const g = grid(146, 128 + DY, 146, BLDG_VS);
  const cx = 73;
  const cz = 73;

  // Deep octagonal stepped subterranean stone foundation (y = 0..DY-1, preserving octagonal plan!)
  stampOctagonSlab(g, cx, cz, 10, DY - 1, 71, 38, calamitySlateStone);
  stampOctagonSlab(g, cx, cz, 10, 11, 71, 38, slateFlagstone);
  stampOctagonSlab(g, cx, cz, 10, DY - 1, 52, 26, darkFlagstone);
  g.clearBox(cx - 38, 10, cz - 38, cx + 38, DY - 1, cz + 38);
  // 8 full-depth octagonal vertex & cardinal buttress piers down to y = 0..DY-1
  const subPierOffsets = [
    [-58, -16], [-58, 16], [58, -16], [58, 16],
    [-16, -58], [16, -58], [-16, 58], [16, 58],
  ];
  for (const [px, pz] of subPierOffsets) {
    const x0 = Math.max(2, cx + px - 13);
    const x1 = Math.min(144, cx + px + 13);
    const z0 = Math.max(2, cz + pz - 13);
    const z1 = Math.min(144, cz + pz + 13);
    g.box(x0, 0, z0, x1, 2, z1, slateFlagstone);
    g.box(x0, 3, z0, x1, DY - 1, z1, calamitySlateStone);
  }

  // 3-step octagonal bluestone astrolabe plinth
  stampOctagonSlab(g, cx, cz, DY + 0, DY + 2, 71, 38, slateFlagstone);
  stampOctagonSlab(g, cx, cz, DY + 3, DY + 5, 66, 34, darkFlagstone);
  stampOctagonSlab(g, cx, cz, DY + 6, DY + 7, 61, 30, warmFlagstone);

  // Inlaid brass zodiac astrolabe cross & loop on the stone terrace floor
  g.box(cx - 46, DY + 7, cz - 1, cx + 46, DY + 7, cz + 1, chasedBrass, MAT_METAL);
  g.box(cx - 1, DY + 7, cz - 46, cx + 1, DY + 7, cz + 46, chasedBrass, MAT_METAL);
  stampVoxelLoop(g, cx, DY + 7, cz, 36, 0, 0, chasedBrass, MAT_METAL);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(cx + sx * 36 - 6, DY + 8, cz + sz * 36 - 6, cx + sx * 36 + 6, DY + 16, cz + sz * 36 + 6, calamitySlateStone);
      stampLantern(g, cx + sx * 36, DY + 17, cz + sz * 36, 0x62e8ff);
    }
  }

  // 4-facade carved slate balustrades along North (-Z), West (-X), East (+X) + twin South portal bollards
  g.box(cx - 17, DY + 8, cz - 49, cx + 17, DY + 15, cz - 47, calamitySlateStone);
  g.box(cx - 17, DY + 15, cz - 50, cx + 17, DY + 16, cz - 46, warmLimestone);
  g.box(cx - 49, DY + 8, cz - 17, cx - 47, DY + 15, cz + 17, calamitySlateStone);
  g.box(cx - 50, DY + 15, cz - 17, cx - 46, DY + 16, cz + 17, warmLimestone);
  g.box(cx + 47, DY + 8, cz - 17, cx + 49, DY + 15, cz + 17, calamitySlateStone);
  g.box(cx + 46, DY + 15, cz - 17, cx + 50, DY + 16, cz + 17, warmLimestone);
  for (const bx of [cx - 17, cx + 17]) {
    g.box(bx - 3, DY + 6, cz + 54, bx + 3, DY + 18, cz + 60, calamitySlateStone);
    g.box(bx - 2, DY + 18, cz + 55, bx + 2, DY + 20, cz + 59, chasedBrass, MAT_METAL);
  }

  // Flying-eave octagonal observatory canopy + veinsilver starlight finial + weather-vane pennant mast
  for (let r = 64; r >= 0; r -= 1) {
    const t = r / 64;
    const y = DY + 63 + Math.round(41 * (1 - t) + 8 * Math.pow(t, 4));
    stampOctagonSlab(g, cx, cz, y - 3, y + (r % 6 === 0 ? 1 : 0), r, Math.round(r * 0.52), slateRoofTile);
  }
  lathe(g, cx, cz, [[DY + 102, 6], [DY + 110, 3], [DY + 116, 4.5], [DY + 122, 1.5], [DY + 126, 0.6]], chasedBrass, MAT_METAL);
  g.ellipsoid(cx, DY + 116, cz, 3, 3, 3, 0x72eeff, MAT_GLOW);
  // Side forged-iron wind-direction vane mast anchoring the rooftop soft cloth pennant
  g.box(cx + 18, DY + 92, cz - 1, cx + 19, DY + 122, cz + 1, forgedIron, MAT_METAL);
  g.box(cx + 17, DY + 120, cz - 2, cx + 20, DY + 122, cz + 2, chasedBrass, MAT_METAL);

  // 8 dark-lacquered observatory pillars with carved bluestone pedestals & eave brackets
  const pillarOffsets = [
    [-46, -18], [-46, 18], [46, -18], [46, 18],
    [-18, -46], [18, -46], [-18, 46], [18, 46],
  ];
  for (const [dx, dz] of pillarOffsets) {
    g.box(cx + dx - 4, DY + 8, cz + dz - 4, cx + dx + 4, DY + 14, cz + dz + 4, calamitySlateStone);
    g.box(cx + dx - 3, DY + 14, cz + dz - 3, cx + dx + 3, DY + 15, cz + dz + 3, chasedBrass, MAT_METAL);
    g.box(cx + dx - 2, DY + 7, cz + dz - 2, cx + dx + 2, DY + 78, cz + dz + 2, darkOak);
    strand(g, [[cx + dx, DY + 54, cz + dz], [cx + Math.round(dx * 0.78), DY + 76, cz + Math.round(dz * 0.78)]], warmFir, 1);
  }
  // Octagonal collar tie-beam at y = DY + 62
  for (let i = 0; i < pillarOffsets.length; i += 1) {
    const [ax, az] = pillarOffsets[i];
    for (let j = i + 1; j < pillarOffsets.length; j += 1) {
      const [bx, bz] = pillarOffsets[j];
      if (Math.hypot(ax - bx, az - bz) <= 42) {
        strand(g, [[cx + ax, DY + 62, cz + az], [cx + bx, DY + 62, cz + bz]], darkOak, 2);
      }
    }
  }

  // Central Monumental Bronze Armillary Instrument
  stampOctagonSlab(g, cx, cz, DY + 8, DY + 15, 14, 8, calamitySlateStone);
  lathe(g, cx, cz, [[DY + 15, 10], [DY + 20, 6], [DY + 23, 8]], agedBronze, MAT_METAL);
  g.box(cx - 2, DY + 22, cz - 18, cx + 2, DY + 26, cz + 18, chasedBrass, MAT_METAL);
  g.box(cx - 1, DY + 22, cz - 1, cx + 1, DY + 54, cz + 1, chasedBrass, MAT_METAL);
  stampVoxelLoop(g, cx, DY + 38, cz, 16, 0, 0, chasedBrass, MAT_METAL);
  stampVoxelLoop(g, cx, DY + 38, cz, 14, 0.55, 0.35, agedBronze, MAT_METAL);
  stampVoxelLoop(g, cx, DY + 38, cz, 12, -0.55, 0.4, chasedBrass, MAT_METAL);
  strand(g, [[cx - 13, DY + 28, cz - 9], [cx, DY + 38, cz], [cx + 13, DY + 49, cz + 9]], brightSteel, 1, MAT_METAL);
  g.ellipsoid(cx, DY + 38, cz, 4.5, 4.5, 4.5, 0x5ce8ff, MAT_GLOW);

  // Astronomer chart desk & veinsilver tide-reading board on east terrace
  g.box(cx + 22, DY + 8, cz - 10, cx + 34, DY + 19, cz + 10, darkOak);
  g.box(cx + 20, DY + 19, cz - 12, cx + 36, DY + 20, cz + 12, pinePlank);
  g.box(cx + 24, DY + 21, cz - 6, cx + 32, DY + 21, cz + 6, bleachCanvas);

  // Clear south approach passage across the solid octagonal stone terrace
  const clearPassage = { x0: 61, x1: 85, y0: DY + 8, y1: DY + 48, z0: 93, z1: 115 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '灾变星象观测圆亭，含深嵌八角石阶基座、黄铜三环浑天仪主焦点体、飞檐八柱观测穹顶与测风软布檐幔',
    deck: { x0: 31, x1: 115, z0: 31, z1: 115, y: DY + 7 },
    clearPassage,
    canopyY: DY + 62,
    focalBox: { x0: 54, x1: 92, y0: DY + 8, y1: DY + 54, z0: 54, z1: 92 },
  };
  return finishSubmergedBuildingV3(id, g, ctx, {
    civicStructureMeta,
    clothParts: OBSERVATORY_CLOTH_PARTS,
  });
}

// ============================================================================
// A2-8: c8_war_refugee_relief_shelter (plaza_pavilion_stall)
// ============================================================================
function buildRefugeeReliefShelter(id, ctx) {
  const g = grid(198, 98 + DY, 118, BLDG_VS);

  // Deep stepped slope foundation (-1.125m..0m)
  stampSlopeFoundationSkirt(g, 4, 193, 6, 111, slateFlagstone, darkBastionStone, graniteAshlar);

  // Dry raised stone-flagged & pine-plank warming floor
  g.box(4, DY + 0, 6, 193, DY + 3, 111, slateFlagstone);
  g.box(8, DY + 3, 10, 189, DY + 5, 107, pinePlank);

  g.box(10, DY + 6, 12, 187, DY + 26, 16, graniteAshlar);
  g.box(10, DY + 27, 13, 187, DY + 52, 16, paleLimePlaster);
  g.box(10, DY + 6, 12, 14, DY + 28, 103, graniteAshlar);
  g.box(183, DY + 6, 12, 187, DY + 28, 103, graniteAshlar);
  // 4-facade exterior stone pilaster buttresses & timber wall-posts
  for (const bx of [10, 64, 118, 183]) {
    g.box(bx - 2, DY + 4, 9, bx + 4, DY + 30, 12, darkBastionStone);
  }
  for (const bz of [34, 72]) {
    g.box(7, DY + 4, bz, 10, DY + 28, bz + 6, darkBastionStone);
    g.box(187, DY + 4, bz, 190, DY + 28, bz + 6, darkBastionStone);
  }

  for (const wx of [42, 98, 134]) {
    windowBay(g, wx, DY + 24, 12, darkOak, 0x8d462e, -1);
  }

  for (const px of [12, 48, 80, 118, 152, 185]) {
    g.box(px - 3, DY + 6, 100, px + 3, DY + 12, 106, graniteAshlar);
    g.box(px - 2, DY + 6, 101, px + 2, DY + 52, 105, darkOak);
    g.box(px - 2, DY + 6, 12, px + 2, DY + 52, 16, darkOak);
    strand(g, [[px, DY + 40, 103], [px + (px < 100 ? 8 : -8), DY + 51, 103]], warmFir, 1);
  }
  g.box(10, DY + 50, 12, 187, DY + 52, 16, darkOak);
  g.box(10, DY + 50, 101, 187, DY + 52, 105, darkOak);

  lockRoof(g, {
    x0: 10,
    x1: 187,
    z0: 12,
    z1: 105,
    plate: DY + 52,
    rise: 29,
    hip: false,
    sag: 3,
    cover: quiltedThatch,
    wall: paleLimePlaster,
    over: 6,
  });
  g.box(4, DY + 81, 57, 193, DY + 83, 60, darkOak);

  // Tall mortared red-brick warming hearth & chimney
  g.box(156, DY + 6, 16, 174, DY + 46, 28, redHearthBrick);
  g.clearBox(160, DY + 7, 22, 170, DY + 18, 29);
  g.box(161, DY + 7, 20, 169, DY + 10, 25, 0xff7b24, MAT_GLOW);
  g.box(159, DY + 46, 15, 171, DY + 96, 26, redHearthBrick);
  g.box(157, DY + 93, 13, 173, DY + 95, 28, graniteAshlar);

  const quiltPaints = [crimsonCloth, herbalBlanket, indigoCloth, oliveTarp];
  for (let i = 0; i < 4; i += 1) {
    const bx = 18 + i * 33;
    g.box(bx, DY + 6, 17, bx + 2, DY + 34, 52, warmFir);
    g.box(bx + 3, DY + 6, 18, bx + 29, DY + 10, 50, pinePlank);
    g.box(bx + 4, DY + 11, 20, bx + 28, DY + 13, 49, quiltPaints[i]);
    g.box(bx + 5, DY + 14, 21, bx + 27, DY + 15, 27, bleachCanvas);
  }

  for (const cx of [56, 136]) {
    lathe(g, cx, 72, [[DY + 6, 5], [DY + 10, 8], [DY + 14, 7]], forgedIron, MAT_METAL);
    g.ellipsoid(cx, DY + 15, 72, 6, 2, 6, 0xff8a2b, MAT_GLOW);
  }
  // Solid winter cloak rack with zero-hole hung garments
  g.box(22, DY + 6, 86, 24, DY + 32, 88, darkOak);
  g.box(44, DY + 6, 86, 46, DY + 32, 88, darkOak);
  g.box(21, DY + 31, 86, 47, DY + 33, 88, warmFir);
  g.box(25, DY + 16, 86, 33, DY + 31, 88, crimsonCloth);
  g.box(35, DY + 16, 86, 43, DY + 31, 88, indigoCloth);

  const clearPassage = { x0: 84, x1: 114, y0: DY + 6, y1: DY + 45, z0: 56, z1: 104 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '流民避难保暖长棚，含深坡防潮石基、防风石矮墙木构长顶、分区木榻棉被铺位、暖炭火盆与干衣发放架',
    deck: { x0: 12, x1: 185, z0: 14, z1: 105, y: DY + 5 },
    clearPassage,
    canopyY: DY + 50,
  };
  return finishSubmergedBuildingV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A2-9: c8_war_porridge_cauldron_shed (plaza_pavilion_stall)
// ============================================================================
function buildPorridgeCauldronShed(id, ctx) {
  const g = grid(150, 114 + DY, 138, BLDG_VS);

  // Deep stepped slope foundation (-1.125m..0m)
  stampSlopeFoundationSkirt(g, 6, 143, 6, 131, slateFlagstone, blueBrick, graniteAshlar);

  // Flagged stone & warm tile charity kitchen platform
  g.box(6, DY + 0, 6, 143, DY + 3, 131, slateFlagstone);
  g.box(10, DY + 3, 10, 139, DY + 5, 127, warmFlagstone);

  for (const px of [14, 52, 97, 135]) {
    for (const pz of [14, 118]) {
      g.box(px - 3, DY + 6, pz - 3, px + 3, DY + 12, pz + 3, graniteAshlar);
      g.box(px - 2, DY + 6, pz - 2, px + 2, DY + 52, pz + 2, darkOak);
      strand(g, [[px, DY + 40, pz], [px + (px < 75 ? 8 : -8), DY + 51, pz]], warmFir, 1);
    }
  }
  // 4-facade low blue-brick splash kerbs along West, East & North flanks
  g.box(12, DY + 6, 13, 137, DY + 18, 16, blueBrick);
  g.box(12, DY + 6, 16, 15, DY + 16, 92, blueBrick);
  g.box(134, DY + 6, 16, 137, DY + 16, 92, blueBrick);

  g.box(12, DY + 50, 12, 137, DY + 52, 16, darkOak);
  g.box(12, DY + 50, 116, 137, DY + 52, 120, darkOak);

  lockRoof(g, {
    x0: 12,
    x1: 137,
    z0: 12,
    z1: 120,
    plate: DY + 52,
    rise: 32,
    hip: false,
    kick: 3,
    cover: terracottaTile,
    wall: warmFir,
    over: 6,
  });
  g.box(66, DY + 22, 14, 83, DY + 112, 26, redHearthBrick);
  g.box(64, DY + 109, 12, 85, DY + 111, 28, blueBrick);
  g.clearBox(71, DY + 106, 17, 78, DY + 113, 23);

  // Twin Blue-Brick Double Hearth & Giant Cast-Iron Porridge Cauldrons
  g.box(34, DY + 6, 26, 115, DY + 22, 54, blueBrick);
  g.box(33, DY + 21, 25, 116, DY + 22, 55, warmFlagstone);
  for (const hx of [54, 95]) {
    g.clearBox(hx - 7, DY + 6, 46, hx + 7, DY + 16, 55);
    g.box(hx - 6, DY + 6, 42, hx + 6, DY + 9, 50, 0xff781f, MAT_GLOW);
    g.ellipsoid(hx, DY + 9, 46, 4, 2, 3, 0xffcf52, MAT_GLOW);

    lathe(g, hx, 39, [[DY + 18, 11], [DY + 23, 14], [DY + 28, 15], [DY + 30, 14]], forgedIron, MAT_METAL);
    g.ellipsoid(hx, DY + 28, 39, 12.5, 1.5, 12.5, milletPorridge);
  }
  g.ellipsoid(50, DY + 31, 37, 11, 1.5, 11, warmFir);
  g.box(48, DY + 32, 35, 52, DY + 35, 39, darkOak);
  strand(g, [[95, DY + 28, 39], [106, DY + 42, 46]], pinePlank, 1);

  // Long pine porridge-serving counter
  g.box(24, DY + 6, 68, 124, DY + 18, 78, warmFir);
  g.box(22, DY + 18, 66, 126, DY + 20, 80, pinePlank);
  for (let bx = 30; bx <= 70; bx += 8) {
    lathe(g, bx, 73, [[DY + 21, 2], [DY + 24, 3.2]], bleachCanvas);
  }
  lathe(g, 112, 73, [[DY + 21, 4], [DY + 27, 5], [DY + 30, 3.5]], terracottaTile);

  stampGrainSack(g, 21, DY + 6, 32, 6, 5, 5);
  stampGrainSack(g, 22, DY + 6, 44, 6, 5, 5);
  stampGrainSack(g, 21, DY + 15, 38, 5.5, 4.5, 5);

  // Solid carved wooden charity signboard under front eave (zero perforated voxel drapes)
  g.box(61, DY + 46, 119, 88, DY + 54, 121, crimsonCloth);
  relief(g, 60, DY + 45, 121, 29, 10, chasedBrass);

  // Unobstructed front queue & ladling clearPassage before the serving counter
  const clearPassage = { x0: 42, x1: 107, y0: DY + 6, y1: DY + 45, z0: 84, z1: 114 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '赈灾大锅施粥敞棚，含深坡石基、青砖双灶台生铁巨釜、金黄粟米热粥与杉木锅盖、长条分粥木案及粮袋堆',
    deck: { x0: 12, x1: 137, z0: 12, z1: 125, y: DY + 5 },
    clearPassage,
    canopyY: DY + 50,
  };
  return finishSubmergedBuildingV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// A2-10: c8_war_donation_supply_depot (plaza_pavilion_stall)
// ============================================================================
function buildDonationSupplyDepot(id, ctx) {
  const g = grid(170, 120 + DY, 126, BLDG_VS);

  // Deep stepped slope foundation (-1.125m..0m)
  stampSlopeFoundationSkirt(g, 4, 165, 4, 121, darkFlagstone, darkBastionStone, graniteAshlar);

  // Ventilated damp-proof stone-pier foundation & raised heavy cargo dock
  g.box(4, DY + 0, 4, 165, DY + 2, 121, darkFlagstone);
  for (let px = 10; px <= 156; px += 24) {
    for (let pz = 10; pz <= 106; pz += 24) {
      g.box(px, DY + 3, pz, px + 10, DY + 6, pz + 10, graniteAshlar);
    }
  }
  g.box(10, DY + 6, 10, 159, DY + 8, 113, pinePlank);
  for (let s = 0; s < 4; s += 1) {
    g.box(64, DY + 0, 114 + s * 2, 105, DY + 7 - s * 2, 115 + s * 2, darkOak);
  }

  // 4-facade column plinth blocks, cantilevered eave brackets & rear/side louvered cargo rails
  for (const px of [14, 60, 109, 155]) {
    for (const pz of [14, 108]) {
      g.box(px - 3, DY + 9, pz - 3, px + 3, DY + 15, pz + 3, graniteAshlar);
      g.box(px - 2, DY + 9, pz - 2, px + 2, DY + 58, pz + 2, darkOak);
      strand(g, [[px, DY + 44, pz], [px + (px < 85 ? 10 : -10), DY + 57, pz]], warmFir, 1);
      strand(g, [[px, DY + 46, pz], [px, DY + 57, pz + (pz < 60 ? -5 : 5)]], warmFir, 1);
    }
  }
  buildPerimeterRail(g, 14, 155, DY + 9, 14, 108, { x0: 56, x1: 112, z0: 104, z1: 110 });
  g.box(12, DY + 56, 12, 157, DY + 58, 16, darkOak);
  g.box(12, DY + 56, 106, 157, DY + 58, 110, darkOak);
  g.box(12, DY + 56, 12, 16, DY + 58, 110, darkOak);
  g.box(153, DY + 56, 12, 157, DY + 58, 110, darkOak);

  lockRoof(g, {
    x0: 12,
    x1: 157,
    z0: 12,
    z1: 110,
    plate: DY + 58,
    rise: 34,
    hip: true,
    kick: 4,
    cover: terracottaTile,
    wall: darkOak,
    over: 6,
  });
  g.box(70, DY + 88, 50, 99, DY + 102, 72, darkOak);
  g.box(73, DY + 91, 52, 96, DY + 99, 70, 0xffe094, MAT_GLOW);
  g.box(67, DY + 102, 47, 102, DY + 105, 75, darkWatchTile);
  lathe(g, 85, 61, [[DY + 106, 3], [DY + 113, 1.5], [DY + 118, 0.6]], chasedBrass, MAT_METAL);

  stampSupplyCrate(g, 20, DY + 9, 20, 44, DY + 27, 44, pinePlank);
  stampSupplyCrate(g, 46, DY + 9, 20, 68, DY + 25, 42, warmFir);
  stampSupplyCrate(g, 26, DY + 28, 22, 50, DY + 43, 42, warmFir);
  g.box(24, DY + 44, 20, 52, DY + 46, 44, oliveTarp);
  for (let i = 0; i < 4; i += 1) {
    stampGrainSack(g, 82 + i * 13, DY + 9, 28, 6, 5, 6);
    if (i < 3) stampGrainSack(g, 88 + i * 13, DY + 18, 28, 5.5, 4.5, 5.5);
  }

  // Projecting Swivel Jib-Crane & Pulley Hoist
  g.box(24, DY + 9, 92, 29, DY + 74, 97, darkOak);
  strand(g, [[26, DY + 56, 95], [26, DY + 72, 118]], darkOak, 2);
  strand(g, [[26, DY + 72, 95], [26, DY + 72, 118]], warmFir, 1);
  g.ellipsoid(26, DY + 69, 117, 2, 4, 4, chasedBrass, MAT_METAL);
  strand(g, [[26, DY + 65, 117], [26, DY + 32, 117]], sandbagWeave, 0);
  stampSupplyCrate(g, 19, DY + 20, 111, 33, DY + 32, 122, pinePlank);

  // Right-front Ledger Desk, Brass Steelyard Scale & Red Honor-Roll Board
  g.box(116, DY + 9, 64, 146, DY + 21, 82, darkOak);
  g.box(114, DY + 21, 62, 148, DY + 23, 84, pinePlank);
  g.box(120, DY + 24, 68, 132, DY + 25, 78, bleachCanvas);
  g.box(140, DY + 24, 72, 142, DY + 39, 74, forgedIron, MAT_METAL);
  g.box(133, DY + 37, 72, 149, DY + 38, 74, chasedBrass, MAT_METAL);
  g.box(122, DY + 22, 107, 148, DY + 44, 109, crimsonCloth);
  relief(g, 120, DY + 20, 109, 29, 25, darkOak);

  const clearPassage = { x0: 66, x1: 103, y0: DY + 9, y1: DY + 48, z0: 56, z1: 110 };
  g.clearBox(clearPassage.x0, clearPassage.y0, clearPassage.z0, clearPassage.x1, clearPassage.y1, clearPassage.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '军民赈济物资集散敞仓，含深坡石基、挑高防潮木台基、重梁四坡仓顶、分类箱袋货垛、旋臂吊车与善举记账台',
    deck: { x0: 12, x1: 157, z0: 12, z1: 111, y: DY + 8 },
    clearPassage,
    canopyY: DY + 56,
  };
  return finishSubmergedBuildingV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// B-11: c8_war_iron_spike_chevaux (small_props_culinary_relics, vs = 0.0075m)
// Target physical ~1.035m x 0.615m x 0.570m (138 x 82 x 76 cells, <= 1.2m, <= 80,000v)
// ============================================================================
function buildIronSpikeChevaux(id, ctx) {
  const g = grid(140, 84, 78, PROP_VS);

  // Grounded oak sleeper rails & weighted ballast sandbags at y = 0
  g.box(14, 0, 14, 125, 4, 22, darkOak);
  g.box(14, 0, 54, 125, 4, 62, darkOak);
  g.box(16, 0, 20, 24, 4, 56, warmFir);
  g.box(115, 0, 20, 123, 4, 56, warmFir);
  g.ellipsoid(48, 7, 38, 19, 5.5, 14, sandbagWeave);
  g.ellipsoid(91, 7, 38, 19, 5.5, 14, sandbagWeave);

  // End cradle A-trestles rising to central axle (cy = 38, cz = 38)
  for (const tx of [20, 119]) {
    strand(g, [[tx, 4, 18], [tx, 38, 38]], darkOak, 2.2);
    strand(g, [[tx, 4, 58], [tx, 38, 38]], darkOak, 2.2);
    g.box(tx - 2, 18, 24, tx + 2, 21, 52, warmFir);
  }

  // Hewn octagonal oak central axle beam along X (x = 2..137, cy = 38, cz = 38)
  g.box(2, 33, 34, 137, 43, 42, darkOak);
  g.box(2, 34, 33, 137, 42, 43, darkOak);
  g.box(2, 34, 34, 3, 42, 42, cutEndgrain);
  g.box(136, 34, 34, 137, 42, 42, cutEndgrain);

  // 3 Forged-iron mortise collars with brass rivets + 3 pairs of X-crossed iron-shod spiked lances
  for (const cx of [34, 70, 106]) {
    g.box(cx - 5, 32, 33, cx + 5, 44, 43, forgedIron, MAT_METAL);
    g.box(cx - 5, 33, 32, cx + 5, 43, 44, forgedIron, MAT_METAL);
    for (const [ry, rz] of [[45, 38], [31, 38], [38, 45], [38, 31]]) {
      g.set(cx - 3, ry, rz, chasedBrass(cx, ry, rz), MAT_METAL);
      g.set(cx + 3, ry, rz, chasedBrass(cx, ry, rz), MAT_METAL);
    }

    // Lance A: bottom-back -> top-front (sleek tapered pike geometry)
    strand(g, [[cx - 2, 2, 8], [cx - 2, 14, 18]], forgedIron, 1.5, MAT_METAL);
    strand(g, [[cx - 2, 14, 18], [cx - 2, 62, 58]], warmFir, 2);
    strand(g, [[cx - 2, 62, 58], [cx - 2, 74, 68]], forgedIron, 1.5, MAT_METAL);
    strand(g, [[cx - 2, 74, 68], [cx - 2, 81, 74]], brightSteel, 0.8, MAT_METAL);

    // Lance B: bottom-front -> top-back
    strand(g, [[cx + 2, 2, 68], [cx + 2, 14, 58]], forgedIron, 1.5, MAT_METAL);
    strand(g, [[cx + 2, 14, 58], [cx + 2, 62, 18]], pinePlank, 2);
    strand(g, [[cx + 2, 62, 18], [cx + 2, 74, 8]], forgedIron, 1.5, MAT_METAL);
    strand(g, [[cx + 2, 74, 8], [cx + 2, 81, 2]], brightSteel, 0.8, MAT_METAL);

    // Twisted hemp-rope lashing cuffs around each mortise joint
    strand(
      g,
      [
        [cx - 4, 38, 30],
        [cx, 46, 38],
        [cx + 4, 38, 46],
        [cx, 30, 38],
        [cx - 4, 38, 30],
      ],
      sandbagWeave,
      1
    );
  }

  // Hanging crimson & brass civilian-pass warning plaque on front-right axle
  g.box(121, 20, 44, 132, 32, 46, crimsonCloth);
  relief(g, 121, 20, 46, 11, 12, chasedBrass);
  strand(g, [[123, 38, 43], [123, 32, 45]], forgedIron, 0, MAT_METAL);
  strand(g, [[130, 38, 43], [130, 32, 45]], forgedIron, 0, MAT_METAL);

  return finishV3(id, g, ctx);
}

// ============================================================================
// B-12: c8_war_ordnance_crate_stack (small_props_culinary_relics, vs = 0.0075m)
// Target physical ~0.960m x 0.720m x 0.645m (128 x 96 x 86 cells, <= 1.2m, <= 80,000v)
// ============================================================================
function buildOrdnanceCrateStack(id, ctx) {
  const g = grid(128, 96, 86, PROP_VS);

  // Slatted oak dunnage pallet grounded at y = 0..8
  for (const rz of [3, 40, 75]) {
    g.box(0, 0, rz, 127, 4, rz + 8, darkOak);
  }
  for (let sx = 2; sx <= 116; sx += 19) {
    g.box(sx, 5, 0, sx + 13, 8, 85, warmFir);
    for (const nz of [6, 43, 78]) {
      g.set(sx + 3, 8, nz, forgedIron(sx, 8, nz), MAT_METAL);
      g.set(sx + 10, 8, nz, forgedIron(sx, 8, nz), MAT_METAL);
    }
  }

  const buildDetailedChest = (x0, y0, z0, x1, y1, z1, plankFn) => {
    g.box(x0, y0, z0, x1, y1, z1, darkOak);
    g.box(x0 + 3, y0 + 3, z0 + 1, x1 - 3, y1 - 3, z1 - 1, plankFn);
    g.box(x0 + 1, y0 + 3, z0 + 3, x1 - 1, y1 - 3, z1 - 3, plankFn);
    g.box(x0 + 3, y1 - 1, z0 + 3, x1 - 3, y1, z1 - 3, plankFn);
    strand(g, [[x0 + 3, y0 + 3, z1], [x1 - 3, y1 - 3, z1]], darkOak, 1);
    for (const cx of [x0, x1 - 3]) {
      for (const cy of [y0, y1 - 3]) {
        for (const cz of [z0, z1 - 3]) {
          g.box(cx, cy, cz, cx + 3, cy + 3, cz + 3, forgedIron, MAT_METAL);
          g.set(cx + 1, cy + 1, cz === z0 ? z0 : z1, chasedBrass(cx, cy, cz), MAT_METAL);
        }
      }
    }
  };

  // Lower left heavy ordnance chest (x = 5..78, y = 9..52, z = 6..54)
  buildDetailedChest(5, 9, 6, 78, 52, 54, pinePlank);
  g.box(38, 36, 54, 44, 52, 56, forgedIron, MAT_METAL);
  g.ellipsoid(41, 34, 56, 2.5, 3, 1.5, chasedBrass, MAT_METAL);
  g.box(16, 24, 54, 30, 36, 55, marshalCanvas);
  relief(g, 15, 23, 55, 16, 14, darkOak);
  g.ellipsoid(26, 28, 56, 2.5, 2.5, 1, 0xb82424);
  strand(g, [[5, 35, 20], [1, 28, 30], [5, 35, 40]], sandbagWeave, 1.2);

  // Upright coopered gunpowder keg on right (cx = 102, cz = 29, y = 9..56)
  lathe(
    g,
    102,
    29,
    [
      [9, 15],
      [19, 18],
      [33, 19],
      [46, 18],
      [56, 15],
    ],
    warmFir
  );
  g.ellipsoid(102, 56, 29, 13.5, 1, 13.5, cutEndgrain);
  g.ellipsoid(105, 57, 31, 2, 1.5, 2, darkOak);
  for (const hy of [14, 32, 50]) {
    lathe(g, 102, 29, [[hy, 18.5], [hy + 1, 18.5]], chasedBrass, MAT_METAL);
  }

  // Front horizontal powder keg on timber chocks (x = 80..118, cy = 23, cz = 67)
  g.box(84, 9, 56, 114, 13, 78, darkOak);
  for (let x = 80; x <= 118; x += 1) {
    const t = Math.abs(x - 99) / 19;
    const r = 12.5 - 2.5 * t * t;
    const isHoop = x === 85 || x === 99 || x === 113;
    const colFn = x <= 81 || x >= 117 ? cutEndgrain : isHoop ? chasedBrass : warmFir;
    g.ellipsoid(x, 23, 67, 1, isHoop ? r + 0.6 : r, isHoop ? r + 0.6 : r, colFn, isHoop ? MAT_METAL : 1);
  }

  // Upper stacked munition crate (x = 12..68, y = 53..94, z = 11..50)
  buildDetailedChest(12, 53, 11, 68, 94, 50, warmFir);
  g.box(29, 68, 50, 49, 81, 51, crimsonCloth);
  relief(g, 28, 67, 51, 22, 15, chasedBrass);

  // Pleated olive-drab waxed tarpaulin draped across upper-left corner & tied down
  drape(
    g,
    22,
    22,
    (u, v) => {
      const x = 10 + u;
      const top = v < 10;
      const y = top ? 95 : 95 - (v - 10) * 2;
      const z = top ? 13 + v * 3 : 44 + Math.round(Math.sin(u * 0.45) * 1.5) + Math.floor((v - 10) * 0.4);
      return [x, Math.max(54, y), Math.min(54, z)];
    },
    oliveTarp
  );
  strand(g, [[21, 70, 52], [21, 9, 58]], sandbagWeave, 1);

  // Brass quartermaster storm lantern resting atop lower chest right corner
  lathe(g, 71, 43, [[53, 5], [56, 4], [58, 5]], chasedBrass, MAT_METAL);
  lathe(g, 71, 43, [[59, 3.5], [69, 3.5]], 0xffca58, MAT_GLOW);
  lathe(g, 71, 43, [[70, 5.5], [73, 3], [76, 1.5]], chasedBrass, MAT_METAL);
  strand(g, [[68, 73, 43], [71, 79, 43], [74, 73, 43]], forgedIron, 1, MAT_METAL);

  return finishV3(id, g, ctx);
}

// ============================================================================
// Exact measured LOD0 occupied spans [spanX, spanY, spanZ]
// ============================================================================
const WAR_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function finalizeWarfrontLaHandle(handle, mod) {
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
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set((handle.object3D?.children || []).map((c) => c?.name).filter(Boolean));
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && WAR_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.clothParts) && handle.clothParts.some((p) => p?.pin && p.pin !== 'top' && p.pin !== 'left')) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p) => (p?.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p))
    );
  }
  return handle;
}

function la14WarfrontSpec(mod, span, forwardAtomic = false) {
  const vs = mod.spec.voxelSizeMeters ?? BLDG_VS;
  return {
    isLa14: true,
    vs,
    submerged: true,
    minY: +(mod.spec.minY ?? -(mod.spec.grade * vs)).toFixed(5),
    span,
    laSpec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    ...(forwardAtomic && mod?.atomicSpec && mod.atomicSpec.version === 1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(forwardAtomic && Array.isArray(mod?.interactionSockets) && mod.interactionSockets.length ? { interactionSockets: mod.interactionSockets } : {}),
    build: (id = mod.entryId, ctx = {}) => finalizeWarfrontLaHandle(mod.build(id, ctx), mod),
  };
}

export const PART1_MASTERCRAFT_SPECS = Object.freeze({
  c8_war_beacon_signal_tower: la14WarfrontSpec(la14BeaconSignalTower, [117, 210, 135]),
  c8_war_patrol_watch_post: la14WarfrontSpec(la14PatrolWatchPost, [121, 192, 143]),
  c8_war_alarm_bronze_belfry: la14WarfrontSpec(la14AlarmBronzeBelfry, [131, 222, 133]),
  c8_war_postwar_repair_scaffolding: la14WarfrontSpec(la14PostwarRepairScaffolding, [181, 152, 160]),
  c8_war_frontline_command_camp: la14WarfrontSpec(la14FrontlineCommandCamp, [193, 178, 141], true),
  c8_war_field_triage_pavilion: la14WarfrontSpec(la14FieldTriagePavilion, [207, 134, 171], true),
  c8_war_calamity_observatory_pavilion: la14WarfrontSpec(la14CalamityObservatoryPavilion, [125, 185, 125]),
  c8_war_refugee_relief_shelter: la14WarfrontSpec(la14RefugeeReliefShelter, [183, 130, 135]),
  c8_war_porridge_cauldron_shed: la14WarfrontSpec(la14PorridgeCauldronShed, [157, 145, 146], true),
  c8_war_donation_supply_depot: la14WarfrontSpec(la14DonationSupplyDepot, [183, 183, 139]),
  c8_war_iron_spike_chevaux: {
    vs: PROP_VS,
    span: [136, 82, 73],
    build: buildIronSpikeChevaux,
  },
  c8_war_ordnance_crate_stack: {
    vs: PROP_VS,
    span: [128, 96, 86],
    build: buildOrdnanceCrateStack,
  },
});

function rebuildSubmergedBuildingColliders(id, halfW, halfD, minY, maxY, doorClearWidthM) {
  const wallT = 0.5;
  const wallTop = Math.max(3.25, +(maxY * 0.72).toFixed(3));
  const frontHalfDoor = Math.min(halfW - 0.6, doorClearWidthM * 0.5);
  const doorClearHeightM = Math.min(wallTop - 0.25, 2.75);
  const sideHalfDoor = 0.875;
  const sideClearHeightM = Math.min(wallTop - 0.25, 2.75);

  const mk = (suffix, tag, minX, y0, minZ, maxX, y1, maxZ) =>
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
        min: Object.freeze({
          x: Math.round(minX * 1000) / 1000,
          y: Math.round(y0 * 1000) / 1000,
          z: Math.round(minZ * 1000) / 1000,
        }),
        max: Object.freeze({
          x: Math.round(maxX * 1000) / 1000,
          y: Math.round(y1 * 1000) / 1000,
          z: Math.round(maxZ * 1000) / 1000,
        }),
      }),
    });

  return Object.freeze([
    mk('plinth_base', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
    mk('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -frontHalfDoor, wallTop, halfD),
    mk('front_right', 'wall_front_right', frontHalfDoor, 0, halfD - wallT, halfW, wallTop, halfD),
    mk('front_lintel', 'wall_front_lintel', -frontHalfDoor, doorClearHeightM, halfD - wallT, frontHalfDoor, wallTop, halfD),
    mk('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT),
    mk('west_wall', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT),
    mk('east_north', 'wall_east_north', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, -sideHalfDoor),
    mk('east_south', 'wall_east_south', halfW - wallT, 0, sideHalfDoor, halfW, wallTop, halfD - wallT),
    mk('east_lintel', 'wall_east_lintel', halfW - wallT, sideClearHeightM, -sideHalfDoor, halfW, wallTop, sideHalfDoor),
  ]);
}

function rebuildSubmergedBuildingMeta(bm, halfW, halfD, minY, maxY) {
  if (!bm) return undefined;
  const floors = Array.isArray(bm.floors)
    ? Object.freeze(
        bm.floors.map((f, idx) =>
          Object.freeze({
            ...f,
            bottomY: idx === 0 ? minY : f.bottomY,
            minX: Math.round((-halfW + 0.75) * 100) / 100,
            maxX: Math.round((halfW - 0.75) * 100) / 100,
            minZ: Math.round((-halfD + 0.75) * 100) / 100,
            maxZ: Math.round((halfD - 0.75) * 100) / 100,
          })
        )
      )
    : bm.floors;
  const portals = Array.isArray(bm.portals)
    ? Object.freeze(
        bm.portals.map((p) =>
          Object.freeze({
            ...p,
            center: Object.freeze({
              x: p.normal?.x ? Math.sign(p.normal.x) * halfW : p.center.x,
              y: p.center.y,
              z: p.normal?.z ? Math.sign(p.normal.z) * halfD : p.center.z,
            }),
          })
        )
      )
    : bm.portals;
  const rooms = Array.isArray(bm.rooms)
    ? Object.freeze(
        bm.rooms.map((r) =>
          Object.freeze({
            ...r,
            bounds: Object.freeze({
              ...r.bounds,
              halfExtents: Object.freeze({
                x: Math.round(Math.max(1.0, halfW - 0.75) * 1000) / 1000,
                y: r.bounds.halfExtents.y,
                z: Math.round(Math.max(1.0, halfD - 0.75) * 1000) / 1000,
              }),
            }),
          })
        )
      )
    : bm.rooms;
  return Object.freeze({
    ...bm,
    maxHeightM: maxY,
    floors,
    portals,
    rooms,
  });
}

export function upgradeWarfrontPart1Entry(entry) {
  const spec = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;
  if (!spec.submerged) {
    return upgrade(entry, spec.build, spec.vs, spec.span);
  }
  const [w, totalH, d] = spec.span.map((n) => +(n * spec.vs).toFixed(5));
  const halfW = +(w / 2).toFixed(5);
  const halfD = +(d / 2).toFixed(5);
  const minY = spec.minY ?? -SUB_SHIFT_M;
  const maxY = +(totalH + minY).toFixed(5);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const doorClearWidthM = entry.buildingMeta?.doorClearWidthM ?? 1.8;
  const colliders = rebuildSubmergedBuildingColliders(
    entry.id,
    halfW,
    halfD,
    minY,
    maxY,
    doorClearWidthM
  );
  const foundationMeta = spec.isLa14
    ? Object.freeze({
        skirtDepthMeters: +(-minY).toFixed(4),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : makeSlopeFoundationMeta(halfW, halfD);
  const overrides = {
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    foundationMeta,
    ...(entry.buildingMeta
      ? { buildingMeta: rebuildSubmergedBuildingMeta(entry.buildingMeta, halfW, halfD, minY, maxY) }
      : {}),
    ...(spec.clothParts ? { clothParts: spec.clothParts } : {}),
    ...(spec.isLa14
      ? {
          interiorMode: 'procedural',
          spec: spec.laSpec,
          facadePlan: spec.facadePlan,
          interiorMeta: spec.interiorMeta,
          ...(spec.atomicSpec ? { atomicSpec: spec.atomicSpec } : {}),
          ...(spec.interactionSockets ? { interactionSockets: spec.interactionSockets } : {}),
          ...(spec.laSpec.waterBasin ? { waterBasin: spec.laSpec.waterBasin } : {}),
        }
      : {}),
  };
  return upgrade(entry, spec.build, spec.vs, spec.span, overrides);
}
