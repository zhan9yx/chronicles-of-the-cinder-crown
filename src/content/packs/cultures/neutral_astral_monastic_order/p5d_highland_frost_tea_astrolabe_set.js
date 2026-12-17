/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/p5d_highland_frost_tea_astrolabe_set.js
 * Session 5 Phase 5 - Wave P5F01 (Highland Frost-Tea Astrolabe Set).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c3_as_dish_highland_frost_tea_astrolabe_set`
 * (`pack_c3_culture_astral_monastic_order`):
 * - Octagonal engraved astrolabe brass tea tray with star-degree markings and
 *   meridian ring arc (`metallic_forged`), grounded strictly flush at y = 0
 *   across both LOD0 and LOD1.
 * - Pierced openwork brass charcoal tea warmer with a glowing red-orange ember
 *   core (`emissive_glow`) warming an octagonal frost-white porcelain teapot
 *   painted with cobalt star-chart motifs (`glazed_ceramic`).
 * - Paired with two frost-white porcelain tasting cups filled with limpid
 *   jade-green highland frost-mist tea (`translucent_crystal`), a small brass
 *   dish of silver-tipped frost tea leaves, and gentle rising steam wisps.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_as_dish_highland_frost_tea_astrolabe_set';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_astral_monastic_order';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 44;
const GRID_D = 54;
const CX = 29;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黄铜温炉星纹白瓷壶高山云雾茶',
  nameEn: 'Brass Warmer Star-Porcelain Teapot of Highland Frost-Mist Tea',
  category: 'dish_tableware',
  subCategory: 'culinary_astral_tea',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'steaming_hot', foodSurfaceY: 0.145 }),
  serving: Object.freeze({ portions: 2, style: 'astrolabe_tea_warmer_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tea', 'teapot', 'astrolabe', 'brass_warmer', 'porcelain', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.22, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.22, 0.28]),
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

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}

/**
 * Builds the octagonal engraved astrolabe brass tea tray grounded strictly
 * flush at gy = 0..3 across both LOD0 and LOD1, with concentric degree rings
 * and radial compass lines.
 */
function buildAstrolabeBrassTray(g, pal, isLod1) {
  for (let dz = -23; dz <= 23; dz += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      const od = octDist(dx, dz);
      if (od > 22.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const r = Math.hypot(dx, dz);
      const isRim = od >= 19.6;

      // Grounded base plate (gy = 0..1)
      if (inBounds(x, 0, z)) g.set(x, 0, z, pal.brassDark(x, 0, z), 'metallic_forged');
      if (inBounds(x, 1, z)) g.set(x, 1, z, pal.brassMid(x, 1, z), 'metallic_forged');

      if (isRim) {
        if (inBounds(x, 2, z)) g.set(x, 2, z, pal.brassMid(x, 2, z), 'metallic_forged');
        if (od >= 20.6 && inBounds(x, 3, z)) {
          const isDegreeTick = !isLod1 && ((dx + dz + 40) % 4 === 0);
          const col = isDegreeTick ? pal.brassBright(x, 3, z) : pal.brassRim(x, 3, z);
          g.set(x, 3, z, col, 'metallic_forged');
        }
      } else if (inBounds(x, 2, z)) {
        // Engraved astrolabe star rings & cardinal lines on tray floor (gy = 2)
        const onRing =
          Math.abs(r - 17.5) < 0.7 ||
          Math.abs(r - 12.2) < 0.65 ||
          Math.abs(r - 6.5) < 0.6;
        const onAxis = Math.abs(dx) <= 0.5 || Math.abs(dz) <= 0.5 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.6;
        const col = (onRing || (!isLod1 && onAxis && r > 6.5))
          ? pal.brassBright(x, 2, z)
          : pal.brassTrayFloor(x, 2, z);
        g.set(x, 2, z, col, 'metallic_forged');
      }
    }
  }
}

/**
 * Builds the pierced openwork brass charcoal tea warmer stove (`gy = 3..11`)
 * with glowing red-orange embers (`emissive_glow`) visible through arched
 * openwork vents, plus a curved brass astrolabe meridian arc rising behind it.
 */
function buildBrassTeaWarmer(g, pal, isLod1) {
  const wx = CX - 6;
  const wz = CZ - 4;

  // Warmer base plinth & pierced octagonal openwork walls (`gy = 3..11`)
  for (let y = 3; y <= 11; y += 1) {
    const rOut = y <= 4 ? 7.6 : y >= 10 ? 7.4 : 7.0;
    const rIn = y <= 4 ? 0 : 5.5;
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const od = octDist(dx, dz);
        if (od > rOut || (rIn > 0 && od < rIn)) continue;
        const x = wx + dx;
        const z = wz + dz;
        if (!inBounds(x, y, z)) continue;

        // Openwork arched ventilation windows on the 4 cardinal sides (gy = 5..8)
        const isVent =
          y >= 5 &&
          y <= 8 &&
          ((Math.abs(dx) <= 2 && Math.abs(dz) >= 5) ||
            (Math.abs(dz) <= 2 && Math.abs(dx) >= 5));
        if (isVent) continue;

        // Top trivet notches at gy = 11
        if (y === 11 && Math.abs(dx) <= 2 && Math.abs(dz) <= 2) continue;
        const col = y === 11 || y === 3 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Glowing red-orange charcoal ember bed inside the warmer (`gy = 5..8`, `emissive_glow`)
  for (let y = 5; y <= 8; y += 1) {
    const rEmber = y === 5 ? 5.2 : y === 6 ? 4.8 : y === 7 ? 3.8 : 2.4;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rEmber) continue;
        const x = wx + dx;
        const z = wz + dz;
        if (!inBounds(x, y, z)) continue;
        const isCoreHot = r < 2.6 || y >= 7;
        const col = isCoreHot ? pal.emberBright(x, y, z) : pal.emberDeep(x, y, z);
        g.set(x, y, z, col, 'emissive_glow');
      }
    }
  }

  // Graceful brass astrolabe meridian arc curving behind the warmer/teapot (`gy = 3..26`)
  const arcR = 13.5;
  const arcCy = 13.5;
  const arcZ = wz - 9;
  for (let deg = -65; deg <= 65; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const ax = Math.round(wx + Math.sin(rad) * arcR);
    const ay = Math.round(arcCy + Math.cos(rad) * arcR);
    for (let dz = 0; dz <= 1; dz += 1) {
      if (isLod1 && dz === 1) continue;
      if (inBounds(ax, ay, arcZ + dz)) {
        const isStarPip = !isLod1 && (deg === 0 || Math.abs(deg) === 40);
        g.set(
          ax,
          ay,
          arcZ + dz,
          isStarPip ? pal.starRuneGlow(ax, ay, arcZ + dz) : pal.brassBright(ax, ay, arcZ + dz),
          isStarPip ? 'emissive_glow' : 'metallic_forged',
        );
      }
    }
  }
  // Short vertical brass pillar anchoring the meridian arc to the tray at -Z (`gy = 3..10`)
  for (let y = 3; y <= 10; y += 1) {
    if (inBounds(wx, y, arcZ)) g.set(wx, y, arcZ, pal.brassMid(wx, y, arcZ), 'metallic_forged');
    if (inBounds(wx + 1, y, arcZ)) g.set(wx + 1, y, arcZ, pal.brassDark(wx + 1, y, arcZ), 'metallic_forged');
  }
}

/**
 * Builds the octagonal frost-white porcelain teapot painted with cobalt-blue
 * star patterns (`gy = 11..28`), seated squarely atop the brass warmer trivet,
 * complete with curved pouring spout, arched handle, and gilded brass finial.
 */
function buildStarPorcelainTeapot(g, pal, isLod1) {
  const px = CX - 6;
  const pz = CZ - 4;

  // Octagonal teapot body profile (`gy = 11..25`)
  const profile = [
    [11, 5.4], [12, 6.2], [13, 6.9], [14, 7.4],
    [15, 7.7], [16, 7.8], [17, 7.7], [18, 7.4],
    [19, 6.9], [20, 6.3], [21, 5.6], [22, 4.9],
    [23, 5.2], [24, 4.4], [25, 3.0],
  ];

  for (const [y, rOut] of profile) {
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const od = octDist(dx, dz);
        if (od > rOut) continue;
        // Hollow interior above gy = 13 below lid gy = 23
        if (y >= 13 && y <= 22 && od < rOut - 1.55) continue;
        const x = px + dx;
        const z = pz + dz;
        if (!inBounds(x, y, z)) continue;

        const theta = Math.atan2(dz, dx);
        const isCobaltBand = y === 12 || y === 21 || y === 23;
        const isStarMotif =
          !isLod1 &&
          y >= 15 &&
          y <= 19 &&
          ((Math.abs(Math.sin(theta * 4)) < 0.22 && y === 17) ||
            (Math.abs(Math.cos(theta * 4)) < 0.18 && (y === 16 || y === 18)));
        let col;
        if (isCobaltBand || isStarMotif) {
          col = pal.cobaltStar(x, y, z);
        } else if (y >= 23) {
          col = pal.porcelainFrost(x, y, z);
        } else {
          col = pal.porcelainWhite(x, y, z);
        }
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Gilded brass lotus-star lid finial (`gy = 26..28`, `metallic_forged`)
  lathe(
    g,
    px,
    pz,
    [
      [26, 1.8],
      [27, 2.0],
      [28, 1.1],
    ],
    pal.brassBright,
    'metallic_forged',
  );

  // Graceful S-curved porcelain pouring spout extending toward (+X, +Z) (`gy = 14..23`)
  for (let s = 0; s <= 11; s += 1) {
    const t = s / 11;
    const sx = Math.round(px + 6.5 + t * 5.8);
    const sz = Math.round(pz + t * 3.0);
    const sy = Math.round(14.5 + t * 8.2 + Math.sin(t * Math.PI) * 1.1);
    const rSpout = 1.65 - t * 0.55;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.hypot(dy, dz) > rSpout) continue;
        const x = sx;
        const y = sy + dy;
        const z = sz + dz;
        if (!inBounds(x, y, z)) continue;
        const col = s >= 10 ? pal.cobaltStar(x, y, z) : pal.porcelainWhite(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Arched porcelain teapot handle along -X (`gy = 14..22`)
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const ang = -Math.PI * 0.45 + t * Math.PI * 0.90;
    const hx = Math.round(px - 6.8 - Math.cos(ang) * 4.4);
    const hy = Math.round(18.0 + Math.sin(ang) * 4.8);
    for (let dz = -1; dz <= 1; dz += 1) {
      if (isLod1 && dz === 1) continue;
      if (inBounds(hx, hy, pz + dz)) {
        g.set(hx, hy, pz + dz, pal.porcelainFrost(hx, hy, pz + dz), 'glazed_ceramic');
      }
      if (inBounds(hx, hy + 1, pz + dz)) {
        g.set(hx, hy + 1, pz + dz, pal.porcelainWhite(hx, hy + 1, pz + dz), 'glazed_ceramic');
      }
    }
  }
}

/**
 * Builds two frost-white porcelain tasting cups with cobalt star rims
 * (`gy = 3..10`), filled with limpid jade-green highland frost-mist tea
 * (`translucent_crystal`).
 */
function buildPorcelainTeaCups(g, pal, isLod1) {
  const cups = [
    { cx: CX + 11, cz: CZ - 4 },
    { cx: CX + 9, cz: CZ + 9 },
  ];

  for (const cup of cups) {
    for (let y = 3; y <= 10; y += 1) {
      const t = (y - 3) / 7;
      const rOut = y === 3 ? 3.2 : 3.6 + t * 1.45;
      const rIn = y <= 4 ? 0 : rOut - 1.15;
      for (let dz = -6; dz <= 6; dz += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const r = Math.hypot(dx, dz);
          if (r > rOut) continue;
          const x = cup.cx + dx;
          const z = cup.cz + dz;
          if (!inBounds(x, y, z)) continue;

          if (r >= rIn || y <= 4) {
            const isRimBlue = y === 10 || (y === 9 && r > rOut - 0.8);
            const col = isRimBlue ? pal.cobaltStar(x, y, z) : pal.porcelainWhite(x, y, z);
            g.set(x, y, z, col, 'glazed_ceramic');
          } else if (y <= 8) {
            // Limpid jade-green highland frost-mist tea liquid
            const isTeaLeaf = !isLod1 && y === 8 && Math.hypot(dx - 0.5, dz + 0.5) < 1.3;
            if (isTeaLeaf) {
              g.set(x, y, z, pal.teaLeafJade(x, y, z), 'glazed_ceramic');
            } else {
              const col = y === 8 ? pal.teaBrothTop(x, y, z) : pal.teaBrothDeep(x, y, z);
              g.set(x, y, z, col, 'translucent_crystal');
            }
          }
        }
      }
    }
  }
}

/**
 * Builds a small octagonal brass tea-leaf presentation saucer holding a neat
 * mound of silver-tipped highland frost tea leaves (`gy = 3..7`).
 */
function buildFrostTeaLeafDish(g, pal, isLod1) {
  const dx0 = CX - 8;
  const dz0 = CZ + 11;

  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const od = octDist(dx, dz);
      if (od > 5.0) continue;
      const x = dx0 + dx;
      const z = dz0 + dz;
      if (inBounds(x, 3, z)) g.set(x, 3, z, pal.brassDark(x, 3, z), 'metallic_forged');
      if (od >= 3.9 && inBounds(x, 4, z)) {
        g.set(x, 4, z, pal.brassBright(x, 4, z), 'metallic_forged');
      }
      // Mound of silver-tipped frost tea leaves inside the dish (`gy = 4..6`)
      const r = Math.hypot(dx, dz);
      if (r <= 3.3) {
        const h = r < 1.6 ? 6 : 5;
        for (let y = 4; y <= h; y += 1) {
          if (!inBounds(x, y, z)) continue;
          const isFrostTip = !isLod1 && y === h && ((dx * 17 + dz * 23) & 3) === 0;
          const col = isFrostTip ? pal.teaFrostSilver(x, y, z) : pal.teaLeafJade(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Builds gentle rising translucent steam wisps curling up from the teapot
 * spout and warm porcelain tea cups (`translucent_crystal`, LOD0 only).
 */
function buildSteamWisps(g, pal, isLod1) {
  if (isLod1) return;
  const plumes = [
    { x0: CX + 6, z0: CZ - 1, yStart: 24, yEnd: 36, ampX: 1.5, ampZ: 1.2, phase: 0.3 },
    { x0: CX + 11, z0: CZ - 4, yStart: 12, yEnd: 23, ampX: 1.3, ampZ: 1.2, phase: 2.1 },
    { x0: CX + 9, z0: CZ + 9, yStart: 12, yEnd: 22, ampX: 1.2, ampZ: 1.3, phase: 4.0 },
  ];
  for (const p of plumes) {
    for (let y = p.yStart; y <= p.yEnd; y += 1) {
      const t = (y - p.yStart) / Math.max(1, p.yEnd - p.yStart);
      const wx = Math.round(p.x0 + Math.sin(t * Math.PI * 2.1 + p.phase) * p.ampX);
      const wz = Math.round(p.z0 + Math.cos(t * Math.PI * 1.8 + p.phase) * p.ampZ);
      if (inBounds(wx, y, wz)) {
        g.set(wx, y, wz, pal.steamWisp(wx, y, wz), 'translucent_crystal');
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
    brassDark: paint('metal', 0x7c5a22),
    brassTrayFloor: paint('metal', 0x99722c),
    brassMid: paint('metal', 0xb88b36),
    brassRim: paint('metal', 0xc99c42),
    brassBright: paint('metal', 0xe6be5c),
    porcelainWhite: paint('glaze', 0xf2f6f8),
    porcelainFrost: paint('glaze', 0xdcebf2),
    cobaltStar: paint('glaze', 0x2c4e8a),
    teaBrothDeep: paint('glaze', 0x56a878),
    teaBrothTop: paint('glaze', 0x86d49c),
    teaLeafJade: paint('glaze', 0x3b6e4a),
    teaFrostSilver: paint('glaze', 0xc6ded6),
    emberDeep: paint('glaze', 0xd94214),
    emberBright: paint('glaze', 0xff9426),
    starRuneGlow: paint('glaze', 0x8ce4ff),
    steamWisp: paint('glaze', 0xe2eef5),
  };

  // 1. Octagonal engraved astrolabe brass tea tray grounded at gy = 0..3
  buildAstrolabeBrassTray(g, pal, isLod1);

  // 2. Pierced brass charcoal warmer stove with glowing ember core & meridian arc
  buildBrassTeaWarmer(g, pal, isLod1);

  // 3. Octagonal frost-white star-porcelain teapot
  buildStarPorcelainTeapot(g, pal, isLod1);

  // 4. Two porcelain tasting cups filled with limpid jade-green highland tea
  buildPorcelainTeaCups(g, pal, isLod1);

  // 5. Small brass dish of silver-tipped frost tea leaves
  buildFrostTeaLeafDish(g, pal, isLod1);

  // 6. Gentle rising translucent steam wisps
  buildSteamWisps(g, pal, isLod1);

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
  max: Object.freeze({ x: 0.140, y: 0.220, z: 0.140 }),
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
  name: '黄铜温炉星纹白瓷壶高山云雾茶',
  nameEn: 'Brass Warmer Star-Porcelain Teapot of Highland Frost-Mist Tea',
  lore: '镌刻星轨度数的八角黄铜茶盘上，镂空红炭小铜炉温着青花星纹八角白瓷执壶，旁列两只白瓷品茗杯，茶汤澄碧透亮，饮之驱散高寒夜露、耳目清明。',
  category: 'dish_tableware',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'tea', 'astrolabe', 'brass_warmer', 'astral_monastic']),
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
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'glazed_ceramic', 'translucent_crystal', 'emissive_glow']),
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
