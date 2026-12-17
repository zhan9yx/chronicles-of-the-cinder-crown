/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/p5d_citrus_marinated_tuna_giant_shell.js
 * Session 5 Phase 5 - Wave P5F09 (Giant-Clam Platter Citrus and Coconut-Cream Marinated Yellowfin Tuna).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c4_pi_dish_citrus_marinated_tuna_giant_shell`
 * (`pack_c4_culture_pelagic_coral_sanctuary_regatta`):
 * - Low sculpted coastal silver ring-cradle stand grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1 (`metallic_forged`).
 * - Lustrous pearlescent-white giant-clam (`Tridacna`) shell platter with
 *   seven bold radial fan flutes, scalloped wave rim, tapered hinge heel, and
 *   a creamy pool of virgin coconut cream (`glazed_ceramic`).
 * - Plump diced cubes of ruby-crimson yellowfin tuna cured in fresh island
 *   lime juice, garnished with lime wheels, red chili-shallot rings, emerald
 *   translucent sea-grape clusters (`translucent_crystal`), and a slender
 *   carved bone-and-silver tasting fork resting along the shell rim.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_pi_dish_citrus_marinated_tuna_giant_shell';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_pelagic_coral_sanctuary_regatta';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 66;
const GRID_H = 30;
const GRID_D = 58;
const CX = 33;
const CZ = 29;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '砗磲白贝盘青柠椰浆生腌金枪鱼',
  nameEn: 'Giant-Clam Platter Citrus and Coconut-Cream Marinated Yellowfin Tuna',
  category: 'dish_tableware',
  subCategory: 'culinary_pelagic_ceviche',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled_raw_cured', foodSurfaceY: 0.074 }),
  serving: Object.freeze({ portions: 2, style: 'giant_clam_shell_ceviche' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tuna', 'ceviche', 'giant_clam', 'coconut_cream', 'sea_grapes', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.12, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.12, 0.30]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the low coastal silver cradle ring grounded strictly flush at
 * gy = 0..2 across both LOD0 and LOD1 to stabilize the giant clam shell.
 */
function buildSilverCradleStand(g, pal) {
  for (let dx = -16; dx <= 16; dx++) {
    for (let dz = -14; dz <= 14; dz++) {
      const r = Math.hypot(dx / 15.0, dz / 12.8);
      if (r > 1.0 || r < 0.72) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      g.set(x, 0, z, pal.silverDark, 'metallic_forged');
      g.set(x, 1, z, r > 0.88 ? pal.silverBright : pal.silverMid, 'metallic_forged');
      if (r >= 0.80 && r <= 0.94) {
        g.set(x, 2, z, (dx + dz) % 2 === 0 ? pal.silverBright : pal.silverMid, 'metallic_forged');
      }
    }
  }
}

/**
 * 2. Sculpts the pearlescent-white fluted giant-clam (`Tridacna`) shell platter
 * with seven bold radial fan ribs, undulating scalloped front rim (+Z), tapered
 * umbo hinge heel (-Z), and a rich pool of virgin coconut cream inside the basin.
 */
function buildGiantClamShellAndCoconutCream(g, pal) {
  // Hinge center near back (-Z) so the fan radiates forward (+Z) and laterally (+/-X)
  const hingeZ = CZ - 16;

  for (let dx = -27; dx <= 27; dx++) {
    for (let dz = -22; dz <= 22; dz++) {
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 2, z)) continue;

      const relZ = z - hingeZ;
      if (relZ < 0) continue;

      const fanAngle = Math.atan2(dx, Math.max(1, relZ)); // -PI/2 .. +PI/2
      const fanRad = Math.hypot(dx, relZ);

      // Broad fan angular span narrowing near the hinge
      const maxAngle = 1.28;
      if (Math.abs(fanAngle) > maxAngle) continue;

      // 7 bold radial flutes across the giant clam fan
      const fluteWave = Math.cos(fanAngle * 7.2);
      const maxFanR = 36.5 * Math.cos(fanAngle * 0.52) + fluteWave * 2.2;
      if (fanRad > maxFanR) continue;

      // Normalized radial position from hinge (0) to scalloped rim (1)
      const u = fanRad / Math.max(1, maxFanR);
      // Basin floor curves smoothly upward from gy = 3..4 in center to gy = 9..12 at the scalloped rim
      const bowlLift = Math.pow(Math.max(0, u - 0.18) / 0.82, 1.85) * 6.5;
      const rimWave = fluteWave * (1.35 * Math.pow(u, 1.4));
      const baseY = Math.round(3.0 + bowlLift + rimWave);
      const thick = u > 0.84 ? 2 : 2;

      for (let dy = 0; dy < thick; dy++) {
        const y = baseY + dy;
        if (y < 2 || !inBounds(x, y, z)) continue;

        const isOuterRib = fluteWave > 0.35;
        const isRim = u >= 0.88;
        let col = pal.shellPearl;
        if (dy === 0 && u < 0.85) {
          col = isOuterRib ? pal.shellIvory : pal.shellShade;
        } else if (isRim) {
          col = isOuterRib ? pal.shellBright : pal.shellWarmRim;
        } else {
          col = isOuterRib ? pal.shellBright : ((x + z) % 3 === 0 ? pal.shellBlush : pal.shellPearl);
        }
        g.set(x, y, z, col, 'glazed_ceramic');
      }

      // Rich creamy white virgin coconut-cream pool resting inside the clam basin (gy = 5..6)
      if (u >= 0.24 && u <= 0.78 && Math.abs(fanAngle) <= 0.98 && baseY + thick <= 6) {
        for (let py = baseY + thick; py <= 6; py++) {
          if (!inBounds(x, py, z)) continue;
          const hash = ((x * 23 + z * 19) >>> 0) % 9;
          const col = py === 6
            ? (hash <= 2 ? pal.cocoHighlight : pal.cocoCream)
            : pal.cocoWarm;
          g.set(x, py, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * 3. Places generous diced cubes of ruby-crimson lime-cured yellowfin tuna,
 * fresh lime slices, red chili-shallot rings, and emerald translucent sea-grape
 * clusters across the coconut-cream basin.
 */
function buildTunaCevicheAndGarnishes(g, pal) {
  // 14 plump diced cubes of ruby-crimson yellowfin tuna akami piled cleanly in the center
  const cubes = [
    { x: CX - 7, y: 7, z: CZ - 2, s: 3 },
    { x: CX - 2, y: 7, z: CZ - 4, s: 3 },
    { x: CX + 4, y: 7, z: CZ - 3, s: 3 },
    { x: CX - 9, y: 7, z: CZ + 3, s: 3 },
    { x: CX - 4, y: 7, z: CZ + 3, s: 3 },
    { x: CX + 2, y: 7, z: CZ + 2, s: 3 },
    { x: CX + 8, y: 7, z: CZ + 2, s: 3 },
    { x: CX - 1, y: 7, z: CZ + 7, s: 3 },
    { x: CX + 5, y: 7, z: CZ + 6, s: 3 },
    // Second upper tier of cubes for appetizing mounded height
    { x: CX - 4, y: 10, z: CZ, s: 3 },
    { x: CX + 1, y: 10, z: CZ - 1, s: 3 },
    { x: CX - 1, y: 10, z: CZ + 4, s: 3 },
    { x: CX + 4, y: 10, z: CZ + 3, s: 2 },
    { x: CX - 1, y: 12, z: CZ + 1, s: 2 },
  ];

  for (let idx = 0; idx < cubes.length; idx++) {
    const c = cubes[idx];
    for (let dx = 0; dx < c.s; dx++) {
      for (let dy = 0; dy < c.s; dy++) {
        for (let dz = 0; dz < c.s; dz++) {
          const x = c.x + dx;
          const y = c.y + dy;
          const z = c.z + dz;
          if (!inBounds(x, y, z)) continue;

          const isEdge = dx === 0 || dz === 0 || dy === c.s - 1;
          const hash = ((x * 17 + y * 29 + z * 13 + idx * 7) >>> 0) % 11;
          if (isEdge && hash <= 2) {
            // Citrus-cured pale-pink outer rim of the marinated tuna cube
            g.set(x, y, z, pal.tunaCuredRim, 'matte_organic');
          } else if (dy === c.s - 1 && hash >= 9) {
            // Glossy coconut-lime sheen highlight on top edge
            g.set(x, y, z, pal.tunaGlaze, 'glazed_ceramic');
          } else {
            const col = hash <= 4 ? pal.tunaRuby : (hash <= 7 ? pal.tunaDeep : pal.tunaCrimson);
            g.set(x, y, z, col, 'matte_organic');
          }
        }
      }
    }
  }

  // Translucent emerald sea-grape clusters (`Caulerpa lentillifera`) draped across the flanks
  const grapeClusters = [
    [CX + 9, 8, CZ - 2],
    [CX + 11, 8, CZ + 1],
    [CX + 7, 10, CZ + 4],
    [CX - 10, 8, CZ - 1],
    [CX - 8, 9, CZ + 5],
    [CX + 2, 12, CZ - 1],
    [CX - 3, 12, CZ + 3],
  ];
  for (const [gx, gy, gz] of grapeClusters) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = 0; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          const d = Math.hypot(dx, dy * 1.1, dz);
          if (d > 2.2) continue;
          // Clustered berry-bead silhouette
          if ((Math.abs(dx) + Math.abs(dy) + Math.abs(dz)) % 2 === 1 && d > 1.3) continue;
          const x = gx + dx;
          const y = gy + dy;
          const z = gz + dz;
          if (!inBounds(x, y, z)) continue;
          const col = dy >= 1 ? pal.seaGrapeBright : pal.seaGrapeDeep;
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Two fresh island lime half-wheels tucked along the back-left shell rim
  const limes = [
    { cx: CX - 13, cy: 9, cz: CZ - 5 },
    { cx: CX - 7, cy: 9, cz: CZ - 8 },
  ];
  for (const lm of limes) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > 3.3) continue;
        const x = lm.cx + dx;
        const z = lm.cz + dz;
        if (!inBounds(x, lm.cy, z)) continue;
        if (r >= 2.6) {
          g.set(x, lm.cy, z, pal.limeRind, 'matte_organic');
        } else if (r >= 2.0 || (dx === 0 && dz === 0)) {
          g.set(x, lm.cy, z, pal.limePith, 'matte_organic');
        } else {
          g.set(x, lm.cy, z, pal.limePulp, 'translucent_crystal');
        }
      }
    }
  }

  // Bright red island chili & pink shallot garnish flecks atop the tuna mound
  const garnishes = [
    [CX - 2, 13, CZ + 1, pal.chiliRed],
    [CX + 1, 13, CZ + 2, pal.shallotPink],
    [CX - 5, 11, CZ + 1, pal.chiliRed],
    [CX + 3, 11, CZ + 1, pal.shallotPink],
    [CX, 10, CZ + 7, pal.chiliRed],
  ];
  for (const [gx0, gy0, gz0, col] of garnishes) {
    if (inBounds(gx0, gy0, gz0)) g.set(gx0, gy0, gz0, col, 'matte_organic');
    if (inBounds(gx0 + 1, gy0, gz0)) g.set(gx0 + 1, gy0, gz0, col, 'matte_organic');
  }
}

/**
 * 4. Places a slender carved pearl-bone and coastal-silver tasting fork resting
 * diagonally along the right scalloped lip of the giant clam shell.
 */
function buildBoneSilverFork(g, pal) {
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const x = Math.round(CX + 15 + t * 5.5);
    const z = Math.round(CZ - 8 + t * 18.0);
    const y = Math.round(9.0 + Math.sin(t * Math.PI) * 1.6);
    if (!inBounds(x, y, z)) continue;

    if (i <= 7) {
      // Carved ivory pearl-bone handle
      g.set(x, y, z, i % 2 === 0 ? pal.boneIvory : pal.boneShade, 'matte_organic');
      if (inBounds(x + 1, y, z)) g.set(x + 1, y, z, pal.boneIvory, 'matte_organic');
    } else if (i <= 13) {
      // Coastal silver ferrule collar & slender stem
      g.set(x, y, z, pal.silverBright, 'metallic_forged');
      if (i === 8 && inBounds(x + 1, y, z)) g.set(x + 1, y, z, pal.silverMid, 'metallic_forged');
    } else {
      // Twin slender silver ceviche tasting tines
      g.set(x - 1, y, z, pal.silverBright, 'metallic_forged');
      g.set(x + 1, y, z, pal.silverBright, 'metallic_forged');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, ...rest) => rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, ...rest);

  const pal = {
    // Coastal silver cradle stand & fork fittings
    silverDark: paint('metal', 0x768290),
    silverMid: paint('metal', 0xaab6c4),
    silverBright: paint('metal', 0xd6e2ee),
    // Pearlescent giant-clam shell platter
    shellShade: paint('glaze', 0xd4cfc4),
    shellIvory: paint('glaze', 0xe6e2d8),
    shellPearl: paint('glaze', 0xf0ede6),
    shellBright: paint('glaze', 0xfaf8f2),
    shellBlush: paint('glaze', 0xf2e4df),
    shellWarmRim: paint('glaze', 0xdfd6c5),
    // Virgin coconut-cream pool
    cocoWarm: paint('glaze', 0xefe9d8),
    cocoCream: paint('glaze', 0xf7f3e8),
    cocoHighlight: paint('glaze', 0xfffdf8),
    // Lime-cured yellowfin tuna akami cubes
    tunaDeep: paint('timber', 0x8f1e26),
    tunaRuby: paint('timber', 0xba2b34),
    tunaCrimson: paint('timber', 0xd23f44),
    tunaCuredRim: paint('plaster', 0xe29692),
    tunaGlaze: paint('glaze', 0xc9383e),
    // Translucent emerald sea-grapes & island lime
    seaGrapeDeep: paint('glaze', 0x2f8a4c),
    seaGrapeBright: paint('glaze', 0x52c46c),
    limeRind: paint('silk', 0x2a6b2e),
    limePith: paint('plaster', 0xe8edc8),
    limePulp: paint('glaze', 0xa2d948),
    // Chili, shallot & carved bone fork handle
    chiliRed: paint('silk', 0xdc2a1e),
    shallotPink: paint('plaster', 0xd47896),
    boneIvory: paint('ashlar', 0xece3d0),
    boneShade: paint('ashlar', 0xd2c4aa),
  };

  // 1. Coastal silver cradle ring grounded strictly at gy = 0..2
  buildSilverCradleStand(g, pal);

  // 2. Pearlescent fluted giant-clam shell platter & virgin coconut-cream pool
  buildGiantClamShellAndCoconutCream(g, pal);

  // 3. Diced lime-cured yellowfin tuna, emerald sea-grapes, lime slices & chili
  buildTunaCevicheAndGarnishes(g, pal);

  // 4. Slender pearl-bone and silver tasting fork along the right shell rim
  buildBoneSilverFork(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.175, y: 0, z: -0.150 }),
  max: Object.freeze({ x: 0.175, y: 0.115, z: 0.150 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '砗磲白贝盘青柠椰浆生腌金枪鱼',
  nameEn: 'Giant-Clam Platter Citrus and Coconut-Cream Marinated Yellowfin Tuna',
  lore: '竞舟夺魁后的清凉海味头盘。盛于洁白扇棱砗磲贝盘之内，将刚出水放血的深海黄鳍金枪鱼赤身切作方丁，以鲜榨海岛青柠汁冷熟锁鲜，拌入浓醇初榨椰浆与脆爽海葡萄。',
  category: 'dish_tableware',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tuna', 'ceviche', 'giant_clam', 'pelagic_regatta']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'glazed_ceramic', 'matte_organic', 'translucent_crystal']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
