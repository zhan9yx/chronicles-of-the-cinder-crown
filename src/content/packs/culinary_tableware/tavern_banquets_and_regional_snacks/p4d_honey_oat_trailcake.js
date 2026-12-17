/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_honey_oat_trailcake.js
 * Session 5 Phase 4 (Wave P4F14 / Seat neon04) standalone culinary tableware module:
 * `c11_snk_honey_oat_trailcake` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Honey Oat Trailcake (蜂蜜燕麦行军饼):
 * - Live-edge circular oak wood platter with bark rim strictly grounded at y = 0
 *   and lined with warm cream oiled parchment paper (`glazed_ceramic`), stacked
 *   with four thick golden-brown baked oat and dried-fruit trailcakes pressed
 *   with rolled oat flakes, roasted walnut pieces, ruby dried cranberries, and
 *   pulled amber honey glaze drips (`translucent_crystal`), accompanied by a
 *   two-tone glazed stoneware honey pot brimming with amber honey (`glazed_ceramic`
 *   + `translucent_crystal`) and a forged brass honey spreader knife
 *   (`metallic_forged`).
 */

import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_snk_honey_oat_trailcake';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 22;
const GRID_D = 54;
const BOARD_CX = 25;
const BOARD_CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '蜂蜜燕麦行军饼',
  category: 'small_prop',
  subCategory: 'culinary_snack',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 4, style: 'ration_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['snack', 'trailcake', 'oat', 'honey', 'ration', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.12, 0.3]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.12, 0.3]),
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
 * Stamps the live-edge circular wood platter strictly grounded at gy = 0 with
 * rugged dark bark outer rim and tree-ring grain, topped with a folded square
 * of cream oiled parchment paper.
 */
function buildLiveEdgeWoodPlatter(g, pal) {
  for (let z = 4; z <= GRID_D - 5; z += 1) {
    for (let x = 2; x <= 48; x += 1) {
      const dx = x - BOARD_CX;
      const dz = z - BOARD_CZ;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      // Organic live-edge wood slab contour
      const maxR = 20.2 + 0.6 * Math.sin(ang * 5 + 0.5) + 0.4 * Math.cos(ang * 7 - 0.3);
      if (r > maxR) continue;

      for (let y = 0; y <= 2; y += 1) {
        const isBark = r >= maxR - 1.55;
        let col;
        if (isBark) {
          col = y === 1 && hash2D(x, z, 11) > 0.5 ? pal.barkMid(x, y, z) : pal.barkDark(x, y, z);
        } else if (y === 0) {
          col = pal.woodDark(x, y, z);
        } else {
          // Concentric annual growth rings on top surface
          const ring = Math.floor(r * 0.65) % 3;
          col = ring === 0 ? pal.woodRing(x, y, z) : (ring === 1 ? pal.woodLight(x, y, z) : pal.woodMid(x, y, z));
        }
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Diagonal square oiled parchment paper liner at gy = 3
  const cosA = Math.cos(0.24);
  const sinA = Math.sin(0.24);
  for (let z = 9; z <= 45; z += 1) {
    for (let x = 7; x <= 43; x += 1) {
      const dx = x - BOARD_CX;
      const dz = z - BOARD_CZ;
      const u = dx * cosA + dz * sinA;
      const v = -dx * sinA + dz * cosA;
      if (Math.abs(u) <= 13.8 && Math.abs(v) <= 13.8) {
        const isEdge = Math.abs(u) >= 12.8 || Math.abs(v) >= 12.8;
        const col = isEdge ? pal.paperFold(x, 3, z) : pal.paperCream(x, 3, z);
        g.set(x, 3, z, col, 'glazed_ceramic');
      }
    }
  }
}

/**
 * Stamps a single thick golden-brown baked oat & dried-fruit trailcake block
 * pressed with rolled oat flakes, roasted walnut chunks, dried cranberries,
 * and a pulled translucent amber honey glaze layer (`translucent_crystal`).
 */
function stampOatTrailcake(g, cfg, pal, isLod1) {
  const { cx, cz, yBase, height, halfW, halfD, yaw, hasHoneyDrizzle } = cfg;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  const pad = Math.ceil(Math.hypot(halfW, halfD)) + 2;
  for (let dy = 0; dy < height; dy += 1) {
    const gy = yBase + dy;
    if (gy < 3 || gy >= GRID_H - 1) continue;
    const isTop = dy === height - 1;
    const isBottom = dy === 0;

    for (let dz = -pad; dz <= pad; dz += 1) {
      for (let dx = -pad; dx <= pad; dx += 1) {
        const u = dx * cosY + dz * sinY;
        const v = -dx * sinY + dz * cosY;

        // Softly beveled rectangular trailcake cross-section
        const bevel = isTop || isBottom ? 0.65 : 0.0;
        const qx = Math.max(0, Math.abs(u) - (halfW - 1.2 - bevel));
        const qz = Math.max(0, Math.abs(v) - (halfD - 1.2 - bevel));
        if (Math.hypot(qx, qz) > 1.2) continue;

        const gx = Math.round(cx + dx);
        const gz = Math.round(cz + dz);
        if (gx < 2 || gx >= GRID_W - 2 || gz < 2 || gz >= GRID_D - 2) continue;

        const h = hash2D(gx * 5 + dy * 3, gz * 7, 43);
        const isOuterSide = Math.abs(u) >= halfW - 1.1 || Math.abs(v) >= halfD - 1.1;

        if (isTop) {
          // Pressed oat flakes, roasted walnut pieces & ruby dried cranberries on top
          if (h > 0.86) {
            g.set(gx, gy, gz, pal.cranberryBright(gx, gy, gz), 'glazed_ceramic');
          } else if (h > 0.72) {
            g.set(gx, gy, gz, h > 0.79 ? pal.walnutDark(gx, gy, gz) : pal.walnutMid(gx, gy, gz), 'glazed_ceramic');
          } else if (h > 0.50) {
            g.set(gx, gy, gz, pal.oatFlake(gx, gy, gz), 'glazed_ceramic');
          } else {
            g.set(gx, gy, gz, pal.oatLight(gx, gy, gz), 'glazed_ceramic');
          }

          // Pulled translucent amber honey glaze layer across the top center
          const inGlaze = Math.abs(u) <= halfW - 1.4 && Math.abs(v) <= halfD - 1.4;
          const wave = Math.sin(u * 0.7 + v * 0.5);
          if (inGlaze && (wave > -0.15 || hasHoneyDrizzle)) {
            const glazeY = gy + 1;
            if (glazeY < GRID_H - 1 && (!isLod1 || (gx + gz) % 2 === 0)) {
              const gCol = wave > 0.45 ? pal.honeyHighlight(gx, glazeY, gz) : pal.honeyAmber(gx, glazeY, gz);
              g.set(gx, glazeY, gz, gCol, 'translucent_crystal');
            }
          }
        } else {
          // Dense golden-brown baked oat interior & crisp toasted crust sides
          let col;
          if (isOuterSide) {
            col = h > 0.78 ? pal.oatFlake(gx, gy, gz) : pal.oatCrust(gx, gy, gz);
          } else {
            if (h > 0.90) col = pal.cranberryDeep(gx, gy, gz);
            else if (h > 0.76) col = pal.walnutMid(gx, gy, gz);
            else col = pal.oatBase(gx, gy, gz);
          }
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Thick amber honey drizzle dripping down two edges of the hero cake
  if (hasHoneyDrizzle) {
    const dripAnchors = [
      [halfW - 0.3, 1.2],
      [-1.5, halfD - 0.3],
      [2.2, -halfD + 0.3],
    ];
    for (const [du, dv] of dripAnchors) {
      const rx = du * cosY - dv * sinY;
      const rz = du * sinY + dv * cosY;
      const gx = Math.round(cx + rx);
      const gz = Math.round(cz + rz);
      for (let y = yBase; y <= yBase + height; y += 1) {
        if (y >= 4 && y < GRID_H - 1 && gx >= 2 && gx < GRID_W - 2 && gz >= 2 && gz < GRID_D - 2) {
          g.set(gx, y, gz, y === yBase + height ? pal.honeyHighlight(gx, y, gz) : pal.honeyAmber(gx, y, gz), 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Stamps the petite two-tone glazed stoneware honey pot strictly grounded at
 * gy = 0 (`glazed_ceramic`), brimming with glowing translucent amber honey
 * (`translucent_crystal`) and a single honey drip down its lip.
 */
function buildCeramicHoneyPot(g, pal) {
  const pcx = 52;
  const pcz = 19;

  for (let y = 0; y <= 13; y += 1) {
    // Classic rounded honey pot profile: grounded foot -> plump belly -> narrow neck -> flared lip
    let rOut;
    if (y === 0) rOut = 4.3;
    else if (y <= 3) rOut = 4.6 + y * 0.55;
    else if (y <= 7) rOut = 6.2 - (y - 5) * (y - 5) * 0.08;
    else if (y <= 10) rOut = 5.6 - (y - 7) * 0.48;
    else if (y === 11) rOut = 4.5;
    else rOut = 5.1;

    const rIn = y <= 2 ? -1 : Math.max(2.6, rOut - 1.4);

    for (let z = pcz - 7; z <= pcz + 7; z += 1) {
      for (let x = pcx - 7; x <= pcx + 7; x += 1) {
        const r = Math.hypot(x - pcx, z - pcz);
        if (r > rOut) continue;

        if (r >= rIn || y <= 2) {
          // Two-tone rustic stoneware: warm terracotta base + cream-dipped upper glaze
          let col;
          if (y === 0) {
            col = pal.potClayDark(x, y, z);
          } else if (y <= 6) {
            col = r >= rOut - 1.0 && y <= 3 ? pal.potClayDark(x, y, z) : pal.potClay(x, y, z);
          } else if (y === 7) {
            // Wavy dipped glaze transition line
            col = (x + z) % 2 === 0 ? pal.potGlaze(x, y, z) : pal.potClay(x, y, z);
          } else {
            col = y >= 12 ? pal.potCream(x, y, z) : pal.potGlaze(x, y, z);
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 9 && y <= 12) {
          // Brimming translucent amber honey inside the pot
          const col = y === 12 ? pal.honeyHighlight(x, y, z) : pal.honeyAmber(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // Glossy amber honey drip trailing down the front-left lip of the pot
  for (let y = 7; y <= 13; y += 1) {
    const dx = y >= 11 ? -4 : -5;
    const dz = 2;
    g.set(pcx + dx, y, pcz + dz, y >= 11 ? pal.honeyHighlight(pcx + dx, y, pcz + dz) : pal.honeyDeep(pcx + dx, y, pcz + dz), 'translucent_crystal');
  }
}

/**
 * Stamps the forged brass honey spreader knife resting beside the board &
 * honey pot, strictly grounded at gy = 0 (`metallic_forged`), with a dab of
 * amber honey on its rounded blade tip.
 */
function buildBrassSpreaderKnife(g, pal) {
  const baseX = 51.5;
  const baseZ = 37.5;
  const yaw = -0.32;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Spreader runs from u = -8 (rounded blade tip) to u = +9 (handle butt)
  for (let u = -8; u <= 9; u += 1) {
    let halfW;
    if (u <= -6) halfW = 1.4;
    else if (u <= -1) halfW = 1.8; // Wide flat butter/honey spreader blade
    else if (u <= 1) halfW = 0.8; // Narrow brass bolster neck
    else halfW = 1.15; // Contoured forged brass handle

    const maxV = Math.ceil(halfW);
    for (let v = -maxV; v <= maxV; v += 1) {
      if (Math.abs(v) > halfW) continue;
      const gx = Math.round(baseX + v * cosY - u * sinY);
      const gz = Math.round(baseZ + v * sinY + u * cosY);
      if (gx < 2 || gx >= GRID_W - 2 || gz < 2 || gz >= GRID_D - 2) continue;

      if (u <= -1) {
        // Flat rounded brass blade slightly raised at gy = 1 (grounded via bolster/handle)
        g.set(gx, 1, gz, pal.brassBright(gx, 1, gz), 'metallic_forged');
        if (u >= -3) {
          g.set(gx, 0, gz, pal.brassDark(gx, 0, gz), 'metallic_forged');
        }
      } else {
        // Weighted forged brass handle strictly grounded at gy = 0..1
        g.set(gx, 0, gz, pal.brassDark(gx, 0, gz), 'metallic_forged');
        g.set(gx, 1, gz, u <= 1 ? pal.brassBright(gx, 1, gz) : pal.brassMid(gx, 1, gz), 'metallic_forged');
      }
    }
  }

  // Small glistening dab of amber honey on the spreader blade tip
  for (let u = -7; u <= -5; u += 1) {
    const gx = Math.round(baseX - u * sinY);
    const gz = Math.round(baseZ + u * cosY);
    g.set(gx, 2, gz, pal.honeyAmber(gx, 2, gz), 'translucent_crystal');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    barkDark: paint('timber', 0x3d2617),
    barkMid: paint('timber', 0x5c3b24),
    woodDark: paint('timber', 0x734a28),
    woodMid: paint('timber', 0xa67342),
    woodLight: paint('timber', 0xc9965d),
    woodRing: paint('timber', 0x8c5b30),

    paperCream: paint('silk', 0xf5ebd6),
    paperFold: paint('silk', 0xe0ceb0),

    oatBase: paint('timber', 0xb87b39),
    oatCrust: paint('timber', 0x8a4f1c),
    oatLight: paint('plaster', 0xd9a45b),
    oatFlake: paint('plaster', 0xf0d9a3),

    walnutDark: paint('timber', 0x573218),
    walnutMid: paint('timber', 0x7d4c26),
    cranberryBright: paint('glaze', 0xa31a2e),
    cranberryDeep: paint('glaze', 0x6b0e1c),

    honeyDeep: paint('glaze', 0xb5660e),
    honeyAmber: paint('glaze', 0xe08d19),
    honeyHighlight: paint('glaze', 0xffcc4d),

    potClayDark: paint('ashlar', 0x753c22),
    potClay: paint('ashlar', 0xa35a36),
    potGlaze: paint('glaze', 0xd9c7a8),
    potCream: paint('glaze', 0xf0e6d2),

    brassDark: paint('metal', 0x8a651e),
    brassMid: paint('metal', 0xba8f34),
    brassBright: paint('metal', 0xe6c15c),
  };

  // 1. Live-edge circular wood platter grounded at gy = 0 with parchment paper
  buildLiveEdgeWoodPlatter(g, pal);

  // 2. Four thick stacked honey-oat dried-fruit trailcakes with amber honey glaze
  const cakes = [
    { cx: 19.5, cz: 20.0, yBase: 4, height: 5, halfW: 5.5, halfD: 4.6, yaw: 0.14, hasHoneyDrizzle: false },
    { cx: 20.5, cz: 32.5, yBase: 4, height: 5, halfW: 5.5, halfD: 4.6, yaw: -0.18, hasHoneyDrizzle: false },
    { cx: 32.5, cz: 27.5, yBase: 4, height: 5, halfW: 5.4, halfD: 4.6, yaw: 0.26, hasHoneyDrizzle: false },
    // Top hero trailcake stacked diagonally across the base trio with rich honey drips
    { cx: 24.5, cz: 26.0, yBase: 9, height: 5, halfW: 5.4, halfD: 4.5, yaw: -0.34, hasHoneyDrizzle: true },
  ];
  for (const cfg of cakes) {
    stampOatTrailcake(g, cfg, pal, isLod1);
  }

  // 3. Petite two-tone glazed stoneware honey pot brimming with amber honey
  buildCeramicHoneyPot(g, pal);

  // 4. Forged brass honey spreader knife resting beside the board
  buildBrassSpreaderKnife(g, pal);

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
  min: Object.freeze({ x: -0.174, y: 0, z: -0.138 }),
  max: Object.freeze({ x: 0.174, y: 0.096, z: 0.138 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '蜂蜜燕麦行军饼',
  nameEn: 'Honey Oat Trailcake',
  lore: '带树皮切边的原木圆盘衬以米白油纸稳贴桌面，盘中叠放四块金褐厚实的燕麦干果方糕，表面压满燕麦片、核桃仁与蔓越莓干并淋覆拉丝琥珀蜜糖釉层，旁配双色釉小陶蜜罐与黄铜小抹刀。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'snack', 'trailcake', 'oat', 'honey', 'ration', 'plate', 'small_prop']),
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
