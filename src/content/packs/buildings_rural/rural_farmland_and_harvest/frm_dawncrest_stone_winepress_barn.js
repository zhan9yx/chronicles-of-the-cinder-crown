/**
 * @file src/content/packs/buildings_rural/rural_farmland_and_harvest/frm_dawncrest_stone_winepress_barn.js
 * Pastoral Farmland Landmark 1/4: `frm_dawncrest_stone_winepress_barn`
 * (Dawncrest Stone Winepress Barn / 晨冠石砌榨酒棚屋)
 *
 * Open-sided half-timbered limestone-and-oak vineyard press pavilion (~6.4m x 5.2m x 5.0m)
 * sculpted at 0.04m micro-voxel precision:
 * - Warm honey-limestone dressed flagstone floor apron with dry stone drainage runnel
 *   and solid dwarf rubble-stone knee walls along the rear (-Z) and west (-X) bays.
 * - Half-timbered cream-plaster rear gable facade with dark-oak framing, diagonal braces,
 *   arched oak cellar doorway with limestone voussoirs, iron strap hinges, and a warm
 *   amber mullioned attic loft window.
 * - Six chamfered oak arcade columns on dressed ashlar plinth bases with curved timber
 *   knee-braces carrying a steeply pitched terracotta pantile roof with exposed rafters,
 *   carved verge-boards, stepped ridge tiles, and a brass-capped gable cupola vent.
 * - Centerpiece massive oak screw-press vat: circular stone curb, iron-hooped staved
 *   press basket, oak pressing platen & crib blocks, helical carved timber acme screw
 *   passing through a heavy twin-post gantry headbeam with iron-strapped lever bars,
 *   and a dry oak receiving tub (`fluidContainers` dryShell: true, initialMass: 0).
 * - West bay stacked iron-hooped oak wine casks on timber cradles, brass spigots, glazed
 *   terracotta pitchers, and wicker harvest baskets overflowing with purple & green grapes.
 * - East (+X) projecting oak pergola trellis draped with gnarled woody grapevines,
 *   sunlit foliage clusters, and hanging bunches of deep burgundy vineyard grapes.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'frm_dawncrest_stone_winepress_barn';

const VS = 0.04;
const DIM_X = 166;
const DIM_Y = 134;
const DIM_Z = 136;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'foliage',
  'soil',
  'glaze',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '晨冠石砌榨酒棚屋',
  nameEn: 'Dawncrest Stone Winepress Barn',
  lore: '半木构石灰岩与老橡木敞廊葡萄榨酒亭，内置巨型螺旋木榨酒槽、干涸橡木接汁桶、双层铁箍橡木酒桶架与东侧藤蔓攀绕的葡萄木架。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  stories: 1,
  footprintW: 6.4,
  footprintD: 5.2,
  wallHeightM: 2.8,
  totalHeightM: 5.0,
  roofStyle: 'terracotta_gable_open_pavilion',
  massingTopology: 'open_timber_arcade_rear_gable_east_pergola',
  signatureFeature: 'helical_timber_screw_press_stacked_wine_casks_and_grape_trellis',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'dawncrest_alluvial_farmland',
    'windward_meadows',
    'alluvial',
  ]),
  tags: Object.freeze([
    'rural_farmland_and_harvest',
    'dawncrest',
    'vineyard',
    'winepress',
    'barn',
    'harvest',
    'landmark',
    'pastoral',
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'tub_winepress_collection',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: -0.32, y: 0.36, z: 0.72 }),
    rimY: 0.56,
    capacityLiters: 120,
    closedShell: true,
    dryShell: true,
    initialMass: 0,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_winepress_lever',
    role: 'workstation',
    position: Object.freeze({ x: -0.4, y: 1.35, z: -0.25 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_winepress_cellar_door',
    role: 'door_entry',
    position: Object.freeze({ x: -0.4, y: 0.16, z: -1.6 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_winepress_tub',
    role: 'water_basin',
    position: Object.freeze({ x: -0.32, y: 0.56, z: 0.72 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 6.4,
  depthM: 5.2,
  storeyHeightsM: Object.freeze([5.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_winepress_cellar_door', offsetM: Object.freeze([-0.4, 0.16, -1.6]), widthM: 1.2, heightM: 2.0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-3.2, -2.6]),
    Object.freeze([3.2, -2.6]),
    Object.freeze([3.2, 2.6]),
    Object.freeze([-3.2, 2.6]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'plinth', materialKey: 'ashlar' }),
    Object.freeze({ zone: 'rear_infill', materialKey: 'plaster' }),
    Object.freeze({ zone: 'frame', materialKey: 'timber' }),
    Object.freeze({ zone: 'roof', materialKey: 'tile' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'sock_winepress_tub', kind: 'trough', offsetM: Object.freeze([-0.32, 0.56, 0.72]) }),
  ]),
  awningClearanceM: 2.55,
});

function hash3(x, y, z, seed = 43) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** 6-connected tapered beam guaranteed solid at LOD0 and LOD1 when r >= 0.9. */
function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 2.0));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.2) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    const ir = Math.ceil(r + 0.3);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.14 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
            g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function createPalettes() {
  const leafPalette = [0x3c692d, 0x4d7e34, 0x62923c, 0x325824];
  const grapeDark = [0x4c1d4a, 0x61265d, 0x391438];
  const grapeGreen = [0x7c9c3d, 0x93b44c];
  return {
    flagstone: paint('ashlar', 0xc2b093, { plane: 'xz', blockW: 10, blockD: 8, mortar: true, variance: 0.08 }),
    flagstoneDark: paint('ashlar', 0x9a896f, { plane: 'xz', blockW: 10, blockD: 8, mortar: true, variance: 0.08 }),
    rubbleXY: paint('ashlar', 0x8d8272, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.11 }),
    rubbleZY: paint('ashlar', 0x827768, { plane: 'zy', courseH: 5, blockW: 9, mortar: true, variance: 0.11 }),
    limestoneXY: paint('ashlar', 0xcab99b, { plane: 'xy', courseH: 6, blockW: 12, mortar: true, variance: 0.06 }),
    limestoneZY: paint('ashlar', 0xbda98a, { plane: 'zy', courseH: 6, blockW: 12, mortar: true, variance: 0.06 }),
    quoin: paint('ashlar', 0xd6c7ac, { plane: 'xy', courseH: 6, blockW: 8, mortar: true, variance: 0.05 }),
    plasterXY: paint('plaster', 0xe2d6be, { plane: 'xy', variance: 0.06 }),
    oakBeam: paint('timber', 0x523620, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.08 }),
    oakBeamSide: paint('timber', 0x492f1b, { plane: 'zy', plankW: 3, plankLen: 20, variance: 0.08 }),
    oakWarm: paint('timber', 0x7e5430, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    oakStave: paint('timber', 0x8c5e36, { plane: 'zy', plankW: 2, plankLen: 14, variance: 0.09 }),
    oakLight: paint('timber', 0xa67848, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 }),
    endgrain: paint('endgrain', 0xb88b58, { variance: 0.08 }),
    tileSlope: paint('tile', 0xa94d33, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.09 }),
    tileRidge: paint('tile', 0x873824, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.07 }),
    tileAlt: paint('tile', 0xb95f41, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 }),
    iron: paint('metal', 0x363b42, { variance: 0.08 }),
    brass: paint('metal', 0xc99a3e, { variance: 0.06 }),
    soil: paint('plaster', 0x6b563e, { plane: 'xz', variance: 0.11 }),
    pitcherClay: paint('glaze', 0xb86640, { variance: 0.08 }),
    pitcherCream: paint('glaze', 0xd6cdb6, { variance: 0.07 }),
    lanternGlow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xffb94a : 0xffe28f),
    vineLeaf: (x, y, z) => leafPalette[Math.floor(hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 17) * leafPalette.length)],
    moss: (x, y, z) => (hash3(x, y, z, 83) > 0.45 ? 0x4b6e32 : 0x3a5a26),
    grapeDark: (x, y, z) => grapeDark[Math.floor(hash3(x, y, z, 31) * grapeDark.length)],
    grapeGreen: (x, y, z) => grapeGreen[Math.floor(hash3(x, y, z, 53) * grapeGreen.length)],
  };
}

/** Staved horizontal oak wine cask on notched timber cradle with iron hoops and brass spigot. */
function buildWineCask(g, cx, cyBase, cz, radius, length, axis, pal, hasSpigot = false) {
  const halfL = Math.floor(length / 2);
  const centerY = cyBase + radius;
  for (let l = -halfL; l <= halfL; l += 1) {
    const t = l / Math.max(1, halfL);
    const bulge = 1 - 0.14 * t * t;
    const r = radius * bulge;
    const isHoop = Math.abs(Math.abs(l) - halfL + 2) <= 0.6 || Math.abs(Math.abs(l) - Math.floor(halfL * 0.45)) <= 0.6;
    const isEnd = Math.abs(l) >= halfL - 1;
    const isRecess = Math.abs(l) === halfL;
    for (let a = -radius; a <= radius; a += 1) {
      for (let b = -radius; b <= radius; b += 1) {
        const d = Math.hypot(a, b);
        if (d > r + 0.15) continue;
        if (isRecess && d < r - 1.5) continue;
        const wx = axis === 'z' ? cx + a : cx + l;
        const wy = centerY + b;
        const wz = axis === 'z' ? cz + l : cz + a;
        if (!g.inBounds(wx, wy, wz)) continue;
        if (isHoop && d >= r - 1.2) {
          g.set(wx, wy, wz, pal.iron(wx, wy, wz), 'iron');
        } else if (isEnd && !isRecess) {
          g.set(wx, wy, wz, pal.endgrain(wx, wy, wz), 'endgrain');
        } else {
          const staveSeam = Math.floor((Math.atan2(b, a) + Math.PI) * 3.5) % 2 === 0;
          g.set(wx, wy, wz, staveSeam ? pal.oakWarm(wx, wy, wz) : pal.oakStave(wx, wy, wz), 'timber');
        }
      }
    }
  }
  if (hasSpigot) {
    // Anchor spigot stem 2 voxels inside cask head so it never floats past recessed chime.
    const x0 = axis === 'z' ? cx - 1 : cx + halfL - 2;
    const x1 = axis === 'z' ? cx + 1 : cx + halfL + 3;
    const z0 = axis === 'z' ? cz + halfL - 2 : cz - 1;
    const z1 = axis === 'z' ? cz + halfL + 3 : cz + 1;
    const sy = centerY - 2;
    g.box(x0, sy, z0, x1, sy + 1, z1, pal.brass, 'brass');
    const nx = axis === 'x' ? cx + halfL + 2 : cx;
    const nz = axis === 'z' ? cz + halfL + 2 : cz;
    g.box(nx, sy - 2, nz, nx + (axis === 'x' ? 1 : 0), sy + 2, nz + (axis === 'z' ? 1 : 0), pal.brass, 'brass');
  }
}

/** Upright staved wine barrel with optional open top filled with purple or green grapes. */
function buildGrapeBasket(g, cx, cyBase, cz, r, h, grapeColFn, pal) {
  for (let y = 0; y <= h; y += 1) {
    const rad = r + (y / h) * 1.6;
    for (let dx = -Math.ceil(rad + 1); dx <= Math.ceil(rad + 1); dx += 1) {
      for (let dz = -Math.ceil(rad + 1); dz <= Math.ceil(rad + 1); dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad + 0.15) continue;
        const isRim = y === h;
        const isBottom = y <= 1;
        const isWall = d >= rad - 1.4;
        if (isWall || isBottom || isRim) {
          const isBand = y === Math.floor(h * 0.45) || y === h;
          g.set(cx + dx, cyBase + y, cz + dz, isBand ? pal.oakBeam(cx + dx, cyBase + y, cz + dz) : pal.oakLight(cx + dx, cyBase + y, cz + dz), 'timber');
        }
      }
    }
  }
  // Heaped vineyard grapes brimming inside basket
  for (let dy = 0; dy <= 5; dy += 1) {
    const rr = r * 0.92 * Math.sqrt(Math.max(0, 1 - (dy / 6) ** 2));
    for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx += 1) {
      for (let dz = -Math.ceil(rr); dz <= Math.ceil(rr); dz += 1) {
        if (Math.hypot(dx, dz) <= rr + 0.2) {
          g.set(cx + dx, cyBase + h - 1 + dy, cz + dz, grapeColFn(cx + dx, cyBase + h - 1 + dy, cz + dz), 'foliage');
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // Barn footprint bounds (centered slightly left to accommodate east pergola trellis)
  const bx0 = 10;
  const bx1 = 114;
  const bz0 = 12;
  const bz1 = 110;
  const bcx = Math.floor((bx0 + bx1) / 2); // 62
  const bcz = Math.floor((bz0 + bz1) / 2); // 61
  const eaveY = 68;
  const floorY = 6;

  // 1. Grounded warm honey-limestone plinth & flagstone courtyard apron (y = 0..6, 100% solid base for LOD1)
  for (let z = 3; z <= 130; z += 1) {
    for (let x = 4; x <= 160; x += 1) {
      const inBarn = x >= bx0 - 3 && x <= bx1 + 3 && z >= bz0 - 3 && z <= bz1 + 3;
      const inPergola = x >= bx1 && x <= 156 && z >= 22 && z <= 104;
      const inFrontApron = x >= 22 && x <= 110 && z >= bz1 && z <= 124;
      if (!inBarn && !inPergola && !inFrontApron) continue;

      // Soft organic corner rounding on exterior apron
      const edgeNoise = hash3(Math.floor(x / 4), 0, Math.floor(z / 4), 91) * 2.5;
      if (!inBarn && !inPergola) {
        if (Math.hypot(Math.max(0, 30 - x, x - 102), Math.max(0, z - 118)) > 5 + edgeNoise) continue;
      }
      if (inPergola && !inBarn) {
        const pyMax = 2;
        for (let y = 0; y <= pyMax; y += 1) {
          const isPath = z >= 46 && z <= 80 && y === pyMax;
          const isEdgeStone = (z <= 25 || z >= 101 || x >= 153) && y === pyMax;
          const col = (isPath || isEdgeStone) ? pal.flagstoneDark(x, y, z) : pal.soil(x, y, z);
          g.set(x, y, z, col, (isPath || isEdgeStone) ? 'ashlar' : 'soil');
        }
        continue;
      }

      const maxY = inBarn ? floorY : 2;
      for (let y = 0; y <= maxY; y += 1) {
        if (y === 0) {
          g.set(x, y, z, pal.rubbleXY(x, y, z), 'stone');
        } else if (y < maxY) {
          const isBaseEdge = x <= bx0 - 1 || x >= bx1 + 1 || z <= bz0 - 1 || z >= bz1 + 1;
          g.set(x, y, z, isBaseEdge ? pal.rubbleXY(x, y, z) : pal.flagstoneDark(x, y, z), isBaseEdge ? 'stone' : 'ashlar');
        } else {
          // Top flagstone surface with subtle recessed dry drainage runnel from winepress to front
          const isRunnel = inBarn && Math.abs(x - (bcx + 8)) <= 1 && z >= 62 && z <= bz1 + 2;
          if (!isRunnel) {
            const isStepRim = x === bx0 - 3 || x === bx1 + 3 || z === bz0 - 3 || z === bz1 + 3;
            g.set(x, y, z, isStepRim ? pal.quoin(x, y, z) : pal.flagstone(x, y, z), 'ashlar');
          }
        }
      }
    }
  }
  // Entry limestone step slab leading up front (+Z) center bay
  for (let y = 0; y <= 3; y += 1) {
    g.box(46, y, bz1 + 4, 88, y, bz1 + 9, pal.flagstone, 'ashlar');
  }

  // Subtle moss tufts along shaded north-west stone plinth foot
  for (let x = bx0 - 3; x <= bx1; x += 2) {
    if (hash3(x, 1, bz0 - 3, 21) > 0.58) {
      g.box(x, 1, bz0 - 3, x + 1, 2, bz0 - 2, pal.moss, 'foliage');
    }
  }

  // 2. Dwarf rubble-stone knee walls (rear -Z full wall, west -X dwarf wall, low east/front curbs)
  // Rear (-Z) full half-timbered gable wall (z = bz0..bz0+5)
  for (let y = floorY; y <= 30; y += 1) {
    for (let x = bx0; x <= bx1; x += 1) {
      const isQuoin = (x <= bx0 + 7 || x >= bx1 - 7) && ((Math.floor(y / 5) & 1) === 0 || x <= bx0 + 4 || x >= bx1 - 4);
      const isCap = y >= 29;
      for (let z = bz0; z <= bz0 + 5; z += 1) {
        if (isCap) g.set(x, y, z, pal.quoin(x, y, z), 'ashlar');
        else if (isQuoin) g.set(x, y, z, pal.quoin(x, y, z), 'ashlar');
        else g.set(x, y, z, pal.rubbleXY(x, y, z), 'stone');
      }
    }
  }
  // Upper rear plaster infill + dark-oak half-timbering up to gable peak
  const gableBaseY = eaveY;
  const ridgeRise = 44;
  for (let y = 31; y <= gableBaseY + ridgeRise; y += 1) {
    const t = Math.max(0, (y - gableBaseY) / ridgeRise);
    const halfW = Math.floor(((bx1 - bx0) / 2) * (1 - t));
    if (halfW < 1) continue;
    const xL = y <= gableBaseY ? bx0 : bcx - halfW;
    const xR = y <= gableBaseY ? bx1 : bcx + halfW;
    for (let x = xL; x <= xR; x += 1) {
      for (let z = bz0 + 1; z <= bz0 + 4; z += 1) {
        const isPost = (x >= bx0 && x <= bx0 + 4) || (x >= bx1 - 4 && x <= bx1) ||
          Math.abs(x - bcx) <= 2 || Math.abs(x - (bx0 + 32)) <= 2 || Math.abs(x - (bx1 - 32)) <= 2;
        const isGirt = y <= 33 || (y >= 49 && y <= 51) || (y >= 65 && y <= 69) || (y >= 88 && y <= 90);
        const isTimber = isPost || isGirt;
        g.set(x, y, z, isTimber ? pal.oakBeam(x, y, z) : pal.plasterXY(x, y, z), isTimber ? 'timber' : 'plaster');
      }
    }
  }
  // Diagonal half-timber wall braces on rear wall (proud 1 vox on outer & inner face)
  for (const seg of [
    [[bx0 + 4, 33, bz0 + 1], [bx0 + 28, 49, bz0 + 1]],
    [[bx1 - 4, 33, bz0 + 1], [bx1 - 28, 49, bz0 + 1]],
    [[bx0 + 4, 51, bz0 + 1], [bx0 + 24, 65, bz0 + 1]],
    [[bx1 - 4, 51, bz0 + 1], [bx1 - 24, 65, bz0 + 1]],
  ]) {
    drawBeam(g, seg[0], seg[1], 1.1, 1.1, pal.oakBeam, 'timber');
    drawBeam(g, [seg[0][0], seg[0][1], bz0 + 4], [seg[1][0], seg[1][1], bz0 + 4], 1.1, 1.1, pal.oakBeam, 'timber');
  }

  // Arched oak cellar doorway carved through rear wall (x = bcx-10..bcx+10, y = 7..42)
  for (let x = bcx - 10; x <= bcx + 10; x += 1) {
    const archH = 33 + Math.round(Math.sqrt(Math.max(0, 100 - (x - bcx) ** 2)) * 0.65);
    g.clearBox(x, 7, bz0 - 1, x, archH, bz0 + 6);
    // Solid recessed oak plank cellar door leaf slightly inset
    for (let y = 7; y <= archH; y += 1) {
      const isBrace = y === 13 || y === 27;
      g.set(x, y, bz0 + 2, isBrace ? pal.iron(x, y, bz0 + 2) : pal.oakWarm(x, y, bz0 + 2), isBrace ? 'iron' : 'timber');
      g.set(x, y, bz0 + 1, pal.oakBeam(x, y, bz0 + 1), 'timber');
    }
    // Limestone voussoir arch surround
    g.box(x, archH + 1, bz0, x, archH + 3, bz0 + 5, pal.quoin, 'ashlar');
  }
  g.box(bcx - 13, 7, bz0, bcx - 11, 34, bz0 + 5, pal.quoin, 'ashlar');
  g.box(bcx + 11, 7, bz0, bcx + 13, 34, bz0 + 5, pal.quoin, 'ashlar');
  g.box(bcx - 7, 19, bz0 + 3, bcx - 5, 21, bz0 + 3, pal.brass, 'brass'); // ring latch
  g.box(bcx - 12, 0, bz0 - 7, bcx + 12, 5, bz0 - 1, pal.flagstone, 'ashlar'); // rear cellar stone step

  // Warm recessed mullioned attic loft window in rear gable (y = 75..92)
  g.clearBox(bcx - 9, 75, bz0, bcx + 9, 92, bz0 + 5);
  g.box(bcx - 8, 76, bz0 + 2, bcx + 8, 91, bz0 + 3, pal.lanternGlow, 'emissive_rune');
  g.box(bcx - 1, 75, bz0 + 1, bcx + 1, 92, bz0 + 4, pal.oakBeam, 'timber');
  g.box(bcx - 9, 83, bz0 + 1, bcx + 9, 84, bz0 + 4, pal.oakBeam, 'timber');
  g.box(bcx - 11, 73, bz0 - 1, bcx + 11, 75, bz0 + 6, pal.quoin, 'ashlar'); // sill
  g.box(bcx - 10, 92, bz0, bcx + 10, 94, bz0 + 5, pal.oakBeam, 'timber'); // lintel
  // Open timber shutters flanking loft window
  for (const s of [-1, 1]) {
    g.box(bcx + s * 10, 75, bz0, bcx + s * 16, 92, bz0 + 1, pal.oakWarm, 'timber');
    g.box(bcx + s * 10, 75, bz0 + 4, bcx + s * 16, 92, bz0 + 5, pal.oakWarm, 'timber');
  }

  // West (-X) dwarf rubble-stone knee wall (protects stacked wine casks while staying airy)
  for (let y = floorY; y <= 28; y += 1) {
    for (let z = bz0 + 5; z <= bz1; z += 1) {
      for (let x = bx0; x <= bx0 + 5; x += 1) {
        const isCap = y >= 27;
        g.set(x, y, z, isCap ? pal.quoin(x, y, z) : pal.rubbleZY(x, y, z), isCap ? 'ashlar' : 'stone');
      }
    }
  }
  // Low stone corner curb on front-left (-X,+Z) & east mid pier seats
  for (let y = floorY; y <= 20; y += 1) {
    for (let x = bx0; x <= bx0 + 26; x += 1) {
      for (let z = bz1 - 4; z <= bz1; z += 1) {
        g.set(x, y, z, y >= 19 ? pal.quoin(x, y, z) : pal.rubbleXY(x, y, z), y >= 19 ? 'ashlar' : 'stone');
      }
    }
  }

  // 3. Six heavy chamfered oak arcade columns on dressed limestone plinth bases
  const postXs = [bx0 + 3, bcx, bx1 - 3];
  const postZs = [bz0 + 3, bcz, bz1 - 3];
  for (const px of postXs) {
    for (const pz of postZs) {
      // Skip interior middle column right where the giant winepress stands!
      if (px === bcx && pz === bcz) continue;
      // Stone pier plinth pad (y = 0..17)
      g.box(px - 5, 0, pz - 5, px + 5, 16, pz + 5, pal.limestoneXY, 'ashlar');
      g.box(px - 6, 15, pz - 6, px + 6, 17, pz + 6, pal.quoin, 'ashlar');
      // Heavy chamfered oak column shaft (y = 17..eaveY)
      for (let y = 17; y <= eaveY + 1; y += 1) {
        for (let ox = -3; ox <= 3; ox += 1) {
          for (let oz = -3; oz <= 3; oz += 1) {
            if (Math.abs(ox) === 3 && Math.abs(oz) === 3) continue;
            g.set(px + ox, y, pz + oz, pal.oakBeam(px + ox, y, pz + oz), 'timber');
          }
        }
      }
      // Forged iron column tie-strap collar
      g.box(px - 3, 21, pz - 3, px + 3, 22, pz + 3, pal.iron, 'iron');
    }
  }
  // Longitudinal wall-plates, cross tie-beams & sweeping oak knee braces
  for (const px of [bx0 + 3, bx1 - 3]) {
    g.box(px - 3, eaveY - 3, bz0, px + 3, eaveY + 2, bz1 + 3, pal.oakBeamSide, 'timber');
    for (const pz of postZs) {
      if (pz > bz0 + 3) drawBeam(g, [px, eaveY - 17, pz], [px, eaveY - 2, pz - 15], 1.5, 1.5, pal.oakBeamSide, 'timber');
      if (pz < bz1 - 3) drawBeam(g, [px, eaveY - 17, pz], [px, eaveY - 2, pz + 15], 1.5, 1.5, pal.oakBeamSide, 'timber');
    }
  }
  for (const pz of [bz0 + 3, bz1 - 3]) {
    g.box(bx0, eaveY - 3, pz - 3, bx1 + 3, eaveY + 2, pz + 3, pal.oakBeam, 'timber');
    // Curved knee braces spanning into front & rear beams
    drawBeam(g, [bx0 + 3, eaveY - 17, pz], [bx0 + 18, eaveY - 2, pz], 1.5, 1.5, pal.oakBeam, 'timber');
    drawBeam(g, [bx1 - 3, eaveY - 17, pz], [bx1 - 18, eaveY - 2, pz], 1.5, 1.5, pal.oakBeam, 'timber');
    drawBeam(g, [bcx, eaveY - 17, pz], [bcx - 14, eaveY - 2, pz], 1.4, 1.4, pal.oakBeam, 'timber');
    drawBeam(g, [bcx, eaveY - 17, pz], [bcx + 14, eaveY - 2, pz], 1.4, 1.4, pal.oakBeam, 'timber');
  }
  // Open middle tie-beam & king-post truss spanning across the pavilion ceiling
  g.box(bx0 + 3, eaveY - 3, bcz - 2, bx1 - 3, eaveY + 2, bcz + 2, pal.oakBeam, 'timber');
  g.box(bcx - 2, eaveY + 2, bcz - 2, bcx + 2, eaveY + ridgeRise - 2, bcz + 2, pal.oakBeam, 'timber');
  drawBeam(g, [bcx, eaveY + 2, bcz], [bcx - 26, eaveY + 22, bcz], 1.4, 1.4, pal.oakBeam, 'timber');
  drawBeam(g, [bcx, eaveY + 2, bcz], [bcx + 26, eaveY + 22, bcz], 1.4, 1.4, pal.oakBeam, 'timber');
  // Front gable trusswork (keeps front wide open while framing triangular pediment!)
  g.box(bcx - 2, eaveY + 2, bz1 - 4, bcx + 2, eaveY + ridgeRise - 2, bz1 - 1, pal.oakBeam, 'timber');
  g.box(bcx - 24, eaveY + 18, bz1 - 4, bcx + 24, eaveY + 22, bz1 - 1, pal.oakBeam, 'timber');
  drawBeam(g, [bcx - 2, eaveY + 2, bz1 - 3], [bcx - 18, eaveY + 19, bz1 - 3], 1.35, 1.35, pal.oakBeam, 'timber');
  drawBeam(g, [bcx + 2, eaveY + 2, bz1 - 3], [bcx + 18, eaveY + 19, bz1 - 3], 1.35, 1.35, pal.oakBeam, 'timber');
  // Decorative carved guild sign shield hung in front gable truss peak
  for (let y = 89; y <= 98; y += 1) {
    const hw = y >= 94 ? 6 : 6 - (94 - y);
    for (let x = bcx - hw; x <= bcx + hw; x += 1) {
      const isRim = Math.abs(x - bcx) === hw || y === 98;
      g.set(x, y, bz1 - 1, isRim ? pal.brass(x, y, bz1) : pal.tileSlope(x, y, bz1), isRim ? 'brass' : 'tile');
    }
  }
  g.box(bcx - 2, 92, bz1, bcx + 2, 95, bz1, pal.grapeDark, 'foliage');

  // 4. Steeply pitched terracotta pantile gable roof + exposed rafters + cupola ridge vent
  const roofX0 = bx0 - 7;
  const roofX1 = bx1 + 7;
  const roofZ0 = bz0 - 8;
  const roofZ1 = bz1 + 9;
  const roofHalf = (bx1 - bx0) / 2;
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    for (let x = roofX0; x <= roofX1; x += 1) {
      const dx = Math.abs(x - bcx);
      const yTop = Math.round(eaveY + ridgeRise - (dx / roofHalf) * ridgeRise);
      if (yTop < eaveY - 8) continue;
      const isRidge = dx <= 2;
      const isRafterLine = ((z - roofZ0) % 10 <= 1) && z >= bz0 - 5 && z <= bz1 + 5;
      const isVerge = z <= roofZ0 + 2 || z >= roofZ1 - 2;

      // Terracotta roof shell (3 vox thick for zero pinholes & solid LOD1, broad clean pantile bands)
      const colFn = isRidge
        ? pal.tileRidge
        : (Math.floor(x / 8) % 2 === 0 ? pal.tileSlope : pal.tileAlt);
      const ribStep = (!isRidge && ((z % 6) < 2)) ? 1 : 0;
      for (let t = 0; t <= 2 + ribStep; t += 1) {
        const yy = yTop + t;
        if (g.inBounds(x, yy, z)) g.set(x, yy, z, colFn(x, yy, z), 'tile');
      }
      // Carved oak verge-boards & underside exposed rafters
      if (isVerge || isRafterLine) {
        g.set(x, yTop - 1, z, pal.oakBeam(x, yTop - 1, z), 'timber');
        g.set(x, yTop - 2, z, pal.oakBeam(x, yTop - 2, z), 'timber');
      }
    }
  }
  // Stepped ridge-cap crest tiles running peak length
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    const ry = eaveY + ridgeRise + 4;
    g.box(bcx - 2, ry - 1, z, bcx + 2, ry, z, pal.tileRidge, 'tile');
    if (z % 8 === 0) g.box(bcx - 1, ry + 1, z, bcx + 1, ry + 1, z + 2, pal.tileAlt, 'tile');
  }
  // Central brass-capped ventilation louver cupola on roof ridge
  const cupZ0 = bcz - 8;
  const cupZ1 = bcz + 8;
  for (let y = eaveY + ridgeRise - 6; y <= eaveY + ridgeRise + 11; y += 1) {
    for (let x = bcx - 8; x <= bcx + 8; x += 1) {
      for (let z = cupZ0; z <= cupZ1; z += 1) {
        const isEdge = Math.abs(x - bcx) >= 6 || Math.abs(z - bcz) >= 6;
        if (!isEdge && y > eaveY + ridgeRise + 2 && y < eaveY + ridgeRise + 9) continue;
        if (y >= eaveY + ridgeRise + 10) continue;
        g.set(x, y, z, (Math.abs(x - bcx) >= 6 && Math.abs(z - bcz) >= 6) ? pal.oakBeam(x, y, z) : pal.plasterXY(x, y, z), (Math.abs(x - bcx) >= 6 && Math.abs(z - bcz) >= 6) ? 'timber' : 'plaster');
      }
    }
  }
  // Pyramidal slate/brass cupola cap + finial
  for (let dy = 0; dy <= 7; dy += 1) {
    const r = 10 - dy * 1.25;
    g.box(Math.round(bcx - r), eaveY + ridgeRise + 10 + dy, Math.round(bcz - r), Math.round(bcx + r), eaveY + ridgeRise + 10 + dy, Math.round(bcz + r), dy >= 5 ? pal.brass : pal.tileRidge, dy >= 5 ? 'brass' : 'tile');
  }
  g.box(bcx - 1, eaveY + ridgeRise + 18, bcz - 1, bcx + 1, eaveY + ridgeRise + 22, bcz + 1, pal.brass, 'brass');

  // 5. HERO CENTERPIECE: Massive Timber Screw-Press Vat & Overhead Press Gantry
  const pxC = bcx - 8; // x = 54
  const pzC = bcz - 4; // z = 57
  // Circular dressed stone curb pedestal (y = 6..12)
  for (let y = floorY; y <= 13; y += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      for (let dz = -23; dz <= 23; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= 22.5 && (y <= 10 || d >= 18.5)) {
          g.set(pxC + dx, y, pzC + dz, pal.limestoneXY(pxC + dx, y, pzC + dz), 'ashlar');
        }
      }
    }
  }
  // Staved slatted oak winepress basket (r = 16.5, y = 11..30) bound with 3 heavy iron hoops
  for (let y = 11; y <= 30; y += 1) {
    const isHoop = y === 14 || y === 21 || y === 28;
    for (let dx = -17; dx <= 17; dx += 1) {
      for (let dz = -17; dz <= 17; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (y === 11 && d <= 16.5) {
          g.set(pxC + dx, y, pzC + dz, pal.oakLight(pxC + dx, y, pzC + dz), 'timber');
        } else if (d >= 13.8 && d <= 16.6) {
          const ang = Math.atan2(dz, dx);
          const isGap = !isHoop && (Math.abs(Math.sin(ang * 12)) < 0.14);
          if (!isGap) {
            g.set(pxC + dx, y, pzC + dz, isHoop ? pal.iron(pxC + dx, y, pzC + dz) : pal.oakStave(pxC + dx, y, pzC + dz), isHoop ? 'iron' : 'timber');
          }
        }
      }
    }
  }
  // Dry dark-stained pressed grape pomace mound & heavy oak platen disc inside basket
  for (let dx = -13; dx <= 13; dx += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 13.4) {
        g.set(pxC + dx, 24, pzC + dz, pal.grapeDark(pxC + dx, 24, pzC + dz), 'foliage');
        g.set(pxC + dx, 25, pzC + dz, pal.grapeDark(pxC + dx, 25, pzC + dz), 'foliage');
        g.set(pxC + dx, 26, pzC + dz, pal.oakBeam(pxC + dx, 26, pzC + dz), 'timber');
        g.set(pxC + dx, 27, pzC + dz, pal.endgrain(pxC + dx, 27, pzC + dz), 'endgrain');
      }
    }
  }
  // Cross-crib timber pressing blocks stacked beneath screw collar
  g.box(pxC - 11, 28, pzC - 4, pxC + 11, 31, pzC + 4, pal.oakWarm, 'timber');
  g.box(pxC - 4, 32, pzC - 11, pxC + 4, 35, pzC + 11, pal.oakBeam, 'timber');
  // Brass thrust collar plate
  g.box(pxC - 6, 36, pzC - 6, pxC + 6, 39, pzC + 6, pal.brass, 'brass');
  // Helical carved oak acme screw rising up through heavy overhead gantry beam (y = 36..72)
  for (let y = 36; y <= 73; y += 1) {
    const twist = y * 0.65;
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dx, dz);
        const ridge = Math.sin(twist + Math.atan2(dz, dx) * 2) > 0.15 ? 1.1 : 0;
        if (d <= 3.8 + ridge) {
          g.set(pxC + dx, y, pzC + dz, y >= 70 ? pal.brass(pxC + dx, y, pzC + dz) : pal.endgrain(pxC + dx, y, pzC + dz), y >= 70 ? 'brass' : 'endgrain');
        }
      }
    }
  }
  // Twin heavy oak gantry cheek posts & cross-headbeam clamping the screw (y = 6..62)
  for (const s of [-1, 1]) {
    g.box(pxC + s * 22 - 3, floorY, pzC - 4, pxC + s * 22 + 3, 62, pzC + 4, pal.oakBeam, 'timber');
    g.box(pxC + s * 22 - 4, floorY, pzC - 5, pxC + s * 22 + 4, 10, pzC + 5, pal.iron, 'iron');
    // Diagonal braces from gantry posts down to curb
    drawBeam(g, [pxC + s * 22, 48, pzC], [pxC + s * 10, 58, pzC], 1.3, 1.3, pal.oakBeam, 'timber');
  }
  g.box(pxC - 26, 56, pzC - 5, pxC + 26, 63, pzC + 5, pal.oakBeam, 'timber');
  g.box(pxC - 25, 57, pzC - 6, pxC + 25, 59, pzC + 6, pal.iron, 'iron');
  // Twin iron-tipped turning lever bars projecting horizontally from screw nut!
  drawBeam(g, [pxC - 20, 41, pzC - 10], [pxC + 20, 41, pzC + 10], 1.25, 1.25, pal.oakWarm, 'timber');
  g.box(pxC - 22, 40, pzC - 12, pxC - 19, 43, pzC - 9, pal.iron, 'iron');
  g.box(pxC + 19, 40, pzC + 9, pxC + 22, 43, pzC + 12, pal.iron, 'iron');

  // Wooden press discharge spout projecting +Z toward DRY oak receiving tub (initialMass: 0)
  g.box(pxC - 3, 10, pzC + 17, pxC + 3, 12, pzC + 25, pal.oakWarm, 'timber');
  g.clearBox(pxC - 1, 11, pzC + 17, pxC + 1, 12, pzC + 25);
  // Dry staved receiving tub resting cleanly on floor (y = 6..14, hollow dry cavity!)
  const tubX = pxC;
  const tubZ = pzC + 28;
  for (let y = floorY; y <= 14; y += 1) {
    const isHoop = y === 9 || y === 13;
    for (let dx = -9; dx <= 9; dx += 1) {
      for (let dz = -9; dz <= 9; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (y <= floorY + 1 && d <= 8.2) {
          g.set(tubX + dx, y, tubZ + dz, pal.oakLight(tubX + dx, y, tubZ + dz), 'timber');
        } else if (d >= 6.4 && d <= 8.6) {
          g.set(tubX + dx, y, tubZ + dz, isHoop ? pal.iron(tubX + dx, y, tubZ + dz) : pal.oakStave(tubX + dx, y, tubZ + dz), isHoop ? 'iron' : 'timber');
        }
      }
    }
  }

  // 6. West bay stacked iron-hooped wine casks on timber cradle racks + grape baskets + pitchers
  const rackX = bx0 + 18;
  // Lower oak cradle skids (y = 6..11)
  g.box(rackX - 9, floorY, 26, rackX - 6, 11, 88, pal.oakBeam, 'timber');
  g.box(rackX + 6, floorY, 26, rackX + 9, 11, 88, pal.oakBeam, 'timber');
  // 3 lower large casks facing +X aisle with brass spigots!
  buildWineCask(g, rackX, 10, 36, 9, 18, 'x', pal, true);
  buildWineCask(g, rackX, 10, 58, 9, 18, 'x', pal, true);
  buildWineCask(g, rackX, 10, 80, 9, 18, 'x', pal, true);
  // Middle oak cross-cradle deck & 2 upper wine casks
  g.box(rackX - 8, 27, 36, rackX + 8, 30, 80, pal.oakBeam, 'timber');
  buildWineCask(g, rackX, 30, 47, 8, 17, 'x', pal, false);
  buildWineCask(g, rackX, 30, 69, 8, 17, 'x', pal, false);

  // Small tasting stool & glazed ceramic wine pitchers near front-right bay
  const tblX = bx1 - 18;
  const tblZ = bz1 - 22;
  g.box(tblX - 10, floorY, tblZ - 7, tblX - 7, 22, tblZ + 7, pal.oakBeam, 'timber');
  g.box(tblX + 7, floorY, tblZ - 7, tblX + 10, 22, tblZ + 7, pal.oakBeam, 'timber');
  g.box(tblX - 13, 21, tblZ - 9, tblX + 13, 24, tblZ + 9, pal.oakWarm, 'timber');
  // Glazed terracotta & cream wine pitchers on tasting table
  for (const [ox, oz, col] of [[-5, -2, pal.pitcherClay], [3, 1, pal.pitcherCream]]) {
    g.box(tblX + ox - 2, 25, tblZ + oz - 2, tblX + ox + 2, 30, tblZ + oz + 2, col, 'glaze');
    g.box(tblX + ox - 1, 31, tblZ + oz - 1, tblX + ox + 1, 34, tblZ + oz + 1, col, 'glaze');
  }
  // Overflowing grape harvest baskets beside front arcade steps & press
  buildGrapeBasket(g, bcx + 28, floorY, bz1 - 8, 6, 8, pal.grapeDark, pal);
  buildGrapeBasket(g, bcx + 40, floorY, bz1 - 15, 5, 7, pal.grapeGreen, pal);
  buildGrapeBasket(g, bx0 + 18, floorY, bz1 - 12, 6, 8, pal.grapeDark, pal);

  // Hanging wrought-iron coach lanterns on front arcade beams (r >= 0.9 rods for LOD1!)
  for (const lx of [bcx - 24, bcx + 24]) {
    drawBeam(g, [lx, eaveY - 3, bz1 - 2], [lx, eaveY - 14, bz1 - 2], 0.95, 0.95, pal.iron, 'iron');
    g.box(lx - 3, eaveY - 15, bz1 - 5, lx + 3, eaveY - 13, bz1 + 1, pal.iron, 'iron');
    g.box(lx - 2, eaveY - 21, bz1 - 4, lx + 2, eaveY - 16, bz1, pal.lanternGlow, 'emissive_rune');
    g.box(lx - 3, eaveY - 23, bz1 - 5, lx + 3, eaveY - 22, bz1 + 1, pal.iron, 'iron');
  }

  // 7. East (+X) grapevine-draped timber trellis pergola extending to x = 155
  const pgX0 = bx1 - 1;
  const pgX1 = 154;
  const pgY = 58;
  const pgZs = [26, 62, 98];
  for (const pz of pgZs) {
    // Stone foot plinth + oak post
    g.box(pgX1 - 4, 0, pz - 4, pgX1 + 4, 12, pz + 4, pal.limestoneZY, 'ashlar');
    g.box(pgX1 - 2, 12, pz - 2, pgX1 + 2, pgY + 2, pz + 2, pal.oakBeamSide, 'timber');
    // Sturdy angled knee brace
    drawBeam(g, [pgX1, pgY - 12, pz], [pgX1 - 12, pgY, pz], 1.2, 1.2, pal.oakBeam, 'timber');
    // Overhead oak pergola beams anchored straight into barn wall-plate!
    g.box(pgX0, pgY - 2, pz - 2, pgX1 + 3, pgY + 2, pz + 2, pal.oakBeam, 'timber');
  }
  // Longitudinal pergola beam linking outer posts + cross laths
  g.box(pgX1 - 2, pgY - 2, 24, pgX1 + 2, pgY + 2, 102, pal.oakBeamSide, 'timber');
  for (let x = pgX0 + 6; x <= pgX1 - 3; x += 8) {
    g.box(x - 1, pgY + 2, 24, x + 1, pgY + 4, 101, pal.oakWarm, 'timber');
  }
  // Woody gnarled grapevine trunks climbing up each pergola post into the overhead lattice
  for (const pz of pgZs) {
    drawBeam(g, [pgX1 - 2, 2, pz + 3], [pgX1 + 1, 24, pz + 4], 1.35, 1.15, pal.oakBeam, 'timber');
    drawBeam(g, [pgX1 + 1, 24, pz + 4], [pgX1 - 1, 46, pz - 3], 1.15, 1.0, pal.oakBeam, 'timber');
    drawBeam(g, [pgX1 - 1, 46, pz - 3], [pgX1 - 3, pgY + 4, pz], 1.0, 0.9, pal.oakBeam, 'timber');
  }
  // Lush sunlit grapevine canopy clusters + hanging purple grape bunches!
  for (let x = pgX0 + 2; x <= pgX1 + 3; x += 1) {
    for (let z = 23; z <= 102; z += 1) {
      const wave = Math.sin(x * 0.16 + z * 0.11) + Math.cos(x * 0.09 - z * 0.17);
      if (wave > -0.35) {
        const thick = wave > 0.7 ? 5 : wave > 0.15 ? 4 : 3;
        for (let dy = 0; dy < thick; dy += 1) {
          g.set(x, pgY + 4 + dy, z, pal.vineLeaf(x, pgY + 4 + dy, z), 'foliage');
        }
        // Draping outer vine fronds (start at dd=0 to weld directly into canopy y=pgY+4!)
        if ((x >= pgX1 - 2 || z <= 27 || z >= 98) && hash3(x, 1, z, 67) > 0.55) {
          const drop = 4 + Math.floor(hash3(x, 2, z, 71) * 14);
          for (let dd = 0; dd <= drop; dd += 1) {
            g.set(x, pgY + 3 - dd, z, pal.vineLeaf(x, pgY + 3 - dd, z), 'foliage');
          }
        }
      }
    }
  }
  // Plump dark-purple grape clusters hanging clearly under pergola rafters (connected to canopy!)
  for (const [gx, gz, len] of [
    [126, 36, 9], [134, 48, 10], [142, 34, 8], [146, 56, 11],
    [128, 74, 10], [138, 86, 9], [148, 78, 10], [132, 60, 8],
  ]) {
    drawBeam(g, [gx, pgY + 4, gz], [gx, pgY + 3 - len, gz], 0.95, 0.7, pal.grapeDark, 'foliage');
    for (let dy = 2; dy <= len; dy += 1) {
      const rr = dy < len * 0.6 ? 2.4 : 1.5;
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          if (Math.hypot(ox, oz) <= rr) {
            g.set(gx + ox, pgY + 3 - dy, gz + oz, pal.grapeDark(gx + ox, pgY + 3 - dy, gz + oz), 'foliage');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    frontageSpec,
    interactionSockets,
    fluidContainers,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  frontageSpec,
  interactionSockets,
  fluidContainers,
  build,
  buildVisual,
  buildAtomicBuffers,
});
