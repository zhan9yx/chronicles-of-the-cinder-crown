/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p5d_vacuum_flask_earl_grey_milk_tea.js
 * Session 5 Phase 5 (Wave P5F06 / Seat neon02) standalone Culinary V3.2 module:
 * `c4_cw_dish_vacuum_flask_earl_grey_milk_tea` (pack_c4_culture_clockwork_grand_orrery_foundry).
 *
 * Sculpted Double-Walled Brass Vacuum-Flask Bergamot Earl Grey Milk Tea
 * (`双层黄铜保温瓶佛手柑伯爵奶茶` / `Double-Walled Brass Vacuum-Flask Bergamot Earl Grey Milk Tea`):
 * - Walnut observatory coaster tray with inlaid brass corner bolts grounded strictly
 *   flush at y = 0 (`timber`, `brass`).
 * - Tall double-walled burnished brass vacuum flask wrapped in a stitched cognac
 *   saddle-leather thermal grip sleeve with twin brass cinch straps, miniature ivory
 *   temperature dial on the shoulder, threaded pouring neck, and brass-capped cork
 *   stopper (`brass`, `fur`, `plaster`, `glaze`).
 * - Dry hollow unscrewed red-copper cup lid with folding brass handle (zero static
 *   baked drink fill or floating steam wisps, `dryShellOnly: true`).
 * - Accompanied on the tray by a small porcelain rest holding fresh bergamot slices,
 *   raw sugar cubes, and a brass stirring teaspoon.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c4_cw_dish_vacuum_flask_earl_grey_milk_tea';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_clockwork_grand_orrery_foundry';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 44;
const GRID_D = 44;

const FLASK_X = 20;
const FLASK_Z = 21;
const CUP_X = 43;
const CUP_Z = 19;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '双层黄铜保温瓶佛手柑伯爵奶茶',
  nameEn: 'Double-Walled Brass Vacuum-Flask Bergamot Earl Grey Milk Tea',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  dryShellOnly: true,
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'vacuum_flask_chamber',
      capacityLiters: 0.75,
      initialVolumeLiters: 0,
      initialFluidMass: 0,
      initialMass: 0,
    }),
    Object.freeze({
      id: 'copper_cup_lid',
      capacityLiters: 0.25,
      initialVolumeLiters: 0,
      initialFluidMass: 0,
      initialMass: 0,
    }),
  ]),
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.090 }),
  serving: Object.freeze({ portions: 2, style: 'brass_vacuum_flask_tea_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['vacuum_flask', 'earl_grey', 'milk_tea', 'brass', 'clockwork', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.24, 0.19]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.24, 0.19]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Stamps the walnut observatory coaster tray grounded strictly flush at gy = 0,
 * edged with brass corner bolts and subtle astrolabe-line wood inlay.
 */
function buildObservatoryTray(g, pal) {
  const minX = 5;
  const maxX = 56;
  const minZ = 6;
  const maxZ = 37;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 5 && z < minZ + 5 ? Math.hypot(minX + 5 - x, minZ + 5 - z) : 0) ||
          (x > maxX - 5 && z < minZ + 5 ? Math.hypot(x - (maxX - 5), minZ + 5 - z) : 0) ||
          (x < minX + 5 && z > maxZ - 5 ? Math.hypot(minX + 5 - x, z - (maxZ - 5)) : 0) ||
          (x > maxX - 5 && z > maxZ - 5 ? Math.hypot(x - (maxX - 5), z - (maxZ - 5)) : 0);
        if (cornerDist > 5.0 - inset * 0.5) continue;

        const isCornerBolt =
          y === 2 &&
          ((x === minX + 3 || x === maxX - 3) && (z === minZ + 3 || z === maxZ - 3));
        if (isCornerBolt) {
          setSafe(g, x, y, z, pal.brassBright(x, y, z), 'brass');
          continue;
        }

        const isBrassTrim =
          y === 2 &&
          ((x === minX + 1 || x === maxX - 1) && z >= minZ + 4 && z <= maxZ - 4 ||
           (z === minZ + 1 || z === maxZ - 1) && x >= minX + 4 && x <= maxX - 4);
        if (isBrassTrim) {
          setSafe(g, x, y, z, pal.brassAged(x, y, z), 'brass');
          continue;
        }

        const isBorder = x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 4.1;
        const col = y === 0 || isBorder
          ? pal.walnutDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.62 ? pal.walnutWarm(x, y, z) : pal.walnutBase(x, y, z));
        setSafe(g, x, y, z, col, 'timber');
      }
    }
  }
}

/**
 * Outer radius profile of the double-walled brass vacuum flask (gy = 3..37).
 */
function flaskRadiusAt(y) {
  if (y <= 5) return 8.4; // heavy brass foot
  if (y <= 29) return 7.9; // cylindrical vacuum wall
  if (y <= 33) {
    const t = (y - 29) / 4;
    return 7.9 - t * 3.1; // domed brass shoulder tapering to 4.8
  }
  return 4.8; // threaded pouring neck (y = 34..37)
}

/**
 * Sculpts the double-walled brass vacuum flask with stitched cognac saddle-leather
 * sleeve, brass cinch straps, miniature shoulder temperature dial, and cork stopper.
 * Interior vacuum chamber is left hollow (`dryShellOnly: true`).
 */
function buildBrassVacuumFlask(g, pal) {
  for (let y = 3; y <= 37; y += 1) {
    const rBase = flaskRadiusAt(y);
    const isLeatherZone = y >= 10 && y <= 25;
    const isStrap = y === 12 || y === 23;
    const isCopperRing = y === 6 || y === 9 || y === 26 || y === 30 || y === 35;
    const rOut = isLeatherZone ? rBase + 0.55 : (isCopperRing ? rBase + 0.35 : rBase);
    const rIn = y <= 5 ? -1 : Math.max(0, rBase - 1.8);
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = FLASK_X + dx;
        const z = FLASK_Z + dz;

        if (r >= rIn) {
          const ang = Math.atan2(dz, dx);
          if (isLeatherZone && r >= rBase - 0.35) {
            if (isStrap) {
              const isBuckle = dx > 6 && Math.abs(dz) <= 1;
              const col = isBuckle ? pal.brassBright(x, y, z) : pal.copperWarm(x, y, z);
              setSafe(g, x, y, z, col, 'brass');
            } else {
              // Stitched cognac saddle-leather thermal grip sleeve
              const isSeam = Math.abs(dx - rOut) < 1.2 && Math.abs(dz) <= 1;
              const isStitch = isSeam && (y & 1) === 0;
              if (isStitch) {
                setSafe(g, x, y, z, pal.brassBright(x, y, z), 'brass');
              } else {
                const isTooling = (y === 11 || y === 24) && Math.abs(Math.sin(ang * 12)) > 0.3;
                const col = isTooling
                  ? pal.leatherDark(x, y, z)
                  : (hash3(x, y, z) > 0.65 ? pal.leatherLight(x, y, z) : pal.leatherBase(x, y, z));
                setSafe(g, x, y, z, col, 'fur');
              }
            }
          } else if (isCopperRing) {
            const col = y === 35 ? pal.copperBright(x, y, z) : pal.copperWarm(x, y, z);
            setSafe(g, x, y, z, col, 'brass');
          } else {
            // Double-walled burnished brass body & knurled foot/neck
            const isKnurl = (y === 4 || y === 36) && (((Math.round(ang * 8)) & 1) === 0);
            const col = isKnurl || y === 29
              ? pal.brassBright(x, y, z)
              : (y <= 5 || y === 34 ? pal.brassDark(x, y, z) : pal.brassAged(x, y, z));
            setSafe(g, x, y, z, col, 'brass');
          }
        }
      }
    }
  }

  // Miniature brass-bezel observatory temperature dial mounted on front +Z collar (gy = 26..29)
  const dialZ = FLASK_Z + 8;
  for (let dy = 0; dy <= 3; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const y = 26 + dy;
      const x = FLASK_X + dx;
      const isCenter = Math.abs(dx) <= 1 && (dy === 1 || dy === 2);
      if (isCenter) {
        const isNeedle = dx === 0 && dy === 2;
        setSafe(g, x, y, dialZ + 1, isNeedle ? pal.copperDark(x, y, dialZ + 1) : pal.dialIvory(x, y, dialZ + 1), isNeedle ? 'brass' : 'glaze');
      } else if (Math.abs(dx) + Math.abs(dy - 1.5) <= 3.1) {
        setSafe(g, x, y, dialZ + 1, pal.brassBright(x, y, dialZ + 1), 'brass');
      }
    }
  }

  // Brass-capped tapered cork thermal stopper seated in the neck (gy = 36..39)
  for (let y = 36; y <= 39; y += 1) {
    const rStop = y <= 37 ? 3.2 : (y === 38 ? 3.8 : 3.2);
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > rStop) continue;
        const x = FLASK_X + dx;
        const z = FLASK_Z + dz;
        if (y <= 37) {
          setSafe(g, x, y, z, pal.corkBase(x, y, z), 'plaster');
        } else {
          setSafe(g, x, y, z, y === 39 ? pal.brassBright(x, y, z) : pal.copperWarm(x, y, z), 'brass');
        }
      }
    }
  }
}

/**
 * Sculpts the dry hollow unscrewed red-copper cup lid with folding brass handle.
 * Static drink fill, floating zest, and steam wisps removed (`dryShellOnly: true`).
 */
function buildRedCopperTeaCup(g, pal) {
  // 1. Red-copper cup walls with brass knurled band & lip (gy = 3..16)
  for (let y = 3; y <= 16; y += 1) {
    const rOut = y === 3 ? 6.4 : (y <= 5 ? 6.8 : 7.0 + ((y - 5) / 11) * 0.5);
    const rIn = y <= 4 ? -1 : rOut - 1.35;
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = CUP_X + dx;
        const z = CUP_Z + dz;

        if (r >= rIn) {
          let col;
          if (y === 5 || y === 16) {
            col = pal.brassBright(x, y, z);
          } else if (y <= 4) {
            col = pal.copperDark(x, y, z);
          } else {
            col = hash3(x, y, z) > 0.65 ? pal.copperBright(x, y, z) : pal.copperWarm(x, y, z);
          }
          setSafe(g, x, y, z, col, 'brass');
        }
      }
    }
  }

  // 2. Folding brass cup-lid handle loop on +X side (gy = 6..14)
  for (let y = 6; y <= 14; y += 1) {
    const t = (y - 6) / 8;
    const ext = Math.round(Math.sin(t * Math.PI) * 3.6);
    const hx = CUP_X + 7 + ext;
    const startX = (y === 6 || y === 14) ? CUP_X + 7 : hx;
    for (let x = startX; x <= hx; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dz) === 1 && y > 7 && y < 13) continue;
        setSafe(g, x, y, CUP_Z + dz, pal.brassBright(x, y, CUP_Z + dz), 'brass');
      }
    }
  }
}

/**
 * Sculpts the small ivory porcelain rest holding a fresh bergamot citrus half-slice,
 * two raw cane-sugar cubes, and a brass stirring teaspoon on the front-right tray.
 */
function buildBergamotAndTeaAccents(g, pal) {
  const dx0 = 42;
  const dz0 = 31;

  // 1. Small ivory-glazed porcelain rest dish (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rOut = y === 3 ? 4.4 : 5.0;
    const rIn = y === 3 ? -1 : 3.7;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = dx0 + dx;
        const z = dz0 + dz;
        setSafe(g, x, y, z, y === 4 ? pal.dialIvory(x, y, z) : pal.porcelainShade(x, y, z), 'glaze');
      }
    }
  }

  // 2. Fresh bergamot citrus wedge perched on the dish (gy = 4..7)
  for (let dx = -3; dx <= 2; dx += 1) {
    for (let dy = 0; dy <= 3; dy += 1) {
      const arc = Math.hypot(dx / 3.1, dy / 3.1);
      if (arc > 1.02) continue;
      for (let dz = -1; dz <= 0; dz += 1) {
        const x = dx0 - 1 + dx;
        const y = 4 + dy;
        const z = dz0 + dz;
        if (arc > 0.78 || dy === 0) {
          setSafe(g, x, y, z, pal.bergamotRind(x, y, z), 'foliage');
        } else {
          setSafe(g, x, y, z, pal.bergamotPulp(x, y, z), 'glaze');
        }
      }
    }
  }

  // 3. Two raw cane-sugar cubes beside the bergamot slice (gy = 4..5)
  const cubes = [[dx0 + 2, dz0 + 1], [dx0 + 1, dz0 + 3]];
  for (const [cx, cz] of cubes) {
    for (let y = 4; y <= 5; y += 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          setSafe(g, cx + dx, y, cz + dz, pal.sugarRaw(cx + dx, y, cz + dz), 'plaster');
        }
      }
    }
  }

  // 4. Miniature brass stirring teaspoon resting diagonally on the tray (gy = 3)
  for (let s = 0; s <= 11; s += 1) {
    const sx = 31 + Math.round(s * 0.45);
    const sz = 25 + Math.round(s * 0.85);
    setSafe(g, sx, 3, sz, pal.brassBright(sx, 3, sz), 'brass');
    if (s <= 2) {
      // Spoon bowl
      setSafe(g, sx - 1, 3, sz, pal.brassAged(sx - 1, 3, sz), 'brass');
      setSafe(g, sx + 1, 3, sz, pal.brassAged(sx + 1, 3, sz), 'brass');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);

  const pal = {
    walnutBase: paint('timber', 0x4f321f),
    walnutWarm: paint('timber', 0x69432b),
    walnutDark: paint('timber', 0x301d11),

    brassBright: paint('metal', 0xe0b248),
    brassAged: paint('metal', 0xb3832b),
    brassDark: paint('metal', 0x735118),

    copperBright: paint('metal', 0xd67442),
    copperWarm: paint('metal', 0xa84e24),
    copperDark: paint('metal', 0x6e2e12),

    leatherBase: paint('fur', 0x7a3d1c),
    leatherLight: paint('fur', 0x995229),
    leatherDark: paint('fur', 0x47210c),
    corkBase: paint('plaster', 0xb88f5c),

    dialIvory: paint('glaze', 0xf5efe2),
    porcelainShade: paint('glaze', 0xd9cfc0),

    bergamotRind: paint('plaster', 0x6d9924),
    bergamotPulp: paint('glaze', 0xd6e04c),
    sugarRaw: paint('plaster', 0xe8d5b0),
  };

  // 1. Walnut observatory coaster tray grounded flush at gy = 0
  buildObservatoryTray(g, pal);

  // 2. Double-walled brass vacuum flask with stitched saddle-leather grip sleeve
  buildBrassVacuumFlask(g, pal);

  // 3. Dry hollow unscrewed red-copper cup lid
  buildRedCopperTeaCup(g, pal);

  // 4. Porcelain rest dish with bergamot wedge, raw sugar cubes & brass teaspoon
  buildBergamotAndTeaAccents(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.096 }),
  max: Object.freeze({ x: 0.156, y: 0.24, z: 0.096 }),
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
  name: '双层黄铜保温瓶佛手柑伯爵奶茶',
  nameEn: 'Double-Walled Brass Vacuum-Flask Bergamot Earl Grey Milk Tea',
  lore: '考工学者夜间登顶观星台必备的抽真空双层黄铜保温瓶，外缠防冻鞍革握套并嵌温标表盘，旋开红铜杯盖即可饮用掺入鲜牛乳与南洋佛手柑油的热伯爵红茶。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'vacuum_flask', 'earl_grey', 'milk_tea', 'clockwork']),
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
    sharedMaterialKeys: Object.freeze(['brass', 'timber', 'fur', 'plaster', 'glaze', 'foliage']),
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
