/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_candied_hawthorn_sticks.js
 * Session 5 Phase 4 (Wave P4F11 / Seat neon04) standalone culinary tableware module:
 * `c11_snk_candied_hawthorn_sticks` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Candied Hawthorn Sticks (冰糖葫芦签盘):
 * - Celadon-glazed rectangular porcelain platter with strictly grounded foot ring
 *   at y = 0 (`glazed_ceramic`), lined with a warm folded oiled wax paper sheet
 *   and scattered sugar crumbs (`plaster`), holding four staggered bamboo
 *   skewers of bright crimson hawthorn berries dotted with toasted white sesame
 *   seeds and coated in a glistening translucent amber rock-candy glaze shell
 *   (`glaze`), with bamboo skewer tails extending over the platter rim.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_snk_candied_hawthorn_sticks';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 18;
const GRID_D = 44;
const CX = 28;
const CZ = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '冰糖葫芦签盘',
  category: 'small_prop',
  subCategory: 'culinary_snack',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.064 }),
  serving: Object.freeze({ portions: 4, style: 'snack_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['snack', 'candied_fruit', 'skewer', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.1, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.1, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Rounded-rectangle distance helper centered at (CX, CZ).
 */
function rectSDF(x, z, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - CX) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - CZ) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Stamps the celadon-glazed rectangular porcelain platter strictly grounded at
 * gy = 0 (`glazed_ceramic`).
 */
function buildCeladonPlatter(g, pal) {
  // Strictly flat grounded rectangular foot ring at gy = 0
  for (let z = 8; z <= 36; z += 1) {
    for (let x = 8; x <= 48; x += 1) {
      const dOut = rectSDF(x, z, 18, 12, 3.5);
      const dIn = rectSDF(x, z, 14.5, 8.5, 2.5);
      if (dOut <= 0 && dIn >= 0) {
        g.set(x, 0, z, pal.celadonDeep(x, 0, z), 'glaze');
      }
    }
  }

  // Solid platter base & flat well floor (gy = 1..2)
  for (let y = 1; y <= 2; y += 1) {
    const hx = y === 1 ? 20.5 : 22.5;
    const hz = y === 1 ? 14.0 : 15.8;
    for (let z = 4; z <= 40; z += 1) {
      for (let x = 3; x <= 53; x += 1) {
        if (rectSDF(x, z, hx, hz, 4.2) <= 0) {
          const col = y === 1 ? pal.celadonDeep(x, y, z) : pal.celadonMid(x, y, z);
          g.set(x, y, z, col, 'glaze');
        }
      }
    }
  }

  // Gently upturned celadon platter rim with iron-celadon lip (gy = 3..4)
  for (let y = 3; y <= 4; y += 1) {
    const hxOut = y === 3 ? 24.2 : 25.0;
    const hzOut = y === 3 ? 17.2 : 18.0;
    const hxIn = y === 3 ? 21.0 : 23.0;
    const hzIn = y === 3 ? 14.0 : 16.0;
    for (let z = 2; z <= 42; z += 1) {
      for (let x = 2; x <= 54; x += 1) {
        const dOut = rectSDF(x, z, hxOut, hzOut, 4.8);
        const dIn = rectSDF(x, z, hxIn, hzIn, 3.8);
        if (dOut <= 0 && dIn >= 0) {
          const isRimLip = y === 4 && dOut >= -1.2;
          const col = isRimLip ? pal.celadonRim(x, y, z) : pal.celadonLight(x, y, z);
          g.set(x, y, z, col, 'glaze');
        }
      }
    }
  }
}

/**
 * Lays a folded warm cream oiled wax paper liner diagonally across the platter
 * well, with scattered sugar crumbs near the corners.
 */
function buildWaxPaperAndCrumbs(g, pal, isLod1) {
  const cosA = Math.cos(0.18);
  const sinA = Math.sin(0.18);
  for (let z = 8; z <= 36; z += 1) {
    for (let x = 7; x <= 45; x += 1) {
      const dx = x - (CX - 2);
      const dz = z - CZ;
      const u = dx * cosA + dz * sinA;
      const v = -dx * sinA + dz * cosA;
      if (Math.abs(u) <= 15.5 && Math.abs(v) <= 10.5) {
        const isFoldEdge = Math.abs(u) >= 14.5 || Math.abs(v) >= 9.5;
        const col = isFoldEdge ? pal.paperEdge(x, 3, z) : pal.paperCream(x, 3, z);
        g.set(x, 3, z, col, 'fabric');
      }
    }
  }

  // Scattered crystallized sugar crumbs & amber glaze droplets near the platter corners (LOD0)
  if (!isLod1) {
    const crumbs = [
      [11, 12, false],
      [13, 14, true],
      [10, 31, false],
      [14, 33, true],
      [41, 13, false],
      [43, 30, true],
      [38, 33, false],
      [18, 10, true],
    ];
    for (const [cx, cz, isAmber] of crumbs) {
      g.set(
        cx,
        isAmber ? 3 : 4,
        cz,
        isAmber ? pal.glazeAmber(cx, 3, cz) : pal.sugarCrumb(cx, 4, cz),
        isAmber ? 'glaze' : 'plaster'
      );
    }
  }
}

/**
 * Stamps a single plump crimson hawthorn berry encased in a glistening
 * translucent amber rock-candy shell (`glaze`) with toasted
 * white sesame seeds (LOD0).
 */
function stampCandiedHawthorn(g, cx, cy, cz, pal, isLod1) {
  const rCore = 2.15;
  const rShell = 2.75;
  const ir = 3;

  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dy * 1.06, dz);
        if (dist > rShell) continue;

        const gx = Math.round(cx + dx);
        const gy = Math.round(cy + dy);
        const gz = Math.round(cz + dz);
        if (gx < 1 || gx >= GRID_W - 1 || gy < 4 || gy >= GRID_H - 1 || gz < 1 || gz >= GRID_D - 1) continue;

        if (dist <= rCore) {
          // Bright crimson-vermilion hawthorn fruit interior
          let col = dy > 0 ? pal.hawthornBright(gx, gy, gz) : pal.hawthornRuby(gx, gy, gz);
          if (dy < -1) col = pal.hawthornDeep(gx, gy, gz);
          g.set(gx, gy, gz, col, 'plaster');
        } else {
          // Glistening translucent amber-gold hard rock-candy shell (`glaze`)
          const isSesame = !isLod1 && dy >= 0 && hash2D(gx * 7 + gy * 3, gz * 5, 53) > 0.87;
          if (isSesame) {
            g.set(gx, gy, gz, pal.sesameWhite(gx, gy, gz), 'plaster');
          } else {
            const col = dy >= 1 ? pal.glazeHighlight(gx, gy, gz) : pal.glazeAmber(gx, gy, gz);
            g.set(gx, gy, gz, col, 'glaze');
          }
        }
      }
    }
  }
}

/**
 * Stamps a complete candied hawthorn stick: tapered bamboo skewer extending
 * past the platter rim, 5 plump glazed hawthorn berries, and caramelized
 * pulled-sugar bridges linking adjacent berries.
 */
function stampHawthornStick(g, cfg, pal, isLod1) {
  const { x0, y0, z0, x1, y1, z1, berryCount } = cfg;

  // Tapered bamboo skewer running from fruit tip to exposed handle tail over the platter rim
  strand(
    g,
    [
      [Math.round(x0), Math.round(y0), Math.round(z0)],
      [Math.round((x0 + x1) * 0.5), Math.round((y0 + y1) * 0.5), Math.round((z0 + z1) * 0.5)],
      [Math.round(x1), Math.round(y1), Math.round(z1)],
    ],
    (x, y, z) => ((x + z) % 3 === 0 ? pal.bambooNode(x, y, z) : pal.bambooLight(x, y, z)),
    0,
    'timber'
  );

  // Thread plump candied hawthorn berries along the front 68% of the skewer
  for (let i = 0; i < berryCount; i += 1) {
    const t = 0.08 + (i / (berryCount - 1)) * 0.58;
    const bx = x0 + (x1 - x0) * t;
    const by = y0 + (y1 - y0) * t;
    const bz = z0 + (z1 - z0) * t;
    stampCandiedHawthorn(g, bx, by, bz, pal, isLod1);

    // Translucent pulled-sugar caramel bridge connecting adjacent berries
    if (i < berryCount - 1) {
      const tm = 0.08 + ((i + 0.5) / (berryCount - 1)) * 0.58;
      const mx = Math.round(x0 + (x1 - x0) * tm);
      const my = Math.round(y0 + (y1 - y0) * tm);
      const mz = Math.round(z0 + (z1 - z0) * tm);
      g.set(mx, my + 1, mz, pal.glazeHighlight(mx, my + 1, mz), 'glaze');
      g.set(mx, my, mz, pal.glazeAmber(mx, my, mz), 'glaze');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);
  const pal = {
    celadonLight: paint('glaze', 0xa6c7b5),
    celadonMid: paint('glaze', 0x89b09c),
    celadonDeep: paint('glaze', 0x678c79),
    celadonRim: paint('glaze', 0x5c5346),

    paperCream: paint('silk', 0xf3e8d2),
    paperEdge: paint('silk', 0xe0cfaf),
    sugarCrumb: paint('plaster', 0xfaf7f2),

    bambooLight: paint('timber', 0xd8b878),
    bambooNode: paint('timber', 0xb08a4c),

    hawthornBright: paint('glaze', 0xe62932),
    hawthornRuby: paint('glaze', 0xc21822),
    hawthornDeep: paint('glaze', 0x870f17),

    glazeAmber: paint('glaze', 0xe89c2e),
    glazeHighlight: paint('glaze', 0xffdf8e),
    sesameWhite: paint('plaster', 0xfdf6e3),
  };

  // 1. Celadon-glazed rectangular porcelain platter grounded strictly at gy = 0
  buildCeladonPlatter(g, pal);

  // 2. Folded oiled wax paper liner & scattered sugar crumbs
  buildWaxPaperAndCrumbs(g, pal, isLod1);

  // 3. Four staggered skewers of candied hawthorn sticks (3 resting on platter, 1 stacked diagonally on top)
  const sticks = [
    { x0: 11, y0: 6.6, z0: 14, x1: 50, y1: 5.5, z1: 16, berryCount: 5 },
    { x0: 10, y0: 6.6, z0: 21, x1: 51, y1: 5.5, z1: 23, berryCount: 5 },
    { x0: 12, y0: 6.6, z0: 29, x1: 50, y1: 5.5, z1: 29, berryCount: 5 },
    // Top angled skewer resting gracefully across the lower trio
    { x0: 14, y0: 11.4, z0: 17, x1: 49, y1: 8.6, z1: 26, berryCount: 5 },
  ];
  for (const cfg of sticks) {
    stampHawthornStick(g, cfg, pal, isLod1);
  }

  const resolvedCtx = isLod1 ? { ...ctx, lodLevel: ctx?.lodLevel ?? ctx?.lod ?? 1, lod: ctx?.lod ?? ctx?.lodLevel ?? 1 } : ctx;
  const handle = finish(id || ASSET_ID, g, resolvedCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.168, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.168, y: 0.096, z: 0.132 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '冰糖葫芦签盘',
  nameEn: 'Candied Hawthorn Sticks',
  lore: '青釉长方瓷盘底足稳贴桌面，盘中衬垫米白油纸与零星糖霜碎粒，错落摆置四串红艳圆润的山楂冰糖葫芦，每颗裹着晶莹琥珀冰糖脆壳并点缀白芝麻，竹签尾端舒展于盘缘。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'snack', 'candied_fruit', 'skewer', 'plate', 'small_prop']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
