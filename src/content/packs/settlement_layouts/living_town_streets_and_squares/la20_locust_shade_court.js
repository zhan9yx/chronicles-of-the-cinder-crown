/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la20_locust_shade_court.js
 * Unified Single Gold Version (Batch L2-Arch #50) - Old Locust Tree Shade Tea-Court:
 * `c8_str_locust_shade_court` (老槐纳凉坪 / Old Locust Tree Shade Tea-Court).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` (ID 29) and zero non-canonical material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `glaze`, `soil`, `foliage`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Grounded stepped bluestone courtyard plinth (y = 0) with radial warm flagstone walkways,
 *   blue-brick perimeter walls with terracotta openwork lattice windows, 4 arched gateways via
 *   8-arg `semanticWallFrame`, `steppedPier`, and `archRing`, plus 4 corner lantern piers.
 * - Carved octagonal limestone tree-well planter bench housing rich `soil` and a gnarled century
 *   locust tree sculpted via 5th-arg semantic `strand(..., MAT_TIMBER)` roots/trunk/boughs and
 *   organic multi-tone `foliage` canopy clouds dotted with cream locust blossom clusters.
 * - North pergola tea-stall with glowing charcoal kettle stove, celadon tea jars (`glaze`),
 *   12-slot tea pantry chest, and a watertight dry closed-shell stone tea-rinse basin
 *   (`locust_tea_rinse_basin`, `closedShell: true`, `initialMass: 0`, `0` static water voxels)
 *   with carved stone spout, co-exported `fluidContainers[]` and `fluidSources[]`.
 * - Zero occluded glass across all 16 corner lantern panes (`1`-vox clear inner air margins),
 *   zero floating/dropped/shifted/declipped cloth across 4 vertical pergola eave valances
 *   (`kind: 'awning'`) and 2 south gateway banners (`kind: 'bunting'`) with `1x1x1` brass collars
 *   and RGB <= 0xf0.
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`locust_court_gate_leaf` actuator,
 *   `tea_court_lantern_sign` oscillate, `pavilion_ridge_wind_finial` rotate without `amplitude`),
 *   proper 2-arg `_buildRoomKitBase(idArg, ctx)` LOD1 downsampling, reconciled 6-socket / 6-port
 *   union (`la20 + p4s2`) with `storageProfile` (`slots: 12`), and frozen 10-field `frontageSpec`
 *   on all 5 required sites (never attached onto `atomicSpec`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero `three`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_str_locust_shade_court';
export const entryId = id;

const VS = 1 / 16; // 0.0625m architectural craft grain
const DIM_X = 216; // 13.50m
const DIM_Y = 144; // 9.00m
const DIM_Z = 200; // 12.50m

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_GLAZE = 'glaze';
const MAT_SOIL = 'soil';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const GATE_NODE = 'locust_court_gate_leaf';
const SIGN_NODE = 'tea_court_lantern_sign';
const FINIAL_NODE = 'pavilion_ridge_wind_finial';

export const facadePlan = Object.freeze({
  a: 14,
  b: 202,
  c: 14,
  d: 186,
  grade: 6,
  plate: 68,
});

const DECK_Y = facadePlan.grade; // 6 -> 0.375m
const PERGOLA_TOP_Y = 66; // 4.125m
const TREE_CX = 108;
const TREE_CZ = 100;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Nominal occupied bounds: x = 4..211 (cx = 108), y = 0..135, z = 4..195 (cz = 100)
const NOM_CX = 108;
const NOM_CZ = 100;
const nomX = (gx) => r4((gx - NOM_CX) * VS);
const nomY = (gy) => r4(gy * VS);
const nomZ = (gz) => r4((gz - NOM_CZ) * VS);

const PAL = Object.freeze({
  bluestoneDark: 0x51565e,
  bluestoneMid: 0x717882,
  flagstoneWarm: 0x979082,
  flagstoneLight: 0xb3ac9c,
  blueBrick: 0x606974,
  limestoneQuoin: 0xc0b7a3,
  limestoneBright: 0xdcd4c2,
  mortarJoint: 0x686359,
  greyTileFlat: 0x454d57,
  greyTileDark: 0x333940,
  terracottaFlat: 0xb6573b,
  cedarDark: 0x4c301e,
  cedarWarm: 0x794e30,
  cedarLight: 0xa47348,
  barkDark: 0x3e2c20,
  barkMid: 0x584131,
  soilDark: 0x4a3a2b,
  leafDeep: 0x2c5731,
  leafMid: 0x3d743d,
  leafBright: 0x5c944b,
  leafSunlit: 0x78ad58,
  blossomCream: 0xeae4cd,
  celadon: 0x7aa79a,
  ironDark: 0x2a3036,
  bronze: 0xc89541,
  lanternGlow: 0xffe59c,
  stoveGlow: 0xff702b,
  awningLinen: 0xe8e0cc, // RGB <= 0xf0
  awningIndigo: 0x2b5073, // RGB <= 0xf0
  awningCrimson: 0x9c322e, // RGB <= 0xf0
});

function orthoPaint(kind, base, { plane = 'xy', step = 4, variance = 0.08, courseH = 8, blockW = 16 } = {}) {
  const fn = paint(kind, base, { plane, variance, courseH, blockW });
  if (plane === 'xy') {
    return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, z & ~3);
  }
  if (plane === 'zy') {
    return (x, y, z) => fn(x & ~3, Math.floor(y / step) * step, Math.floor(z / step) * step);
  }
  return (x, y, z) => fn(Math.floor(x / step) * step, y & ~3, Math.floor(z / step) * step);
}

function makePainters() {
  return {
    bluestoneDarkXZ: orthoPaint('ashlar', PAL.bluestoneDark, { plane: 'xz', step: 8, variance: 0.11, courseH: 16, blockW: 24 }),
    bluestoneDarkXY: orthoPaint('ashlar', PAL.bluestoneDark, { plane: 'xy', step: 6, variance: 0.11, courseH: 12, blockW: 20 }),
    bluestoneMidXZ: orthoPaint('ashlar', PAL.bluestoneMid, { plane: 'xz', step: 8, variance: 0.11, courseH: 16, blockW: 24 }),
    flagstoneWarmXZ: orthoPaint('ashlar', PAL.flagstoneWarm, { plane: 'xz', step: 6, variance: 0.12, courseH: 12, blockW: 18 }),
    flagstoneLightXZ: orthoPaint('ashlar', PAL.flagstoneLight, { plane: 'xz', step: 6, variance: 0.12, courseH: 12, blockW: 18 }),
    blueBrickXY: orthoPaint('ashlar', PAL.blueBrick, { plane: 'xy', step: 6, variance: 0.12, courseH: 10, blockW: 20 }),
    blueBrickZY: orthoPaint('ashlar', PAL.blueBrick, { plane: 'zy', step: 6, variance: 0.12, courseH: 10, blockW: 20 }),
    limestoneXY: orthoPaint('ashlar', PAL.limestoneQuoin, { plane: 'xy', step: 8, variance: 0.10, courseH: 12, blockW: 20 }),
    limestoneZY: orthoPaint('ashlar', PAL.limestoneQuoin, { plane: 'zy', step: 8, variance: 0.10, courseH: 12, blockW: 20 }),
    limestoneXZ: orthoPaint('ashlar', PAL.limestoneQuoin, { plane: 'xz', step: 8, variance: 0.10, courseH: 12, blockW: 20 }),
    limestoneBrightXZ: orthoPaint('ashlar', PAL.limestoneBright, { plane: 'xz', step: 8, variance: 0.10, courseH: 12, blockW: 20 }),
    greyTileXZ: orthoPaint('tile', PAL.greyTileFlat, { plane: 'xz', step: 6, variance: 0.11, courseH: 10, blockW: 16 }),
    greyTileDarkXZ: orthoPaint('tile', PAL.greyTileDark, { plane: 'xz', step: 6, variance: 0.11, courseH: 10, blockW: 16 }),
    terracottaXY: orthoPaint('tile', PAL.terracottaFlat, { plane: 'xy', step: 6, variance: 0.11, courseH: 10, blockW: 16 }),
    cedarDarkXY: orthoPaint('timber', PAL.cedarDark, { plane: 'xy', step: 12, variance: 0.11, courseH: 16, blockW: 28 }),
    cedarDarkZY: orthoPaint('timber', PAL.cedarDark, { plane: 'zy', step: 12, variance: 0.11, courseH: 16, blockW: 28 }),
    cedarWarmXY: orthoPaint('timber', PAL.cedarWarm, { plane: 'xy', step: 12, variance: 0.12, courseH: 16, blockW: 28 }),
    cedarWarmZY: orthoPaint('timber', PAL.cedarWarm, { plane: 'zy', step: 12, variance: 0.12, courseH: 16, blockW: 28 }),
    cedarLightXY: orthoPaint('timber', PAL.cedarLight, { plane: 'xy', step: 12, variance: 0.11, courseH: 16, blockW: 28 }),
    barkDark: orthoPaint('timber', PAL.barkDark, { plane: 'xy', step: 8, variance: 0.12, courseH: 14, blockW: 18 }),
    barkMid: orthoPaint('timber', PAL.barkMid, { plane: 'xy', step: 8, variance: 0.12, courseH: 14, blockW: 18 }),
    soilXZ: orthoPaint('ashlar', PAL.soilDark, { plane: 'xz', step: 8, variance: 0.12, courseH: 12, blockW: 16 }),
    leafDeep: PAL.leafDeep,
    leafMid: PAL.leafMid,
    leafBright: PAL.leafBright,
    leafSunlit: PAL.leafSunlit,
    blossom: PAL.blossomCream,
    celadonGlaze: orthoPaint('glaze', PAL.celadon, { plane: 'xy', step: 2, variance: 0.06 }),
    ironMetal: orthoPaint('metal', PAL.ironDark, { plane: 'xy', step: 2, variance: 0.07 }),
    bronzeMetal: orthoPaint('metal', PAL.bronze, { plane: 'xy', step: 2, variance: 0.08 }),
  };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = MAT_STONE) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, mat) => {
    raw(u0, v0, d0, u1, v1, d1, col, mat || defaultMat);
  };
}

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
    span: [maxVX - minVX + 1, maxVY - minVY + 1, maxVZ - minVZ + 1],
  };
}

function addCornerLanternPier(g, cx, cz, P, glassSpecs) {
  clampBox(g, cx - 5, DECK_Y + 1, cz - 5, cx + 5, 12, cz + 5, P.bluestoneDarkXY, MAT_STONE);
  clampBox(g, cx - 4, 13, cz - 4, cx + 4, 34, cz + 4, P.limestoneXY, MAT_ASHLAR);
  clampBox(g, cx - 5, 33, cz - 5, cx + 5, 36, cz + 5, P.limestoneBrightXZ, MAT_ASHLAR);
  clampBox(g, cx - 2, 37, cz - 2, cx + 2, 48, cz + 2, P.cedarDarkXY, MAT_TIMBER);
  clampBox(g, cx - 4, 48, cz - 4, cx + 4, 49, cz + 4, P.cedarWarmXY, MAT_TIMBER);
  // Open lantern chamber y = 50..58 with compact grounded central glowing core (cx-1..cx+1) leaving clean air for side glassPanes
  clampBox(g, cx - 1, 50, cz - 1, cx + 1, 57, cz + 1, PAL.lanternGlow, MAT_LAMP);
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      clampBox(g, cx + dx, 50, cz + dz, cx + dx, 58, cz + dz, P.cedarDarkXY, MAT_TIMBER);
    }
  }
  // Pyramidal grey-tile lantern cap & bronze finial
  clampBox(g, cx - 6, 59, cz - 6, cx + 6, 61, cz + 6, P.greyTileXZ, MAT_TILE);
  clampBox(g, cx - 4, 62, cz - 4, cx + 4, 63, cz + 4, P.greyTileDarkXZ, MAT_TILE);
  clampBox(g, cx - 2, 64, cz - 2, cx + 2, 65, cz + 2, P.greyTileXZ, MAT_TILE);
  clampBox(g, cx - 1, 66, cz - 1, cx + 1, 68, cz + 1, P.bronzeMetal, MAT_BRASS);

  // 4 zero-occlusion glass panes strictly inside y = 51..57, between corner posts at ±2.6 vox from core center
  const pw = r4(4 * VS);
  const ph = r4(6 * VS);
  glassSpecs.push(
    { x: cx + 0.5, y: 54.5, z: cz + 0.5 + 2.6, w: pw, h: ph, rotY: 0 },
    { x: cx + 0.5, y: 54.5, z: cz + 0.5 - 2.6, w: pw, h: ph, rotY: Math.PI },
    { x: cx + 0.5 + 2.6, y: 54.5, z: cz + 0.5, w: pw, h: ph, rotY: Math.PI * 0.5 },
    { x: cx + 0.5 - 2.6, y: 54.5, z: cz + 0.5, w: pw, h: ph, rotY: -Math.PI * 0.5 }
  );
}

function addArchedGateway(g, stamp, face, plane, uCenter, halfClearW, archSpring, P) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfClearW;
  const u1 = uCenter + halfClearW;
  const qCol = side ? P.limestoneZY : P.limestoneXY;

  steppedPier(stamp, {
    center: u0 - 4,
    base: DECK_Y,
    spring: 56,
    half: 4,
    stone: qCol,
    trim: P.limestoneBrightXZ,
  });
  steppedPier(stamp, {
    center: u1 + 4,
    base: DECK_Y,
    spring: 56,
    half: 4,
    stone: qCol,
    trim: P.limestoneBrightXZ,
  });

  const c0 = side ? [plane + sign * -8, DECK_Y + 1, u0] : [u0, DECK_Y + 1, plane + sign * -8];
  const c1 = side ? [plane + sign * 8, archSpring + halfClearW, u1] : [u1, archSpring + halfClearW, plane + sign * 8];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  archRing(stamp, {
    center: uCenter,
    spring: archSpring,
    radius: halfClearW,
    thickness: 4,
    depth: 5,
    stone: qCol,
    joint: PAL.mortarJoint,
    key: P.terracottaXY,
  });

  const topY = Math.max(54, archSpring + halfClearW + 3);
  stamp(u0 - 8, topY - 2, -4, u1 + 8, topY, 4, side ? P.cedarDarkZY : P.cedarDarkXY, MAT_TIMBER);
  stamp(uCenter - 9, topY - 4, 2, uCenter + 9, topY + 2, 5, side ? P.cedarDarkZY : P.cedarDarkXY, MAT_TIMBER);
  stamp(uCenter - 7, topY - 3, 5, uCenter + 7, topY + 1, 5, P.bronzeMetal, MAT_BRASS);
  for (let step = 0; step <= 6; step += 1) {
    const dSpan = Math.max(1, 7 - step);
    stamp(u0 - 10 + step, topY + 1 + step, -dSpan, u1 + 10 - step, topY + 1 + step, dSpan, step % 2 === 0 ? P.greyTileXZ : P.greyTileDarkXZ, MAT_TILE);
  }
  stamp(u0 - 4, topY + 8, -1, u1 + 4, topY + 9, 1, P.terracottaXY, MAT_TILE);
}

function addLatticeWallBay(g, stamp, face, plane, uCenter, halfW, P) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const qCol = side ? P.limestoneZY : P.limestoneXY;

  stamp(u0, DECK_Y + 1, 1, u1, 12, 3, P.bluestoneDarkXY, MAT_STONE);
  stamp(u0, 13, 1, u1, 14, 4, qCol, MAT_ASHLAR);
  stamp(u0, 29, 1, u1, 30, 4, P.limestoneBrightXZ, MAT_ASHLAR);
  stamp(u0 - 1, 31, -4, u1 + 1, 32, 4, P.greyTileXZ, MAT_TILE);
  stamp(u0, 33, -2, u1, 34, 2, P.greyTileDarkXZ, MAT_TILE);

  const lu0 = uCenter - Math.min(8, halfW - 3);
  const lu1 = uCenter + Math.min(8, halfW - 3);
  const c0 = side ? [plane + sign * -6, 16, lu0] : [lu0, 16, plane + sign * -6];
  const c1 = side ? [plane + sign * 3, 27, lu1] : [lu1, 27, plane + sign * 3];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );
  stamp(lu0 - 1, 15, -2, lu1 + 1, 16, 3, qCol, MAT_ASHLAR);
  stamp(lu0 - 1, 27, -2, lu1 + 1, 28, 3, qCol, MAT_ASHLAR);
  stamp(lu0 - 1, 16, -2, lu0, 27, 3, qCol, MAT_ASHLAR);
  stamp(lu1, 16, -2, lu1 + 1, 27, 3, qCol, MAT_ASHLAR);
  stamp(uCenter - 1, 16, -1, uCenter + 1, 27, 1, P.terracottaXY, MAT_TILE);
  stamp(lu0, 21, -1, lu1, 22, 1, P.terracottaXY, MAT_TILE);
  for (const du of [-5, 5]) {
    if (uCenter + du > lu0 + 1 && uCenter + du < lu1 - 1) {
      stamp(uCenter + du, 17, -1, uCenter + du, 26, 1, P.terracottaXY, MAT_TILE);
    }
  }
}

function addGoTableSet(g, cx, cz, P, withTeapot = false) {
  clampBox(g, cx - 3, DECK_Y + 1, cz - 3, cx + 3, DECK_Y + 3, cz + 3, P.bluestoneDarkXY, MAT_STONE);
  clampBox(g, cx - 2, DECK_Y + 4, cz - 2, cx + 2, DECK_Y + 11, cz + 2, P.limestoneXY, MAT_ASHLAR);
  clampBox(g, cx - 7, DECK_Y + 12, cz - 7, cx + 7, DECK_Y + 14, cz + 7, P.limestoneBrightXZ, MAT_ASHLAR);
  clampBox(g, cx - 4, DECK_Y + 15, cz - 4, cx + 4, DECK_Y + 15, cz + 4, P.cedarLightXY, MAT_TIMBER);
  clampBox(g, cx - 2, DECK_Y + 16, cz - 2, cx - 2, DECK_Y + 16, cz - 2, PAL.ironDark, MAT_IRON);
  clampBox(g, cx + 1, DECK_Y + 16, cz - 1, cx + 1, DECK_Y + 16, cz - 1, PAL.blossomCream, MAT_GLAZE);
  clampBox(g, cx - 1, DECK_Y + 16, cz + 2, cx - 1, DECK_Y + 16, cz + 2, PAL.ironDark, MAT_IRON);
  if (withTeapot) {
    clampBox(g, cx + 4, DECK_Y + 15, cz + 3, cx + 6, DECK_Y + 17, cz + 5, P.celadonGlaze, MAT_GLAZE);
    clampBox(g, cx + 5, DECK_Y + 18, cz + 4, cx + 5, DECK_Y + 18, cz + 4, P.bronzeMetal, MAT_BRASS);
  }
  for (const [dx, dz] of [[0, -12], [0, 12], [-12, 0], [12, 0]]) {
    clampBox(g, cx + dx - 3, DECK_Y + 1, cz + dz - 3, cx + dx + 3, DECK_Y + 8, cz + dz + 3, P.limestoneXY, MAT_ASHLAR);
    clampBox(g, cx + dx - 2, DECK_Y + 9, cz + dz - 2, cx + dx + 2, DECK_Y + 9, cz + dz + 2, P.limestoneBrightXZ, MAT_ASHLAR);
  }
}

function buildGateLeafGrid(P) {
  // Compact 16 x 28 x 3 carved cedar lattice courtyard gate leaf hinged on South gateway West jamb
  const sg = new VoxelCraftGrid(16, 28, 3, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 15, 2, 2, P.cedarDarkXY, MAT_TIMBER);
  sg.box(0, 25, 0, 15, 27, 2, P.cedarDarkXY, MAT_TIMBER);
  sg.box(0, 0, 0, 2, 27, 2, P.cedarDarkXY, MAT_TIMBER);
  sg.box(13, 0, 0, 15, 27, 2, P.cedarDarkXY, MAT_TIMBER);
  sg.box(0, 12, 0, 15, 14, 2, P.cedarWarmXY, MAT_TIMBER);
  for (let x = 5; x <= 11; x += 3) {
    sg.box(x, 3, 1, x, 24, 1, P.cedarLightXY, MAT_TIMBER);
  }
  sg.box(12, 13, 0, 14, 15, 2, P.bronzeMetal, MAT_BRASS);
  return sg;
}

function buildTeaSignGrid(P) {
  // Hanging carved cedar & brass tea-house signboard (14 x 12 x 3)
  const sg = new VoxelCraftGrid(14, 12, 3, { voxelSizeMeters: VS });
  sg.box(2, 9, 1, 2, 11, 1, P.ironMetal, MAT_IRON);
  sg.box(11, 9, 1, 11, 11, 1, P.ironMetal, MAT_IRON);
  sg.box(0, 0, 0, 13, 9, 2, P.cedarDarkXY, MAT_TIMBER);
  sg.box(2, 2, 0, 11, 7, 2, P.bronzeMetal, MAT_BRASS);
  return sg;
}

function buildRidgeFinialGrid(P) {
  // Sculpted bronze songbird wind-finial atop South gateway roof ridge (11 x 9 x 5)
  const sg = new VoxelCraftGrid(11, 9, 5, { voxelSizeMeters: VS });
  sg.box(5, 0, 2, 5, 8, 2, P.bronzeMetal, MAT_BRASS);
  sg.box(1, 5, 2, 9, 6, 2, P.bronzeMetal, MAT_BRASS);
  sg.box(7, 6, 2, 10, 8, 2, P.bronzeMetal, MAT_BRASS);
  sg.box(0, 4, 1, 2, 7, 3, P.ironMetal, MAT_FORGED);
  return sg;
}

function buildKineticSubmesh(nodeName, subGrid, voxelOffset, pivotGX, pivotGY, pivotGZ, occ, lodLevel, ctx) {
  ctx.inspectGrid?.(subGrid, nodeName, voxelOffset);
  const subOcc = measureOccupiedBounds(subGrid);
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, {
    lodLevel,
    groundOffsetY: 0,
  });
  const dx = (voxelOffset[0] + subOcc.cx - pivotGX) * VS;
  const dy = (voxelOffset[1] + subOcc.minVY - pivotGY) * VS;
  const dz = (voxelOffset[2] + subOcc.cz - pivotGZ) * VS;
  const buffers = (subHandle.object3D?.buffers || []).map((buf) => {
    const pos = new Float32Array(buf.positions);
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    return { ...buf, positions: pos };
  });
  const pivotWorld = Object.freeze([
    r4((pivotGX - occ.cx) * VS),
    r4((pivotGY - occ.minVY) * VS),
    r4((pivotGZ - occ.cz) * VS),
  ]);
  return {
    pivotWorld,
    node: {
      name: nodeName,
      position: [...pivotWorld],
      rotation: [0, 0, 0],
      buffers,
      children: [],
    },
  };
}

// Dry closed-shell stone tea-rinse basin in North-East courtyard edge (x = 144..160, z = 48..64, y = 7..17)
// Inner dry basin: x = 147..157 (0.6875m), y = 10..17 (0.4375m), z = 51..61 (0.6875m)
const RINSE_CX = nomX(152.5);
const RINSE_CZ = nomZ(56.5);
const RINSE_FLOOR_Y = nomY(10);
const RINSE_RIM_Y = nomY(17);
const RINSE_FILL_Y = nomY(15.5);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'locust_tea_rinse_basin',
    kind: 'tea_rinse_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 210,
    floorY: RINSE_FLOOR_Y,
    rimY: RINSE_RIM_Y,
    spillRimY: RINSE_RIM_Y,
    maxFillY: RINSE_FILL_Y,
    allowedKinds: Object.freeze(['water']),
    bounds: Object.freeze({
      min: Object.freeze({ x: nomX(147), y: RINSE_FLOOR_Y, z: nomZ(51) }),
      max: Object.freeze({ x: nomX(157), y: RINSE_RIM_Y, z: nomZ(61) }),
    }),
    ports: Object.freeze([
      Object.freeze({
        id: 'locust_tea_rinse_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: RINSE_CX, y: RINSE_RIM_Y, z: RINSE_CZ }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.28,
      }),
      Object.freeze({
        id: 'locust_tea_rinse_basin_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: RINSE_CX, y: r4(RINSE_RIM_Y + 0.14), z: nomZ(52) }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'locust_tea_rinse_basin_source',
    kind: 'spout_inlet',
    flowRateLs: 1.2,
    localPos: Object.freeze({ x: RINSE_CX, y: r4(RINSE_RIM_Y + 0.2), z: nomZ(52) }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.12,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([0]),
  storyHeightsMeters: Object.freeze([r3((PERGOLA_TOP_Y - DECK_Y) * VS)]),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'locust_tea_rinse_basin',
      kind: 'dry_stone_tea_rinse_basin',
      floorY: RINSE_FLOOR_Y,
      rimY: RINSE_RIM_Y,
      bakedWaterVoxels: 0,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_locust_tea_courtyard',
      name: '老槐树下青石纳凉中庭',
      floor: 1,
      floorYMeters: r3(DECK_Y * VS),
      boundsVoxels: Object.freeze({ x0: 44, x1: 172, y0: DECK_Y + 1, y1: 112, z0: 44, z1: 178 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'north_tea_pergola_gallery',
      name: '北侧茶摊木架长廊',
      floor: 1,
      floorYMeters: r3(DECK_Y * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 196, y0: DECK_Y + 1, y1: PERGOLA_TOP_Y - 4, z0: 18, z1: 44 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_chess_pergola_gallery',
      name: '西侧花格木廊歇席',
      floor: 1,
      floorYMeters: r3(DECK_Y * VS),
      boundsVoxels: Object.freeze({ x0: 18, x1: 44, y0: DECK_Y + 1, y1: PERGOLA_TOP_Y - 4, z0: 44, z1: 178 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_chess_pergola_gallery',
      name: '东侧花格木廊歇席',
      floor: 1,
      floorYMeters: r3(DECK_Y * VS),
      boundsVoxels: Object.freeze({ x0: 172, x1: 198, y0: DECK_Y + 1, y1: PERGOLA_TOP_Y - 4, z0: 44, z1: 178 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_main_arched_gateway',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VS),
      clearHeightMeters: r3(42 * VS),
      boundsVoxels: Object.freeze({ x0: 90, x1: 125, y0: DECK_Y + 1, y1: DECK_Y + 42, z0: 180, z1: 192 }),
    }),
    Object.freeze({
      id: 'north_rear_arched_gateway',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 94, x1: 121, y0: DECK_Y + 1, y1: DECK_Y + 38, z0: 10, z1: 20 }),
    }),
    Object.freeze({
      id: 'west_lane_arched_gateway',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 10, x1: 20, y0: DECK_Y + 1, y1: DECK_Y + 38, z0: 86, z1: 113 }),
    }),
    Object.freeze({
      id: 'east_lane_arched_gateway',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 196, x1: 206, y0: DECK_Y + 1, y1: DECK_Y + 38, z0: 86, z1: 113 }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    label: '纳凉坪南门花格木扉',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(90), nomY(DECK_Y + 1), nomZ(184)]),
    minAngle: 0,
    maxAngle: 1.5,
    speed: 2.0,
    phase: 0,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '老槐茶寮悬木招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([nomX(62), nomY(58), nomZ(40)]),
    amplitude: 0.14,
    speed: 1.35,
    phase: 0.4,
  }),
  Object.freeze({
    id: FINIAL_NODE,
    node: FINIAL_NODE,
    label: '茶棚脊顶铜雀风饰',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([nomX(TREE_CX + 0.5), nomY(64), nomZ(186.5)]),
    speed: 0.55,
    phase: 1.0,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_gate_socket',
    kind: 'door',
    label: '推开纳凉坪木栅门',
    part: GATE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 5.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 5.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 4.5 }) }),
  }),
  Object.freeze({
    id: 'tea_counter_socket',
    kind: 'counter',
    label: '茶棚讨碗粗茶',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(62), y: 0.375, z: nomZ(40) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(62), y: 1.0, z: nomZ(34) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(62), y: 0.375, z: nomZ(44) }) }),
  }),
  Object.freeze({
    id: 'tea_pantry_socket',
    kind: 'storage',
    label: '打开茶叶瓷罐储柜',
    approachLocal: Object.freeze({ position: Object.freeze({ x: nomX(34), y: 0.375, z: nomZ(38) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: nomX(34), y: 0.9, z: nomZ(30) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: nomX(34), y: 0.375, z: nomZ(42) }) }),
  }),
  Object.freeze({
    id: 'locust_bench_socket',
    kind: 'seat',
    label: '老槐树下石台纳凉',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 2.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.875, z: 1.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 2.4 }) }),
  }),
  Object.freeze({
    id: 'tea_rinse_socket',
    kind: 'water',
    label: '泉水石盆洗杯沏茶',
    approachLocal: Object.freeze({ position: Object.freeze({ x: RINSE_CX, y: 0.375, z: r4(RINSE_CZ + 0.85) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: RINSE_CX, y: RINSE_RIM_Y, z: RINSE_CZ }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: RINSE_CX, y: 0.375, z: r4(RINSE_CZ + 1.0) }) }),
  }),
  Object.freeze({
    id: 'locust_court_tea_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 4.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.375, z: 5.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  style: 'old_locust_shade_tea_court',
  storageProfile: Object.freeze({ kind: 'teahouse_pantry_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_courtyard_gate',
      kind: 'door',
      socket: 'south_gate_socket',
      node: GATE_NODE,
      at: Object.freeze([0, 1.1, 5.25]),
    }),
    Object.freeze({
      id: 'north_tea_counter',
      kind: 'counter',
      socket: 'tea_counter_socket',
      at: Object.freeze([nomX(62), 1.0, nomZ(34)]),
    }),
    Object.freeze({
      id: 'teahouse_pantry',
      kind: 'storage',
      socket: 'tea_pantry_socket',
      slots: 12,
      accepts: Object.freeze(['tea_leaf', 'ceramic_cup', 'dry_provision']),
      at: Object.freeze([nomX(34), 0.9, nomZ(30)]),
    }),
    Object.freeze({
      id: 'locust_shade_bench',
      kind: 'seat',
      socket: 'locust_bench_socket',
      at: Object.freeze([0, 0.875, 1.45]),
    }),
    Object.freeze({
      id: 'spring_rinse_basin',
      kind: 'water',
      socket: 'tea_rinse_socket',
      at: Object.freeze([RINSE_CX, RINSE_RIM_Y, RINSE_CZ]),
    }),
    Object.freeze({
      id: 'locust_court_tea_rest',
      kind: 'station',
      domain: 'rest',
      socket: 'locust_court_tea_station',
      at: Object.freeze([0, 0.375, 4.25]),
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: 13.0,
  depthM: 12.0,
  storeyHeightsM: Object.freeze([3.75]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', kind: 'open_courtyard_lane', flushOffsetM: -6.5 }),
    Object.freeze({ side: 'right', kind: 'open_courtyard_lane', flushOffsetM: 6.5 }),
    Object.freeze({ side: 'rear', kind: 'open_courtyard_lane', flushOffsetM: -6.0 }),
  ]),
  entranceSockets: Object.freeze(['south_gate_socket', 'locust_court_tea_station']),
  foundationFootprint: Object.freeze([
    Object.freeze([-6.5, -6.0]),
    Object.freeze([6.5, -6.0]),
    Object.freeze([6.5, 6.0]),
    Object.freeze([-6.5, 6.0]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'courtyard_plinth', materialKey: MAT_STONE, surfaceKit: 'bluestone_flagstone_paving' }),
    Object.freeze({ zone: 'perimeter_wall', materialKey: MAT_ASHLAR, surfaceKit: 'blue_brick_lattice_wall' }),
    Object.freeze({ zone: 'pergola_frame', materialKey: MAT_TIMBER, surfaceKit: 'carved_cedar_pergola' }),
    Object.freeze({ zone: 'gateway_cap', materialKey: MAT_TILE, surfaceKit: 'grey_clay_tile_coping' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_lantern_nw', kind: 'lantern', at: Object.freeze([nomX(16), nomY(54), nomZ(16)]) }),
    Object.freeze({ id: 'fix_lantern_ne', kind: 'lantern', at: Object.freeze([nomX(200), nomY(54), nomZ(16)]) }),
    Object.freeze({ id: 'fix_lantern_sw', kind: 'lantern', at: Object.freeze([nomX(16), nomY(54), nomZ(184)]) }),
    Object.freeze({ id: 'fix_lantern_se', kind: 'lantern', at: Object.freeze([nomX(200), nomY(54), nomZ(184)]) }),
  ]),
  awningClearanceM: 2.8125,
});

export const spec = Object.freeze({
  id: entryId,
  name: '老槐纳凉坪',
  nameZh: '老槐纳凉坪',
  nameEn: 'Old Locust Tree Shade Tea-Court',
  lore: '坊巷青石纳凉小坪，正中八角雕石树池托起枝干虬曲的百年老槐，四周绕以透花砖矮墙、四向石拱门楼、雕花木构凉廊、石棋桌凳与随风微拂的素麻遮阳布幔。',
  category: 'building',
  archetype: 'SettlementLayoutPlannerBase',
  baseClass: 'SettlementLayoutPlannerBase',
  polityId: 'kingdom_central_highway',
  stories: 1,
  footprintW: r3(208 * VS),
  footprintD: r3(192 * VS),
  wallHeightM: r3(PERGOLA_TOP_Y * VS),
  totalHeightM: r3(136 * VS),
  roofStyle: 'open_timber_pergola_and_tile_gateways',
  massingTopology: 'walled_shade_courtyard_with_central_locust_tree',
  signatureFeature: 'gnarled_old_locust_tree_octagonal_treewell_and_lattice_pergolas',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['street_scene', 'courtyard', 'tea_court', 'locust_tree', 'neighborhood_square']),
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,8.5,12],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0.375,0.625],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_locust_tea_courtyard","floorId":0,"kind":"courtyard","x":0,"z":0.625,"hx":4,"hz":4.1875,"floorY":0.375,"ceiling":6.5625},{"roomId":"north_tea_pergola_gallery","floorId":0,"kind":"gallery","x":0,"z":-4.25,"hx":5.5,"hz":0.8125,"floorY":0.375,"ceiling":3.5},{"roomId":"west_chess_pergola_gallery","floorId":0,"kind":"gallery","x":-4.8125,"z":0.625,"hx":0.8125,"hz":4.1875,"floorY":0.375,"ceiling":3.5},{"roomId":"east_chess_pergola_gallery","floorId":0,"kind":"gallery","x":4.8125,"z":0.625,"hx":0.8125,"hz":4.1875,"floorY":0.375,"ceiling":3.5}],"connectors":[{"id":"arch_north_gallery","kind":"door","from":"central_locust_tea_courtyard","to":"north_tea_pergola_gallery","points":[[0,0.375,-2.5],[0,0.375,-4.25]]},{"id":"arch_west_gallery","kind":"door","from":"central_locust_tea_courtyard","to":"west_chess_pergola_gallery","points":[[-3,0.375,0.625],[-4.8125,0.375,0.625]]},{"id":"arch_east_gallery","kind":"door","from":"central_locust_tea_courtyard","to":"east_chess_pergola_gallery","points":[[3,0.375,0.625],[4.8125,0.375,0.625]]}],"targets":[{"id":"courtyard_focus","kind":"room","at":[0,0.375,0.625]},{"id":"north_gallery_focus","kind":"room","at":[0,0.375,-4.25]},{"id":"west_gallery_focus","kind":"room","at":[-4.8125,0.375,0.625]},{"id":"east_gallery_focus","kind":"room","at":[4.8125,0.375,0.625]}],"parts":[{"id":"finish_trim","roomId":"central_locust_tea_courtyard"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_locust_tea_courtyard","floorId":0,"kind":"courtyard","x":0,"z":0.625,"hx":4,"hz":4.1875,"floorY":0.375,"ceiling":6.5625},{"roomId":"north_tea_pergola_gallery","floorId":0,"kind":"gallery","x":0,"z":-4.25,"hx":5.5,"hz":0.8125,"floorY":0.375,"ceiling":3.5},{"roomId":"west_chess_pergola_gallery","floorId":0,"kind":"gallery","x":4.8125,"z":0.625,"hx":0.8125,"hz":4.1875,"floorY":0.375,"ceiling":3.5},{"roomId":"east_chess_pergola_gallery","floorId":0,"kind":"gallery","x":-4.8125,"z":0.625,"hx":0.8125,"hz":4.1875,"floorY":0.375,"ceiling":3.5}],"connectors":[{"id":"arch_north_gallery_alt","kind":"door","from":"central_locust_tea_courtyard","to":"north_tea_pergola_gallery","points":[[0,0.375,-2.5],[0,0.375,-4.25]]},{"id":"arch_west_gallery_alt","kind":"door","from":"central_locust_tea_courtyard","to":"west_chess_pergola_gallery","points":[[3,0.375,0.625],[4.8125,0.375,0.625]]},{"id":"arch_east_gallery_alt","kind":"door","from":"central_locust_tea_courtyard","to":"east_chess_pergola_gallery","points":[[-3,0.375,0.625],[-4.8125,0.375,0.625]]}],"targets":[{"id":"courtyard_focus","kind":"room","at":[0,0.375,0.625]},{"id":"north_gallery_focus","kind":"room","at":[0,0.375,-4.25]},{"id":"west_gallery_focus","kind":"room","at":[4.8125,0.375,0.625]},{"id":"east_gallery_focus","kind":"room","at":[-4.8125,0.375,0.625]}],"parts":[{"id":"finish_trim","roomId":"central_locust_tea_courtyard"}]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const { a, b, c, d } = facadePlan;
  const P = makePainters();

  const clothSpecs = [];
  const glassSpecs = [];

  // =========================================================================
  // 1. GROUNDED STEPPED FLAGSTONE COURTYARD PLINTH (y = 0..6)
  // =========================================================================
  clampBox(g, 4, 0, 4, 211, 3, 195, P.bluestoneDarkXZ, MAT_STONE);
  clampBox(g, 8, 4, 8, 207, DECK_Y, 191, P.bluestoneMidXZ, MAT_STONE);
  for (let z = c + 4; z <= d - 4; z += 12) {
    for (let x = a + 4; x <= b - 4; x += 12) {
      const alt = ((Math.floor(x / 12) + Math.floor(z / 12)) % 2) === 0;
      clampBox(g, x, DECK_Y, z, Math.min(b - 4, x + 11), DECK_Y, Math.min(d - 4, z + 11), alt ? P.flagstoneWarmXZ : P.flagstoneLightXZ, MAT_ASHLAR);
    }
  }
  clampBox(g, TREE_CX - 14, DECK_Y, 8, TREE_CX + 14, DECK_Y, 191, P.limestoneXZ, MAT_ASHLAR);
  clampBox(g, 8, DECK_Y, TREE_CZ - 12, 207, DECK_Y, TREE_CZ + 12, P.limestoneXZ, MAT_ASHLAR);

  // =========================================================================
  // 2. LOW PERIMETER WALLS, OPENWORK LATTICE BAYS, ARCHED GATEWAYS & LANTERN PIERS
  // =========================================================================
  clampBox(g, a, DECK_Y + 1, c, b, 30, c + 4, P.blueBrickXY, MAT_STONE);
  clampBox(g, a, DECK_Y + 1, d - 4, b, 30, d, P.blueBrickXY, MAT_STONE);
  clampBox(g, a, DECK_Y + 1, c, a + 4, 30, d, P.blueBrickZY, MAT_STONE);
  clampBox(g, b - 4, DECK_Y + 1, c, b, 30, d, P.blueBrickZY, MAT_STONE);

  const fFront = semanticWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = semanticWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = semanticWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = semanticWallFrame(g, 'right', b, MAT_ASHLAR);

  for (const [stamp, face, plane, gateHalfW, gateSpring] of [
    [fFront, 'front', d, 18, 30],
    [fRear, 'rear', c, 14, 30],
  ]) {
    for (const px of [38, 64, 152, 178]) {
      steppedPier(stamp, { center: px, base: DECK_Y, spring: 32, half: 3, stone: P.limestoneXY, trim: P.limestoneBrightXZ });
    }
    for (const [bx, hw] of [[26, 8], [51, 9], [77, 8], [139, 8], [165, 9], [190, 8]]) {
      addLatticeWallBay(g, stamp, face, plane, bx, hw, P);
    }
    addArchedGateway(g, stamp, face, plane, TREE_CX, gateHalfW, gateSpring, P);
  }

  for (const [stamp, face, plane] of [
    [fLeft, 'left', a],
    [fRight, 'right', b],
  ]) {
    for (const pz of [38, 62, 138, 162]) {
      steppedPier(stamp, { center: pz, base: DECK_Y, spring: 32, half: 3, stone: P.limestoneZY, trim: P.limestoneBrightXZ });
    }
    for (const [bz, hw] of [[26, 8], [50, 8], [73, 7], [127, 7], [150, 8], [174, 8]]) {
      addLatticeWallBay(g, stamp, face, plane, bz, hw, P);
    }
    addArchedGateway(g, stamp, face, plane, TREE_CZ, 14, 30, P);
  }

  for (const [cx, cz] of [[a + 2, c + 2], [b - 2, c + 2], [a + 2, d - 2], [b - 2, d - 2]]) {
    addCornerLanternPier(g, cx, cz, P, glassSpecs);
  }

  // =========================================================================
  // 3. CARVED TIMBER PERGOLA COLONNADES & LATTICE SCREENS
  // =========================================================================
  for (const px of [24, 52, 80, 136, 164, 192]) {
    for (const pz of [20, 40]) {
      clampBox(g, px - 2, DECK_Y + 1, pz - 2, px + 2, 11, pz + 2, P.limestoneXY, MAT_ASHLAR);
      clampBox(g, px - 1, 12, pz - 1, px + 1, PERGOLA_TOP_Y - 4, pz + 1, P.cedarDarkXY, MAT_TIMBER);
      clampBox(g, px - 2, 56, pz - 2, px + 2, 58, pz + 2, P.cedarWarmXY, MAT_TIMBER);
    }
    clampBox(g, px - 1, 58, 18, px + 1, 61, 44, P.cedarDarkZY, MAT_TIMBER);
  }
  clampBox(g, 18, 60, 19, 198, 62, 21, P.cedarDarkXY, MAT_TIMBER);
  clampBox(g, 18, 60, 39, 198, 62, 41, P.cedarDarkXY, MAT_TIMBER);
  for (let rx = 20; rx <= 196; rx += 7) {
    if (rx > 90 && rx < 126) continue;
    clampBox(g, rx, 63, 16, rx + 2, 65, 44, P.cedarWarmZY, MAT_TIMBER);
  }
  for (const [sx0, sx1] of [[26, 80], [136, 190]]) {
    clampBox(g, sx0, 35, 16, sx1, 36, 17, P.cedarDarkXY, MAT_TIMBER);
    clampBox(g, sx0, 57, 16, sx1, 58, 17, P.cedarDarkXY, MAT_TIMBER);
    for (let x = sx0; x <= sx1; x += 6) {
      clampBox(g, x, 35, 16, x + 1, 58, 17, P.cedarWarmXY, MAT_TIMBER);
    }
    for (const ly of [42, 50]) {
      clampBox(g, sx0, ly, 16, sx1, ly + 1, 17, P.cedarLightXY, MAT_TIMBER);
    }
  }

  for (const [xOuter, xInner] of [[20, 40], [196, 176]]) {
    const xMin = Math.min(xOuter, xInner);
    const xMax = Math.max(xOuter, xInner);
    for (const pz of [52, 76, 124, 148, 172]) {
      for (const px of [xOuter, xInner]) {
        clampBox(g, px - 2, DECK_Y + 1, pz - 2, px + 2, 11, pz + 2, P.limestoneZY, MAT_ASHLAR);
        clampBox(g, px - 1, 12, pz - 1, px + 1, PERGOLA_TOP_Y - 4, pz + 1, P.cedarDarkZY, MAT_TIMBER);
      }
      clampBox(g, xMin - 2, 58, pz - 1, xMax + 2, 61, pz + 1, P.cedarDarkXY, MAT_TIMBER);
    }
    clampBox(g, xOuter - 1, 60, 42, xOuter + 1, 62, 178, P.cedarDarkZY, MAT_TIMBER);
    clampBox(g, xInner - 1, 60, 42, xInner + 1, 62, 178, P.cedarDarkZY, MAT_TIMBER);
    for (let rz = 46; rz <= 174; rz += 7) {
      if (rz > 82 && rz < 118) continue;
      clampBox(g, xMin - 3, 63, rz, xMax + 3, 65, rz + 2, P.cedarWarmXY, MAT_TIMBER);
    }
    const wallX = xOuter === 20 ? 16 : 200;
    for (const [sz0, sz1] of [[44, 78], [122, 172]]) {
      clampBox(g, wallX, 35, sz0, wallX + 1, 36, sz1, P.cedarDarkZY, MAT_TIMBER);
      clampBox(g, wallX, 57, sz0, wallX + 1, 58, sz1, P.cedarDarkZY, MAT_TIMBER);
      for (let z = sz0; z <= sz1; z += 6) {
        clampBox(g, wallX, 35, z, wallX + 1, 58, z + 1, P.cedarWarmZY, MAT_TIMBER);
      }
      for (const ly of [42, 50]) {
        clampBox(g, wallX, ly, sz0, wallX + 1, ly + 1, sz1, P.cedarLightXY, MAT_TIMBER);
      }
    }
  }

  for (const [sx0, sx1] of [[26, 80], [136, 190]]) {
    for (const px of [sx0 + 2, Math.round((sx0 + sx1) * 0.5), sx1 - 2]) {
      clampBox(g, px - 1, 32, d - 3, px + 1, 58, d - 1, P.cedarDarkXY, MAT_TIMBER);
      clampBox(g, px - 1, 12, d - 18, px + 1, 58, d - 16, P.cedarDarkXY, MAT_TIMBER);
      clampBox(g, px - 2, DECK_Y + 1, d - 19, px + 2, 11, d - 15, P.limestoneXY, MAT_ASHLAR);
      clampBox(g, px - 1, 58, d - 20, px + 1, 61, d + 1, P.cedarDarkZY, MAT_TIMBER);
    }
    clampBox(g, sx0, 60, d - 3, sx1, 62, d - 1, P.cedarDarkXY, MAT_TIMBER);
    clampBox(g, sx0, 60, d - 18, sx1, 62, d - 16, P.cedarDarkXY, MAT_TIMBER);
    for (let rx = sx0; rx <= sx1; rx += 7) {
      clampBox(g, rx, 63, d - 20, rx + 2, 65, d + 2, P.cedarWarmZY, MAT_TIMBER);
    }
    clampBox(g, sx0, 44, d - 2, sx1, 45, d - 1, P.cedarLightXY, MAT_TIMBER);
    for (let x = sx0; x <= sx1; x += 6) {
      clampBox(g, x, 44, d - 2, x + 1, 57, d - 1, P.cedarWarmXY, MAT_TIMBER);
    }
  }

  // =========================================================================
  // 4. CARVED OCTAGONAL STONE TREE-WELL PLANTER BENCH & GNARLED OLD LOCUST TREE
  // =========================================================================
  for (let dz = -26; dz <= 26; dz += 1) {
    for (let dx = -26; dx <= 26; dx += 1) {
      const octDist = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
      if (octDist <= 25.5 && octDist >= 17.5) {
        clampBox(g, TREE_CX + dx, DECK_Y + 1, TREE_CZ + dz, TREE_CX + dx, 13, TREE_CZ + dz, P.limestoneXY, MAT_ASHLAR);
        if (octDist <= 25.5 && octDist >= 16.5) {
          clampBox(g, TREE_CX + dx, 14, TREE_CZ + dz, TREE_CX + dx, 15, TREE_CZ + dz, P.limestoneBrightXZ, MAT_ASHLAR);
        }
      } else if (octDist < 17.5) {
        const moundH = 12 + Math.round(Math.max(0, 1 - octDist / 16) * 4);
        clampBox(g, TREE_CX + dx, DECK_Y + 1, TREE_CZ + dz, TREE_CX + dx, moundH, TREE_CZ + dz, P.soilXZ, MAT_SOIL);
      }
    }
  }

  // Gnarled Old Locust Tree Roots, Twisted Trunk & Five Sweeping Boughs (direct 5th-arg MAT_TIMBER)
  const roots = [
    [[TREE_CX - 12, 13, TREE_CZ - 8], [TREE_CX - 6, 19, TREE_CZ - 4], [TREE_CX - 2, 26, TREE_CZ - 1]],
    [[TREE_CX + 13, 13, TREE_CZ - 6], [TREE_CX + 6, 20, TREE_CZ - 2], [TREE_CX + 2, 27, TREE_CZ]],
    [[TREE_CX - 10, 13, TREE_CZ + 11], [TREE_CX - 5, 19, TREE_CZ + 5], [TREE_CX - 1, 26, TREE_CZ + 2]],
    [[TREE_CX + 11, 13, TREE_CZ + 10], [TREE_CX + 5, 20, TREE_CZ + 4], [TREE_CX + 2, 28, TREE_CZ + 1]],
  ];
  for (const pts of roots) {
    strand(g, pts, P.barkDark, 2.8, MAT_TIMBER);
  }
  strand(g, [
    [TREE_CX, 16, TREE_CZ],
    [TREE_CX - 3, 28, TREE_CZ + 2],
    [TREE_CX + 2, 42, TREE_CZ - 2],
    [TREE_CX - 1, 56, TREE_CZ + 1],
  ], P.barkDark, 6.2, MAT_TIMBER);
  strand(g, [
    [TREE_CX + 2, 18, TREE_CZ + 1],
    [TREE_CX - 1, 32, TREE_CZ + 3],
    [TREE_CX + 3, 48, TREE_CZ - 1],
  ], P.barkMid, 4.4, MAT_TIMBER);

  const boughs = [
    [[TREE_CX - 1, 52, TREE_CZ], [TREE_CX - 22, 68, TREE_CZ - 18], [TREE_CX - 44, 82, TREE_CZ - 32]],
    [[TREE_CX + 1, 54, TREE_CZ - 1], [TREE_CX + 24, 70, TREE_CZ - 20], [TREE_CX + 46, 86, TREE_CZ - 30]],
    [[TREE_CX - 2, 54, TREE_CZ + 2], [TREE_CX - 26, 70, TREE_CZ + 20], [TREE_CX - 48, 84, TREE_CZ + 34]],
    [[TREE_CX + 2, 55, TREE_CZ + 2], [TREE_CX + 24, 72, TREE_CZ + 22], [TREE_CX + 46, 86, TREE_CZ + 34]],
    [[TREE_CX, 56, TREE_CZ], [TREE_CX + 3, 80, TREE_CZ - 4], [TREE_CX - 2, 102, TREE_CZ + 3]],
  ];
  for (const pts of boughs) {
    strand(g, pts, P.barkDark, 3.2, MAT_TIMBER);
  }

  // Lush multi-tiered organic locust foliage canopy (`MAT_FOLIAGE`) with sunlit crown & drooping tendrils
  const canopyClusters = [
    [TREE_CX - 42, 86, TREE_CZ - 28, 20, 12, 18, P.leafDeep],
    [TREE_CX + 44, 88, TREE_CZ - 26, 20, 12, 18, P.leafDeep],
    [TREE_CX - 44, 88, TREE_CZ + 30, 21, 12, 18, P.leafDeep],
    [TREE_CX + 44, 90, TREE_CZ + 30, 21, 12, 18, P.leafDeep],
    [TREE_CX, 92, TREE_CZ - 38, 22, 13, 17, P.leafDeep],
    [TREE_CX, 92, TREE_CZ + 38, 22, 13, 17, P.leafDeep],
    [TREE_CX - 28, 100, TREE_CZ - 18, 22, 14, 20, P.leafMid],
    [TREE_CX + 28, 102, TREE_CZ - 16, 22, 14, 20, P.leafMid],
    [TREE_CX - 28, 102, TREE_CZ + 20, 22, 14, 20, P.leafMid],
    [TREE_CX + 28, 104, TREE_CZ + 20, 22, 14, 20, P.leafMid],
    [TREE_CX, 108, TREE_CZ, 28, 17, 26, P.leafMid],
    [TREE_CX - 16, 118, TREE_CZ - 10, 17, 12, 17, P.leafBright],
    [TREE_CX + 18, 119, TREE_CZ + 8, 17, 12, 17, P.leafBright],
    [TREE_CX, 123, TREE_CZ, 21, 12, 19, P.leafSunlit],
    [TREE_CX - 28, 110, TREE_CZ + 4, 11, 8, 11, 0x4e8541],
    [TREE_CX + 26, 112, TREE_CZ - 12, 11, 8, 11, 0x4e8541],
    [TREE_CX - 10, 94, TREE_CZ + 28, 12, 8, 11, 0x254b2a],
    [TREE_CX + 12, 94, TREE_CZ - 28, 12, 8, 11, 0x254b2a],
  ];
  for (const [cx, cy, cz, rx, ry, rz, col] of canopyClusters) {
    g.ellipsoid(cx, cy, cz, rx, ry, rz, col, MAT_FOLIAGE);
  }
  // Creamy-white locust flower blossom clusters blooming visibly on sunlit canopy lobes
  const blossoms = [
    [TREE_CX - 40, 96, TREE_CZ - 26, 6, 4, 6],
    [TREE_CX + 42, 98, TREE_CZ - 24, 6, 4, 6],
    [TREE_CX - 42, 98, TREE_CZ + 28, 6, 4, 6],
    [TREE_CX + 42, 100, TREE_CZ + 28, 6, 4, 6],
    [TREE_CX - 28, 112, TREE_CZ - 16, 6, 4, 6],
    [TREE_CX + 28, 114, TREE_CZ + 18, 6, 4, 6],
    [TREE_CX - 14, 129, TREE_CZ - 8, 6, 4, 6],
    [TREE_CX + 16, 130, TREE_CZ + 8, 6, 4, 6],
    [TREE_CX, 134, TREE_CZ, 6, 3, 6],
  ];
  for (const [bx, by, bz, rx, ry, rz] of blossoms) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, P.blossom, MAT_FOLIAGE);
  }

  // =========================================================================
  // 5. STONE GO TABLES, TEA-STALL COUNTER, PANTRY CHEST & DRY STONE TEA-RINSE BASIN
  // =========================================================================
  addGoTableSet(g, 64, 66, P, true);
  addGoTableSet(g, 152, 138, P, true);
  addGoTableSet(g, 64, 138, P, false);
  addGoTableSet(g, 152, 84, P, false);

  // North pergola tea-stall counter, pantry cabinet (12 slots) & glowing charcoal kettle stove
  clampBox(g, 46, DECK_Y + 1, 24, 78, DECK_Y + 13, 33, P.cedarWarmXY, MAT_TIMBER);
  clampBox(g, 45, DECK_Y + 14, 23, 79, DECK_Y + 15, 34, P.cedarDarkXY, MAT_TIMBER);
  clampBox(g, 28, DECK_Y + 1, 22, 42, DECK_Y + 14, 32, P.cedarDarkXY, MAT_TIMBER);
  clampBox(g, 28, DECK_Y + 7, 22, 42, DECK_Y + 8, 33, P.ironMetal, MAT_IRON);
  clampBox(g, 34, DECK_Y + 8, 32, 36, DECK_Y + 10, 33, P.bronzeMetal, MAT_BRASS);
  clampBox(g, 50, DECK_Y + 16, 26, 54, DECK_Y + 21, 30, P.celadonGlaze, MAT_GLAZE);
  clampBox(g, 57, DECK_Y + 16, 26, 61, DECK_Y + 20, 30, P.terracottaXY, MAT_TILE);
  clampBox(g, 66, DECK_Y + 16, 26, 72, DECK_Y + 19, 31, P.ironMetal, MAT_FORGED);
  clampBox(g, 67, DECK_Y + 17, 27, 71, DECK_Y + 18, 30, PAL.stoveGlow, MAT_LAMP);
  clampBox(g, 67, DECK_Y + 20, 27, 71, DECK_Y + 23, 30, P.bronzeMetal, MAT_BRASS);

  // DRY WATERTIGHT CLOSED-SHELL STONE TEA-RINSE BASIN (x = 144..160, z = 48..64, y = 7..17, ZERO STATIC WATER!)
  clampBox(g, 144, DECK_Y + 1, 48, 160, 16, 64, P.bluestoneDarkXY, MAT_STONE);
  clampBox(g, 143, 16, 47, 161, 17, 65, P.limestoneBrightXZ, MAT_ASHLAR);
  // Watertight dry inner cavity via clearBox (solid 3-vox bottom y = 7..9, 3-vox walls, dry air y = 10..17)
  g.clearBox(147, 10, 51, 157, 17, 61);
  // Carved stone spring-spout post with bronze nozzle feeding rinse basin from North rim
  clampBox(g, 150, DECK_Y + 1, 44, 154, 21, 48, P.limestoneXY, MAT_ASHLAR);
  clampBox(g, 151, 19, 48, 153, 20, 52, P.bronzeMetal, MAT_BRASS);

  // =========================================================================
  // 6. PERGOLA EAVE VALANCES (`kind: 'awning'`) & SOUTH GATEWAY BANNERS (`kind: 'bunting'`)
  // =========================================================================
  // Four crisp vertical shade valances hung from iron rods bolted under inner pergola beams
  // Width = 30 * VS = 1.875m -> t = ±0.4 lands at exact integer ±12 vox from center!
  const valW = 30 * VS;
  const valH = 8 * VS; // 0.50m
  const valRodY = 58;
  // North pergola valances (facing +Z into courtyard, rod at z = 41..42, outerZ = 42)
  for (const [vx, tint] of [[66, PAL.awningLinen], [150, PAL.awningIndigo]]) {
    clampBox(g, vx - 14, valRodY, 41, vx + 14, valRodY + 1, 42, P.ironMetal, MAT_IRON);
    clampBox(g, vx - 12, valRodY, 40, vx - 12, valRodY + 2, 42, P.ironMetal, MAT_IRON);
    clampBox(g, vx + 12, valRodY, 40, vx + 12, valRodY + 2, 42, P.ironMetal, MAT_IRON);
    for (const du of [-12, 0, 12]) {
      g.set(vx + du, valRodY, 42, PAL.bronze, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [vx + 0.5, valRodY - (valH * 0.5) / VS, 42 + 1.05],
      rotation: [0, 0, 0],
      size: [r4(valW), r4(valH)],
      tint,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.045,
    });
  }
  // West pergola valance (facing +X into courtyard, rod at x = 41..42, outerX = 42)
  {
    const vz = 148;
    clampBox(g, 41, valRodY, vz - 14, 42, valRodY + 1, vz + 14, P.ironMetal, MAT_IRON);
    clampBox(g, 40, valRodY, vz - 12, 42, valRodY + 2, vz - 12, P.ironMetal, MAT_IRON);
    clampBox(g, 40, valRodY, vz + 12, 42, valRodY + 2, vz + 12, P.ironMetal, MAT_IRON);
    for (const du of [-12, 0, 12]) {
      g.set(42, valRodY, vz + du, PAL.bronze, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [42 + 1.05, valRodY - (valH * 0.5) / VS, vz + 0.5],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r4(valW), r4(valH)],
      tint: PAL.awningLinen,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.045,
    });
  }
  // East pergola valance (facing -X into courtyard, rod at x = 174..175, outerX = 174)
  {
    const vz = 148;
    clampBox(g, 174, valRodY, vz - 14, 175, valRodY + 1, vz + 14, P.ironMetal, MAT_IRON);
    clampBox(g, 174, valRodY, vz - 12, 176, valRodY + 2, vz - 12, P.ironMetal, MAT_IRON);
    clampBox(g, 174, valRodY, vz + 12, 176, valRodY + 2, vz + 12, P.ironMetal, MAT_IRON);
    for (const du of [-12, 0, 12]) {
      g.set(174, valRodY, vz + du, PAL.bronze, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [174 + 0.05, valRodY - (valH * 0.5) / VS, vz + 0.5],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r4(valW), r4(valH)],
      tint: PAL.awningIndigo,
      pin: 'top',
      kind: 'awning',
      amplitude: 0.045,
    });
  }

  // Pair of crimson tea-court banners on iron crossbars projecting from the solid South gateway piers (x = 86 & 130)
  // Width = 10 * VS = 0.625m -> t = ±0.4 lands at exact integer ±4 vox from center!
  const banW = 10 * VS;
  const banH = 16 * VS; // 1.0m
  const banRodY = 48;
  const banOuterZ = d + 6;
  for (const bx of [86, 130]) {
    clampBox(g, bx - 5, banRodY, d + 5, bx + 5, banRodY + 1, banOuterZ, P.ironMetal, MAT_IRON);
    clampBox(g, bx - 4, banRodY, d + 2, bx - 4, banRodY + 1, banOuterZ, P.ironMetal, MAT_IRON);
    clampBox(g, bx + 4, banRodY, d + 2, bx + 4, banRodY + 1, banOuterZ, P.ironMetal, MAT_IRON);
    for (const du of [-4, 0, 4]) {
      g.set(bx + du, banRodY, banOuterZ, PAL.bronze, MAT_BRASS);
    }
    clothSpecs.push({
      pos: [bx + 0.5, banRodY - (banH * 0.5) / VS, banOuterZ + 1.05],
      rotation: [0, 0, 0],
      size: [r4(banW), r4(banH)],
      tint: PAL.awningCrimson,
      pin: 'top',
      kind: 'bunting',
      amplitude: 0.05,
    });
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes`, `clothParts`, & KINETICS
  // =========================================================================
  const occ = measureOccupiedBounds(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - occ.minVY) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cs.pos[0]), ly(cs.pos[1]), lz(cs.pos[2])]),
        rotation: Object.freeze(cs.rotation.map(r4)),
        size: Object.freeze([...cs.size]),
        tint: cs.tint,
        pin: cs.pin,
        kind: cs.kind,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.77),
      })
    )
  );

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([lx(gs.x), ly(gs.y), lz(gs.z)]),
        size: Object.freeze([gs.w, gs.h]),
        rotation: Object.freeze([0, r4(gs.rotY), 0]),
        tint: PAL.lanternGlow,
        emissive: true,
      })
    )
  );

  const gateBuilt = buildKineticSubmesh(
    GATE_NODE,
    buildGateLeafGrid(P),
    [90, DECK_Y + 1, 183],
    90.0,
    DECK_Y + 1,
    184.5,
    occ,
    lodLevel,
    ctx
  );
  const signBuilt = buildKineticSubmesh(
    SIGN_NODE,
    buildTeaSignGrid(P),
    [55, 47, 39],
    62.0,
    58.0,
    40.5,
    occ,
    lodLevel,
    ctx
  );
  const finialBuilt = buildKineticSubmesh(
    FINIAL_NODE,
    buildRidgeFinialGrid(P),
    [TREE_CX - 5, 64, d - 2],
    TREE_CX + 0.5,
    64.0,
    d + 0.5,
    occ,
    lodLevel,
    ctx
  );

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gateBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[1], pivot: signBuilt.pivotWorld }),
    Object.freeze({ ...kineticParts[2], pivot: finialBuilt.pivotWorld }),
  ]);

  const effectiveCtx = { ...ctx, lodLevel, inspectGrid: undefined };
  const h = finish(idArg || entryId, g, effectiveCtx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });

  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(gateBuilt.node, signBuilt.node, finialBuilt.node);
    h.object3D.getObjectByName = (name) => {
      if (!name) return null;
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
  }

  h.entryId = entryId;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = runtimeKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.glassPanes = glassPanes;
  h.paletteAccentHex = shadeColorHex(PAL.leafMid, 0.96);
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = 'enterable';
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.spec = spec;
    handle.moduleMeta = moduleMeta;
    handle.frontageSpec = frontageSpec;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
