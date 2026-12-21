/**
 * @file src/content/packs/furnishings/p5f_clockwork_alchemical_workbench.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c1_furnishings_interior_fixtures`:
 * `c1_furn_clockwork_alchemical_workbench` (考工蒸馏器炼金调香台 / Clockwork Alembic & Perfumery Workbench).
 *
 * Pure deterministic hard-voxel alchemical workstation (zero fluid, fabric, or flora channels):
 * - Grounded walnut multi-drawer apothecary cabinet (`groundOffsetY = 0`) with solid brass plinth
 *   ferrules, recessed center kneehole, brass footrest crossbar, and red-copper corner straps.
 * - Honed black slate worktop framed with beveled red-copper edging and inlaid brass rule.
 * - Three-tier walnut backboard hutch with pierced arched display bays, brass guard rails,
 *   faceted rainbow reagent bottles, and a central brass astrolabe finial.
 * - Left distillation rig: forged-iron tripod over a warm-orange alcohol spirit lamp
 *   (`emissive_glow`), faceted boiling alembic retort with swan-neck copper dome, helical
 *   copper condenser coil, luminous cyan-rune receiving flask (`emissive_rune`), and a 4-pane
 *   beveled glass hood (`glassPanes` with positive `[w, h]` and `[rx, ry, rz]`).
 * - Right perfumery zone: granite mortar and brass pestle, rainbow essence vials, gooseneck
 *   hooded brass bench lamp (`emissive_glow`), and two pivot-centered kinetic sub-meshes
 *   (`clockwork_agitator_gear` rotating brass drive wheel and `apothecary_balance_beam`
 *   oscillating twin-pan brass scale; `position: {x, y, z}`, zero double-offset).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_clockwork_alchemical_workbench';

const VS = 0.02; // 50 voxels/m (~1.76m wide x 1.80m tall x 0.80m deep)
const W = 92; // 1.84m
const H = 92; // 1.84m
const D = 44; // 0.88m

// Nominal occupied center: x in [2, 89] -> 46.0; z in [2, 41] -> 22.0
const CX = 46;
const CZ = 22;

const GEAR_NODE = 'clockwork_agitator_gear';
const BALANCE_NODE = 'apothecary_balance_beam';

const GEAR_PIVOT = Object.freeze([28, 66, 26]);
const BALANCE_PIVOT = Object.freeze([65, 64, 21]);

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_c1_furn_clockwork_alchemical_workbench_craft_front',
    role: 'station',
    label: '在黑石调香台前操控考工蒸馏器配制秘药与香精',
    approachLocal: Object.freeze({ position: staticPos(46, 0, 58) }),
    contactLocal: Object.freeze({ position: staticPos(46, 44, 38) }),
    exitLocal: Object.freeze({ position: staticPos(46, 0, 62) }),
  }),
  Object.freeze({
    id: 'sock_alchemical_gear_control',
    role: 'control',
    label: '拨动左侧考工黄铜齿轮组调节蒸馏搅拌速率',
    approachLocal: Object.freeze({ position: staticPos(28, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(28, 66, 36) }),
    exitLocal: Object.freeze({ position: staticPos(28, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_perfumery_balance_surface',
    role: 'surface',
    label: '在右侧黑石台面与黄铜天平上称量香料与试剂瓶',
    approachLocal: Object.freeze({ position: staticPos(65, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(65, 44, 34) }),
    exitLocal: Object.freeze({ position: staticPos(65, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_alchemical_bench_lamps',
    role: 'light',
    label: '点燃酒精灯炉芯与右侧鹅颈台灯照亮炼金工位',
    approachLocal: Object.freeze({ position: staticPos(80, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(81, 64, 24) }),
    exitLocal: Object.freeze({ position: staticPos(84, 0, 58) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'alchemy_perfumery_clockwork',
  variantId: 'p5f_clockwork_alchemical_workbench',
  functionalSlotType: 'workbench_anvil',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GEAR_NODE,
    node: GEAR_NODE,
    label: '考工黄铜驱动齿轮与搅拌轴',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.9,
    phase: 0.0,
    pivot: staticVec3(GEAR_PIVOT[0], GEAR_PIVOT[1], GEAR_PIVOT[2]),
  }),
  Object.freeze({
    id: BALANCE_NODE,
    node: BALANCE_NODE,
    label: '调香双盘黄铜精密天平摇臂',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.4,
    phase: 0.35,
    pivot: staticVec3(BALANCE_PIVOT[0], BALANCE_PIVOT[1], BALANCE_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'alchemical_workbench_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'sock_c1_furn_clockwork_alchemical_workbench_craft_front',
      node: GEAR_NODE,
      at: staticVec3(46, 44, 22),
    }),
    Object.freeze({
      id: 'reagent_bench_surface',
      kind: 'surface',
      socket: 'sock_perfumery_balance_surface',
      at: staticVec3(65, 44, 26),
      clearanceM: Object.freeze([0.56, 0.34, 0.44]),
      accepts: Object.freeze(['alchemy_flask', 'herb_mortar', 'reagent_vial', 'essence_jar', 'apothecary_jar', 'flask', 'potion_vial', 'mortar_pestle', 'herb_bundle', 'alchemical_tool']),
    }),
    Object.freeze({
      id: 'clockwork_agitator_control',
      kind: 'control',
      socket: 'sock_alchemical_gear_control',
      node: GEAR_NODE,
      at: staticVec3(28, 66, 26),
    }),
    Object.freeze({
      id: 'alchemical_bench_light',
      kind: 'light',
      socket: 'sock_alchemical_bench_lamps',
      at: staticVec3(81, 64, 19),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '考工蒸馏器炼金调香台',
  nameEn: 'Clockwork Alembic and Perfumery Workbench',
  category: 'furnishing',
  familyId: 'alchemy_perfumery_clockwork',
  variantId: 'p5f_clockwork_alchemical_workbench',
  functionalSlotType: 'workbench_anvil',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  walnutDark: paint('timber', 0x352218),
  walnutMid: paint('timber', 0x4e3322),
  walnutWarm: paint('timber', 0x67452e),
  walnutRecess: paint('timber', 0x24160f),
  slateDark: paint('ashlar', 0x2a2f36),
  slateMid: paint('ashlar', 0x3d444d),
  slateLight: paint('ashlar', 0x565f6b),
  graniteMid: paint('ashlar', 0x7b8188),
  graniteLight: paint('ashlar', 0x9aa0a8),
  copperDark: paint('metal', 0x824126),
  copperMid: paint('metal', 0xb35d37),
  copperBright: paint('metal', 0xd67e4f),
  brassDark: paint('metal', 0x856426),
  brassMid: paint('metal', 0xb88f3b),
  brassBright: paint('metal', 0xdfba63),
  ironDark: paint('metal', 0x272b31),
  ironMid: paint('metal', 0x454b54),
  glassRim: paint('glaze', 0xa8cdd4),
  glassClear: paint('glaze', 0xd2ebef),
  elixirAmber: paint('glaze', 0xd68928),
  elixirEmerald: paint('glaze', 0x2f9b6e),
  elixirCobalt: paint('glaze', 0x366eb5),
  elixirRuby: paint('glaze', 0xb53445),
  elixirAmethyst: paint('glaze', 0x7d45a6),
  cork: paint('timber', 0xa78152),
  parchment: paint('plaster', 0xd9cba9),
  ceramic: paint('glaze', 0xc9c0b1),
  flameCore: paint('glaze', 0xffb347),
  flameBright: paint('glaze', 0xffe49e),
  runeCyan: paint('glaze', 0x5ef2ff),
  runeAqua: paint('glaze', 0x29c7e6),
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxX < minX) {
    return { minX: 0, maxX: gx - 1, minY: 0, maxY: gy - 1, minZ: 0, maxZ: gz - 1, cx: gx / 2, cz: gz / 2 };
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'standard') {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function fillBottle(g, x, y, z, bodyH, bodyColor, mat = 'standard', neckH = 2) {
  fillBox(g, x, y, z, x + 2, y + bodyH - 1, z + 2, bodyColor, mat);
  fillBox(g, x + 1, y + bodyH, z + 1, x + 1, y + bodyH + neckH - 1, z + 1, P.glassRim, 'standard');
  fillBox(g, x + 1, y + bodyH + neckH, z + 1, x + 1, y + bodyH + neckH, z + 1, P.cork, 'standard');
}

function buildStaticWorkbench(g, isLod1) {
  // 1. Grounded Walnut Pedestal Legs & Brass Plinth Ferrules (y = 0..40)
  const legXs = [
    [4, 7],
    [30, 33],
    [58, 61],
    [84, 87],
  ];
  const legZs = [
    [4, 7],
    [35, 38],
  ];
  for (const [lx0, lx1] of legXs) {
    for (const [lz0, lz1] of legZs) {
      fillBox(g, lx0, 0, lz0, lx1, 2, lz1, P.brassDark, 'metal');
      fillBox(g, lx0, 3, lz0, lx1, 40, lz1, P.walnutDark, 'standard');
    }
  }

  // Grounded plinth rails under left and right cabinets so bases feel anchored
  fillBox(g, 5, 0, 5, 32, 2, 37, P.walnutRecess, 'standard');
  fillBox(g, 59, 0, 5, 86, 2, 37, P.walnutRecess, 'standard');
  fillBox(g, 4, 2, 4, 33, 3, 38, P.brassDark, 'metal');
  fillBox(g, 58, 2, 4, 87, 3, 38, P.brassDark, 'metal');

  // Left multi-drawer cabinet carcass (x = 4..33, y = 4..40, z = 4..38)
  fillBox(g, 4, 4, 4, 33, 40, 38, P.walnutMid, 'standard');
  const leftDrawerYs = [
    [5, 12],
    [14, 21],
    [23, 30],
    [32, 39],
  ];
  for (const [dy0, dy1] of leftDrawerYs) {
    fillBox(g, 6, dy0, 38, 31, dy1, 38, P.walnutWarm, 'standard');
    fillBox(g, 6, dy0 - 1, 38, 31, dy0 - 1, 38, P.walnutRecess, 'standard');
    const midY = Math.floor((dy0 + dy1) / 2);
    fillBox(g, 16, midY, 39, 21, midY + 1, 39, P.brassBright, 'metal');
    if (!isLod1) {
      fillBox(g, 7, dy0 + 1, 39, 7, dy0 + 1, 39, P.copperMid, 'metal');
      fillBox(g, 30, dy0 + 1, 39, 30, dy0 + 1, 39, P.copperMid, 'metal');
    }
  }

  // Right apothecary cabinet carcass (x = 58..87, y = 4..40, z = 4..38)
  fillBox(g, 58, 4, 4, 87, 40, 38, P.walnutMid, 'standard');
  const rightDrawerYs = [
    [32, 39],
    [23, 30],
  ];
  for (const [dy0, dy1] of rightDrawerYs) {
    fillBox(g, 60, dy0, 38, 85, dy1, 38, P.walnutWarm, 'standard');
    fillBox(g, 60, dy0 - 1, 38, 85, dy0 - 1, 38, P.walnutRecess, 'standard');
    const midY = Math.floor((dy0 + dy1) / 2);
    fillBox(g, 70, midY, 39, 75, midY + 1, 39, P.brassBright, 'metal');
  }
  // Lower cabinet door with recessed molding & brass hinges
  fillBox(g, 60, 5, 38, 85, 21, 38, P.walnutWarm, 'standard');
  fillBox(g, 63, 8, 38, 82, 18, 38, P.walnutDark, 'standard');
  fillBox(g, 64, 9, 38, 81, 17, 38, P.walnutMid, 'standard');
  fillBox(g, 61, 12, 39, 62, 14, 39, P.brassBright, 'metal');
  fillBox(g, 84, 7, 39, 85, 9, 39, P.copperBright, 'metal');
  fillBox(g, 84, 17, 39, 85, 19, 39, P.copperBright, 'metal');

  // Center kneehole bridge: rear modesty panel, footrest brass bar, and shallow tool drawer
  fillBox(g, 34, 4, 4, 57, 40, 6, P.walnutDark, 'standard');
  fillBox(g, 34, 6, 16, 57, 7, 17, P.brassMid, 'metal');
  fillBox(g, 34, 33, 6, 57, 40, 38, P.walnutMid, 'standard');
  fillBox(g, 36, 34, 38, 55, 39, 38, P.walnutWarm, 'standard');
  fillBox(g, 41, 36, 39, 43, 37, 39, P.brassBright, 'metal');
  fillBox(g, 48, 36, 39, 50, 37, 39, P.brassBright, 'metal');

  // Outer side panels: copper corner straps and brass side tool rails (x = 3 and x = 88)
  for (const sx of [3, 88]) {
    fillBox(g, sx, 4, 4, sx, 40, 6, P.copperDark, 'metal');
    fillBox(g, sx, 4, 36, sx, 40, 38, P.copperDark, 'metal');
    fillBox(g, sx, 28, 10, sx, 29, 32, P.brassMid, 'metal');
    fillBox(g, sx, 14, 10, sx, 15, 32, P.copperMid, 'metal');
  }
  // Rear cabinet copper bracing & vertical piping manifold on z = 3
  fillBox(g, 4, 4, 3, 87, 6, 3, P.copperDark, 'metal');
  fillBox(g, 4, 38, 3, 87, 40, 3, P.copperDark, 'metal');
  fillBox(g, 18, 6, 3, 19, 40, 3, P.copperMid, 'metal');
  fillBox(g, 72, 6, 3, 73, 40, 3, P.copperMid, 'metal');

  // 2. Honed Black Slate Worktop with Red-Copper Edging (y = 41..43, x = 2..89, z = 2..41)
  fillBox(g, 3, 41, 3, 88, 43, 40, P.slateDark, 'standard');
  fillBox(g, 5, 43, 5, 86, 43, 38, P.slateMid, 'standard');
  fillBox(g, 2, 42, 2, 89, 43, 3, P.copperMid, 'metal');
  fillBox(g, 2, 42, 40, 89, 43, 41, P.copperMid, 'metal');
  fillBox(g, 2, 42, 2, 3, 43, 41, P.copperMid, 'metal');
  fillBox(g, 88, 42, 2, 89, 43, 41, P.copperMid, 'metal');
  for (const cx0 of [2, 88]) {
    for (const cz0 of [2, 40]) {
      fillBox(g, cx0, 41, cz0, cx0 + 1, 43, cz0 + 1, P.copperBright, 'metal');
    }
  }
  fillBox(g, 48, 43, 38, 84, 43, 38, P.brassMid, 'metal');

  // 3. Three-Tier Backboard Reagent Hutch & Pierced Display Bays (y = 44..88, z = 3..14)
  fillBox(g, 4, 44, 3, 87, 83, 5, P.walnutDark, 'standard');
  clearBox(g, 10, 61, 3, 29, 70, 5);
  clearBox(g, 62, 61, 3, 81, 70, 5);
  fillBox(g, 9, 60, 3, 30, 60, 5, P.brassDark, 'metal');
  fillBox(g, 9, 71, 3, 30, 71, 5, P.brassDark, 'metal');
  fillBox(g, 61, 60, 3, 82, 60, 5, P.brassDark, 'metal');
  fillBox(g, 61, 71, 3, 82, 71, 5, P.brassDark, 'metal');

  for (const [px0, px1] of [
    [4, 6],
    [34, 36],
    [55, 57],
    [85, 87],
  ]) {
    fillBox(g, px0, 44, 4, px1, 84, 10, P.walnutMid, 'standard');
    fillBox(g, px0, 44, 10, px1, 46, 11, P.brassMid, 'metal');
    fillBox(g, px0, 82, 10, px1, 84, 11, P.brassBright, 'metal');
  }

  fillBox(g, 3, 84, 3, 88, 85, 12, P.walnutDark, 'standard');
  fillBox(g, 2, 86, 2, 89, 87, 13, P.copperMid, 'metal');
  fillBox(g, 41, 87, 6, 50, 88, 10, P.brassMid, 'metal');
  fillBox(g, 44, 88, 7, 47, 90, 9, P.brassBright, 'metal');

  for (const sy of [58, 72]) {
    fillBox(g, 7, sy, 6, 84, sy + 1, 13, P.walnutWarm, 'standard');
    fillBox(g, 7, sy + 3, 13, 84, sy + 3, 13, P.brassBright, 'metal');
    for (const rx of [12, 26, 46, 65, 79]) {
      fillBox(g, rx, sy + 2, 13, rx, sy + 3, 13, P.brassMid, 'metal');
    }
  }

  // Mid shelf (y = 60): luminous bottles aligned with pierced rear windows for bright night back-view
  fillBottle(g, 11, 60, 8, 5, P.elixirEmerald, 'standard', 2);
  fillBox(g, 16, 60, 7, 19, 64, 10, P.flameCore, 'emissive_glow');
  fillBox(g, 17, 65, 8, 18, 66, 9, P.glassRim, 'standard');
  fillBox(g, 17, 67, 8, 18, 67, 9, P.cork, 'standard');
  fillBottle(g, 23, 60, 8, 6, P.elixirCobalt, 'standard', 2);

  fillBox(g, 39, 60, 7, 46, 61, 11, P.parchment, 'standard');
  fillBox(g, 40, 62, 8, 45, 63, 10, P.parchment, 'standard');
  fillBottle(g, 49, 60, 8, 5, P.elixirRuby, 'standard', 2);

  fillBottle(g, 63, 60, 8, 5, P.elixirAmethyst, 'standard', 2);
  fillBox(g, 69, 60, 7, 72, 64, 10, P.runeCyan, 'emissive_rune');
  fillBox(g, 70, 65, 8, 71, 66, 9, P.glassRim, 'standard');
  fillBox(g, 70, 67, 8, 71, 67, 9, P.cork, 'standard');
  fillBottle(g, 76, 60, 8, 6, P.elixirAmber, 'standard', 2);

  // Upper shelf (y = 74): assorted tall apothecary jars & ceramic pots
  if (!isLod1) {
    fillBottle(g, 10, 74, 8, 6, P.elixirAmber, 'standard', 2);
    fillBottle(g, 17, 74, 8, 5, P.elixirRuby, 'standard', 2);
    fillBottle(g, 24, 74, 8, 7, P.elixirEmerald, 'standard', 2);
    fillBox(g, 39, 74, 7, 43, 78, 11, P.ceramic, 'standard');
    fillBox(g, 40, 79, 8, 42, 79, 10, P.brassMid, 'metal');
    fillBox(g, 47, 74, 7, 51, 77, 11, P.ceramic, 'standard');
    fillBox(g, 48, 78, 8, 50, 78, 10, P.copperMid, 'metal');
    fillBottle(g, 62, 74, 8, 6, P.elixirCobalt, 'standard', 2);
    fillBottle(g, 69, 74, 8, 5, P.elixirAmethyst, 'standard', 2);
    fillBottle(g, 76, 74, 8, 6, P.elixirEmerald, 'standard', 2);
  }

  // 4. Left Bench: Alcohol Spirit Lamp, Iron Tripod, Boiling Alembic & Helical Copper Condenser
  fillBox(g, 13, 44, 21, 23, 45, 31, P.ironDark, 'metal');
  for (const [tx, tz] of [
    [13, 21],
    [22, 21],
    [13, 30],
    [22, 30],
  ]) {
    fillBox(g, tx, 46, tz, tx + 1, 54, tz + 1, P.ironMid, 'metal');
  }
  fillBox(g, 13, 54, 21, 23, 55, 31, P.ironDark, 'metal');
  clearBox(g, 15, 54, 23, 21, 55, 29);

  // Brass alcohol lamp reservoir + bright warm-orange flame core (emissive_glow)
  fillBox(g, 16, 46, 24, 20, 47, 28, P.brassMid, 'metal');
  fillBox(g, 17, 48, 25, 19, 53, 27, P.flameCore, 'emissive_glow');
  fillBox(g, 18, 49, 26, 18, 52, 26, P.flameBright, 'emissive_glow');

  // Faceted Boiling Alembic Retort Flask (x = 14..22, y = 54..68, z = 22..30)
  fillBox(g, 15, 54, 23, 21, 55, 29, P.glassRim, 'standard');
  fillBox(g, 14, 56, 22, 22, 62, 30, P.elixirAmber, 'standard');
  fillBox(g, 16, 57, 22, 20, 61, 30, P.flameCore, 'emissive_glow');
  fillBox(g, 14, 57, 24, 22, 61, 28, P.flameCore, 'emissive_glow');
  fillBox(g, 15, 63, 23, 21, 65, 29, P.glassClear, 'standard');
  fillBox(g, 16, 66, 24, 20, 68, 28, P.copperMid, 'metal');
  // Swan-neck copper vapor dome arching over to the helical condenser coil
  fillBox(g, 17, 69, 25, 19, 74, 27, P.copperBright, 'metal');
  fillBox(g, 19, 73, 25, 35, 75, 27, P.copperBright, 'metal');
  fillBox(g, 33, 71, 25, 35, 73, 27, P.copperMid, 'metal');

  // Clockwork Brass Gear-Bridge Frame (x = 26..42, z = 18..34, y = 44..78)
  for (const [fx, fz] of [
    [26, 18],
    [26, 32],
    [40, 18],
    [40, 32],
  ]) {
    fillBox(g, fx, 44, fz, fx + 2, 45, fz + 2, P.brassDark, 'metal');
    fillBox(g, fx, 46, fz, fx + 1, 77, fz + 1, P.brassMid, 'metal');
  }
  fillBox(g, 26, 76, 18, 41, 77, 33, P.brassBright, 'metal');
  clearBox(g, 28, 76, 20, 39, 77, 31);
  // Central bearing bridge for the kinetic agitator gear axle
  fillBox(g, 26, 65, 18, 29, 67, 23, P.brassDark, 'metal');
  fillBox(g, 26, 65, 29, 29, 67, 33, P.brassDark, 'metal');

  // Helical Copper Condenser Coil (centered at x = 34, z = 26, y = 52..71)
  fillBox(g, 37, 44, 25, 38, 76, 27, P.copperDark, 'metal');
  const coilRadius = 3;
  const coilSteps = isLod1 ? 28 : 48;
  for (let i = 0; i <= coilSteps; i++) {
    const t = i / coilSteps;
    const ang = t * Math.PI * 6;
    const cx = Math.round(34 + Math.cos(ang) * coilRadius);
    const cz = Math.round(26 + Math.sin(ang) * coilRadius);
    const cy = Math.round(52 + t * 19);
    fillBox(g, cx, cy, cz, cx + 1, cy + 1, cz + 1, P.copperBright, 'metal');
  }
  fillBox(g, 33, 50, 25, 35, 53, 27, P.copperMid, 'metal');

  // Luminous Cyan-Rune Receiving Flask (x = 30..38, y = 44..50, z = 22..30)
  fillBox(g, 30, 44, 22, 38, 45, 30, P.brassDark, 'metal');
  fillBox(g, 31, 46, 23, 37, 49, 29, P.runeCyan, 'emissive_rune');
  fillBox(g, 32, 47, 24, 36, 48, 28, P.runeAqua, 'emissive_rune');
  fillBox(g, 32, 50, 24, 36, 50, 28, P.glassRim, 'standard');

  // Beveled Glass Hood Mullions around Alembic & Condenser (x = 10..42, z = 16..35, y = 44..78)
  for (const [mx, mz] of [
    [10, 16],
    [10, 34],
  ]) {
    fillBox(g, mx, 44, mz, mx + 1, 77, mz + 1, P.brassDark, 'metal');
  }
  fillBox(g, 10, 77, 16, 42, 78, 35, P.brassMid, 'metal');
  clearBox(g, 12, 77, 18, 40, 78, 33);

  // 5. Right Bench: Granite Mortar, Brass Balance Stand, Rainbow Vials & Hooded Bench Lamp
  fillBox(g, 50, 44, 27, 55, 45, 32, P.graniteMid, 'standard');
  fillBox(g, 49, 46, 26, 56, 49, 33, P.graniteLight, 'standard');
  clearBox(g, 51, 47, 28, 54, 49, 31);
  fillBox(g, 52, 47, 29, 53, 51, 30, P.brassBright, 'metal');
  fillBox(g, 54, 51, 29, 55, 53, 30, P.brassMid, 'metal');

  // Stationary Brass Balance Column & Base (x = 61..69, z = 17..25, y = 44..65)
  fillBox(g, 61, 44, 17, 69, 45, 25, P.brassDark, 'metal');
  fillBox(g, 63, 46, 19, 67, 47, 23, P.brassMid, 'metal');
  fillBox(g, 64, 48, 20, 66, 63, 22, P.brassBright, 'metal');
  fillBox(g, 64, 64, 20, 66, 65, 22, P.copperBright, 'metal');

  // Trio of Faceted Rainbow Perfumery Essence Vials on Front-Right Tray
  fillBox(g, 71, 44, 24, 86, 45, 36, P.brassDark, 'metal');
  fillBottle(g, 73, 46, 26, 5, P.elixirRuby, 'standard', 2);
  fillBottle(g, 78, 46, 28, 6, P.elixirEmerald, 'standard', 2);
  fillBottle(g, 82, 46, 25, 5, P.elixirCobalt, 'standard', 2);
  fillBox(g, 74, 46, 32, 76, 49, 34, P.runeCyan, 'emissive_rune');
  fillBox(g, 75, 50, 33, 75, 51, 33, P.glassRim, 'standard');

  // Right-Side Hooded Brass Gooseneck Bench Lamp (x = 78..87, z = 15..22, y = 44..71)
  fillBox(g, 83, 44, 15, 87, 46, 19, P.copperDark, 'metal');
  fillBox(g, 84, 47, 16, 86, 70, 18, P.copperMid, 'metal');
  fillBox(g, 79, 69, 16, 85, 71, 20, P.copperBright, 'metal');
  fillBox(g, 78, 66, 16, 84, 68, 22, P.brassMid, 'metal');
  clearBox(g, 79, 66, 17, 83, 66, 21);
  fillBox(g, 80, 63, 18, 82, 65, 20, P.flameCore, 'emissive_glow');
  fillBox(g, 81, 64, 19, 81, 65, 19, P.flameBright, 'emissive_glow');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.44,
    metalness: 0.72,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildClockworkGearGrid(isLod1) {
  const sg = new VoxelCraftGrid(16, 16, 8, { voxelSizeMeters: VS });
  const cx = 8;
  const cy = 8;
  fillBox(sg, cx - 1, cy - 1, 0, cx, cy, 7, P.ironDark, 'metal');
  const rOuter = 6;
  const rInner = 4;
  for (let dy = -rOuter; dy <= rOuter; dy++) {
    for (let dx = -rOuter; dx <= rOuter; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= rOuter * rOuter && d2 >= rInner * rInner) {
        fillBox(sg, cx + dx, cy + dy, 3, cx + dx, cy + dy, 4, P.brassMid, 'metal');
      } else if (d2 < rInner * rInner && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)) {
        fillBox(sg, cx + dx, cy + dy, 3, cx + dx, cy + dy, 4, P.brassDark, 'metal');
      }
    }
  }
  const teeth = isLod1 ? 4 : 8;
  for (let t = 0; t < teeth; t++) {
    const ang = (t / teeth) * Math.PI * 2;
    const tx = Math.round(cx + Math.cos(ang) * 6.5);
    const ty = Math.round(cy + Math.sin(ang) * 6.5);
    fillBox(sg, tx, ty, 3, tx, ty, 4, P.brassBright, 'metal');
  }
  fillBox(sg, cx - 1, cy - 1, 5, cx, cy, 6, P.copperBright, 'metal');
  return sg;
}

function buildBalanceBeamGrid() {
  const sg = new VoxelCraftGrid(24, 14, 8, { voxelSizeMeters: VS });
  fillBox(sg, 2, 11, 3, 21, 12, 4, P.brassBright, 'metal');
  fillBox(sg, 11, 12, 3, 12, 13, 4, P.copperBright, 'metal');
  fillBox(sg, 3, 4, 3, 3, 10, 4, P.brassMid, 'metal');
  fillBox(sg, 20, 4, 3, 20, 10, 4, P.brassMid, 'metal');
  fillBox(sg, 1, 2, 1, 5, 3, 6, P.copperMid, 'metal');
  fillBox(sg, 2, 3, 2, 4, 3, 5, P.copperBright, 'metal');
  fillBox(sg, 18, 2, 1, 22, 3, 6, P.copperMid, 'metal');
  fillBox(sg, 19, 3, 2, 21, 3, 5, P.copperBright, 'metal');
  fillBox(sg, 2, 4, 3, 4, 5, 4, P.elixirAmber, 'standard');
  fillBox(sg, 19, 4, 3, 21, 5, 4, P.brassDark, 'metal');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  buildStaticWorkbench(g, isLod1);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 beveled protective glass hood panes enclosing the left alembic/condenser chamber
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'alembic_hood_glass_front',
      position: Object.freeze([toX(26), toY(61), toZ(35)]),
      size: Object.freeze([0.6, 0.6]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc8eef5,
      opacity: 0.28,
    }),
    Object.freeze({
      id: 'alembic_hood_glass_back',
      position: Object.freeze([toX(26), toY(61), toZ(16)]),
      size: Object.freeze([0.6, 0.6]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xc8eef5,
      opacity: 0.28,
    }),
    Object.freeze({
      id: 'alembic_hood_glass_left',
      position: Object.freeze([toX(10), toY(61), toZ(25.5)]),
      size: Object.freeze([0.36, 0.6]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xc8eef5,
      opacity: 0.28,
    }),
    Object.freeze({
      id: 'alembic_hood_glass_right',
      position: Object.freeze([toX(42), toY(61), toZ(25.5)]),
      size: Object.freeze([0.36, 0.6]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xc8eef5,
      opacity: 0.28,
    }),
  ]);

  const gearPivotObj = { x: toX(GEAR_PIVOT[0]), y: toY(GEAR_PIVOT[1]), z: toZ(GEAR_PIVOT[2]) };
  const balancePivotObj = { x: toX(BALANCE_PIVOT[0]), y: toY(BALANCE_PIVOT[1]), z: toZ(BALANCE_PIVOT[2]) };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([gearPivotObj.x, gearPivotObj.y, gearPivotObj.z]) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze([balancePivotObj.x, balancePivotObj.y, balancePivotObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.54,
    metalness: 0.42,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const gearNode = buildKineticSubNode(GEAR_NODE, buildClockworkGearGrid(isLod1), gearPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'center',
    alignZ: 'center',
  });
  const balanceNode = buildKineticSubNode(BALANCE_NODE, buildBalanceBeamGrid(), balancePivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    gearNode,
    balanceNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    const found = handle.object3D.children.find((c) => c?.name === targetName);
    if (found) return found;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
