/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_01_home_herb_drying_rack.js
 * AT2-01 Seat 10 Standalone Atomic Furnishing Module:
 * `c6_home_herb_drying_rack` - 多层草药晾干木架 (Multi-Tier Cedar Herb Drying Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: mortised cedar twin-post drying rack with splayed timber
 *     foot skids, diagonal knee braces, pitched dew-shield shingle canopy, upper twin hanging
 *     crossbars studded with brass hooks, dual perforated bamboo-weave drying sieve trays
 *     (middle tray articulated to slide), ventilated louvered rear slats, and lower divided
 *     drawer + open cubby base.
 *  2. Zero baked pickupable goods (no baked herb bundles, flower bouquets, chili strings, or
 *     apothecary jars); all botanicals and jars attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 8`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_herb_drying_rack';

const VS = 0.016;
const DIM_X = 118;
const DIM_Y = 124;
const DIM_Z = 56;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.8; // Lower drying sieve tray top at y = 50 * 0.016m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'upper_crossbar_brass_hooks',
    kind: 'swaying_herb_hooks',
    pivotMeters: [0.0, 1.6, 0.0],
    axis: 'x',
    amplitudeDeg: 6.0,
  }),
  Object.freeze({
    id: 'bamboo_sieve_tray_mid_slide',
    kind: 'sliding_bamboo_sieve',
    pivotMeters: [0.0, 1.072, 0.18],
    axis: 'z',
    travelMeters: 0.24,
  }),
  Object.freeze({
    id: 'lower_herb_drawer_left_slide',
    kind: 'sliding_wooden_drawer',
    pivotMeters: [-0.32, 0.352, 0.2],
    axis: 'z',
    travelMeters: 0.26,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '多层草药晾干木架',
  nameEn: 'Multi-Tier Cedar Herb Drying Rack',
  lore: '香杉木双柱带防露小檐的多层草药晾干架，上层双横杆嵌黄铜倒挂弯钩，中层配双层镂空竹编透气晾筛与抽拉滑轨，底层设百叶通风挡板、抽拉木格与敞口置物腔，空架静待悬晒鲜草与药材。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'brewing_artisan_workshop',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.92,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'homestead',
    'workshop',
    'herb_drying',
    'botanicals',
    'atomic_host',
    'at2_01',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    capacityKg: 18,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'bamboo_sieve_tray_mid',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.24]),
      pivot: Object.freeze([0.0, 1.072, 0.18]),
    }),
    Object.freeze({
      node: 'lower_herb_drawer_left',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.26]),
      pivot: Object.freeze([-0.32, 0.352, 0.2]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_rack_front',
      actionId: 'cure_herbs_on_rack',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.98 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_mid_sieve_tray',
      actionId: 'slide_upper_bamboo_sieve',
      part: 'bamboo_sieve_tray_mid',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.98 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_lower_drawer_left',
      actionId: 'open_herb_storage_drawer',
      part: 'lower_herb_drawer_left',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.32, y: 0.0, z: 0.98 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_lower_cubby_right',
      actionId: 'access_lower_herb_cubby',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.0, z: 0.98 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_herb_curing',
      kind: 'station',
      socket: 'sock_rack_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.0]),
      domain: 'herb_drying',
    }),
    Object.freeze({
      id: 'input_fresh_herbs',
      kind: 'input',
      socket: 'sock_rack_front',
      at: Object.freeze([0.0, 1.072, 0.0]),
      slots: 6,
      accepts: Object.freeze(['fresh_herb', 'wildflower', 'fungus', 'chili_pod']),
    }),
    Object.freeze({
      id: 'output_dried_herbs',
      kind: 'output',
      socket: 'sock_rack_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.0]),
      slots: 6,
      accepts: Object.freeze(['dried_herb', 'dried_flower', 'spice_bundle', 'dried_mushroom']),
    }),
    Object.freeze({
      id: 'display_upper_hooks',
      kind: 'display',
      socket: 'sock_rack_front',
      at: Object.freeze([0.0, 1.584, 0.0]),
      clearanceM: Object.freeze([1.32, 0.36, 0.24]),
      accepts: Object.freeze(['fresh_herb', 'dried_herb', 'wildflower', 'spice_bundle']),
    }),
    Object.freeze({
      id: 'surface_upper_sieve',
      kind: 'surface',
      socket: 'sock_mid_sieve_tray',
      node: 'bamboo_sieve_tray_mid',
      at: Object.freeze([0.0, 1.12, 0.0]),
      clearanceM: Object.freeze([1.28, 0.28, 0.36]),
      accepts: Object.freeze(['fresh_herb', 'dried_herb', 'dried_mushroom', 'apothecary_jar']),
    }),
    Object.freeze({
      id: 'surface_lower_sieve',
      kind: 'surface',
      socket: 'sock_rack_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([1.28, 0.28, 0.36]),
      accepts: Object.freeze(['fresh_herb', 'dried_herb', 'dried_mushroom', 'apothecary_jar']),
    }),
    Object.freeze({
      id: 'storage_lower_drawer',
      kind: 'storage',
      socket: 'sock_lower_drawer_left',
      node: 'lower_herb_drawer_left',
      at: Object.freeze([-0.32, 0.352, 0.0]),
      slots: 4,
      accepts: Object.freeze(['dried_herb', 'spice_bundle', 'twine', 'apothecary_jar']),
    }),
    Object.freeze({
      id: 'storage_lower_cubby',
      kind: 'storage',
      socket: 'sock_lower_cubby_right',
      at: Object.freeze([0.32, 0.256, 0.0]),
      slots: 4,
      accepts: Object.freeze(['fresh_herb', 'dried_herb', 'apothecary_jar', 'herb_basket']),
    }),
  ]),
});

function createPalette() {
  return {
    cedarDark: paint('timber', 0x523622),
    cedarWarm: paint('timber', 0x765032),
    oakHoney: paint('timber', 0x996d42),
    bambooGold: paint('timber', 0xc49f60),
    shingleDark: paint('timber', 0x452d1c),
    castIron: paint('metal', 0x353940),
    brassGold: paint('metal', 0xd6ab4a),
  };
}

function buildFrameAndCanopy(g, P) {
  // Twin splayed cedar foot skids resting flush on Y = 0 (x = 12..18 and x = 100..106, z = 8..48)
  for (const fx of [12, 100]) {
    g.box(fx, 0, 8, fx + 6, 4, 48, P.cedarDark, 'timber');
    // Cast-iron foot guards at front & rear skid tips
    g.box(fx, 0, 8, fx + 6, 2, 11, P.castIron, 'iron');
    g.box(fx, 0, 45, fx + 6, 2, 48, P.castIron, 'iron');

    // Main mortised vertical cedar posts (y = 5..109, z = 25..31)
    g.box(fx + 1, 5, 25, fx + 5, 109, 31, P.cedarWarm, 'timber');
    // Brass reinforcement collars on posts
    g.box(fx + 1, 35, 25, fx + 5, 36, 31, P.brassGold, 'brass');
    g.box(fx + 1, 86, 25, fx + 5, 87, 31, P.brassGold, 'brass');

    // Front & rear diagonal knee braces stabilizing the tall uprights
    strand(g, [[fx + 3, 4, 12], [fx + 3, 28, 26]], P.oakHoney, 1.8, 'timber');
    strand(g, [[fx + 3, 4, 44], [fx + 3, 28, 30]], P.oakHoney, 1.8, 'timber');
    // Upper canopy brackets
    strand(g, [[fx + 3, 94, 26], [fx + 3, 108, 14]], P.cedarDark, 1.5, 'timber');
    strand(g, [[fx + 3, 94, 30], [fx + 3, 108, 42]], P.cedarDark, 1.5, 'timber');
  }

  // Pitched wooden dew-shield shingle canopy (y = 108..120, x = 8..110, z = 12..44)
  g.box(10, 107, 26, 108, 110, 30, P.cedarDark, 'timber'); // ridge purlin
  for (let s = 0; s <= 10; s += 1) {
    const ry = 109 + s;
    const span = Math.max(0, 16 - Math.round(s * 1.55));
    const z0 = 28 - span;
    const z1 = 28 + span;
    const mat = s % 3 === 0 ? P.shingleDark : P.cedarDark;
    const matKey = s % 3 === 0 ? 'tile' : 'timber';
    g.box(8, ry, z0, 110, ry, Math.min(z0 + 2, 28), mat, matKey);
    g.box(8, ry, Math.max(z1 - 2, 28), 110, ry, z1, mat, matKey);
  }
  g.box(8, 119, 27, 110, 120, 29, P.oakHoney, 'endgrain'); // ridge cap beam
}

function buildUpperHangingBarsAndSieves(g, P) {
  // Upper twin drying crossbars studded with brass hooks (ZERO baked herb bundles!)
  g.box(14, 100, 27, 104, 102, 29, P.oakHoney, 'timber');
  g.box(16, 87, 27, 102, 88, 29, P.oakHoney, 'timber');
  for (let hx = 24; hx <= 94; hx += 14) {
    // Upper row brass S-hooks
    g.box(hx, 97, 28, hx, 100, 28, P.brassGold, 'brass');
    g.box(hx, 97, 29, hx, 97, 29, P.brassGold, 'brass');
    // Secondary row brass hooks
    g.box(hx + 7, 84, 28, hx + 7, 87, 28, P.brassGold, 'brass');
  }

  // Mid-tier dual perforated woven-bamboo drying sieve trays (y = 66..69 and y = 46..49)
  for (const ty of [46, 66]) {
    // Side runner rails fixed to uprights
    g.box(15, ty - 1, 15, 19, ty + 1, 41, P.cedarDark, 'timber');
    g.box(99, ty - 1, 15, 103, ty + 1, 41, P.cedarDark, 'timber');

    // Outer oak tray rim frame (x = 19..99, z = 16..40)
    g.box(19, ty, 16, 99, ty + 3, 18, P.oakHoney, 'timber');
    g.box(19, ty, 38, 99, ty + 3, 40, P.oakHoney, 'timber');
    g.box(19, ty, 16, 21, ty + 3, 40, P.oakHoney, 'timber');
    g.box(97, ty, 16, 99, ty + 3, 40, P.oakHoney, 'timber');
    // Front brass finger-pull tab on sliding sieve trays
    g.box(56, ty + 1, 41, 62, ty + 2, 41, P.brassGold, 'brass');

    // Breathable perforated bamboo lattice floor (leaves clean ventilation slots; ZERO baked herbs!)
    for (let bx = 22; bx <= 96; bx += 4) {
      g.box(bx, ty, 18, bx + 1, ty, 38, P.bambooGold, 'thatch');
    }
    for (let bz = 19; bz <= 37; bz += 4) {
      g.box(21, ty, bz, 97, ty, bz + 1, P.bambooGold, 'thatch');
    }
  }
}

function buildLowerDrawerAndVentilatedBase(g, P) {
  // Lower base cabinet deck (y = 11..32, x = 16..102, z = 14..42)
  g.box(16, 11, 14, 102, 13, 42, P.cedarDark, 'timber'); // bottom base deck
  g.box(16, 30, 14, 102, 32, 42, P.cedarWarm, 'timber'); // lower cabinet top deck
  g.box(58, 13, 14, 60, 30, 41, P.cedarDark, 'timber'); // center divider wall

  // Complete ventilated louvered rear panel (z = 14..15, y = 13..30)
  for (let ly = 14; ly <= 29; ly += 3) {
    g.box(18, ly, 14, 100, ly + 1, 15, P.cedarWarm, 'timber');
  }

  // Left half: Articulated pull-out wooden herb storage drawer (x = 19..57, y = 14..29)
  g.box(19, 14, 39, 57, 29, 42, P.oakHoney, 'timber'); // drawer front panel
  g.box(21, 16, 42, 55, 27, 42, P.cedarWarm, 'endgrain'); // recessed front molding
  g.box(35, 21, 43, 41, 23, 44, P.brassGold, 'brass'); // brass drawer pull

  // Right half: Empty open ventilated storage cubby (x = 61..99, y = 14..29; ZERO baked jars!)
  g.box(99, 13, 14, 101, 30, 42, P.cedarDark, 'timber');
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildFrameAndCanopy(g, P);
  buildUpperHangingBarsAndSieves(g, P);
  buildLowerDrawerAndVentilatedBase(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  return handle;
}
