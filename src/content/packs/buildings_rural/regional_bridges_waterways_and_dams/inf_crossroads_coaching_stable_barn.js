/**
 * @file src/content/packs/buildings_rural/regional_bridges_waterways_and_dams/inf_crossroads_coaching_stable_barn.js
 * Crossroads Coaching Stable & Hayloft Barn (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.20m W x 5.60m H x 5.60m D -> 144 x 112 x 112 vox):
 * - Fieldstone & dressed limestone highway forecourt apron with wheel-rut curb pavers
 * - Coursed fieldstone lower stable walls & jettied half-timbered hayloft with Saint Andrew X-braces
 * - Wide unobstructed arched carriage stall portal (2.20m clear!) with swung-open oak Dutch doors
 * - Rich hollow interior housing three partitioned oak horse stalls, feed mangers & saddle blanket
 * - Hanging wrought-iron horseshoe signboard protruding beside front portal
 * - DRY iron-hooped oak watering trough with dry hand-pump post (`initialMass: 0`)
 * - Stacked golden hay bales (`thatch`), cathead hayloft hoist beam & pulley, side louver dormers
 * - Warm coaching lanterns (`emissive_rune`) flanking entrance and suspended inside carriageway
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawDryTrough,
  drawHangingLantern,
  drawWallLantern,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishInfraHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './infra_helpers.js';

export const entryId = 'inf_crossroads_coaching_stable_barn';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 2.2; // 44 vox wide open carriage stall arch!

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'iron',
  'brass',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trough_coaching_stable_watering',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -2.4, y: 0.45, z: 2.0 }),
    rimY: 0.7,
    capacityLiters: 210,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawHayBale(g, x0, y0, z0, x1, y1, z1, strawFn, twineFn) {
  fillBox(g, x0, y0, z0, x1, y1, z1, strawFn, 'thatch');
  const tw1 = Math.round(x0 + (x1 - x0) * 0.28);
  const tw2 = Math.round(x0 + (x1 - x0) * 0.72);
  for (const tx of [tw1, tw2]) {
    fillBox(g, tx, y0, z0, tx, y1, z0, twineFn, 'fabric');
    fillBox(g, tx, y0, z1, tx, y1, z1, twineFn, 'fabric');
    fillBox(g, tx, y1, z0, tx, y1, z1, twineFn, 'fabric');
  }
}

function drawHorseshoeSign(g, wallX, wallZ, baseY, oakFn, ironFn, brassFn) {
  // Protruding wrought-iron scroll bracket along +Z
  const sx = wallX;
  const sz0 = wallZ;
  const sz1 = wallZ + 12;
  fillBox(g, sx - 1, baseY + 12, sz0, sx + 1, baseY + 13, sz1, ironFn, 'iron');
  drawBeam6(g, sx, baseY + 6, sz0, sx, baseY + 12, sz0 + 8, ironFn, 'iron', 1, 0, 1);
  // Decorative curled iron finial tip
  fillBox(g, sx - 1, baseY + 14, sz1 - 2, sx + 1, baseY + 15, sz1, brassFn, 'brass');
  // Dual vertical hanging chains (2-vox thick)
  fillBox(g, sx - 1, baseY + 9, sz0 + 3, sx, baseY + 12, sz0 + 4, ironFn, 'iron');
  fillBox(g, sx - 1, baseY + 9, sz0 + 8, sx, baseY + 12, sz0 + 9, ironFn, 'iron');
  // Oak framed signboard plank oriented perpendicular to wall (Z-Y plane visible from approaches!)
  fillBox(g, sx - 1, baseY, sz0 + 2, sx + 1, baseY + 9, sz0 + 10, ironFn, 'iron');
  fillBox(g, sx - 1, baseY + 1, sz0 + 3, sx + 1, baseY + 8, sz0 + 9, oakFn, 'timber');
  // Sculpted bold U-shaped forged-iron horseshoe emblem mounted on BOTH faces of signboard!
  const hsPts = [
    [baseY + 6, sz0 + 4], [baseY + 5, sz0 + 4], [baseY + 4, sz0 + 4], [baseY + 3, sz0 + 4],
    [baseY + 2, sz0 + 5], [baseY + 2, sz0 + 6], [baseY + 2, sz0 + 7],
    [baseY + 3, sz0 + 8], [baseY + 4, sz0 + 8], [baseY + 5, sz0 + 8], [baseY + 6, sz0 + 8],
  ];
  for (const [hy, hz] of hsPts) {
    fillBox(g, sx - 2, hy, hz, sx - 2, hy, hz, ironFn, 'iron');
    fillBox(g, sx + 2, hy, hz, sx + 2, hy, hz, ironFn, 'iron');
  }
  fillBox(g, sx - 2, baseY + 4, sz0 + 4, sx - 2, baseY + 4, sz0 + 4, brassFn, 'brass');
  fillBox(g, sx + 2, baseY + 4, sz0 + 8, sx + 2, baseY + 4, sz0 + 8, brassFn, 'brass');
}

function buildGrid() {
  // Occupied target bounds: X = 4..147 (144 = 7.20m), Y = 0..111 (112 = 5.60m), Z = 4..115 (112 = 5.60m)
  const g = new VoxelCraftGrid(152, 120, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 147;
  const zMin = 4;
  const zMax = 115;
  const cx = 76;
  const cz = 60;

  // Cause-driven coaching highway stable painters
  const cobbleXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8f897e,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x5c574f,
    variation: 0.09,
    seed: 1409,
  });
  const fieldstoneXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x938c7e,
    plane: 'xy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x595349,
    variation: 0.11,
    seed: 1423,
  }), y <= 14 ? 0.87 : 1.0);
  const fieldstoneZY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0x8b8476,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x544e45,
    variation: 0.11,
    seed: 1427,
  }), y <= 14 ? 0.87 : 1.0);
  const quoinXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2b69e,
    plane: 'xy',
    courseH: 5,
    blockW: 8,
    mortarHex: 0x857a65,
    variation: 0.06,
    seed: 1433,
  });
  const plasterXY = paint('plaster', 0xede1c4, { plane: 'xy', variance: 0.05 });
  const plasterZY = paint('plaster', 0xe6d8ba, { plane: 'zy', variance: 0.05 });
  const oakFn = paint('timber', 0x6b4628, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 });
  const oakDarkFn = paint('timber', 0x4b311d, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.06 });
  const oakFloorFn = paint('timber', 0x7d5837, { plane: 'xz', plankW: 4, plankLen: 16, variance: 0.08 });
  const endgrainFn = paint('timber', 0xa67c52, { variance: 0.06 });
  const roofTileFn = (x, y, z) => {
    const barrel = z % 4;
    const h = hash2(Math.floor(x / 5), Math.floor(z / 4), 1447);
    const base = h < 0.35 ? 0x8b3e28 : h < 0.72 ? 0xa94d31 : 0xbf613d;
    const ridgeShade = barrel === 0 ? 0.82 : barrel === 2 ? 1.07 : 0.96;
    return shadeColorHex(base, ridgeShade * (x % 6 === 0 ? 0.9 : 1.02));
  };
  const strawFn = (x, y, z) => {
    const rib = (x + z) % 3 === 0 ? 0.91 : 1.05;
    const h = hash3(x >> 1, y >> 1, z >> 1, 1451);
    return shadeColorHex(lerpColorHex(0xc79e46, 0xe8c768, h), rib);
  };
  const ironFn = paint('metal', 0x2c3036, { variance: 0.06 });
  const brassFn = (x, y, z) => lerpColorHex(0xb0822a, 0xebc65f, Math.sin(x * 0.25 + y * 0.28 + z * 0.2) * 0.5 + 0.5);
  const crimsonCloth = (x, y, z) => lerpColorHex(0x8e2d2d, 0xb8423a, Math.sin(x * 0.3 + y * 0.25) * 0.5 + 0.5);
  const twineCloth = 0x705638;
  const ivyFn = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 1459);
    return h > 0.65 ? 0x52803e : h > 0.3 ? 0x36602a : 0x22411d;
  };
  const warmGlow = (x, y, z) => {
    const p = Math.sin(x * 0.35 + y * 0.35 + z * 0.35) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff0b8 : p > 0.3 ? 0xffbf4d : 0xdc7e20;
  };

  // ---------------------------------------------------------------------------
  // 1. Cobbled Highway Forecourt & Yard Apron (y = 0..3)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      if (ex < 8 && ez < 8 && ex + ez < 8) continue;
      const isCurb = ex <= 2 || ez <= 2;
      g.set(x, 0, z, isCurb ? quoinXY(x, 0, z) : cobbleXZ(x, 0, z), isCurb ? 'ashlar' : 'stone');
      g.set(x, 1, z, isCurb ? quoinXY(x, 1, z) : cobbleXZ(x, 1, z), isCurb ? 'ashlar' : 'stone');
      g.set(x, 2, z, cobbleXZ(x, 2, z), 'stone');
      // Subtle dressed wheel-track flagstones guiding carriages right through portal
      if (z >= 88 && (Math.abs(x - 62) <= 4 || Math.abs(x - 90) <= 4)) {
        g.set(x, 3, z, quoinXY(x, 3, z), 'ashlar');
      } else if (x >= 28 && x <= 124 && z >= 18 && z <= 92) {
        g.set(x, 3, z, cobbleXZ(x, 3, z), 'stone');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, cobbleXZ, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Fieldstone Lower Barn Storey & Corner Quoins (y = 4..45)
  // ---------------------------------------------------------------------------
  const bx0 = 32;
  const bx1 = 120;
  const bz0 = 22;
  const bz1 = 90;
  fillBox(g, bx0, 4, bz0, bx1, 45, bz1, (x, y, z) => (
    x <= bx0 + 2 || x >= bx1 - 2 ? fieldstoneZY(x, y, z) : fieldstoneXY(x, y, z)
  ), 'stone');
  // Hollow stable interior completely cleanly
  g.clearBox(bx0 + 5, 4, bz0 + 5, bx1 - 5, 45, bz1 - 5);
  // Cobbled carriageway center + timber plank horse stall floors flanking sides
  fillBox(g, bx0 + 5, 3, bz0 + 5, 55, 4, bz1 - 5, oakFloorFn, 'timber');
  fillBox(g, 97, 3, bz0 + 5, bx1 - 5, 4, bz1 - 5, oakFloorFn, 'timber');

  // Alternating long-short limestone corner quoins
  for (let y = 4; y <= 44; y += 5) {
    const long = (Math.floor(y / 5) % 2) === 0;
    const qw = long ? 6 : 3;
    for (const [qx, qz] of [[bx0, bz0], [bx1, bz0], [bx0, bz1], [bx1, bz1]]) {
      const sx = qx === bx0 ? 1 : -1;
      const sz = qz === bz0 ? 1 : -1;
      fillBox(g, qx - (sx < 0 ? qw : 0), y, qz - (sz < 0 ? 1 : 0), qx + (sx > 0 ? qw : 0), y + 4, qz + (sz > 0 ? 1 : 0), quoinXY, 'ashlar');
      fillBox(g, qx - (sx < 0 ? 1 : 0), y, qz - (sz < 0 ? qw : 0), qx + (sx > 0 ? 1 : 0), y + 4, qz + (sz > 0 ? qw : 0), quoinXY, 'ashlar');
    }
  }

  // Interior horse stalls (3 oak plank partitions on left & right flanks + feed mangers!)
  for (const sz of [38, 56, 74]) {
    fillBox(g, bx0 + 5, 4, sz, 53, 24, sz + 2, oakFn, 'timber');
    fillBox(g, 99, 4, sz, bx1 - 5, 24, sz + 2, oakFn, 'timber');
  }
  // Slatted stall fronts facing central carriageway
  for (const [fx0, fx1] of [[52, 54], [98, 100]]) {
    fillBox(g, fx0, 4, bz0 + 6, fx1, 17, 74, oakFn, 'timber');
    for (let sy = bz0 + 8; sy <= 72; sy += 4) {
      fillBox(g, fx0, 18, sy, fx1, 25, sy + 1, ironFn, 'iron');
    }
    fillBox(g, fx0, 26, bz0 + 6, fx1, 28, 74, oakDarkFn, 'timber');
  }
  // Interior hay mangers & bright crimson saddle blanket draped on front stall rail
  drawHayBale(g, bx0 + 6, 4, 28, bx0 + 16, 13, 35, strawFn, twineCloth);
  drawHayBale(g, bx1 - 16, 4, 28, bx1 - 6, 13, 35, strawFn, twineCloth);
  fillBox(g, 52, 16, 62, 55, 24, 70, crimsonCloth, 'fabric');
  // Timber loft ladder climbing rear interior corner
  for (const lx of [bx0 + 8, bx0 + 14]) {
    fillBox(g, lx, 4, bz0 + 6, lx + 1, 47, bz0 + 7, oakDarkFn, 'timber');
  }
  for (let ly = 9; ly <= 43; ly += 6) {
    fillBox(g, bx0 + 8, ly, bz0 + 6, bx0 + 15, ly + 1, bz0 + 7, oakFn, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. Wide Open Carriage Stall Arch (2.20m clear! x = 54..97 at z = 90)
  // ---------------------------------------------------------------------------
  const archX0 = 54;
  const archX1 = 97; // 44 vox = 2.20m unobstructed clearance!
  const archTopStraight = 36;
  const archR = 22;
  for (let z = bz1 - 6; z <= bz1 + 3; z += 1) {
    for (let y = 4; y <= archTopStraight + archR; y += 1) {
      for (let x = archX0; x <= archX1; x += 1) {
        if (y <= archTopStraight) {
          g.clear(x, y, z);
        } else {
          const dx = (x - cx) / 22.0;
          const dy = (y - archTopStraight) / 14.0;
          if (dx * dx + dy * dy <= 1.0) g.clear(x, y, z);
        }
      }
    }
  }
  // Bold projecting stone voussoirs framing wide carriage arch
  for (let a = 0; a <= 180; a += 4) {
    const rad = (a * Math.PI) / 180;
    const vx = Math.round(cx + Math.cos(rad) * 23.8);
    const vy = Math.round(archTopStraight + Math.sin(rad) * 15.6);
    const isKey = Math.abs(a - 90) <= 6;
    fillBox(
      g,
      vx - (isKey ? 2 : 1),
      vy - (isKey ? 2 : 1),
      bz1,
      vx + (isKey ? 2 : 1),
      vy + (isKey ? 2 : 1),
      bz1 + (isKey ? 3 : 2),
      quoinXY,
      'ashlar'
    );
  }
  fillBox(g, archX0 - 3, 4, bz1, archX0 - 1, archTopStraight, bz1 + 2, quoinXY, 'ashlar');
  fillBox(g, archX1 + 1, 4, bz1, archX1 + 3, archTopStraight, bz1 + 2, quoinXY, 'ashlar');

  // Thick oak Dutch carriage doors swung cleanly open against flanking stone piers!
  for (const [dx0, dx1, hingeX] of [[37, 51, 51], [101, 115, 101]]) {
    fillBox(g, dx0, 5, bz1 + 1, dx1, 35, bz1 + 3, oakFn, 'timber');
    fillBox(g, dx0, 5, bz1 + 4, dx1, 6, bz1 + 4, ironFn, 'iron');
    fillBox(g, dx0, 20, bz1 + 4, dx1, 21, bz1 + 4, ironFn, 'iron');
    fillBox(g, dx0, 33, bz1 + 4, dx1, 34, bz1 + 4, ironFn, 'iron');
    // Diagonal timber Z-brace
    drawBeam6(g, dx0 + 1, 7, bz1 + 4, dx1 - 1, 32, bz1 + 4, oakDarkFn, 'timber', 1, 1, 0);
    // Heavy strap hinges bolted to stone jambs
    fillBox(g, hingeX - 1, 11, bz1 + 1, hingeX + 1, 13, bz1 + 4, ironFn, 'iron');
    fillBox(g, hingeX - 1, 29, bz1 + 1, hingeX + 1, 31, bz1 + 4, ironFn, 'iron');
  }

  // Rear tack-room door (+X/-Z safe) & shuttered side feed windows
  g.clearBox(68, 5, bz0 - 1, 84, 34, bz0 + 6);
  fillBox(g, 66, 35, bz0 - 2, 86, 38, bz0 + 2, quoinXY, 'ashlar');
  fillBox(g, 68, 5, bz0 + 1, 84, 34, bz0 + 2, oakDarkFn, 'timber'); // closed plank back door
  for (const hy of [11, 27]) {
    fillBox(g, 68, hy, bz0, 84, hy + 1, bz0, ironFn, 'iron');
  }

  // ---------------------------------------------------------------------------
  // 4. Jettied Half-Timbered Hayloft Upper Storey (y = 46..74)
  // ---------------------------------------------------------------------------
  const jx0 = bx0 - 2;
  const jx1 = bx1 + 2;
  const jz0 = bz0 - 2;
  const jz1 = bz1 + 2;
  // Supporting oak corbel brackets under jetty overhang (skip front open carriage arch span!)
  for (let kx = bx0 + 2; kx <= bx1 - 2; kx += 10) {
    if (kx + 2 < archX0 || kx > archX1) {
      fillBox(g, kx, 42, bz1, kx + 2, 45, jz1, oakDarkFn, 'timber');
    }
    fillBox(g, kx, 42, jz0, kx + 2, 45, bz0, oakDarkFn, 'timber');
  }
  for (let kz = bz0 + 4; kz <= bz1 - 4; kz += 10) {
    fillBox(g, jx0, 42, kz, bx0, 45, kz + 2, oakDarkFn, 'timber');
    fillBox(g, bx1, 42, kz, jx1, 45, kz + 2, oakDarkFn, 'timber');
  }

  // Solid hayloft floor & perimeter lime-plaster shell
  fillBox(g, jx0, 46, jz0, jx1, 48, jz1, oakFloorFn, 'timber');
  fillBox(g, jx0, 49, jz0, jx1, 74, jz1, (x, y, z) => (
    x <= jx0 + 2 || x >= jx1 - 2 ? plasterZY(x, y, z) : plasterXY(x, y, z)
  ), 'plaster');
  // Hollow hayloft cavity cleanly (leaving slight cutout for carriage arch top!)
  g.clearBox(jx0 + 4, 49, jz0 + 4, jx1 - 4, 74, jz1 - 4);
  g.clearBox(archX0, 46, jz1 - 5, archX1, 51, jz1 + 1); // preserve curved arch crown clearance!

  // Exposed dark oak timber framing posts, sills, wall plates & X-braces!
  fillBox(g, jx0 - 1, 46, jz0 - 1, jx1 + 1, 49, jz1 + 1, oakDarkFn, 'timber'); // keep arch crown clear below
  g.clearBox(archX0 + 1, 46, jz1 - 2, archX1 - 1, 50, jz1 + 2);
  fillBox(g, jx0 - 1, 71, jz0 - 1, jx1 + 1, 74, jz1 + 1, oakDarkFn, 'timber');
  for (const fx of [jx0, 50, 102, jx1 - 2]) {
    fillBox(g, fx, 48, jz0 - 1, fx + 2, 73, jz0 + 2, oakDarkFn, 'timber');
    fillBox(g, fx, 48, jz1 - 2, fx + 2, 73, jz1 + 1, oakDarkFn, 'timber');
  }
  for (const fz of [jz0, 42, 72, jz1 - 2]) {
    fillBox(g, jx0 - 1, 48, fz, jx0 + 2, 73, fz + 2, oakDarkFn, 'timber');
    fillBox(g, jx1 - 2, 48, fz, jx1 + 1, 73, fz + 2, oakDarkFn, 'timber');
  }
  // Crisp diagonal Saint Andrew X-braces on outer bay panels
  for (const fz of [jz0 - 1, jz1]) {
    drawBeam6(g, jx0 + 2, 50, fz, 49, 70, fz, oakDarkFn, 'timber', 1, 1, 1);
    drawBeam6(g, 49, 50, fz, jx0 + 2, 70, fz, oakDarkFn, 'timber', 1, 1, 1);
    drawBeam6(g, 104, 50, fz, jx1 - 2, 70, fz, oakDarkFn, 'timber', 1, 1, 1);
    drawBeam6(g, jx1 - 2, 50, fz, 104, 70, fz, oakDarkFn, 'timber', 1, 1, 1);
  }
  // Side timber X-braces & center bay framing
  for (const fx of [jx0 - 1, jx1]) {
    drawBeam6(g, fx, 50, jz0 + 2, fx, 70, 41, oakDarkFn, 'timber', 1, 1, 1);
    drawBeam6(g, fx, 50, 74, fx, 70, jz1 - 2, oakDarkFn, 'timber', 1, 1, 1);
    fillBox(g, fx, 58, 44, fx + 1, 60, 71, oakDarkFn, 'timber');
  }
  // Rear (-Z) center bay framing posts, diagonal X-brace & shuttered hayloft window
  for (const rx of [67, 85]) {
    fillBox(g, rx, 48, jz0 - 1, rx + 2, 73, jz0 + 1, oakDarkFn, 'timber');
  }
  fillBox(g, 50, 58, jz0 - 1, 102, 60, jz0 + 1, oakDarkFn, 'timber');
  drawBeam6(g, 51, 50, jz0 - 1, 67, 58, jz0 - 1, oakDarkFn, 'timber', 1, 1, 1);
  drawBeam6(g, 102, 50, jz0 - 1, 86, 58, jz0 - 1, oakDarkFn, 'timber', 1, 1, 1);
  g.clearBox(72, 55, jz0 - 1, 81, 67, jz0 + 4);
  fillBox(g, 71, 54, jz0 - 1, 82, 55, jz0 + 1, oakDarkFn, 'timber');
  fillBox(g, 72, 55, jz0 + 1, 81, 67, jz0 + 1, warmGlow, 'emissive_rune');
  fillBox(g, 76, 55, jz0, 77, 67, jz0, oakDarkFn, 'timber');
  fillBox(g, 72, 61, jz0, 81, 61, jz0, oakDarkFn, 'timber');
  fillBox(g, 67, 55, jz0 - 1, 71, 67, jz0, oakFn, 'timber');
  fillBox(g, 82, 55, jz0 - 1, 86, 67, jz0, oakFn, 'timber');
  // East (+X) side center loft window & warm lantern glow
  g.clearBox(jx1 - 3, 55, 52, jx1 + 1, 66, 63);
  fillBox(g, jx1 - 2, 55, 52, jx1 - 2, 66, 63, warmGlow, 'emissive_rune');
  fillBox(g, jx1, 54, 51, jx1 + 1, 55, 64, oakDarkFn, 'timber');
  fillBox(g, jx1, 55, 57, jx1, 66, 58, oakDarkFn, 'timber');
  fillBox(g, jx1, 60, 52, jx1, 61, 63, oakDarkFn, 'timber');
  fillBox(g, jx1 + 1, 55, 47, jx1 + 1, 66, 51, oakFn, 'timber');
  fillBox(g, jx1 + 1, 55, 64, jx1 + 1, 66, 68, oakFn, 'timber');

  // Front +Z hayloft double loading doorway swung open revealing stacked hay bales!
  g.clearBox(65, 53, jz1 - 5, 87, 72, jz1 + 3);
  drawHayBale(g, 66, 53, jz1 - 7, 76, 61, jz1 - 1, strawFn, twineCloth);
  drawHayBale(g, 77, 53, jz1 - 7, 86, 61, jz1 - 1, strawFn, twineCloth);
  drawHayBale(g, 71, 62, jz1 - 7, 82, 68, jz1 - 1, strawFn, twineCloth);
  // Open loading shutters pinned left & right
  fillBox(g, 55, 53, jz1 + 1, 64, 71, jz1 + 2, oakFn, 'timber');
  fillBox(g, 88, 53, jz1 + 1, 97, 71, jz1 + 2, oakFn, 'timber');
  fillBox(g, 63, 52, jz1 - 1, 89, 53, jz1 + 2, oakDarkFn, 'timber'); // loading sill

  // ---------------------------------------------------------------------------
  // 5. Steep Pitched Terracotta-Tile Gable Roof & Dormers (y = 70..111)
  // ---------------------------------------------------------------------------
  const rHalfX = 50; // eaves extend smoothly out to x = 26..126
  const rZ0 = 14;
  const rZ1 = 100;
  const eaveY = 70;
  const ridgeY = 107;

  // Exposed gable triangular infill walls (+Z & -Z) before stamping roof shells
  for (let y = 74; y <= ridgeY - 1; y += 1) {
    const t = (y - eaveY) / (ridgeY - eaveY);
    const half = Math.max(0, Math.round((rHalfX - 4) * (1 - t)));
    fillBox(g, cx - half, y, jz0, cx + half, y, jz0 + 3, plasterXY, 'plaster');
    fillBox(g, cx - half, y, jz1 - 3, cx + half, y, jz1, plasterXY, 'plaster');
    if ((y - 74) % 9 === 0 || y === 74) {
      fillBox(g, cx - half, y, jz0 - 1, cx + half, y + 1, jz0, oakDarkFn, 'timber');
      fillBox(g, cx - half, y, jz1, cx + half, y + 1, jz1 + 1, oakDarkFn, 'timber');
    }
  }
  fillBox(g, cx - 1, 74, jz0 - 1, cx + 1, ridgeY - 2, jz0, oakDarkFn, 'timber');
  fillBox(g, cx - 1, 74, jz1, cx + 1, ridgeY - 2, jz1 + 1, oakDarkFn, 'timber');

  // Sloped tile roof shells (4 vox thick!) + exposed oak rafter tails
  for (let dx = -rHalfX; dx <= rHalfX; dx += 1) {
    const t = Math.abs(dx) / rHalfX;
    const ry = Math.round(ridgeY - t * (ridgeY - eaveY));
    fillBox(g, cx + dx, ry - 2, rZ0, cx + dx, ry + 1, rZ1, roofTileFn, 'tile');
    // Bargeboard dark oak fascia along front/rear verges
    fillBox(g, cx + dx, ry - 3, rZ0 - 1, cx + dx, ry, rZ0, oakDarkFn, 'timber');
    fillBox(g, cx + dx, ry - 3, rZ1, cx + dx, ry, rZ1 + 1, oakDarkFn, 'timber');
  }
  // Exposed rafter tail endgrain along both eaves
  for (let rz = rZ0 + 4; rz <= rZ1 - 4; rz += 8) {
    fillBox(g, cx - rHalfX - 1, eaveY - 2, rz, cx - rHalfX + 2, eaveY, rz + 1, endgrainFn, 'endgrain');
    fillBox(g, cx + rHalfX - 2, eaveY - 2, rz, cx + rHalfX + 1, eaveY, rz + 1, endgrainFn, 'endgrain');
  }
  // Ridge tile cap + wrought-iron horse-finial crest peaking exact y = 111 (5.60m!)
  fillBox(g, cx - 2, ridgeY, rZ0 - 1, cx + 2, ridgeY + 2, rZ1 + 1, (x, y, z) => shadeColorHex(roofTileFn(x, y, z), 0.85), 'tile');
  fillBox(g, cx - 1, ridgeY + 2, cx + 10, cx + 1, 111, cx + 12, ironFn, 'iron');
  fillBox(g, cx - 1, 109, cx + 9, cx + 1, 110, cx + 13, brassFn, 'brass');
  fillBox(g, cx - 1, ridgeY + 2, 34, cx + 1, 111, 36, ironFn, 'iron');

  // Front cathead hayloft hoist beam, pulley wheel, taut rope & hanging hay bundle
  fillBox(g, cx - 2, 86, jz1 - 4, cx + 2, 89, rZ1 + 10, oakDarkFn, 'timber');
  fillBox(g, cx - 2, 86, rZ1 + 11, cx + 2, 89, rZ1 + 11, endgrainFn, 'endgrain');
  // Diagonal brace from gable wall to hoist beam
  drawBeam6(g, cx - 1, 76, jz1, cx - 1, 86, rZ1 + 6, oakDarkFn, 'timber', 2, 1, 1);
  // Iron pulley & thick 2-vox hoist rope terminating in bound golden hay bundle below loft opening
  fillBox(g, cx - 1, 82, rZ1 + 7, cx + 1, 86, rZ1 + 9, ironFn, 'iron');
  fillBox(g, cx - 1, 63, rZ1 + 7, cx, 82, rZ1 + 8, ironFn, 'iron');
  drawHayBale(g, cx - 5, 52, rZ1 + 4, cx + 5, 62, rZ1 + 12, strawFn, twineCloth);

  // Twin side hayloft louver dormers breaking up pitched roofline
  for (const side of [-1, 1]) {
    const dcx = cx + side * 26;
    fillBox(g, dcx - 12, 82, 50, dcx + 12, 92, 68, oakDarkFn, 'timber');
    fillBox(g, dcx - 14, 92, 48, dcx + 14, 94, 70, roofTileFn, 'tile');
    fillBox(g, dcx - 11, 94, 52, dcx + 11, 96, 66, roofTileFn, 'tile');
    const louverX = side < 0 ? dcx - 12 : dcx + 12;
    for (let ly = 84; ly <= 90; ly += 2) {
      fillBox(g, louverX, ly, 54, louverX, ly, 64, oakFn, 'timber');
    }
  }

  // ---------------------------------------------------------------------------
  // 6. West Lean-To Hay Shelter, Dry Trough, Horseshoe Signboard & Coaching Lanterns
  // ---------------------------------------------------------------------------
  // Timber lean-to shed roof sheltering stacked dry hay bales along -X wall
  for (let dx = 0; dx <= 20; dx += 1) {
    const sx = bx0 - dx;
    const sy = 40 - Math.floor(dx * 0.48);
    fillBox(g, sx, sy - 1, 30, sx, sy + 1, 78, roofTileFn, 'tile');
  }
  for (const pz of [33, 55, 75]) {
    fillBox(g, bx0 - 18, 4, pz, bx0 - 16, 30, pz + 2, oakDarkFn, 'timber');
  }
  // Stacked golden hay bales underneath lean-to shelter
  drawHayBale(g, bx0 - 15, 4, 34, bx0 - 4, 13, 46, strawFn, twineCloth);
  drawHayBale(g, bx0 - 14, 4, 48, bx0 - 3, 13, 60, strawFn, twineCloth);
  drawHayBale(g, bx0 - 13, 14, 41, bx0 - 4, 22, 53, strawFn, twineCloth);
  drawHayBale(g, bx0 - 14, 4, 62, bx0 - 4, 12, 72, strawFn, twineCloth);

  // DRY wooden watering trough & iron hand-pump standing in front-left cobble yard!
  drawDryTrough(g, 14, 3, 96, 40, 108, 12, oakFloorFn, ironFn);
  // Cast-iron hand-pump stand seated cleanly at trough end
  fillBox(g, 41, 3, 100, 44, 6, 104, quoinXY, 'ashlar');
  fillBox(g, 42, 7, 101, 43, 21, 103, ironFn, 'iron');
  fillBox(g, 39, 17, 101, 42, 18, 103, brassFn, 'brass'); // dry spout extending over trough rim
  drawBeam6(g, 44, 18, 101, 49, 25, 102, ironFn, 'iron', 1, 1, 1); // pump handle

  // Iconic hanging wrought-iron horseshoe signboard projecting off right arch pier (+Z)!
  drawHorseshoeSign(g, 103, bz1 + 1, 31, oakFloorFn, ironFn, brassFn);

  // Warm coaching lanterns flanking arch portal + hanging carriage lantern inside portal!
  drawWallLantern(g, 49, 41, bz1 + 1, 1, ironFn, brassFn, warmGlow);
  drawWallLantern(g, 101, 41, bz1 + 1, 1, ironFn, brassFn, warmGlow);
  drawHangingLantern(g, cx - 1, 49, 86, 2, ironFn, 'iron', brassFn, warmGlow);

  // Climbing meadow ivy accents hugging rear & east fieldstone base corners
  for (const [ix, iy, iz] of [[bx1 + 2, 10, 32], [bx1 + 2, 16, 78], [bx1 + 2, 22, 54], [42, 9, bz0 - 1], [108, 11, bz0 - 1]]) {
    fillEllipsoid(g, ix, iy, iz, 2.2, 5.2, 4.0, ivyFn, 'foliage');
  }
  // Stacked split firewood & tack bench along east courtyard (+X)
  fillBox(g, bx1 + 2, 4, 40, bx1 + 11, 13, 66, oakDarkFn, 'timber');
  for (let fy = 5; fy <= 12; fy += 3) {
    for (let fz = 42; fz <= 64; fz += 4) {
      fillBox(g, bx1 + 4, fy, fz, bx1 + 12, fy + 1, fz + 2, endgrainFn, 'endgrain');
    }
  }
  // Low stone milestone / hitching rail posts framing East-South yard corner
  for (const hz of [94, 106]) {
    fillBox(g, 128, 3, hz, 131, 19, hz + 3, oakDarkFn, 'timber');
    fillBox(g, 127, 19, hz - 1, 132, 20, hz + 4, brassFn, 'brass');
  }
  fillBox(g, 129, 15, 96, 130, 17, 107, oakFn, 'timber');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_carriage_forecourt`,
      minX: -3.4,
      maxX: 3.4,
      minZ: 1.5,
      maxZ: 2.75,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_carriage_hall_floor`,
      minX: -2.0,
      maxX: 2.0,
      minZ: -1.7,
      maxZ: 1.5,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_hayloft_floor`,
      minX: -2.0,
      maxX: 2.0,
      minZ: -1.7,
      maxZ: 1.4,
      topY: 2.45,
      bottomY: 2.3,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishInfraHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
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
  name: '十字路口驿站马厩谷仓',
  nameEn: 'Crossroads Coaching Stable & Hayloft Barn',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
