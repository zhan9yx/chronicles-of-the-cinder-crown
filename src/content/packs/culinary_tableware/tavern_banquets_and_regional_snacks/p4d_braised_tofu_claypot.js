/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_braised_tofu_claypot.js
 * Session 5 Phase 4 (Wave P4F11 / Seat neon03) standalone Culinary V3.2 module:
 * `c11_snk_braised_tofu_claypot` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Braised Tofu Claypot (`红烧豆腐砂锅` / `Braised Tofu Claypot`):
 * - Dark-brown glazed earthenware claypot reinforced with a traditional iron
 *   wire hoop (`metallic_forged`) and stubby pouring handle, seated squarely
 *   on a woven straw trivet grounded flush at y = 0 across both LOD0 and LOD1.
 * - Brimming with golden seared braised tofu cubes, scored shiitake mushroom
 *   slices, tender jade bok choy hearts, glistening rich red-brown braising
 *   sauce (`translucent_crystal`), chopped green scallions, and scarlet chili
 *   rings, with its domed glazed lid leaning neatly against the side.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_braised_tofu_claypot';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 26;
const GRID_D = 50;
const CX = 22;
const CZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '红烧豆腐砂锅',
  nameEn: 'Braised Tofu Claypot',
  category: 'small_prop',
  subCategory: 'culinary_stew',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 3, style: 'claypot_stew' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['stew', 'claypot', 'tofu', 'hot_dish', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.15, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.15, 0.30]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

/**
 * Stamps the woven golden straw trivet mat grounded strictly flat at gy = 0..1.
 */
function buildStrawTrivet(g, pal) {
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 16.8) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const coil = Math.floor(r / 2.2) % 2 === 0;
      const ang = Math.atan2(dz, dx);
      const weave = Math.sin(ang * 14 + r * 1.4) > 0;
      const col = (coil !== weave) ? pal.strawGold(x, 0, z) : pal.strawWarm(x, 0, z);
      g.set(x, 0, z, pal.strawDeep(x, 0, z), 'fiber_twine');
      g.set(x, 1, z, col, 'matte_organic');
    }
  }
}

/**
 * Sculpts the dark-brown glazed earthenware claypot with unglazed lower foot,
 * iron wire reinforcement hoop (`metallic_forged`), and stubby side handle.
 */
function buildClaypotBody(g, pal, isLod1) {
  // Unglazed terracotta lower base resting atop straw trivet (gy = 2..4)
  lathe(
    g,
    CX,
    CZ,
    [
      [2, 11.4],
      [3, 12.6],
      [4, 13.8],
    ],
    pal.clayRaw,
    'ceramic_stoneware',
  );

  // Dark-brown glazed pot walls hollowing out above gy = 6 (gy = 5..15)
  const wallProfile = [
    [5, 14.8, 0],
    [6, 15.6, 12.2],
    [7, 16.1, 13.0],
    [8, 16.3, 13.4],
    [9, 16.3, 13.5],
    [10, 16.1, 13.4],
    [11, 15.8, 13.2],
    [12, 15.4, 12.9],
    [13, 15.0, 12.6],
    [14, 15.5, 12.6],
    [15, 15.8, 13.2],
  ];

  for (const [y, rOut, rIn] of wallProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = CX + dx;
        const z = CZ + dz;
        // Classic twisted iron wire reinforcement band encircling the pot belly at gy = 9..10
        const isWireBand = (y === 9 || y === 10) && r >= rOut - 0.95;
        if (isWireBand) {
          g.set(x, y, z, pal.ironWire(x, y, z), 'metallic_forged');
        } else if (y === 15 && r >= rIn && r <= rIn + 1.0) {
          g.set(x, y, z, pal.clayLip(x, y, z), 'ceramic_stoneware');
        } else {
          const glazeCol = y >= 13 ? pal.potGlazeBright(x, y, z) : pal.potGlazeDark(x, y, z);
          g.set(x, y, z, glazeCol, 'glazed_ceramic');
        }
      }
    }
  }

  // Stubby glazed claypot handle extending to the left (-X, x = 2..8, y = 10..13)
  for (let x = 2; x <= 8; x += 1) {
    const t = (8 - x) / 6;
    const halfZ = Math.round(2.4 - t * 0.5);
    const yMid = Math.round(11.5 + t * 1.4);
    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const gy = yMid + dy;
        const gz = CZ + dz;
        const isWire = !isLod1 && x === 7 && Math.abs(dz) === halfZ;
        g.set(x, gy, gz, isWire ? pal.ironWire(x, gy, gz) : pal.potGlazeDark(x, gy, gz), isWire ? 'metallic_forged' : 'glazed_ceramic');
      }
    }
  }
}

/**
 * Fills the claypot with rich glossy red-brown braising sauce (`translucent_crystal`),
 * golden seared tofu cubes, scored shiitake mushrooms, jade bok choy hearts,
 * chopped green scallions, and bright scarlet chili rings.
 */
function buildBraisedTofuStew(g, pal, isLod1) {
  // 1. Thick glossy braised soy-caramel broth base (gy = 7..13)
  for (let y = 7; y <= 13; y += 1) {
    const maxR = y <= 11 ? 13.0 : 12.6;
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        if (Math.hypot(dx, dz) > maxR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (y <= 11) {
          g.set(x, y, z, pal.sauceDeep(x, y, z), 'glazed_amber');
        } else {
          // Glossy translucent red-amber braised sauce surface (gy = 12..13)
          const sCol = y === 13 ? pal.sauceGloss(x, y, z) : pal.sauceRich(x, y, z);
          g.set(x, y, z, sCol, 'translucent_crystal');
        }
      }
    }
  }

  // 2. Plump golden pan-seared braised tofu cubes nestled across the pot (gy = 12..16)
  const tofuPieces = [
    { x: CX - 5, z: CZ - 5, y: 12, ang: 0.22, h: 4 },
    { x: CX + 4, z: CZ - 6, y: 12, ang: -0.35, h: 4 },
    { x: CX - 7, z: CZ + 3, y: 12, ang: 0.55, h: 4 },
    { x: CX + 1, z: CZ - 1, y: 13, ang: 0.14, h: 4 },
    { x: CX + 7, z: CZ + 2, y: 12, ang: -0.20, h: 4 },
    { x: CX - 2, z: CZ + 7, y: 12, ang: 0.42, h: 4 },
    { x: CX + 5, z: CZ + 7, y: 12, ang: -0.48, h: 3 },
    { x: CX - 2, z: CZ - 8, y: 12, ang: 0.10, h: 3 },
  ];

  for (const tp of tofuPieces) {
    const ca = Math.cos(tp.ang);
    const sa = Math.sin(tp.ang);
    for (let dy = 0; dy < tp.h; dy += 1) {
      const gy = tp.y + dy;
      for (let u = -2; u <= 2; u += 1) {
        for (let v = -2; v <= 2; v += 1) {
          const gx = Math.round(tp.x + u * ca - v * sa);
          const gz = Math.round(tp.z + u * sa + v * ca);
          if (Math.hypot(gx - CX, gz - CZ) > 12.2) continue;
          const isRim = Math.abs(u) === 2 || Math.abs(v) === 2;
          const isTop = dy === tp.h - 1;
          if (isTop && isRim && !isLod1) {
            // Glazed soy-sauce sheen clinging to the seared tofu corners
            g.set(gx, gy, gz, pal.sauceGloss(gx, gy, gz), 'translucent_crystal');
          } else if (isTop) {
            g.set(gx, gy, gz, isRim ? pal.tofuSear(gx, gy, gz) : pal.tofuGold(gx, gy, gz), 'matte_organic');
          } else {
            g.set(gx, gy, gz, isRim ? pal.tofuSear(gx, gy, gz) : pal.tofuCream(gx, gy, gz), 'matte_organic');
          }
        }
      }
    }
  }

  // 3. Cross-scored shiitake mushroom caps nestled between tofu cubes (gy = 13..16)
  const mushrooms = isLod1
    ? [
        [CX - 6, CZ - 1],
        [CX + 6, CZ - 2],
        [CX - 1, CZ + 3],
      ]
    : [
        [CX - 6, CZ - 1],
        [CX + 6, CZ - 2],
        [CX - 1, CZ + 3],
        [CX + 2, CZ - 7],
      ];

  for (const [mx, mz] of mushrooms) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 2.4) continue;
        const gx = mx + dx;
        const gz = mz + dz;
        g.set(gx, 14, gz, pal.shiitakeGill(gx, 14, gz), 'matte_organic');
        if (d <= 2.1) {
          const isCrossScore = !isLod1 && (dx === 0 || dz === 0) && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
          g.set(gx, 15, gz, isCrossScore ? pal.shiitakeGill(gx, 15, gz) : pal.shiitakeCap(gx, 15, gz), 'matte_organic');
        }
        if (d <= 1.2) {
          g.set(gx, 16, gz, pal.shiitakeCap(gx, 16, gz), 'matte_organic');
        }
      }
    }
  }

  // 4. Tender jade bok choy hearts tucked along the rim (gy = 13..16)
  const greens = [
    { x: CX - 8, z: CZ - 5, ang: 0.7 },
    { x: CX + 8, z: CZ + 5, ang: -2.4 },
    { x: CX - 5, z: CZ + 8, ang: 1.9 },
  ];
  for (const gr of greens) {
    const ca = Math.cos(gr.ang);
    const sa = Math.sin(gr.ang);
    for (let u = -2; u <= 3; u += 1) {
      for (let v = -1; v <= 1; v += 1) {
        const gx = Math.round(gr.x + u * ca - v * sa);
        const gz = Math.round(gr.z + u * sa + v * ca);
        if (Math.hypot(gx - CX, gz - CZ) > 12.2) continue;
        const gy = u >= 1 ? 15 : 14;
        const col = u <= 0 ? pal.bokChoyStalk(gx, gy, gz) : (Math.abs(v) === 1 ? pal.bokChoyBright(gx, gy, gz) : pal.bokChoyLeaf(gx, gy, gz));
        g.set(gx, gy, gz, col, 'matte_organic');
      }
    }
  }

  // 5. Fresh chopped emerald scallions & scarlet chili rings sprinkled across top (gy = 16..17)
  const scallions = isLod1
    ? [[CX - 2, CZ - 3], [CX + 3, CZ + 1], [CX - 4, CZ + 4], [CX + 1, CZ - 5]]
    : [[CX - 2, CZ - 3], [CX + 3, CZ + 1], [CX - 4, CZ + 4], [CX + 1, CZ - 5], [CX + 6, CZ - 5], [CX - 6, CZ + 2], [CX + 4, CZ + 5], [CX, CZ + 1]];
  for (const [sx, sz] of scallions) {
    g.set(sx, 16, sz, pal.scallionBright(sx, 16, sz), 'foliage_herb');
    if (!isLod1) g.set(sx + 1, 16, sz, pal.scallionDark(sx + 1, 16, sz), 'foliage_herb');
  }

  const chilies = isLod1
    ? [[CX + 1, CZ - 1], [CX - 5, CZ - 4], [CX + 5, CZ + 3]]
    : [[CX + 1, CZ - 1], [CX - 5, CZ - 4], [CX + 5, CZ + 3], [CX - 2, CZ + 6], [CX + 3, CZ - 6]];
  for (const [cx0, cz0] of chilies) {
    g.set(cx0, 17, cz0, pal.chiliRed(cx0, 17, cz0), 'matte_organic');
    if (!isLod1) {
      g.set(cx0 + 1, 17, cz0, pal.chiliRed(cx0 + 1, 17, cz0), 'matte_organic');
      g.set(cx0, 17, cz0 + 1, pal.chiliBright(cx0, 17, cz0 + 1), 'matte_organic');
    }
  }
}

/**
 * Sculpts the domed dark-brown glazed claypot lid leaning neatly against the
 * right side of the claypot, grounded cleanly at gy = 0.
 */
function buildLeaningLid(g, pal) {
  // Lid center plane tilted at ~68 degrees leaning against the right pot wall
  const baseX = 44;
  const baseY = 9;
  const baseZ = CZ;
  const lidR = 9.5;
  // Normal pointing outward toward +X / +Y
  const nx = 0.92;
  const ny = 0.39;
  const tx = -ny;
  const ty = nx;

  for (let u = -10; u <= 10; u += 1) {
    for (let v = -10; v <= 10; v += 1) {
      const r = Math.hypot(u, v);
      if (r > lidR) continue;
      const dome = Math.sqrt(Math.max(0, 1 - (r / lidR) ** 2)) * 2.8;
      for (let t = 0; t <= 1; t += 1) {
        const gx = Math.round(baseX + u * tx + (dome + t) * nx);
        const gy = Math.round(baseY + u * ty + (dome + t) * ny);
        const gz = Math.round(baseZ + v);
        if (gx < 1 || gx >= GRID_W - 1 || gy < 0 || gy >= GRID_H - 1 || gz < 1 || gz >= GRID_D - 1) continue;
        const isRim = r >= lidR - 1.3;
        g.set(gx, gy, gz, isRim ? pal.clayLip(gx, gy, gz) : pal.potGlazeDark(gx, gy, gz), isRim ? 'ceramic_stoneware' : 'glazed_ceramic');
      }
    }
  }

  // Round glazed lid knob protruding from lid dome center
  const kx = Math.round(baseX + 4.4 * nx);
  const ky = Math.round(baseY + 4.4 * ny);
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const gx = kx + dx;
        const gy = ky + dy;
        const gz = baseZ + dz;
        if (gx >= 1 && gx < GRID_W - 1 && gy >= 0 && gy < GRID_H - 1) {
          g.set(gx, gy, gz, pal.potGlazeBright(gx, gy, gz), 'glazed_ceramic');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    strawGold: paint('thatch', 0xd6b267),
    strawWarm: paint('thatch', 0xbd9348),
    strawDeep: paint('thatch', 0x8f6b2e),

    clayRaw: paint('plaster', 0x8c6348),
    clayLip: paint('plaster', 0xa67c5e),
    potGlazeDark: paint('glaze', 0x45261b),
    potGlazeBright: paint('glaze', 0x663a28),
    ironWire: paint('metal', 0x6b7078),

    sauceDeep: paint('plaster', 0x661f0e),
    sauceRich: paint('glaze', 0x993214),
    sauceGloss: paint('glaze', 0xc94a1c),

    tofuGold: paint('plaster', 0xe0a548),
    tofuCream: paint('plaster', 0xf2d9a0),
    tofuSear: paint('plaster', 0xa65a1e),

    shiitakeCap: paint('fur', 0x4f3224),
    shiitakeGill: paint('plaster', 0xdcc7a4),

    bokChoyLeaf: paint('silk', 0x358c42),
    bokChoyBright: paint('silk', 0x65c462),
    bokChoyStalk: paint('plaster', 0xe8f0d8),

    scallionDark: paint('silk', 0x267a34),
    scallionBright: paint('silk', 0x5bd466),

    chiliRed: paint('glaze', 0xd92626),
    chiliBright: paint('glaze', 0xff523b),
  };

  // 1. Woven straw heat-trivet mat grounded strictly flat at gy = 0
  buildStrawTrivet(g, pal);

  // 2. Dark-brown glazed earthenware claypot with iron wire hoop & stubby handle
  buildClaypotBody(g, pal, isLod1);

  // 3. Rich glossy red-brown braised tofu stew with mushrooms, bok choy, scallions & chili
  buildBraisedTofuStew(g, pal, isLod1);

  // 4. Domed glazed claypot lid leaning neatly against the side
  buildLeaningLid(g, pal);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.150 }),
  max: Object.freeze({ x: 0.162, y: 0.120, z: 0.150 }),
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
  name: '红烧豆腐砂锅',
  nameEn: 'Braised Tofu Claypot',
  lore: '带铁丝箍与短柄的乌褐釉面砂锅稳坐于编织隔热草垫上，锅内满盛金黄油亮红烧豆腐块、十字花刀香菇、翠绿青菜心与浓稠红亮酱汁，点缀葱花与红椒圈，砂锅盖斜倚在侧。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'stew', 'claypot', 'tofu', 'tavern_banquet']),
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
    sharedMaterialKeys: Object.freeze(['fiber_twine', 'matte_organic', 'metallic_forged', 'ceramic_stoneware', 'glazed_ceramic', 'glazed_amber', 'translucent_crystal', 'foliage_herb']),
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
