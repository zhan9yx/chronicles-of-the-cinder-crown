/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 07 (Carbon-07):
 * Part 2 / 2 completion for `pack_c8_interior_shops_and_guild_rooms` (14 specialty shop
 * & guild hall furnishings -> Full-Pack 28 / 28 V3 Mastercraft 100% PASS):
 *  1. `c8_shop_furn_bullion_grate_counter` (钱庄铁栅台)
 *  2. `c8_shop_furn_pelt_stretcher_frame` (兽皮绷晒架)
 *  3. `c8_shop_furn_mortar_dosing_desk` (药臼配平桌)
 *  4. `c8_shop_furn_blade_test_dummy` (试剑木人桩)
 *  5. `c8_shop_furn_movable_type_press` (活字印书台)
 *  6. `c8_shop_furn_dough_proof_cabinet` (发酵醒面箱)
 *  7. `c8_shop_furn_silk_bolt_rack` (绸缎卷布架)
 *  8. `c8_shop_furn_pitch_resonance_desk` (调音共鸣台)
 *  9. `c8_shop_furn_bullion_assay_table` (金秤验币桌)
 * 10. `c8_shop_furn_specimen_glass_case` (标本玻璃柜)
 * 11. `c8_shop_furn_guild_dossier_cabinet` (公会档案柜)
 * 12. `c8_shop_furn_tactical_sand_table` (地图沙盘桌)
 * 13. `c8_shop_furn_bounty_payout_wicket` (悬赏结算窗)
 * 14. `c8_shop_furn_pawnbroker_high_desk` (当铺高柜台)
 *
 * Strict source hygiene:
 *  - Zero forbidden smooth geometry words, zero middle-dots, zero Unicode emoji, zero external IP
 */

import {
  drape,
  finish,
  grid,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at2_03_shop_furn_blade_test_dummy.js';
import * as _atFwMod1 from './at2_03_shop_furn_bounty_payout_wicket.js';
import * as _atFwMod2 from './at2_03_shop_furn_bullion_assay_table.js';
import * as _atFwMod3 from './at2_03_shop_furn_bullion_grate_counter.js';
import * as _atFwMod4 from './at2_03_shop_furn_dough_proof_cabinet.js';
import * as _atFwMod5 from './at2_04_shop_furn_guild_dossier_cabinet.js';
import * as _atFwMod6 from './at2_04_shop_furn_mortar_dosing_desk.js';
import * as _atFwMod7 from './at2_04_shop_furn_movable_type_press.js';
import * as _atFwMod8 from './at2_04_shop_furn_pawnbroker_high_desk.js';
import * as _atFwMod9 from './at2_04_shop_furn_pelt_stretcher_frame.js';
import * as _atFwMod10 from './at2_04_shop_furn_pitch_resonance_desk.js';
import * as _atFwMod11 from './at2_04_shop_furn_silk_bolt_rack.js';
import * as _atFwMod12 from './at2_04_shop_furn_specimen_glass_case.js';
import * as _atFwMod13 from './at2_05_shop_furn_tactical_sand_table.js';

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4(Math.sin(halfYaw));
  const cosHalf = round4(Math.cos(halfYaw));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(position.x);
  const py = round4(position.y);
  const pz = round4(position.z);

  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

/* ============================================================================
 * Quantized Directional Surface Painters (Zero Random RGB Speckle)
 * ========================================================================== */

const MAT = Object.freeze({
  darkOak: paint('timber', 0x472f1d),
  mediumOak: paint('timber', 0x6e4b30),
  honeyOak: paint('timber', 0x9e7149),
  walnutDark: paint('timber', 0x3b2618),
  walnutRich: paint('timber', 0x5d3d28),
  rosewoodDeep: paint('timber', 0x4f2422),
  rosewoodWarm: paint('timber', 0x783932),
  camphorWood: paint('timber', 0x85603e),
  sprucePale: paint('timber', 0xc99c67),
  birchLight: paint('timber', 0xbfa074),
  pineWarm: paint('timber', 0xa87c4f),
  bambooTray: paint('thatch', 0xc4a468),
  woodEndgrain: paint('endgrain', 0xc7955d),

  darkIron: paint('metal', 0x252930),
  wroughtIron: paint('metal', 0x414854),
  leadType: paint('metal', 0x5c6470),
  forgedSteel: paint('metal', 0x93a0b0),
  silverIngot: paint('metal', 0xcfd9e3),
  agedBronze: paint('metal', 0x8f6732),
  brightBrass: paint('metal', 0xdca946),
  goldBullion: paint('metal', 0xf0c248),
  forgedCopper: paint('metal', 0xb8683a),
  patinaBronze: paint('metal', 0x478273),

  slateSlab: paint('tile', 0x454c57),
  basaltStone: paint('ashlar', 0x32363f),
  bluestoneMortar: paint('ashlar', 0x5c6975),
  graniteBase: paint('ashlar', 0x76746e),
  marbleCream: paint('plaster', 0xe4ddd0),
  obsidianTouch: paint('glaze', 0x20242e),
  alumSalt: paint('plaster', 0xe8e6df),
  doughWhite: paint('plaster', 0xf2ead9),
  parchmentSheet: paint('plaster', 0xe6dbc2),
  oiledPaper: paint('plaster', 0xefe7d3),

  baizeEmerald: paint('silk', 0x265e48),
  velvetCrimson: paint('silk', 0x8f2934),
  silkCrimson: paint('silk', 0xb53248),
  silkPeacock: paint('silk', 0x28788c),
  silkGold: paint('silk', 0xe3b448),
  silkIndigo: paint('silk', 0x2e4b7d),
  linenWhite: paint('silk', 0xede7da),
  canvasSack: paint('silk', 0xb59b72),

  peltRusset: paint('fur', 0x8a5132),
  peltDorsal: paint('fur', 0x59331e),
  peltBelly: paint('fur', 0xc9ab88),
  leatherTan: paint('fur', 0x73492c),
  strawBundle: paint('thatch', 0xc9a359),
  hempRope: paint('thatch', 0xb08d57),
  sandTerrain: paint('thatch', 0xc9a66b),
  sandHighland: paint('ashlar', 0x8f744c),
  mossFoothill: paint('thatch', 0x4d7d46),

  porcelainWhite: paint('glaze', 0xe8eef2),
  porcelainCobalt: paint('glaze', 0x2f5899),
  jadeCeladon: paint('glaze', 0x6abf9e),
  amethystGeode: paint('glaze', 0x874fd1),
  coralBranch: paint('glaze', 0xd64b4b),
  riverGlaze: paint('glaze', 0x3a92bd),
  waterShimmer: paint('glaze', 0x63b3cf),
});

/* ============================================================================
 * Shared Stepped Micro-Voxel Sculpting Helpers (Zero Smooth Tokens)
 * ========================================================================== */

function fillColP2(g, x, y0, y1, z, color, mat = 1) {
  const fn = typeof color === 'function' ? color : null;
  for (let y = y0; y <= y1; y += 1) {
    g.set(x, y, z, fn ? fn(x, y, z) : color, mat);
  }
}

function measureGridOffsetsP2(g) {
  const { cells, dimX: X, dimZ: Z, _strideY: S, voxelSizeMeters: vs } = g;
  let minX = 1e9;
  let maxX = -1;
  let minY = 1e9;
  let maxY = -1;
  let minZ = 1e9;
  let maxZ = -1;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] === 0) continue;
    const x = i % X;
    const z = Math.floor(i / X) % Z;
    const y = Math.floor(i / S);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
  };
}

function meshSubGridInFullFrameP2(subGrid, fullOffsets) {
  const subOffsets = measureGridOffsetsP2(subGrid);
  const dx = fullOffsets.offX - subOffsets.offX;
  const dy = fullOffsets.offY - subOffsets.offY;
  const dz = fullOffsets.offZ - subOffsets.offZ;
  const meshed = subGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  let totalVerts = 0;
  let totalIdx = 0;
  for (const b of meshed.buffers) {
    totalVerts += b.vertexCount;
    totalIdx += b.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  for (const b of meshed.buffers) {
    const p = b.positions;
    for (let i = 0; i < p.length; i += 3) {
      positions[vOff * 3 + i] = p[i] + dx;
      positions[vOff * 3 + i + 1] = p[i + 1] + dy;
      positions[vOff * 3 + i + 2] = p[i + 2] + dz;
    }
    normals.set(b.normals, vOff * 3);
    colors.set(b.colors, vOff * 3);
    for (let j = 0; j < b.indices.length; j += 1) {
      indices[iOff + j] = b.indices[j] + vOff;
    }
    vOff += b.vertexCount;
    iOff += b.indices.length;
  }
  return { positions, normals, colors, indices };
}

function buildArticulatedDualHandleP2(id, fullGrid, bodyGrid, partEntries, ctx) {
  fullGrid.pruneFloatingVoxels({ policy: 'largest_component' });
  const fullHandle = finish(id, fullGrid, ctx);
  const articulatedParts = Object.freeze(partEntries.map((p) => p.node));
  fullHandle.articulatedParts = articulatedParts;
  if ('lodLevel' in ctx) {
    return fullHandle;
  }
  const fullOffsets = measureGridOffsetsP2(fullGrid);
  const children = [
    {
      name: 'body',
      geometry: meshSubGridInFullFrameP2(bodyGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
    },
    ...partEntries.map((part) => ({
      name: part.node,
      geometry: meshSubGridInFullFrameP2(part.grid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
    })),
  ];
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: fullHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: fullHandle.bounds,
    children,
    stats: Object.freeze({
      ...fullHandle.stats,
      drawCalls: children.length,
    }),
    userData: fullHandle.object3D.userData,
    getObjectByName(targetName) {
      return this.children.find((ch) => ch.name === targetName) || null;
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };
  return {
    ...fullHandle,
    articulatedParts,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
      fullHandle.dispose();
    },
  };
}

function turnSpindle(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
      const r = Math.max(0.6, r0 + (r1 - r0) * t);
      g.ellipsoid(cx, y, cz, r, 0.55, r, color, mat);
    }
  }
}

function fillOctagon(g, cx, cz, y0, y1, radius, color, innerVoid = -1, mat = 1) {
  const cut = Math.round(radius * 1.42);
  const inCut = innerVoid > 0 ? Math.round(innerVoid * 1.42) : -1;
  const rInt = Math.ceil(radius);
  for (let dz = -rInt; dz <= rInt; dz += 1) {
    for (let dx = -rInt; dx <= rInt; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax > radius || az > radius || ax + az > cut) continue;
      if (innerVoid > 0 && ax <= innerVoid && az <= innerVoid && ax + az <= inCut) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, mat);
    }
  }
}

function sculptDeskLamp(g, cx, cy, cz, glowHex = 0xffcf66) {
  fillOctagon(g, cx, cz, cy, cy + 2, 4, MAT.agedBronze);
  g.box(cx - 1, cy + 2, cz - 1, cx + 1, cy + 9, cz + 1, MAT.brightBrass);
  g.box(cx - 3, cy + 8, cz - 3, cx + 3, cy + 13, cz + 3, glowHex, 'emissive_lamp');
  fillOctagon(g, cx, cz, cy + 13, cy + 15, 5, MAT.patinaBronze);
  g.box(cx - 1, cy + 15, cz - 1, cx + 1, cy + 16, cz + 1, MAT.brightBrass);
}

/* ============================================================================
 * 14 Specialty Shop & Guild Hall Bespoke V3 Furnishings
 * (`furnishings_and_interiors`, `vs = 0.015m-0.018m`, span >= 32 x 28 x 32)
 * ========================================================================== */

/**
 * 1. `c8_shop_furn_bullion_grate_counter` (钱庄铁栅台)
 * Brass-cornered dark oak exchange counter, wrought-iron vertical security bar
 * grille with arched pass-wicket, slate coin slide, gold/silver bullion trays,
 * miniature brass balance, wax stamp pad, open ledger & banker's lamp.
 */
function buildBullionGrateCounter(id, ctx) {
  const g = grid(130, 114, 60, 0.017);

  // Grounded iron-shod oak plinth & kickplate (y = 0..6, x = 4..125, z = 8..52)
  g.box(4, 0, 10, 125, 5, 50, MAT.darkOak);
  g.box(3, 0, 9, 10, 7, 51, MAT.darkIron);
  g.box(119, 0, 9, 126, 7, 51, MAT.darkIron);

  // Heavy paneled oak counter body (y = 6..53, z = 12..48)
  g.box(6, 6, 12, 123, 53, 48, MAT.mediumOak);
  // Customer-facing front (+Z = 48) fielded wainscoting panels & brass corner straps
  for (const px of [12, 49, 86]) {
    g.box(px, 11, 48, px + 31, 47, 49, MAT.darkOak);
    relief(g, px + 2, 13, 49, 27, 32, MAT.brightBrass);
  }
  for (const sx of [6, 44, 82, 120]) {
    g.box(sx, 6, 47, sx + 3, 53, 50, MAT.darkIron);
    for (let y = 12; y <= 48; y += 12) {
      g.box(sx + 1, y, 50, sx + 2, y + 1, 51, MAT.brightBrass);
    }
  }

  // Rear clerk side (-Z = 12..30): recessed kneehole, bullion strongbox & coin drawers
  g.clearBox(44, 6, 12, 85, 44, 30);
  // Left double-lock iron vault strongbox built under counter
  g.box(10, 8, 12, 41, 45, 28, MAT.darkIron);
  relief(g, 13, 11, 12, 25, 31, MAT.agedBronze);
  g.box(33, 24, 10, 36, 30, 13, MAT.brightBrass);
  // Right three-tier clerk cash drawers
  for (const dy of [10, 23, 36]) {
    g.box(88, dy, 11, 119, dy + 10, 26, MAT.walnutDark);
    g.box(101, dy + 4, 9, 106, dy + 6, 12, MAT.brightBrass);
  }

  // Broad slate & brass-edged counter deck (y = 53..57, x = 3..126, z = 6..54)
  g.box(3, 53, 6, 126, 56, 54, MAT.darkOak);
  g.box(5, 56, 8, 124, 57, 52, MAT.slateSlab);
  g.box(3, 55, 53, 126, 57, 55, MAT.agedBronze);

  // Polished granite arched payout slide projecting at center wicket (x = 49..80, z = 34..56)
  g.box(49, 57, 34, 80, 59, 56, MAT.graniteBase);
  g.box(52, 58, 36, 77, 59, 54, MAT.slateSlab);

  // Upper security frame & wrought-iron vertical bar grille (y = 58..108, z = 41..46)
  for (const px of [5, 42, 83, 120]) {
    g.box(px, 58, 40, px + 5, 104, 46, MAT.darkOak);
    g.box(px - 1, 58, 39, px + 6, 62, 47, MAT.agedBronze);
    g.box(px - 1, 100, 39, px + 6, 104, 47, MAT.agedBronze);
  }
  // Top molded walnut & brass security header cornice (y = 104..111)
  g.box(3, 104, 37, 126, 109, 49, MAT.walnutDark);
  g.box(2, 109, 36, 127, 111, 50, MAT.agedBronze);

  // Wrought-iron vertical grille bars + semicircular brass pass-wicket arch at center
  g.box(10, 74, 42, 42, 76, 44, MAT.wroughtIron);
  g.box(88, 74, 42, 120, 76, 44, MAT.wroughtIron);
  g.box(10, 92, 42, 120, 94, 44, MAT.wroughtIron);

  for (let x = 13; x <= 117; x += 5) {
    const inWicket = x >= 50 && x <= 79;
    if (inWicket) {
      const dx = x - 64.5;
      const archY = 60 + Math.round(Math.sqrt(Math.max(0, 240 - dx * dx)) * 0.95);
      g.box(x, archY, 42, x + 1, 103, 44, MAT.darkIron);
    } else {
      g.box(x, 58, 42, x + 1, 103, 44, MAT.darkIron);
      g.box(x, 83, 41, x + 1, 85, 45, MAT.brightBrass);
    }
  }
  // Brass semicircular trim around the payout wicket arch
  for (let x = 49; x <= 80; x += 1) {
    const dx = x - 64.5;
    const archY = 60 + Math.round(Math.sqrt(Math.max(0, 256 - dx * dx)) * 0.95);
    g.box(x, archY - 1, 41, x, archY + 1, 45, MAT.brightBrass);
  }

  // Clerk interior props behind the security grille (z = 12..36, y = 58..76)
  // 1) Baize bullion tray with stacked gold & silver ingots (x = 14..38, z = 18..34)
  g.box(14, 58, 18, 38, 60, 34, MAT.walnutDark);
  g.box(16, 59, 20, 36, 60, 32, MAT.baizeEmerald);
  for (const [ix, iz, mat] of [
    [18, 22, MAT.goldBullion],
    [25, 22, MAT.goldBullion],
    [21, 23, MAT.goldBullion],
    [18, 28, MAT.silverIngot],
    [26, 28, MAT.silverIngot],
  ]) {
    g.box(ix, 61, iz, ix + 5, 63, iz + 3, mat);
  }
  // 2) Partitioned copper coin-sorting trough & red wax stamp pad (x = 44..64, z = 14..26)
  g.box(44, 58, 14, 64, 62, 26, MAT.forgedCopper);
  for (const cxSlot of [47, 53, 59]) {
    g.box(cxSlot, 60, 16, cxSlot + 3, 63, 24, MAT.goldBullion);
  }
  g.box(68, 58, 16, 76, 61, 24, MAT.velvetCrimson);
  turnSpindle(
    g,
    72,
    20,
    [
      [61, 2.0],
      [65, 1.2],
      [68, 2.2],
    ],
    MAT.brightBrass
  );
  // 3) Open leather-bound exchange ledger & brass verification scale (x = 84..116)
  g.box(82, 58, 14, 102, 60, 29, MAT.leatherTan);
  g.box(83, 60, 15, 91, 61, 28, MAT.parchmentSheet);
  g.box(93, 60, 15, 101, 61, 28, MAT.parchmentSheet);
  // Miniature brass bullion balance (x = 96, z = 34)
  g.box(93, 58, 32, 99, 60, 36, MAT.agedBronze);
  g.box(95, 60, 33, 97, 72, 35, MAT.brightBrass);
  g.box(88, 70, 33, 104, 71, 35, MAT.brightBrass);
  for (const bx of [89, 103]) {
    g.box(bx - 1, 63, 33, bx + 1, 70, 35, MAT.wroughtIron);
    g.box(bx - 3, 62, 31, bx + 3, 63, 37, MAT.brightBrass);
  }
  // 4) Banker's counter lamp & alarm bell pull-cord on right pillar
  sculptDeskLamp(g, 112, 58, 20, 0xffcf5e);
  strand(
    g,
    [
      [121, 98, 39],
      [121, 72, 37],
    ],
    MAT.velvetCrimson,
    1
  );
  g.box(119, 96, 36, 123, 101, 40, MAT.brightBrass);

  return finish(id, g, ctx);
}

/**
 * 2. `c8_shop_furn_pelt_stretcher_frame` (兽皮绷晒架)
 * Wide mortise-and-tenon pine & birch upright frame with splayed trestle base,
 * coopered alum curing tub, hide-scraping tool trough, taut hemp-laced full beast
 * pelt (`drape`), curved fleshing knife, and bristle brush.
 */
function buildPeltStretcherFrame(id, ctx) {
  const g = grid(114, 118, 58, 0.016);

  // Splayed mortise-and-tenon timber trestle skids & floor platform (y = 0..10, z = 4..54 -> Z span = 51 >= 48!)
  for (const lx of [12, 101]) {
    g.box(lx - 4, 0, 4, lx + 4, 6, 54, MAT.darkOak);
    g.box(lx - 3, 6, 12, lx + 3, 10, 46, MAT.mediumOak);
    // Front & rear diagonal timber knee-braces locking upright posts
    strand(
      g,
      [
        [lx, 6, 8],
        [lx, 36, 24],
      ],
      MAT.pineWarm,
      2
    );
    strand(
      g,
      [
        [lx, 6, 50],
        [lx, 36, 28],
      ],
      MAT.pineWarm,
      2
    );
  }
  // Lower timber deck plank & trough rail uniting both trestles (x = 8..105, z = 14..50)
  g.box(8, 3, 18, 105, 7, 48, MAT.mediumOak);

  // Front-left coopered oak alum-and-salt curing tub (x = 18..40, z = 31..51, y = 7..25)
  turnSpindle(
    g,
    29,
    41,
    [
      [7, 8.5],
      [16, 10.0],
      [24, 10.5],
    ],
    MAT.pineWarm
  );
  fillOctagon(g, 29, 41, 11, 12, 10, MAT.darkIron);
  fillOctagon(g, 29, 41, 20, 21, 11, MAT.darkIron);
  fillOctagon(g, 29, 41, 23, 26, 8, MAT.alumSalt);

  // Front-right slatted birch bark & tanning-tool trough (x = 56..94, z = 33..50, y = 7..17)
  g.box(56, 7, 33, 94, 16, 50, MAT.birchLight);
  g.clearBox(59, 10, 36, 91, 17, 47);
  g.box(59, 10, 36, 75, 13, 47, MAT.strawBundle); // shredded birch-bark tanning meal
  g.box(77, 10, 38, 89, 15, 45, MAT.alumSalt);
  // Stiff bristle hide-brush resting across trough rim
  g.box(74, 16, 34, 86, 19, 39, MAT.walnutRich);
  g.box(75, 14, 35, 85, 16, 38, MAT.strawBundle);

  // Upright mortise-and-tenon heavy pine stretching frame (x = 10..103, y = 7..114, z = 23..29)
  g.box(10, 7, 23, 17, 114, 29, MAT.pineWarm); // west upright post
  g.box(96, 7, 23, 103, 114, 29, MAT.pineWarm); // east upright post
  g.box(7, 14, 22, 106, 20, 30, MAT.mediumOak); // lower tenon rail
  g.box(7, 105, 22, 106, 111, 30, MAT.mediumOak); // upper tenon rail
  // Pegged corner mortise gussets & iron bolts
  for (const cxCorner of [13, 99]) {
    for (const cyCorner of [17, 108]) {
      g.box(cxCorner - 4, cyCorner - 4, 21, cxCorner + 4, cyCorner + 4, 31, MAT.darkOak);
      g.box(cxCorner - 1, cyCorner - 1, 20, cxCorner + 1, cyCorner + 1, 32, MAT.darkIron);
    }
  }

  // Hanging curved steel fleshing knife & wooden hide-slicker on east post (x = 103..109)
  g.box(102, 78, 25, 107, 80, 27, MAT.agedBronze);
  g.box(105, 73, 25, 108, 81, 27, MAT.walnutDark);
  strand(
    g,
    [
      [106, 73, 26],
      [108, 63, 28],
      [105, 54, 26],
    ],
    MAT.forgedSteel,
    1
  );

  // Taut stretched hunter beast pelt suspended inside frame via continuous `drape` (x = 27..86, y = 30..96)
  drape(
    g,
    58,
    64,
    (ix, iy) => {
      const px = 28 + ix;
      const py = 31 + iy;
      const u = (ix - 29) / 29;
      const v = (iy - 32) / 32;
      // Natural waist narrowing & corner leg flares of a stretched beast hide
      const flare = 1 - 0.14 * (1 - v * v);
      const wx = Math.round(57 + u * 29 * flare);
      const sagZ = 26 + Math.round(Math.cos(u * 1.4) * Math.cos(v * 1.4) * 2.2);
      return [wx, py, sagZ];
    },
    MAT.peltRusset
  );

  // Dorsal dark spine stripe, pale fur belly border, neck/head tab & tail tab
  for (let y = 33; y <= 94; y += 1) {
    g.box(54, y, 27, 60, y, 29, MAT.peltDorsal);
    g.box(34, y, 25, 37, y, 26, MAT.peltBelly);
    g.box(77, y, 25, 80, y, 26, MAT.peltBelly);
  }
  g.box(50, 94, 25, 64, 101, 28, MAT.peltRusset); // head/neck pelt tab
  g.box(54, 23, 25, 60, 32, 28, MAT.peltDorsal); // tail tab

  // Radial hemp tension cords lacing the pelt edge eyelets to all four pine frame bars
  const laceAnchors = [
    [30, 94, 22, 105],
    [43, 96, 40, 105],
    [57, 100, 57, 105],
    [71, 96, 74, 105],
    [84, 94, 92, 105],
    [30, 32, 22, 20],
    [43, 31, 41, 20],
    [57, 24, 57, 20],
    [71, 31, 73, 20],
    [84, 32, 92, 20],
    [30, 86, 17, 90],
    [32, 70, 17, 72],
    [32, 54, 17, 54],
    [30, 38, 17, 35],
    [84, 86, 96, 90],
    [82, 70, 96, 72],
    [82, 54, 96, 54],
    [84, 38, 96, 35],
  ];
  for (const [x0, y0, x1, y1] of laceAnchors) {
    strand(
      g,
      [
        [x0, y0, 26],
        [x1, y1, 26],
      ],
      MAT.hempRope,
      1
    );
  }

  return finish(id, g, ctx);
}

/**
 * 3. `c8_shop_furn_mortar_dosing_desk` (药臼配平桌)
 * Camphorwood apothecary compounding desk with turned legs, slatted herb-basket
 * shelf, two-tier rear riser with spice drawers, blue-and-white porcelain jars &
 * glass dropper bottles, grid of oiled dosing papers, bluestone mortar, and brass steelyard.
 */
function buildMortarDosingDesk(id, ctx) {
  const g = grid(124, 88, 62, 0.016);

  // Six turned camphorwood legs + perimeter H-stretchers & slatted under-shelf (y = 0..46)
  for (const lx of [10, 62, 114]) {
    for (const lz of [12, 50]) {
      turnSpindle(
        g,
        lx,
        lz,
        [
          [0, 3.2],
          [5, 2.4],
          [11, 3.4],
          [32, 2.6],
          [45, 3.2],
        ],
        MAT.darkOak
      );
    }
    g.box(lx - 2, 10, 12, lx + 2, 13, 50, MAT.mediumOak);
  }
  g.box(10, 10, 12, 114, 13, 15, MAT.mediumOak);
  g.box(10, 10, 47, 114, 13, 50, MAT.mediumOak);
  // Slatted bamboo drying rack & woven herb basket on under-shelf
  for (let x = 16; x <= 108; x += 6) {
    g.box(x, 13, 15, x + 3, 14, 47, MAT.bambooTray);
  }
  g.box(22, 14, 22, 48, 25, 42, MAT.strawBundle);
  g.box(25, 24, 25, 45, 27, 39, MAT.mossFoothill);

  // Desk apron & 8 front camphorwood prescription drawers with brass pulls (y = 33..46, z = 11..51)
  g.box(9, 33, 11, 115, 46, 51, MAT.camphorWood);
  for (let col = 0; col < 4; col += 1) {
    const dx = 14 + col * 25;
    for (const dy of [35, 41]) {
      g.box(dx, dy, 51, dx + 21, dy + 4, 52, MAT.mediumOak);
      g.box(dx + 9, dy + 1, 52, dx + 12, dy + 3, 53, MAT.brightBrass);
    }
  }

  // Tung-oiled camphorwood & walnut tabletop (y = 46..49, x = 6..118, z = 8..54)
  g.box(6, 46, 8, 118, 49, 54, MAT.walnutRich);
  g.box(9, 48, 11, 115, 49, 51, MAT.camphorWood);

  // Rear two-tier stepped apothecary gallery riser (z = 9..24, y = 50..72)
  g.box(8, 50, 9, 116, 61, 24, MAT.mediumOak);
  // Lower tier: 8 tilted herbal drawer cubbies with white porcelain label tags
  for (let i = 0; i < 8; i += 1) {
    const hx = 12 + i * 13;
    g.box(hx, 52, 23, hx + 10, 59, 25, MAT.camphorWood);
    g.box(hx + 3, 56, 25, hx + 7, 58, 26, MAT.oiledPaper);
    g.box(hx + 4, 53, 25, hx + 6, 54, 26, MAT.brightBrass);
  }
  // Upper shelf riser (z = 9..19, y = 61..70)
  g.box(8, 61, 9, 116, 64, 20, MAT.walnutDark);
  g.box(8, 50, 9, 116, 70, 11, MAT.walnutDark);

  // Five blue-and-white porcelain herb jars + three emerald/amber glass dropper bottles (y = 64..84)
  for (const jx of [18, 36, 54, 72]) {
    turnSpindle(
      g,
      jx,
      15,
      [
        [64, 3.8],
        [69, 5.2],
        [76, 4.8],
        [80, 3.0],
      ],
      MAT.porcelainWhite
    );
    fillOctagon(g, jx, 15, 70, 74, 5, MAT.porcelainCobalt);
    fillOctagon(g, jx, 15, 80, 83, 3, MAT.velvetCrimson);
  }
  for (const [bx, glow] of [
    [88, 0x62e3be],
    [99, 0xffbe54],
    [109, 0x62e3be],
  ]) {
    g.box(bx - 3, 64, 12, bx + 3, 76, 18, glow, 'emissive_glass');
    g.box(bx - 1, 76, 14, bx + 1, 81, 16, MAT.agedBronze);
  }

  // Worktop center (x = 42..84, z = 28..49): 2x3 array of oiled dosing papers with herbal powder mounds
  for (const px of [44, 58, 72]) {
    for (const pz of [29, 40]) {
      g.box(px, 50, pz, px + 10, 50, pz + 8, MAT.oiledPaper);
      g.ellipsoid(
        px + 5,
        51,
        pz + 4,
        3.2,
        2.0,
        2.6,
        (px + pz) % 2 === 0 ? MAT.mossFoothill : MAT.strawBundle
      );
    }
  }

  // Left worktop (x = 22, z = 38): Carved bluestone mortar & angled stone pestle
  turnSpindle(
    g,
    23,
    38,
    [
      [50, 5.5],
      [54, 7.8],
      [61, 8.5],
    ],
    MAT.bluestoneMortar
  );
  fillOctagon(g, 23, 38, 59, 61, 6, MAT.mossFoothill);
  strand(
    g,
    [
      [22, 58, 38],
      [30, 69, 43],
    ],
    MAT.graniteBase,
    2
  );

  // Right worktop (x = 92..112, z = 30..46): Brass milligram dosing steelyard (`戥子`) on walnut stand
  g.box(94, 50, 33, 104, 52, 43, MAT.walnutDark);
  g.box(98, 52, 37, 100, 68, 39, MAT.agedBronze);
  g.box(88, 66, 38, 111, 67, 38, MAT.brightBrass);
  // Suspended brass herb pan on left + sliding copper poise weight on right
  strand(
    g,
    [
      [90, 66, 38],
      [90, 56, 38],
    ],
    MAT.wroughtIron,
    1
  );
  fillOctagon(g, 90, 38, 55, 56, 4, MAT.brightBrass);
  g.box(106, 61, 37, 109, 66, 39, MAT.forgedCopper);

  return finish(id, g, ctx);
}

function fillOctagonCells(g, cx, cz, y0, y1, radius, color, innerVoid = -1, mat = 1) {
  const cut = Math.round(radius * 1.42);
  const inCut = innerVoid > 0 ? Math.round(innerVoid * 1.42) : -1;
  const rInt = Math.ceil(radius);
  const fn = typeof color === 'function' ? color : null;
  for (let dz = -rInt; dz <= rInt; dz += 1) {
    const az = Math.abs(dz);
    if (az > radius) continue;
    for (let dx = -rInt; dx <= rInt; dx += 1) {
      const ax = Math.abs(dx);
      if (ax > radius || ax + az > cut) continue;
      if (innerVoid > 0 && ax <= innerVoid && az <= innerVoid && ax + az <= inCut) continue;
      const px = cx + dx;
      const pz = cz + dz;
      for (let y = y0; y <= y1; y += 1) {
        g.set(px, y, pz, fn ? fn(px, y, pz) : color, mat);
      }
    }
  }
}

/**
 * 4. `c8_shop_furn_blade_test_dummy` (试剑木人桩)
 * Weighted stone-and-iron cross platform with whetstone water bucket, bare oak weapon-rest
 * deck & side trial sword rack, ironwood post wrapped in dense straw torso & bamboo-leather
 * test cuirass scored with diagonal blade-slash cuts, oak parry arms & iron kettle-helm.
 */
function buildBladeTestDummy(id, ctx) {
  const g = grid(90, 118, 68, 0.016);
  const cx = 42;
  const cz = 34;

  // Heavy weighted bluestone & iron-strapped cross timber base (y = 0..13, x = 10..82, z = 8..60)
  fillOctagonCells(g, cx, cz, 0, 6, 26, MAT.graniteBase);
  g.box(10, 0, cz - 7, 82, 6, cz + 7, MAT.graniteBase);
  g.box(cx - 7, 0, 8, cx + 7, 6, 60, MAT.graniteBase);
  g.box(14, 7, cz - 5, 78, 12, cz + 5, MAT.darkOak);
  g.box(cx - 5, 7, 12, cx + 5, 12, 56, MAT.darkOak);
  fillOctagonCells(g, cx, cz, 12, 16, 11, MAT.darkIron);

  // Bare front-right oak weapon-rest deck on cross base (x = 50..63, y = 0..12, z = 39..54)
  g.box(50, 0, 39, 63, 6, 54, MAT.graniteBase);
  g.box(50, 7, 39, 63, 12, 54, MAT.mediumOak);

  // Diagonal iron brace struts locking central dummy post into cross-base
  for (const [dx, dz] of [
    [-16, 0],
    [16, 0],
    [0, -16],
    [0, 16],
  ]) {
    strand(
      g,
      [
        [cx + dx, 11, cz + dz],
        [cx + Math.sign(dx) * 4, 28, cz + Math.sign(dz) * 4],
      ],
      MAT.wroughtIron,
      1
    );
  }

  // Front-left coopered whetstone water bucket on base arm (x = 12..30, z = 38..56, y = 0..24)
  g.box(12, 0, 38, 30, 6, 56, MAT.graniteBase);
  turnSpindle(
    g,
    21,
    47,
    [
      [6, 6.2],
      [15, 7.2],
      [22, 7.8],
    ],
    MAT.mediumOak
  );
  fillOctagonCells(g, 21, 47, 19, 21, 6, MAT.waterShimmer);
  g.box(13, 21, 45, 29, 24, 49, MAT.bluestoneMortar);

  // East-side oak trial-sword rack holding two steel test blades (x = 64..80, z = 18..50, y = 0..72)
  g.box(64, 0, 18, 80, 6, 50, MAT.graniteBase);
  for (const rz of [22, 46]) {
    g.box(68, 6, rz - 2, 73, 56, rz + 2, MAT.darkOak);
  }
  g.box(66, 20, 20, 75, 23, 48, MAT.mediumOak);
  g.box(66, 48, 20, 75, 51, 48, MAT.mediumOak);
  for (const sz of [29, 39]) {
    g.box(69, 10, sz - 1, 72, 58, sz + 1, MAT.forgedSteel);
    g.box(66, 58, sz - 2, 75, 60, sz + 2, MAT.agedBronze);
    g.box(69, 60, sz - 1, 72, 69, sz + 1, MAT.leatherTan);
    g.box(68, 69, sz - 2, 73, 72, sz + 2, MAT.brightBrass);
  }

  // Central heavy ironwood trunk post (y = 14..112)
  turnSpindle(
    g,
    cx,
    cz,
    [
      [14, 5.5],
      [42, 5.2],
      [98, 4.8],
      [110, 3.5],
    ],
    MAT.walnutDark
  );

  // Densely bundled golden-straw dummy torso (y = 38..94)
  turnSpindle(
    g,
    cx,
    cz,
    [
      [38, 10.5],
      [48, 13.5],
      [78, 14.5],
      [92, 11.0],
    ],
    MAT.strawBundle
  );

  // Laced cowhide & bamboo-slat brigandine test cuirass + chainmail skirt (y = 43..86)
  fillOctagonCells(g, cx, cz, 43, 50, 14, MAT.wroughtIron);
  for (let y = 51; y <= 86; y += 1) {
    const slatMat = y % 6 === 0 ? MAT.hempRope : (y >> 1) % 2 === 0 ? MAT.leatherTan : MAT.bambooTray;
    fillOctagonCells(g, cx, cz, y, y, 15, slatMat);
  }
  strand(
    g,
    [
      [cx - 10, 78, cz + 14],
      [cx + 9, 60, cz + 14],
    ],
    MAT.strawBundle,
    2
  );
  strand(
    g,
    [
      [cx - 8, 66, cz + 15],
      [cx + 10, 53, cz + 14],
    ],
    MAT.velvetCrimson,
    1
  );

  // Twin horizontal oak parrying arms with iron collars & leather impact pads (y = 74..80)
  g.box(14, 74, cz - 3, 66, 80, cz + 3, MAT.mediumOak);
  for (const ax of [16, 26, 56, 64]) {
    g.box(ax - 1, 73, cz - 4, ax + 1, 81, cz + 4, ax === 26 || ax === 56 ? MAT.darkIron : MAT.leatherTan);
  }

  // Straw-stuffed burlap head & dented iron kettle-helm at dummy crest (y = 94..115)
  g.ellipsoid(cx, 102, cz, 8.5, 9.0, 8.5, MAT.canvasSack);
  fillOctagonCells(g, cx, cz, 105, 108, 12, MAT.wroughtIron);
  turnSpindle(
    g,
    cx,
    cz,
    [
      [108, 9.5],
      [113, 7.0],
      [116, 2.5],
    ],
    MAT.darkIron
  );

  return finish(id, g, ctx);
}

/**
 * 5. `c8_shop_furn_movable_type_press` (活字印书台)
 * Heavy walnut & iron gantry press bench, sliding carriage rails with lead movable-type
 * form & angled parchment tympan frame, thick brass power screw with long pull-bar &
 * iron platen, side inking stone with leather rollers, and drying broadsheet rack (`drape`).
 */
function buildMovableTypePress(id, ctx) {
  const g = grid(102, 116, 78, 0.017);

  // Heavy walnut & iron press bench base (x = 22..84, z = 10..68, y = 0..45)
  for (const lx of [25, 81]) {
    for (const lz of [13, 42, 65]) {
      g.box(lx - 3, 0, lz - 3, lx + 3, 44, lz + 3, MAT.walnutDark);
    }
    g.box(lx - 2, 8, 13, lx + 2, 12, 65, MAT.walnutRich);
  }
  g.box(23, 8, 12, 83, 12, 16, MAT.walnutRich);
  g.box(23, 8, 62, 83, 12, 66, MAT.walnutRich);
  // Under-bench paper plank & stacked reams of blank parchment broadsheets (y = 12..24)
  g.box(26, 12, 16, 80, 14, 62, MAT.mediumOak);
  g.box(32, 15, 22, 54, 24, 48, MAT.parchmentSheet);
  g.box(58, 15, 24, 76, 22, 46, MAT.oiledPaper);

  // Main press bed plank & twin sliding steel carriage rails extending forward (y = 43..49, z = 8..72)
  g.box(22, 42, 10, 84, 46, 68, MAT.walnutRich);
  for (const rx of [35, 71]) {
    g.box(rx - 2, 46, 8, rx + 2, 49, 72, MAT.darkIron);
    g.box(rx - 1, 49, 8, rx + 1, 50, 72, MAT.forgedSteel);
  }
  // Front rounce crank wheel driving the sliding type-carriage (x = 82..88, y = 44, z = 50)
  g.box(72, 44, 49, 88, 46, 51, MAT.darkIron);
  g.box(87, 38, 49, 89, 46, 51, MAT.wroughtIron);
  g.box(88, 37, 49, 94, 40, 51, MAT.honeyOak);

  // Sliding oak coffin carriage, lead movable-type matrix & hinged tympan leaf (z = 26..73)
  g.box(32, 50, 24, 74, 54, 64, MAT.darkOak);
  g.box(36, 54, 34, 70, 57, 60, MAT.wroughtIron); // iron chase frame
  // Composed rows of lead-tin movable type blocks inside the chase
  for (let z = 36; z <= 58; z += 3) {
    for (let x = 38; x <= 68; x += 4) {
      g.box(x, 55, z, x + 2, 58, z + 1, (x + z) % 2 === 0 ? MAT.leadType : MAT.forgedSteel);
    }
  }
  // Hinged walnut & parchment tympan frame tilted upward at the front end (z = 61..73, y = 54..76)
  for (let h = 0; h <= 20; h += 1) {
    const tz = 61 + Math.round(h * 0.55);
    g.box(35, 54 + h, tz, 71, 55 + h, tz + 1, MAT.mediumOak);
    if (h >= 3 && h <= 17) {
      g.box(38, 54 + h, tz, 68, 55 + h, tz, MAT.parchmentSheet);
    }
  }

  // Towering twin walnut gantry cheeks & iron-bolted head beam (x = 24..82, z = 24..34, y = 46..113)
  for (const gx of [27, 79]) {
    g.box(gx - 4, 46, 24, gx + 4, 110, 34, MAT.walnutDark);
    g.box(gx - 5, 46, 23, gx + 5, 51, 35, MAT.darkIron);
    g.box(gx - 5, 96, 23, gx + 5, 106, 35, MAT.darkIron);
    g.box(gx - 3, 110, 25, gx + 3, 113, 33, MAT.agedBronze);
  }
  g.box(22, 97, 23, 84, 106, 35, MAT.walnutDark);
  g.box(24, 78, 25, 82, 83, 33, MAT.mediumOak); // lower guide bridge

  // Square-threaded brass central power screw, angled pull-bar lever & heavy iron platen (x = 53)
  turnSpindle(
    g,
    53,
    29,
    [
      [66, 3.8],
      [96, 3.8],
      [112, 3.0],
    ],
    MAT.brightBrass
  );
  for (let y = 69; y <= 94; y += 4) {
    fillOctagon(g, 53, 29, y, y + 1, 5, MAT.agedBronze);
  }
  // Heavy suspended cast-iron platen plate & four corner guide tie-rods (y = 62..67)
  g.box(38, 62, 20, 68, 66, 38, MAT.darkIron);
  for (const [px, pz] of [
    [40, 22],
    [66, 22],
    [40, 36],
    [66, 36],
  ]) {
    g.box(px - 1, 66, pz - 1, px + 1, 79, pz + 1, MAT.wroughtIron);
  }
  // Sweeping forged-iron & turned-wood pressman's pull bar (y = 72..76)
  strand(
    g,
    [
      [53, 73, 29],
      [74, 73, 44],
      [92, 74, 55],
    ],
    MAT.wroughtIron,
    2
  );
  strand(
    g,
    [
      [83, 74, 50],
      [95, 74, 57],
    ],
    MAT.honeyOak,
    3
  );

  // East cantilevered inking stone table & twin pine-soot leather ink rollers (x = 83..98, z = 18..42)
  g.box(82, 42, 18, 98, 46, 42, MAT.walnutRich);
  strand(
    g,
    [
      [83, 28, 30],
      [96, 42, 30],
    ],
    MAT.walnutDark,
    2
  );
  g.box(84, 46, 20, 96, 48, 40, MAT.obsidianTouch); // pine-soot ink slab
  for (const rz of [25, 34]) {
    g.box(85, 48, rz - 2, 95, 52, rz + 2, MAT.leatherTan);
    g.box(89, 51, rz - 6, 91, 53, rz - 2, MAT.birchLight);
  }

  // West drying frame with freshly printed guild broadsheets hung via continuous `drape` (x = 6..23)
  g.box(6, 0, 18, 24, 5, 56, MAT.walnutDark);
  for (const pz of [20, 54]) {
    g.box(8, 5, pz - 2, 12, 86, pz + 2, MAT.mediumOak);
  }
  g.box(8, 82, 18, 24, 86, 56, MAT.mediumOak);
  for (const [bx, sheetMat] of [
    [13, MAT.parchmentSheet],
    [19, MAT.oiledPaper],
  ]) {
    g.box(bx - 1, 82, 22, bx + 1, 85, 52, MAT.birchLight);
    drape(
      g,
      26,
      30,
      (iz, iy) => [
        bx + Math.round(Math.sin(iy * 0.22) * 1.2),
        82 - iy,
        24 + iz,
      ],
      sheetMat
    );
  }

  return finish(id, g, ctx);
}

/**
 * 6. `c8_shop_furn_dough_proof_cabinet` (发酵醒面箱) — W12 Articulated (+A, hollow 5-shelf cavity, twin hinged glazed doors, <= 3 DC)
 */
function buildDoughProofCabinet(id, ctx = {}) {
  const vs = 0.016;

  function stampDoorLeaf(target, x0, x1, handleX) {
    target.box(x0, 26, 46, x1, 111, 47, MAT.birchLight);
    for (const [py0, py1] of [
      [31, 47],
      [50, 66],
      [69, 85],
      [88, 106],
    ]) {
      target.clearBox(x0 + 4, py0, 46, x1 - 4, py1, 48);
      target.box(x0 + 4, py0, 47, x1 - 4, py1, 47, 0xc9ebf0, 'emissive_glass');
    }
    target.box(handleX, 64, 48, handleX + 2, 72, 49, MAT.brightBrass);
  }

  function stampStaticCarcass(target, includeDoors) {
    for (const fx of [12, 82]) {
      for (const fz of [12, 44]) {
        target.box(fx - 4, 0, fz - 4, fx + 4, 6, fz + 4, MAT.darkOak);
      }
    }
    target.box(8, 6, 8, 86, 11, 48, MAT.mediumOak);

    // Genuinely hollowed insulated pine carcass: back wall (z=9..12), west wall (x=9..12), east wall (x=82..85), hollow chamber (x=13..81, z=13..45)
    target.box(9, 11, 9, 85, 113, 12, MAT.pineWarm);
    target.box(9, 11, 9, 12, 113, 46, MAT.pineWarm);
    target.box(82, 11, 9, 85, 113, 46, MAT.pineWarm);
    target.box(7, 113, 7, 87, 119, 49, MAT.mediumOak);
    // Flat bare honey-oak top deck (y=120..121 -> surfaceTopY = 122 * 0.016 = 1.952m) + rear gallery lip at z=10..12
    target.box(10, 120, 10, 84, 121, 46, MAT.honeyOak);
    target.box(10, 122, 10, 84, 123, 12, MAT.mediumOak);

    for (const cxStrap of [8, 84]) {
      for (const cyStrap of [11, 60, 110]) {
        target.box(cxStrap, cyStrap, 8, cxStrap + 2, cyStrap + 4, 47, MAT.brightBrass);
      }
    }

    // Bottom warm-water copper steam basin & front louvered brass vent apron (y = 11..25)
    target.box(16, 11, 15, 78, 20, 41, MAT.forgedCopper);
    target.clearBox(19, 14, 18, 75, 21, 38);
    target.box(19, 14, 18, 75, 18, 38, MAT.waterShimmer);
    target.box(13, 11, 43, 81, 24, 46, MAT.mediumOak);
    for (let y = 14; y <= 21; y += 3) {
      target.box(20, y, 46, 74, y + 1, 47, MAT.agedBronze);
    }
    target.box(13, 24, 13, 81, 25, 45, MAT.darkOak);

    // Five woven-bamboo & white-linen proofing shelves inside the hollow chamber loaded with rising dough boules
    const trayYs = [32, 49, 66, 83, 100];
    for (const [tIdx, ty] of trayYs.entries()) {
      target.box(13, ty - 1, 14, 81, ty, 43, MAT.bambooTray);
      target.box(16, ty + 1, 16, 78, ty + 1, 41, MAT.linenWhite);
      for (let col = 0; col < 4; col += 1) {
        for (let row = 0; row < 2; row += 1) {
          const dx = 23 + col * 16;
          const dz = 22 + row * 13;
          const doughPaint = (col + row + tIdx) % 3 === 0 ? MAT.parchmentSheet : MAT.doughWhite;
          target.ellipsoid(dx, ty + 4, dz, 5.2, 3.8, 4.4, doughPaint);
          target.box(dx - 2, ty + 7, dz, dx + 2, ty + 8, dz, MAT.alumSalt);
        }
      }
    }

    // Side-mounted brass hourglass proof timer on east wall (x = 86..90)
    target.box(85, 66, 24, 89, 88, 34, MAT.walnutDark);
    target.box(86, 68, 26, 90, 70, 32, MAT.brightBrass);
    target.box(86, 84, 26, 90, 86, 32, MAT.brightBrass);
    turnSpindle(target, 88, 29, [[70, 2.4], [77, 1.0], [84, 2.4]], MAT.sandTerrain);

    if (includeDoors) {
      stampDoorLeaf(target, 13, 46, 43);
      stampDoorLeaf(target, 48, 81, 49);
    }
  }

  const fullGrid = grid(94, 126, 54, vs);
  stampStaticCarcass(fullGrid, true);
  if ('lodLevel' in ctx) {
    fullGrid.pruneFloatingVoxels({ policy: 'largest_component' });
    return finish(id, fullGrid, ctx);
  }

  const bodyGrid = grid(94, 126, 54, vs);
  stampStaticCarcass(bodyGrid, false);
  bodyGrid.pruneFloatingVoxels({ policy: 'largest_component' });

  const leftDoorGrid = grid(94, 126, 54, vs);
  stampDoorLeaf(leftDoorGrid, 13, 46, 43);

  const rightDoorGrid = grid(94, 126, 54, vs);
  stampDoorLeaf(rightDoorGrid, 48, 81, 49);

  return buildArticulatedDualHandleP2(
    id,
    fullGrid,
    bodyGrid,
    [
      { node: 'door_left', grid: leftDoorGrid },
      { node: 'door_right', grid: rightDoorGrid },
    ],
    ctx
  );
}

/**
 * 7. `c8_shop_furn_silk_bolt_rack` (绸缎卷布架)
 * Carved rosewood stepped A-frame four-bar display rack, front measuring & shears
 * shelf, and four cascading silk/brocade/satin bolts hung with continuous gap-free
 * `drape` sheets in crimson, peacock-blue, imperial-gold, and indigo.
 */
function buildSilkBoltRack(id, ctx) {
  const g = grid(124, 112, 62, 0.016);
  const qS = (fn) => (x, y, z) => fn(x & ~3, y & ~3, z & ~3);
  const S = {
    rosewoodDeep: qS(MAT.rosewoodDeep),
    rosewoodWarm: qS(MAT.rosewoodWarm),
    brightBrass: qS(MAT.brightBrass),
    forgedSteel: qS(MAT.forgedSteel),
    jadeCeladon: qS(MAT.jadeCeladon),
    velvetCrimson: qS(MAT.velvetCrimson),
    birchLight: qS(MAT.birchLight),
    silkCrimson: qS(MAT.silkCrimson),
    silkGold: qS(MAT.silkGold),
    silkIndigo: qS(MAT.silkIndigo),
    linenWhite: qS(MAT.linenWhite),
    silkPeacock: qS(MAT.silkPeacock),
    baizeEmerald: qS(MAT.baizeEmerald),
  };

  // Carved rosewood shoe skids & front draper's measuring shelf (y = 0..24, z = 8..54)
  for (const sx of [12, 111]) {
    g.box(sx - 4, 0, 8, sx + 4, 6, 54, S.rosewoodDeep);
    g.box(sx - 3, 6, 12, sx + 3, 10, 50, S.rosewoodWarm);
    // Stepped A-frame front & rear slanted uprights rising to scroll finial crest (y = 8..108)
    strand(
      g,
      [
        [sx, 8, 46],
        [sx, 102, 24],
      ],
      S.rosewoodDeep,
      3
    );
    strand(
      g,
      [
        [sx, 8, 12],
        [sx, 102, 20],
      ],
      S.rosewoodDeep,
      3
    );
    g.box(sx - 3, 48, 15, sx + 3, 52, 37, S.rosewoodWarm);
    turnSpindle(
      g,
      sx,
      22,
      [
        [101, 3.8],
        [106, 2.4],
        [109, 1.2],
      ],
      S.brightBrass
    );
  }

  // Lower reserve-bolt deck & front measuring/shears ledge (y = 10..22, x = 12..111)
  g.box(12, 10, 14, 111, 13, 50, S.rosewoodWarm);
  g.box(10, 20, 40, 113, 23, 53, S.rosewoodDeep);
  // Brass-inlaid yardstick, heavy tailor's shears & two reserve cloth rolls on lower deck
  g.box(20, 23, 44, 68, 24, 47, S.brightBrass);
  strand(
    g,
    [
      [82, 24, 44],
      [96, 24, 49],
    ],
    S.forgedSteel,
    1
  );
  strand(
    g,
    [
      [82, 24, 49],
      [96, 24, 44],
    ],
    S.forgedSteel,
    1
  );
  for (let x = 22; x <= 62; x += 1) {
    g.ellipsoid(x, 17, 24, 1.0, 4.0, 4.0, S.jadeCeladon);
  }
  for (let x = 68; x <= 102; x += 1) {
    g.ellipsoid(x, 17, 25, 1.0, 4.2, 4.2, S.velvetCrimson);
  }

  // Four stepped beechwood roller bars with turned brass end-collars
  const bars = [
    { y: 38, z: 38 },
    { y: 58, z: 33 },
    { y: 78, z: 28 },
    { y: 98, z: 23 },
  ];
  for (const b of bars) {
    g.box(8, b.y - 1, b.z - 1, 115, b.y + 1, b.z + 1, S.birchLight);
    g.box(6, b.y - 2, b.z - 2, 10, b.y + 2, b.z + 2, S.brightBrass);
    g.box(113, b.y - 2, b.z - 2, 117, b.y + 2, b.z + 2, S.brightBrass);
  }

  // Rolled silk bolt cores wrapped on the four stepped bars + 4 continuous `drape` cascades!
  const bolts = [
    // Tier 4 (Top bar y=98, z=23): Crimson cloud-brocade cascading on left & right
    { x0: 18, w: 38, barY: 98, barZ: 23, drop: 44, mat: S.silkCrimson, trim: S.silkGold },
    { x0: 66, w: 38, barY: 98, barZ: 23, drop: 38, mat: S.silkIndigo, trim: S.linenWhite },
    // Tier 3 (y=78, z=28): Peacock-blue damask & Imperial-gold satin
    { x0: 24, w: 34, barY: 78, barZ: 28, drop: 38, mat: S.silkPeacock, trim: S.silkGold },
    { x0: 64, w: 36, barY: 78, barZ: 28, drop: 36, mat: S.silkGold, trim: S.silkCrimson },
    // Tier 2 (y=58, z=33): Emerald-celadon satin & Crimson brocade
    { x0: 19, w: 36, barY: 58, barZ: 33, drop: 32, mat: S.baizeEmerald, trim: S.silkGold },
    { x0: 63, w: 38, barY: 58, barZ: 33, drop: 30, mat: S.silkCrimson, trim: S.silkGold },
    // Tier 1 (y=38, z=38): Indigo woven linen & Moon-ivory silk cascading to front ledge
    { x0: 22, w: 34, barY: 38, barZ: 38, drop: 17, mat: S.silkIndigo, trim: S.silkGold },
    { x0: 64, w: 34, barY: 38, barZ: 38, drop: 17, mat: S.linenWhite, trim: S.silkPeacock },
  ];

  for (const bt of bolts) {
    // Thick rolled fabric core around the wooden axle bar
    for (let x = bt.x0; x <= bt.x0 + bt.w; x += 1) {
      g.ellipsoid(x, bt.barY, bt.barZ, 1.0, 3.6, 3.6, bt.mat);
    }
    // Continuous bidirectional `drape` waterfall of pleated silk hanging down the front!
    drape(
      g,
      bt.w,
      bt.drop,
      (ix, iy) => {
        const px = bt.x0 + ix;
        const py = bt.barY - iy;
        const pleat = Math.sin(ix * 0.3) * (0.55 + (iy / bt.drop) * 1.05);
        const pz = bt.barZ + 3 + Math.round(pleat + (iy / bt.drop) * 2.0);
        return [px, py, pz];
      },
      bt.mat
    );
    // Decorative brocade hem band along bottom edge of draped cloth
    const hemY = bt.barY - bt.drop;
    for (let ix = 0; ix <= bt.w; ix += 1) {
      const pleat = Math.sin(ix * 0.3) * 1.6;
      const pz = bt.barZ + 3 + Math.round(pleat + 2.0);
      g.set(bt.x0 + ix, hemY, pz, bt.trim);
    }
  }

  return finish(id, g, ctx);
}

/**
 * 8. `c8_shop_furn_pitch_resonance_desk` (调音共鸣台)
 * Spruce-and-walnut luthier workbench with hollow acoustic resonator box & carved
 * sound ports underneath, felt-clamped half-built spruce lute soundboard exposing
 * internal bracing ribs, rear graduated row of 7 brass tuning forks, wood planes,
 * chisels, and copper rosin-glue pot over a gentle spirit lamp.
 */
function buildPitchResonanceDesk(id, ctx) {
  const g = grid(118, 88, 60, 0.016);

  // Turned walnut corner legs & foot stretchers (y = 0..46, x = 8..110, z = 10..50)
  for (const lx of [11, 107]) {
    for (const lz of [13, 47]) {
      turnSpindle(
        g,
        lx,
        lz,
        [
          [0, 3.4],
          [7, 2.5],
          [14, 3.4],
          [44, 2.8],
        ],
        MAT.walnutDark
      );
    }
    g.box(lx - 2, 9, 13, lx + 2, 12, 47, MAT.walnutRich);
  }

  // Under-bench hollow maple/spruce acoustic resonance chamber (x = 15..103, y = 16..43, z = 15..45)
  g.box(15, 16, 15, 103, 43, 45, MAT.sprucePale);
  g.box(14, 15, 14, 104, 18, 46, MAT.walnutRich);
  g.clearBox(19, 19, 19, 99, 41, 41); // hollow acoustic cavity!
  // Carved acoustic sound-holes on front spruce panel (z = 42..46)
  for (const fx of [36, 82]) {
    g.clearBox(fx - 2, 23, 41, fx + 2, 37, 46);
    relief(g, fx - 5, 21, 45, 10, 18, MAT.walnutDark);
  }
  // Center carved sound rosette on resonator front
  fillOctagon(g, 59, 45, 25, 35, 6, MAT.walnutDark);
  g.clearBox(57, 28, 41, 61, 32, 46);

  // Spruce & walnut spliced luthier benchtop (y = 44..48, x = 6..112, z = 8..52)
  g.box(6, 44, 8, 112, 48, 52, MAT.walnutDark);
  g.box(9, 47, 11, 109, 48, 49, MAT.sprucePale);

  // Rear walnut tool & tuning-fork gallery rack (z = 9..19, y = 49..83)
  g.box(8, 49, 9, 110, 56, 19, MAT.walnutRich);
  g.box(8, 49, 9, 110, 74, 12, MAT.walnutDark);
  g.box(8, 66, 11, 68, 69, 18, MAT.sprucePale); // maple resonator bar for tuning forks

  // Graduated row of 7 precision brass & steel standard tuning forks (x = 14..62, y = 69..85)
  for (let i = 0; i < 7; i += 1) {
    const tx = 15 + i * 7;
    const forkTop = 85 - i;
    const forkMat = i % 2 === 0 ? MAT.brightBrass : MAT.forgedSteel;
    g.box(tx, 68, 14, tx, 73, 15, forkMat); // stem
    g.box(tx - 2, 73, 14, tx + 2, 74, 15, forkMat); // yoke
    g.box(tx - 2, 74, 14, tx - 2, forkTop, 15, forkMat); // left prong
    g.box(tx + 2, 74, 14, tx + 2, forkTop, 15, forkMat); // right prong
  }

  // Racked wood-planes & brass-ferruled luthier chisels on right half of backboard (x = 72..106)
  g.box(70, 62, 11, 108, 64, 18, MAT.walnutRich);
  for (let i = 0; i < 5; i += 1) {
    const cxTool = 74 + i * 7;
    g.box(cxTool, 54, 14, cxTool + 1, 64, 15, MAT.forgedSteel);
    g.box(cxTool, 64, 14, cxTool + 1, 66, 15, MAT.brightBrass);
    g.box(cxTool - 1, 66, 13, cxTool + 2, 73, 16, MAT.rosewoodWarm);
  }

  // Benchtop center-left (x = 20..76, z = 24..46): Green felt cradle & half-carved spruce lute soundboard!
  g.box(22, 49, 25, 74, 51, 45, MAT.baizeEmerald);
  // Pear-shaped spruce lute belly clamped face-up exposing internal scalloped tone-bars
  for (let dx = -21; dx <= 21; dx += 1) {
    const u = (dx + 21) / 42; // 0 = wide body, 1 = tapered neck end
    const halfZ = Math.max(3, Math.round(10 * Math.sin(Math.pow(1 - u * 0.72, 0.8) * Math.PI * 0.85)));
    g.box(48 + dx, 51, 35 - halfZ, 48 + dx, 52, 35 + halfZ, MAT.sprucePale);
  }
  // Carved internal spruce tone-bars (acoustic bracing) & brass G-clamps holding the soundboard
  strand(
    g,
    [
      [33, 53, 28],
      [55, 53, 42],
    ],
    MAT.birchLight,
    1
  );
  strand(
    g,
    [
      [33, 53, 42],
      [55, 53, 28],
    ],
    MAT.birchLight,
    1
  );
  fillOctagon(g, 54, 35, 52, 53, 3, MAT.walnutDark); // soundboard rosette
  for (const [cxClamp, czClamp] of [
    [28, 35],
    [66, 35],
  ]) {
    g.box(cxClamp - 1, 48, czClamp - 2, cxClamp + 1, 58, czClamp + 2, MAT.agedBronze);
    g.box(cxClamp - 3, 56, czClamp - 1, cxClamp + 3, 58, czClamp + 1, MAT.brightBrass);
  }
  // Miniature walnut block-plane & curled wood shavings beside soundboard
  g.box(12, 49, 32, 19, 53, 37, MAT.walnutDark);
  g.box(14, 53, 34, 17, 56, 35, MAT.forgedSteel);

  // Benchtop right (x = 84..106, z = 25..44): Copper rosin-and-hide-glue warming pot & tuning crank
  g.box(86, 49, 26, 98, 52, 38, MAT.darkIron);
  g.box(89, 51, 29, 95, 54, 35, 0xff9e3b, 'emissive_lamp'); // warm spirit burner
  for (const [lx, lz] of [
    [87, 27],
    [97, 27],
    [87, 37],
    [97, 37],
  ]) {
    g.box(lx, 52, lz, lx, 57, lz, MAT.wroughtIron);
  }
  turnSpindle(
    g,
    92,
    32,
    [
      [55, 4.5],
      [60, 5.8],
      [64, 5.0],
    ],
    MAT.forgedCopper
  );
  g.box(90, 63, 30, 94, 65, 34, MAT.silkGold); // amber rosin glue
  // Peg-string winder crank on front right corner
  g.box(84, 49, 42, 96, 51, 45, MAT.rosewoodWarm);
  g.box(95, 50, 43, 99, 54, 45, MAT.brightBrass);

  return finish(id, g, ctx);
}

/**
 * 9. `c8_shop_furn_bullion_assay_table` (金秤验币桌)
 * Heavy oak assay desk with emerald baize pad & fireproof basalt slab, glass-hooded
 * precision brass assay balance, obsidian touchstone streaked with gold/silver trails,
 * rack of 10 alloy test needles, copper coin-sorting chute, spirit blowpipe lamp & magnifier.
 */
function buildBullionAssayTable(id, ctx) {
  const g = grid(112, 84, 58, 0.016);

  // Four fluted oak legs, perimeter stretchers & lockable weight-box drawers (y = 0..46)
  for (const lx of [10, 102]) {
    for (const lz of [12, 46]) {
      g.box(lx - 3, 0, lz - 3, lx + 3, 45, lz + 3, MAT.darkOak);
      g.box(lx - 4, 0, lz - 4, lx + 4, 4, lz + 4, MAT.agedBronze);
    }
    g.box(lx - 2, 10, 12, lx + 2, 13, 46, MAT.mediumOak);
  }
  g.box(10, 10, 11, 102, 13, 14, MAT.mediumOak);
  g.box(10, 33, 11, 102, 45, 47, MAT.mediumOak);
  for (const dx of [16, 46, 76]) {
    g.box(dx, 35, 47, dx + 22, 43, 48, MAT.walnutDark);
    g.box(dx + 9, 38, 48, dx + 13, 41, 49, MAT.brightBrass);
  }

  // Heavy oak tabletop with inset emerald baize cloth (left/center) & fireproof basalt slab (right)
  g.box(6, 45, 8, 106, 48, 50, MAT.darkOak);
  g.box(10, 48, 11, 74, 49, 47, MAT.baizeEmerald);
  g.box(75, 48, 11, 102, 49, 47, MAT.basaltStone);

  // Centerpiece (x = 34..70, z = 13..35, y = 49..80): Glazed brass wind-shield assay balance case!
  g.box(34, 49, 13, 70, 52, 35, MAT.walnutDark);
  // Four corner brass posts & top brass frame of wind-shield vitrine
  for (const px of [35, 69]) {
    for (const pz of [14, 34]) {
      g.box(px, 52, pz, px + 1, 78, pz + 1, MAT.brightBrass);
    }
  }
  g.box(35, 78, 14, 70, 80, 35, MAT.agedBronze);
  // Translucent glass wind-shield panes on back, left, right & top (front lower sash open for weighing)
  g.box(37, 52, 14, 68, 77, 14, 0xb8e4ed, 'emissive_glass');
  g.box(35, 52, 16, 35, 77, 33, 0xb8e4ed, 'emissive_glass');
  g.box(70, 52, 16, 70, 77, 33, 0xb8e4ed, 'emissive_glass');
  g.box(37, 68, 34, 68, 77, 34, 0xb8e4ed, 'emissive_glass');
  // Precision brass analytical balance inside the glass case
  g.box(50, 52, 22, 55, 54, 26, MAT.agedBronze);
  g.box(52, 54, 24, 53, 73, 24, MAT.brightBrass);
  g.box(41, 71, 24, 64, 72, 24, MAT.goldBullion);
  for (const sx of [42, 63]) {
    g.box(sx, 59, 24, sx, 71, 24, MAT.wroughtIron);
    fillOctagon(g, sx, 24, 58, 59, 4, MAT.goldBullion);
  }

  // Left zone (x = 12..31): Obsidian touchstone streaked with gold/silver rubbings + 10 alloy test needles
  g.box(13, 50, 30, 29, 52, 44, MAT.obsidianTouch);
  g.box(16, 52, 33, 26, 52, 34, MAT.goldBullion); // 24k gold streak
  g.box(16, 52, 37, 25, 52, 38, MAT.brightBrass); // 18k alloy streak
  g.box(16, 52, 40, 26, 52, 41, MAT.silverIngot); // fine silver streak

  // Sloped walnut rack of 10 graduated gold/silver comparison needles (x = 12..30, z = 14..25)
  g.box(12, 50, 14, 30, 54, 24, MAT.walnutDark);
  for (let n = 0; n < 8; n += 1) {
    const nx = 14 + n * 2;
    g.box(nx, 54, 17, nx, 60, 19, n < 4 ? MAT.goldBullion : n < 6 ? MAT.brightBrass : MAT.silverIngot);
  }
  // Open calibrated brass micro-weight box in front of balance (x = 40..58, z = 38..45)
  g.box(40, 50, 38, 58, 53, 45, MAT.rosewoodDeep);
  for (let wx = 42; wx <= 55; wx += 3) {
    g.box(wx, 53, 40, wx + 1, 55, 42, MAT.goldBullion);
  }

  // Right fireproof basalt zone (x = 76..102): Spirit blowpipe lamp, copper coin chute & lens arm
  // 1) Sloped copper coin-sorting chute (x = 77..99, z = 33..45)
  for (let step = 0; step <= 18; step += 1) {
    const sy = 50 + Math.round((18 - step) * 0.35);
    g.box(78 + step, 50, 35, 78 + step, sy + 2, 43, MAT.forgedCopper);
  }
  g.box(82, 54, 37, 92, 56, 41, MAT.silverIngot);
  // 2) Brass blowpipe spirit-lamp & crucible block (x = 79..90, z = 16..26)
  turnSpindle(
    g,
    83,
    21,
    [
      [50, 4.0],
      [55, 4.5],
      [58, 2.2],
    ],
    MAT.brightBrass
  );
  g.box(82, 58, 20, 85, 62, 22, 0xffaa3b, 'emissive_lamp');
  g.box(91, 50, 18, 97, 54, 24, MAT.charcoalBed ?? MAT.basaltStone);
  // 3) Articulated brass jeweler's magnifying lens arm (x = 96, z = 28)
  g.box(95, 50, 27, 99, 53, 31, MAT.agedBronze);
  strand(
    g,
    [
      [97, 53, 29],
      [97, 65, 29],
      [88, 66, 29],
    ],
    MAT.brightBrass,
    1
  );
  fillOctagon(g, 86, 29, 65, 66, 4, MAT.agedBronze);
  fillOctagon(g, 86, 29, 65, 66, 2, 0xb8e4ed, -1, 'emissive_glass');

  return finish(id, g, ctx);
}

/**
 * 10. `c8_shop_furn_specimen_glass_case` (标本玻璃柜)
 * Carved mahogany drawer credenza base, four-sided brass-mullioned glazed specimen
 * vitrine divided into three display chambers showcasing an amethyst geode cluster &
 * fossil nautilus, branching red coral & crystal horn, and a mounted rock-hawk specimen.
 */
function buildSpecimenGlassCase(id, ctx) {
  const g = grid(94, 124, 60, 0.016);

  // Carved mahogany cabriole feet & camphor-sealed specimen drawer credenza (y = 0..36)
  for (const fx of [12, 82]) {
    for (const fz of [12, 48]) {
      g.box(fx - 4, 0, fz - 4, fx + 4, 8, fz + 4, MAT.rosewoodDeep);
      g.box(fx - 3, 0, fz - 3, fx + 3, 3, fz + 3, MAT.agedBronze);
    }
  }
  g.box(10, 8, 10, 84, 35, 50, MAT.rosewoodWarm);
  g.box(8, 34, 8, 86, 38, 52, MAT.rosewoodDeep);
  // Twin camphor-sealed front specimen drawers with brass label frames
  for (const dx of [14, 50]) {
    g.box(dx, 13, 50, dx + 30, 30, 51, MAT.rosewoodDeep);
    relief(g, dx + 2, 15, 51, 26, 12, MAT.agedBronze);
    g.box(dx + 12, 20, 52, dx + 18, 23, 53, MAT.brightBrass);
  }

  // Four-sided brass-and-mahogany vitrine frame + central brass specimen stanchion (y = 38..112)
  for (const px of [10, 82]) {
    for (const pz of [10, 48]) {
      g.box(px, 38, pz, px + 2, 112, pz + 2, MAT.agedBronze);
    }
  }
  // Rear-center structural brass spine anchoring the 3 specimen shelves solidly (`components === 1`)
  g.box(45, 38, 11, 49, 112, 15, MAT.agedBronze);

  // Crown mahogany & brass pediment cornice (y = 112..122)
  g.box(8, 112, 8, 86, 117, 52, MAT.rosewoodDeep);
  g.box(12, 117, 12, 82, 120, 48, MAT.rosewoodWarm);
  g.box(36, 117, 9, 58, 122, 51, MAT.agedBronze);

  // Two intermediate brass-trimmed display shelves (y = 62 and y = 87)
  for (const sy of [62, 87]) {
    g.box(12, sy, 12, 82, sy + 2, 48, MAT.rosewoodWarm);
    g.box(11, sy, 11, 83, sy + 2, 13, MAT.brightBrass);
    g.box(11, sy, 47, 83, sy + 2, 49, MAT.brightBrass);
  }

  // Tier 1 Specimens (y = 38..61): Purple amethyst geode cluster + coiled nautilus shell fossil
  // 1a) Velvet plinth + multi-spire amethyst geode (x = 27, z = 30)
  g.box(18, 38, 22, 36, 41, 38, MAT.velvetCrimson);
  g.box(23, 40, 38, 31, 42, 40, MAT.parchmentSheet); // specimen tag
  fillOctagon(g, 27, 30, 41, 46, 7, MAT.basaltStone);
  for (const [ax, az, topY] of [
    [25, 28, 57],
    [30, 29, 55],
    [27, 33, 59],
    [23, 32, 52],
    [31, 33, 53],
  ]) {
    g.box(ax - 2, 44, az - 2, ax + 2, topY, az + 2, MAT.amethystGeode);
  }
  // 1b) Coiled golden-limestone nautilus fossil on oak cradle (x = 65, z = 30)
  g.box(56, 38, 23, 74, 41, 37, MAT.walnutDark);
  g.box(61, 40, 37, 69, 42, 39, MAT.parchmentSheet);
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 8.2) {
        const ang = Math.atan2(dy, dx);
        const chamber = Math.round((ang + Math.PI) * 3 + r * 0.7) % 3 === 0;
        g.box(
          65 + dx,
          50 + dy,
          28,
          65 + dx,
          50 + dy,
          32,
          chamber ? MAT.sandHighland : MAT.sandTerrain
        );
      }
    }
  }

  // Tier 2 Specimens (y = 64..86): Branching crimson coral tree + crystallized beast horn
  // 2a) Branching crimson coral tree (x = 28, z = 30)
  fillOctagon(g, 28, 30, 64, 67, 6, MAT.graniteBase);
  strand(g, [[28, 67, 30], [28, 82, 30]], MAT.coralBranch, 2);
  strand(g, [[28, 72, 30], [20, 81, 26]], MAT.coralBranch, 1);
  strand(g, [[28, 74, 30], [36, 83, 33]], MAT.coralBranch, 1);
  strand(g, [[28, 76, 30], [23, 84, 35]], MAT.coralBranch, 1);
  // 2b) Swept crystal-veined beast horn on brass crutches (x = 64, z = 30)
  g.box(56, 64, 26, 74, 66, 34, MAT.walnutDark);
  g.box(60, 66, 29, 61, 73, 31, MAT.brightBrass);
  g.box(69, 66, 29, 70, 73, 31, MAT.brightBrass);
  strand(
    g,
    [
      [55, 72, 30],
      [64, 75, 29],
      [73, 81, 31],
      [77, 84, 30],
    ],
    MAT.jadeCeladon,
    2
  );

  // Tier 3 Specimen (y = 89..110): Mounted Rock-Hawk taxidermy with spread wings on driftwood perch!
  g.box(34, 89, 25, 60, 92, 35, MAT.walnutDark);
  strand(g, [[37, 92, 30], [57, 95, 30]], MAT.mediumOak, 2); // driftwood perch branch
  // Hawk torso, golden talons, spread wings, fanned tail & hooked beak
  g.ellipsoid(47, 99, 30, 5.0, 6.5, 5.5, MAT.peltRusset);
  g.ellipsoid(47, 100, 33, 3.5, 5.0, 3.0, MAT.peltBelly); // breast plumage
  g.ellipsoid(47, 106, 32, 3.2, 3.2, 3.5, MAT.peltDorsal); // head
  g.box(46, 105, 35, 48, 107, 38, MAT.goldBullion); // hooked raptor beak
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [47 + s * 4, 101, 30],
        [47 + s * 14, 106, 27],
        [47 + s * 22, 103, 25],
      ],
      MAT.peltDorsal,
      2
    );
    strand(
      g,
      [
        [47 + s * 6, 98, 29],
        [47 + s * 18, 100, 26],
      ],
      MAT.peltRusset,
      2
    );
  }
  g.box(44, 89, 36, 50, 91, 38, MAT.brightBrass);

  // Four-sided translucent琉璃 glass panes enclosing the vitrine (`'emissive_glass'`)
  for (const zPane of [11, 49]) {
    g.box(13, 39, zPane, 81, 61, zPane, 0xb2e3eb, 'emissive_glass');
    g.box(13, 65, zPane, 81, 86, zPane, 0xb2e3eb, 'emissive_glass');
    g.box(13, 90, zPane, 81, 111, zPane, 0xb2e3eb, 'emissive_glass');
    g.box(46, 38, zPane, 48, 112, zPane, MAT.brightBrass); // vertical brass mullion
  }
  for (const xPane of [11, 83]) {
    g.box(xPane, 39, 13, xPane, 61, 47, 0xb2e3eb, 'emissive_glass');
    g.box(xPane, 65, 13, xPane, 86, 47, 0xb2e3eb, 'emissive_glass');
    g.box(xPane, 90, 13, xPane, 111, 47, 0xb2e3eb, 'emissive_glass');
  }

  return finish(id, g, ctx);
}

/**
 * 11. `c8_shop_furn_guild_dossier_cabinet` (公会档案柜) — W12 Articulated (+A, hollow drawer & cubby cavities, sliding dossier bank + hinged vault grille door, <= 3 DC)
 */
function buildGuildDossierCabinet(id, ctx = {}) {
  const vs = 0.017;

  function stampSlidingDrawerBank(target) {
    const colX = 43;
    for (let row = 0; row < 3; row += 1) {
      const dy = 9 + row * 12;
      for (let sub = 0; sub < 2; sub += 1) {
        const dx = colX + sub * 14;
        // Hollow 3D oak drawer tray filled with wax-sealed parchment dossiers
        target.box(dx, dy, 15, dx + 12, dy + 1, 36, MAT.mediumOak);
        target.box(dx, dy + 2, 15, dx, dy + 7, 36, MAT.darkOak);
        target.box(dx + 12, dy + 2, 15, dx + 12, dy + 7, 36, MAT.darkOak);
        target.box(dx + 1, dy + 2, 15, dx + 11, dy + 7, 16, MAT.darkOak);
        target.box(dx + 2, dy + 2, 18, dx + 10, dy + 6, 34, MAT.parchmentSheet);
        target.box(dx + 4, dy + 6, 26, dx + 8, dy + 7, 30, MAT.velvetCrimson);
        // Brass-labeled drawer front faceplate & pull handle
        target.box(dx, dy, 37, dx + 12, dy + 9, 38, MAT.mediumOak);
        target.box(dx + 3, dy + 5, 39, dx + 9, dy + 8, 39, MAT.brightBrass);
        target.box(dx + 4, dy + 6, 39, dx + 8, dy + 7, 39, MAT.parchmentSheet);
        target.box(dx + 5, dy + 2, 39, dx + 7, dy + 3, 40, MAT.agedBronze);
      }
    }
    // Internal vertical oak runner linking the 3-row center dossier drawer unit into 1 rigid sliding submesh
    target.box(43, 9, 36, 44, 41, 37, MAT.darkOak);
    target.box(68, 9, 36, 69, 41, 37, MAT.darkOak);
  }

  function stampVaultDoor(target) {
    // Hinged iron-latticed dark-oak classified-dossier security door over left upper cubby column (x=10..38, y=46..111, z=37..38)
    target.box(10, 46, 37, 38, 111, 38, MAT.darkOak);
    target.clearBox(14, 51, 37, 34, 106, 39);
    // Horizontal & vertical wrought-iron lattice bars allowing clear sight into the hollowed scroll shelves behind!
    for (let x = 16; x <= 32; x += 4) {
      target.box(x, 51, 37, x + 1, 106, 38, MAT.darkIron);
    }
    for (let y = 58; y <= 100; y += 14) {
      target.box(14, y, 37, 34, y + 1, 38, MAT.darkIron);
    }
    // Brass hinges on left stile (x=10) & brass lock-plate handle on right stile (x=35..37)
    target.box(10, 54, 39, 11, 58, 39, MAT.brightBrass);
    target.box(10, 98, 39, 11, 102, 39, MAT.brightBrass);
    target.box(35, 75, 39, 37, 82, 40, MAT.brightBrass);
  }

  function stampStaticCarcass(target, includeMovables) {
    // Heavy dark-oak cabinet base plinth & right-column step-stool runner (y = 0..7; step-stool at x=73..103 clears central sliding drawers x=43..69!)
    target.box(6, 0, 6, 106, 7, 38, MAT.darkOak);
    target.box(73, 0, 36, 103, 4, 51, MAT.darkOak);

    // Hollowed three-column archive carcass (back wall z=7..10, 4 vertical dividers x=7,39,71,102)
    target.box(7, 7, 7, 105, 113, 10, MAT.walnutDark);
    for (const sx of [7, 39, 71, 102]) {
      target.box(sx, 7, 7, sx + 3, 113, 37, MAT.darkOak);
    }
    // Crown cornice & flat bare oak top deck (y = 120 -> surfaceTopY = 121 * 0.017 = 2.057m, bare on x=10..42 & 70..102, z=10..34!)
    target.box(5, 113, 5, 107, 118, 39, MAT.walnutDark);
    target.box(8, 118, 8, 104, 120, 36, MAT.darkOak);
    target.box(46, 114, 38, 66, 122, 41, MAT.agedBronze);
    target.box(52, 116, 40, 60, 120, 42, MAT.goldBullion);

    // Riveted wrought-iron corner straps
    for (const ix of [6, 104]) {
      target.box(ix, 0, 6, ix + 2, 114, 9, MAT.darkIron);
      target.box(ix, 0, 35, ix + 2, 114, 38, MAT.darkIron);
      for (let y = 10; y <= 106; y += 16) {
        target.box(ix, y, 38, ix + 2, y + 2, 39, MAT.brightBrass);
      }
    }

    // Lower 3 rows (y = 8..44): hollowed drawer rails; col=0 & col=2 have static closed drawers, col=1 is hollowed pocket for sliding dossier bank!
    for (let col = 0; col < 3; col += 1) {
      const colX = 11 + col * 32;
      for (let row = 0; row < 3; row += 1) {
        const dy = 9 + row * 12;
        target.box(colX - 1, dy - 1, 11, colX + 28, dy - 1, 36, MAT.walnutDark);
        if (col === 1) {
          // Guide cleats inside hollow central drawer cavity
          target.box(colX - 1, dy, 11, colX, dy + 1, 36, MAT.darkOak);
          target.box(colX + 27, dy, 11, colX + 28, dy + 1, 36, MAT.darkOak);
        } else {
          for (let sub = 0; sub < 2; sub += 1) {
            const dx = colX + sub * 14;
            target.box(dx, dy, 36, dx + 12, dy + 9, 38, MAT.mediumOak);
            target.box(dx + 3, dy + 5, 38, dx + 9, dy + 8, 39, MAT.brightBrass);
            target.box(dx + 4, dy + 6, 39, dx + 8, dy + 7, 39, MAT.parchmentSheet);
            target.box(dx + 5, dy + 2, 38, dx + 7, dy + 3, 39, MAT.agedBronze);
          }
        }
      }
    }

    // Upper 4 shelves (y = 46..112): 12 deep hollow archive cubbies stocked with rolled parchment dossiers
    const cubbyYs = [46, 62, 78, 94];
    for (const [rIdx, cyShelf] of cubbyYs.entries()) {
      target.box(8, cyShelf - 2, 10, 104, cyShelf - 1, 36, MAT.darkOak);
      for (let col = 0; col < 3; col += 1) {
        const colX = 11 + col * 32;
        target.box(colX + 13, cyShelf, 11, colX + 14, cyShelf + 13, 35, MAT.walnutRich);
        for (let slot = 0; slot < 6; slot += 1) {
          const sx = colX + 1 + slot * 4 + (slot >= 3 ? 2 : 0);
          const zTip = (col === 0 ? 32 : 33) + ((slot + rIdx + col) % 3);
          const scrollMat = (slot + rIdx) % 2 === 0 ? MAT.parchmentSheet : MAT.oiledPaper;
          target.box(sx, cyShelf, 13, sx + 3, cyShelf + 3, zTip, scrollMat);
          target.box(sx, cyShelf + 5, 13, sx + 3, cyShelf + 8, zTip - 1, scrollMat);
          if ((slot + col + rIdx) % 2 === 0 && col > 0) {
            const tagMat = (slot + col) % 3 === 0 ? MAT.velvetCrimson : MAT.silkIndigo;
            target.box(sx + 1, cyShelf - 1, zTip, sx + 2, cyShelf + 2, zTip + 1, tagMat);
          }
        }
        if (col > 0) {
          target.box(colX + 9, cyShelf - 2, 36, colX + 18, cyShelf - 1, 37, MAT.brightBrass);
        }
      }
    }

    // Two-step oak archive footstool aligned purely in front of right column (x = 74..102, z = 36..51)
    target.box(74, 4, 36, 102, 13, 51, MAT.mediumOak);
    target.box(74, 4, 36, 102, 21, 44, MAT.honeyOak);
    for (const bx of [74, 100]) {
      target.box(bx, 4, 49, bx + 2, 13, 51, MAT.darkIron);
      target.box(bx, 13, 42, bx + 2, 21, 44, MAT.darkIron);
    }
    target.box(79, 22, 37, 97, 23, 43, MAT.velvetCrimson);
    target.box(80, 24, 38, 96, 24, 42, MAT.parchmentSheet);

    if (includeMovables) {
      stampSlidingDrawerBank(target);
      stampVaultDoor(target);
    }
  }

  const fullGrid = grid(112, 124, 56, vs);
  stampStaticCarcass(fullGrid, true);
  if ('lodLevel' in ctx) {
    fullGrid.pruneFloatingVoxels({ policy: 'largest_component' });
    return finish(id, fullGrid, ctx);
  }

  const bodyGrid = grid(112, 124, 56, vs);
  stampStaticCarcass(bodyGrid, false);
  bodyGrid.pruneFloatingVoxels({ policy: 'largest_component' });

  const drawerGrid = grid(112, 124, 56, vs);
  stampSlidingDrawerBank(drawerGrid);

  const doorGrid = grid(112, 124, 56, vs);
  stampVaultDoor(doorGrid);

  return buildArticulatedDualHandleP2(
    id,
    fullGrid,
    bodyGrid,
    [
      { node: 'dossier_drawer_bank', grid: drawerGrid },
      { node: 'classified_vault_door', grid: doorGrid },
    ],
    ctx
  );
}

/**
 * 12. `c8_shop_furn_tactical_sand_table` (地图沙盘桌)
 * Eight-legged bronze-shod ironwood command table with direct scanline-filled 3D sand-and-stone
 * mountain pass citadel & cerulean river (boxes <= 150, zero stamp_density_outlier), plus a flat
 * West brass-trimmed oak tactical map-folio work-shelf (y = 45 -> surfaceTopY = 0.828m, >= 0.43m headroom).
 */
function buildTacticalSandTable(id, ctx) {
  const g = grid(136, 70, 90, 0.018);

  // Eight heavy bronze-shod ironwood legs & perimeter stretchers (x shifted to 16..127 so x=2..15 is the cantilevered West map-folio deck!)
  const legXs = [16, 53, 90, 127];
  const legZs = [8, 81];
  for (const lx of legXs) {
    for (const lz of legZs) {
      g.box(lx - 4, 0, lz - 4, lx + 4, 5, lz + 4, MAT.agedBronze);
      g.box(lx - 3, 5, lz - 3, lx + 3, 42, lz + 3, MAT.darkOak);
    }
    g.box(lx - 2, 10, 8, lx + 2, 14, 81, MAT.walnutRich);
  }
  g.box(16, 10, 7, 127, 14, 11, MAT.walnutRich);
  g.box(16, 10, 78, 127, 14, 82, MAT.walnutRich);

  // Under-table campaign map-scroll rack & rolled parchment charts (solid merged boxes instead of 150 ellipsoid slices)
  g.box(53, 14, 14, 90, 16, 75, MAT.mediumOak);
  for (const [mx, pMat] of [
    [59, MAT.parchmentSheet],
    [69, MAT.oiledPaper],
    [79, MAT.parchmentSheet],
  ]) {
    g.box(mx - 2, 17, 20, mx + 2, 21, 68, pMat);
    g.box(mx - 3, 16, 44, mx + 3, 22, 46, MAT.velvetCrimson);
  }

  // Flat West brass-trimmed oak tactical map-folio side shelf (x = 2..14, z = 16..73, top solid voxel y = 45 -> surfaceTopY = 46 * 0.018 = 0.828m, 100% clear above!)
  g.box(2, 42, 16, 15, 45, 73, MAT.mediumOak);
  g.box(2, 43, 16, 3, 44, 73, MAT.agedBronze);
  g.box(4, 34, 24, 13, 41, 27, MAT.walnutDark);
  g.box(4, 34, 62, 13, 41, 65, MAT.walnutDark);

  // Massive brass-armored table frame & high sand-basin coaming walls (y = 38..52, x = 14..131, z = 4..85)
  g.box(14, 38, 4, 131, 45, 85, MAT.walnutDark);
  g.box(14, 45, 4, 131, 52, 11, MAT.mediumOak); // north rim
  g.box(14, 45, 78, 131, 52, 85, MAT.mediumOak); // south rim
  g.box(14, 45, 4, 19, 52, 85, MAT.mediumOak); // west rim
  g.box(124, 45, 4, 131, 52, 85, MAT.mediumOak); // east rim
  for (const cxCorner of [14, 124]) {
    for (const czCorner of [4, 78]) {
      g.box(cxCorner, 44, czCorner, cxCorner + 7, 53, czCorner + 7, MAT.agedBronze);
    }
  }
  g.box(28, 52, 7, 116, 53, 8, MAT.brightBrass);
  g.box(28, 52, 81, 116, 53, 82, MAT.brightBrass);

  // Sculpted 3D Frontier Terrain Relief inside Sand Basin via direct fillColP2 (ZERO g.box per-cell bloat -> boxes < 120!)
  for (let z = 12; z <= 77; z += 1) {
    for (let x = 20; x <= 123; x += 1) {
      const riverCenterZ = 45 + Math.sin((x - 20) * 0.055) * 12;
      const distRiver = Math.abs(z - riverCenterZ);

      const hillNW = 14 * Math.exp(-((x - 42) ** 2 + (z - 24) ** 2) / 220);
      const hillNE = 16 * Math.exp(-((x - 92) ** 2 + (z - 25) ** 2) / 250);
      const hillSE = 9 * Math.exp(-((x - 102) ** 2 + (z - 64) ** 2) / 260);
      const duneWave = 1.6 * Math.sin(x * 0.14) * Math.cos(z * 0.16);

      if (distRiver < 3.6) {
        fillColP2(g, x, 45, 47, z, distRiver < 1.6 ? MAT.riverGlaze : MAT.waterShimmer);
      } else {
        const elev = Math.max(0, Math.round(hillNW + hillNE + hillSE + duneWave));
        const topY = Math.min(63, 48 + elev);
        const surfMat =
          elev >= 10
            ? MAT.graniteBase
            : elev >= 6
              ? MAT.sandHighland
              : elev >= 3
                ? MAT.mossFoothill
                : MAT.sandTerrain;
        fillColP2(g, x, 45, topY, z, surfMat);
      }
    }
  }

  // Miniature stone arch bridge spanning the river at x = 64..72
  const bridgeZ = Math.round(45 + Math.sin((68 - 20) * 0.055) * 12);
  g.box(64, 47, bridgeZ - 5, 72, 51, bridgeZ + 5, MAT.graniteBase);
  g.box(63, 51, bridgeZ - 5, 73, 52, bridgeZ - 4, MAT.bluestoneMortar);
  g.box(63, 51, bridgeZ + 4, 73, 52, bridgeZ + 5, MAT.bluestoneMortar);

  // Miniature crenellated stone frontier fortress guarding the north mountain pass (x = 60..76, z = 18..28)
  g.box(60, 48, 18, 76, 57, 28, MAT.bluestoneMortar);
  g.clearBox(63, 52, 21, 73, 58, 25);
  for (const [tx, tz] of [
    [59, 17],
    [74, 17],
    [59, 26],
    [74, 26],
  ]) {
    g.box(tx, 48, tz, tx + 3, 60, tz + 3, MAT.graniteBase);
  }

  // Red vs Blue tactical army pennant flags planted across the relief terrain
  const flags = [
    [50, 34, MAT.velvetCrimson],
    [58, 38, MAT.velvetCrimson],
    [68, 32, MAT.velvetCrimson],
    [80, 36, MAT.velvetCrimson],
    [48, 60, MAT.silkIndigo],
    [64, 62, MAT.silkIndigo],
    [76, 58, MAT.silkIndigo],
    [88, 64, MAT.silkIndigo],
  ];
  for (const [fx, fz, flagMat] of flags) {
    g.box(fx, 47, fz, fx, 61, fz, MAT.birchLight);
    g.box(fx + 1, 57, fz, fx + 5, 61, fz, flagMat);
  }

  // Tactical croupier push-rake & unrolled campaign scroll resting on south coaming
  g.box(30, 52, 79, 62, 53, 80, MAT.birchLight);
  g.box(61, 52, 76, 63, 54, 83, MAT.walnutDark);
  g.box(100, 52, 78, 118, 54, 84, MAT.parchmentSheet);

  // Four corner brass illumination candle sconces on main basin corners (x = 17 & 128 -> keeps West shelf x=2..14 100% clear!)
  for (const [cxLamp, czLamp] of [
    [17, 7],
    [128, 7],
    [17, 82],
    [128, 82],
  ]) {
    sculptDeskLamp(g, cxLamp, 53, czLamp, 0xffd269);
  }

  return finish(id, g, ctx);
}

/**
 * 13. `c8_shop_furn_bounty_payout_wicket` (悬赏结算窗)
 * Semi-enclosed walnut & brass guild bursar wicket counter, projecting cream-marble
 * coin-counting sill, left urgent-subjugation wooden plaque board, semicircular
 * brass-barred payout window under overhanging carved guild signboard, coin sacks,
 * vermilion seal box, verification bell & warm hanging lamp.
 */
function buildBountyPayoutWicket(id, ctx) {
  const g = grid(124, 118, 60, 0.017);

  // Heavy walnut & brass counter base (y = 0..55, x = 6..118, z = 10..48)
  g.box(6, 0, 10, 118, 5, 48, MAT.walnutDark);
  g.box(8, 5, 12, 116, 54, 46, MAT.walnutRich);
  // Front decorative fielded panels & brass corner mouldings
  for (const px of [13, 48, 83]) {
    g.box(px, 10, 46, px + 28, 48, 47, MAT.walnutDark);
    relief(g, px + 2, 12, 47, 24, 34, MAT.agedBronze);
  }
  // Rear clerk kneehole & locked payout strong-drawers
  g.clearBox(46, 5, 12, 84, 45, 30);
  for (const dy of [10, 24, 38]) {
    g.box(12, dy, 11, 42, dy + 10, 26, MAT.darkOak);
    g.box(25, dy + 4, 10, 29, dy + 6, 12, MAT.brightBrass);
    g.box(88, dy, 11, 112, dy + 10, 26, MAT.darkOak);
    g.box(98, dy + 4, 10, 102, dy + 6, 12, MAT.brightBrass);
  }

  // Walnut counter deck & projecting polished cream-marble payout sill (y = 54..58, z = 6..54)
  g.box(5, 54, 8, 119, 57, 50, MAT.walnutDark);
  g.box(40, 56, 28, 92, 59, 55, MAT.marbleCream);
  g.box(39, 55, 54, 93, 58, 56, MAT.agedBronze);

  // Upper semi-enclosed guild wicket partition facade (y = 58..112, z = 41..47)
  // Left closed noticeboard wall (x = 8..43), center arched wicket (x = 44..88), right pier (x = 89..116)
  g.box(8, 58, 41, 43, 106, 46, MAT.walnutRich);
  g.box(89, 58, 41, 116, 106, 46, MAT.walnutRich);
  // Side return privacy wings extending backward along Z (z = 16..42)
  g.box(8, 58, 18, 12, 104, 42, MAT.walnutRich);
  g.box(112, 58, 18, 116, 104, 42, MAT.walnutRich);

  // Fluted walnut pilasters & arched top cornice header (y = 104..115)
  for (const px of [7, 41, 89, 113]) {
    g.box(px, 58, 40, px + 4, 108, 48, MAT.walnutDark);
    g.box(px - 1, 98, 39, px + 5, 101, 49, MAT.brightBrass);
  }
  g.box(5, 106, 38, 119, 113, 50, MAT.walnutDark);
  g.box(4, 113, 37, 120, 115, 51, MAT.agedBronze);

  // Overhanging carved guild payout signboard plaque above arch (x = 43..89, y = 98..108, z = 48..52)
  g.box(43, 98, 48, 89, 108, 51, MAT.rosewoodDeep);
  relief(g, 45, 100, 51, 42, 6, MAT.goldBullion);
  for (const gx of [51, 61, 71, 80]) {
    g.box(gx, 102, 51, gx + 3, 104, 52, MAT.goldBullion);
  }

  // Semicircular brass-barred payout arch window (x = 45..88, y = 59..97)
  for (let x = 45; x <= 88; x += 1) {
    const dx = x - 66.5;
    const archY = 74 + Math.round(Math.sqrt(Math.max(0, 484 - dx * dx)) * 0.85);
    if (archY < 106) {
      g.box(x, archY, 41, x, 105, 46, MAT.walnutRich);
      g.box(x, archY - 1, 40, x, archY + 1, 47, MAT.agedBronze);
    }
  }
  // Vertical brass security bars leaving a 12-cell bottom hand-pass clearance (y = 70..96)
  g.box(45, 70, 43, 88, 72, 44, MAT.brightBrass);
  for (let x = 49; x <= 84; x += 5) {
    g.box(x, 70, 43, x + 1, 96, 44, MAT.brightBrass);
  }

  // Left facade urgent subjugation bounty board pinned with 6 wooden & parchment plaques (x = 13..39)
  g.box(13, 63, 46, 39, 97, 48, MAT.darkOak);
  const notices = [
    [15, 83, MAT.parchmentSheet],
    [27, 82, MAT.honeyOak],
    [16, 68, MAT.oiledPaper],
    [28, 67, MAT.parchmentSheet],
  ];
  for (const [nx, ny, nMat] of notices) {
    g.box(nx, ny, 48, nx + 9, ny + 11, 49, nMat);
    g.box(nx + 4, ny + 9, 49, nx + 5, ny + 10, 50, MAT.velvetCrimson); // urgent red wax nail
  }

  // Sill & interior bursar desk props: subjugation token tray, stamp box, call-bell, coin bags & lamp
  // 1) Bronze proof-of-subjugation tray on marble sill (x = 48..62, z = 44..52)
  g.box(48, 59, 43, 62, 61, 52, MAT.agedBronze);
  g.box(51, 61, 46, 58, 63, 49, MAT.jadeCeladon); // monster fang/core token
  // 2) Brass verification call-bell on front right of marble sill (x = 84, z = 49)
  turnSpindle(
    g,
    84,
    49,
    [
      [59, 3.2],
      [62, 2.8],
      [64, 1.0],
    ],
    MAT.goldBullion
  );
  // 3) Plump tied canvas coin sacks, stacked gold coins & vermilion stamp box inside clerk counter
  for (const [bx, bz] of [
    [52, 22],
    [63, 20],
  ]) {
    turnSpindle(
      g,
      bx,
      bz,
      [
        [58, 4.5],
        [63, 5.5],
        [67, 2.2],
        [70, 3.2],
      ],
      MAT.canvasSack
    );
    g.box(bx - 2, 66, bz - 2, bx + 2, 67, bz + 2, MAT.velvetCrimson);
  }
  g.box(72, 58, 22, 82, 62, 30, MAT.rosewoodDeep); // vermilion ink seal box
  g.box(74, 62, 24, 80, 63, 28, MAT.velvetCrimson);
  // 4) Warm bursar desk lantern on right interior counter
  sculptDeskLamp(g, 100, 58, 26, 0xffd269);

  return finish(id, g, ctx);
}

/**
 * 14. `c8_shop_furn_pawnbroker_high_desk` (当铺高柜台)
 * Chest-high anti-climb dark rosewood & iron-studded pawnbroker counter, carved
 * fretwork privacy screen with central appraisal pass-opening, elevated two-step
 * rear appraiser platform (`掌柜踏台`), abacus, bamboo pawn-ticket holder, wooden seal
 * chest, crystal magnifier, and antique bronze ewer & jade bi-disc under appraisal.
 */
function buildPawnbrokerHighDesk(id, ctx) {
  const g = grid(126, 124, 62, 0.017);

  // Rear elevated two-step appraiser standing platform (`掌柜踏台`, z = 6..27, y = 0..18 -> Z span = 52 >= 32!)
  g.box(10, 0, 6, 116, 9, 27, MAT.darkOak); // first platform step
  g.box(12, 9, 13, 114, 18, 27, MAT.mediumOak); // second elevated standing deck
  for (const sx of [12, 63, 112]) {
    g.box(sx - 2, 0, 6, sx + 2, 9, 8, MAT.darkIron);
  }

  // Imposing chest-high anti-climb dark rosewood counter wall (y = 0..76, x = 6..120, z = 27..55)
  g.box(6, 0, 27, 120, 6, 55, MAT.walnutDark);
  g.box(8, 6, 28, 118, 74, 53, MAT.rosewoodDeep);

  // Customer-facing front (+Z = 53..55): vertical anti-climb iron battens, brass studs & carved panels
  for (const px of [14, 48, 82]) {
    g.box(px, 12, 53, px + 28, 66, 54, MAT.rosewoodWarm);
    relief(g, px + 3, 16, 54, 22, 46, MAT.agedBronze);
  }
  for (const bx of [8, 43, 78, 115]) {
    g.box(bx, 6, 52, bx + 3, 74, 55, MAT.darkIron);
    for (let y = 12; y <= 68; y += 10) {
      g.box(bx + 1, y, 55, bx + 2, y + 2, 56, MAT.brightBrass);
    }
  }

  // Rear appraiser side (z = 27..40, y = 18..72): padlocked pledge-storage cubbies & ledger drawers
  g.clearBox(46, 18, 27, 80, 62, 39); // elevated appraiser legroom alcove above standing platform
  for (const sideX of [13, 84]) {
    for (const cyBox of [22, 40, 56]) {
      g.box(sideX, cyBox, 27, sideX + 27, cyBox + 13, 38, MAT.walnutDark);
      g.box(sideX + 12, cyBox + 4, 25, sideX + 15, cyBox + 9, 28, MAT.brightBrass); // brass padlock
    }
  }

  // High rosewood & iron-bound appraisal counter top (y = 74..78, x = 4..122, z = 24..57)
  g.box(4, 74, 24, 122, 78, 57, MAT.walnutDark);
  g.box(7, 77, 27, 119, 78, 54, MAT.rosewoodWarm);

  // Carved rosewood fretwork privacy screen (`镂雕短屏格`) & central pass-through window (y = 78..120, z = 48..53)
  for (const px of [6, 44, 80, 116]) {
    g.box(px, 78, 48, px + 4, 116, 53, MAT.rosewoodDeep);
    g.box(px - 1, 114, 47, px + 5, 118, 54, MAT.agedBronze);
  }
  // Top carved cloud-scroll crown beam (y = 114..122)
  g.box(4, 115, 47, 122, 120, 54, MAT.rosewoodDeep);
  g.box(38, 119, 46, 88, 122, 55, MAT.agedBronze);

  // Left & Right pierced lattice fretwork panels (x = 10..44 and x = 84..116, y = 79..114)
  for (const [x0, x1] of [
    [10, 44],
    [84, 116],
  ]) {
    g.box(x0, 79, 49, x1, 83, 52, MAT.rosewoodWarm);
    g.box(x0, 110, 49, x1, 114, 52, MAT.rosewoodWarm);
    for (let x = x0 + 3; x <= x1 - 3; x += 6) {
      g.box(x, 83, 50, x + 2, 110, 51, MAT.rosewoodWarm);
    }
    for (let y = 88; y <= 105; y += 8) {
      g.box(x0, y, 50, x1, y + 2, 51, MAT.rosewoodWarm);
    }
  }
  // Central pass-through header architrave leaving y = 79..101 open for handing over pledges
  g.box(48, 102, 49, 80, 114, 52, MAT.rosewoodWarm);
  relief(g, 50, 104, 52, 28, 8, MAT.goldBullion);

  // Sliding baize-lined pledge pass-tray inside the central window (x = 53..73, z = 40..56)
  g.box(53, 79, 40, 73, 81, 56, MAT.walnutDark);
  g.box(55, 80, 42, 71, 81, 54, MAT.baizeEmerald);
  // Antique patinated bronze ewer & celadon jade disk placed on the pass-tray for appraisal!
  turnSpindle(
    g,
    60,
    47,
    [
      [81, 3.0],
      [85, 4.4],
      [90, 2.2],
      [94, 3.0],
    ],
    MAT.patinaBronze
  );
  strand(g, [[56, 85, 47], [54, 91, 47], [58, 93, 47]], MAT.agedBronze, 1); // ewer handle
  fillOctagon(g, 67, 49, 81, 86, 3, MAT.jadeCeladon); // celadon jade piece

  // Appraiser's elevated inner desk tools (z = 27..42, y = 79..96):
  // 1) Rosewood bead abacus (`算盘`, x = 30..46, z = 30..38)
  g.box(30, 79, 30, 46, 81, 38, MAT.walnutDark);
  for (let x = 32; x <= 44; x += 2) {
    g.box(x, 81, 31, x, 81, 37, MAT.brightBrass);
  }
  // 2) Bamboo pawn-ticket tally cup & wooden seal chest (x = 14..28, z = 30..42)
  g.box(14, 79, 30, 25, 87, 40, MAT.rosewoodDeep);
  g.box(18, 82, 29, 21, 85, 31, MAT.goldBullion);
  turnSpindle(
    g,
    27,
    43,
    [
      [79, 2.8],
      [88, 3.0],
    ],
    MAT.bambooTray
  );
  g.box(26, 88, 42, 28, 93, 44, MAT.parchmentSheet);
  // 3) Crystal appraisal magnifier & warm brass counter lamp on right inner corner (x = 84..110)
  g.box(82, 79, 32, 86, 81, 36, MAT.agedBronze);
  strand(g, [[84, 81, 34], [84, 90, 38], [76, 91, 43]], MAT.brightBrass, 1);
  fillOctagon(g, 75, 44, 90, 91, 3, 0xb8e4ed, -1, 'emissive_glass');
  sculptDeskLamp(g, 102, 79, 34, 0xffcc5c);

  return finish(id, g, ctx);
}

/* ============================================================================
 * Measured Tight LOD0 Spans & Contract-Compliant Part-2 Entry Upgrader
 * ========================================================================== */

export const PART2_FURNISHING_CONFIGS = Object.freeze({
  c8_shop_furn_bullion_grate_counter: {
    build: buildBullionGrateCounter,
    vs: 0.017,
    span: [126, 112, 51],
  },
  c8_shop_furn_pelt_stretcher_frame: {
    build: buildPeltStretcherFrame,
    vs: 0.016,
    span: [103, 115, 51],
  },
  c8_shop_furn_mortar_dosing_desk: {
    build: buildMortarDosingDesk,
    vs: 0.016,
    span: [113, 84, 47],
  },
  c8_shop_furn_blade_test_dummy: {
    build: buildBladeTestDummy,
    vs: 0.016,
    span: [73, 117, 53],
  },
  c8_shop_furn_movable_type_press: {
    build: buildMovableTypePress,
    vs: 0.017,
    span: [93, 114, 66],
  },
  c8_shop_furn_dough_proof_cabinet: {
    build: buildDoughProofCabinet,
    vs: 0.016,
    span: [84, 124, 43],
  },
  c8_shop_furn_silk_bolt_rack: {
    build: buildSilkBoltRack,
    vs: 0.016,
    span: [112, 110, 47],
  },
  c8_shop_furn_pitch_resonance_desk: {
    build: buildPitchResonanceDesk,
    vs: 0.016,
    span: [107, 86, 45],
  },
  c8_shop_furn_bullion_assay_table: {
    build: buildBullionAssayTable,
    vs: 0.016,
    span: [101, 81, 43],
  },
  c8_shop_furn_specimen_glass_case: {
    build: buildSpecimenGlassCase,
    vs: 0.016,
    span: [79, 123, 46],
  },
  c8_shop_furn_guild_dossier_cabinet: {
    build: buildGuildDossierCabinet,
    vs: 0.017,
    span: [103, 123, 47],
  },
  c8_shop_furn_tactical_sand_table: {
    build: buildTacticalSandTable,
    vs: 0.018,
    span: [132, 70, 86],
  },
  c8_shop_furn_bounty_payout_wicket: {
    build: buildBountyPayoutWicket,
    vs: 0.017,
    span: [117, 116, 49],
  },
  c8_shop_furn_pawnbroker_high_desk: {
    build: buildPawnbrokerHighDesk,
    vs: 0.017,
    span: [119, 123, 52],
  },
});

export const PART2_ASSIGNED_IDS = Object.freeze(Object.keys(PART2_FURNISHING_CONFIGS));

const W04_PART2_SUPPORT_SPECS = Object.freeze({
  c8_shop_furn_bullion_grate_counter: Object.freeze({
    role: 'counter',
    surfaceTopY: 0.986,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.629, z: -0.323, hx: 0.221, hz: 0.0595 }),
    ]),
  }),
  c8_shop_furn_blade_test_dummy: Object.freeze({
    role: 'workbench',
    surfaceTopY: 0.208,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.184, z: 0.216, hx: 0.08, hz: 0.096 }),
    ]),
  }),
  c8_shop_furn_bullion_assay_table: Object.freeze({
    role: 'desk',
    surfaceTopY: 0.8,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.168, z: 0.192, hx: 0.112, hz: 0.088 }),
    ]),
  }),
  c8_shop_furn_bounty_payout_wicket: Object.freeze({
    role: 'counter',
    surfaceTopY: 0.986,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.4505, z: -0.238, hx: 0.085, hz: 0.1615 }),
    ]),
  }),
});

const W11_PART2_SUPPORT_SPECS = Object.freeze({
  c8_shop_furn_mortar_dosing_desk: Object.freeze({
    role: 'desk',
    surfaceTopY: 0.8,
    supportRects: Object.freeze([
      Object.freeze({ x: 0, z: 0.328, hx: 0.84, hz: 0.048 }),
    ]),
  }),
  c8_shop_furn_movable_type_press: Object.freeze({
    role: 'workbench',
    surfaceTopY: 0.799,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.017, z: -0.408, hx: 0.2635, hz: 0.119 }),
    ]),
  }),
  c8_shop_furn_pawnbroker_high_desk: Object.freeze({
    role: 'counter',
    surfaceTopY: 1.343,
    supportRects: Object.freeze([
      Object.freeze({ x: 0, z: -0.0935, hx: 0.918, hz: 0.0425 }),
    ]),
  }),
  c8_shop_furn_pelt_stretcher_frame: Object.freeze({
    role: 'workbench',
    surfaceTopY: 0.224,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.128, z: 0.2, hx: 0.12, hz: 0.096 }),
    ]),
  }),
  c8_shop_furn_pitch_resonance_desk: Object.freeze({
    role: 'desk',
    surfaceTopY: 0.784,
    supportRects: Object.freeze([
      Object.freeze({ x: 0, z: 0.304, hx: 0.8, hz: 0.056 }),
    ]),
  }),
  c8_shop_furn_silk_bolt_rack: Object.freeze({
    role: 'shelf',
    surfaceTopY: 0.384,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.264, z: 0.312, hx: 0.568, hz: 0.048 }),
    ]),
  }),
  c8_shop_furn_specimen_glass_case: Object.freeze({
    role: 'shelf',
    surfaceTopY: 1.04,
    supportRects: Object.freeze([
      Object.freeze({ x: 0, z: 0.192, hx: 0.512, hz: 0.08 }),
    ]),
  }),
});

const W12_PART2_SUPPORT_SPECS = Object.freeze({
  c8_shop_furn_tactical_sand_table: Object.freeze({
    role: 'workbench',
    surfaceTopY: 0.828,
    supportRects: Object.freeze([
      Object.freeze({ x: -1.062, z: 0, hx: 0.09, hz: 0.45 }),
    ]),
  }),
});

const W12_PART2_ARTICULATED_SPECS = Object.freeze({
  c8_shop_furn_dough_proof_cabinet: Object.freeze({
    surfaceTopY: 1.952,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.024, z: 0.016, hx: 0.536, hz: 0.216 }),
    ]),
    motionClearanceM: 0.56,
    articulations: Object.freeze([
      Object.freeze({
        node: 'door_left',
        type: 'hinge',
        axis: Object.freeze([0, 1, 0]),
        pivot: Object.freeze([-0.568, 1.088, 0.288]),
        angle: -1.48,
        damping: 12,
      }),
      Object.freeze({
        node: 'door_right',
        type: 'hinge',
        axis: Object.freeze([0, 1, 0]),
        pivot: Object.freeze([0.504, 1.088, 0.288]),
        angle: 1.48,
        damping: 12,
      }),
    ]),
    storageProfile: Object.freeze({
      kind: 'cabinet',
      slots: 14,
      lockable: true,
      locked: false,
      lootTags: Object.freeze(['food', 'grain', 'bakery']),
    }),
    partSocketSpecs: Object.freeze([
      Object.freeze({
        node: 'door_left',
        xOff: -0.28,
        labelZh: '拉开左醒面柜门',
        exitLabelZh: '合上左醒面柜门',
      }),
      Object.freeze({
        node: 'door_right',
        xOff: 0.28,
        labelZh: '拉开右醒面柜门',
        exitLabelZh: '合上右醒面柜门',
      }),
    ]),
  }),
  c8_shop_furn_guild_dossier_cabinet: Object.freeze({
    surfaceTopY: 2.057,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.5015, z: -0.102, hx: 0.255, hz: 0.1955 }),
    ]),
    motionClearanceM: 0.50,
    articulations: Object.freeze([
      Object.freeze({
        node: 'dossier_drawer_bank',
        type: 'slide',
        axis: Object.freeze([0, 0, 1]),
        distance: 0.30,
        damping: 12,
      }),
      Object.freeze({
        node: 'classified_vault_door',
        type: 'hinge',
        axis: Object.freeze([0, 1, 0]),
        pivot: Object.freeze([-0.782, 1.326, 0.153]),
        angle: -1.45,
        damping: 12,
      }),
    ]),
    storageProfile: Object.freeze({
      kind: 'cabinet',
      slots: 24,
      lockable: true,
      locked: false,
      lootTags: Object.freeze(['scroll', 'dossier', 'ledger']),
    }),
    partSocketSpecs: Object.freeze([
      Object.freeze({
        node: 'dossier_drawer_bank',
        xOff: -0.02,
        labelZh: '拉开卷宗索引屉',
        exitLabelZh: '推回卷宗索引屉',
      }),
      Object.freeze({
        node: 'classified_vault_door',
        xOff: -0.46,
        labelZh: '拉开铁格密档柜门',
        exitLabelZh: '锁回铁格密档柜门',
      }),
    ]),
  }),
});


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _parseAtFwTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const raw = val.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw.slice(1), 16);
    if (/^0x[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw.slice(2), 16);
    if (/^[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw, 16);
  }
  return fallback;
}

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _normalizeAtFwGlassPane(p) {
  if (!p || typeof p !== 'object') return p;
  const needsTint =
    typeof p.tint === 'string' ||
    (p.tint === undefined && (p.tintHex !== undefined || p.colorHex !== undefined || p.color !== undefined));
  if (Array.isArray(p.position) && Array.isArray(p.size) && p.rot === undefined && !needsTint) {
    return p;
  }
  const position = Array.isArray(p.position)
    ? p.position
    : Array.isArray(p.pos)
      ? p.pos
      : Number.isFinite(p.cx)
        ? [p.cx, p.cy, p.cz]
        : null;
  const size = Array.isArray(p.size)
    ? p.size
    : Number.isFinite(p.w) && Number.isFinite(p.h)
      ? [p.w, p.h]
      : Number.isFinite(p.widthM) && Number.isFinite(p.heightM)
        ? [p.widthM, p.heightM]
        : null;
  if (!position || !size) return p;
  const rotation = Array.isArray(p.rotation)
    ? p.rotation
    : Array.isArray(p.rot)
      ? p.rot
      : [p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0];
  return Object.freeze({
    position: Object.freeze([...position]),
    size: Object.freeze([...size]),
    rotation: Object.freeze([...rotation]),
    tint: _parseAtFwTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
    ...(Number.isFinite(p.opacity) ? { opacity: p.opacity } : {}),
  });
}

function _normalizeAtFwClothPart(p, idx) {
  if (!p || typeof p !== 'object') return p;
  const pin = p.pin === 'left' ? 'left' : 'top';
  const hasBadPin = p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left';
  const needsTint =
    typeof p.tint === 'string' ||
    (p.tint === undefined && (p.color !== undefined || p.colorHex !== undefined || p.tintHex !== undefined));
  if (
    Array.isArray(p.position) &&
    Array.isArray(p.size) &&
    Array.isArray(p.rotation) &&
    !hasBadPin &&
    !needsTint &&
    Number.isFinite(p.amplitude) &&
    Number.isFinite(p.phase)
  ) {
    return p;
  }
  const size = Array.isArray(p.size)
    ? p.size
    : Number.isFinite(p.w) && Number.isFinite(p.h)
      ? [p.w, p.h]
      : Number.isFinite(p.widthM) && Number.isFinite(p.heightM)
        ? [p.widthM, p.heightM]
        : null;
  let position = null;
  if (Array.isArray(p.position)) {
    position = p.position;
  } else if (Array.isArray(p.pos)) {
    position = p.pos;
  } else if (Array.isArray(p.anchor) && size) {
    const centerY = pin === 'top' ? +(p.anchor[1] - size[1] * 0.5).toFixed(5) : p.anchor[1];
    position = [p.anchor[0], centerY, p.anchor[2]];
  } else if (Number.isFinite(p.cx)) {
    position = [p.cx, p.cy, p.cz];
  }
  if (!position || !size) return p;
  const idStr = typeof p.id === 'string' ? p.id : '';
  const defaultRot =
    Array.isArray(p.anchor) && /_left$/i.test(idStr)
      ? [0, -Math.PI * 0.5, 0]
      : Array.isArray(p.anchor) && /_right$/i.test(idStr)
        ? [0, Math.PI * 0.5, 0]
        : [p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0];
  const rotation = Array.isArray(p.rotation) ? p.rotation : Array.isArray(p.rot) ? p.rot : defaultRot;
  return Object.freeze({
    position: Object.freeze([...position]),
    size: Object.freeze([...size]),
    rotation: Object.freeze([...rotation]),
    tint: _parseAtFwTint(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626),
    pin,
    amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
    phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
  });
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.length > 0) {
    let changed = false;
    const next = handle.glassPanes.map((p) => {
      const np = _normalizeAtFwGlassPane(p);
      if (np !== p) changed = true;
      return np;
    });
    if (changed) handle.glassPanes = Object.freeze(next);
  }
  if (Array.isArray(handle.clothParts) && handle.clothParts.length > 0) {
    let changed = false;
    const next = handle.clothParts.map((p, idx) => {
      const np = _normalizeAtFwClothPart(p, idx);
      if (np !== p) changed = true;
      return np;
    });
    if (changed) handle.clothParts = Object.freeze(next);
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.02,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = upgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.spec?.waterBasin ? { waterBasin: cfg.mod.spec.waterBasin } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c8_shop_furn_blade_test_dummy: Object.freeze({ mod: _atFwMod0, vs: 0.016, span: Object.freeze([77, 116, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -0.616, y: 0, z: -0.456 }), max: Object.freeze({ x: 0.616, y: 1.856, z: 0.456 }) }), oneArg: false }),
  c8_shop_furn_bounty_payout_wicket: Object.freeze({ mod: _atFwMod1, vs: 0.017, span: Object.freeze([117, 117, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9945, y: 0, z: -0.3995 }), max: Object.freeze({ x: 0.9945, y: 1.989, z: 0.3995 }) }), oneArg: false }),
  c8_shop_furn_bullion_assay_table: Object.freeze({ mod: _atFwMod2, vs: 0.016, span: Object.freeze([103, 81, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.824, y: 0, z: -0.36 }), max: Object.freeze({ x: 0.824, y: 1.296, z: 0.36 }) }), oneArg: false }),
  c8_shop_furn_bullion_grate_counter: Object.freeze({ mod: _atFwMod3, vs: 0.016, span: Object.freeze([141, 132, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -1.128, y: 0, z: -0.344 }), max: Object.freeze({ x: 1.128, y: 2.112, z: 0.344 }) }), oneArg: false }),
  c8_shop_furn_dough_proof_cabinet: Object.freeze({ mod: _atFwMod4, vs: 0.016, span: Object.freeze([83, 98, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.664, y: 0, z: -0.344 }), max: Object.freeze({ x: 0.664, y: 1.568, z: 0.344 }) }), oneArg: false }),
  c8_shop_furn_guild_dossier_cabinet: Object.freeze({ mod: _atFwMod5, vs: 0.017, span: Object.freeze([104, 127, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.884, y: 0, z: -0.391 }), max: Object.freeze({ x: 0.884, y: 2.159, z: 0.391 }) }), oneArg: false }),
  c8_shop_furn_mortar_dosing_desk: Object.freeze({ mod: _atFwMod6, vs: 0.016, span: Object.freeze([113, 85, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -0.904, y: 0, z: -0.376 }), max: Object.freeze({ x: 0.904, y: 1.36, z: 0.376 }) }), oneArg: false }),
  c8_shop_furn_movable_type_press: Object.freeze({ mod: _atFwMod7, vs: 0.016, span: Object.freeze([101, 108, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -0.808, y: 0, z: -0.544 }), max: Object.freeze({ x: 0.808, y: 1.728, z: 0.544 }) }), oneArg: false }),
  c8_shop_furn_pawnbroker_high_desk: Object.freeze({ mod: _atFwMod8, vs: 0.016, span: Object.freeze([96, 90, 39]), bounds: Object.freeze({ min: Object.freeze({ x: -0.768, y: 0, z: -0.312 }), max: Object.freeze({ x: 0.768, y: 1.44, z: 0.312 }) }), oneArg: false }),
  c8_shop_furn_pelt_stretcher_frame: Object.freeze({ mod: _atFwMod9, vs: 0.016, span: Object.freeze([99, 122, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -0.792, y: 0, z: -0.392 }), max: Object.freeze({ x: 0.792, y: 1.952, z: 0.392 }) }), oneArg: false }),
  c8_shop_furn_pitch_resonance_desk: Object.freeze({ mod: _atFwMod10, vs: 0.015, span: Object.freeze([104, 82, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.78, y: 0, z: -0.315 }), max: Object.freeze({ x: 0.78, y: 1.23, z: 0.315 }) }), oneArg: false }),
  c8_shop_furn_silk_bolt_rack: Object.freeze({ mod: _atFwMod11, vs: 0.016, span: Object.freeze([110, 114, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.88, y: 0, z: -0.4 }), max: Object.freeze({ x: 0.88, y: 1.824, z: 0.4 }) }), oneArg: false }),
  c8_shop_furn_specimen_glass_case: Object.freeze({ mod: _atFwMod12, vs: 0.016, span: Object.freeze([80, 122, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.64, y: 0, z: -0.344 }), max: Object.freeze({ x: 0.64, y: 1.952, z: 0.344 }) }), oneArg: false }),
  c8_shop_furn_tactical_sand_table: Object.freeze({ mod: _atFwMod13, vs: 0.018, span: Object.freeze([128, 59, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -1.152, y: 0, z: -0.72 }), max: Object.freeze({ x: 1.152, y: 1.062, z: 0.72 }) }), oneArg: false }),
});

export function upgradePart2Entry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const cfg = PART2_FURNISHING_CONFIGS[entry.id];
  if (!cfg) return entry;

  const upgraded = upgrade(entry, cfg.build, cfg.vs, cfg.span);
  const artSpec = W12_PART2_ARTICULATED_SPECS[entry.id];
  if (artSpec) {
    const contactZ = round4(upgraded.bounds.max.z + artSpec.motionClearanceM + 0.16);
    const approachZ = round4(upgraded.bounds.max.z + artSpec.motionClearanceM + 0.38);
    const exitZ = round4(upgraded.bounds.max.z + artSpec.motionClearanceM + 0.52);
    const baseSock = (entry.interactionSockets && entry.interactionSockets[0]) || {};
    const interactionSockets = Object.freeze(
      artSpec.partSocketSpecs.map((ps) =>
        Object.freeze({
          ...baseSock,
          id: ps.node,
          part: ps.node,
          socketRole: 'storage_chest_front',
          entityId: entry.id,
          floorId: 0,
          actionId: 'store',
          actorAnchor: 'feet',
          labelZh: ps.labelZh,
          exitLabelZh: ps.exitLabelZh,
          approachLocal: makeSocketTransform(
            `sock_${entry.id}_${ps.node}_approach`,
            { x: ps.xOff, y: 0, z: approachZ },
            Math.PI
          ),
          contactLocal: makeSocketTransform(
            `sock_${entry.id}_${ps.node}_contact`,
            { x: ps.xOff, y: 0, z: contactZ },
            Math.PI
          ),
          exitLocal: makeSocketTransform(
            `sock_${entry.id}_${ps.node}_exit`,
            { x: ps.xOff, y: 0, z: exitZ },
            Math.PI
          ),
        })
      )
    );
    const articulatedParts = Object.freeze(artSpec.articulations.map((a) => a.node));
    return Object.freeze({
      ...upgraded,
      articulatedParts,
      interactionSockets,
      furnishingMeta: Object.freeze({
        ...upgraded.furnishingMeta,
        role: 'storage',
        functionalSlotType: 'storage_chest',
        interactionType: 'store',
        motionClearanceM: artSpec.motionClearanceM,
        articulations: artSpec.articulations,
        articulatedParts,
        storageProfile: artSpec.storageProfile,
        supportsClutter: true,
        surfaceTopY: artSpec.surfaceTopY,
        supportRects: artSpec.supportRects,
        interactionSockets,
      }),
    });
  }

  const w04Spec =
    W04_PART2_SUPPORT_SPECS[entry.id] ||
    W11_PART2_SUPPORT_SPECS[entry.id] ||
    W12_PART2_SUPPORT_SPECS[entry.id];
  if (w04Spec) {
    const contactZ = round4(upgraded.bounds.max.z + 0.32);
    const approachZ = round4(upgraded.bounds.max.z + 0.62);
    const exitZ = round4(upgraded.bounds.max.z + 0.74);
    const socks = entry.interactionSockets || [];
    const interactionSockets = Object.freeze(
      socks.map((sock, idx) => {
        const xOff = socks.length > 1 ? round4((idx === 0 ? -1 : 1) * 0.22) : 0;
        const suffix = socks.length > 1 ? `_${idx}` : '';
        return Object.freeze({
          ...sock,
          approachLocal: makeSocketTransform(
            `sock_${entry.id}_front_approach${suffix}`,
            { x: xOff, y: 0, z: approachZ },
            Math.PI
          ),
          contactLocal: makeSocketTransform(
            `sock_${entry.id}_front_contact${suffix}`,
            { x: xOff, y: 0, z: contactZ },
            Math.PI
          ),
          exitLocal: makeSocketTransform(
            `sock_${entry.id}_front_exit${suffix}`,
            { x: xOff, y: 0, z: exitZ },
            Math.PI
          ),
        });
      })
    );
    return Object.freeze({
      ...upgraded,
      interactionSockets,
      furnishingMeta: Object.freeze({
        ...upgraded.furnishingMeta,
        role: w04Spec.role,
        supportsClutter: true,
        surfaceTopY: w04Spec.surfaceTopY,
        supportRects: w04Spec.supportRects,
        interactionSockets,
      }),
    });
  }

  const frontZ = round4(upgraded.bounds.max.z + 0.42);
  const rearZ = round4(upgraded.bounds.min.z - 0.42);

  const interactionSockets = Object.freeze(
    entry.interactionSockets.map((sock) => {
      if (sock.id.endsWith('_clerk_rear')) {
        return Object.freeze({
          ...sock,
          approachLocal: makeSocketTransform(
            `sock_${entry.id}_rear_approach`,
            { x: 0, y: 0, z: round4(rearZ - 0.28) },
            0
          ),
          contactLocal: makeSocketTransform(
            `sock_${entry.id}_rear_contact`,
            { x: 0, y: 0, z: rearZ },
            0
          ),
          exitLocal: makeSocketTransform(
            `sock_${entry.id}_rear_exit`,
            { x: 0, y: 0, z: round4(rearZ - 0.38) },
            0
          ),
        });
      }
      return Object.freeze({
        ...sock,
        approachLocal: makeSocketTransform(
          `sock_${entry.id}_front_approach`,
          { x: 0, y: 0, z: round4(frontZ + 0.3) },
          Math.PI
        ),
        contactLocal: makeSocketTransform(
          `sock_${entry.id}_front_contact`,
          { x: 0, y: 0, z: frontZ },
          Math.PI
        ),
        exitLocal: makeSocketTransform(
          `sock_${entry.id}_front_exit`,
          { x: 0, y: 0, z: round4(frontZ + 0.4) },
          Math.PI
        ),
      });
    })
  );

  return Object.freeze({
    ...upgraded,
    interactionSockets,
    furnishingMeta: Object.freeze({
      ...upgraded.furnishingMeta,
      interactionSockets,
    }),
  });
}
