/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_gnome_clockdrive_test_shed.js
 * Phase 4 Upgrade: `c7_homeb_gnome_clockdrive_test_shed` (侏儒发条驱动试验棚 / Gnome Clockdrive Mechanical Test Shed)
 *
 * Authentic gnome clockwork-expedition mechanical test shed:
 *  - Grounded cut-stone plinth & front +Z timber clockdrive test-cart ramp (y = 0..6, 0.56m walkable)
 *    with twin riveted brass test-track rails running from the exterior ramp into the central bay.
 *  - Four complete architectural facades: open +Z riveted-iron & brass gantry portal with flanking
 *    porthole windows; -Z buttressed tool-and-blueprint masonry wall with twin tall arched mullioned
 *    windows; -X pressure-gauge instrument parapet with glowing rune dial (emissive_rune >= 4x4x2)
 *    and dry-cavity stone radiator cooling basin (waterLayout v2, ZERO baked water); +X steam-assist
 *    copper boiler furnace with glowing firebox (emissive_glow >= 4x4x4) and tall brass-banded copper
 *    exhaust chimney with true hollow vertical flue.
 *  - Standing-seam verdigris copper pitched gable roof crowned by a raised glazed clerestory monitor.
 *  - Walkable interior dynamometer test bay with oak blueprint workbench, mainspring tensioning rack,
 *    8 brass-framed glazed panes (glassPanes: 8), 4 striped canvas awnings & test pennants (clothParts: 4),
 *    and 3 separable pivot-centered kinetic submeshes: meshing brass main spur gear (`gear`),
 *    counter-rotating balance flywheel (`rotate`), and chimney-top wind exhaust cowl (`wind`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_gnome_clockdrive_test_shed';

const OLD_VS = 0.08;
const VS = 0.0625;
const SCALE = OLD_VS / VS; // 1.28x native fine grid scale
const GRID_W = 152; // 12.16m
const GRID_H = 124; // 9.92m
const GRID_D = 128; // 10.24m
const FINE_W = Math.round(GRID_W * SCALE); // 195
const FINE_H = Math.round(GRID_H * SCALE); // 159
const FINE_D = Math.round(GRID_D * SCALE); // 164

const EXT_X0 = 6;
const EXT_X1 = 146;
const EXT_Z0 = 10;
const EXT_Z1 = 118;

const BODY_X0 = 24;
const BODY_X1 = 126;
const BODY_Z0 = 22;
const BODY_Z1 = 88;
const MID_X = 75;
const MID_Z = 55;

const GRADE = 0;
const PLINTH_TOP = 6; // 0.56m walkable workshop floor
const PLATE_Y = 56;
const RIDGE_Y = 92;

const PORTAL_X0 = 54;
const PORTAL_X1 = 96;
const PORTAL_H = 38;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 76.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 64.5

const staticToX = (gx) => +((gx - TIGHT_CX) * OLD_VS).toFixed(4);
const staticToY = (gy) => +(gy * OLD_VS).toFixed(4);
const staticToZ = (gz) => +((gz - TIGHT_CZ) * OLD_VS).toFixed(4);

const MAT_SOLID = 'default';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_RUNE = 'emissive_rune';

const r3 = (n) => Number(n.toFixed(3));

export const facadePlan = Object.freeze({
  a: BODY_X0,
  b: BODY_X1,
  c: BODY_Z0,
  d: BODY_Z1,
  grade: PLINTH_TOP,
  plate: PLATE_Y,
});

// Strict waterLayout v2 for dry-cavity cut-stone radiator cooling basin (ZERO baked voxel water)


export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'clockdrive_main_gear',
    node: 'clockdrive_main_gear',
    label: '发条主传动黄铜齿轮',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.85,
    teeth: 12,
    pivot: Object.freeze([staticToX(MID_X - 5), staticToY(24), staticToZ(54)]),
  }),
  Object.freeze({
    id: 'clockdrive_flywheel_rotor',
    node: 'clockdrive_flywheel_rotor',
    label: '平衡飞轮调速转子',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: -1.65,
    pivot: Object.freeze([staticToX(MID_X + 10), staticToY(24), staticToZ(54)]),
  }),
  Object.freeze({
    id: 'clockdrive_roof_cowl',
    node: 'clockdrive_roof_cowl',
    label: '烟囱排汽风帽',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.45,
    pivot: Object.freeze([staticToX(133), staticToY(104), staticToZ(29)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'dynamometer_rig_socket',
      part: 'clockdrive_main_gear',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(68) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X - 5), y: staticToY(24), z: staticToZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(72) }) }),
    }),
    Object.freeze({
      id: 'blueprint_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(40), y: staticToY(PLINTH_TOP + 1), z: staticToZ(40) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(40), y: staticToY(PLINTH_TOP + 11), z: staticToZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(40), y: staticToY(PLINTH_TOP + 1), z: staticToZ(44) }) }),
    }),
    Object.freeze({
      id: 'cooling_basin_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(28), y: staticToY(PLINTH_TOP + 1), z: staticToZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(17), y: staticToY(14), z: staticToZ(91) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(30), y: staticToY(PLINTH_TOP + 1), z: staticToZ(95) }) }),
    }),
    Object.freeze({
      id: 'mainspring_chest_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(104), y: staticToY(PLINTH_TOP + 1), z: staticToZ(40) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(104), y: staticToY(PLINTH_TOP + 8), z: staticToZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(104), y: staticToY(PLINTH_TOP + 1), z: staticToZ(44) }) }),
    }),
    Object.freeze({
      id: 'boiler_firebox_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(143), y: staticToY(PLINTH_TOP + 1), z: staticToZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(138), y: staticToY(14), z: staticToZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(144), y: staticToY(PLINTH_TOP + 1), z: staticToZ(58) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clockdrive_dynamometer_station',
      kind: 'station',
      domain: 'clockwork_testing',
      node: 'clockdrive_main_gear',
      socket: 'dynamometer_rig_socket',
      at: Object.freeze([staticToX(MID_X - 5), staticToY(24), staticToZ(54)]),
    }),
    Object.freeze({
      id: 'blueprint_calibration_station',
      kind: 'station',
      domain: 'clockwork_engineering',
      socket: 'blueprint_bench_socket',
      at: Object.freeze([staticToX(40), staticToY(PLINTH_TOP + 11), staticToZ(32)]),
    }),
    Object.freeze({
      id: 'radiator_cooling_station',
      kind: 'station',
      domain: 'radiator_cooling',
      socket: 'cooling_basin_socket',
      at: Object.freeze([staticToX(17), staticToY(14), staticToZ(91)]),
    }),
    Object.freeze({
      id: 'mainspring_tool_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['gear', 'spring', 'brass', 'tool']),
      socket: 'mainspring_chest_socket',
      at: Object.freeze([staticToX(104), staticToY(PLINTH_TOP + 8), staticToZ(32)]),
    }),
    Object.freeze({
      id: 'boiler_hearth_light',
      kind: 'light',
      socket: 'boiler_firebox_socket',
      at: Object.freeze([staticToX(138), staticToY(14), staticToZ(54)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '侏儒发条驱动试验棚',
  nameZh: '侏儒发条驱动试验棚',
  nameEn: 'Gnome Clockdrive Mechanical Test Shed',
  lore: '侏儒发条遗迹科考队搭建的铜绿顶发条试车棚，正面设双轨黄铜试车坡道与铆接铁架门廊，室内居中架设双轮啮合发条测功台与蓝图校调台，西侧配符文气压仪与干腔石制散热水槽，东侧连蒸汽辅助炉膛与中空铜箍排汽烟囱。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_clockwork_relic_expedition',
  stories: 1,
  footprintW: r3((EXT_X1 - EXT_X0 + 1) * OLD_VS),
  footprintD: r3((EXT_Z1 - EXT_Z0 + 1) * OLD_VS),
  wallHeightM: r3(PLATE_Y * OLD_VS),
  totalHeightM: r3(114 * OLD_VS),
  roofStyle: 'verdigris_copper_gable_with_clerestory_monitor',
  massingTopology: 'clockwork_mechanical_test_shed_with_boiler_chimney',
  signatureFeature: 'meshing_brass_gear_dynamometer_rune_gauge_and_hollow_copper_chimney',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  tags: Object.freeze(['gnome', 'clockdrive', 'workshop', 'test_shed', 'verdigris', 'brass', 'steam_boiler']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - PLINTH_TOP) * OLD_VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'clockdrive_test_bay',
      name: '发条测功主试验厅',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * OLD_VS),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 4), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 4)]),
        max: Object.freeze([staticToX(BODY_X1 - 4), staticToY(PLATE_Y - 2), staticToZ(BODY_Z1 - 4)]),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_test_gantry_portal',
      facing: '+Z',
      widthMeters: r3((PORTAL_X1 - PORTAL_X0) * OLD_VS),
      heightMeters: r3(PORTAL_H * OLD_VS),
      center: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 19), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'test_bay_floor',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 4), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 4)]),
        max: Object.freeze([staticToX(BODY_X1 - 4), staticToY(PLATE_Y - 4), staticToZ(BODY_Z1 - 4)]),
      }),
    }),
  ]),
});

// =========================================================================
// Palette (Gnome Clockdrive: Verdigris Copper, Riveted Brass, Slate Stone,
// Cream Plaster, Oak Timber, Dark Iron, Amber/Rune Gauges)
// =========================================================================
const PAL = Object.freeze({
  stoneDark: 0x3a3f45,
  stoneMid: 0x4c5259,
  stoneLight: 0x78808a,
  stonePale: 0xc2c8cf,
  plasterCream: 0xdcd2bf,
  plasterShade: 0xbfb39e,
  oakDark: 0x5c412b,
  oakMid: 0x78664e,
  oakLight: 0x9e886b,
  verdigrisDark: 0x35524d,
  verdigrisMid: 0x42615c,
  verdigrisLight: 0x537872,
  brassDark: 0x876e45,
  brassMid: 0xbd9246,
  brassBright: 0xe6b84c,
  copperRed: 0x9e582b,
  ironDark: 0x2b2f36,
  ironMid: 0x4a515c,
  ironLight: 0x7c8591,
  lampAmber: 0xffc74d,
  fireCore: 0xff7724,
  runeCyan: 0x4ee8e0,
  parchment: 0xe8dec7,
});

const painterCache = new Map();
function getPainter(surface, hex) {
  const key = `${surface}_${hex}`;
  let fn = painterCache.get(key);
  if (!fn) {
    fn = paint(surface, hex);
    painterCache.set(key, fn);
  }
  return fn;
}

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, color, key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, color, key) {
      this.box(x, y, z, x, y, z, color, key);
    },
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = MAT_SOLID) {
  const color = (mat === MAT_GLOW || mat === MAT_RUNE) ? hex : getPainter(surface, hex);
  g.box(Math.round(x0), Math.round(y0), Math.round(z0), Math.round(x1), Math.round(y1), Math.round(z1), color, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  g.clearBox(Math.round(x0), Math.round(y0), Math.round(z0), Math.round(x1), Math.round(y1), Math.round(z1));
}

function computeTightMapper(fg) {
  let minX = fg.dimX;
  let maxX = -1;
  let minY = fg.dimY;
  let maxY = -1;
  let minZ = fg.dimZ;
  let maxZ = -1;
  for (let y = 0; y < fg.dimY; y += 1) {
    for (let z = 0; z < fg.dimZ; z += 1) {
      for (let x = 0; x < fg.dimX; x += 1) {
        if (fg.get(x, y, z) !== 0) {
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
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return {
    toX: (gx) => +((gx * SCALE - cx) * VS).toFixed(4),
    toY: (gy) => +((gy * SCALE - minY) * VS).toFixed(4),
    toZ: (gz) => +((gz * SCALE - cz) * VS).toFixed(4),
  };
}

function buildKineticChild(name, gChild, offCellsX, offCellsY, offCellsZ, worldPos, lodLevel) {
  const childRes = buildCraftAssetHandle(`${entryId}_${name}`, gChild, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = childRes?.object3D?.buffers ?? [];
  const offX = offCellsX * OLD_VS;
  const offY = offCellsY * OLD_VS;
  const offZ = offCellsZ * OLD_VS;

  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - offX;
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2] - offZ;
    }
    return {
      ...b,
      name: b.materialKey,
      positions: pos,
    };
  });

  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

// =========================================================================
// Architectural Sub-Assemblies
// =========================================================================

function buildPlinthAndTestRamp(g, isFar) {
  // Grounded stone apron & corner boundary anchors establishing exact tight bbox
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, GRADE + 1, EXT_Z1, 'ashlar', PAL.stoneDark);
  fillBox(g, EXT_X0 + 2, GRADE + 1, EXT_Z0 + 2, EXT_X1 - 2, GRADE + 2, EXT_Z1 - 2, 'ashlar', PAL.stoneMid);

  // Main cut-stone workshop plinth (y = 0..6, walkable top at 0.56m)
  fillBox(g, BODY_X0 - 12, GRADE, BODY_Z0 - 6, BODY_X1 + 16, PLINTH_TOP, BODY_Z1 + 16, 'ashlar', PAL.stoneMid);
  // Chamfered stone coping course around plinth perimeter
  fillBox(g, BODY_X0 - 12, PLINTH_TOP, BODY_Z0 - 6, BODY_X1 + 16, PLINTH_TOP, BODY_Z0 - 5, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X0 - 12, PLINTH_TOP, BODY_Z1 + 15, BODY_X1 + 16, PLINTH_TOP, BODY_Z1 + 16, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X0 - 12, PLINTH_TOP, BODY_Z0 - 6, BODY_X0 - 11, PLINTH_TOP, BODY_Z1 + 16, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X1 + 15, PLINTH_TOP, BODY_Z0 - 6, BODY_X1 + 16, PLINTH_TOP, BODY_Z1 + 16, 'ashlar', PAL.stoneLight);

  // Interior workshop oak planked floor over plinth stone
  fillBox(g, BODY_X0 + 2, PLINTH_TOP, BODY_Z0 + 2, BODY_X1 - 2, PLINTH_TOP, BODY_Z1 - 1, 'timber', PAL.oakMid);
  if (!isFar) {
    for (let x = BODY_X0 + 4; x <= BODY_X1 - 4; x += 6) {
      fillBox(g, x, PLINTH_TOP, BODY_Z0 + 3, x, PLINTH_TOP, BODY_Z1 - 2, 'timber', PAL.oakDark);
    }
  }

  // Front +Z timber clockdrive test-cart ramp (z = 98..114, smooth 1-voxel steps y = 6..1)
  for (let s = 0; s < 6; s += 1) {
    const z0 = 98 + s * 3;
    const z1 = Math.min(EXT_Z1 - 2, z0 + 2);
    const yTop = PLINTH_TOP - s;
    fillBox(g, PORTAL_X0 + 4, GRADE + 1, z0, PORTAL_X1 - 4, yTop, z1, 'timber', PAL.oakLight);
    // Flanking stone pedestrian steps
    fillBox(g, PORTAL_X0 - 4, GRADE + 1, z0, PORTAL_X0 + 3, yTop, z1, 'ashlar', PAL.stoneLight);
    fillBox(g, PORTAL_X1 - 3, GRADE + 1, z0, PORTAL_X1 + 4, yTop, z1, 'ashlar', PAL.stoneLight);
  }

  if (!isFar) {
    // Twin riveted brass clockdrive test-track rails (interior z = 44 out to ramp z = 113)
    const railXs = [MID_X - 9, MID_X + 9];
    for (const rx of railXs) {
      fillBox(g, rx, PLINTH_TOP + 1, 44, rx + 1, PLINTH_TOP + 1, 97, 'metal', PAL.brassMid, MAT_METAL);
      for (let s = 0; s < 6; s += 1) {
        const z0 = 98 + s * 3;
        const z1 = Math.min(EXT_Z1 - 2, z0 + 2);
        const yRail = PLINTH_TOP - s + 1;
        fillBox(g, rx, yRail, z0, rx + 1, yRail, z1, 'metal', PAL.brassMid, MAT_METAL);
      }
    }
    // Oak cross-ties along track inside & front apron
    for (let z = 46; z <= 96; z += 5) {
      fillBox(g, MID_X - 11, PLINTH_TOP, z, MID_X + 12, PLINTH_TOP, z + 1, 'timber', PAL.oakDark);
    }
    // Brass track bumper stops at interior north end (z = 43)
    fillBox(g, MID_X - 11, PLINTH_TOP + 1, 42, MID_X - 7, PLINTH_TOP + 4, 44, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, MID_X + 7, PLINTH_TOP + 1, 42, MID_X + 11, PLINTH_TOP + 4, 44, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, MID_X - 10, PLINTH_TOP + 4, 42, MID_X + 10, PLINTH_TOP + 4, 43, 'metal', PAL.brassBright, MAT_METAL);

    // Front ramp low brass safety bollards (grounded directly on stone edge)
    for (const bx of [PORTAL_X0 - 4, PORTAL_X1 + 4]) {
      fillBox(g, bx - 1, PLINTH_TOP + 1, BODY_Z1 + 10, bx + 1, PLINTH_TOP + 11, BODY_Z1 + 12, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, bx - 1, PLINTH_TOP + 12, BODY_Z1 + 10, bx + 1, PLINTH_TOP + 13, BODY_Z1 + 12, 'metal', PAL.brassBright, MAT_METAL);
    }
  }
}

function buildFourFacades(g, isFar) {
  const y0 = PLINTH_TOP + 1;
  const wainscotTop = y0 + 14; // y = 21

  // 1. Cut-stone wainscot base across all 4 walls
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X1, wainscotTop, BODY_Z0 + 3, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z1 - 3, BODY_X1, wainscotTop, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X0 + 3, wainscotTop, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X1 - 3, y0, BODY_Z0, BODY_X1, wainscotTop, BODY_Z1, 'ashlar', PAL.stoneMid);

  // 2. Cream plaster & riveted brass upper walls (y = 22..56)
  fillBox(g, BODY_X0, wainscotTop + 1, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z0 + 3, 'plaster', PAL.plasterCream);
  fillBox(g, BODY_X0, wainscotTop + 1, BODY_Z1 - 3, BODY_X1, PLATE_Y, BODY_Z1, 'plaster', PAL.plasterCream);
  fillBox(g, BODY_X0, wainscotTop + 1, BODY_Z0, BODY_X0 + 3, PLATE_Y, BODY_Z1, 'plaster', PAL.plasterCream);
  fillBox(g, BODY_X1 - 3, wainscotTop + 1, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z1, 'plaster', PAL.plasterCream);

  // Horizontal brass & dark-iron cornice / belt bands on all 4 facades
  for (const bandY of isFar ? [PLATE_Y] : [wainscotTop + 1, PLATE_Y - 2, PLATE_Y]) {
    fillBox(g, BODY_X0 - 1, bandY, BODY_Z0 - 1, BODY_X1 + 1, bandY, BODY_Z0, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, BODY_X0 - 1, bandY, BODY_Z1, BODY_X1 + 1, bandY, BODY_Z1 + 1, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, BODY_X0 - 1, bandY, BODY_Z0 - 1, BODY_X0, bandY, BODY_Z1 + 1, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, BODY_X1, bandY, BODY_Z0 - 1, BODY_X1 + 1, bandY, BODY_Z1 + 1, 'metal', PAL.brassDark, MAT_METAL);
  }

  // Heavy iron-and-brass corner piers & structural buttresses on all 4 walls
  const cornerCoords = [
    [BODY_X0 - 1, BODY_Z0 - 1],
    [BODY_X1 - 2, BODY_Z0 - 1],
    [BODY_X0 - 1, BODY_Z1 - 2],
    [BODY_X1 - 2, BODY_Z1 - 2],
  ];
  for (const [cx, cz] of cornerCoords) {
    fillBox(g, cx, y0, cz, cx + 3, PLATE_Y + 1, cz + 3, 'metal', PAL.ironDark, MAT_METAL);
    if (!isFar) {
      for (let ry = y0 + 6; ry <= PLATE_Y - 4; ry += 10) {
        fillBox(g, cx - 1, ry, cz - 1, cx + 4, ry + 1, cz + 4, 'metal', PAL.brassMid, MAT_METAL);
      }
    }
  }
  // North rear masonry buttresses (2 intermediate piers)
  for (const bx of [56, 94]) {
    fillBox(g, bx - 2, GRADE + 1, BODY_Z0 - 4, bx + 2, wainscotTop + 4, BODY_Z0, 'ashlar', PAL.stoneLight);
    fillBox(g, bx - 1, wainscotTop + 5, BODY_Z0 - 2, bx + 1, PLATE_Y, BODY_Z0, 'metal', PAL.ironDark, MAT_METAL);
  }

  // 3. Carve wide South (+Z) arched clockdrive gantry portal (clearBox!)
  clearBox(g, PORTAL_X0, y0, BODY_Z1 - 4, PORTAL_X1, y0 + PORTAL_H - 6, BODY_Z1 + 2);
  for (let x = PORTAL_X0; x <= PORTAL_X1; x += 1) {
    const dx = (x - MID_X) / ((PORTAL_X1 - PORTAL_X0) * 0.5);
    const archRise = Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 7);
    clearBox(g, x, y0 + PORTAL_H - 6, BODY_Z1 - 4, x, y0 + PORTAL_H - 6 + archRise, BODY_Z1 + 2);
    fillBox(g, x, y0 + PORTAL_H - 5 + archRise, BODY_Z1 - 3, x, y0 + PORTAL_H - 3 + archRise, BODY_Z1 + 1, 'metal', PAL.brassMid, MAT_METAL);
  }
  fillBox(g, PORTAL_X0 - 3, y0, BODY_Z1 - 4, PORTAL_X0 - 1, y0 + PORTAL_H - 3, BODY_Z1 + 2, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, PORTAL_X1 + 1, y0, BODY_Z1 - 4, PORTAL_X1 + 3, y0 + PORTAL_H - 3, BODY_Z1 + 2, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, PORTAL_X0 - 2, PLATE_Y - 5, BODY_Z1 + 1, PORTAL_X1 + 2, PLATE_Y - 1, BODY_Z1 + 2, 'metal', PAL.verdigrisDark, MAT_METAL);
  fillBox(g, PORTAL_X0, PLATE_Y - 4, BODY_Z1 + 2, PORTAL_X1, PLATE_Y - 2, BODY_Z1 + 2, 'metal', PAL.brassBright, MAT_METAL);

  // 4. Carve South flanking brass porthole windows (glassPanes #1 & #2)
  for (const wx of [38, 112]) {
    clearBox(g, wx - 5, 24, BODY_Z1 - 4, wx + 5, 34, BODY_Z1 + 1);
    fillBox(g, wx - 6, 23, BODY_Z1 - 3, wx + 6, 24, BODY_Z1 + 1, 'metal', PAL.brassMid, MAT_METAL);
    fillBox(g, wx - 6, 34, BODY_Z1 - 3, wx + 6, 35, BODY_Z1 + 1, 'metal', PAL.brassMid, MAT_METAL);
    fillBox(g, wx - 6, 24, BODY_Z1 - 3, wx - 5, 34, BODY_Z1 + 1, 'metal', PAL.brassMid, MAT_METAL);
    fillBox(g, wx + 5, 24, BODY_Z1 - 3, wx + 6, 34, BODY_Z1 + 1, 'metal', PAL.brassMid, MAT_METAL);
    if (!isFar) {
      fillBox(g, wx, 24, BODY_Z1 - 1, wx, 34, BODY_Z1, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, wx - 5, 29, BODY_Z1 - 1, wx + 5, 29, BODY_Z1, 'metal', PAL.ironDark, MAT_METAL);
    }
  }

  // 5. Carve North (-Z) twin tall arched mullioned workshop windows (glassPanes #3 & #4)
  for (const wx of [41, 109]) {
    clearBox(g, wx - 7, 24, BODY_Z0 - 1, wx + 7, 42, BODY_Z0 + 4);
    fillBox(g, wx - 8, 23, BODY_Z0 - 1, wx + 8, 24, BODY_Z0 + 3, 'ashlar', PAL.stoneLight);
    fillBox(g, wx - 8, 42, BODY_Z0 - 1, wx + 8, 44, BODY_Z0 + 3, 'metal', PAL.brassMid, MAT_METAL);
    fillBox(g, wx - 8, 24, BODY_Z0 - 1, wx - 7, 42, BODY_Z0 + 3, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, wx + 7, 24, BODY_Z0 - 1, wx + 8, 42, BODY_Z0 + 3, 'metal', PAL.ironDark, MAT_METAL);
    if (!isFar) {
      fillBox(g, wx, 24, BODY_Z0 + 1, wx, 42, BODY_Z0 + 1, 'metal', PAL.brassDark, MAT_METAL);
      fillBox(g, wx - 7, 33, BODY_Z0 + 1, wx + 7, 33, BODY_Z0 + 1, 'metal', PAL.brassDark, MAT_METAL);
    }
  }

  // 6. Carve West (-X) observation window (glassPanes #6) & East (+X) boiler-view window (glassPanes #7)
  clearBox(g, BODY_X0 - 1, 25, 28, BODY_X0 + 4, 41, 40);
  fillBox(g, BODY_X0 - 1, 24, 27, BODY_X0 + 3, 25, 41, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X0 - 1, 41, 27, BODY_X0 + 3, 42, 41, 'metal', PAL.brassMid, MAT_METAL);
  fillBox(g, BODY_X0 - 1, 25, 27, BODY_X0 + 3, 41, 28, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, BODY_X0 - 1, 25, 40, BODY_X0 + 3, 41, 41, 'metal', PAL.ironDark, MAT_METAL);
  if (!isFar) {
    fillBox(g, BODY_X0 + 1, 25, 34, BODY_X0 + 1, 41, 34, 'metal', PAL.brassDark, MAT_METAL);
  }

  clearBox(g, BODY_X1 - 4, 25, 72, BODY_X1 + 1, 41, 82);
  fillBox(g, BODY_X1 - 3, 24, 71, BODY_X1 + 1, 25, 83, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X1 - 3, 41, 71, BODY_X1 + 1, 42, 83, 'metal', PAL.brassMid, MAT_METAL);
  fillBox(g, BODY_X1 - 3, 25, 71, BODY_X1 + 1, 41, 72, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, BODY_X1 - 3, 25, 82, BODY_X1 + 1, 41, 83, 'metal', PAL.ironDark, MAT_METAL);
  if (!isFar) {
    fillBox(g, BODY_X1 - 1, 25, 77, BODY_X1 - 1, 41, 77, 'metal', PAL.brassDark, MAT_METAL);
  }

  // 7. Twin glowing South gantry steam-lamps (emissive_glow 3x3x3 cores on solid iron brackets)
  for (const lx of [PORTAL_X0 - 4, PORTAL_X1 + 4]) {
    fillBox(g, lx - 1, 37, BODY_Z1, lx + 1, 39, BODY_Z1 + 4, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, 35, BODY_Z1 + 2, lx + 2, 36, BODY_Z1 + 6, 'metal', PAL.brassMid, MAT_METAL);
    fillBox(g, lx - 1, 32, BODY_Z1 + 3, lx + 1, 34, BODY_Z1 + 5, 'metal', PAL.lampAmber, MAT_GLOW);
    fillBox(g, lx - 2, 31, BODY_Z1 + 2, lx + 2, 31, BODY_Z1 + 6, 'metal', PAL.brassDark, MAT_METAL);
  }
}

function buildWestGaugeBayAndCoolingBasin(g, isFar) {
  // Projecting West (-X) riveted brass pressure-gauge instrument housing (x = 16..24, z = 48..66)
  fillBox(g, 16, PLINTH_TOP + 1, 48, BODY_X0, 22, 66, 'ashlar', PAL.stoneDark);
  fillBox(g, 16, 23, 49, BODY_X0, 42, 65, 'metal', PAL.verdigrisMid, MAT_METAL);
  for (let i = 0; i < 6; i += 1) {
    fillBox(g, 16 + i, 43 + i, 48, BODY_X0, 43 + i, 66, 'metal', PAL.verdigrisDark, MAT_METAL);
  }
  fillBox(g, 15, 26, 51, 17, 38, 63, 'metal', PAL.brassBright, MAT_METAL);
  clearBox(g, 15, 28, 53, 16, 36, 61);
  // Glowing cyan-amber Rune Pressure Gauge core (emissive_rune 2x5x5 inside bezel)
  fillBox(g, 17, 30, 55, 18, 34, 59, 'metal', PAL.runeCyan, MAT_RUNE);
  if (!isFar) {
    fillBox(g, 18, 22, 66, 20, 24, 78, 'metal', PAL.copperRed, MAT_METAL);
    fillBox(g, 18, 15, 76, 20, 22, 78, 'metal', PAL.copperRed, MAT_METAL);
  }

  // Dry-cavity cut-stone radiator cooling basin on South-West terrace (x = 10..24, z = 78..104)
  fillBox(g, 10, PLINTH_TOP + 1, 78, 24, 15, 104, 'ashlar', PAL.stoneLight);
  clearBox(g, 12, 9, 80, 22, 16, 102);
  fillBox(g, 12, 7, 80, 22, 8, 102, 'ashlar', PAL.stoneDark);
  fillBox(g, 20, 14, 78, BODY_X0, 16, 80, 'metal', PAL.brassMid, MAT_METAL);
}

function buildEastBoilerAndHollowChimney(g, isFar) {
  for (const cz of [44, 54, 64]) {
    fillBox(g, BODY_X1, PLINTH_TOP + 1, cz - 2, 140, 13, cz + 2, 'ashlar', PAL.stoneDark);
  }
  // Horizontal riveted copper-and-iron steam boiler drum (x = 126..140, y = 14..32, z = 40..68)
  fillBox(g, BODY_X1, 14, 41, 140, 31, 67, 'metal', PAL.copperRed, MAT_METAL);
  fillBox(g, BODY_X1, 16, 40, 140, 29, 68, 'metal', PAL.copperRed, MAT_METAL);
  if (!isFar) {
    for (const bz of [43, 51, 57, 65]) {
      fillBox(g, BODY_X1, 13, bz, 141, 32, bz + 1, 'metal', PAL.brassMid, MAT_METAL);
    }
  }
  // Steam dome atop boiler drum + brass steam pipe into East shed wall
  fillBox(g, 130, 32, 50, 136, 38, 58, 'metal', PAL.verdigrisMid, MAT_METAL);
  fillBox(g, 131, 38, 51, 135, 39, 57, 'metal', PAL.brassBright, MAT_METAL);
  fillBox(g, BODY_X1, 34, 53, 132, 36, 55, 'metal', PAL.brassMid, MAT_METAL);

  // Recessed glowing boiler firebox on East face (emissive_glow 4x4x6 core)
  fillBox(g, 135, 11, 49, 141, 19, 59, 'metal', PAL.ironDark, MAT_METAL);
  clearBox(g, 136, 12, 51, 141, 17, 57);
  fillBox(g, 136, 12, 51, 139, 16, 57, 'metal', PAL.fireCore, MAT_GLOW);
  if (!isFar) {
    fillBox(g, 140, 12, 52, 140, 17, 52, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, 140, 12, 54, 140, 17, 54, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, 140, 12, 56, 140, 17, 56, 'metal', PAL.ironDark, MAT_METAL);
  }

  // Horizontal iron flue duct connecting boiler drum to tall chimney stack (z = 33..41)
  fillBox(g, 130, 22, 33, 136, 28, 41, 'metal', PAL.ironDark, MAT_METAL);

  // Tall Brass-Banded Verdigris Copper Exhaust Chimney (x = 128..138, z = 24..34, y = 0..104)
  fillBox(g, 127, GRADE, 23, 139, 20, 35, 'ashlar', PAL.stoneMid);
  fillBox(g, 128, 21, 24, 138, 102, 34, 'metal', PAL.verdigrisMid, MAT_METAL);
  if (!isFar) {
    for (const ry of [24, 38, 52, 66, 80, 94]) {
      fillBox(g, 127, ry, 23, 139, ry + 1, 35, 'metal', PAL.brassMid, MAT_METAL);
    }
  }
  fillBox(g, BODY_X1, 44, 27, 128, 46, 31, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, BODY_X1, 54, 27, 128, 56, 31, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 127, 101, 23, 139, 103, 35, 'metal', PAL.brassBright, MAT_METAL);
  // True hollow vertical chimney flue (clearBox y = 20..103, x = 131..135, z = 27..31)
  clearBox(g, 131, 20, 27, 135, 104, 31);
  fillBox(g, 130, 102, 29, 136, 103, 29, 'metal', PAL.ironDark, MAT_METAL);
}

function buildVerdigrisRoofAndClerestory(g, isFar) {
  const eaveZ0 = BODY_Z0 - 4; // 18
  const eaveZ1 = BODY_Z1 + 4; // 92
  const halfSpan = (eaveZ1 - eaveZ0) * 0.5; // 37

  for (let dz = 0; dz <= 37; dz += 1) {
    const yRoof = 54 + Math.round((dz / halfSpan) * 26);
    const zN = eaveZ0 + dz;
    const zS = eaveZ1 - dz;
    fillBox(g, BODY_X0 - 4, yRoof, zN, BODY_X1 + 4, yRoof + 2, zN, 'metal', PAL.verdigrisMid, MAT_METAL);
    fillBox(g, BODY_X0 - 4, yRoof, zS, BODY_X1 + 4, yRoof + 2, zS, 'metal', PAL.verdigrisMid, MAT_METAL);
    if (!isFar) {
      for (let x = BODY_X0 - 2; x <= BODY_X1 + 2; x += 10) {
        fillBox(g, x, yRoof + 2, zN, x, yRoof + 3, zN, 'metal', PAL.verdigrisDark, MAT_METAL);
        fillBox(g, x, yRoof + 2, zS, x, yRoof + 3, zS, 'metal', PAL.verdigrisDark, MAT_METAL);
      }
    }
    if (zN >= BODY_Z0 && zN <= BODY_Z1 && yRoof > PLATE_Y) {
      fillBox(g, BODY_X0, PLATE_Y + 1, zN, BODY_X0 + 3, yRoof, zN, 'plaster', PAL.plasterShade);
      fillBox(g, BODY_X1 - 3, PLATE_Y + 1, zN, BODY_X1, yRoof, zN, 'plaster', PAL.plasterShade);
    }
    if (zS >= BODY_Z0 && zS <= BODY_Z1 && yRoof > PLATE_Y) {
      fillBox(g, BODY_X0, PLATE_Y + 1, zS, BODY_X0 + 3, yRoof, zS, 'plaster', PAL.plasterShade);
      fillBox(g, BODY_X1 - 3, PLATE_Y + 1, zS, BODY_X1, yRoof, zS, 'plaster', PAL.plasterShade);
    }
  }

  fillBox(g, BODY_X0 - 5, 80, MID_Z - 1, BODY_X1 + 5, 82, MID_Z + 1, 'metal', PAL.brassBright, MAT_METAL);
  fillBox(g, BODY_X0 - 4, 53, eaveZ0, BODY_X1 + 4, 55, eaveZ0 + 1, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, BODY_X0 - 4, 53, eaveZ1 - 1, BODY_X1 + 4, 55, eaveZ1, 'metal', PAL.ironDark, MAT_METAL);
  if (!isFar) {
    for (const tx of [44, 75, 106]) {
      fillBox(g, tx - 1, PLATE_Y - 1, BODY_Z0 + 2, tx + 1, PLATE_Y + 1, BODY_Z1 - 2, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, tx - 1, PLATE_Y + 1, MID_Z - 1, tx + 1, 79, MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);
    }
  }

  // Raised Glazed Clerestory Monitor Lantern (x = 46..104, z = 44..66, y = 76..92)
  fillBox(g, 46, 74, 44, 104, 86, 66, 'metal', PAL.ironDark, MAT_METAL);
  clearBox(g, 49, 74, 47, 101, 84, 63);
  clearBox(g, 52, 78, 63, 98, 84, 67);
  clearBox(g, 52, 78, 43, 98, 84, 47);
  if (!isFar) {
    for (const mx of [62, 75, 88]) {
      fillBox(g, mx, 77, 64, mx + 1, 85, 66, 'metal', PAL.brassMid, MAT_METAL);
      fillBox(g, mx, 77, 44, mx + 1, 85, 46, 'metal', PAL.brassMid, MAT_METAL);
    }
  }
  for (let step = 0; step <= 6; step += 1) {
    fillBox(
      g,
      44 + step * 2,
      86 + step,
      42 + step,
      106 - step * 2,
      86 + step,
      68 - step,
      'metal',
      step % 2 === 0 ? PAL.verdigrisLight : PAL.verdigrisDark,
      MAT_METAL
    );
  }
  for (const fx of [56, 94]) {
    fillBox(g, fx - 1, 92, MID_Z - 1, fx + 1, 96, MID_Z + 1, 'metal', PAL.brassBright, MAT_METAL);
    fillBox(g, fx, 97, MID_Z, fx, 100, MID_Z, 'metal', PAL.brassMid, MAT_METAL);
  }

  if (!isFar) {
    // Front +Z cantilevered brass-and-iron awning brackets supporting clothParts #1 & #2
    for (const ax of [32, 50, 100, 118]) {
      fillBox(g, ax, 40, BODY_Z1, ax + 1, 42, BODY_Z1 + 10, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, ax, 36, BODY_Z1, ax + 1, 40, BODY_Z1 + 2, 'metal', PAL.ironDark, MAT_METAL);
    }
  }
  // Vertical brass pennant poles anchored on front piers (supporting clothParts #3 & #4)
  fillBox(g, BODY_X0 - 1, PLATE_Y, BODY_Z1 + 1, BODY_X0, PLATE_Y + 18, BODY_Z1 + 2, 'metal', PAL.brassBright, MAT_METAL);
  fillBox(g, BODY_X1, PLATE_Y, BODY_Z1 + 1, BODY_X1 + 1, PLATE_Y + 18, BODY_Z1 + 2, 'metal', PAL.brassBright, MAT_METAL);
}

function buildInteriorDynamometerAndBenches(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. Central Clockdrive Dynamometer Test Stand (x = 60..92, z = 47..59)
  fillBox(g, 60, y0, 47, 92, y0 + 5, 59, 'ashlar', PAL.stoneDark);
  fillBox(g, 61, y0 + 6, 48, 91, y0 + 7, 58, 'metal', PAL.ironMid, MAT_METAL);
  for (const px of [62, 77, 90]) {
    fillBox(g, px - 1, y0 + 8, 51, px + 1, 25, 57, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, px - 1, 22, 52, px + 1, 26, 56, 'metal', PAL.brassBright, MAT_METAL);
  }
  fillBox(g, 62, 23, 50, 90, 25, 51, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 63, y0 + 8, 48, 75, 20, 51, 'metal', PAL.copperRed, MAT_METAL);
  fillBox(g, 65, 20, 48, 73, 21, 51, 'metal', PAL.brassMid, MAT_METAL);

  if (isFar) return;

  // 2. North-West Oak Blueprint & Calibration Workbench (x = 28..52, z = 26..34)
  fillBox(g, 28, y0, 26, 52, y0 + 9, 34, 'timber', PAL.oakDark);
  fillBox(g, 27, y0 + 10, 25, 53, y0 + 11, 35, 'timber', PAL.oakLight);
  fillBox(g, 33, y0 + 12, 27, 45, y0 + 12, 33, 'plaster', PAL.parchment);
  fillBox(g, 47, y0 + 12, 28, 50, y0 + 13, 32, 'metal', PAL.brassMid, MAT_METAL);
  fillBox(g, 29, y0 + 12, 27, 31, y0 + 16, 29, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 29, y0 + 17, 27, 30, y0 + 18, 28, 'metal', PAL.lampAmber, MAT_GLOW);

  // 3. North-East Mainspring Tensioning Rack & Brass Tool Chest (x = 98..122, z = 26..34)
  fillBox(g, 98, y0, 26, 110, y0 + 9, 34, 'timber', PAL.oakMid);
  fillBox(g, 98, y0 + 3, 34, 110, y0 + 4, 34, 'metal', PAL.brassBright, MAT_METAL);
  fillBox(g, 113, y0, 26, 122, y0 + 18, 33, 'metal', PAL.ironDark, MAT_METAL);
  for (const sy of [y0 + 5, y0 + 11, y0 + 17]) {
    fillBox(g, 114, sy, 27, 121, sy + 1, 32, 'metal', PAL.brassMid, MAT_METAL);
  }
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildMainGearGrid() {
  // Symmetric 25x25x5 brass 12-tooth spur gear centered at (13, 13, 3)
  const fg = new VoxelCraftGrid(Math.round(27 * SCALE), Math.round(27 * SCALE), Math.round(7 * SCALE), { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const cx = 13;
  const cy = 13;
  for (let y = 1; y <= 25; y += 1) {
    for (let x = 1; x <= 25; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const toothWave = Math.cos(ang * 12);
      const isTooth = dist >= 9.6 && dist <= 12.2 && toothWave > 0.15;
      const isRim = dist >= 7.2 && dist <= 9.8;
      const isHub = dist <= 3.0;
      const isSpoke = dist > 2.8 && dist < 7.5 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (isTooth || isRim || isHub || isSpoke) {
        const hex = isHub ? PAL.ironDark : (isTooth ? PAL.brassBright : PAL.brassMid);
        const z0 = isHub ? 1 : 2;
        const z1 = isHub ? 5 : 4;
        fillBox(g, x, y, z0, x, y, z1, 'metal', hex, MAT_METAL);
      }
    }
  }
  return fg;
}

function buildFlywheelRotorGrid() {
  // Symmetric 19x19x5 balance flywheel centered at (10, 10, 3)
  const fg = new VoxelCraftGrid(Math.round(21 * SCALE), Math.round(21 * SCALE), Math.round(7 * SCALE), { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const cx = 10;
  const cy = 10;
  for (let y = 1; y <= 19; y += 1) {
    for (let x = 1; x <= 19; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const isRim = dist >= 7.0 && dist <= 9.2;
      const isHub = dist <= 2.4;
      const isSpoke = dist > 2.2 && dist < 7.2 && (Math.abs(dx - dy) <= 1 || Math.abs(dx + dy) <= 1);
      if (isRim || isHub || isSpoke) {
        const hex = isRim ? PAL.verdigrisLight : (isHub ? PAL.brassBright : PAL.copperRed);
        const z0 = (isRim || isHub) ? 1 : 2;
        const z1 = (isRim || isHub) ? 5 : 4;
        fillBox(g, x, y, z0, x, y, z1, 'metal', hex, MAT_METAL);
      }
    }
  }
  return fg;
}

function buildRoofCowlGrid() {
  // Hooded verdigris copper exhaust wind-cowl with tail vane; spindle centered at (9, 0..11, 9)
  const fg = new VoxelCraftGrid(Math.round(19 * SCALE), Math.round(15 * SCALE), Math.round(19 * SCALE), { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  fillBox(g, 7, 0, 7, 11, 2, 11, 'metal', PAL.brassMid, MAT_METAL);
  fillBox(g, 8, 3, 8, 10, 10, 10, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 5, 5, 4, 13, 10, 14, 'metal', PAL.verdigrisMid, MAT_METAL);
  clearBox(g, 7, 6, 4, 11, 9, 10);
  fillBox(g, 6, 11, 5, 12, 12, 13, 'metal', PAL.brassBright, MAT_METAL);
  fillBox(g, 9, 6, 14, 9, 12, 17, 'metal', PAL.copperRed, MAT_METAL);
  fillBox(g, 9, 9, 1, 9, 10, 4, 'metal', PAL.brassBright, MAT_METAL);
  return fg;
}

// =========================================================================
// Main Lazy Builder
// =========================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "gnome_radiator_cooling_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 676,
    spillRimY: 1.2,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "gnome_radiator_cooling_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.76,
          y: 1.2,
          z: 2.12,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.32,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);

  buildPlinthAndTestRamp(g, isFar);
  buildFourFacades(g, isFar);
  buildWestGaugeBayAndCoolingBasin(g, isFar);
  buildEastBoilerAndHollowChimney(g, isFar);
  buildVerdigrisRoofAndClerestory(g, isFar);
  buildInteriorDynamometerAndBenches(g, isFar);

  // Native 6.25cm ArchitecturalRelief & Clockwork Brass/Stone Detailing
  const fBx0 = Math.round(BODY_X0 * SCALE); // 31
  const fBx1 = Math.round((BODY_X1 + 1) * SCALE) - 1; // 162
  const fBz0 = Math.round(BODY_Z0 * SCALE); // 28
  const fBz1 = Math.round((BODY_Z1 + 1) * SCALE) - 1; // 113
  const fMidX = Math.round(MID_X * SCALE); // 96
  const fMidZ = Math.round(MID_Z * SCALE); // 70
  const fPlinth = Math.round(PLINTH_TOP * SCALE); // 8
  const fPlate = Math.round(PLATE_Y * SCALE); // 72
  const pAshlarTrim = getPainter('ashlar', 0x7c746a);
  const pDarkAshlar = getPainter('ashlar', 0x4c4844);
  const pBrassTrim = getPainter('metal', 0xc99642);
  const pVerdigrisTrim = getPainter('metal', 0x3b7c74);

  const southFrame = wallFrame(fg, 'front', fBz1);
  steppedPier(southFrame, { center: fBx0 + 4, base: fPlinth, spring: fPlate - 4, half: 3, stone: pAshlarTrim, trim: pBrassTrim });
  steppedPier(southFrame, { center: fBx1 - 4, base: fPlinth, spring: fPlate - 4, half: 3, stone: pAshlarTrim, trim: pBrassTrim });
  archRing(southFrame, { center: fMidX, spring: 54, radius: 15, thickness: 3, depth: 3, stone: pAshlarTrim, joint: pDarkAshlar });

  const northFrame = wallFrame(fg, 'rear', fBz0);
  steppedPier(northFrame, { center: fBx0 + 4, base: fPlinth, spring: fPlate - 4, half: 3, stone: pAshlarTrim, trim: pBrassTrim });
  steppedPier(northFrame, { center: fBx1 - 4, base: fPlinth, spring: fPlate - 4, half: 3, stone: pAshlarTrim, trim: pBrassTrim });
  archRing(northFrame, { center: fMidX, spring: 44, radius: 11, thickness: 2, depth: 2, stone: pAshlarTrim, joint: pDarkAshlar });

  const westFrame = wallFrame(fg, 'left', fBx0);
  steppedPier(westFrame, { center: fBz0 + 8, base: fPlinth, spring: fPlate - 4, half: 2, stone: pAshlarTrim, trim: pVerdigrisTrim });
  steppedPier(westFrame, { center: fBz1 - 8, base: fPlinth, spring: fPlate - 4, half: 2, stone: pAshlarTrim, trim: pVerdigrisTrim });
  archRing(westFrame, { center: fMidZ, spring: 42, radius: 8, thickness: 2, depth: 2, stone: pAshlarTrim, joint: pDarkAshlar });

  const eastFrame = wallFrame(fg, 'right', fBx1);
  steppedPier(eastFrame, { center: fBz0 + 8, base: fPlinth, spring: fPlate - 4, half: 2, stone: pAshlarTrim, trim: pVerdigrisTrim });
  steppedPier(eastFrame, { center: fBz1 - 8, base: fPlinth, spring: fPlate - 4, half: 2, stone: pAshlarTrim, trim: pVerdigrisTrim });
  archRing(eastFrame, { center: fMidZ, spring: 42, radius: 8, thickness: 2, depth: 2, stone: pAshlarTrim, joint: pDarkAshlar });

  // Fine 6.25cm riveted brass eave dentil blocks along North & South cornices
  for (let fx = fBx0 + 4; fx <= fBx1 - 4; fx += 7) {
    fg.box(fx, fPlate - 2, fBz1 + 1, fx + 2, fPlate, fBz1 + 2, pBrassTrim, MAT_METAL);
    fg.box(fx, fPlate - 2, fBz0 - 2, fx + 2, fPlate, fBz0 - 1, pBrassTrim, MAT_METAL);
  }
  // Re-clear main South dynamometer portal opening
  clearBox(g, PORTAL_X0, PLINTH_TOP + 1, BODY_Z1 - 4, PORTAL_X1, PLINTH_TOP + PORTAL_H, BODY_Z1 + 4);

  const map = computeTightMapper(fg);

  // 8 Glazed Panes aligned directly to carved window & gauge openings
  const glassPanes = [
    {
      id: 'south_porthole_west',
      position: [map.toX(38), map.toY(29), map.toZ(BODY_Z1 - 1)],
      rotation: [0, 0, 0],
      size: [r3(10 * OLD_VS), r3(10 * OLD_VS)],
      tint: 0xd8f0f2,
      opacity: 0.42,
    },
    {
      id: 'south_porthole_east',
      position: [map.toX(112), map.toY(29), map.toZ(BODY_Z1 - 1)],
      rotation: [0, 0, 0],
      size: [r3(10 * OLD_VS), r3(10 * OLD_VS)],
      tint: 0xd8f0f2,
      opacity: 0.42,
    },
    {
      id: 'north_window_west',
      position: [map.toX(41), map.toY(33), map.toZ(BODY_Z0 + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [r3(14 * OLD_VS), r3(18 * OLD_VS)],
      tint: 0xd4ecee,
      opacity: 0.4,
    },
    {
      id: 'north_window_east',
      position: [map.toX(109), map.toY(33), map.toZ(BODY_Z0 + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [r3(14 * OLD_VS), r3(18 * OLD_VS)],
      tint: 0xd4ecee,
      opacity: 0.4,
    },
    {
      id: 'west_rune_gauge_crystal',
      position: [map.toX(15.6), map.toY(32), map.toZ(57)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(8 * OLD_VS), r3(8 * OLD_VS)],
      tint: 0xaef6f0,
      opacity: 0.36,
    },
    {
      id: 'west_observation_window',
      position: [map.toX(BODY_X0 + 1.5), map.toY(33), map.toZ(34)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(12 * OLD_VS), r3(16 * OLD_VS)],
      tint: 0xd4ecee,
      opacity: 0.4,
    },
    {
      id: 'east_boiler_view_window',
      position: [map.toX(BODY_X1 - 1.5), map.toY(33), map.toZ(77)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(10 * OLD_VS), r3(16 * OLD_VS)],
      tint: 0xffe6c4,
      opacity: 0.42,
    },
    {
      id: 'clerestory_south_skylight',
      position: [map.toX(MID_X), map.toY(81), map.toZ(65)],
      rotation: [0, 0, 0],
      size: [r3(44 * OLD_VS), r3(6 * OLD_VS)],
      tint: 0xe6f4f0,
      opacity: 0.38,
    },
  ];

  // 4 Canvas Awnings & Test-Bay Pennants (2-element positive size, valid pin: 'top'|'left')
  const clothParts = [
    {
      id: 'south_awning_west',
      position: [map.toX(41), map.toY(41), map.toZ(BODY_Z1 + 5)],
      rotation: [0.35, 0, 0],
      size: [r3(18 * OLD_VS), r3(10 * OLD_VS)],
      tint: 0x9e582b,
      pin: 'top',
    },
    {
      id: 'south_awning_east',
      position: [map.toX(109), map.toY(41), map.toZ(BODY_Z1 + 5)],
      rotation: [0.35, 0, 0],
      size: [r3(18 * OLD_VS), r3(10 * OLD_VS)],
      tint: 0x9e582b,
      pin: 'top',
    },
    {
      id: 'gnome_gear_pennant_west',
      position: [map.toX(BODY_X0 - 1), map.toY(PLATE_Y + 13), map.toZ(BODY_Z1 + 5.5)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(8 * OLD_VS), r3(5 * OLD_VS)],
      tint: 0xe8dec7,
      pin: 'left',
    },
    {
      id: 'gnome_warning_pennant_east',
      position: [map.toX(BODY_X1 + 1), map.toY(PLATE_Y + 13), map.toZ(BODY_Z1 + 5.5)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(8 * OLD_VS), r3(5 * OLD_VS)],
      tint: 0x42615c,
      pin: 'left',
    },
  ];

  const gearWorldPos = [map.toX(MID_X - 5), map.toY(24), map.toZ(54)];
  const flywheelWorldPos = [map.toX(MID_X + 10), map.toY(24), map.toZ(54)];
  const cowlWorldPos = [map.toX(133), map.toY(104), map.toZ(29)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: gearWorldPos },
    { ...kineticParts[1], pivot: flywheelWorldPos },
    { ...kineticParts[2], pivot: cowlWorldPos },
  ];

  // Mandatory inspectGrid hook prior to finish / meshWithBakedAO
  ctx?.inspectGrid?.(fg, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel,
  };

  const handle = finish(id, fg, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach 3 pivot-centered separable kinetic submeshes (ZERO double offset)
  const gGear = buildMainGearGrid();
  const gFlywheel = buildFlywheelRotorGrid();
  const gCowl = buildRoofCowlGrid();

  // Main gear spans y = 1..25 (height 25, center at +12.5 above minY = 1)
  const gearNode = buildKineticChild('clockdrive_main_gear', gGear, 0, 12.5, 0, gearWorldPos, lodLevel);
  // Flywheel spans y = 1..19 (height 19, center at +9.5 above minY = 1)
  const flywheelNode = buildKineticChild('clockdrive_flywheel_rotor', gFlywheel, 0, 9.5, 0, flywheelWorldPos, lodLevel);
  // Roof cowl collar sits flush at y = 0..12, centered on spindle (9, 0, 9)
  const cowlNode = buildKineticChild('clockdrive_roof_cowl', gCowl, 0, 0, 0, cowlWorldPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(gearNode, flywheelNode, cowlNode);
    if (!handle.object3D.getObjectByName) {
      handle.object3D.getObjectByName = (targetName) =>
        handle.object3D.children.find((ch) => ch.name === targetName) ?? null;
    }
  }

  if (isFar && handle?.object3D?.buffers) {
    handle.groundOffsetY = 0;
  }

  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,8.375,8.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.5,"hz":3.5,"floorY":0,"ceiling":7.1187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
