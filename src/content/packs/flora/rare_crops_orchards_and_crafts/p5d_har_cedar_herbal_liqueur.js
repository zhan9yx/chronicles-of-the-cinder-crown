/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5d_har_cedar_herbal_liqueur.js
 * Session 5 Phase 5 (Wave P5F11 / Seat neon02) standalone Culinary V3.2 module:
 * `c9_har_cedar_herbal_liqueur` (pack_c9_rare_crops_orchards_and_crafts).
 *
 * Sculpted Alpine Cedar Botanical Liqueur Set (`雪松草本酒` / `Alpine Cedar Botanical Liqueur`):
 * - Dark alpine cedarwood apothecary coaster tray with inlaid brass corner pins
 *   grounded strictly flush at y = 0 (`matte_voxel`, `metallic_forged`).
 * - Thick-walled deep forest-green square glass apothecary bottle (`translucent_crystal`)
 *   with beveled corners, parchment front label framed in gold foil with a cedar emblem
 *   (`glazed_ceramic`, `metallic_forged`), brass neck collar, and wax-dipped cork stopper.
 * - Twin crystal tulip digestif glasses half-filled with luminous emerald-amber
 *   botanical liqueur (`translucent_crystal`).
 * - Garnished on the tray with a feathery alpine cedar sprig and a tied bundle of
 *   dried mountain herbs (`matte_voxel`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c9_har_cedar_herbal_liqueur';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_crops_orchards_and_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 44;
const GRID_D = 44;

const BOTTLE_X = 19;
const BOTTLE_Z = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '雪松草本酒',
  nameEn: 'Alpine Cedar Botanical Liqueur',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 2, style: 'apothecary_bottle_tulip_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['liqueur', 'cedar', 'botanical', 'apothecary_bottle', 'tulip_glass', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.25, 0.20]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.25, 0.20]),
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
 * Stamps the dark alpine cedarwood apothecary coaster tray grounded strictly
 * flush at gy = 0 with subtle inlaid brass corner pins.
 */
function buildCedarCoasterTray(g, pal) {
  const minX = 5;
  const maxX = 56;
  const minZ = 6;
  const maxZ = 37;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 4 && z < minZ + 4 ? Math.hypot(minX + 4 - x, minZ + 4 - z) : 0) ||
          (x > maxX - 4 && z < minZ + 4 ? Math.hypot(x - (maxX - 4), minZ + 4 - z) : 0) ||
          (x < minX + 4 && z > maxZ - 4 ? Math.hypot(minX + 4 - x, z - (maxZ - 4)) : 0) ||
          (x > maxX - 4 && z > maxZ - 4 ? Math.hypot(x - (maxX - 4), z - (maxZ - 4)) : 0);
        if (cornerDist > 4.2 - inset * 0.4) continue;

        const isBrassPin =
          y === 2 &&
          ((x === minX + 2 || x === maxX - 2) && (z === minZ + 2 || z === maxZ - 2));
        if (isBrassPin) {
          setSafe(g, x, y, z, pal.goldBright(x, y, z), 'metallic_forged');
          continue;
        }

        const isBorder = x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 3.4;
        const isSeam = y === 2 && (z === 16 || z === 27);
        const col = y === 0 || isBorder || isSeam
          ? pal.cedarDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.62 ? pal.cedarWarm(x, y, z) : pal.cedarBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the thick-walled deep forest-green square glass apothecary bottle,
 * embossed parchment & gold-foil front label, brass neck collar, and cork stopper.
 */
function buildEmeraldSquareBottle(g, pal) {
  // 1. Thick-walled beveled square dark-green glass body (gy = 3..29)
  const halfW = 7;
  for (let y = 3; y <= 29; y += 1) {
    const isFoot = y <= 4;
    const isShoulder = y >= 27;
    const hw = isShoulder ? halfW - (y - 26) * 0.9 : halfW;
    const span = Math.ceil(hw) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        // Chamfered square apothecary silhouette
        if (ax > hw || az > hw || ax + az > hw * 1.72) continue;

        const x = BOTTLE_X + dx;
        const z = BOTTLE_Z + dz;
        const isWall = isFoot || ax >= hw - 1.2 || az >= hw - 1.2 || ax + az >= hw * 1.72 - 1.3;

        if (isWall) {
          const isBevelEdge = ax + az >= hw * 1.72 - 1.5;
          const col = isFoot
            ? pal.glassDeep(x, y, z)
            : (isBevelEdge ? pal.glassHighlight(x, y, z) : pal.glassEmerald(x, y, z));
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else if (y <= 24) {
          // Luminous emerald-amber botanical liqueur inside
          const col = y >= 23 ? pal.liqueurBright(x, y, z) : pal.liqueurAmber(x, y, z);
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Embossed parchment & gold-foil front apothecary label on +Z face (gy = 10..22)
  const lz = BOTTLE_Z + halfW + 1;
  for (let y = 10; y <= 22; y += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const x = BOTTLE_X + dx;
      const isGoldFrame = y === 10 || y === 22 || Math.abs(dx) === 4;
      const isCedarEmblem =
        (dx === 0 && y >= 13 && y <= 19) ||
        (Math.abs(dx) === 1 && (y === 14 || y === 16 || y === 18)) ||
        (Math.abs(dx) === 2 && (y === 14 || y === 16));
      if (isGoldFrame || isCedarEmblem) {
        setSafe(g, x, y, lz, isGoldFrame ? pal.goldBright(x, y, lz) : pal.goldAged(x, y, lz), 'metallic_forged');
      } else {
        setSafe(g, x, y, lz, pal.labelParchment(x, y, lz), 'glazed_ceramic');
      }
    }
  }

  // 3. Cylindrical tapered neck, brass collar & emerald-wax-dipped cork stopper (gy = 30..41)
  for (let y = 30; y <= 37; y += 1) {
    const rOut = y <= 31 ? 4.4 - (y - 30) * 0.7 : (y === 37 ? 3.5 : 3.0);
    const rIn = rOut - 1.15;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = BOTTLE_X + dx;
        const z = BOTTLE_Z + dz;
        if (y === 34 || y === 35) {
          setSafe(g, x, y, z, y === 35 ? pal.goldBright(x, y, z) : pal.goldAged(x, y, z), 'metallic_forged');
        } else {
          setSafe(g, x, y, z, pal.glassEmerald(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // Natural cork stopper & glossy emerald wax top cap (gy = 36..41)
  for (let y = 36; y <= 41; y += 1) {
    const rCork = y <= 38 ? 2.1 : (y === 39 ? 2.8 : 3.2);
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > rCork) continue;
        const x = BOTTLE_X + dx;
        const z = BOTTLE_Z + dz;
        if (y >= 40) {
          setSafe(g, x, y, z, y === 41 ? pal.waxBright(x, y, z) : pal.waxSeal(x, y, z), 'glazed_ceramic');
        } else {
          setSafe(g, x, y, z, pal.corkWood(x, y, z), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Sculpts a single stemmed crystal tulip digestif glass half-filled with luminous
 * chartreuse-amber cedar herbal liqueur.
 */
function buildTulipDigestifGlass(g, pal, gx, gz) {
  // 1. Round crystal foot (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rFoot = y === 3 ? 4.2 : 2.6;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) > rFoot) continue;
        setSafe(g, gx + dx, y, gz + dz, pal.crystalClear(gx + dx, y, gz + dz), 'translucent_crystal');
      }
    }
  }

  // 2. Slender crystal stem (gy = 5..9)
  for (let y = 5; y <= 9; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        setSafe(g, gx + dx, y, gz + dz, pal.crystalRim(gx + dx, y, gz + dz), 'translucent_crystal');
      }
    }
  }

  // 3. Bulbous tulip bowl narrowing slightly at rim & filled with chartreuse-amber liqueur (gy = 10..20)
  const liqTopY = 15;
  for (let y = 10; y <= 20; y += 1) {
    const t = (y - 10) / 10;
    const rOut = 2.6 + Math.sin(t * Math.PI * 0.78) * 2.5 - (t > 0.7 ? (t - 0.7) * 1.4 : 0);
    const rIn = y <= 10 ? -1 : Math.max(0, rOut - 1.15);
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = gx + dx;
        const z = gz + dz;
        if (r >= rIn) {
          const col = y === 20 ? pal.crystalRim(x, y, z) : pal.crystalClear(x, y, z);
          setSafe(g, x, y, z, col, 'translucent_crystal');
        } else if (y <= liqTopY) {
          const col = y === liqTopY ? pal.liqueurBright(x, y, z) : pal.liqueurAmber(x, y, z);
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Sculpts a fresh alpine cedar sprig and a small tied dried botanical herb bundle
 * resting on the dark cedarwood coaster tray.
 */
function buildCedarSprigAndHerbBundle(g, pal) {
  // 1. Feathery alpine cedar branchlet (x = 29..41, z = 25..34, gy = 3..6)
  for (let s = 0; s <= 12; s += 1) {
    const tx = 29 + s;
    const tz = 31 - Math.round(s * 0.42);
    const ty = 3 + (s >= 6 && s <= 10 ? 1 : 0);
    setSafe(g, tx, ty, tz, pal.twigBark(tx, ty, tz), 'matte_voxel');

    // Alternating feathery blue-green cedar needles along both sides of twig
    if (s >= 2) {
      for (let n = 1; n <= 3; n += 1) {
        const nx1 = tx - Math.round(n * 0.35);
        const nz1 = tz + n;
        const nx2 = tx + Math.round(n * 0.35);
        const nz2 = tz - n;
        const col1 = n === 3 ? pal.cedarTip(nx1, ty + 1, nz1) : pal.cedarNeedle(nx1, ty, nz1);
        const col2 = n === 3 ? pal.cedarTip(nx2, ty + 1, nz2) : pal.cedarNeedle(nx2, ty, nz2);
        setSafe(g, nx1, ty, nz1, col1, 'matte_voxel');
        setSafe(g, nx2, ty, nz2, col2, 'matte_voxel');
        if (n === 2 && (s & 1) === 0) {
          setSafe(g, nx1, ty + 1, nz1, pal.cedarTip(nx1, ty + 1, nz1), 'matte_voxel');
        }
      }
    }
  }

  // 2. Small tied dried botanical herb bundle (x = 32..40, z = 10..15, gy = 3..6)
  for (let s = -4; s <= 4; s += 1) {
    const x = 35 + s;
    const pinch = Math.abs(s) <= 1 ? 1.1 : 1.7 + Math.abs(s) * 0.15;
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dz, dy - 1) > pinch) continue;
        const y = 3 + dy;
        const z = 12 + dz;
        if (s === 0 && (dy === 2 || Math.abs(dz) >= 1)) {
          // Thin brass twine tie binding the dried herb bundle
          setSafe(g, x, y, z, pal.goldAged(x, y, z), 'metallic_forged');
        } else {
          const h = hash3(x, y, z);
          const col = h > 0.65
            ? pal.herbGold(x, y, z)
            : (h < 0.3 ? pal.herbSage(x, y, z) : pal.herbDried(x, y, z));
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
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

  const pal = {
    cedarBase: paint('timber', 0x523121),
    cedarWarm: paint('timber', 0x6e432e),
    cedarDark: paint('timber', 0x331d12),

    glassEmerald: paint('glaze', 0x164f33),
    glassDeep: paint('glaze', 0x0b2e1c),
    glassHighlight: paint('glaze', 0x358258),

    liqueurAmber: paint('glaze', 0x8ea823),
    liqueurBright: paint('glaze', 0xd1cf36),

    crystalClear: paint('glaze', 0xcfe8e3),
    crystalRim: paint('glaze', 0xeef7f5),

    labelParchment: paint('glaze', 0xf2e8cf),
    waxSeal: paint('glaze', 0x1f5e3e),
    waxBright: paint('glaze', 0x38855c),

    goldBright: paint('metal', 0xe6bc4c),
    goldAged: paint('metal', 0xb38728),
    corkWood: paint('plaster', 0xb38a57),

    twigBark: paint('timber', 0x4d331d),
    cedarNeedle: paint('plaster', 0x265e45),
    cedarTip: paint('plaster', 0x4f916c),
    herbSage: paint('plaster', 0x6a8061),
    herbDried: paint('timber', 0x7d6b48),
    herbGold: paint('plaster', 0xc2a355),
  };

  // 1. Dark alpine cedarwood coaster tray grounded flush at gy = 0
  buildCedarCoasterTray(g, pal);

  // 2. Thick-walled deep forest-green square glass bottle with gold-framed label
  buildEmeraldSquareBottle(g, pal);

  // 3. Twin crystal tulip digestif glasses half-filled with emerald-amber liqueur
  buildTulipDigestifGlass(g, pal, 46, 15);
  buildTulipDigestifGlass(g, pal, 48, 28);

  // 4. Fresh alpine cedar sprig & tied dried mountain herb bundle
  buildCedarSprigAndHerbBundle(g, pal);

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
  max: Object.freeze({ x: 0.156, y: 0.252, z: 0.096 }),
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
  name: '雪松草本酒',
  nameEn: 'Alpine Cedar Botanical Liqueur',
  lore: '深色雪松木托盘上置厚壁墨绿方玻酒瓶，贴烫金雪松徽羊皮酒标、铜颈箍与墨绿蜡封木塞，配双只水晶郁金香杯盛翠琥珀草本酒，旁饰雪松小枝与扎束干草本。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'liqueur', 'cedar', 'botanical', 'apothecary']),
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
    sharedMaterialKeys: Object.freeze(['translucent_crystal', 'matte_voxel', 'glazed_ceramic', 'metallic_forged']),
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
