/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_autumn_apple_golden_cider.js
 * Standalone Culinary V3.2 module:
 * `c7_tav_autumn_apple_golden_cider` (pack_c7_tavern_feasts_brewing_crafts).
 *
 * Sculpted Autumn Apple Golden Cider (`秋日金苹果酒` / `Autumn Apple Golden Cider`):
 * - Rounded warm-oak coaster tray encircled by a burnished brass rim band and
 *   inlaid brass coaster rings, grounded strictly flush at y = 0 (`timber` + `brass`).
 * - Tall faceted clear glass pitcher with pouring spout and curved glass handle,
 *   paired with a matching faceted glass cider mug (`glass`), both sculpted as
 *   dry hollow beverage shells with grounded cinnamon quills and rim-clipped
 *   red-skinned apple garnish wedges.
 * - Completed with two crisp dappled red-gold autumn apples (`glaze` + `plaster`)
 *   with woody stems and green leaves (`foliage`) resting on the tray corner.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_autumn_apple_golden_cider';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 38;
const GRID_D = 44;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '秋日金苹果酒',
  nameEn: 'Autumn Apple Golden Cider',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  dryShellOnly: true,
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'pitcher_main',
      capacityLiters: 1.2,
      initialVolumeLiters: 0,
      initialFluidMass: 0,
      initialMass: 0,
    }),
    Object.freeze({
      id: 'cider_mug',
      capacityLiters: 0.4,
      initialVolumeLiters: 0,
      initialFluidMass: 0,
      initialMass: 0,
    }),
  ]),
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.156 }),
  serving: Object.freeze({ portions: 4, style: 'faceted_cider_pitcher_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['cider', 'apple', 'pitcher', 'mug', 'tavern', 'beverage', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.31, 0.21, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.31, 0.21, 0.22]),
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

function octagonFactor(dx, dz) {
  const ang = Math.atan2(dz, dx);
  const sector = ((ang % (Math.PI / 4)) + (Math.PI / 4)) % (Math.PI / 4) - Math.PI / 8;
  return 0.96 + Math.cos(sector) * 0.05;
}

function buildOakBrassCoasterTray(g, pal, isLod1) {
  const cx = 29;
  const cz = 22;
  const rx = 23.8;
  const rz = 16.8;

  for (let y = 0; y <= 3; y += 1) {
    const shrink = y === 0 ? 0.96 : 1.0;
    for (let z = 4; z <= 40; z += 1) {
      for (let x = 4; x <= 54; x += 1) {
        const d = Math.hypot((x - cx) / (rx * shrink), (z - cz) / (rz * shrink));
        if (d > 1.0) continue;

        const isRim = d >= 0.91;
        if (y === 3) {
          if (isRim) {
            setSafe(g, x, 3, z, pal.brassBright(x, 3, z), 'brass');
          }
          continue;
        }
        if (y === 2 && isRim) {
          setSafe(g, x, 2, z, pal.brassDark(x, 2, z), 'brass');
          continue;
        }

        const rPitcher = Math.hypot(x - 21, z - 20);
        const rMug = Math.hypot(x - 41, z - 15);
        const isCoasterInlay = !isLod1 && y === 2 && (Math.abs(rPitcher - 8.4) < 0.55 || Math.abs(rMug - 5.8) < 0.5);
        if (isCoasterInlay) {
          setSafe(g, x, 2, z, pal.brassDark(x, 2, z), 'brass');
        } else {
          const isGrain = hash3(x >> 2, y, z) > 0.65;
          const col = y === 0
            ? pal.oakDark(x, y, z)
            : (isGrain ? pal.oakWarm(x, y, z) : pal.oakBase(x, y, z));
          setSafe(g, x, y, z, col, 'timber');
        }
      }
    }
  }
}

function pitcherRadiusAt(y) {
  if (y <= 5) return 6.8 + (y - 3) * 0.45;
  if (y <= 18) return 7.7 + Math.sin(((y - 5) / 13) * Math.PI) * 1.1;
  if (y <= 28) return 7.7 - ((y - 18) / 10) * 1.4;
  return 6.3 + ((y - 28) / 5) * 0.9;
}

function buildCiderPitcher(g, pal, isLod1) {
  const px = 21;
  const pz = 20;

  // 1. Thick clear glass pitcher base (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const rBase = pitcherRadiusAt(y);
    const span = Math.ceil(rBase) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rBase * octagonFactor(dx, dz)) continue;
        setSafe(g, px + dx, y, pz + dz, pal.glassThick(px + dx, y, pz + dz), 'glass');
      }
    }
  }

  // 2. Dry hollow faceted glass pitcher walls & pouring spout (+X) (gy = 5..34)
  for (let y = 5; y <= 34; y += 1) {
    const rBase = pitcherRadiusAt(Math.min(33, y));
    const span = Math.ceil(rBase) + 3;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const inSpout = y >= 29 && Math.abs(ang) < 0.36;
        if (y === 34 && !inSpout) continue;
        const spoutBoost = inSpout ? ((y - 28) / 6) * 2.2 * Math.cos(ang * 2.5) : 0;
        const rOut = rBase * octagonFactor(dx, dz) + spoutBoost;
        const rIn = Math.max(1.5, rOut - 1.25);
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const x = px + dx;
        const z = pz + dz;
        const isFacetRib = !isLod1 && (Math.abs(Math.sin(ang * 4)) < 0.14 || y >= 33);
        const col = isFacetRib ? pal.glassGleam(x, y, z) : pal.glassClear(x, y, z);
        setSafe(g, x, y, z, col, 'glass');
      }
    }
  }

  // 3. Sturdy curved clear glass pitcher handle on -X (gy = 11..28)
  for (let y = 11; y <= 28; y += 1) {
    const t = (y - 11) / 17;
    const archOut = Math.sin(t * Math.PI) * 3.8;
    const rWall = pitcherRadiusAt(y);
    const hx = Math.round(px - rWall - archOut);
    const startX = (y <= 12 || y >= 27) ? Math.round(px - rWall + 0.5) : hx + 1;
    for (let x = hx; x <= startX; x += 1) {
      setSafe(g, x, y, pz, pal.glassGleam(x, y, pz), 'glass');
      setSafe(g, x, y, pz - 1, pal.glassThick(x, y, pz - 1), 'glass');
      setSafe(g, x, y, pz + 1, pal.glassThick(x, y, pz + 1), 'glass');
    }
  }

  // 4. Tall rolled cinnamon quill grounded firmly on the pitcher floor (gy = 5..34) leaning against +Z rim
  for (let y = 5; y <= 34; y += 1) {
    const t = (y - 5) / 29;
    const cx = Math.round(px + 1.5 - t * 2.5);
    const cz = Math.round(pz - 1.5 + t * 7.2);
    setSafe(g, cx, y, cz, pal.cinnamonBark(cx, y, cz), 'timber');
    setSafe(g, cx + 1, y, cz, pal.cinnamonDark(cx + 1, y, cz), 'timber');
  }

  // 5. Crisp red-skinned apple garnish wedge clipped directly onto the pitcher rim (-Z side, gy = 31..35)
  const rimZ = Math.round(pz - pitcherRadiusAt(33));
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 2.4 || dy < -1) continue;
      const x = px + dx;
      const y = 33 + dy;
      const isSkin = d >= 1.65;
      setSafe(g, x, y, rimZ, isSkin ? pal.appleRed(x, y, rimZ) : pal.appleFlesh(x, y, rimZ), isSkin ? 'glaze' : 'plaster');
      setSafe(g, x, y, rimZ + 1, isSkin ? pal.appleRed(x, y, rimZ + 1) : pal.appleFlesh(x, y, rimZ + 1), isSkin ? 'glaze' : 'plaster');
    }
  }
}

function buildCiderMug(g, pal, isLod1) {
  const mx = 41;
  const mz = 15;

  // 1. Thick clear glass mug base (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) > 5.0 * octagonFactor(dx, dz)) continue;
        setSafe(g, mx + dx, y, mz + dz, pal.glassThick(mx + dx, y, mz + dz), 'glass');
      }
    }
  }

  // 2. Dry hollow faceted mug walls (gy = 5..20)
  for (let y = 5; y <= 20; y += 1) {
    const rBase = 5.0 + ((y - 5) / 15) * 0.5;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const rOut = rBase * octagonFactor(dx, dz);
        const rIn = rOut - 1.15;
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const x = mx + dx;
        const z = mz + dz;
        const ang = Math.atan2(dz, dx);
        const isRib = !isLod1 && (Math.abs(Math.sin(ang * 4)) < 0.16 || y === 20);
        setSafe(g, x, y, z, isRib ? pal.glassGleam(x, y, z) : pal.glassClear(x, y, z), 'glass');
      }
    }
  }

  // 3. Curved clear glass mug handle on +X (gy = 7..17)
  for (let y = 7; y <= 17; y += 1) {
    const t = (y - 7) / 10;
    const out = Math.sin(t * Math.PI) * 2.8;
    const hx = Math.round(mx + 5.2 + out);
    const startX = (y <= 8 || y >= 16) ? mx + 5 : hx - 1;
    for (let x = startX; x <= hx; x += 1) {
      setSafe(g, x, y, mz, pal.glassGleam(x, y, mz), 'glass');
      setSafe(g, x, y, mz + 1, pal.glassThick(x, y, mz + 1), 'glass');
    }
  }

  // 4. Cinnamon stick grounded on the mug interior floor leaning to the rim (gy = 5..21)
  for (let y = 5; y <= 21; y += 1) {
    const t = (y - 5) / 16;
    const cx = Math.round(mx - 1.5 + t * 3.0);
    const cz = Math.round(mz + 1.2 - t * 4.5);
    setSafe(g, cx, y, cz, pal.cinnamonBark(cx, y, cz), 'timber');
  }

  // 5. Rim-clipped apple crescent perched on the mug rim (-X side, gy = 19..22)
  const mugRimX = mx - 5;
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const d = Math.hypot(dz, dy);
      if (d > 2.2) continue;
      const y = 20 + dy;
      const z = mz + dz;
      const isSkin = d >= 1.5;
      setSafe(g, mugRimX, y, z, isSkin ? pal.appleRed(mugRimX, y, z) : pal.appleFlesh(mugRimX, y, z), isSkin ? 'glaze' : 'plaster');
    }
  }
}

function buildAutumnApples(g, pal) {
  const apples = [
    { cx: 37, cz: 30, rx: 3.7, ry: 3.5, rz: 3.7, leafDir: [-1, 1] },
    { cx: 45, cz: 26, rx: 3.4, ry: 3.2, rz: 3.4, leafDir: [1, -1] },
  ];

  for (const ap of apples) {
    for (let dy = 0; dy <= 7; dy += 1) {
      const ny = (dy - 3.4) / ap.ry;
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const rHoriz = Math.hypot(dx / ap.rx, dz / ap.rz);
          const bottomTaper = dy <= 1 ? 1.12 : 1.0;
          const d = Math.hypot(rHoriz * bottomTaper, ny);
          if (d > 1.0) continue;
          if (dy >= 6 && rHoriz < 0.35) continue;

          const x = ap.cx + dx;
          const y = 3 + dy;
          const z = ap.cz + dz;
          const goldPatch = (dx + dy * 0.6) > 1.8 || hash3(x, y, z) > 0.78;
          const col = goldPatch
            ? pal.appleGold(x, y, z)
            : (hash3(x, y, z) < 0.3 ? pal.appleDeepRed(x, y, z) : pal.appleRed(x, y, z));
          const isGlossySkin = d > 0.72 && dy >= 2;
          setSafe(g, x, y, z, col, isGlossySkin ? 'glaze' : 'plaster');
        }
      }
    }

    setSafe(g, ap.cx, 9, ap.cz, pal.stemWood(ap.cx, 9, ap.cz), 'timber');
    setSafe(g, ap.cx, 10, ap.cz, pal.stemWood(ap.cx, 10, ap.cz), 'timber');
    setSafe(g, ap.cx + ap.leafDir[0], 11, ap.cz, pal.stemWood(ap.cx + ap.leafDir[0], 11, ap.cz), 'timber');

    const lx = ap.cx + ap.leafDir[0];
    const lz = ap.cz + ap.leafDir[1];
    setSafe(g, lx, 10, lz, pal.leafGreen(lx, 10, lz), 'foliage');
    setSafe(g, lx + ap.leafDir[0], 10, lz, pal.leafTip(lx + ap.leafDir[0], 10, lz), 'foliage');
    setSafe(g, lx + ap.leafDir[0], 10, lz + ap.leafDir[1], pal.leafGreen(lx + ap.leafDir[0], 10, lz + ap.leafDir[1]), 'foliage');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const pal = {
    oakBase: paint('timber', 0x8c5e35),
    oakWarm: paint('timber', 0xa87444),
    oakDark: paint('timber', 0x5c3b1e),

    brassBright: paint('metal', 0xdca944),
    brassDark: paint('metal', 0x9c7224),

    glassClear: paint('glaze', 0xdaf0f8),
    glassGleam: paint('glaze', 0xf4fcff),
    glassThick: paint('glaze', 0xb8dce8),

    appleRed: paint('glaze', 0xc92822),
    appleDeepRed: paint('glaze', 0x8f1714),
    appleGold: paint('glaze', 0xebb038),
    appleFlesh: paint('plaster', 0xf5ebd0),

    cinnamonBark: paint('timber', 0x7a401f),
    cinnamonDark: paint('timber', 0x522710),
    stemWood: paint('timber', 0x4d2f1a),
    leafGreen: paint('silk', 0x428f3d),
    leafTip: paint('silk', 0x6cb854),
  };

  buildOakBrassCoasterTray(g, pal, isLod1);
  buildCiderPitcher(g, pal, isLod1);
  buildCiderMug(g, pal, isLod1);
  buildAutumnApples(g, pal);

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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.102 }),
  max: Object.freeze({ x: 0.144, y: 0.210, z: 0.102 }),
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
  name: '秋日金苹果酒',
  nameEn: 'Autumn Apple Golden Cider',
  lore: '圆润橡木镶铜边托盘上并立着刻面清透空心玻璃酒壶与同款酒杯，壶口与杯沿夹缀红皮苹果角并斜倚整根肉桂棒，盘角摆着两枚红金相间的秋日脆苹果。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'cider', 'apple', 'pitcher', 'tavern_brewing']),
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
    maxDrawCalls: 6,
    declaredDrawCalls: 6,
    sharedMaterialKeys: Object.freeze(['timber', 'brass', 'glass', 'glaze', 'plaster', 'foliage']),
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
