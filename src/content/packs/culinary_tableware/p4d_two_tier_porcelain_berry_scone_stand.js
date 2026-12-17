/**
 * @file src/content/packs/culinary_tableware/p4d_two_tier_porcelain_berry_scone_stand.js
 * Session 5 Phase 4 (Wave P4F23 / Seat neon03) standalone Culinary V3.2 module:
 * `c5_cul_two_tier_porcelain_berry_scone_stand` (pack_c2_culinary_tableware_feasts).
 *
 * Sculpted Two-Tier Porcelain Berry Scone Stand (`双层白瓷浆果司康点心架` / `Two-Tier Porcelain Berry Scone Stand`):
 * - Scalloped white-and-gold-rimmed porcelain two-tier pastry stand grounded
 *   flush at y = 0 across both LOD0 and LOD1 (`glazed_ceramic` + `metallic_forged`),
 *   joined by a turned gilded brass central spindle and crowned with a ring handle.
 * - Lower tier loaded with five golden split buttermilk scones filled with
 *   clotted cream and glistening ruby berry jam (`matte_voxel` + `translucent_crystal`).
 * - Upper tier arranged with miniature blueberry and raspberry custard tarts
 *   alternating with powdered-sugar-dusted strawberries.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_cul_two_tier_porcelain_berry_scone_stand';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 46;
const GRID_H = 44;
const GRID_D = 46;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '双层白瓷浆果司康点心架',
  nameEn: 'Two-Tier Porcelain Berry Scone Stand',
  category: 'small_prop',
  subCategory: 'culinary_pastry_stand',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.15 }),
  serving: Object.freeze({ portions: 6, style: 'two_tier_pastry_stand' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pastry_stand', 'scones', 'berries', 'porcelain', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.25, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.25, 0.27]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Helper to stamp one scalloped white-and-gold-rimmed porcelain tier plate.
 */
function stampScallopedPorcelainTier(g, cx, cz, yFloor, baseR, lobes, withFoot, pal, isLod1) {
  const maxR = Math.ceil(baseR + 2);
  for (let dz = -maxR; dz <= maxR; dz += 1) {
    for (let dx = -maxR; dx <= maxR; dx += 1) {
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const scallop = 0.85 * Math.sin(ang * lobes);
      const outerR = baseR + scallop;
      if (r > outerR) continue;
      const gx = cx + dx;
      const gz = cz + dz;

      // Grounded foot ring on lower tier strictly flush at gy = 0..1
      if (withFoot && r <= baseR * 0.72) {
        g.set(gx, 0, gz, pal.porcelainFoot(gx, 0, gz), 'glazed_ceramic');
        g.set(gx, 1, gz, pal.porcelainMain(gx, 1, gz), 'glazed_ceramic');
      }

      // Main porcelain plate disk
      if (r <= outerR - 1.2) {
        g.set(gx, yFloor, gz, pal.porcelainMain(gx, yFloor, gz), 'glazed_ceramic');
      }

      // Slightly upturned scalloped rim with gilded gold edge
      if (r >= outerR - 2.4) {
        const isGoldRim = r >= outerR - 1.15;
        g.set(
          gx,
          yFloor + 1,
          gz,
          isGoldRim ? pal.goldBright(gx, yFloor + 1, gz) : pal.porcelainBright(gx, yFloor + 1, gz),
          isGoldRim ? 'metallic_forged' : 'glazed_ceramic',
        );
        if (!isLod1 && isGoldRim) {
          g.set(gx, yFloor + 2, gz, pal.goldMid(gx, yFloor + 2, gz), 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Sculpts the turned gilded brass central spindle, tier support rosettes,
 * and crowning finger-ring handle (`metallic_forged`).
 */
function buildGildedBrassSpindle(g, pal) {
  const cx = 23;
  const cz = 23;

  // Vertical turned brass spindle from gy = 2..34
  for (let y = 2; y <= 34; y += 1) {
    let rad = 1.4;
    if (y === 3 || y === 4 || y === 19 || y === 20 || y === 22) rad = 2.7; // Support rosettes
    else if (y >= 10 && y <= 12) rad = 2.2; // Mid-baluster bead
    else if (y === 33 || y === 34) rad = 2.0; // Ring base collar

    const rInt = Math.ceil(rad);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        if (Math.hypot(dx, dz) > rad) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const col = (y % 3 === 0) ? pal.goldBright(gx, y, gz) : pal.goldMid(gx, y, gz);
        g.set(gx, y, gz, col, 'metallic_forged');
      }
    }
  }

  // Crowning circular gilded brass finger-ring handle (gy = 34..42, in X-Y plane)
  const ringCy = 38;
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d < 2.1 || d > 3.9) continue;
      const gx = cx + dx;
      const gy = ringCy + dy;
      if (gy >= GRID_H) continue;
      g.set(gx, gy, cz, dy >= 0 ? pal.goldBright(gx, gy, cz) : pal.goldMid(gx, gy, cz), 'metallic_forged');
    }
  }
}

/**
 * Populates the lower tier with five golden split buttermilk scones smeared
 * with clotted cream and glistening ruby berry jam.
 */
function buildLowerTierScones(g, pal, isLod1) {
  const cx = 23;
  const cz = 23;
  const count = 5;

  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2 + 0.25;
    const sx = Math.round(cx + Math.cos(ang) * 11.2);
    const sz = Math.round(cz + Math.sin(ang) * 11.2);

    // Lower buttermilk scone half (gy = 3..5)
    for (let y = 3; y <= 5; y += 1) {
      const rad = y === 3 ? 3.4 : 3.7;
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (Math.hypot(dx, dz) > rad) continue;
          const gx = sx + dx;
          const gz = sz + dz;
          g.set(gx, y, gz, y === 3 ? pal.sconeCrust(gx, y, gz) : pal.sconeCrumb(gx, y, gz), 'matte_voxel');
        }
      }
    }

    // Thick clotted cream & ruby berry jam middle split layer (gy = 6)
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 3.8) continue;
        const gx = sx + dx;
        const gz = sz + dz;
        const isJam = (dx + dz + i) % 3 === 0 || (dx > 1 && dz > 0);
        if (isJam) {
          g.set(gx, 6, gz, pal.rubyJam(gx, 6, gz), 'translucent_crystal');
        } else {
          g.set(gx, 6, gz, pal.clottedCream(gx, 6, gz), 'matte_voxel');
        }
      }
    }

    // Slightly offset domed golden scone top half (gy = 7..9)
    for (let y = 7; y <= 9; y += 1) {
      const rad = y === 7 ? 3.6 : (y === 8 ? 3.2 : 2.3);
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (Math.hypot(dx, dz) > rad) continue;
          const gx = sx + dx;
          const gz = sz + dz;
          const isGlazeTop = y === 9 && !isLod1 && (gx + gz) % 4 === 0;
          const col = y >= 8 ? pal.sconeGold(gx, y, gz) : pal.sconeCrust(gx, y, gz);
          g.set(gx, y, gz, isGlazeTop ? pal.sugarDust(gx, y, gz) : col, 'matte_voxel');
        }
      }
    }

    // Crown dollop of clotted cream & ruby jam jewel on top (gy = 10)
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        const gx = sx + dx;
        const gz = sz + dz;
        const isJamDot = dx === 0 && dz === 0;
        g.set(
          gx,
          10,
          gz,
          isJamDot ? pal.rubyJamBright(gx, 10, gz) : pal.clottedCream(gx, 10, gz),
          isJamDot ? 'translucent_crystal' : 'matte_voxel',
        );
      }
    }
  }
}

/**
 * Populates the upper tier with miniature blueberry and raspberry tarts
 * alternating with powdered-sugar-dusted strawberries.
 */
function buildUpperTierTartsAndBerries(g, pal, isLod1) {
  const cx = 23;
  const cz = 23;

  // 1. Three miniature berry custard tarts (gy = 21..25)
  for (let i = 0; i < 3; i += 1) {
    const ang = (i / 3) * Math.PI * 2 + 0.1;
    const tx = Math.round(cx + Math.cos(ang) * 7.6);
    const tz = Math.round(cz + Math.sin(ang) * 7.6);
    const isBlueberry = i % 2 === 0;

    // Fluted pastry tart shell (gy = 21..23)
    for (let y = 21; y <= 23; y += 1) {
      const rOut = y === 21 ? 2.8 : 3.2;
      const rIn = y === 21 ? 0 : 2.1;
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > rOut) continue;
          const gx = tx + dx;
          const gz = tz + dz;
          if (d >= rIn) {
            g.set(gx, y, gz, pal.tartShell(gx, y, gz), 'matte_voxel');
          } else {
            g.set(gx, y, gz, pal.custardCream(gx, y, gz), 'matte_voxel');
          }
        }
      }
    }

    // Glossy blueberry or raspberry cluster topping (gy = 24..25)
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 2.3) continue;
        const gx = tx + dx;
        const gz = tz + dz;
        const bCol = isBlueberry ? pal.blueberry(gx, 24, gz) : pal.raspberry(gx, 24, gz);
        g.set(gx, 24, gz, bCol, 'translucent_crystal');
        if (d <= 1.2) {
          g.set(gx, 25, gz, bCol, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Three powdered-sugar-dusted strawberries nestled between tarts (gy = 21..25)
  for (let i = 0; i < 3; i += 1) {
    const ang = ((i + 0.5) / 3) * Math.PI * 2 + 0.1;
    const bx = Math.round(cx + Math.cos(ang) * 7.6);
    const bz = Math.round(cz + Math.sin(ang) * 7.6);

    for (let y = 21; y <= 25; y += 1) {
      const rad = y <= 22 ? 2.1 : (y === 23 ? 1.8 : (y === 24 ? 1.3 : 0.7));
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > rad) continue;
          const gx = bx + dx;
          const gz = bz + dz;
          const isSugar = !isLod1 && y >= 23 && ((gx * 7 + gz * 5 + y) % 4 === 0);
          const isGlaze = !isSugar && y === 23 && (dx === 0 || dz === 0);
          if (isSugar) {
            g.set(gx, y, gz, pal.sugarDust(gx, y, gz), 'matte_voxel');
          } else if (isGlaze) {
            g.set(gx, y, gz, pal.strawberryGlaze(gx, y, gz), 'translucent_crystal');
          } else {
            g.set(gx, y, gz, pal.strawberryRed(gx, y, gz), 'matte_voxel');
          }
        }
      }
    }
    // Emerald calyx leaf cap at base of strawberry
    g.set(bx - 1, 21, bz, pal.leafGreen(bx - 1, 21, bz), 'matte_voxel');
    g.set(bx + 1, 21, bz, pal.leafGreen(bx + 1, 21, bz), 'matte_voxel');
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

  const pal = {
    porcelainFoot: paint('glaze', 0xdcd7cc),
    porcelainMain: paint('glaze', 0xf4f1ea),
    porcelainBright: paint('glaze', 0xfcfbf7),

    goldMid: paint('metal', 0xc99c34),
    goldBright: paint('metal', 0xf2d779),

    sconeCrust: paint('plaster', 0xb87632),
    sconeGold: paint('plaster', 0xd69645),
    sconeCrumb: paint('plaster', 0xf0deb0),
    clottedCream: paint('plaster', 0xfaf4e1),
    rubyJam: paint('glaze', 0xa8162b),
    rubyJamBright: paint('glaze', 0xd62442),

    tartShell: paint('plaster', 0xc98f42),
    custardCream: paint('plaster', 0xf5e5a6),
    blueberry: paint('glaze', 0x2c3b7a),
    raspberry: paint('glaze', 0xc92045),
    strawberryRed: paint('plaster', 0xd92626),
    strawberryGlaze: paint('glaze', 0xf03838),
    sugarDust: paint('plaster', 0xfafafa),
    leafGreen: paint('plaster', 0x3f8236),
  };

  // 1. Lower scalloped porcelain tier grounded flush at gy = 0
  stampScallopedPorcelainTier(g, 23, 23, 2, 19.2, 12, true, pal, isLod1);

  // 2. Upper scalloped porcelain tier at gy = 20
  stampScallopedPorcelainTier(g, 23, 23, 20, 13.4, 10, false, pal, isLod1);

  // 3. Turned gilded brass central spindle & top finger-ring handle
  buildGildedBrassSpindle(g, pal);

  // 4. Lower tier: five split buttermilk scones with clotted cream & ruby jam
  buildLowerTierScones(g, pal, isLod1);

  // 5. Upper tier: miniature blueberry/raspberry tarts & sugar-dusted strawberries
  buildUpperTierTartsAndBerries(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.138, y: 0, z: -0.138 }),
  max: Object.freeze({ x: 0.138, y: 0.258, z: 0.138 }),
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
  name: '双层白瓷浆果司康点心架',
  nameEn: 'Two-Tier Porcelain Berry Scone Stand',
  lore: '描金荷叶边双层白瓷点心架以鎏金黄铜中轴与提环相连，下层满载抹有凝脂奶油与红宝石浆果酱的金黄烤司康，上层错落摆放迷你蓝莓覆盆子挞与撒糖霜草莓。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'pastry_stand', 'scones', 'berries', 'feast']),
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
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['glazed_ceramic', 'metallic_forged', 'matte_voxel', 'translucent_crystal']),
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
