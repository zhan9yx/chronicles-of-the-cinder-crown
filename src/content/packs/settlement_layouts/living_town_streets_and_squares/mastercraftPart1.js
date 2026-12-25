/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 01 (Carbon-04) — Part 1/2 Mastercraft Sculptures for
 * `pack_c8_living_town_streets_and_squares` (12 civic architectural structures + 2 small street props).
 *
 * Strict compliance:
 * - Zero top-level Three.js allocations, zero smooth primitives, zero emoji, zero spaced middle-dots
 * - Pure VoxelV3SurfaceCraft kernel (grid, paint, strand, drape, lathe, relief, windowBay, lockRoof, finish, upgrade)
 * - 12 unique civic architectural silhouettes (0.0625m pitch, >= 120x90x96, >= 24 tones, zero FLAT_PATCH > 1.5m)
 * - 2 fine micro-voxel street props (0.007m pitch, <= 1.20m max dimension, >= 16 tones, <= 3 DC)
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
import * as la21StrOpenSmithyShed from './la21_str_open_smithy_shed.js';
import * as la21StrFishmarketBoardwalk from './la21_str_fishmarket_boardwalk.js';
import * as la21StrCoachRelayPost from './la21_str_coach_relay_post.js';
import * as la21StrSpiceDriedfruitArcade from './la21_str_spice_driedfruit_arcade.js';
import * as la21StrLivestockTradePen from './la21_str_livestock_trade_pen.js';
import * as la21StrStoneArchSkybridge from './la21_str_stone_arch_skybridge.js';
import * as la20FountainPlaza from './la20_fountain_plaza.js';
import * as la20GateBulletinKiosk from './la20_gate_bulletin_kiosk.js';
import * as la20OpenTimberStage from './la20_open_timber_stage.js';
import * as la20BellDrumPlatform from './la20_bell_drum_platform.js';
import * as la20LocustShadeCourt from './la20_locust_shade_court.js';
import * as la20NightwatchBooth from './la20_nightwatch_booth.js';

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';
const MAT_WATER = 'water_glaze';

const bluestone = paint('ashlar', 0x67727e);
const darkGranite = paint('ashlar', 0x48505a);
const paleAshlar = paint('ashlar', 0xc2b8a6);
const warmSandstone = paint('ashlar', 0xc9a87c);
const redBrick = paint('ashlar', 0x994d38);
const blueBrick = paint('ashlar', 0x566473);
const limePlaster = paint('plaster', 0xe3d8c2);
const ochrePlaster = paint('plaster', 0xd6b78a);

const darkOak = paint('timber', 0x4c301e);
const camphorWood = paint('timber', 0x7d4e2d);
const pinePlank = paint('timber', 0xb27d4b);
const weatheredPine = paint('timber', 0x86674a);
const cutEndgrain = paint('endgrain', 0xca965c);
const bambooWicker = paint('thatch', 0xc8a358);
const goldenHay = paint('thatch', 0xd9ae47);

const greyTile = paint('tile', 0x455463);
const copperTile = paint('tile', 0x327364);
const terracottaTile = paint('tile', 0xa85538);

const wroughtIron = paint('metal', 0x353a45);
const giltBronze = paint('metal', 0xdba23b);
const agedCopper = paint('metal', 0x457d6e);
const brightSteel = paint('metal', 0x8d99a8);

const crimsonSilk = paint('silk', 0x9f2f2c);
const indigoCloth = paint('silk', 0x304a74);
const saffronCloth = paint('silk', 0xd28d32);
const creamCanvas = paint('silk', 0xe6dac2);
const jadeCloth = paint('silk', 0x2e6e5a);

const springWater = paint('glaze', 0x35ab9f);
const canalWater = paint('glaze', 0x276e6c);
const crushedIce = paint('glaze', 0xccecf0);

const deepFoliage = paint('scale', 0x356134);
const midFoliage = paint('scale', 0x4e8343);
const brightFoliage = paint('scale', 0x70a34e);

function cobblePaver(stoneA, stoneB, mortar, cellX = 8, cellZ = 6) {
  return (x, y, z) => {
    const row = Math.floor(z / cellZ);
    const shift = (row & 1) * Math.floor(cellX / 2);
    const lx = ((x + shift) % cellX + cellX) % cellX;
    const lz = ((z % cellZ) + cellZ) % cellZ;
    if (lx === 0 || lz === 0) return mortar(x, y, z);
    const checker = (Math.floor((x + shift) / cellX) + row) & 1;
    return checker === 0 ? stoneA(x, y, z) : stoneB(x, y, z);
  };
}

const townCobble = cobblePaver(bluestone, paleAshlar, darkGranite, 9, 7);
const warmPlazaStone = cobblePaver(warmSandstone, paleAshlar, bluestone, 10, 8);
const paddockEarth = cobblePaver(weatheredPine, warmSandstone, darkGranite, 8, 8);

/**
 * Grounded stepped masonry plaza plinth with perimeter drainage gutter, iron grates,
 * staggered flagstone deck at `y = deckY`, and stone entry steps.
 */
function buildPavedPlinth(g, x0, z0, x1, z1, deckY = 5, paver = townCobble) {
  g.box(x0, 0, z0, x1, 2, z1, paver);
  g.box(x0 + 2, 3, z0 + 2, x1 - 2, deckY, z1 - 2, bluestone);
  g.box(x0 + 6, deckY, z0 + 6, x1 - 6, deckY, z1 - 6, paver);

  // Recessed wet perimeter drainage gutter along inside of outer kerb
  for (const z of [z0 + 4, z1 - 4]) {
    g.box(x0 + 5, deckY - 1, z, x1 - 5, deckY - 1, z + 1, canalWater, MAT_WATER);
    g.clearBox(x0 + 5, deckY, z, x1 - 5, deckY, z + 1);
    for (let x = x0 + 16; x <= x1 - 20; x += 26) {
      g.box(x, deckY, z, x + 5, deckY, z + 1, wroughtIron, MAT_METAL);
    }
  }
  // Corner carved stone bollards & central stepped stone entry ramps
  for (const cx of [x0 + 2, x1 - 4]) {
    for (const cz of [z0 + 2, z1 - 4]) {
      g.box(cx, 3, cz, cx + 2, deckY + 4, cz + 2, paleAshlar);
      g.box(cx, deckY + 5, cz, cx + 2, deckY + 5, cz + 2, giltBronze, MAT_METAL);
    }
  }
  const mx = Math.floor((x0 + x1) / 2);
  g.box(mx - 14, 3, z1 - 1, mx + 14, 3, z1, paleAshlar);
  g.box(mx - 14, 3, z0, mx + 14, 3, z0 + 1, paleAshlar);
  g.box(mx - 12, deckY, z1 - 5, mx + 12, deckY, z1 - 2, paleAshlar);
  g.box(mx - 12, deckY, z0 + 2, mx + 12, deckY, z0 + 5, paleAshlar);
}

/**
 * Timber column on a turned bluestone base with 4-way diagonal corbel braces.
 */
function stampTimberColumn(g, cx, cz, yBase, yPlate, wood = darkOak, braceSpan = 8) {
  lathe(g, cx, cz, [[yBase, 4], [yBase + 2, 4], [yBase + 4, 3], [yBase + 6, 2.5]], paleAshlar);
  g.box(cx - 2, yBase + 6, cz - 2, cx + 2, yPlate, cz + 2, wood);
  g.box(cx - 3, yPlate - 3, cz - 3, cx + 3, yPlate, cz + 3, camphorWood);
  if (braceSpan > 0) {
    for (const s of [-1, 1]) {
      strand(g, [[cx + s * 2, yPlate - braceSpan - 2, cz], [cx + s * (braceSpan + 1), yPlate - 2, cz]], camphorWood, 1);
      strand(g, [[cx, yPlate - braceSpan - 2, cz + s * 2], [cx, yPlate - 2, cz + s * (braceSpan + 1)]], camphorWood, 1);
    }
  }
}

/**
 * Full 4-sided eave ring-beam + rafters + locked pitched/hipped roof so open pavilions
 * have 100% 6-connected eaves and zero EAVE_GAP.
 */
function stampPavilionRoof(g, { x0, x1, z0, z1, plate, rise, hip = true, kick = 6, sag = 0, cover = greyTile, over = 7 }) {
  for (const z of [z0, z1 - 3]) {
    g.box(x0, plate - 5, z, x1, plate, z + 3, darkOak);
  }
  for (const x of [x0, x1 - 3]) {
    g.box(x, plate - 5, z0, x + 3, plate, z1, darkOak);
  }
  for (let x = x0 + 4; x <= x1 - 5; x += 12) {
    g.box(x, plate - 3, z0 - over + 2, x + 2, plate - 1, z1 + over - 2, camphorWood);
  }
  for (let z = z0 + 4; z <= z1 - 5; z += 12) {
    g.box(x0 - over + 2, plate - 3, z, x1 + over - 2, plate - 1, z + 2, camphorWood);
  }
  lockRoof(g, { x0, x1, z0, z1, plate, rise, hip, kick, sag, cover, wall: ochrePlaster, over });
  const cz = Math.round((z0 + z1) / 2);
  const ridgeY = plate + 2 + rise;
  if (!hip) {
    g.box(x0 - over, ridgeY, cz - 1, x1 + over, ridgeY + 2, cz + 1, darkGranite);
    for (const rx of [x0 - over + 1, x1 + over - 1]) {
      lathe(g, rx, cz, [[ridgeY + 2, 2], [ridgeY + 5, 1]], giltBronze, MAT_METAL);
    }
  } else {
    const spanX = x1 - x0;
    const spanZ = z1 - z0;
    if (spanX >= spanZ) {
      const half = Math.max(4, Math.round((spanX - spanZ) * 0.42));
      const cx = Math.round((x0 + x1) / 2);
      g.box(cx - half, ridgeY - 1, cz - 1, cx + half, ridgeY + 2, cz + 1, darkGranite);
      for (const rx of [cx - half, cx + half]) {
        lathe(g, rx, cz, [[ridgeY + 2, 2.5], [ridgeY + 6, 1]], giltBronze, MAT_METAL);
      }
    }
  }
}

/**
 * Forged-iron gooseneck streetlamp with scroll bracket and glowing glass cage.
 */
function stampGooseneckLamp(g, x, yBase, z, dirX = 0, dirZ = 1, height = 52) {
  lathe(g, x, z, [[yBase, 3.5], [yBase + 4, 3], [yBase + 8, 2]], darkGranite);
  g.box(x - 1, yBase + 8, z - 1, x + 1, yBase + height - 6, z + 1, wroughtIron, MAT_METAL);
  const tipX = x + dirX * 8;
  const tipZ = z + dirZ * 8;
  strand(
    g,
    [
      [x, yBase + height - 10, z],
      [x + dirX * 4, yBase + height, z + dirZ * 4],
      [tipX, yBase + height - 2, tipZ],
      [tipX, yBase + height - 6, tipZ],
    ],
    wroughtIron,
    1,
    MAT_METAL
  );
  strand(
    g,
    [
      [x, yBase + height - 16, z],
      [x + dirX * 4, yBase + height - 10, z + dirZ * 4],
    ],
    giltBronze,
    0,
    MAT_METAL
  );
  g.box(tipX - 2, yBase + height - 7, tipZ - 2, tipX + 2, yBase + height - 5, tipZ + 2, agedCopper, MAT_METAL);
  g.box(tipX - 2, yBase + height - 13, tipZ - 2, tipX + 2, yBase + height - 8, tipZ + 2, 0xffca68, MAT_GLOW);
  g.box(tipX - 2, yBase + height - 14, tipZ - 2, tipX + 2, yBase + height - 14, tipZ + 2, wroughtIron, MAT_METAL);
}

function stampBenchX(g, x0, yBase, z0, len = 20) {
  g.box(x0 + 2, yBase, z0, x0 + 4, yBase + 6, z0 + 6, paleAshlar);
  g.box(x0 + len - 4, yBase, z0, x0 + len - 2, yBase + 6, z0 + 6, paleAshlar);
  g.box(x0, yBase + 6, z0 - 1, x0 + len, yBase + 8, z0 + 7, pinePlank);
}

function stampPlanterBox(g, cx, yBase, cz, half = 8) {
  g.box(cx - half, yBase, cz - half, cx + half, yBase + 7, cz + half, redBrick);
  g.box(cx - half - 1, yBase + 7, cz - half - 1, cx + half + 1, yBase + 8, cz + half + 1, paleAshlar);
  g.box(cx - half + 2, yBase + 8, cz - half + 2, cx + half - 2, yBase + 9, cz + half - 2, darkOak);
  g.ellipsoid(cx, yBase + 13, cz, half - 1, 5, half - 1, midFoliage);
  for (const [dx, dz, col] of [[-3, -2, 0xe2583e], [3, 2, 0xf4c84b], [-2, 4, 0xf4c84b], [4, -3, 0xe2583e]]) {
    g.ellipsoid(cx + dx, yBase + 16, cz + dz, 2, 2, 2, col);
  }
}

/* ============================================================================
 * W06 CARBON-08 (L055): Deep Slope Foundations, 4-Facade Relief, Cloth & Water
 * ========================================================================== */

function makeCalmStoneW06(hex) {
  const r0 = Math.min(248, ((hex >> 16) & 255) & 0xf8);
  const g0 = Math.min(248, ((hex >> 8) & 255) & 0xf8);
  const b0 = Math.min(248, (hex & 255) & 0xf8);
  const shades = [
    (r0 << 16) | (g0 << 8) | b0,
    ((r0 + 2) << 16) | ((g0 + 2) << 8) | (b0 + 2),
    ((r0 + 5) << 16) | ((g0 + 5) << 8) | (b0 + 5),
    ((r0 + 7) << 16) | ((g0 + 7) << 8) | (b0 + 7),
  ];
  return (x, y, z) => {
    const row = (y / 4) | 0;
    const col = ((x + z + (row & 1) * 4) / 8) | 0;
    return shades[(row + col * 3) & 3];
  };
}

const calmFootingGraniteW06 = makeCalmStoneW06(0x485058);
const calmFootingBluestoneW06 = makeCalmStoneW06(0x606870);
const calmQuoinAshlarW06 = makeCalmStoneW06(0xb8b0a0);
const calmMossFootW06 = makeCalmStoneW06(0x385838);

function computeOccupiedBoundsW06(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X, minY = Y, minZ = Z;
  let maxX = -1, maxY = -1, maxZ = -1;
  for (let y = 0; y < Y; y += 1) {
    for (let z = 0; z < Z; z += 1) {
      const base = (y * Z + z) * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[base + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function makeSlopeFoundationMetaW06(w, d, subM) {
  const hw = +(w * 0.5).toFixed(4);
  const hd = +(d * 0.5).toFixed(4);
  const ay = +(-subM).toFixed(4);
  return Object.freeze({
    skirtDepthMeters: +subM.toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: ay, z: -hd }),
      Object.freeze({ x: hw, y: ay, z: -hd }),
      Object.freeze({ x: -hw, y: ay, z: hd }),
      Object.freeze({ x: hw, y: ay, z: hd }),
    ]),
  });
}

function buildSubmergedPavedPlinthW06(g, x0, z0, x1, z1, subY, deckRelY = 5, paver = townCobble, opts = {}) {
  const deckY = subY + deckRelY;
  // Stepped deep granite & bluestone retaining foundation (y = 0 .. subY - 1)
  g.box(x0, 0, z0, x1, Math.min(5, subY - 1), z1, calmFootingGraniteW06);
  g.box(x0 + 1, Math.min(6, subY - 1), z0 + 1, x1 - 1, subY - 1, z1 - 1, calmFootingBluestoneW06);
  // Four-facade corner quoins & stepped batter buttresses down the submerged foundation
  for (const qx of [x0, x1 - 5]) {
    for (const qz of [z0, z1 - 5]) {
      g.box(qx, 0, qz, qx + 5, subY + 2, qz + 5, calmQuoinAshlarW06);
    }
  }
  for (let x = x0 + 22; x <= x1 - 26; x += 28) {
    g.box(x, 0, z0, x + 5, subY + 1, z0 + 3, calmQuoinAshlarW06);
    g.box(x, 0, z1 - 3, x + 5, subY + 1, z1, calmQuoinAshlarW06);
    g.box(x + 1, 0, z0, x + 4, 4, z0, calmMossFootW06);
    g.box(x + 1, 0, z1, x + 4, 4, z1, calmMossFootW06);
  }
  for (let z = z0 + 22; z <= z1 - 26; z += 28) {
    g.box(x0, 0, z, x0 + 3, subY + 1, z + 5, calmQuoinAshlarW06);
    g.box(x1 - 3, 0, z, x1, subY + 1, z + 5, calmQuoinAshlarW06);
    g.box(x0, 0, z + 1, x0, 4, z + 4, calmMossFootW06);
    g.box(x1, 0, z + 1, x1, 4, z + 4, calmMossFootW06);
  }

  // Above-grade stepped masonry kerb & flagstone plaza deck (y = subY .. deckY)
  g.box(x0, subY, z0, x1, subY + 2, z1, paver);
  g.box(x0 + 2, subY + 3, z0 + 2, x1 - 2, deckY, z1 - 2, bluestone);
  g.box(x0 + 6, deckY, z0 + 6, x1 - 6, deckY, z1 - 6, paver);

  for (const z of [z0 + 4, z1 - 4]) {
    if (opts.dryGutter) {
      g.box(x0 + 5, deckY - 1, z, x1 - 5, deckY - 1, z + 1, darkGranite);
    } else {
      g.box(x0 + 5, deckY - 1, z, x1 - 5, deckY - 1, z + 1, canalWater, MAT_WATER);
    }
    g.clearBox(x0 + 5, deckY, z, x1 - 5, deckY, z + 1);
    for (let x = x0 + 16; x <= x1 - 20; x += 26) {
      g.box(x, deckY, z, x + 5, deckY, z + 1, wroughtIron, MAT_METAL);
    }
  }
  for (const cx of [x0 + 2, x1 - 4]) {
    for (const cz of [z0 + 2, z1 - 4]) {
      g.box(cx, subY + 3, cz, cx + 2, deckY + 4, cz + 2, paleAshlar);
      g.box(cx, deckY + 5, cz, cx + 2, deckY + 5, cz + 2, giltBronze, MAT_METAL);
    }
  }
  const mx = Math.floor((x0 + x1) / 2);
  const rx0 = Math.max(x0 + 2, mx - 14);
  const rx1 = Math.min(x1 - 2, mx + 14);
  const ix0 = Math.max(x0 + 2, mx - 12);
  const ix1 = Math.min(x1 - 2, mx + 12);
  if (rx0 <= rx1) {
    g.box(rx0, subY + 3, z1 - 1, rx1, subY + 3, z1, paleAshlar);
    g.box(rx0, subY + 3, z0, rx1, subY + 3, z0 + 1, paleAshlar);
  }
  if (ix0 <= ix1 && z1 - z0 >= 14) {
    g.box(ix0, deckY, z1 - 5, ix1, deckY, z1 - 2, paleAshlar);
    g.box(ix0, deckY, z0 + 2, ix1, deckY, z0 + 5, paleAshlar);
  }
}

function stampDougongBracketClusterW06(g, cx, yTop, cz) {
  g.box(cx - 4, yTop - 2, cz - 2, cx + 4, yTop, cz + 2, camphorWood);
  g.box(cx - 2, yTop - 2, cz - 4, cx + 2, yTop, cz + 4, camphorWood);
  g.box(cx - 6, yTop - 1, cz - 1, cx + 6, yTop, cz + 1, darkOak);
  g.box(cx - 1, yTop - 1, cz - 6, cx + 1, yTop, cz + 6, darkOak);
}

function finishSubmergedW06(id, g, ctx, subY, { civicStructureMeta, cloth = null, water = null } = {}) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBoundsW06(g);
  const vs = g.voxelSizeMeters;
  const subM = +(subY * vs).toFixed(5);
  const w = +(occ.span[0] * vs).toFixed(5);
  const d = +(occ.span[2] * vs).toFixed(5);
  const lx = (gx) => +(((gx - occ.cx) * vs).toFixed(4));
  const ly = (gy) => +(((gy - subY) * vs).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * vs).toFixed(4));

  const foundationMeta = makeSlopeFoundationMetaW06(w, d, subM);

  const clothParts = cloth?.length
    ? Object.freeze(
        cloth.map((c, idx) =>
          Object.freeze({
            position: Object.freeze([lx(c.gx), ly(c.gy), lz(c.gz)]),
            ...(c.rot ? { rotation: Object.freeze([...c.rot]) } : {}),
            size: Object.freeze([...c.size]),
            tint: c.tint ?? 0x304a74,
            pin: c.pin ?? 'top',
            amplitude: c.amplitude ?? 0.10,
            phase: c.phase ?? +(idx * 0.71).toFixed(3),
          })
        )
      )
    : undefined;

  const waterFeatures = water?.length
    ? Object.freeze(
        water.map((wf, idx) =>
          Object.freeze({
            kind: wf.kind,
            position: Object.freeze([lx(wf.gx), ly(wf.gy), lz(wf.gz)]),
            ...(wf.rot ? { rotation: Object.freeze([...wf.rot]) } : {}),
            size: Object.freeze([...wf.size]),
            tint: wf.tint ?? 0x389fb0,
            amplitude: wf.amplitude ?? 0.06,
            phase: wf.phase ?? +(idx * 0.61).toFixed(3),
          })
        )
      )
    : undefined;

  const h = finish(id, g, ctx, {
    civicStructureMeta,
    foundationMeta,
    ...(clothParts ? { clothParts } : {}),
    ...(waterFeatures ? { waterFeatures } : {}),
  });

  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= subM;
    }
  }
  h.bounds.min.y = +(h.bounds.min.y - subM).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y - subM).toFixed(5);
  return h;
}

function turnProfileW11(g, x, z, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      g.ellipsoid(x, y, z, r, 0.5, r, color, mat);
    }
  }
}

function quantPaintW11(fn, q) {
  if (!q || q <= 1) return fn;
  return (x, y, z) => fn(Math.floor(x / q) * q, Math.floor(y / q) * q, Math.floor(z / q) * q);
}

function stampTimberColumnW11(g, cx, cz, yBase, yPlate, wood = darkOak, braceSpan = 8, q = 1) {
  const qAshlar = quantPaintW11(paleAshlar, q);
  const qWood = quantPaintW11(wood, q);
  const qCamphor = quantPaintW11(camphorWood, q);
  turnProfileW11(g, cx, cz, [[yBase, 4], [yBase + 2, 4], [yBase + 4, 3], [yBase + 6, 2.5]], qAshlar);
  g.box(cx - 2, yBase + 6, cz - 2, cx + 2, yPlate, cz + 2, qWood);
  g.box(cx - 3, yPlate - 3, cz - 3, cx + 3, yPlate, cz + 3, qCamphor);
  if (braceSpan > 0) {
    for (const s of [-1, 1]) {
      strand(g, [[cx + s * 2, yPlate - braceSpan - 2, cz], [cx + s * (braceSpan + 1), yPlate - 2, cz]], qCamphor, 1);
      strand(g, [[cx, yPlate - braceSpan - 2, cz + s * 2], [cx, yPlate - 2, cz + s * (braceSpan + 1)]], qCamphor, 1);
    }
  }
}

function stampPavilionRoofW11(g, { x0, x1, z0, z1, plate, rise, hip = true, kick = 6, sag = 0, cover = greyTile, over = 7, q = 1, lodLevel = 0 }) {
  const qOak = quantPaintW11(darkOak, Math.max(2, q));
  const qCamphor = quantPaintW11(camphorWood, Math.max(2, q));
  const qOchre = quantPaintW11(ochrePlaster, Math.max(2, q));
  const qGranite = quantPaintW11(darkGranite, Math.max(2, q));
  const qCover = quantPaintW11(cover, Math.max(2, q));
  const qBronze = quantPaintW11(giltBronze, Math.max(2, q));

  // Coffered timber ceiling & tie-beam plate sealing hidden attic underside faces
  g.box(x0, plate - 4, z0, x1, plate, z1, qOak);
  if (x1 - x0 > 10 && z1 - z0 > 10) {
    g.box(x0 + 4, plate - 2, z0 + 4, x1 - 4, plate, z1 - 4, qCamphor);
  }

  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const stepXZ = lodLevel >= 1 ? 4 : 2;
  const stepY = lodLevel >= 1 ? 4 : 2;
  function at(rx, rz) {
    const x = Math.floor(rx / stepXZ) * stepXZ;
    const z = Math.floor(rz / stepXZ) * stepXZ;
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    const raw = rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4) - sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v);
    return plate + 2 + Math.round(raw / stepY) * stepY;
  }

  for (let z = z0 - over; z <= z1 + over; z += stepXZ) {
    const zEnd = Math.min(z1 + over, z + stepXZ - 1);
    for (let x = x0 - over; x <= x1 + over; x += stepXZ) {
      const xEnd = Math.min(x1 + over, x + stepXZ - 1);
      const h = at(x, z);
      const inPlan = xEnd >= x0 && x <= x1 && zEnd >= z0 && z <= z1;
      if (inPlan) {
        const isWallEdge = x <= x0 + 3 || xEnd >= x1 - 3 || z <= z0 + 3 || zEnd >= z1 - 3;
        g.box(x, plate + 1, z, xEnd, Math.max(plate + 1, h - 2), zEnd, isWallEdge ? qOchre : qCamphor);
        g.box(x, Math.max(plate + 1, h - 2), z, xEnd, h, zEnd, qCover);
      } else {
        const low = Math.min(h - 2, at(x - stepXZ, z), at(x, z - stepXZ));
        g.box(x, low, z, xEnd, h, zEnd, qCover);
      }
    }
  }

  const czR = Math.round(cz);
  const ridgeY = plate + 2 + Math.round(rise / stepY) * stepY;
  if (!hip) {
    g.box(x0 - over, ridgeY, czR - 1, x1 + over, ridgeY + 2, czR + 1, qGranite);
    for (const rx of [x0 - over + 1, x1 + over - 1]) {
      g.box(rx - 1, ridgeY + 2, czR - 1, rx + 1, ridgeY + 5, czR + 1, qBronze, MAT_METAL);
    }
  } else {
    const spanX = x1 - x0;
    const spanZ = z1 - z0;
    if (spanX >= spanZ) {
      const half = Math.max(4, Math.round((spanX - spanZ) * 0.42));
      const cxR = Math.round(cx);
      g.box(cxR - half, ridgeY - 1, czR - 1, cxR + half, ridgeY + 2, czR + 1, qGranite);
      for (const rx of [cxR - half, cxR + half]) {
        g.box(rx - 1, ridgeY + 2, czR - 1, rx + 1, ridgeY + 6, czR + 1, qBronze, MAT_METAL);
      }
    }
  }
}

function stampLayeredFoliagePadW11(g, cx, cy, cz, rx, ry, rz, mat, stepXZ = 2, stepY = 2) {
  for (let dy = -ry; dy <= ry; dy += stepY) {
    const y0 = cy + dy;
    const y1 = Math.min(cy + ry, y0 + stepY - 1);
    const ty = (dy + 0.5) / (ry + 0.5);
    const remY = Math.max(0, 1 - ty * ty);
    if (remY <= 0.04) continue;
    const maxDz = Math.floor(rz * Math.sqrt(remY));
    for (let dz = -maxDz; dz <= maxDz; dz += stepXZ) {
      const z0 = cz + dz;
      const z1 = Math.min(cz + maxDz, z0 + stepXZ - 1);
      const tz = dz / (rz + 0.5);
      const remXZ = Math.max(0, remY - tz * tz);
      const maxDx = Math.floor(rx * Math.sqrt(remXZ));
      if (maxDx >= 1) {
        g.box(cx - maxDx, y0, z0, cx + maxDx, y1, z1, mat);
      }
    }
  }
}

/* ============================================================================
 * 1. c8_str_fountain_plaza — 石砌喷泉坪 (submerged -1.0625m + W waterFeatures)
 * ========================================================================== */
function buildFountainPlaza(id, ctx) {
  const subY = 17;
  const g = grid(172, 125, 172, 1 / 16);
  const deckY = subY + 5;
  buildSubmergedPavedPlinthW06(g, 2, 2, 169, 169, subY, 5, warmPlazaStone, { dryGutter: true });

  const cx = 86;
  const cz = 86;
  g.box(cx - 7, deckY, 10, cx + 7, deckY, 161, townCobble);
  g.box(10, deckY, cz - 7, 161, deckY, cz + 7, townCobble);
  for (let i = -46; i <= 46; i += 1) {
    for (let j = -46; j <= 46; j += 1) {
      const d = Math.hypot(i, j);
      if (d >= 41 && d <= 45) g.set(cx + i, deckY, cz + j, bluestone(cx + i, deckY, cz + j));
    }
  }

  // Dry recessed octagonal carved bluestone fountain basin (r = 30, zero static voxel water!)
  for (let i = -31; i <= 31; i += 1) {
    for (let j = -31; j <= 31; j += 1) {
      const oct = Math.max(Math.abs(i), Math.abs(j), Math.round((Math.abs(i) + Math.abs(j)) * 0.72));
      if (oct > 30) continue;
      if (oct >= 26) {
        g.box(cx + i, deckY + 1, cz + j, cx + i, deckY + 11, cz + j, paleAshlar);
        if (oct >= 28) g.set(cx + i, deckY + 12, cz + j, warmSandstone(cx + i, deckY + 12, cz + j));
      } else {
        const isRadialInlay = Math.abs(i) <= 1 || Math.abs(j) <= 1 || Math.abs(Math.abs(i) - Math.abs(j)) <= 1;
        g.box(cx + i, deckY + 1, cz + j, cx + i, deckY + 3, cz + j, isRadialInlay ? warmSandstone : darkGranite);
      }
    }
  }
  // 8 octagonal basin corner finials & 4 cardinal carved stone step-buttresses
  for (const [bx, bz] of [[29, 12], [29, -12], [-29, 12], [-29, -12], [12, 29], [-12, 29], [12, -29], [-12, -29]]) {
    g.box(cx + bx - 1, deckY + 1, cz + bz - 1, cx + bx + 1, deckY + 14, cz + bz + 1, warmSandstone);
  }

  // Central sculpted 3-tier fountain pedestal with dry recessed middle & upper bowls
  lathe(
    g,
    cx,
    cz,
    [
      [deckY + 4, 13],
      [deckY + 12, 11],
      [deckY + 20, 8],
      [deckY + 30, 9],
      [deckY + 34, 17],
      [deckY + 36, 17],
      [deckY + 42, 6],
      [deckY + 60, 5],
      [deckY + 64, 11],
      [deckY + 66, 11],
      [deckY + 71, 7],
      [deckY + 82, 4],
      [deckY + 91, 2.5],
    ],
    paleAshlar
  );
  // Raised dry stone rims around middle (r = 15..18, y = 37..40) & upper (r = 9..12, y = 66..69) bowls
  for (let i = -18; i <= 18; i += 1) {
    for (let j = -18; j <= 18; j += 1) {
      const r = Math.hypot(i, j);
      if (r >= 15 && r <= 18) {
        g.box(cx + i, deckY + 36, cz + j, cx + i, deckY + 40, cz + j, warmSandstone);
      }
      if (r >= 9.2 && r <= 12) {
        g.box(cx + i, deckY + 65, cz + j, cx + i, deckY + 69, cz + j, warmSandstone);
      }
    }
  }
  lathe(g, cx, cz, [[deckY + 91, 3.5], [deckY + 95, 2], [deckY + 99, 1]], giltBronze, MAT_METAL);

  // 4 cardinal bronze lion-head spouts (without static voxel water strands!)
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    g.box(cx + dx * 10 - 2, deckY + 22, cz + dz * 10 - 2, cx + dx * 10 + 2, deckY + 26, cz + dz * 10 + 2, giltBronze, MAT_METAL);
  }
  for (let k = 0; k < 16; k += 1) {
    const a0 = (k / 16) * Math.PI * 2;
    const a1 = ((k + 1) / 16) * Math.PI * 2;
    strand(
      g,
      [
        [cx + Math.cos(a0) * 6, deckY + 86 + Math.sin(a0) * 6, cz],
        [cx + Math.cos(a1) * 6, deckY + 86 + Math.sin(a1) * 6, cz],
      ],
      giltBronze,
      0,
      MAT_METAL
    );
  }

  for (const [px, pz] of [[22, 22], [150, 22], [22, 150], [156, 156]]) {
    stampPlanterBox(g, px, deckY + 1, pz, 8);
  }
  stampGooseneckLamp(g, 34, deckY + 1, 34, 1, 1, 56);
  stampGooseneckLamp(g, 138, deckY + 1, 34, -1, 1, 56);
  stampGooseneckLamp(g, 34, deckY + 1, 138, 1, -1, 56);
  stampGooseneckLamp(g, 154, deckY + 1, 108, -1, 0, 56);

  stampBenchX(g, 52, deckY + 1, 20, 24);
  stampBenchX(g, 96, deckY + 1, 20, 24);
  stampBenchX(g, 46, deckY + 1, 144, 24);

  // Dry wooden water-carrier buckets & bamboo pole resting beside basin
  for (const bx of [44, 58]) {
    lathe(g, bx, 126, [[deckY + 1, 3.5], [deckY + 8, 4.5], [deckY + 9, 4.5]], camphorWood);
    g.clearBox(bx - 2, deckY + 4, 124, bx + 2, deckY + 10, 128);
  }
  strand(g, [[42, deckY + 10, 126], [51, deckY + 11, 126], [60, deckY + 10, 126]], bambooWicker, 1);

  const water = [
    { kind: 'surface', gx: cx + 0.5, gy: deckY + 9.4, gz: cz + 0.5, size: [3.12, 3.12], tint: 0x389fb0, amplitude: 0.06 },
    { kind: 'surface', gx: cx + 0.5, gy: deckY + 38.6, gz: cz + 0.5, size: [1.72, 1.72], tint: 0x4fb3c4, amplitude: 0.05 },
    { kind: 'surface', gx: cx + 0.5, gy: deckY + 67.6, gz: cz + 0.5, size: [1.02, 1.02], tint: 0x68c6d6, amplitude: 0.04 },
    { kind: 'jet', gx: cx + 0.5, gy: deckY + 84, gz: cz + 0.5, size: [0.28, 1.35], tint: 0x9fe6f2, amplitude: 0.14 },
    { kind: 'cascade', gx: cx + 0.5, gy: deckY + 17, gz: cz + 16.5, rot: [0, 0, 0], size: [0.38, 0.96], tint: 0x7fd8e8, amplitude: 0.10 },
    { kind: 'cascade', gx: cx + 0.5, gy: deckY + 17, gz: cz - 15.5, rot: [0, Math.PI, 0], size: [0.38, 0.96], tint: 0x7fd8e8, amplitude: 0.10 },
    { kind: 'cascade', gx: cx + 16.5, gy: deckY + 17, gz: cz + 0.5, rot: [0, Math.PI * 0.5, 0], size: [0.38, 0.96], tint: 0x7fd8e8, amplitude: 0.10 },
    { kind: 'cascade', gx: cx - 15.5, gy: deckY + 17, gz: cz + 0.5, rot: [0, -Math.PI * 0.5, 0], size: [0.38, 0.96], tint: 0x7fd8e8, amplitude: 0.10 },
  ];

  return finishSubmergedW06(id, g, ctx, subY, {
    water,
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Town center octagonal carved stone fountain square with recessed dry stone basins, animated water surfaces and cascades, planters, and lamps',
      deck: { x0: 14, x1: 157, z0: 14, z1: 157, y: deckY },
      clearPassage: { x0: 120, x1: 145, y0: deckY + 1, y1: deckY + 40, z0: 118, z1: 143 },
      focalBox: { x0: 66, x1: 106, y0: deckY + 1, y1: deckY + 98, z0: 66, z1: 106 },
    },
  });
}

/* ============================================================================
 * 2. c8_str_gate_bulletin_kiosk — 镇口布告亭 (submerged -1.00m + 4-facade flying-eave relief)
 * ========================================================================== */
function buildGateBulletinKiosk(id, ctx) {
  const subY = 16;
  const g = grid(160, 138, 128, 1 / 16);
  const deckY = subY + 6;
  const plateY = subY + 64;
  buildSubmergedPavedPlinthW06(g, 4, 6, 155, 121, subY, 6, townCobble);

  // 8-column municipal timber kiosk frame with 4-way dougong bracket clusters
  const colsX = [24, 60, 99, 135];
  const colsZ = [26, 94];
  for (const cx of colsX) {
    for (const cz of colsZ) {
      stampTimberColumn(g, cx, cz, deckY + 1, plateY, darkOak, 8);
      stampDougongBracketClusterW06(g, cx, plateY - 1, cz);
    }
  }
  // Carved perimeter wooden balustrade benches with open lattice backrests along East & West facades
  for (const sx of [24, 135]) {
    g.box(sx - 2, deckY + 1, 28, sx + 2, deckY + 8, 92, pinePlank);
    g.box(sx + (sx < 80 ? -3 : 3), deckY + 8, 30, sx + (sx < 80 ? -2 : 2), deckY + 17, 90, camphorWood);
    for (let z = 34; z <= 84; z += 10) {
      g.clearBox(sx - 4, deckY + 10, z, sx + 4, deckY + 14, z + 5);
    }
  }
  // Four-facade carved openwork frieze beam & intermediate eave brackets (+Z, -Z, -X, +X)
  for (const zBeam of [26, 94]) {
    g.box(24, plateY - 8, zBeam - 1, 135, plateY - 6, zBeam + 1, camphorWood);
    for (let x = 32; x <= 128; x += 12) {
      g.box(x, plateY - 5, zBeam - 3, x + 2, plateY - 2, zBeam + 3, darkOak);
    }
  }
  for (const xBeam of [24, 135]) {
    g.box(xBeam - 1, plateY - 8, 26, xBeam + 1, plateY - 6, 94, camphorWood);
    for (let z = 34; z <= 86; z += 12) {
      g.box(xBeam - 3, plateY - 5, z, xBeam + 3, plateY - 2, z + 2, darkOak);
    }
  }

  // Twin double-sided proclamation notice walls (leaving central walkway x = 66..93 completely open!)
  for (const [wx0, wx1] of [[30, 62], [97, 129]]) {
    g.box(wx0, deckY + 1, 56, wx1, deckY + 11, 63, bluestone);
    g.box(wx0 + 1, deckY + 12, 58, wx1 - 1, subY + 56, 61, darkOak);
    for (const zFace of [57, 62]) {
      g.box(wx0 + 4, deckY + 17, zFace, wx0 + 15, subY + 50, zFace, creamCanvas);
      g.box(wx0 + 18, deckY + 20, zFace, wx1 - 4, subY + 48, zFace, ochrePlaster);
      g.box(wx0 + 5, subY + 47, zFace, wx0 + 14, subY + 50, zFace, crimsonSilk);
      g.box(wx0 + 12, deckY + 20, zFace, wx0 + 14, deckY + 22, zFace, crimsonSilk);
      relief(g, wx0 + 3, deckY + 15, zFace, 26, 36, camphorWood);
    }
    g.box(wx0 - 1, subY + 55, 56, wx1 + 1, subY + 58, 63, camphorWood);
  }

  // Scribe's desk & stool in NW bay, hanging bronze notice bell & pigeon coop stand in NE bay
  g.box(34, deckY + 1, 34, 54, deckY + 13, 45, camphorWood);
  g.box(32, deckY + 13, 32, 56, deckY + 15, 47, pinePlank);
  g.box(37, deckY + 16, 36, 47, deckY + 16, 43, creamCanvas);
  lathe(g, 51, 38, [[deckY + 16, 2], [deckY + 20, 1.2], [deckY + 23, 2.5]], 0xffca68, MAT_GLOW);

  g.box(114, subY + 52, 93, 116, subY + 60, 95, wroughtIron, MAT_METAL);
  lathe(g, 115, 94, [[subY + 43, 6], [subY + 46, 4.5], [subY + 51, 3.5], [subY + 53, 2]], giltBronze, MAT_METAL);

  g.box(141, deckY + 1, 36, 145, deckY + 26, 40, darkOak);
  g.box(136, deckY + 26, 31, 150, deckY + 40, 45, pinePlank);
  g.clearBox(139, deckY + 29, 44, 141, deckY + 34, 46);
  g.clearBox(145, deckY + 29, 44, 147, deckY + 34, 46);
  g.box(134, deckY + 40, 29, 152, deckY + 43, 47, copperTile);

  // 4-corner flying-eave hanging lanterns (North & South facades)
  for (const lx of [24, 135]) {
    for (const lz of [22, 98]) {
      g.box(lx - 1, subY + 52, lz, lx + 1, subY + 58, lz + 1, wroughtIron, MAT_METAL);
      g.box(lx - 2, subY + 46, lz - 1, lx + 2, subY + 51, lz + 2, 0xffc966, MAT_GLOW);
    }
  }

  // Sweeping verdigris-copper hip-and-gable pavilion roof with diagonal corner flying-eave cantilevers
  stampPavilionRoof(g, {
    x0: 20,
    x1: 139,
    z0: 22,
    z1: 98,
    plate: plateY,
    rise: 46,
    hip: true,
    kick: 7,
    cover: copperTile,
    over: 9,
  });
  for (const [cx, dx] of [[20, -1], [139, 1]]) {
    for (const [cz, dz] of [[22, -1], [98, 1]]) {
      strand(g, [[cx, plateY - 3, cz], [cx + dx * 9, plateY + 4, cz + dz * 9]], darkOak, 1);
    }
  }

  return finishSubmergedW06(id, g, ctx, subY, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Town-gate flying-eave copper-tiled municipal proclamation kiosk with four-facade dougong brackets, twin edict boards, scribe desk, and bell',
      deck: { x0: 16, x1: 143, z0: 18, z1: 111, y: deckY },
      clearPassage: { x0: 66, x1: 93, y0: deckY + 1, y1: deckY + 42, z0: 66, z1: 106 },
      canopyY: plateY - 2,
      focalBox: { x0: 30, x1: 62, y0: deckY + 1, y1: plateY - 2, z0: 56, z1: 63 },
    },
  });
}

/* ============================================================================
 * 3. c8_str_open_timber_stage - 露天木戏台 (submerged -1.125m + <=4 DC + 4-facade relief)
 * ========================================================================== */
function buildOpenTimberStage(id, ctx = {}) {
  const subY = 18;
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const g = grid(188, 154, 152, 1 / 16);
  const deckY = subY + 5;
  const plateY = subY + 82;

  const qWarmStone = quantPaintW11(warmPlazaStone, q);
  const qBlueBrick = quantPaintW11(blueBrick, q);
  const qCamphor = quantPaintW11(camphorWood, q);
  const qPine = quantPaintW11(pinePlank, q);
  const qOak = quantPaintW11(darkOak, q);
  const qAshlar = quantPaintW11(paleAshlar, q);
  const qPlaster = quantPaintW11(limePlaster, q);
  const qCrimson = quantPaintW11(crimsonSilk, q);
  const qSaffron = quantPaintW11(saffronCloth, q);
  const qJade = quantPaintW11(jadeCloth, q);
  const qBronze = quantPaintW11(giltBronze, q);

  buildSubmergedPavedPlinthW06(g, 4, 6, 183, 145, subY, 5, qWarmStone, { dryGutter: true });

  // Raised 3-foot camphor-wood opera stage plinth (z = 16..88, y = deckY+1..subY+19) with storage cubbies
  g.box(18, deckY + 1, 16, 169, subY + 16, 86, qBlueBrick);
  for (const cx of [38, 76, 112, 148]) {
    g.clearBox(cx - 8, deckY + 2, 83, cx + 8, subY + 13, 87);
    g.box(cx - 7, deckY + 2, 82, cx + 7, subY + 12, 84, qCamphor);
    g.box(cx - 1, subY + 8, 85, cx + 1, subY + 10, 85, qBronze, MAT_METAL);
  }
  // Overhanging stage timber deck & front carved bluestone steps
  g.box(15, subY + 17, 14, 172, subY + 19, 89, qPine);
  for (let z = 18; z <= 86; z += 10) {
    g.box(15, subY + 16, z, 172, subY + 16, z + 2, qOak);
  }
  for (let s = 0; s < 4; s += 1) {
    g.box(76, deckY + 1, 89, 111, deckY + 3 + s * 3, 93 + (3 - s) * 4, qAshlar);
  }

  // Carved perimeter stage balustrades (West, East, and front wings flanking stairs)
  const stampRailingX = (rx0, rx1, rz) => {
    g.box(rx0, subY + 28, rz, rx1, subY + 30, rz + 1, qCamphor);
    for (let x = rx0; x <= rx1; x += 6) {
      g.box(x, subY + 20, rz, x + 1, subY + 28, rz + 1, qOak);
    }
  };
  stampRailingX(17, 73, 87);
  stampRailingX(114, 170, 87);
  for (const rx of [17, 169]) {
    g.box(rx, subY + 28, 16, rx + 1, subY + 30, 88, qCamphor);
    for (let z = 18; z <= 86; z += 7) g.box(rx, subY + 20, z, rx + 1, subY + 28, z + 1, qOak);
  }

  // 5 grand stage columns with dougong bracket clusters + 4-facade rear ashlar pilasters
  for (const cx of [22, 94, 165]) {
    stampTimberColumnW11(g, cx, 20, subY + 20, plateY, darkOak, 9, q);
    stampDougongBracketClusterW06(g, cx, plateY - 1, 20);
  }
  for (const cx of [22, 165]) {
    stampTimberColumnW11(g, cx, 83, subY + 20, plateY, darkOak, 10, q);
    stampDougongBracketClusterW06(g, cx, plateY - 1, 83);
  }
  g.box(20, subY + 20, 18, 167, subY + 81, 22, qPlaster);
  for (const bx of [22, 94, 165]) {
    g.box(bx - 2, deckY + 1, 14, bx + 2, plateY, 18, qAshlar);
  }
  windowBay(g, 58, subY + 40, 18, qOak, 0x8b3128, -1);
  windowBay(g, 130, subY + 40, 18, qOak, 0x8b3128, -1);

  g.box(30, subY + 20, 35, 157, subY + 74, 38, qCamphor);
  for (const dx of [46, 141]) {
    g.clearBox(dx - 9, subY + 20, 34, dx + 9, subY + 57, 39);
    g.box(dx - 9, subY + 58, 35, dx + 9, subY + 59, 39, qOak);
    drape(
      g,
      16,
      18,
      (u, v) => [dx - 8 + u, subY + 58 - Math.round(v * 0.75), 38 + (v > 2 ? 1 : 0)],
      qCrimson
    );
  }
  g.box(62, subY + 26, 38, 125, subY + 68, 39, qSaffron);
  g.box(70, subY + 32, 39, 117, subY + 56, 39, qJade);
  relief(g, 63, subY + 27, 38, 60, 39, qBronze);

  drape(
    g,
    60,
    8,
    (u, v) => [26 + Math.round((u / 60) * 135), subY + 79 - v, 84 + Math.round(Math.sin((u / 10) * Math.PI) * 1)],
    qCrimson
  );

  // Opera drum stand, bronze gong rack & front palace lanterns on stage
  g.box(30, subY + 20, 56, 38, subY + 32, 64, qOak);
  turnProfileW11(g, 34, 60, [[subY + 32, 6], [subY + 37, 7], [subY + 41, 6]], qCrimson);
  turnProfileW11(g, 34, 60, [[subY + 41, 5.2], [subY + 42, 5.2]], creamCanvas);
  g.box(148, subY + 20, 56, 150, subY + 46, 68, qOak);
  g.ellipsoid(149, subY + 34, 62, 1.2, 6, 6, qBronze, MAT_METAL);

  for (const lx of [28, 159]) {
    g.box(lx - 1, subY + 68, 86, lx + 1, subY + 76, 88, wroughtIron, MAT_METAL);
    turnProfileW11(g, lx, 87, [[subY + 58, 3], [subY + 62, 5], [subY + 66, 5], [subY + 68, 3]], 0xff5a36, MAT_GLOW);
  }

  for (const fx of [22, 142]) {
    stampBenchX(g, fx, deckY + 1, 106, 22);
    stampBenchX(g, fx, deckY + 1, 124, 22);
  }

  stampPavilionRoofW11(g, {
    x0: 18,
    x1: 169,
    z0: 16,
    z1: 88,
    plate: plateY,
    rise: 44,
    hip: true,
    kick: 10,
    cover: greyTile,
    over: 8,
    q,
    lodLevel: ctx.lodLevel ?? 0,
  });

  return finishSubmergedW06(id, g, ctx, subY, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Elevated camphor-wood open folk-opera stage with deep stone foundation, painted screen wall, silk valances, drum and gong racks, and spectator forecourt',
      deck: { x0: 16, x1: 171, z0: 16, z1: 137, y: deckY },
      clearPassage: { x0: 74, x1: 113, y0: deckY + 1, y1: deckY + 42, z0: 108, z1: 135 },
      canopyY: subY + 80,
      focalBox: { x0: 20, x1: 167, y0: deckY + 1, y1: subY + 120, z0: 18, z1: 86 },
    },
  });
}

/* ============================================================================
 * 4. c8_str_bell_drum_platform — 钟鼓报时台 (submerged -1.00m + 4-facade stone buttresses)
 * ========================================================================== */
function buildBellDrumPlatform(id, ctx) {
  const subY = 16;
  const g = grid(152, 174, 140, 1 / 16);
  const deckY = subY + 5;
  const terraceY = subY + 56;
  const plateY = subY + 114;
  buildSubmergedPavedPlinthW06(g, 4, 4, 147, 135, subY, 5, townCobble);

  // Sumiru battered blue-brick fortress terrace (x = 18..125, z = 14..94, y = subY+6 .. terraceY)
  for (let yr = 6; yr <= 56; yr += 1) {
    const batter = Math.floor((yr - 6) / 14);
    const isWaist = (yr >= 12 && yr <= 14) || (yr >= 52 && yr <= 55);
    const mat = isWaist ? paleAshlar : blueBrick;
    const pad = isWaist ? Math.max(0, batter - 1) : batter;
    g.box(18 + pad, subY + yr, 14 + pad, 125 - pad, subY + yr, 94 - pad, mat);
  }

  // Four-facade battered stone buttress piers & carved Sumiru relief tablets (+Z, -Z, -X, +X)
  for (const bx of [17, 120]) {
    for (const bz of [13, 88]) {
      g.box(bx, subY + 6, bz, bx + 6, terraceY, bz + 6, bluestone);
      g.box(bx - 1, subY + 51, bz - 1, bx + 7, terraceY, bz + 7, paleAshlar);
    }
  }
  for (const px of [38, 101]) {
    for (let yr = 6; yr <= 52; yr += 1) {
      const step = Math.floor((yr - 6) / 16);
      g.box(px, subY + yr, 11 + step, px + 5, subY + yr, 15, paleAshlar);
      g.box(px, subY + yr, 93, px + 5, subY + yr, 97 - step, paleAshlar);
    }
    relief(g, px - 10, subY + 22, 14, 8, 22, warmSandstone);
    relief(g, px - 10, subY + 22, 94, 8, 22, warmSandstone);
  }
  for (const pz of [34, 68]) {
    for (let yr = 6; yr <= 52; yr += 1) {
      const step = Math.floor((yr - 6) / 16);
      g.box(14 + step, subY + yr, pz, 19, subY + yr, pz + 5, paleAshlar);
    }
    g.box(18, subY + 22, pz - 10, 19, subY + 42, pz - 2, warmSandstone);
  }
  // Four-facade stone dentil corbels under upper terrace cornice
  for (let x = 22; x <= 120; x += 6) {
    g.box(x, subY + 50, 13, x + 2, subY + 52, 15, paleAshlar);
    if (x < 56 || x > 87) g.box(x, subY + 50, 93, x + 2, subY + 52, 95, paleAshlar);
  }
  for (let z = 18; z <= 88; z += 6) {
    g.box(17, subY + 50, z, 19, subY + 52, z + 2, paleAshlar);
  }

  // Vaulted North-South central archway tunnel through terrace base (clearPassage!)
  for (let x = 58; x <= 85; x += 1) {
    const dx = Math.abs(x - 71.5);
    const archTop = subY + 36 + Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.75);
    g.clearBox(x, subY + 6, 10, x, archTop, 98);
    if (dx >= 12) {
      g.box(x, subY + 6, 13, x, archTop + 2, 16, paleAshlar);
      g.box(x, subY + 6, 91, x, archTop + 2, 94, paleAshlar);
    }
  }
  g.box(57, subY + 45, 92, 86, subY + 49, 95, paleAshlar);
  g.box(57, subY + 45, 13, 86, subY + 49, 16, paleAshlar);

  // Exterior East stone staircase ascending from South forecourt to upper platform
  for (let step = 0; step < 17; step += 1) {
    const sy = subY + 6 + step * 3;
    const sz1 = 96 - step * 4;
    const sz0 = Math.max(20, sz1 - 5);
    g.box(124, subY + 6, sz0, 141, sy, sz1, paleAshlar);
    g.box(140, sy + 1, sz0, 142, sy + 12, sz1, bluestone);
  }
  g.box(124, subY + 6, 18, 141, terraceY, 30, blueBrick);
  g.box(124, terraceY - 1, 18, 141, terraceY, 32, townCobble);
  // East stair flank buttresses
  for (const sz of [38, 66]) {
    g.box(141, subY + 6, sz, 144, subY + (sz === 38 ? 42 : 24), sz + 5, paleAshlar);
  }

  // Upper Sumiru terrace pavement & carved stone perimeter balustrade
  g.box(22, terraceY, 18, 121, terraceY, 90, warmPlazaStone);
  for (const z of [18, 90]) {
    g.box(22, terraceY + 10, z, 121, terraceY + 12, z + 1, paleAshlar);
    for (let x = 22; x <= 120; x += 7) g.box(x, terraceY + 1, z, x + 2, terraceY + 10, z + 1, bluestone);
  }
  g.box(22, terraceY + 10, 18, 23, terraceY + 12, 90, paleAshlar);
  for (let z = 18; z <= 90; z += 7) g.box(22, terraceY + 1, z, 23, terraceY + 10, z + 2, bluestone);
  g.box(120, terraceY + 10, 40, 121, terraceY + 12, 90, paleAshlar);
  for (let z = 40; z <= 90; z += 7) g.box(120, terraceY + 1, z, 121, terraceY + 10, z + 2, bluestone);

  // Upper double-eave belfry pavilion pillars on North half (South terrace p1 [26..116, 57..89] kept 100% clear!)
  for (const cx of [28, 72, 116]) {
    for (const cz of [24, 54]) {
      stampTimberColumn(g, cx, cz, terraceY + 1, plateY, darkOak, 7);
      stampDougongBracketClusterW06(g, cx, plateY - 1, cz);
    }
  }
  g.box(24, subY + 92, 20, 120, subY + 95, 58, darkOak);
  for (let i = 0; i < 6; i += 1) {
    g.box(22 - i, subY + 95 - Math.floor(i / 2), 18 - i, 122 + i, subY + 96 - Math.floor(i / 2), 60 + i, copperTile);
  }

  // West bay: heavy timber bell-yoke & cast-bronze Morning Bell
  g.box(34, subY + 102, 37, 66, subY + 106, 41, darkOak);
  lathe(
    g,
    50,
    39,
    [
      [subY + 78, 11],
      [subY + 81, 9.5],
      [subY + 89, 8],
      [subY + 96, 7],
      [subY + 99, 4],
      [subY + 102, 2.5],
    ],
    giltBronze,
    MAT_METAL
  );
  g.box(58, subY + 84, 38, 70, subY + 86, 40, camphorWood);
  strand(g, [[61, subY + 86, 39], [61, subY + 102, 39]], bambooWicker, 0);
  strand(g, [[67, subY + 86, 39], [67, subY + 102, 39]], bambooWicker, 0);

  // East bay: carved cradle & crimson-lacquered Oxhide Dusk Drum
  for (const sx of [86, 102]) {
    g.box(sx, terraceY + 1, 32, sx + 2, subY + 74, 46, darkOak);
  }
  for (let z = 32; z <= 46; z += 1) {
    const t = Math.abs(z - 39) / 7;
    const rad = Math.round(10 - t * 1.8);
    g.ellipsoid(95, subY + 78, z, rad, rad, 1, z === 32 || z === 46 ? creamCanvas : crimsonSilk);
  }
  g.box(93, subY + 89, 36, 97, subY + 91, 42, giltBronze, MAT_METAL);

  stampPavilionRoof(g, {
    x0: 26,
    x1: 118,
    z0: 22,
    z1: 56,
    plate: plateY,
    rise: 34,
    hip: true,
    kick: 2,
    cover: copperTile,
    over: 6,
  });

  stampGooseneckLamp(g, 26, deckY + 1, 116, 1, 0, 48);
  stampGooseneckLamp(g, 116, deckY + 1, 116, -1, 0, 48);

  return finishSubmergedW06(id, g, ctx, subY, {
    civicStructureMeta: {
      archetype: 'tower_belfry_scaffold',
      purpose: 'Two-level four-facade buttressed blue-brick Sumiru timekeeping terrace with vaulted archway, exterior stair, bronze morning bell, and dusk drum',
      platforms: [
        { x0: 20, x1: 122, z0: 98, z1: 130, y: deckY },
        { x0: 26, x1: 116, z0: 57, z1: 89, y: terraceY },
      ],
      clearPassage: { x0: 60, x1: 83, y0: deckY + 1, y1: subY + 42, z0: 20, z1: 90 },
    },
  });
}

/* ============================================================================
 * 5. c8_str_locust_shade_court - 老槐纳凉坪 (submerged -1.125m + <=225k/92k/[35k,4k])
 * ========================================================================== */
function buildLocustShadeCourt(id, ctx = {}) {
  const subY = 18;
  const q = ctx.lodLevel >= 1 ? 12 : 4;
  const g = grid(178, 162, 162, 1 / 16);
  const deckY = subY + 5;
  const plateY = subY + 56;

  const calmCobble = makeCalmStoneW06(0x687078);
  const qBlueBrick = makeCalmStoneW06(0x566473);
  const qTerracotta = quantPaintW11(terracottaTile, q);
  const qGreyTile = makeCalmStoneW06(0x455463);
  const qCamphor = quantPaintW11(camphorWood, q);
  const qPine = quantPaintW11(pinePlank, q);
  const qOak = makeCalmStoneW06(0x4c301e);
  const qBluestone = makeCalmStoneW06(0x67727e);
  const qAshlar = calmQuoinAshlarW06;
  const qWarmSand = makeCalmStoneW06(0xc8a878);
  const qDeepFol = makeCalmStoneW06(0x386038);
  const qMidFol = makeCalmStoneW06(0x4e8042);
  const qBrightFol = makeCalmStoneW06(0x6ca04c);
  const qJade = quantPaintW11(jadeCloth, q);

  buildSubmergedPavedPlinthW06(g, 4, 4, 173, 157, subY, 5, calmCobble, { dryGutter: true });

  // Blue-brick garden half-walls with grey-tile coping & 4-facade ashlar buttresses along North & East
  g.box(12, deckY + 1, 12, 165, deckY + 21, 16, qBlueBrick);
  g.box(161, deckY + 1, 12, 165, deckY + 21, 142, qBlueBrick);
  for (const bx of [12, 84, 160]) {
    g.box(bx, deckY + 1, 10, bx + 5, deckY + 22, 13, qAshlar);
  }
  for (const bz of [12, 84, 138]) {
    g.box(165, deckY + 1, bz, 168, deckY + 22, bz + 5, qAshlar);
  }
  for (const x of [38, 122]) {
    g.clearBox(x, deckY + 9, 11, x + 12, deckY + 17, 17);
  }
  for (const z of [48, 108]) {
    g.clearBox(160, deckY + 9, z, 166, deckY + 17, z + 12);
  }
  g.box(10, deckY + 21, 10, 167, deckY + 24, 18, qGreyTile);
  g.box(159, deckY + 21, 10, 167, deckY + 24, 144, qGreyTile);

  // West bamboo-and-tile open tea-peddler pergola (x = 16..56, z = 24..124)
  for (const cx of [18, 54]) {
    for (const cz of [26, 74, 122]) {
      stampTimberColumnW11(g, cx, cz, deckY + 1, plateY, camphorWood, 6, q);
    }
  }
  stampPavilionRoofW11(g, {
    x0: 16,
    x1: 56,
    z0: 24,
    z1: 124,
    plate: plateY,
    rise: 24,
    hip: false,
    kick: 4,
    cover: qGreyTile,
    over: 6,
    q,
    lodLevel: ctx.lodLevel ?? 0,
  });
  // Tea counter, clay charcoal stove, copper kettle & celadon tea jars inside pergola
  g.box(24, deckY + 1, 36, 48, deckY + 13, 52, qCamphor);
  g.box(22, deckY + 13, 34, 50, deckY + 15, 54, qPine);
  g.box(27, deckY + 1, 86, 37, deckY + 13, 96, qTerracotta);
  g.box(30, deckY + 4, 96, 34, deckY + 8, 98, 0xff6e24, MAT_GLOW);
  g.box(29, deckY + 13, 88, 35, deckY + 20, 94, agedCopper, MAT_METAL);
  for (const jx of [28, 38]) {
    g.box(jx - 2, deckY + 16, 42, jx + 2, deckY + 22, 46, qJade);
  }

  // Century-old gnarled locust tree at (114, 58) with stepped buttress trunk & 3-tier broad canopy dome
  const tx = 114;
  const tz = 58;
  g.box(tx - 15, deckY + 1, tz - 15, tx + 15, deckY + 5, tz + 15, qBluestone);
  g.box(tx - 11, deckY + 5, tz - 11, tx + 11, deckY + 13, tz + 11, qOak);
  g.box(tx - 7, deckY + 13, tz - 7, tx + 6, subY + 48, tz + 6, qOak);
  g.box(tx - 6, subY + 48, tz - 6, tx + 6, subY + 86, tz + 6, qOak);

  // Broad sweeping 6-connected main boughs & 3 cohesive terraced locust leaf crowns (full headroom >= y = subY+72)
  const boughs = [
    [[tx, subY + 70, tz], [88, subY + 88, 62], [28, 12, 32], qMidFol],
    [[tx, subY + 70, tz], [136, subY + 90, 68], [24, 12, 32], qMidFol],
    [[tx, subY + 72, tz], [112, subY + 96, 98], [28, 12, 24], qBrightFol],
    [[tx, subY + 74, tz], [112, subY + 112, 58], [38, 18, 36], qDeepFol],
  ];
  for (const [p0, pTip, radii, leafMat] of boughs) {
    const steps = 14;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const bx = Math.round(p0[0] + (pTip[0] - p0[0]) * t);
      const by = Math.round(p0[1] + (pTip[1] - p0[1]) * t);
      const bz = Math.round(p0[2] + (pTip[2] - p0[2]) * t);
      g.box(bx - 3, by - 3, bz - 3, bx + 3, by + 3, bz + 3, qOak);
    }
    stampLayeredFoliagePadW11(g, pTip[0], pTip[1] + 4, pTip[2], radii[0], radii[1], radii[2], leafMat, 12, 6);
  }
  // Hanging amber lantern on South locust bough
  g.box(88, subY + 72, 62, 89, subY + 84, 63, wroughtIron, MAT_METAL);
  g.box(86, subY + 66, 60, 91, subY + 71, 65, 0xffca66, MAT_GLOW);

  // Carved bluestone chess table & two drum stools under locust shade (keeping central clearPassage [64..94, 106..140] open!)
  for (const [cxT, czT] of [[128, 118]]) {
    g.box(cxT - 5, deckY + 1, czT - 5, cxT + 5, deckY + 12, czT + 5, qAshlar);
    g.box(cxT - 9, deckY + 12, czT - 9, cxT + 9, deckY + 15, czT + 9, qAshlar);
    g.box(cxT - 5, deckY + 15, czT - 5, cxT + 5, deckY + 15, czT + 5, qWarmSand);
    g.set(cxT - 2, deckY + 16, czT - 1, 0x22252a);
    g.set(cxT + 1, deckY + 16, czT + 2, 0xf5f5f0);
    for (const sx of [-14, 14]) {
      g.box(cxT + sx - 3, deckY + 1, czT - 3, cxT + sx + 3, deckY + 9, czT + 3, qBluestone);
    }
  }

  return finishSubmergedW06(id, g, ctx, subY, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Brick-walled neighborhood shade court with deep stone foundation, century-old gnarled locust tree canopy, open tea pergola, and carved stone chess table',
      deck: { x0: 14, x1: 163, z0: 14, z1: 147, y: deckY },
      clearPassage: { x0: 64, x1: 94, y0: deckY + 1, y1: deckY + 42, z0: 106, z1: 140 },
      canopyY: subY + 54,
      focalBox: { x0: 96, x1: 134, y0: deckY + 1, y1: subY + 130, z0: 40, z1: 78 },
    },
  });
}

/* ============================================================================
 * 6. c8_str_nightwatch_booth - 巡夜更夫亭 (submerged -1.00m + <=4 DC + 4-facade relief)
 * ========================================================================== */
function buildNightwatchBooth(id, ctx = {}) {
  const subY = 16;
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const g = grid(136, 134, 126, 1 / 16);
  const deckY = subY + 5;
  const plateY = subY + 58;

  const qCobble = quantPaintW11(townCobble, q);
  const qBluestone = quantPaintW11(bluestone, q);
  const qPlaster = quantPaintW11(limePlaster, q);
  const qOak = quantPaintW11(darkOak, q);
  const qCamphor = quantPaintW11(camphorWood, q);
  const qPine = quantPaintW11(pinePlank, q);
  const qRedBrick = quantPaintW11(redBrick, q);
  const qAshlar = quantPaintW11(paleAshlar, q);
  const qWicker = quantPaintW11(bambooWicker, q);
  const qBronze = quantPaintW11(giltBronze, q);

  buildSubmergedPavedPlinthW06(g, 4, 4, 131, 121, subY, 5, qCobble, { dryGutter: true });

  // Back windbreak L-shaped stone & half-timber shelter walls + 4-facade corner/rear ashlar pilasters
  g.box(18, deckY + 1, 18, 106, deckY + 18, 22, qBluestone);
  g.box(18, deckY + 19, 18, 106, plateY, 22, qPlaster);
  g.box(18, deckY + 1, 18, 22, deckY + 18, 96, qBluestone);
  g.box(18, deckY + 19, 18, 22, plateY, 96, qPlaster);
  for (const bx of [18, 102]) {
    g.box(bx, deckY + 1, 15, bx + 4, plateY, 18, qAshlar);
  }
  for (const bz of [18, 92]) {
    g.box(15, deckY + 1, bz, 18, plateY, bz + 4, qAshlar);
  }
  windowBay(g, 64, subY + 28, 18, qOak, 0x38576e, -1);
  windowBay(g, 18, subY + 28, 58, qOak, 0x38576e, -1);

  // Open South & East crossroad columns with dougong bracket clusters
  for (const [cx, cz, br] of [[104, 20, 7], [20, 94, 7], [104, 94, 8], [62, 94, 6]]) {
    stampTimberColumnW11(g, cx, cz, deckY + 1, plateY, darkOak, br, q);
    stampDougongBracketClusterW06(g, cx, plateY - 1, cz);
  }

  // NW interior corner red-brick foot-warming stove + glowing coal hearth + brick chimney piercing roof
  g.box(23, deckY + 1, 23, 44, subY + 34, 40, qRedBrick);
  g.clearBox(28, deckY + 3, 35, 39, subY + 18, 41);
  g.box(29, deckY + 3, 33, 38, deckY + 6, 38, 0xff6a1f, MAT_GLOW);
  g.box(22, subY + 34, 22, 45, subY + 36, 41, qAshlar);
  // Drying rack with pair of watchman leather boots & resting bench
  g.box(25, deckY + 1, 48, 37, deckY + 10, 82, qPine);
  g.box(46, deckY + 1, 26, 52, deckY + 9, 32, qOak);
  g.box(47, deckY + 9, 27, 49, deckY + 14, 30, qCamphor);
  g.box(50, deckY + 9, 27, 52, deckY + 14, 30, qCamphor);

  // Timber gong-and-bamboo-clapper rack at East shelter column
  g.box(94, deckY + 1, 30, 96, subY + 46, 32, qOak);
  g.box(94, deckY + 1, 48, 96, subY + 46, 50, qOak);
  g.box(94, subY + 44, 28, 96, subY + 47, 52, qCamphor);
  g.ellipsoid(95, subY + 34, 38, 1.2, 6, 6, qBronze, MAT_METAL);
  g.box(94, subY + 30, 46, 96, subY + 40, 47, qWicker);

  stampPavilionRoofW11(g, {
    x0: 18,
    x1: 106,
    z0: 18,
    z1: 96,
    plate: plateY,
    rise: 40,
    hip: true,
    kick: 6,
    cover: greyTile,
    over: 8,
    q,
    lodLevel: ctx.lodLevel ?? 0,
  });
  g.box(27, subY + 36, 26, 37, subY + 108, 36, qRedBrick);
  g.box(25, subY + 108, 24, 39, subY + 110, 38, qAshlar);
  turnProfileW11(g, 62, 57, [[subY + 98, 3], [subY + 106, 1.5], [subY + 114, 1]], qBronze, MAT_METAL);
  g.box(58, subY + 110, 57, 68, subY + 113, 57, wroughtIron, MAT_METAL);

  stampGooseneckLamp(g, 116, deckY + 1, 106, -1, 0, 62);

  return finishSubmergedW06(id, g, ctx, subY, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Street-corner half-timbered night-watchman shelter booth with deep stone foundation, foot-warming brick stove, brass watch-gong rack, and crossroad beacon post',
      deck: { x0: 14, x1: 121, z0: 14, z1: 111, y: deckY },
      clearPassage: { x0: 66, x1: 96, y0: deckY + 1, y1: deckY + 42, z0: 56, z1: 90 },
      canopyY: subY + 56,
      focalBox: { x0: 23, x1: 44, y0: deckY + 1, y1: subY + 110, z0: 23, z1: 40 },
    },
  });
}

/* ============================================================================
 * 7. c8_str_open_smithy_shed - 铁匠露天棚 (submerged -1.0625m + <=4 DC + 4-facade relief)
 * ========================================================================== */
function buildOpenSmithyShed(id, ctx = {}) {
  const subY = 17;
  const q = ctx.lodLevel >= 1 ? 6 : 2;
  const g = grid(168, 145, 136, 1 / 16);
  const deckY = subY + 5;
  const plateY = subY + 58;

  const qCobble = quantPaintW11(townCobble, q);
  const qBluestone = quantPaintW11(bluestone, q);
  const qAshlar = quantPaintW11(paleAshlar, q);
  const qGranite = quantPaintW11(darkGranite, q);
  const qRedBrick = quantPaintW11(redBrick, q);
  const qOak = quantPaintW11(darkOak, q);
  const qCamphor = quantPaintW11(camphorWood, q);
  const qPine = quantPaintW11(pinePlank, q);
  const qWeathered = quantPaintW11(weatheredPine, q);
  const qEndgrain = quantPaintW11(cutEndgrain, q);
  const qSaffron = quantPaintW11(saffronCloth, q);
  const qSpring = quantPaintW11(springWater, q);

  buildSubmergedPavedPlinthW06(g, 4, 4, 163, 131, subY, 5, qCobble, { dryGutter: true });

  // Heavy mortised oak smithy veranda columns & rear buttressed tool-store stone half-wall
  for (const cx of [20, 84, 148]) {
    stampTimberColumnW11(g, cx, 20, deckY + 1, plateY, darkOak, 8, q);
    stampTimberColumnW11(g, cx, 98, deckY + 1, plateY, darkOak, 8, q);
    stampDougongBracketClusterW06(g, cx, plateY - 1, 98);
  }
  g.box(18, deckY + 1, 18, 102, subY + 57, 22, qBluestone);
  for (const bx of [18, 82, 100]) {
    g.box(bx, deckY + 1, 15, bx + 4, subY + 57, 18, qAshlar);
  }
  windowBay(g, 52, subY + 28, 18, qOak, 0x5c3c28, -1);

  // Farm-tool display & repair rack along rear stone wall
  g.box(26, subY + 36, 23, 78, subY + 38, 24, qOak);
  for (let tx = 30; tx <= 74; tx += 9) {
    g.box(tx, subY + 20, 23, tx + 1, subY + 36, 24, qPine);
    g.box(tx - 2, subY + 18, 23, tx + 3, subY + 21, 25, brightSteel, MAT_METAL);
  }

  // Massive NE red-brick & ashlar blacksmith forge hearth + glowing coal bed + tall corbelled chimney
  g.box(104, deckY + 1, 22, 144, subY + 32, 56, qRedBrick);
  g.box(102, subY + 30, 20, 146, subY + 34, 58, qAshlar);
  g.clearBox(112, subY + 16, 32, 136, subY + 30, 58);
  g.box(114, subY + 16, 34, 134, subY + 19, 52, 0xff6418, MAT_GLOW);
  for (const ex of [118, 124, 130]) {
    g.ellipsoid(ex, subY + 20, 44, 3, 2, 3, 0xffbe3b, MAT_GLOW);
  }
  for (let yr = 35; yr <= 62; yr += 1) {
    const shrink = Math.floor((yr - 35) / 4);
    g.box(108 + shrink, subY + yr, 24, 140 - shrink, subY + yr, 52 - shrink, qRedBrick);
  }
  g.box(115, subY + 62, 24, 133, subY + 122, 42, qRedBrick);
  g.box(113, subY + 114, 22, 135, subY + 116, 44, qAshlar);
  g.box(112, subY + 121, 21, 136, subY + 124, 45, qGranite);
  g.clearBox(119, subY + 116, 28, 129, subY + 125, 38);

  // Twin-chambered wooden & leather bellows rig piped into west side of forge
  g.box(82, deckY + 1, 30, 100, subY + 18, 46, qOak);
  for (let x = 84; x <= 99; x += 1) {
    const h = 22 + Math.round(((x - 84) / 15) * 8);
    g.box(x, subY + 19, 32, x, subY + h, 44, qSaffron);
  }
  g.box(82, subY + 28, 31, 101, subY + 30, 45, qCamphor);
  g.box(99, subY + 21, 37, 105, subY + 24, 40, wroughtIron, MAT_METAL);

  // Forged-iron horned anvil on an iron-bound oak stump + oak slack-tub (matte water -> <= 4 DC!) + coal bin
  turnProfileW11(g, 114, 78, [[deckY + 1, 7], [deckY + 13, 6.5]], qEndgrain);
  g.box(107, deckY + 9, 71, 121, deckY + 10, 85, wroughtIron, MAT_METAL);
  g.box(109, deckY + 14, 74, 119, deckY + 18, 82, wroughtIron, MAT_METAL);
  g.box(104, deckY + 19, 73, 122, deckY + 23, 83, brightSteel, MAT_METAL);
  strand(g, [[122, deckY + 21, 78], [129, deckY + 21, 78]], brightSteel, 2, MAT_METAL);

  turnProfileW11(g, 138, 84, [[deckY + 1, 7], [deckY + 15, 8], [deckY + 16, 8]], qCamphor);
  turnProfileW11(g, 138, 84, [[deckY + 14, 6.2], [deckY + 15, 6.2]], qSpring);

  g.box(24, deckY + 1, 40, 42, deckY + 12, 58, qWeathered);
  g.box(26, deckY + 12, 42, 40, deckY + 14, 56, qGranite);

  stampPavilionRoofW11(g, {
    x0: 18,
    x1: 150,
    z0: 18,
    z1: 100,
    plate: plateY,
    rise: 36,
    hip: false,
    kick: 4,
    cover: greyTile,
    over: 8,
    q,
    lodLevel: ctx.lodLevel ?? 0,
  });

  return finishSubmergedW06(id, g, ctx, subY, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Open-veranda neighborhood blacksmith forge shed with deep stone foundation, tall brick chimney, bellows, horned anvil, slack tub, and agricultural tool rack',
      deck: { x0: 14, x1: 153, z0: 14, z1: 121, y: deckY },
      clearPassage: { x0: 48, x1: 78, y0: deckY + 1, y1: deckY + 42, z0: 64, z1: 108 },
      canopyY: subY + 56,
      focalBox: { x0: 104, x1: 144, y0: deckY + 1, y1: subY + 124, z0: 22, z1: 56 },
    },
  });
}

/* ============================================================================
 * 8. c8_str_fishmarket_boardwalk — 鱼市木栈桥 (submerged -1.125m + C clothParts)
 * ========================================================================== */
function buildFishmarketBoardwalk(id, ctx) {
  const subY = 18;
  const g = grid(184, 128, 122, 1 / 16);
  const deckY = subY + 35;
  const plateY = subY + 78;

  // Deep submerged canal bed & stone embankment footing (y = 0 .. subY + 2, minY = -1.125m <= -1.05m)
  g.box(2, 0, 2, 181, 6, 119, calmFootingGraniteW06);
  g.box(3, 7, 3, 180, subY + 2, 31, calmFootingBluestoneW06);
  g.box(4, 7, 31, 179, subY + 5, 117, canalWater, MAT_WATER);
  // Underwater stone pile shoes along canal bed
  for (const px of [12, 64, 118, 170]) {
    for (const pz of [36, 72, 106]) {
      g.box(px - 2, 0, pz - 2, px + 6, subY + 2, pz + 6, calmQuoinAshlarW06);
    }
  }

  // Four-facade dressed-ashlar canal embankment quay wall (z = 4..29, y = subY+3 .. deckY) with buttresses
  g.box(4, subY + 3, 4, 179, deckY - 1, 29, bluestone);
  g.box(4, deckY - 1, 4, 179, deckY, 30, townCobble);
  for (const bx of [8, 46, 80, 104, 138, 173]) {
    g.box(bx, 0, 2, bx + 5, deckY, 5, calmQuoinAshlarW06);
    g.box(bx, subY + 3, 28, bx + 5, deckY - 1, 31, paleAshlar);
  }
  for (const ex of [3, 178]) {
    g.box(ex, 0, 4, ex + 2, deckY, 29, calmQuoinAshlarW06);
  }
  g.box(4, subY + 10, 28, 179, subY + 13, 30, deepFoliage);
  for (const mx of [36, 92, 148]) {
    g.box(mx - 2, subY + 16, 29, mx + 2, subY + 22, 31, paleAshlar);
    g.box(mx - 1, subY + 17, 31, mx + 1, subY + 20, 32, wroughtIron, MAT_METAL);
  }
  g.clearBox(86, subY + 6, 24, 98, subY + 20, 31);
  for (let x = 87; x <= 97; x += 3) g.box(x, subY + 6, 28, x, subY + 19, 28, wroughtIron, MAT_METAL);

  // 4 heavy timber pile bents driven down into submerged canal footings (leaving underVoid [20..114, subY+7..subY+31, 38..102] >= 75% clear!)
  for (const px of [12, 64, 118, 170]) {
    for (const pz of [36, 72, 106]) {
      g.box(px, subY + 2, pz, px + 4, deckY - 2, pz + 4, darkOak);
    }
    g.box(px - 1, deckY - 6, 30, px + 5, deckY - 2, 111, darkOak);
    strand(g, [[px + 2, subY + 10, 38], [px + 2, deckY - 5, 70]], camphorWood, 1);
    strand(g, [[px + 2, subY + 10, 106], [px + 2, deckY - 5, 74]], camphorWood, 1);
  }

  // Grooved pine boardwalk deck (z = 31..111, y = deckY-2 .. deckY)
  g.box(8, deckY - 2, 31, 175, deckY, 111, pinePlank);
  for (let x = 12; x <= 172; x += 9) {
    g.box(x, deckY, 31, x, deckY, 111, weatheredPine);
  }
  // Four-facade boardwalk railings (South canal edge + East & West boardwalk returns)
  g.box(8, deckY + 11, 110, 175, deckY + 13, 111, camphorWood);
  for (let x = 10; x <= 174; x += 14) {
    g.box(x, deckY + 1, 110, x + 2, deckY + 13, 111, darkOak);
  }
  for (const rx of [8, 174]) {
    g.box(rx, deckY + 11, 64, rx + 1, deckY + 13, 111, camphorWood);
    for (let z = 66; z <= 108; z += 14) g.box(rx, deckY + 1, z, rx + 1, deckY + 13, z + 2, darkOak);
  }

  // High-clearance fishmarket timber canopy + wooden awning roller bars (zero perforated voxel cloth!)
  for (const cx of [14, 66, 118, 170]) {
    stampTimberColumn(g, cx, 66, deckY + 1, plateY, darkOak, 6);
    stampTimberColumn(g, cx, 106, deckY + 1, plateY - 4, darkOak, 6);
    stampDougongBracketClusterW06(g, cx, plateY - 1, 66);
  }
  stampPavilionRoof(g, {
    x0: 12,
    x1: 172,
    z0: 64,
    z1: 108,
    plate: plateY,
    rise: 24,
    hip: false,
    kick: 5,
    cover: copperTile,
    over: 6,
  });
  // Solid timber awning head-beams & side banner outriggers anchoring hole-free wind-reactive clothParts (C)
  g.box(14, plateY - 3, 62, 170, plateY - 2, 64, darkOak);
  g.box(9, plateY - 4, 65, 14, plateY - 3, 67, darkOak);
  g.box(170, plateY - 4, 65, 175, plateY - 3, 67, darkOak);

  // Crushed-ice wooden fish troughs, live fish tubs, filleting block & brass steelyard balance
  for (const [tx0, tx1] of [[22, 58], [74, 110]]) {
    g.box(tx0, deckY + 1, 74, tx1, deckY + 12, 94, camphorWood);
    g.box(tx0 + 2, deckY + 12, 76, tx1 - 2, deckY + 14, 92, crushedIce, MAT_WATER);
    for (let fx = tx0 + 6; fx <= tx1 - 6; fx += 7) {
      g.ellipsoid(fx, deckY + 15, 84, 2, 1.5, 5, fx % 2 === 0 ? brightSteel : 0xe07a5f, MAT_METAL);
    }
  }
  lathe(g, 132, 82, [[deckY + 1, 7], [deckY + 10, 8], [deckY + 11, 8]], pinePlank);
  lathe(g, 132, 82, [[deckY + 9, 6.2], [deckY + 10, 6.2]], springWater, MAT_WATER);
  g.box(146, deckY + 1, 76, 164, deckY + 13, 92, cutEndgrain);
  g.box(150, deckY + 14, 80, 158, deckY + 15, 88, crimsonSilk);

  strand(g, [[66, plateY - 2, 65], [66, plateY - 16, 65]], wroughtIron, 0, MAT_METAL);
  g.box(60, plateY - 17, 65, 72, plateY - 16, 65, giltBronze, MAT_METAL);
  lathe(g, 62, 65, [[plateY - 23, 3], [plateY - 22, 3]], giltBronze, MAT_METAL);
  stampGooseneckLamp(g, 16, deckY + 1, 18, 0, 1, 46);
  stampGooseneckLamp(g, 168, deckY + 1, 18, 0, 1, 46);

  const cloth = [
    { gx: 40.5, gy: plateY - 5, gz: 59.5, rot: [-1.05, 0, 0], size: [2.95, 0.92], tint: 0x304a74, pin: 'top', amplitude: 0.10 },
    { gx: 92.5, gy: plateY - 5, gz: 59.5, rot: [-1.05, 0, 0], size: [2.95, 0.92], tint: 0xd8ccb4, pin: 'top', amplitude: 0.10 },
    { gx: 144.5, gy: plateY - 5, gz: 59.5, rot: [-1.05, 0, 0], size: [2.95, 0.92], tint: 0x304a74, pin: 'top', amplitude: 0.10 },
    { gx: 10.5, gy: plateY - 16, gz: 66.5, rot: [0, Math.PI * 0.5, 0], size: [0.76, 1.55], tint: 0x2e6e5a, pin: 'top', amplitude: 0.12 },
    { gx: 173.5, gy: plateY - 16, gz: 66.5, rot: [0, -Math.PI * 0.5, 0], size: [0.76, 1.55], tint: 0x9f2f2c, pin: 'top', amplitude: 0.12 },
  ];

  return finishSubmergedW06(id, g, ctx, subY, {
    cloth,
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: 'Canal-side buttressed stone embankment and deep-pile pine fishmarket boardwalk with hole-free wind-reactive awnings and iced fish stalls',
      archRiseCells: 4,
      deck: { x0: 16, x1: 167, z0: 32, z1: 61, y: deckY },
      underVoid: { x0: 20, x1: 114, y0: subY + 7, y1: subY + 31, z0: 38, z1: 102 },
    },
  });
}

/* ============================================================================
 * 9. c8_str_coach_relay_post — 马车换乘驿 (submerged -1.125m + <=4 DC + 4-facade relief)
 * ========================================================================== */
function buildCoachRelayPost(id, ctx) {
  const subY = 18;
  const g = grid(196, 150, 146, 1 / 16);
  const deckY = subY + 5;
  const plateY = subY + 64;
  // dryGutter: true eliminates MAT_WATER so total draw calls drop from 5 -> 4 (0 P2 bloat!)
  buildSubmergedPavedPlinthW06(g, 4, 4, 191, 141, subY, 5, townCobble, { dryGutter: true });

  for (const rz of [96, 122]) {
    g.box(16, deckY, rz, 179, deckY, rz + 2, paleAshlar);
  }

  // North waiting hall & 4-facade buttressed rear stone/half-timber wall (x = 18..177, z = 16..80)
  g.box(18, deckY + 1, 16, 177, subY + 22, 21, bluestone);
  g.box(18, subY + 22, 16, 177, plateY, 21, limePlaster);
  g.box(17, subY + 21, 15, 178, subY + 23, 22, darkOak);
  // North (-Z) exterior ashlar buttress pilasters & timber wall studs
  for (const bx of [18, 68, 127, 173]) {
    g.box(bx - 2, deckY + 1, 13, bx + 3, plateY, 16, paleAshlar);
    g.box(bx - 3, deckY + 1, 12, bx + 4, deckY + 10, 16, bluestone);
  }
  for (const wx of [48, 98, 148]) {
    windowBay(g, wx, subY + 28, 16, darkOak, 0x35586e, -1);
  }
  for (const cx of [22, 68, 127, 173]) {
    stampTimberColumn(g, cx, 78, deckY + 1, plateY, darkOak, 9);
    stampTimberColumn(g, cx, 20, deckY + 1, plateY, darkOak, 6);
    stampDougongBracketClusterW06(g, cx, plateY - 1, 78);
  }
  // West (-X) & East (+X) end-facade horse-stall half-walls, diagonal stable struts & wheel-guard spurs
  for (const [ex, dir] of [[22, -1], [173, 1]]) {
    g.box(ex - 1, deckY + 1, 22, ex + 1, deckY + 12, 74, bluestone);
    g.box(ex - 1, deckY + 12, 22, ex + 1, deckY + 14, 74, camphorWood);
    for (const sz of [38, 58]) {
      g.box(ex - 1, deckY + 14, sz, ex + 1, plateY - 4, sz + 2, darkOak);
      strand(g, [[ex, plateY - 16, sz + 1], [ex, plateY - 3, sz + 12]], camphorWood, 1);
      strand(g, [[ex, plateY - 16, sz + 1], [ex, plateY - 3, sz - 10]], camphorWood, 1);
    }
    lathe(g, ex + dir * 4, 80, [[deckY + 1, 3.5], [deckY + 8, 2.5], [deckY + 10, 1.5]], paleAshlar);
  }

  // Waybill clerk counter, luggage trunks & waiting benches
  g.box(28, deckY + 1, 32, 64, deckY + 16, 46, camphorWood);
  g.box(26, deckY + 16, 30, 66, deckY + 18, 48, pinePlank);
  g.box(34, deckY + 19, 36, 48, deckY + 20, 43, creamCanvas);
  lathe(g, 58, 38, [[deckY + 19, 2], [deckY + 24, 2.5]], 0xffca68, MAT_GLOW);

  stampBenchX(g, 80, deckY + 1, 28, 34);
  stampBenchX(g, 132, deckY + 1, 28, 32);
  g.box(138, deckY + 1, 50, 156, deckY + 11, 62, camphorWood);
  g.box(141, deckY + 12, 52, 153, deckY + 19, 60, saffronCloth);
  g.box(138, deckY + 5, 50, 156, deckY + 6, 62, giltBronze, MAT_METAL);

  stampPavilionRoof(g, {
    x0: 18,
    x1: 177,
    z0: 16,
    z1: 80,
    plate: plateY,
    rise: 48,
    hip: true,
    kick: 7,
    cover: greyTile,
    over: 8,
  });
  // Central hay-loft dormer
  g.box(78, subY + 66, 44, 117, subY + 102, 76, ochrePlaster);
  g.clearBox(89, subY + 70, 72, 106, subY + 94, 78);
  g.box(89, subY + 70, 72, 106, subY + 82, 74, goldenHay);
  g.box(96, subY + 98, 66, 99, subY + 100, 86, darkOak);
  stampPavilionRoof(g, {
    x0: 76,
    x1: 119,
    z0: 42,
    z1: 78,
    plate: subY + 102,
    rise: 22,
    hip: false,
    kick: 4,
    cover: greyTile,
    over: 5,
  });

  // Projecting South Porte-Cochere carriage canopy (keeping clearPassage [74..121, deckY+1..subY+52, 82..116] 100% open!)
  stampTimberColumn(g, 66, 118, deckY + 1, subY + 58, darkOak, 7);
  stampTimberColumn(g, 129, 118, deckY + 1, subY + 58, darkOak, 7);
  stampDougongBracketClusterW06(g, 66, subY + 57, 118);
  stampDougongBracketClusterW06(g, 129, subY + 57, 118);
  stampPavilionRoof(g, {
    x0: 64,
    x1: 131,
    z0: 78,
    z1: 120,
    plate: subY + 58,
    rise: 24,
    hip: false,
    kick: 5,
    cover: copperTile,
    over: 6,
  });

  // West forecourt: carved bluestone horse-watering trough (opaque springWater channel 1 -> stays <= 4 draw calls!) + iron hitching rail
  g.box(18, deckY + 1, 98, 50, deckY + 11, 114, paleAshlar);
  g.clearBox(21, deckY + 6, 101, 47, deckY + 12, 111);
  g.box(21, deckY + 6, 101, 47, deckY + 8, 111, springWater);
  g.box(20, deckY + 1, 122, 22, deckY + 18, 124, darkOak);
  g.box(48, deckY + 1, 122, 50, deckY + 18, 124, darkOak);
  g.box(19, deckY + 15, 122, 51, deckY + 17, 124, wroughtIron, MAT_METAL);

  // East forecourt: 3-step cut-stone carriage mounting block & distance signpost lantern
  g.box(144, deckY + 1, 100, 168, deckY + 5, 116, bluestone);
  g.box(150, deckY + 6, 100, 168, deckY + 10, 116, paleAshlar);
  g.box(156, deckY + 11, 100, 168, deckY + 15, 116, warmSandstone);
  stampGooseneckLamp(g, 176, deckY + 1, 120, -1, 0, 56);

  return finishSubmergedW06(id, g, ctx, subY, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Town-gate four-facade buttressed coach relay waiting colonnade and porte-cochere with hay-loft dormer, horse trough, and stone mounting block',
      deck: { x0: 16, x1: 179, z0: 16, z1: 129, y: deckY },
      clearPassage: { x0: 74, x1: 121, y0: deckY + 1, y1: subY + 52, z0: 82, z1: 116 },
      canopyY: subY + 56,
      focalBox: { x0: 76, x1: 119, y0: deckY + 1, y1: subY + 126, z0: 42, z1: 78 },
    },
  });
}

/* ============================================================================
 * 10. c8_str_spice_driedfruit_arcade - 香料干果廊 (submerged -1.125m + 4-facade relief)
 * ========================================================================== */
function buildSpiceDriedfruitArcade(id, ctx = {}) {
  const subY = 18;
  const q = ctx.lodLevel >= 1 ? 6 : 3;
  const g = grid(174, 132, 132, 1 / 16);
  const deckY = subY + 5;
  const plateY = subY + 62;

  const qWarmPlaza = quantPaintW11(warmPlazaStone, q);
  const qWarmSand = quantPaintW11(warmSandstone, q);
  const qAshlar = quantPaintW11(paleAshlar, q);
  const qBluestone = quantPaintW11(bluestone, q);
  const qCamphor = quantPaintW11(camphorWood, q);
  const qPine = quantPaintW11(pinePlank, q);
  const qTerracotta = quantPaintW11(terracottaTile, q);
  const qSaffron = quantPaintW11(saffronCloth, q);
  const qCrimson = quantPaintW11(crimsonSilk, q);
  const qCream = quantPaintW11(creamCanvas, q);
  const qBrightFol = quantPaintW11(brightFoliage, q);
  const qHay = quantPaintW11(goldenHay, q);
  const qIndigo = quantPaintW11(indigoCloth, q);
  const qJade = quantPaintW11(jadeCloth, q);

  buildSubmergedPavedPlinthW06(g, 4, 4, 169, 127, subY, 5, qWarmPlaza, { dryGutter: true });

  // 3-Bay Carved Sandstone Vaulted Bazaar Arcade (x = 16..157, North arches z = 20..26, South arches z = 98..104)
  const pierXs = [16, 62, 110, 156];
  for (const zWall of [20, 98]) {
    g.box(16, subY + 48, zWall, 158, plateY, zWall + 5, qWarmSand);
    for (const px of pierXs) {
      g.box(px, deckY + 1, zWall - 1, px + 6, plateY, zWall + 6, qAshlar);
      g.box(px - 1, deckY + 1, zWall - 2, px + 7, deckY + 6, zWall + 7, qBluestone);
    }
    for (const [ax0, ax1] of [[23, 61], [69, 109], [117, 155]]) {
      const mid = (ax0 + ax1) / 2;
      const rad = (ax1 - ax0) / 2;
      for (let x = ax0; x <= ax1; x += 1) {
        const dx = Math.abs(x - mid);
        const rise = Math.round(Math.sqrt(Math.max(0, rad * rad - dx * dx)) * 0.72);
        const archY = subY + 36 + rise;
        g.box(x, Math.min(subY + 48, archY), zWall, x, subY + 48, zWall + 5, qWarmSand);
        g.clearBox(x, deckY + 1, zWall - 1, x, archY - 1, zWall + 6);
        g.box(x, archY, zWall - 1, x, archY + 2, zWall + 6, qAshlar);
      }
    }
  }
  // Transverse stone tie-arches & East/West 4-facade corner pilasters leaving wide central bazaar walkway [z = 48..77] open
  for (const xEnd of [16, 154]) {
    g.box(xEnd, subY + 48, 20, xEnd + 5, plateY, 103, qWarmSand);
    for (const pz of [22, 96]) {
      g.box(xEnd - 1, deckY + 1, pz, xEnd + 6, plateY, pz + 5, qAshlar);
    }
  }

  drape(
    g,
    64,
    12,
    (u, v) => [20 + Math.round((u / 64) * 134), subY + 54 - v, 104 + Math.round(v * 1.1)],
    (x) => (Math.floor(x / 9) % 2 === 0 ? qSaffron(x, subY + 50, 108) : qCrimson(x, subY + 50, 108))
  );

  stampPavilionRoofW11(g, {
    x0: 16,
    x1: 158,
    z0: 20,
    z1: 103,
    plate: plateY,
    rise: 42,
    hip: true,
    kick: 6,
    cover: terracottaTile,
    over: 8,
    q,
    lodLevel: ctx.lodLevel ?? 0,
  });

  const spiceColors = [qSaffron, qCrimson, qBrightFol, qHay, qIndigo, qJade];
  for (let bay = 0; bay < 6; bay += 1) {
    const bx0 = 26 + bay * 21;
    const bx1 = bx0 + 16;
    g.box(bx0, deckY + 1, 28, bx1, deckY + 12, 43, qCamphor);
    g.box(bx0 + 2, deckY + 12, 30, bx1 - 2, deckY + 15, 36, spiceColors[bay]);
    g.box(bx0 + 2, deckY + 11, 37, bx1 - 2, deckY + 13, 42, spiceColors[(bay + 2) % 6]);
    if (bay % 2 === 0) {
      turnProfileW11(g, bx0 + 5, 87, [[deckY + 1, 4], [deckY + 8, 5.5], [deckY + 13, 4.5], [deckY + 15, 5]], qCream);
      turnProfileW11(g, bx0 + 5, 87, [[deckY + 15, 3.8], [deckY + 16, 3.8]], spiceColors[(bay + 1) % 6]);
      turnProfileW11(g, bx0 + 13, 88, [[deckY + 1, 3], [deckY + 7, 4.5], [deckY + 12, 2], [deckY + 14, 3]], qTerracotta);
    } else {
      g.box(bx0, deckY + 1, 81, bx1, deckY + 11, 94, qPine);
      g.box(bx0 + 2, deckY + 11, 83, bx1 - 2, deckY + 14, 92, spiceColors[bay]);
      g.box(bx0 + 6, deckY + 14, 86, bx0 + 10, deckY + 16, 89, giltBronze, MAT_METAL);
    }
  }

  for (const gx of [24, 60, 108, 154]) {
    strand(g, [[gx, subY + 48, 27], [gx, subY + 28, 27]], gx % 8 === 0 ? qCrimson : qCream, 1);
    strand(g, [[gx, subY + 48, 97], [gx, subY + 28, 97]], gx % 8 === 0 ? qCream : qCrimson, 1);
  }
  for (const lx of [42, 89, 136]) {
    g.box(lx, subY + 54, 61, lx + 1, subY + 62, 62, wroughtIron, MAT_METAL);
    turnProfileW11(g, lx, 61, [[subY + 48, 2.5], [subY + 51, 3.5], [subY + 54, 2]], 0xffc864, MAT_GLOW);
  }

  return finishSubmergedW06(id, g, ctx, subY, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'Three-bay vaulted sandstone spice and dried-fruit bazaar arcade with deep stone foundation, striped sun-awnings, stepped spice bins, amphorae, and chili garlands',
      deck: { x0: 14, x1: 159, z0: 16, z1: 115, y: deckY },
      clearPassage: { x0: 28, x1: 145, y0: deckY + 1, y1: subY + 46, z0: 48, z1: 76 },
      canopyY: subY + 60,
      focalBox: { x0: 16, x1: 158, y0: deckY + 1, y1: subY + 106, z0: 20, z1: 103 },
    },
  });
}

/* ============================================================================
 * 11. c8_str_livestock_trade_pen — 牲口交易栏 (L-shaped stepped paddock + submerged -1.125m)
 * ========================================================================== */
function buildLivestockTradePen(id, ctx) {
  const subY = 18;
  const g = grid(192, 126, 156, 1 / 16);
  const deckY = subY + 5;

  // L-shaped stepped deep stone plinth & paddock earth apron (plan ~ 0.80 <= 0.85, breaking full-rectangle boxiness!)
  // Wing A (Center-West full North-South spine): x = 24..132, z = 4..151
  buildSubmergedPavedPlinthW06(g, 24, 4, 132, 151, subY, 5, paddockEarth, { dryGutter: true });
  // Wing B (North-West barn projection): x = 4..28, z = 4..88
  buildSubmergedPavedPlinthW06(g, 4, 4, 28, 88, subY, 5, paddockEarth, { dryGutter: true });
  // Wing C (North-East shaded feed-trough corral): x = 128..187, z = 14..92
  buildSubmergedPavedPlinthW06(g, 128, 14, 187, 92, subY, 5, paddockEarth, { dryGutter: true });
  // Stitch smooth deck surface across L-wing junctions
  g.box(8, deckY - 2, 8, 128, deckY, 84, paddockEarth);
  g.box(28, deckY - 2, 8, 128, deckY, 147, paddockEarth);
  g.box(128, deckY - 2, 18, 183, deckY, 88, paddockEarth);

  // Central cobbled quarantine & weighbridge inspection lane (x = 80..117, z = 14..147)
  g.box(80, deckY, 14, 117, deckY, 147, townCobble);

  // Zone 1: West 4-Facade Hay-Loft & Broker Pavilion (x = 12..80, z = 10..76, high gable roof -> asymmetric stepped skyline front <= 0.76!)
  const plateWest = subY + 54;
  g.box(12, deckY + 1, 10, 80, deckY + 20, 15, bluestone);
  g.box(12, deckY + 21, 10, 80, plateWest, 15, limePlaster);
  g.box(12, deckY + 1, 10, 16, deckY + 20, 74, bluestone);
  g.box(12, deckY + 21, 10, 16, plateWest, 74, limePlaster);
  // Four-facade stone buttresses & windows on West Broker Barn
  for (const bx of [12, 46, 76]) {
    g.box(bx, deckY + 1, 7, bx + 4, plateWest - 2, 11, paleAshlar);
  }
  for (const bz of [12, 42, 70]) {
    g.box(9, deckY + 1, bz, 13, plateWest - 2, bz + 4, paleAshlar);
  }
  windowBay(g, 32, deckY + 26, 10, darkOak, 0x5c3c28, -1);
  windowBay(g, 62, deckY + 26, 10, darkOak, 0x5c3c28, -1);
  windowBay(g, 12, deckY + 26, 42, darkOak, 0x5c3c28, -1);

  for (const cx of [18, 76]) {
    stampTimberColumn(g, cx, 72, deckY + 1, plateWest, darkOak, 7);
    stampDougongBracketClusterW06(g, cx, plateWest - 1, 72);
  }
  stampTimberColumn(g, 76, 16, deckY + 1, plateWest, darkOak, 6);

  // Stacked golden hay bales & broker tally desk under West shed
  g.box(20, deckY + 1, 20, 52, deckY + 22, 44, goldenHay);
  g.box(24, deckY + 23, 24, 48, deckY + 35, 40, goldenHay);
  g.box(20, deckY + 11, 20, 52, deckY + 12, 44, camphorWood);
  g.box(54, deckY + 1, 24, 72, deckY + 15, 52, camphorWood);
  g.box(52, deckY + 15, 22, 74, deckY + 17, 54, pinePlank);

  stampPavilionRoof(g, {
    x0: 12,
    x1: 80,
    z0: 10,
    z1: 74,
    plate: plateWest,
    rise: 38,
    hip: false,
    kick: 4,
    sag: 2,
    cover: bambooWicker,
    over: 6,
  });

  // Zone 2: Central Quarantine & Weighbridge Portal Archway (x = 80..118, z = 44..54, keeping clearPassage [82..113, z = 84..138] 100% open!)
  for (const px of [80, 116]) {
    g.box(px - 2, deckY + 1, 46, px + 2, deckY + 48, 52, darkOak);
    g.box(px - 3, deckY + 1, 45, px + 3, deckY + 8, 53, paleAshlar);
  }
  g.box(77, deckY + 46, 45, 121, deckY + 51, 53, darkOak);
  g.box(75, deckY + 51, 43, 123, deckY + 54, 55, greyTile);
  // Suspended bronze livestock weigh-scale beam & quarantine brand plaques
  g.box(98, deckY + 42, 49, 99, deckY + 46, 49, wroughtIron, MAT_METAL);
  g.box(90, deckY + 41, 49, 107, deckY + 42, 49, giltBronze, MAT_METAL);
  for (let px = 84; px <= 112; px += 9) {
    g.box(px, deckY + 43, 53, px + 4, deckY + 49, 54, wroughtIron, MAT_METAL);
  }

  // Zone 3A: Low East Shaded Feed-Trough Lean-To & Corral (x = 120..183, z = 18..88, low canopy <= deckY+40 -> wide open East sky!)
  g.box(118, deckY + 1, 18, 183, deckY + 26, 22, bluestone);
  for (const bx of [122, 152, 180]) {
    g.box(bx, deckY + 1, 15, bx + 4, deckY + 28, 19, paleAshlar);
  }
  for (const cx of [122, 152, 180]) {
    g.box(cx, deckY + 1, 48, cx + 3, deckY + 32, 51, darkOak);
    strand(g, [[cx + 1, deckY + 22, 49], [cx + 1, deckY + 32, 36]], camphorWood, 1);
  }
  // Low single-pitch timber shade roof over feed mangers (z = 16..53, y = deckY+31 .. deckY+42)
  for (let z = 16; z <= 53; z += 1) {
    const ry = deckY + 42 - Math.round(((z - 16) / 37) * 10);
    g.box(118, ry - 2, z, 184, ry, z, z % 6 === 0 ? darkOak : weatheredPine);
  }
  // V-slatted hay manger & carved stone horse-drinking trough under East shade shed
  g.box(126, deckY + 1, 24, 152, deckY + 13, 36, camphorWood);
  g.box(128, deckY + 11, 26, 150, deckY + 17, 34, goldenHay);
  g.box(156, deckY + 1, 24, 178, deckY + 11, 38, paleAshlar);
  g.box(159, deckY + 7, 27, 175, deckY + 9, 35, springWater);

  // Double-rail heavy oak corral fences enclosing East paddock (x = 120..181, z = 48..88) & South-West paddock (x = 28..76, z = 80..144)
  const buildSteppedCorral = (cx0, cx1, cz0, cz1, gateSide) => {
    for (let x = cx0; x <= cx1; x += 16) {
      g.box(x, deckY + 1, cz0, x + 3, deckY + 22, cz0 + 3, darkOak);
      g.box(x, deckY + 1, cz1 - 3, x + 3, deckY + 22, cz1, darkOak);
    }
    for (let z = cz0; z <= cz1 - 2; z += 15) {
      g.box(cx0, deckY + 1, z, cx0 + 3, deckY + 22, z + 3, darkOak);
      g.box(cx1 - 2, deckY + 1, z, cx1 + 1, deckY + 22, z + 3, darkOak);
    }
    for (const ry of [deckY + 9, deckY + 17]) {
      g.box(cx0, ry, cz0 + 1, cx1, ry + 2, cz0 + 2, weatheredPine);
      g.box(cx0, ry, cz1 - 2, cx1, ry + 2, cz1 - 1, weatheredPine);
      g.box(cx0 + 1, ry, cz0 + 1, cx0 + 2, ry + 2, cz1 - 1, weatheredPine);
      g.box(cx1 - 1, ry, cz0 + 1, cx1, ry + 2, cz1 - 1, weatheredPine);
    }
    const gx = gateSide < 0 ? cx1 - 2 : cx0;
    const midZ = Math.floor((cz0 + cz1) / 2);
    g.clearBox(gx - 1, deckY + 1, midZ - 10, gx + 3, deckY + 23, midZ + 10);
  };
  buildSteppedCorral(120, 181, 48, 88, 1);
  buildSteppedCorral(28, 76, 80, 144, -1);

  // Hitching bollards & lantern along central weighbridge lane
  for (const [hx, hz] of [[78, 138], [118, 90]]) {
    lathe(g, hx, hz, [[deckY + 1, 3.5], [deckY + 18, 2.5], [deckY + 22, 3.5]], paleAshlar);
    g.box(hx - 1, deckY + 15, hz + 3, hx + 1, deckY + 18, hz + 4, wroughtIron, MAT_METAL);
  }
  stampGooseneckLamp(g, 76, deckY + 1, 76, -1, 0, 50);
  g.box(80, deckY - 1, 82, 115, deckY, 140, townCobble);
  g.clearBox(82, deckY + 1, 84, 113, deckY + 42, 138);

  return finishSubmergedW06(id, g, ctx, subY, {
    civicStructureMeta: {
      archetype: 'plaza_pavilion_stall',
      purpose: 'L-shaped stepped livestock trading paddock with four-facade hay-loft barn, quarantine weighbridge gantry, and shaded feed-trough corrals',
      deck: { x0: 26, x1: 128, z0: 16, z1: 145, y: deckY },
      clearPassage: { x0: 82, x1: 113, y0: deckY + 1, y1: deckY + 42, z0: 84, z1: 138 },
      focalBox: { x0: 14, x1: 78, y0: deckY + 1, y1: plateWest + 36, z0: 12, z1: 72 },
    },
  });
}

/* ============================================================================
 * 12. c8_str_stone_arch_skybridge - 石拱过街楼 (submerged -1.125m + <=165k/72k/4DC/[30k,3.8k])
 * ========================================================================== */
function buildStoneArchSkybridge(id, ctx = {}) {
  const subY = 18;
  const q = ctx.lodLevel >= 1 ? 8 : 4;
  const g = grid(202, 168, 118, 1 / 16);
  const deckY = subY + 54;
  const plateY = subY + 94;

  const qCobble = quantPaintW11(townCobble, q);
  const qWarmPlaza = quantPaintW11(warmPlazaStone, q);
  const qBluestone = quantPaintW11(bluestone, q);
  const qAshlar = quantPaintW11(paleAshlar, q);
  const qWarmSand = quantPaintW11(warmSandstone, q);
  const qGranite = quantPaintW11(darkGranite, q);
  const qPlaster = quantPaintW11(limePlaster, q);
  const qOak = quantPaintW11(darkOak, q);
  const qCamphor = quantPaintW11(camphorWood, q);
  const qPine = quantPaintW11(pinePlank, q);
  const qMidFol = quantPaintW11(midFoliage, q);

  // Deep submerged granite & bluestone retaining foundation (y = 0..subY-1, minY = -1.125m <= -1.10m)
  g.box(2, 0, 4, 199, 5, 113, calmFootingGraniteW06);
  g.box(3, 6, 5, 198, subY - 1, 112, calmFootingBluestoneW06);
  for (const qx of [2, 44, 153, 194]) {
    for (const qz of [4, 108]) {
      g.box(qx, 0, qz, qx + 5, subY + 2, qz + 5, calmQuoinAshlarW06);
    }
  }
  for (const bz of [28, 56, 84]) {
    g.box(2, 0, bz, 5, subY + 2, bz + 5, calmQuoinAshlarW06);
    g.box(196, 0, bz, 199, subY + 2, bz + 5, calmQuoinAshlarW06);
  }

  // Continuous cobbled alleyway roadbed & dry stone drainage kerbs (y = subY..subY+4, zero MAT_WATER -> 4 DC!)
  g.box(2, subY, 4, 199, subY + 2, 113, qCobble);
  g.box(4, subY + 3, 6, 197, subY + 4, 111, qCobble);
  for (const xKerb of [48, 153]) {
    g.box(xKerb - 1, subY + 5, 8, xKerb + 1, subY + 6, 109, qAshlar);
    g.box(xKerb + (xKerb < 100 ? 2 : -2), subY + 4, 8, xKerb + (xKerb < 100 ? 3 : -3), subY + 4, 109, qGranite);
  }

  // West (x = 6..47) & East (x = 154..195) 2-story flanking masonry gatehouse piers with 4-facade quoins
  for (const [px0, px1, sideSign] of [[6, 47, -1], [154, 195, 1]]) {
    g.box(px0, subY + 5, 16, px1, deckY, 101, qBluestone);
    g.box(px0, deckY + 1, 18, px1, plateY, 99, qPlaster);
    for (let yr = 5; yr <= 52; yr += 8) {
      g.box(px0 - 1, subY + yr, 15, px0 + 4, subY + yr + 4, 20, qAshlar);
      g.box(px1 - 4, subY + yr, 15, px1 + 1, subY + yr + 4, 20, qAshlar);
      g.box(px0 - 1, subY + yr, 97, px0 + 4, subY + yr + 4, 102, qAshlar);
      g.box(px1 - 4, subY + yr, 97, px1 + 1, subY + yr + 4, 102, qAshlar);
    }
    g.clearBox(px0 + 6, deckY + 1, 40, px1 - 6, subY + 90, 77);
    const outerX = sideSign < 0 ? px0 : px1;
    windowBay(g, Math.round((px0 + px1) / 2), subY + 24, 101, qOak, 0x36576e, 1);
    windowBay(g, Math.round((px0 + px1) / 2), subY + 24, 16, qOak, 0x36576e, -1);
    g.clearBox(outerX - 2, subY + 66, 50, outerX + 2, subY + 82, 67);
    g.box(outerX, subY + 66, 50, outerX, subY + 82, 67, 0xffcc75, MAT_GLOW);
  }

  // Spanning Ribbed Cut-Stone Barrel Vault (x = 48..153, z = 22..95) supporting skybridge deck at y = deckY
  const archMid = 100.5;
  const archHalf = 53;
  for (let x = 48; x <= 153; x += 1) {
    const u = Math.abs(x - archMid) / archHalf;
    const archCurve = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 31);
    const intradosY = subY + 19 + archCurve;
    g.box(x, intradosY, 22, x, deckY - 1, 95, qBluestone);
    g.box(x, Math.max(subY + 5, intradosY - 2), 21, x, intradosY + 1, 24, qAshlar);
    g.box(x, Math.max(subY + 5, intradosY - 2), 93, x, intradosY + 1, 96, qAshlar);
    if (x % 18 === 0) {
      g.box(x, Math.max(subY + 5, intradosY - 1), 22, x + 2, intradosY, 95, qAshlar);
    }
  }
  g.box(98, subY + 48, 20, 103, subY + 55, 24, qWarmSand);
  g.box(98, subY + 48, 93, 103, subY + 55, 97, qWarmSand);
  g.box(100, subY + 48, 58, 101, subY + 51, 59, wroughtIron, MAT_METAL);
  g.box(99, subY + 44, 57, 102, subY + 47, 60, 0xffcb68, MAT_GLOW);

  // Continuous Walkable Skybridge Deck (x = 12..189, z = 24..93, y = deckY)
  g.box(12, deckY - 1, 23, 189, deckY, 94, qWarmPlaza);
  g.box(34, deckY, 42, 167, deckY, 75, qPine);

  // Flanking carved stone balustrades, half-timbered arched gallery colonnades & flowerboxes
  for (const zSide of [24, 91]) {
    const outSign = zSide > 58 ? 1 : -1;
    g.box(46, deckY + 1, zSide, 155, subY + 67, zSide + 2, qAshlar);
    for (let x = 50; x <= 150; x += 8) {
      g.clearBox(x, subY + 58, zSide - 1, x + 4, subY + 64, zSide + 3);
    }
    for (const cx of [48, 74, 101, 127, 153]) {
      stampTimberColumnW11(g, cx, zSide + 1, deckY + 1, plateY, darkOak, 6, q);
    }
    for (const fx of [61, 114, 140]) {
      const fz = zSide + outSign * 3;
      g.box(fx - 5, subY + 63, fz, fx + 5, subY + 66, fz + 2, qCamphor);
      g.box(fx - 4, subY + 67, fz, fx + 4, subY + 68, fz + 2, qMidFol);
      if (ctx.lodLevel < 1) {
        g.set(fx - 2, subY + 69, fz + 1, 0xe35b40);
        g.set(fx + 2, subY + 69, fz + 1, 0xf2c94c);
      }
    }
  }

  stampPavilionRoofW11(g, {
    x0: 6,
    x1: 195,
    z0: 18,
    z1: 99,
    plate: plateY,
    rise: 44,
    hip: true,
    kick: 7,
    cover: greyTile,
    over: 6,
    q,
    lodLevel: ctx.lodLevel ?? 0,
  });
  g.box(90, subY + 124, 48, 111, subY + 136, 69, qOak);
  g.box(93, subY + 128, 51, 108, subY + 134, 66, 0xffca68, MAT_GLOW);
  stampPavilionRoofW11(g, {
    x0: 88,
    x1: 113,
    z0: 46,
    z1: 71,
    plate: subY + 136,
    rise: 10,
    hip: true,
    kick: 3,
    cover: copperTile,
    over: 3,
    q,
    lodLevel: ctx.lodLevel ?? 0,
  });

  stampGooseneckLamp(g, 38, subY + 5, 105, 0, 1, 44);
  stampGooseneckLamp(g, 163, subY + 5, 105, 0, 1, 44);

  return finishSubmergedW06(id, g, ctx, subY, {
    civicStructureMeta: {
      archetype: 'bridge_aqueduct',
      purpose: 'Vaulted cut-stone single-arch alley skybridge with deep stone retaining footings, flanking two-story gatehouse piers, covered timber gallery, and clear carriage underpass',
      archRiseCells: 4,
      deck: { x0: 36, x1: 165, z0: 42, z1: 75, y: deckY },
      underVoid: { x0: 56, x1: 145, y0: subY + 6, y1: subY + 42, z0: 20, z1: 97 },
    },
  });
}

/* ============================================================================
 * 13. c8_str_sundial_shadow_altar — 石晷日影坛 (Small Prop @ 0.007m <= 0.008m)
 * ========================================================================== */
function buildSundialShadowAltar(id, ctx) {
  const g = grid(98, 104, 98, 0.008);
  const cx = 49;
  const cz = 49;

  // Stepped octagonal bluestone base terrace (y = 0..16, diameter ~90 cells = 0.72m <= 1.2m)
  for (let i = -45; i <= 45; i += 1) {
    for (let j = -45; j <= 45; j += 1) {
      const oct = Math.max(Math.abs(i), Math.abs(j), Math.round((Math.abs(i) + Math.abs(j)) * 0.71));
      if (oct <= 44) g.box(cx + i, 0, cz + j, cx + i, 5, cz + j, darkGranite);
      if (oct <= 37) g.box(cx + i, 6, cz + j, cx + i, 10, cz + j, bluestone);
      if (oct <= 30) g.box(cx + i, 11, cz + j, cx + i, 15, cz + j, paleAshlar);
    }
  }
  relief(g, cx - 10, 6, cz + 36, 20, 4, giltBronze);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      lathe(g, cx + sx * 25, cz + sz * 25, [[10, 3], [16, 2.2], [20, 3.2], [23, 1.2]], giltBronze, MAT_METAL);
    }
  }

  // Turned waisted granite & bronze sundial pedestal column (y = 16..50)
  lathe(
    g,
    cx,
    cz,
    [
      [16, 19],
      [20, 15],
      [25, 10],
      [35, 9],
      [43, 12],
      [47, 18],
      [50, 25],
    ],
    paleAshlar
  );
  lathe(g, cx, cz, [[24, 11.5], [26, 11.5]], giltBronze, MAT_METAL);
  lathe(g, cx, cz, [[42, 13.5], [44, 13.5]], agedCopper, MAT_METAL);

  // Carved octagonal pale-ashlar & jade-inlaid sundial table (y = 51..59, r = 34)
  for (let i = -35; i <= 35; i += 1) {
    for (let j = -35; j <= 35; j += 1) {
      const oct = Math.max(Math.abs(i), Math.abs(j), Math.round((Math.abs(i) + Math.abs(j)) * 0.71));
      if (oct > 34) continue;
      g.box(cx + i, 51, cz + j, cx + i, 57, cz + j, oct >= 31 ? bluestone : warmSandstone);
      const d = Math.hypot(i, j);
      if (oct <= 31) {
        const ring = (d >= 25 && d <= 27) || (d >= 14 && d <= 15.5);
        g.set(
          cx + i,
          58,
          cz + j,
          ring ? giltBronze(cx + i, 58, cz + j) : paleAshlar(cx + i, 58, cz + j),
          ring ? MAT_METAL : 1
        );
      } else {
        g.box(cx + i, 58, cz + j, cx + i, 59, cz + j, agedCopper, MAT_METAL);
      }
    }
  }

  // 12 radial two-hour (十二时辰) bronze dial lines & cardinal cinnabar/jade compass pips
  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    const isCard = h % 3 === 0;
    strand(
      g,
      [
        [cx + Math.cos(ang) * 8, 59, cz + Math.sin(ang) * 8],
        [cx + Math.cos(ang) * 26, 59, cz + Math.sin(ang) * 26],
      ],
      isCard ? crimsonSilk : giltBronze,
      0,
      isCard ? 1 : MAT_METAL
    );
    g.ellipsoid(
      Math.round(cx + Math.cos(ang) * 28),
      59,
      Math.round(cz + Math.sin(ang) * 28),
      1.4,
      1,
      1.4,
      isCard ? jadeCloth : giltBronze
    );
  }

  // Central bronze gnomon mount, inclined gilt-bronze gnomon fin & armillary meridian ring (y = 59..98)
  lathe(g, cx, cz, [[59, 7.5], [62, 6], [65, 4]], wroughtIron, MAT_METAL);
  for (let s = 0; s <= 32; s += 1) {
    const gy = 63 + s;
    const gzNorth = cz - Math.round(s * 0.62);
    const gzBack = Math.min(cz + 8, gzNorth + Math.max(3, 14 - Math.floor(s * 0.35)));
    g.box(cx - 1, gy, gzNorth, cx + 1, gy, gzBack, s % 6 === 0 ? agedCopper : giltBronze, MAT_METAL);
  }
  strand(g, [[cx, 59, cz + 14], [cx, 74, cz + 11], [cx, 86, cz - 10]], giltBronze, 1, MAT_METAL);
  for (let k = 0; k < 20; k += 1) {
    const a0 = (k / 20) * Math.PI * 2;
    const a1 = ((k + 1) / 20) * Math.PI * 2;
    strand(
      g,
      [
        [cx, 77 + Math.sin(a0) * 18, cz + Math.cos(a0) * 18],
        [cx, 77 + Math.sin(a1) * 18, cz + Math.cos(a1) * 18],
      ],
      wroughtIron,
      1,
      MAT_METAL
    );
  }
  g.ellipsoid(cx, 96, cz - 20, 2, 2, 2, 0xffd166, MAT_GLOW);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 14. c8_str_guild_crest_pillar — 行会徽章柱 (Small Prop @ 0.007m, height <= 1.13m <= 1.2m)
 * ========================================================================== */
function buildGuildCrestPillar(id, ctx) {
  const g = grid(108, 160, 108, 0.007);
  const cx = 54;
  const cz = 54;

  // 3-tier granite milestone plinth with rain-drainage grooves & corner bronze rivets (y = 0..24)
  g.box(cx - 38, 0, cz - 38, cx + 38, 7, cz + 38, darkGranite);
  g.box(cx - 31, 8, cz - 31, cx + 31, 15, cz + 31, bluestone);
  g.box(cx - 25, 16, cz - 25, cx + 25, 23, cz + 25, paleAshlar);
  // Rain-runoff channels carved on 4 faces of lower step
  g.clearBox(cx - 3, 6, cz - 38, cx + 3, 7, cz - 32);
  g.clearBox(cx - 3, 6, cz + 32, cx + 3, 7, cz + 38);
  g.clearBox(cx - 38, 6, cz - 3, cx - 32, 7, cz + 3);
  g.clearBox(cx + 32, 6, cz - 3, cx + 38, 7, cz + 3);
  for (const sx of [-34, 32]) {
    for (const sz of [-34, 32]) {
      g.box(cx + sx, 7, cz + sz, cx + sx + 2, 10, cz + sz + 2, giltBronze, MAT_METAL);
    }
  }
  relief(g, cx - 16, 9, cz + 31, 32, 5, warmSandstone);

  // Sculpted lotus-petal stone collar (y = 24..37)
  lathe(g, cx, cz, [[24, 22], [28, 18], [33, 21], [37, 16]], warmSandstone);
  for (let p = 0; p < 8; p += 1) {
    const ang = (p / 8) * Math.PI * 2;
    g.ellipsoid(
      Math.round(cx + Math.cos(ang) * 19),
      31,
      Math.round(cz + Math.sin(ang) * 19),
      3.5,
      4.5,
      3.5,
      paleAshlar
    );
  }

  // Tapered fluted granite obelisk shaft (y = 38..122) with chased bronze collar bands
  for (let y = 38; y <= 122; y += 1) {
    const half = 15 - Math.floor(((y - 38) / 84) * 4);
    g.box(cx - half, y, cz - half + 2, cx + half, y, cz + half - 2, paleAshlar);
    g.box(cx - half + 2, y, cz - half, cx + half - 2, y, cz + half, warmSandstone);
    // Vertical center flutes
    g.box(cx - 2, y, cz - half, cx + 2, y, cz + half, bluestone);
    g.box(cx - half, y, cz - 2, cx + half, y, cz + 2, bluestone);
  }
  for (const by of [44, 72, 114]) {
    const bh = 16 - Math.floor(((by - 38) / 84) * 4);
    g.box(cx - bh, by, cz - bh, cx + bh, by + 2, cz + bh, giltBronze, MAT_METAL);
  }

  // 4 directional forged-iron scroll arms (y = 104..114) suspending 4 distinct guild heraldic shields (y = 78..102)
  const arms = [
    [0, 1, crimsonSilk, giltBronze],   // +Z South: Blacksmith hammer & anvil on crimson
    [0, -1, indigoCloth, goldenHay],   // -Z North: Baker/farmer wheat-sheaf on indigo
    [1, 0, jadeCloth, giltBronze],     // +X East: Merchant balance-scale on jade
    [-1, 0, saffronCloth, agedCopper], // -X West: Weaver shuttle on saffron
  ];
  for (const [dx, dz, fieldMat, emblemMat] of arms) {
    const armOut = 44;
    strand(
      g,
      [
        [cx + dx * 12, 108, cz + dz * 12],
        [cx + dx * 28, 112, cz + dz * 28],
        [cx + dx * armOut, 108, cz + dz * armOut],
      ],
      wroughtIron,
      1.5,
      MAT_METAL
    );
    strand(
      g,
      [
        [cx + dx * 13, 98, cz + dz * 13],
        [cx + dx * 26, 108, cz + dz * 26],
      ],
      wroughtIron,
      1,
      MAT_METAL
    );
    // Suspension chains & carved shield at radius 32
    const sx = cx + dx * 32;
    const sz = cz + dz * 32;
    strand(g, [[sx, 109, sz], [sx, 101, sz]], giltBronze, 1, MAT_METAL);
    for (let sy = 78; sy <= 101; sy += 1) {
      const taper = sy < 86 ? Math.max(2, sy - 76) : 10;
      if (dx === 0) {
        g.box(sx - taper, sy, sz - 1, sx + taper, sy, sz + 1, fieldMat);
        if (sy === 101 || Math.abs(taper) <= 3) {
          g.box(sx - taper, sy, sz - 1, sx + taper, sy, sz + 1, giltBronze, MAT_METAL);
        }
      } else {
        g.box(sx - 1, sy, sz - taper, sx + 1, sy, sz + taper, fieldMat);
        if (sy === 101 || Math.abs(taper) <= 3) {
          g.box(sx - 1, sy, sz - taper, sx + 1, sy, sz + taper, giltBronze, MAT_METAL);
        }
      }
    }
    // Raised guild emblem icon in center of shield
    if (dx === 0) {
      g.box(sx - 1, 84, sz - 2, sx + 1, 96, sz + 2, emblemMat, MAT_METAL);
      g.box(sx - 5, 93, sz - 2, sx + 5, 96, sz + 2, emblemMat, MAT_METAL);
    } else {
      g.box(sx - 2, 84, sz - 1, sx + 2, 96, sz + 1, emblemMat, MAT_METAL);
      g.box(sx - 2, 93, sz - 5, sx + 2, 96, sz + 5, emblemMat, MAT_METAL);
    }
  }

  // Corbelled capital, verdigris-copper pyramidal cap, wrought-iron beacon lantern & bronze finial (y = 123..157 -> 158 * 0.007 = 1.106m <= 1.20m!)
  g.box(cx - 16, 123, cz - 16, cx + 16, 126, cz + 16, bluestone);
  for (let s = 0; s < 7; s += 1) {
    const r = 18 - s * 2;
    g.box(cx - r, 127 + s, cz - r, cx + r, 127 + s, cz + r, copperTile);
  }
  g.box(cx - 7, 134, cz - 7, cx + 7, 146, cz + 7, wroughtIron, MAT_METAL);
  g.box(cx - 5, 136, cz - 5, cx + 5, 144, cz + 5, 0xffca66, MAT_GLOW);
  for (let s = 0; s < 5; s += 1) {
    const r = 9 - s * 2;
    g.box(cx - r, 147 + s, cz - r, cx + r, 147 + s, cz + r, agedCopper, MAT_METAL);
  }
  lathe(g, cx, cz, [[152, 2.5], [155, 1.5], [157, 0.8]], giltBronze, MAT_METAL);

  return finish(id, g, ctx);
}

/* ============================================================================
 * Descriptor Registry & Tight-Span Upgrade Map for Wave 01 Carbon-04 (14 IDs)
 * ========================================================================== */

const STR_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function collectChildNames(root) {
  const names = new Set();
  const walk = (node) => {
    if (!node) return;
    if (node !== root && node.name) names.add(node.name);
    for (const child of node.children || []) walk(child);
  };
  walk(root);
  return names;
}

function finalizeLaStreetHandle(handle, mod) {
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
        for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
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
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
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
    const childNames = collectChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && STR_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function makeLa20OctagonOutlineXZ(cx, cz, a, b) {
  return Object.freeze([
    Object.freeze([+(cx + a).toFixed(4), +(cz + b).toFixed(4)]),
    Object.freeze([+(cx + b).toFixed(4), +(cz + a).toFixed(4)]),
    Object.freeze([+(cx - b).toFixed(4), +(cz + a).toFixed(4)]),
    Object.freeze([+(cx - a).toFixed(4), +(cz + b).toFixed(4)]),
    Object.freeze([+(cx - a).toFixed(4), +(cz - b).toFixed(4)]),
    Object.freeze([+(cx - b).toFixed(4), +(cz - a).toFixed(4)]),
    Object.freeze([+(cx + b).toFixed(4), +(cz - a).toFixed(4)]),
    Object.freeze([+(cx + a).toFixed(4), +(cz - b).toFixed(4)]),
  ]);
}

function makeLa20FountainPlazaWaterLayout(lodLevel = 0) {
  const coarse = lodLevel > 0;
  const cx = 0.03125;
  const cz = 0.03125;
  const t1Bottom = coarse ? 3.125 : 3.0625;
  const t1Level = coarse ? 3.25 : 3.1875;
  const t1Rim = coarse ? 3.375 : 3.3125;
  const t2Bottom = coarse ? 4.75 : 4.6875;
  const t2Level = coarse ? 4.875 : 4.8125;
  const t2Rim = coarse ? 5.0 : 4.9375;
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'main_basin',
        outlineXZ: makeLa20OctagonOutlineXZ(cx, cz, 1.78, 0.737),
        bottomY: 0.625,
        levelY: 1.1875,
        rimY: 1.375,
        waveM: 0.024,
      }),
      Object.freeze({
        id: 'tier1_bowl',
        outlineXZ: makeLa20OctagonOutlineXZ(cx, cz, 0.9, 0.373),
        bottomY: t1Bottom,
        levelY: t1Level,
        rimY: t1Rim,
        waveM: 0.018,
      }),
      Object.freeze({
        id: 'tier2_bowl',
        outlineXZ: makeLa20OctagonOutlineXZ(cx, cz, 0.54, 0.224),
        bottomY: t2Bottom,
        levelY: t2Level,
        rimY: t2Rim,
        waveM: 0.015,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'spire_jet',
        kind: 'jet',
        source: Object.freeze([cx, 5.8125, cz + 0.125]),
        receiver: 'tier2_bowl',
        landingXZ: Object.freeze([cx, cz + 0.38]),
        apexY: 6.25,
        widthM: 0.09,
      }),
      Object.freeze({
        id: 'tier1_cascade_south',
        kind: 'cascade',
        source: Object.freeze([cx, 3.125, cz + 1.25]),
        receiver: 'main_basin',
        landingXZ: Object.freeze([cx, cz + 1.48]),
        widthM: 0.24,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'tier1_cascade_north',
        kind: 'cascade',
        source: Object.freeze([cx, 3.125, cz - 1.25]),
        receiver: 'main_basin',
        landingXZ: Object.freeze([cx, cz - 1.48]),
        widthM: 0.24,
        spanXZ: Object.freeze([-1, 0]),
      }),
      Object.freeze({
        id: 'tier1_cascade_east',
        kind: 'cascade',
        source: Object.freeze([cx + 1.25, 3.125, cz]),
        receiver: 'main_basin',
        landingXZ: Object.freeze([cx + 1.48, cz]),
        widthM: 0.24,
        spanXZ: Object.freeze([0, -1]),
      }),
      Object.freeze({
        id: 'tier1_cascade_west',
        kind: 'cascade',
        source: Object.freeze([cx - 1.25, 3.125, cz]),
        receiver: 'main_basin',
        landingXZ: Object.freeze([cx - 1.48, cz]),
        widthM: 0.24,
        spanXZ: Object.freeze([0, 1]),
      }),
      Object.freeze({
        id: 'plinth_jet_south',
        kind: 'jet',
        source: Object.freeze([cx, 1.375, cz + 0.9375]),
        receiver: 'main_basin',
        landingXZ: Object.freeze([cx, cz + 1.32]),
        apexY: 1.625,
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'plinth_jet_north',
        kind: 'jet',
        source: Object.freeze([cx, 1.375, cz - 0.9375]),
        receiver: 'main_basin',
        landingXZ: Object.freeze([cx, cz - 1.32]),
        apexY: 1.625,
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'plinth_jet_east',
        kind: 'jet',
        source: Object.freeze([cx + 0.9375, 1.375, cz]),
        receiver: 'main_basin',
        landingXZ: Object.freeze([cx + 1.32, cz]),
        apexY: 1.625,
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'plinth_jet_west',
        kind: 'jet',
        source: Object.freeze([cx - 0.9375, 1.375, cz]),
        receiver: 'main_basin',
        landingXZ: Object.freeze([cx - 1.32, cz]),
        apexY: 1.625,
        widthM: 0.1,
      }),
    ]),
  });
}

const LA20_FOUNTAIN_PLAZA_WATER_LAYOUT_LOD0 = makeLa20FountainPlazaWaterLayout(0);

function laStreetSpec(mod, span, opts = {}) {
  const vs = mod.spec.voxelSizeMeters ?? (1 / 16);
  const subY =
    opts.subY !== undefined
      ? opts.subY
      : (mod.spec.grade ?? mod.facadePlan?.grade ?? mod.interiorMeta?.plan?.grade ?? 16);
  const makeWater = opts.makeWaterLayout ?? null;
  const invoke = opts.oneArg
    ? (idOrCtx, ctx = {}) => mod.build(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : ctx)
    : (id = mod.entryId, ctx = {}) => mod.build(id, ctx);
  return {
    isLa: true,
    vs,
    span,
    subY,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    ...(opts.waterLayout ? { waterLayout: opts.waterLayout } : {}),
    build: (id = mod.entryId, ctx = {}) => {
      const actualCtx = opts.oneArg && typeof id === 'object' && id !== null ? id : ctx;
      const handle = finalizeLaStreetHandle(invoke(id, ctx), mod);
      if (handle && makeWater) {
        handle.waterLayout = makeWater(actualCtx?.lodLevel ?? 0);
      }
      return handle;
    },
  };
}

const PART1_MASTERCRAFT_SPECS = Object.freeze({
  c8_str_fountain_plaza: laStreetSpec(la20FountainPlaza, [208, 115, 208], {
    oneArg: true,
    subY: 0,
    makeWaterLayout: makeLa20FountainPlazaWaterLayout,
    waterLayout: LA20_FOUNTAIN_PLAZA_WATER_LAYOUT_LOD0,
  }),
  c8_str_gate_bulletin_kiosk: laStreetSpec(la20GateBulletinKiosk, [160, 120, 120], { oneArg: true, subY: 0 }),
  c8_str_open_timber_stage: laStreetSpec(la20OpenTimberStage, [192, 147, 125], { oneArg: true, subY: 0 }),
  c8_str_bell_drum_platform: laStreetSpec(la20BellDrumPlatform, [184, 156, 144], { oneArg: true, subY: 0 }),
  c8_str_locust_shade_court: laStreetSpec(la20LocustShadeCourt, [208, 138, 192], { oneArg: true, subY: 0 }),
  c8_str_nightwatch_booth: laStreetSpec(la20NightwatchBooth, [148, 124, 124], { oneArg: true, subY: 0 }),
  c8_str_open_smithy_shed: laStreetSpec(la21StrOpenSmithyShed, [151, 167, 118]),
  c8_str_fishmarket_boardwalk: laStreetSpec(la21StrFishmarketBoardwalk, [183, 82, 132]),
  c8_str_coach_relay_post: laStreetSpec(la21StrCoachRelayPost, [183, 165, 143], { subY: 0 }),
  c8_str_spice_driedfruit_arcade: laStreetSpec(la21StrSpiceDriedfruitArcade, [177, 158, 125]),
  c8_str_livestock_trade_pen: laStreetSpec(la21StrLivestockTradePen, [145, 105, 109]),
  c8_str_stone_arch_skybridge: laStreetSpec(la21StrStoneArchSkybridge, [169, 160, 73]),
  c8_str_sundial_shadow_altar: { build: buildSundialShadowAltar, vs: 0.008, span: [89, 99, 89] },
  c8_str_guild_crest_pillar: { build: buildGuildCrestPillar, vs: 0.007, span: [91, 158, 91] },
});

export function upgradeStreetPart1Entry(entry) {
  const cfg = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!cfg) return entry;

  const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
  const subM = cfg.subY ? +(cfg.subY * cfg.vs).toFixed(5) : 0;
  const overrides = {
    streetSceneMeta: Object.freeze({
      ...entry.streetSceneMeta,
      footprintMeters: Object.freeze([+w.toFixed(4), +d.toFixed(4)]),
    }),
    ...(subM > 0
      ? {
          allowSubmergedBelowZero: true,
          bounds: Object.freeze({
            min: Object.freeze({ x: -w / 2, y: -subM, z: -d / 2 }),
            max: Object.freeze({ x: w / 2, y: +(h - subM).toFixed(5), z: d / 2 }),
          }),
          foundationMeta: makeSlopeFoundationMetaW06(w, d, subM),
        }
      : {}),
    ...(cfg.clothParts ? { clothParts: cfg.clothParts } : {}),
    ...(cfg.waterFeatures ? { waterFeatures: cfg.waterFeatures } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
    ...(cfg.isLa
      ? {
          interiorMode: 'procedural',
          spec: cfg.spec,
          facadePlan: cfg.facadePlan,
          interiorMeta: cfg.interiorMeta,
          ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
        }
      : {}),
  };

  if (entry.buildingMeta) {
    const baseFloor = entry.buildingMeta.floors[0];
    overrides.buildingMeta = Object.freeze({
      ...entry.buildingMeta,
      doorClearWidthM: Math.max(1.75, entry.buildingMeta.doorClearWidthM),
      doorClearHeightM: Math.max(2.35, entry.buildingMeta.doorClearHeightM),
      floors: Object.freeze([
        Object.freeze({
          ...baseFloor,
          bottomY: 0,
          topY: +(5 * cfg.vs).toFixed(4),
          y: +(5 * cfg.vs).toFixed(4),
          minX: +(-w * 0.45).toFixed(4),
          maxX: +(w * 0.45).toFixed(4),
          minZ: +(-d * 0.45).toFixed(4),
          maxZ: +(d * 0.45).toFixed(4),
        }),
      ]),
    });
  }

  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}
