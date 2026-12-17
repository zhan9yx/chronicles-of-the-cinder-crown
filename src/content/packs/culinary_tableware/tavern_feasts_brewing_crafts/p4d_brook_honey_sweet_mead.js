/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/p4d_brook_honey_sweet_mead.js
 * Session 5 Phase 4 - Wave P4F25 (Brook Honey Sweet Mead).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c7_tav_brook_honey_sweet_mead` (`pack_c7_tavern_feasts_brewing_crafts`):
 * - Round alder-wood coaster tray with raised rim and brass rim pins
 *   (`matte_voxel` + `metallic_forged`), grounded strictly flush at y = 0
 *   across both LOD0 and LOD1.
 * - Amber-glazed stoneware beehive pitcher with horizontal ribbed rings,
 *   curved handle, cork stopper, and beeswax-dipped neck with wax drips
 *   (`glazed_ceramic` + `matte_voxel`).
 * - Thick-walled clear glass tumbler filled with glowing golden honey mead
 *   (`translucent_crystal`), a chunk of raw golden honeycomb with honey-filled
 *   cells on a tiny cream saucer, and a grooved wooden honey dipper beside it.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c7_tav_brook_honey_sweet_mead';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c7_tavern_feasts_brewing_crafts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 44;
const GRID_D = 54;
const CX = 29;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '溪谷蜂蜜甜酒',
  nameEn: 'Brook Honey Sweet Mead',
  category: 'small_prop',
  subCategory: 'culinary_tavern_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.102 }),
  serving: Object.freeze({ portions: 2, style: 'mead_pitcher_and_tumbler' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tavern', 'mead', 'honey', 'pitcher', 'tumbler', 'honeycomb', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.23, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.23, 0.28]),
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
 * Builds the round alder-wood coaster tray grounded strictly flush at
 * gy = 0..3 across both LOD0 and LOD1, with raised wooden lip and 4 tiny
 * forged brass rim pins.
 */
function buildAlderCoasterTray(g, pal) {
  // Grounded tray floor (gy = 0..1)
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 21.2],
      [1, 22.4],
    ],
    pal.alderMain,
    'matte_voxel',
  );

  // Raised alder rim (gy = 2..3)
  for (let dz = -23; dz <= 23; dz += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 20.2 || r > 22.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 3, z)) continue;
      g.set(x, 2, z, pal.alderDark(x, 2, z), 'matte_voxel');
      if (r >= 20.9) {
        g.set(x, 3, z, pal.alderRim(x, 3, z), 'matte_voxel');
      }
    }
  }

  // Four cardinal forged brass rim pins (`metallic_forged`)
  const pins = [
    [CX + 21, CZ],
    [CX - 21, CZ],
    [CX, CZ + 21],
    [CX, CZ - 21],
  ];
  for (const [px, pz] of pins) {
    if (inBounds(px, 3, pz)) {
      g.set(px, 3, pz, pal.brassPin(px, 3, pz), 'metallic_forged');
    }
  }
}

/**
 * Builds the amber-glazed stoneware beehive pitcher (`gy = 2..36`) with
 * horizontal ribbed beehive rings, curved handle, cork stopper, and golden
 * beeswax-dipped neck with wax drips.
 */
function buildBeehiveMeadPitcher(g, pal, isLod1) {
  const px = CX - 7;
  const pz = CZ - 5;

  // Ribbed beehive profile radii from gy = 2..34
  const profile = [
    [2, 6.4], [3, 7.1], [4, 7.6], [5, 8.2],
    [6, 8.6], [7, 8.4], [8, 8.9], [9, 9.0],
    [10, 8.6], [11, 9.0], [12, 8.9], [13, 8.4],
    [14, 8.7], [15, 8.5], [16, 8.0], [17, 8.2],
    [18, 7.8], [19, 7.2], [20, 7.3], [21, 6.7],
    [22, 6.1], [23, 5.5], [24, 4.9], [25, 4.4],
    [26, 4.0], [27, 3.8], [28, 3.8], [29, 3.9],
    [30, 4.1], [31, 4.3], [32, 4.7], [33, 5.0],
  ];

  for (const [y, rOut] of profile) {
    const rIn = y <= 4 ? 0 : Math.max(0, rOut - 1.65);
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const r = Math.hypot(dx, dz);
        // Subtle pouring spout flare along +X at upper lip (gy = 31..33)
        const spout = y >= 31 && dx > 2 && Math.abs(dz) <= 2 ? (dx - 2) * 0.45 : 0;
        const effOut = rOut + spout;
        if (r > effOut || (rIn > 0 && r < rIn)) continue;

        const x = px + dx;
        const z = pz + dz;
        if (!inBounds(x, y, z)) continue;

        const theta = Math.atan2(dz, dx);
        // Wavy golden beeswax dip covering the neck down to gy = 24..28
        const waxLine = 26.5 + Math.sin(theta * 5) * 1.9 + Math.cos(theta * 3) * 1.1;
        let col;
        let mat = 'glazed_ceramic';
        if (y >= waxLine) {
          col = pal.beeswaxDip(x, y, z);
        } else if (y <= 5) {
          col = pal.stonewareFoot(x, y, z);
          mat = 'matte_voxel';
        } else if (y % 3 === 0) {
          col = pal.amberGlazeLight(x, y, z);
        } else {
          col = pal.amberGlazeMain(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Natural tapered cork stopper seated in the pitcher mouth (`gy = 32..37`)
  lathe(
    g,
    px,
    pz,
    [
      [32, 2.7],
      [33, 2.8],
      [34, 3.0],
      [35, 3.1],
      [36, 3.0],
    ],
    pal.corkStopper,
    'matte_voxel',
  );

  // Curved C-shaped stoneware pitcher handle along -X (`gy = 14..29`)
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const ang = -Math.PI * 0.46 + t * Math.PI * 0.92;
    const hx = Math.round(px - 7.8 - Math.cos(ang) * 4.4);
    const hy = Math.round(21.5 + Math.sin(ang) * 7.6);
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (isLod1 && dz === 1) continue;
        const x = hx;
        const y = hy + dy;
        const z = pz + dz;
        if (!inBounds(x, y, z)) continue;
        const col = y >= 27 ? pal.beeswaxDip(x, y, z) : pal.amberGlazeMain(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Builds the thick-walled clear glass tumbler (`gy = 2..19`) filled with
 * glowing golden honey mead (`translucent_crystal`) and a frothy top meniscus.
 */
function buildHoneyMeadTumbler(g, pal, isLod1) {
  const tx = CX + 10;
  const tz = CZ - 3;

  // Heavy clear crystal base (gy = 2..4)
  lathe(
    g,
    tx,
    tz,
    [
      [2, 4.8],
      [3, 5.0],
      [4, 5.1],
    ],
    pal.glassClear,
    'translucent_crystal',
  );

  // Thick-walled tumbler glass (gy = 5..19) + golden honey mead fill (gy = 5..16)
  for (let y = 5; y <= 19; y += 1) {
    const t = (y - 5) / 14;
    const rOut = 5.1 + t * 0.85;
    const rIn = rOut - 1.15;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = tx + dx;
        const z = tz + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= rIn) {
          // Subtle vertical facet shimmer on clear glass wall
          const theta = Math.atan2(dz, dx);
          const facet = !isLod1 && Math.cos(theta * 10) > 0.35;
          const col = facet ? pal.glassHighlight(x, y, z) : pal.glassClear(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (y <= 15) {
          // Glowing golden-amber honey mead liquid
          const col = y >= 13 ? pal.meadGlowTop(x, y, z) : pal.meadAmber(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        } else if (y === 16) {
          // Delicate pale-gold mead foam meniscus ring
          const isRimFoam = r > rIn - 1.4 || ((dx * 17 + dz * 23) & 3) === 0;
          if (isRimFoam) {
            g.set(x, y, z, pal.meadFoam(x, y, z), 'glazed_ceramic');
          } else {
            g.set(x, y, z, pal.meadGlowTop(x, y, z), 'translucent_crystal');
          }
        }
      }
    }
  }
}

/**
 * Builds the chunk of raw golden honeycomb on a tiny cream stoneware saucer
 * (`gy = 2..10`) at the front-right of the coaster tray.
 */
function buildHoneycombSaucer(g, pal, isLod1) {
  const sx = CX + 6;
  const sz = CZ + 11;

  // Tiny cream glazed saucer (`gy = 2..4`)
  lathe(
    g,
    sx,
    sz,
    [
      [2, 5.2],
      [3, 6.2],
    ],
    pal.saucerCream,
    'glazed_ceramic',
  );
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 5.3 || r > 6.5) continue;
      const x = sx + dx;
      const z = sz + dz;
      if (inBounds(x, 4, z)) {
        g.set(x, 4, z, pal.saucerCream(x, 4, z), 'glazed_ceramic');
      }
    }
  }

  // Pooled translucent golden honey puddle on the saucer floor (`gy = 4`)
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.hypot(dx, dz) > 4.2) continue;
      const x = sx + dx;
      const z = sz + dz;
      if (inBounds(x, 4, z)) {
        g.set(x, 4, z, pal.meadAmber(x, 4, z), 'translucent_crystal');
      }
    }
  }

  // Raw golden honeycomb chunk (`gy = 4..9`) with recessed amber honey cells
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.abs(dx) === 4 && Math.abs(dz) === 3) continue;
      const x = sx + dx;
      const z = sz + dz;
      const topY = 8 + (Math.abs(dx) <= 2 && Math.abs(dz) <= 1 ? 1 : 0);
      for (let y = 4; y <= topY; y += 1) {
        if (!inBounds(x, y, z)) continue;
        // Hex-like staggered honeycomb cell wells on top surface
        const isCellWell =
          !isLod1 &&
          y === topY &&
          (((dx + 8) % 2 === 0 && (dz + 8) % 2 === 0) ||
            ((dx + 8) % 2 === 1 && (dz + 8) % 2 === 1));
        if (isCellWell) {
          g.set(x, y, z, pal.meadGlowTop(x, y, z), 'translucent_crystal');
        } else {
          const col = y === topY ? pal.combWaxBright(x, y, z) : pal.combWaxMid(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Builds the turned wooden honey dipper resting along the front-left of the
 * alder-wood coaster tray (`gy = 2..5`), with grooved beehive head and a
 * glistening golden honey drip.
 */
function buildWoodenHoneyDipper(g, pal, isLod1) {
  const dx0 = CX - 8;
  const dz0 = CZ + 12;
  const yaw = 0.28;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Slender turned handle (-7..2) + grooved beehive dipper head (3..7)
  for (let s = -7; s <= 7; s += 1) {
    const isHead = s >= 3;
    const isGroove = !isLod1 && isHead && s % 2 === 0;
    const rSec = isHead ? (isGroove ? 1.15 : 1.75) : 0.75;
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let w = -2; w <= 2; w += 1) {
        if (Math.hypot(dy - 1.5, w) > rSec) continue;
        const x = Math.round(dx0 + s * cosY - w * sinY);
        const y = 2 + dy;
        const z = Math.round(dz0 + s * sinY + w * cosY);
        if (!inBounds(x, y, z)) continue;
        // Glossy honey coating on the tip of the dipper head
        if (isHead && s >= 5 && dy >= 2) {
          g.set(x, y, z, pal.meadGlowTop(x, y, z), 'translucent_crystal');
        } else {
          const col = isHead ? pal.dipperHead(x, y, z) : pal.dipperHandle(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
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
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel === 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, {
    pivotX: CX,
    pivotY: 0,
    pivotZ: CZ,
    lodStep: isLod1 ? 2 : 1,
  });

  const pal = {
    alderMain: paint('timber', 0xb67b52),
    alderDark: paint('endgrain', 0x8e5936),
    alderRim: paint('timber', 0xc98f63),
    brassPin: paint('metal', 0xd2a446),
    amberGlazeMain: paint('glaze', 0x9c521c),
    amberGlazeLight: paint('glaze', 0xc27229),
    stonewareFoot: paint('plaster', 0xcbb898),
    beeswaxDip: paint('glaze', 0xe5a828),
    corkStopper: paint('endgrain', 0xb58d5e),
    glassClear: paint('glaze', 0xd8e8ee),
    glassHighlight: paint('glaze', 0xf0f8fc),
    meadAmber: paint('glaze', 0xdf8f18),
    meadGlowTop: paint('glaze', 0xf6be2e),
    meadFoam: paint('plaster', 0xf6ead0),
    saucerCream: paint('glaze', 0xede5d4),
    combWaxBright: paint('glaze', 0xf2c640),
    combWaxMid: paint('glaze', 0xd99e26),
    dipperHandle: paint('timber', 0xd4ad76),
    dipperHead: paint('endgrain', 0xb88c52),
  };

  // 1. Round alder-wood coaster tray grounded at gy = 0..3
  buildAlderCoasterTray(g, pal);

  // 2. Amber-glazed stoneware beehive pitcher with wax-dipped neck
  buildBeehiveMeadPitcher(g, pal, isLod1);

  // 3. Thick-walled clear glass tumbler filled with glowing golden honey mead
  buildHoneyMeadTumbler(g, pal, isLod1);

  // 4. Chunk of raw golden honeycomb on tiny cream saucer
  buildHoneycombSaucer(g, pal, isLod1);

  // 5. Turned wooden honey dipper
  buildWoodenHoneyDipper(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.140, y: 0, z: -0.140 }),
  max: Object.freeze({ x: 0.140, y: 0.225, z: 0.140 }),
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
  name: '溪谷蜂蜜甜酒',
  nameEn: 'Brook Honey Sweet Mead',
  lore: '圆形赤杨木托盘上稳立着一只琥珀釉蜂巢纹粗陶酒壶，壶颈封蘸金黄蜂蜡并塞有软木塞，旁配盛满澄澈金黄蜂蜜酒的厚壁玻璃杯、盛放原生金黄蜂巢蜜块的小瓷碟与带沟槽的木质搅拌蜂蜜棒。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tavern', 'mead', 'honey', 'beverage', 'feast']),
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
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'metallic_forged', 'translucent_crystal']),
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
