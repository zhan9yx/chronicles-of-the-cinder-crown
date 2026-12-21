/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc20_module.js
 * MC-20: Outer Perimeter Ridge Wall Segment and Distant Farmstead Shell
 * (Pilot Port Hydro Megacity Stage-1 Module Kit, Outer Perimeter & L20 Ridge Defense).
 *
 * Nominal footprint: 32m (X, 8 structural bays) x 6m (Z) x 14m (Y) at 0.0625m micro-voxel scale.
 * Bottom-center origin: x in [-16, +16], y in [0, 14], z in [-3, +3].
 *
 * Multi-part 0.0625m assembly (2 seamless 16m x 14m x 6m = 256 x 224 x 96 vox sub-parts):
 *  1. ridge_curtain_wall_west (localOffset: { x: -8, y: 0, z: 0 }):
 *     Stepped mountain-ridge curtain wall rising to a crenellated rampart walk (y = 9.5m) with
 *     heavy steppedPier buttresses, inner blind relieving archRing arcades, recessed arrow slits,
 *     and a sloped defensive bastion shoulder.
 *  2. ridge_watchtower_and_farmstead_east (localOffset: { x: +8, y: 0, z: 0 }):
 *     Integrated ridge watch bastion rising cleanly to y = 14.0m with steep slate-and-terracotta
 *     pitched cap (lockRoof), glowing signal brazier/lantern (emissive_rune), and a compact
 *     terraced stone-and-plaster outer garrison/farmstead annex tucked against the inner wall
 *     face (windowBay, timber eaves, terracotta roof).
 *
 * Strict invariants:
 *  - Zero Three.js imports.
 *  - VS = 0.0625m everywhere; 1-voxel paint() sampling + ArchitecturalRelief.
 *  - Canonical semantic material keys only (stone, ashlar, plaster, timber, tile, iron, brass, emissive_rune).
 *  - Zero static water voxels (dryHydraulic: false, fluidContainers: []).
 *  - Zero kinetic parts (hasKineticParts: false, kineticParts: []).
 *  - Zero top-level build() or VoxelCraftGrid instantiation.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { MASTER, paint, windowBay, lockRoof } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-20';
export const entryId = 'mc20_outer_ridge_wall_and_farmstead_shell';

const VS = 0.0625; // 1 / 16 m (16 voxels per meter)
const SUB_W = 256; // 16.0 m per half-segment
const SUB_H = 224; // 14.0 m total peak height
const SUB_D = 96;  // 6.0 m total thickness

const RAMPART_WALK_Y = 151; // y = 0..151 => 9.5 m rampart walk surface

const SEMANTIC_MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'iron',
  'brass',
  'emissive_rune',
]);

export const hydraulicSlots = Object.freeze({
  dryHydraulic: false,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zone: 'Outer Perimeter',
  landmarkSlot: 'L20',
  tierRange: Object.freeze(['Tier 0', 'Tier 2', 'Tier 3', 'Tier 5']),
  structuralBayM: 4.0,
  bayCountX: 8,
  nominalFootprintM: Object.freeze({ width: 32, depth: 6, height: 14 }),
  origin: 'bottom_center',
  dryHydraulic: false,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
  mateSockets: Object.freeze([
    Object.freeze({
      id: 'port_ridge_wall_mate_west',
      kind: 'wall_mate',
      axis: '-x',
      at: Object.freeze([-16.0, 9.5, 0.0]),
    }),
    Object.freeze({
      id: 'port_ridge_wall_mate_east',
      kind: 'wall_mate',
      axis: '+x',
      at: Object.freeze([16.0, 9.5, 0.0]),
    }),
  ]),
  hydraulicSlots,
  kineticParts,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_watchtower_signal_brazier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.375, y: 12.9375, z: 1.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.375, y: 13.4375, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.375, y: 12.9375, z: 1.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_farmstead_annex_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 11.5, y: 0.0, z: 4.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 11.5, y: 1.0, z: 2.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 11.5, y: 0.0, z: 4.6 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bastion_postern_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.375, y: 0.0, z: 4.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.375, y: 1.0, z: 2.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.375, y: 0.0, z: 4.6 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_ridge_wall_mate_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -14.5, y: 9.5, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 9.5, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 9.5, z: 0.0 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_ridge_wall_mate_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 14.5, y: 9.5, z: 0.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 9.5, z: 0.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 14.0, y: 9.5, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_ridge_wall_mate_west',
      kind: 'clue',
      socket: 'sock_ridge_wall_mate_west',
      at: Object.freeze([-16.0, 9.5, 0.0]),
    }),
    Object.freeze({
      id: 'port_ridge_wall_mate_east',
      kind: 'clue',
      socket: 'sock_ridge_wall_mate_east',
      at: Object.freeze([16.0, 9.5, 0.0]),
    }),
    Object.freeze({
      id: 'port_watchtower_signal_brazier',
      kind: 'light',
      socket: 'sock_watchtower_signal_brazier',
      at: Object.freeze([4.375, 13.4375, 0.0]),
    }),
    Object.freeze({
      id: 'port_farmstead_annex_door',
      kind: 'door',
      socket: 'sock_farmstead_annex_door',
      at: Object.freeze([11.5, 1.0, 2.75]),
    }),
    Object.freeze({
      id: 'port_bastion_postern_door',
      kind: 'door',
      socket: 'sock_bastion_postern_door',
      at: Object.freeze([4.375, 1.0, 2.5]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '城周防线山脊墙段与远景农庄外郭壳体',
  nameEn: 'Outer Perimeter Ridge Wall Segment and Distant Farmstead Shell',
  tierRange: Object.freeze(['Tier 0', 'Tier 2', 'Tier 3', 'Tier 5']),
  zoneId: 'Outer Perimeter',
  landmarkRef: 'L20',
  nominalSizeM: Object.freeze([32, 6, 14]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  bayCountX: 8,
  dryHydraulic: false,
  hasKineticParts: false,
  hasBakedWaterVoxels: false,
  subParts: Object.freeze([
    Object.freeze({
      name: 'ridge_curtain_wall_west',
      gridDims: Object.freeze([SUB_W, SUB_H, SUB_D]),
      localOffset: Object.freeze({ x: -8, y: 0, z: 0 }),
    }),
    Object.freeze({
      name: 'ridge_watchtower_and_farmstead_east',
      gridDims: Object.freeze([SUB_W, SUB_H, SUB_D]),
      localOffset: Object.freeze({ x: 8, y: 0, z: 0 }),
    }),
  ]),
  semanticMaterials: Object.freeze({
    stone: 'Weathered mountain granite/stone (0x686e75..0x8c877c) battered wall footings, ridge talus apron, and bastion core',
    ashlar: 'Warm dressed ashlar (0xa89d8a) steppedPier buttresses, relieving archRing voussoirs, quoins, cornice, and rampart coping',
    plaster: 'Warm ochre-ivory plaster (0xd8ccb8) upper farmstead and outer garrison annex walls',
    timber: 'Seasoned dark oak timber (0x5c4430) eaves, half-timber framing, shutters, lintels, doors, and supply racks',
    tile: 'Terracotta (0x9c4c38) farmstead roof tiles and hip ridges with weathered mountain slate (0x46566b) watchtower cap',
    iron: 'Forged iron (0x2f343a) signal brazier cradle, door hinges, window grilles, and patrol torch brackets',
    brass: 'Cast brass watchtower beacon collar, rain-hood trim, and ridge finial',
    emissive_rune: 'Warm amber glowing signal brazier fire, watchtower lookout glow, and shuttered farmstead windows',
  }),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

export const spec = Object.freeze({
  id: entryId,
  kitId,
  shortName: 'outer_ridge_wall_and_farmstead_shell',
  name: moduleMeta.nameZh,
  nameZh: moduleMeta.nameZh,
  nameEn: moduleMeta.nameEn,
  category: 'building',
  domain: 'buildings_civic',
  tierRange: moduleMeta.tierRange,
  zoneId: moduleMeta.zoneId,
  landmarkRef: moduleMeta.landmarkRef,
  voxelSizeMeters: VS,
  nominalSizeM: moduleMeta.nominalSizeM,
  bounds: Object.freeze({
    min: Object.freeze({ x: -16.0, y: 0.0, z: -3.0 }),
    max: Object.freeze({ x: 16.0, y: 14.0, z: 3.0 }),
  }),
  dryHydraulic: false,
  hasKineticParts: false,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  moduleMeta,
});

function createPalette() {
  return {
    graniteDark: paint('ashlar', 0x686e75),
    graniteMid: paint('ashlar', 0x7a7e80),
    graniteWarm: paint('ashlar', 0x8c877c),
    ashlarMain: paint('ashlar', 0xa89d8a),
    ashlarTrim: paint('ashlar', 0xb6ab98),
    ashlarJoint: paint('ashlar', 0x767066),
    plasterWarm: paint('plaster', 0xd8ccb8),
    terracottaTile: paint('tile', 0x9c4c38),
    slateTile: paint('tile', 0x46566b),
    timberMain: paint('timber', 0x5c4430),
    timberDark: paint('timber', 0x473323),
    shutterWood: paint('timber', 0x6c5138),
    ironDark: paint('metal', 0x2f343a),
    brassWarm: paint('metal', 0xc29a4b),
    emissiveGlow: 0xffcf78,
    emissiveCore: 0xffe4a0,
  };
}

function createSemanticGrid(dimX, dimY, dimZ) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: [...SEMANTIC_MATERIAL_KEYS],
  });
}

function semanticWallFrame(grid, face, plane, defaultMatKey = 'ashlar') {
  const raw = wallFrame(grid, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key) =>
    raw(u0, v0, d0, u1, v1, d1, color, key ?? defaultMatKey);
}

function createWindowProxy(grid) {
  return {
    clearBox(x0, y0, z0, x1, y1, z1) {
      grid.clearBox(x0, y0, z0, x1, y1, z1);
    },
    box(x0, y0, z0, x1, y1, z1, color, matKey) {
      const canonical = matKey === 'emissive_glass' ? 'emissive_rune' : (matKey || 'timber');
      grid.box(x0, y0, z0, x1, y1, z1, color, canonical);
    },
  };
}

function createRoofProxy(grid, coverColor, wallMatKey) {
  const roofSeams = [];
  return {
    box(x0, y0, z0, x1, y1, z1, color) {
      const matKey = color === coverColor ? 'tile' : wallMatKey;
      grid.box(x0, y0, z0, x1, y1, z1, color, matKey);
    },
    get roofSeams() {
      return roofSeams;
    },
    set roofSeams(v) {
      roofSeams.length = 0;
      if (Array.isArray(v)) roofSeams.push(...v);
    },
  };
}

/**
 * Carve a splayed defensive arrow slit (cruciform loophole) on the outer (-Z) masonry face.
 */
function carveArrowSlitRear(g, cx, y0, y1, zOuter, zInner, pal) {
  const midY = Math.floor((y0 + y1) / 2);
  // Inner embrasure recess for shadow depth
  g.clearBox(cx - 2, y0, zOuter, cx + 2, y1, zOuter + 2);
  g.clearBox(cx - 1, y0, zOuter, cx + 1, y1, zInner);
  // Cross-slit horizontal sightline
  g.clearBox(cx - 3, midY - 1, zOuter, cx + 3, midY + 1, zOuter + 3);
  // Ashlar surround sill and lintel
  g.box(cx - 4, y0 - 2, zOuter - 1, cx + 4, y0 - 1, zOuter + 2, pal.ashlarTrim, 'ashlar');
  g.box(cx - 4, y1 + 1, zOuter - 1, cx + 4, y1 + 2, zOuter + 2, pal.ashlarTrim, 'ashlar');
  g.box(cx - 4, y0, zOuter, cx - 3, y1, zOuter + 1, pal.ashlarMain, 'ashlar');
  g.box(cx + 3, y0, zOuter, cx + 4, y1, zOuter + 1, pal.ashlarMain, 'ashlar');
  // Dark forged iron vertical bar inside slit
  g.box(cx, y0 + 2, zOuter + 2, cx, y1 - 2, zOuter + 2, pal.ironDark, 'iron');
}

/**
 * Stamp a small iron-and-brass wall-walk patrol brazier/lantern.
 */
function stampWallBrazier(g, cx, baseY, cz, pal) {
  // Ashlar plinth block
  g.box(cx - 4, baseY, cz - 4, cx + 4, baseY + 3, cz + 4, pal.ashlarTrim, 'ashlar');
  // Forged iron pedestal & cradle
  g.box(cx - 2, baseY + 4, cz - 2, cx + 2, baseY + 7, cz + 2, pal.ironDark, 'iron');
  g.box(cx - 4, baseY + 8, cz - 4, cx + 4, baseY + 9, cz + 4, pal.ironDark, 'iron');
  // Corner iron ribs
  for (const sx of [-3, 3]) {
    for (const sz of [-3, 3]) {
      g.box(cx + sx, baseY + 9, cz + sz, cx + sx, baseY + 14, cz + sz, pal.ironDark, 'iron');
    }
  }
  // Glowing ember core
  g.box(cx - 2, baseY + 10, cz - 2, cx + 2, baseY + 13, cz + 2, pal.emissiveGlow, 'emissive_rune');
  g.box(cx - 1, baseY + 11, cz - 1, cx + 1, baseY + 14, cz + 1, pal.emissiveCore, 'emissive_rune');
  // Brass rim ring
  g.box(cx - 4, baseY + 10, cz - 4, cx + 4, baseY + 10, cz - 4, pal.brassWarm, 'brass');
  g.box(cx - 4, baseY + 10, cz + 4, cx + 4, baseY + 10, cz + 4, pal.brassWarm, 'brass');
}

/**
 * Build standard curtain wall cross-section across x in [x0..x1] with optional inner curb.
 */
function stampCurtainWallRun(g, x0, x1, zOuterShaft, zInnerShaft, pal, withInnerCurb = true) {
  // Stepped battered mountain granite foundation (y = 0..47)
  g.box(x0, 0, Math.max(0, zOuterShaft - 6), x1, 15, Math.min(95, zInnerShaft + 6), pal.graniteDark, 'stone');
  g.box(x0, 16, Math.max(0, zOuterShaft - 4), x1, 31, Math.min(95, zInnerShaft + 4), pal.graniteMid, 'stone');
  g.box(x0, 32, Math.max(0, zOuterShaft - 2), x1, 45, Math.min(95, zInnerShaft + 2), pal.graniteWarm, 'stone');
  // Dressed ashlar water-table plinth cap
  g.box(x0, 46, Math.max(0, zOuterShaft - 3), x1, 47, Math.min(95, zInnerShaft + 3), pal.ashlarMain, 'ashlar');

  // Main masonry curtain shaft (y = 48..143)
  g.box(x0, 48, zOuterShaft, x1, 95, zInnerShaft, pal.graniteMid, 'stone');
  g.box(x0, 96, zOuterShaft, x1, 143, zInnerShaft, pal.graniteWarm, 'stone');
  // Horizontal dressed ashlar bonding courses for visual stratification
  g.box(x0, 94, zOuterShaft - 1, x1, 96, zInnerShaft + 1, pal.ashlarMain, 'ashlar');
  g.box(x0, 134, zOuterShaft - 1, x1, 136, zInnerShaft + 1, pal.ashlarMain, 'ashlar');

  // Corbelled machicolation brackets below rampart cornice (y = 138..143)
  for (let cx = x0 + 4; cx <= x1 - 4; cx += 12) {
    g.box(cx, 138, zOuterShaft - 2, cx + 4, 140, zOuterShaft - 1, pal.ashlarMain, 'ashlar');
    g.box(cx, 141, zOuterShaft - 4, cx + 4, 143, zOuterShaft - 1, pal.ashlarTrim, 'ashlar');
    if (withInnerCurb) {
      g.box(cx, 140, zInnerShaft + 1, cx + 4, 143, zInnerShaft + 3, pal.ashlarMain, 'ashlar');
    }
  }

  // Rampart cornice & paved walkway deck (y = 144..151 => 9.5m walk)
  const zDeckMin = Math.max(0, zOuterShaft - 4);
  const zDeckMax = Math.min(95, withInnerCurb ? zInnerShaft + 4 : zInnerShaft + 2);
  g.box(x0, 144, zDeckMin, x1, 147, zDeckMax, pal.ashlarMain, 'ashlar');
  g.box(x0, 148, zDeckMin, x1, RAMPART_WALK_Y, zDeckMax, pal.ashlarTrim, 'ashlar');

  // Outer crenellated parapet (y = 152..175)
  g.box(x0, 152, zDeckMin, x1, 163, zDeckMin + 9, pal.graniteWarm, 'stone');
  g.box(x0, 162, zDeckMin - 1, x1, 163, zDeckMin + 10, pal.ashlarTrim, 'ashlar');

  // Merlons (18 vox wide) & embrasures (14 vox wide) on a 32-vox (2.0m) rhythm aligned globally
  for (let mx = x0; mx <= x1; mx += 1) {
    const phase = mx % 32;
    if (phase < 18) {
      g.box(mx, 164, zDeckMin, mx, 173, zDeckMin + 9, pal.graniteWarm, 'stone');
      g.box(mx, 174, zDeckMin - 1, mx, 175, zDeckMin + 10, pal.ashlarTrim, 'ashlar');
      // Narrow vertical arrow loophole in center of each merlon
      if (phase === 8 || phase === 9) {
        g.clearBox(mx, 165, zDeckMin, mx, 171, zDeckMin + 9);
      }
    }
  }

  // Inner safety parapet curb
  if (withInnerCurb) {
    g.box(x0, 152, zDeckMax - 6, x1, 159, zDeckMax, pal.graniteMid, 'stone');
    g.box(x0, 160, zDeckMax - 7, x1, 161, zDeckMax + 1, pal.ashlarTrim, 'ashlar');
  }
}

/**
 * Sub-part 1: `ridge_curtain_wall_west` (16m x 14m x 6m = 256 x 224 x 96 vox)
 * Local offset: { x: -8, y: 0, z: 0 } -> world x in [-16, 0].
 */
function buildRidgeCurtainWallWestGrid(pal) {
  const g = createSemanticGrid(SUB_W, SUB_H, SUB_D);

  // 1. Continuous main curtain wall across the full 16m west span (x = 0..255)
  stampCurtainWallRun(g, 0, 255, 18, 76, pal, true);

  // 2. Sloped Defensive Bastion Shoulder at West End (x = 0..55)
  // Heavy battered mountain talus & stepped bastion cheek rising to y = 183 (11.5m)
  g.box(0, 0, 2, 55, 19, 86, pal.graniteDark, 'stone');
  g.box(0, 20, 6, 53, 39, 84, pal.graniteMid, 'stone');
  g.box(0, 40, 10, 51, 55, 82, pal.graniteWarm, 'stone');
  g.box(0, 56, 12, 49, 151, 80, pal.graniteMid, 'stone');
  // Ashlar corner quoins on the bastion shoulder
  for (let qy = 16; qy <= 148; qy += 12) {
    const qLen = (qy % 24 === 0) ? 10 : 6;
    g.box(0, qy, 11, qLen, qy + 7, 15, pal.ashlarMain, 'ashlar');
    g.box(49 - qLen, qy, 11, 50, qy + 7, 15, pal.ashlarMain, 'ashlar');
    g.box(0, qy, 77, qLen, qy + 7, 81, pal.ashlarMain, 'ashlar');
  }
  // Raised bastion shoulder fighting platform (y = 152..167) + tall parapet (y = 168..183)
  g.box(0, 152, 10, 49, 167, 82, pal.graniteWarm, 'stone');
  g.box(0, 164, 9, 50, 167, 83, pal.ashlarTrim, 'ashlar');
  // Parapet ring on shoulder bastion
  g.box(0, 168, 10, 49, 181, 19, pal.graniteWarm, 'stone');
  g.box(0, 182, 9, 50, 183, 20, pal.ashlarTrim, 'ashlar');
  g.box(0, 168, 74, 49, 175, 82, pal.graniteMid, 'stone');
  g.box(0, 176, 73, 50, 177, 83, pal.ashlarTrim, 'ashlar');
  // Clear crenellation embrasure notch on bastion shoulder front
  g.clearBox(18, 174, 9, 31, 183, 20);
  // Splayed arrow slits on bastion shoulder (-Z face)
  carveArrowSlitRear(g, 24, 72, 104, 12, 22, pal);
  carveArrowSlitRear(g, 24, 114, 142, 12, 22, pal);
  // Stone rampart stairs stepping down from bastion shoulder (y = 167) to curtain walk (y = 151)
  for (let s = 0; s < 8; s += 1) {
    const sx0 = 50 + s * 3;
    const sy = 166 - s * 2;
    g.box(sx0, 152, 24, sx0 + 2, sy, 72, pal.ashlarMain, 'ashlar');
  }
  // Patrol signal brazier atop the bastion shoulder
  stampWallBrazier(g, 10, 168, 46, pal);

  // 3. Heavy Outer steppedPier Buttresses (-Z face, plane = 18) + Grounded Footing Spurs to z = 0
  const rearStamp = semanticWallFrame(g, 'rear', 18, 'ashlar');
  for (const bx of [64, 128, 192, 244]) {
    steppedPier(rearStamp, {
      center: bx,
      base: 16,
      spring: 140,
      half: 6,
      stone: pal.graniteWarm,
      trim: pal.ashlarTrim,
    });
    // Rugged battered granite spur reaching z = 0 (-3.0m outer bound)
    g.box(bx - 9, 0, 0, bx + 9, 15, 13, pal.graniteDark, 'stone');
    g.box(bx - 8, 16, 4, bx + 8, 27, 13, pal.graniteMid, 'stone');
    g.box(bx - 7, 28, 8, bx + 7, 35, 13, pal.ashlarMain, 'ashlar');
  }

  // 4. Outer Curtain Wall Recessed Arrow Slits (3 structural bays)
  for (const ax of [96, 160, 218]) {
    carveArrowSlitRear(g, ax, 82, 116, 18, 26, pal);
  }

  // 5. Inner Face Blind Relieving archRing Arcades & steppedPier Pilasters (+Z face, plane = 76)
  const frontStamp = semanticWallFrame(g, 'front', 76, 'ashlar');
  const innerPiers = [64, 128, 192, 244];
  for (const px of innerPiers) {
    steppedPier(frontStamp, {
      center: px,
      base: 16,
      spring: 102,
      half: 5,
      stone: pal.graniteWarm,
      trim: pal.ashlarTrim,
    });
    // Inner plinth footing spur reaching z = 95 (+3.0m inner bound)
    g.box(px - 8, 0, 81, px + 8, 13, 95, pal.graniteDark, 'stone');
    g.box(px - 7, 14, 81, px + 7, 17, 92, pal.ashlarMain, 'ashlar');
  }

  const innerArches = [
    { center: 96, radius: 18 },
    { center: 160, radius: 18 },
    { center: 218, radius: 16 },
  ];
  for (const ar of innerArches) {
    // Carve deep blind arcade niche behind the relieving arch
    g.clearBox(ar.center - ar.radius, 18, 65, ar.center + ar.radius, 98, 78);
    // Re-floor niche cleanly with stone bench/plinth
    g.box(ar.center - ar.radius, 16, 65, ar.center + ar.radius, 18, 78, pal.ashlarMain, 'ashlar');
    // Stamp structural blind relieving archRing
    archRing(frontStamp, {
      center: ar.center,
      spring: 94,
      radius: ar.radius,
      thickness: 6,
      depth: 10,
      stone: pal.ashlarMain,
      joint: pal.ashlarJoint,
      key: pal.ashlarTrim,
    });
  }

  // 6. Garrison Supply Alcove tucked inside middle blind arch (x = 144..176)
  g.box(144, 19, 66, 176, 22, 74, pal.timberDark, 'timber');
  g.box(146, 23, 67, 156, 35, 73, pal.timberMain, 'timber');
  g.box(146, 28, 73, 156, 29, 74, pal.ironDark, 'iron');
  g.box(160, 23, 67, 174, 31, 73, pal.timberMain, 'timber');
  g.box(160, 26, 73, 174, 27, 74, pal.ironDark, 'iron');
  // Timber shelf beam above alcove
  g.box(143, 46, 66, 177, 49, 74, pal.timberDark, 'timber');

  // 7. Second rampart walk patrol brazier near east transition
  stampWallBrazier(g, 192, 152, 62, pal);

  return g;
}

/**
 * Sub-part 2: `ridge_watchtower_and_farmstead_east` (16m x 14m x 6m = 256 x 224 x 96 vox)
 * Local offset: { x: +8, y: 0, z: 0 } -> world x in [0, +16].
 */
function buildRidgeWatchtowerAndFarmsteadEastGrid(pal) {
  const g = createSemanticGrid(SUB_W, SUB_H, SUB_D);

  // 1. Seamless curtain wall entry on West edge (x = 0..25) matching sub-part 1
  stampCurtainWallRun(g, 0, 25, 18, 76, pal, true);

  // 2. Outer ridge curtain wall continuing behind the farmstead annex (x = 114..255)
  // Thinner inner face behind annex so annex tucks cleanly into z = 42..93
  stampCurtainWallRun(g, 114, 255, 16, 44, pal, true);

  // Outer steppedPier buttresses along the east curtain wall (-Z face, plane = 16)
  const eastRearStamp = semanticWallFrame(g, 'rear', 16, 'ashlar');
  for (const bx of [158, 222]) {
    steppedPier(eastRearStamp, {
      center: bx,
      base: 16,
      spring: 140,
      half: 6,
      stone: pal.graniteWarm,
      trim: pal.ashlarTrim,
    });
    // Footing spur reaching z = 0 (-3.0m bound)
    g.box(bx - 9, 0, 0, bx + 9, 15, 11, pal.graniteDark, 'stone');
    g.box(bx - 8, 16, 4, bx + 8, 27, 11, pal.graniteMid, 'stone');
    g.box(bx - 7, 28, 7, bx + 7, 35, 11, pal.ashlarMain, 'ashlar');
  }
  // Outer arrow slits along east curtain
  for (const ax of [136, 190, 242]) {
    carveArrowSlitRear(g, ax, 82, 116, 16, 24, pal);
  }

  // 3. Integrated Ridge Watch Bastion (x = 24..116, z = 8..88, rising cleanly to y = 223 => 14.0m)
  const tx0 = 24;
  const tx1 = 116;
  const tcx = 70;
  // Battered granite plinth
  g.box(tx0 - 2, 0, 2, tx1 + 2, 19, 91, pal.graniteDark, 'stone');
  g.box(tx0 - 1, 20, 5, tx1 + 1, 39, 89, pal.graniteMid, 'stone');
  g.box(tx0, 40, 8, tx1, 47, 87, pal.graniteWarm, 'stone');
  g.box(tx0 - 1, 46, 7, tx1 + 1, 48, 88, pal.ashlarTrim, 'ashlar');
  // Grounded granite corner spurs to z = 0
  g.box(tx0, 0, 0, tx0 + 16, 14, 4, pal.graniteDark, 'stone');
  g.box(tx1 - 16, 0, 0, tx1, 14, 4, pal.graniteDark, 'stone');

  // Main Watch Bastion Tower Shaft (y = 49..145, z = 10..85)
  g.box(tx0, 49, 10, tx1, 145, 85, pal.graniteMid, 'stone');
  g.box(tx0 + 1, 96, 10, tx1 - 1, 145, 85, pal.graniteWarm, 'stone');
  // Hollow rampart walk-through passage inside bastion at y = 152..168
  g.clearBox(tx0, 152, 28, tx1, 168, 66);

  // Ashlar corner quoins on all four bastion edges
  for (let qy = 48; qy <= 140; qy += 12) {
    const qW = (qy % 24 === 0) ? 9 : 6;
    g.box(tx0 - 1, qy, 9, tx0 + qW, qy + 7, 15, pal.ashlarMain, 'ashlar');
    g.box(tx1 - qW, qy, 9, tx1 + 1, qy + 7, 15, pal.ashlarMain, 'ashlar');
    g.box(tx0 - 1, qy, 80, tx0 + qW, qy + 7, 86, pal.ashlarMain, 'ashlar');
    g.box(tx1 - qW, qy, 80, tx1 + 1, qy + 7, 86, pal.ashlarMain, 'ashlar');
  }

  // Bastion Outer (-Z, plane = 10) & Inner (+Z, plane = 85) steppedPier Buttresses
  const towerRearStamp = semanticWallFrame(g, 'rear', 10, 'ashlar');
  const towerFrontStamp = semanticWallFrame(g, 'front', 85, 'ashlar');
  for (const bx of [36, 104]) {
    steppedPier(towerRearStamp, {
      center: bx,
      base: 20,
      spring: 140,
      half: 4,
      stone: pal.graniteWarm,
      trim: pal.ashlarTrim,
    });
    steppedPier(towerFrontStamp, {
      center: bx,
      base: 20,
      spring: 140,
      half: 4,
      stone: pal.graniteWarm,
      trim: pal.ashlarTrim,
    });
  }

  // Bastion Outer Defensive Arrow Slits (-Z face)
  carveArrowSlitRear(g, tcx, 62, 92, 10, 20, pal);
  carveArrowSlitRear(g, tcx, 106, 134, 10, 20, pal);

  // Bastion Inner Blind Relieving Arch & Garrison Postern Door (+Z face, plane = 85)
  g.clearBox(tcx - 14, 18, 77, tcx + 14, 82, 87);
  archRing(towerFrontStamp, {
    center: tcx,
    spring: 74,
    radius: 14,
    thickness: 5,
    depth: 8,
    stone: pal.ashlarMain,
    joint: pal.ashlarJoint,
    key: pal.ashlarTrim,
  });
  // Recessed timber-and-iron garrison postern door
  g.box(tcx - 11, 18, 79, tcx + 11, 58, 82, pal.timberDark, 'timber');
  for (const hy of [26, 38, 50]) {
    g.box(tcx - 11, hy, 82, tcx + 11, hy + 1, 83, pal.ironDark, 'iron');
  }
  g.box(tcx - 13, 59, 78, tcx + 13, 62, 86, pal.timberMain, 'timber');
  // Stone entry steps outside postern door down to y = 0
  g.box(tcx - 16, 0, 86, tcx + 16, 5, 95, pal.ashlarMain, 'ashlar');
  g.box(tcx - 14, 6, 86, tcx + 14, 11, 92, pal.ashlarTrim, 'ashlar');
  g.box(tcx - 12, 12, 86, tcx + 12, 17, 89, pal.ashlarTrim, 'ashlar');

  // 4. Watch Bastion Corbelled Machicolation & Lookout Gallery (y = 144..175)
  for (let cx = tx0 + 2; cx <= tx1 - 6; cx += 10) {
    g.box(cx, 140, 6, cx + 4, 144, 10, pal.ashlarTrim, 'ashlar');
    g.box(cx, 140, 85, cx + 4, 144, 89, pal.ashlarTrim, 'ashlar');
  }
  g.box(tx0 - 3, 145, 7, tx1 + 3, 149, 88, pal.ashlarTrim, 'ashlar');

  // Watch Gallery Chamber (x = 26..114, y = 150..174, z = 12..84)
  g.box(26, 150, 12, 114, 174, 84, pal.ashlarMain, 'ashlar');
  g.clearBox(34, 152, 20, 106, 171, 76);
  // Warm watch-fire interior glow core inside lookout chamber
  g.box(58, 154, 40, 82, 166, 56, pal.emissiveGlow, 'emissive_rune');
  // Lookout arched openings on -Z, +Z, -X, +X
  g.clearBox(tcx - 11, 155, 11, tcx + 11, 169, 21);
  g.clearBox(tcx - 11, 155, 75, tcx + 11, 169, 85);
  g.clearBox(25, 155, 38, 35, 169, 58);
  g.clearBox(105, 155, 38, 115, 169, 58);
  // Timber lookout sills, mullions & heavy wall-plate eaves
  g.box(tcx - 12, 154, 10, tcx + 12, 155, 14, pal.timberDark, 'timber');
  g.box(tcx - 12, 154, 82, tcx + 12, 155, 86, pal.timberDark, 'timber');
  g.box(tcx - 1, 155, 12, tcx + 1, 169, 14, pal.timberMain, 'timber');
  g.box(tcx - 1, 155, 82, tcx + 1, 169, 84, pal.timberMain, 'timber');
  g.box(24, 172, 10, 116, 175, 86, pal.timberDark, 'timber');

  // 5. Steep Slate-and-Terracotta Pitched Cap (lockRoof, y = 174..209)
  const towerRoofProxy = createRoofProxy(g, pal.slateTile, 'ashlar');
  lockRoof(towerRoofProxy, {
    x0: 26,
    x1: 114,
    z0: 12,
    z1: 84,
    plate: 174,
    rise: 32,
    hip: true,
    kick: 2,
    sag: 0,
    cover: pal.slateTile,
    wall: pal.ashlarMain,
    over: 5,
  });
  // Terracotta ridge cap crest tiles along the hipped roof peak (x = 58..82, z = 46..50)
  g.box(56, 206, 46, 84, 208, 50, pal.terracottaTile, 'tile');
  // Terracotta accent band along lower roof skirt for slate-and-terracotta contrast
  g.box(21, 175, 7, 119, 177, 11, pal.terracottaTile, 'tile');
  g.box(21, 175, 85, 119, 177, 89, pal.terracottaTile, 'tile');
  g.box(21, 175, 7, 25, 177, 89, pal.terracottaTile, 'tile');
  g.box(115, 175, 7, 119, 177, 89, pal.terracottaTile, 'tile');

  // 6. Glowing Signal Brazier / Lantern Cupola peaking at exact y = 223 (14.000m)
  // Ashlar & iron base collar
  g.box(tcx - 10, 206, 38, tcx + 10, 209, 58, pal.ashlarTrim, 'ashlar');
  g.box(tcx - 9, 210, 39, tcx + 9, 211, 57, pal.ironDark, 'iron');
  // Forged iron lantern corner stanchions
  for (const sx of [-7, 7]) {
    for (const sz of [-7, 7]) {
      g.box(tcx + sx - 1, 211, 48 + sz - 1, tcx + sx + 1, 218, 48 + sz + 1, pal.ironDark, 'iron');
    }
  }
  // Glowing signal fire core (emissive_rune)
  g.box(tcx - 5, 212, 43, tcx + 5, 217, 53, pal.emissiveGlow, 'emissive_rune');
  g.box(tcx - 3, 213, 45, tcx + 3, 218, 51, pal.emissiveCore, 'emissive_rune');
  // Brass trim ring & pyramidal slate-and-brass lantern hood + finial to y = 223
  g.box(tcx - 8, 218, 40, tcx + 8, 219, 56, pal.brassWarm, 'brass');
  g.box(tcx - 6, 220, 42, tcx + 6, 220, 54, pal.slateTile, 'tile');
  g.box(tcx - 3, 221, 45, tcx + 3, 221, 51, pal.brassWarm, 'brass');
  g.box(tcx - 1, 222, 47, tcx + 1, 223, 49, pal.brassWarm, 'brass');

  // 7. Compact Terraced Stone-and-Plaster Outer Garrison / Farmstead Annex
  // Tucked cleanly against inner curtain wall face (x = 120..248, z = 44..93)
  const ax0 = 122;
  const ax1 = 246;
  const az0 = 44;
  const az1 = 92;

  // Ground-floor terraced granite foundation reaching z = 95 (+3.0m bound)
  g.box(ax0 - 2, 0, az0, ax1 + 2, 15, 95, pal.graniteDark, 'stone');
  g.box(ax0 - 1, 16, az0, ax1 + 1, 18, 94, pal.ashlarMain, 'ashlar');
  // Dressed stone lower story walls (y = 19..47)
  g.box(ax0, 19, az0, ax1, 47, az1, pal.graniteWarm, 'stone');
  g.clearBox(ax0 + 6, 19, az0 + 4, ax1 - 6, 45, az1 - 6);
  // Ashlar corner quoins on annex lower story
  for (let qy = 20; qy <= 44; qy += 8) {
    g.box(ax0 - 1, qy, az1 - 4, ax0 + 5, qy + 5, az1 + 1, pal.ashlarMain, 'ashlar');
    g.box(ax1 - 5, qy, az1 - 4, ax1 + 1, qy + 5, az1 + 1, pal.ashlarMain, 'ashlar');
  }
  // Recessed timber farmstead/garrison double door centered at x = 184
  g.clearBox(174, 19, az1 - 5, 194, 42, az1 + 1);
  g.box(175, 19, az1 - 4, 193, 41, az1 - 2, pal.timberDark, 'timber');
  g.box(184, 19, az1 - 2, 184, 41, az1 - 1, pal.ironDark, 'iron');
  for (const hy of [24, 35]) {
    g.box(175, hy, az1 - 2, 193, hy + 1, az1 - 1, pal.ironDark, 'iron');
  }
  g.box(172, 42, az1 - 2, 196, 45, az1 + 2, pal.timberMain, 'timber');
  // Stone door threshold step
  g.box(172, 14, az1, 196, 18, 95, pal.ashlarTrim, 'ashlar');
  // Timber firewood/supply rack tucked on ground floor east gable
  g.box(ax1 + 1, 19, 64, ax1 + 6, 36, 84, pal.timberMain, 'timber');
  g.box(ax1 + 1, 37, 62, ax1 + 7, 39, 86, pal.terracottaTile, 'tile');

  // Upper Warm Plaster Story (y = 48..99)
  g.box(ax0 - 1, 47, az0, ax1 + 1, 49, az1 + 1, pal.timberDark, 'timber');
  g.box(ax0, 50, az0, ax1, 98, az1, pal.plasterWarm, 'plaster');
  g.clearBox(ax0 + 6, 50, az0 + 4, ax1 - 6, 95, az1 - 6);

  // Exposed half-timber posts, horizontal rails & projecting timber eaves
  for (const tx of [ax0, 184, ax1]) {
    g.box(tx - 1, 49, az1 - 1, tx + 1, 98, az1 + 1, pal.timberDark, 'timber');
  }
  g.box(ax0 - 1, 96, az0, ax1 + 1, 99, az1 + 3, pal.timberMain, 'timber');
  // Exposed timber rafter tails along +Z eaves
  for (let rx = ax0 + 4; rx <= ax1 - 4; rx += 12) {
    g.box(rx, 94, az1 + 1, rx + 2, 97, 95, pal.timberDark, 'timber');
  }

  // Two shuttered glowing windowBay openings on the +Z inner facade
  const winProxy = createWindowProxy(g);
  windowBay(winProxy, 152, 60, az1, pal.timberDark, pal.shutterWood, 1);
  windowBay(winProxy, 216, 60, az1, pal.timberDark, pal.shutterWood, 1);

  // Terracotta Tile Pitched Roof over Farmstead Annex (lockRoof, y = 98..126)
  const annexRoofProxy = createRoofProxy(g, pal.terracottaTile, 'plaster');
  lockRoof(annexRoofProxy, {
    x0: ax0,
    x1: ax1,
    z0: az0 + 2,
    z1: az1 - 1,
    plate: 98,
    rise: 24,
    hip: false,
    kick: 1,
    sag: 0,
    cover: pal.terracottaTile,
    wall: pal.plasterWarm,
    over: 4,
  });
  // Stone hearth chimney stack rising cleanly through the terracotta roof
  g.box(226, 98, 56, 236, 134, 66, pal.graniteWarm, 'stone');
  g.box(225, 135, 55, 237, 137, 67, pal.ashlarTrim, 'ashlar');
  g.clearBox(229, 132, 59, 233, 137, 63);

  return g;
}

function shiftBounds(bounds, ox, oy, oz) {
  return {
    min: {
      x: +(bounds.min.x + ox).toFixed(5),
      y: +(bounds.min.y + oy).toFixed(5),
      z: +(bounds.min.z + oz).toFixed(5),
    },
    max: {
      x: +(bounds.max.x + ox).toFixed(5),
      y: +(bounds.max.y + oy).toFixed(5),
      z: +(bounds.max.z + oz).toFixed(5),
    },
  };
}

function mergeBuffersFast(partsList) {
  const totals = new Map();
  for (const part of partsList) {
    for (const buf of part.buffers) {
      let t = totals.get(buf.materialKey);
      if (!t) {
        t = { vertexCount: 0, indexCount: 0, quadCount: 0, triangleCount: 0 };
        totals.set(buf.materialKey, t);
      }
      t.vertexCount += buf.vertexCount;
      t.indexCount += buf.indices.length;
      t.quadCount += buf.quadCount;
      t.triangleCount += buf.triangleCount;
    }
  }

  const accMap = new Map();
  for (const [matKey, t] of totals.entries()) {
    accMap.set(matKey, {
      materialKey: matKey,
      positions: new Float32Array(t.vertexCount * 3),
      normals: new Float32Array(t.vertexCount * 3),
      colors: new Float32Array(t.vertexCount * 3),
      indices: t.vertexCount > 65535 ? new Uint32Array(t.indexCount) : new Uint16Array(t.indexCount),
      vCursor: 0,
      iCursor: 0,
      vertexCount: t.vertexCount,
      quadCount: t.quadCount,
      triangleCount: t.triangleCount,
    });
  }

  for (const part of partsList) {
    const { x: ox, y: oy, z: oz } = part.localOffset;
    for (const buf of part.buffers) {
      const acc = accMap.get(buf.materialKey);
      const baseV = acc.vCursor;
      const vOff = baseV * 3;
      const pos = buf.positions;
      const dstPos = acc.positions;
      for (let i = 0; i < pos.length; i += 3) {
        dstPos[vOff + i] = pos[i] + ox;
        dstPos[vOff + i + 1] = pos[i + 1] + oy;
        dstPos[vOff + i + 2] = pos[i + 2] + oz;
      }
      acc.normals.set(buf.normals, vOff);
      acc.colors.set(buf.colors, vOff);

      const srcIdx = buf.indices;
      const dstIdx = acc.indices;
      const iOff = acc.iCursor;
      for (let i = 0; i < srcIdx.length; i += 1) {
        dstIdx[iOff + i] = srcIdx[i] + baseV;
      }
      acc.vCursor += buf.vertexCount;
      acc.iCursor += srcIdx.length;
    }
  }

  const merged = [];
  for (const acc of accMap.values()) {
    merged.push({
      materialKey: acc.materialKey,
      positions: acc.positions,
      normals: acc.normals,
      colors: acc.colors,
      indices: acc.indices,
      vertexCount: acc.vertexCount,
      quadCount: acc.quadCount,
      triangleCount: acc.triangleCount,
    });
  }
  return merged;
}

function buildPartGroupNode(name, handle, localOffset, extra = {}) {
  const worldBounds = shiftBounds(handle.bounds, localOffset.x, localOffset.y, localOffset.z);
  return {
    isObject3D: true,
    type: 'Group',
    name,
    craftTier: MASTER,
    localOffset: { x: localOffset.x, y: localOffset.y, z: localOffset.z },
    position: { x: localOffset.x, y: localOffset.y, z: localOffset.z },
    bounds: handle.bounds,
    worldBounds,
    buffers: handle.object3D.buffers,
    children: handle.object3D.children,
    stats: handle.stats,
    userData: {
      partName: name,
      craftTier: MASTER,
      localOffset: { x: localOffset.x, y: localOffset.y, z: localOffset.z },
      ...extra,
    },
    getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of (this.children || [])) {
        if (ch?.name === targetName) return ch;
        if (typeof ch?.getObjectByName === 'function') {
          const hit = ch.getObjectByName(targetName);
          if (hit) return hit;
        }
      }
      return null;
    },
    dispose() {
      handle.dispose();
    },
  };
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const pal = createPalette();

  const allPartNodes = [];

  // Part 1: West Stepped Mountain-Ridge Curtain Wall (localOffset: { x: -8, y: 0, z: 0 })
  const gWest = buildRidgeCurtainWallWestGrid(pal);
  ctx.inspectGrid?.(gWest, 'ridge_curtain_wall_west');
  const hWest = buildCraftAssetHandle(`${id}_ridge_curtain_wall_west`, gWest, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  allPartNodes.push(
    buildPartGroupNode('ridge_curtain_wall_west', hWest, { x: -8, y: 0, z: 0 }, {
      role: 'curtain_wall_west',
    }),
  );

  // Part 2: East Ridge Watchtower Bastion and Terraced Farmstead Annex (localOffset: { x: +8, y: 0, z: 0 })
  const gEast = buildRidgeWatchtowerAndFarmsteadEastGrid(pal);
  ctx.inspectGrid?.(gEast, 'ridge_watchtower_and_farmstead_east');
  const hEast = buildCraftAssetHandle(`${id}_ridge_watchtower_and_farmstead_east`, gEast, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  allPartNodes.push(
    buildPartGroupNode('ridge_watchtower_and_farmstead_east', hEast, { x: 8, y: 0, z: 0 }, {
      role: 'watchtower_and_farmstead_east',
    }),
  );

  const rootBounds = {
    min: { x: Infinity, y: Infinity, z: Infinity },
    max: { x: -Infinity, y: -Infinity, z: -Infinity },
  };
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let totalSolidVoxels = 0;
  let totalRawFaces = 0;

  for (const node of allPartNodes) {
    const b = node.worldBounds;
    if (b.min.x < rootBounds.min.x) rootBounds.min.x = b.min.x;
    if (b.min.y < rootBounds.min.y) rootBounds.min.y = b.min.y;
    if (b.min.z < rootBounds.min.z) rootBounds.min.z = b.min.z;
    if (b.max.x > rootBounds.max.x) rootBounds.max.x = b.max.x;
    if (b.max.y > rootBounds.max.y) rootBounds.max.y = b.max.y;
    if (b.max.z > rootBounds.max.z) rootBounds.max.z = b.max.z;

    totalVertices += node.stats.vertexCount;
    totalTriangles += node.stats.triangleCount;
    totalQuads += node.stats.quadCount;
    totalSolidVoxels += node.stats.solidVoxels;
    totalRawFaces += node.stats.rawExposedFaceCount;
  }

  const stats = Object.freeze({
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    rawExposedFaceCount: totalRawFaces,
    drawCalls: allPartNodes.reduce((sum, n) => sum + (n.buffers?.length || 0), 0),
    solidVoxels: totalSolidVoxels,
    partCount: allPartNodes.length,
    hasBakedAO: true,
    greedyCompressionRatio: totalRawFaces > 0 ? +(totalQuads / totalRawFaces).toFixed(4) : 1,
    voxelSizeMeters: VS,
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: MASTER,
    pivotOrigin: 'feet_bottom_center',
    bounds: rootBounds,
    buffers: [],
    children: allPartNodes,
    stats,
    userData: {
      assetId: id,
      kitId,
      entryId,
      craftTier: MASTER,
      hasBakedAO: true,
      dryHydraulic: false,
      hydraulicSlots,
      kineticParts,
      interactionSockets,
      megacitySpec,
      atomicSpec,
      moduleMeta,
      stats,
    },
    getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children) {
        if (ch?.name === targetName) return ch;
        if (typeof ch?.getObjectByName === 'function') {
          const hit = ch.getObjectByName(targetName);
          if (hit) return hit;
        }
      }
      return null;
    },
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      for (const ch of this.children) ch.dispose?.();
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  const parts = allPartNodes.map((node) => ({
    name: node.name,
    role: node.userData.role,
    localOffset: node.localOffset,
    bounds: node.bounds,
    worldBounds: node.worldBounds,
    stats: node.stats,
  }));

  return {
    assetId: id,
    entryId,
    kitId,
    voxelSizeMeters: VS,
    craftTier: MASTER,
    object3D,
    parts,
    bounds: rootBounds,
    stats,
    spec,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    moduleMeta,
    glassPanes: [],
    clothParts: [],
    groundOffsetY: 0,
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
    },
  };
}

export function buildVisual(ctx = {}) {
  const handle = build(entryId, ctx);
  if (ctx.scope?.onDispose) {
    const baseDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(baseDispose);
    handle.dispose = () => {
      cancel?.();
      baseDispose();
    };
  }
  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[32,14,6],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":12.8,"hz":2.4,"floorY":0,"ceiling":11.9}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
