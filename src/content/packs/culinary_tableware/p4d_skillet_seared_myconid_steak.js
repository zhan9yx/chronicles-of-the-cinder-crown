/**
 * @file src/content/packs/culinary_tableware/p4d_skillet_seared_myconid_steak.js
 * Session 5 Phase 4 - Wave P4F21 (Skillet Seared Myconid Steak).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c2_dish_skillet_seared_myconid_steak` (`pack_c2_culinary_tableware_feasts`):
 * - Heavy dark cast-iron skillet with twin side pouring spouts, long forged
 *   handle with hanging eyelet, and opposite helper ear tab (`metallic_forged`)
 *   seated squarely on a slatted pale beechwood trivet (`matte_voxel`) grounded
 *   strictly flush at y = 0 across both LOD0 and LOD1.
 * - Thick seared myconid mushroom-cap steak featuring radial purple-tinged
 *   spore gills along the lower rim, crosshatched diamond grill marks, and a
 *   glistening brown-butter glaze (`glazed_ceramic` + `translucent_crystal`).
 * - Crowned with a melting pat of herb compound butter and golden butter
 *   rivulets, surrounded by caramelized roasted baby shallots in bubbling pan
 *   jus, garnished with a fresh rosemary sprig and rising translucent steam
 *   wisps (`translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, lathe, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_dish_skillet_seared_myconid_steak';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 38;
const GRID_D = 50;
const CX = 24;
const CZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '平底锅香煎菌人排',
  nameEn: 'Skillet Seared Myconid Steak',
  category: 'small_prop',
  subCategory: 'culinary_entree',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'sizzling_hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 1, style: 'cast_iron_skillet' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['entree', 'skillet', 'myconid', 'steak', 'mushroom', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.20, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.20, 0.26]),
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
 * Builds the pale honey-toned beechwood trivet grounded strictly flush at
 * gy = 0..2 across both LOD0 and LOD1.
 */
function buildBeechwoodTrivet(g, pal, isLod1) {
  // Solid lower trivet ring + base slats grounded at gy = 0..1
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 17.4],
      [1, 18.0],
    ],
    pal.beechMain,
    'matte_voxel',
  );

  // Carved radial / parallel heat-relief grooves on top face (gy = 2)
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 17.4) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 2, z)) continue;
      // Outer rim band always solid; interior has parallel slatted channels in LOD0
      const isGroove = !isLod1 && r < 14.5 && Math.abs(dz % 4) === 0;
      if (isGroove) continue;
      const col = r > 15.6 ? pal.beechEdge(x, 2, z) : pal.beechMain(x, 2, z);
      g.set(x, 2, z, col, 'matte_voxel');
    }
  }
}

/**
 * Builds the heavy dark cast-iron skillet with twin pouring spouts, long
 * forged handle with teardrop hanging hole, and opposite helper ear tab.
 */
function buildCastIronSkillet(g, pal, isLod1) {
  // Heavy cast-iron base plate resting squarely on the trivet (gy = 3..4)
  lathe(
    g,
    CX,
    CZ,
    [
      [3, 16.0],
      [4, 16.6],
    ],
    pal.ironDark,
    'metallic_forged',
  );

  // Flared cast-iron side walls (gy = 5..10) with twin side pouring spouts at +/-Z
  for (let y = 5; y <= 10; y += 1) {
    const t = (y - 5) / 5;
    const rOuter = 16.8 + t * 2.0;
    const rInner = 14.8 + t * 1.7;
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const r = Math.hypot(dx, dz);
        // Pouring spouts flare outward near dx = 0, |dz| > 15 on upper wall
        const absDx = Math.abs(dx);
        const absDz = Math.abs(dz);
        const spoutFlare =
          y >= 7 && absDx <= 3.5 && absDz >= 14.5
            ? (1 - absDx / 3.8) * (1.2 + 1.6 * t)
            : 0;
        const effOuter = rOuter + spoutFlare;
        const effInner = rInner + spoutFlare * 0.72;

        if (r >= effInner && r <= effOuter) {
          const isRimTop = y === 10 || r > effOuter - 0.9;
          const col = isRimTop ? pal.ironRim(x, y, z) : pal.ironDark(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // Long forged cast-iron handle extending along +X (dx = 17..35)
  for (let dx = 17; dx <= 35; dx += 1) {
    const s = (dx - 17) / 18;
    const yBase = Math.round(9 + s * 2.4);
    const halfW = s < 0.25 ? 2.6 - s * 1.6 : 2.1 + Math.sin(s * Math.PI) * 0.65;
    for (let dz = -3; dz <= 3; dz += 1) {
      if (Math.abs(dz) > halfW) continue;
      // Teardrop hanging eyelet near handle end (dx = 30..33)
      if (!isLod1 && dx >= 30 && dx <= 33 && Math.abs(dz) <= 0.85) continue;
      const x = CX + dx;
      const z = CZ + dz;
      for (let dy = 0; dy <= 1; dy += 1) {
        const y = yBase + dy;
        if (!inBounds(x, y, z)) continue;
        const col = dy === 1 ? pal.ironRim(x, y, z) : pal.ironDark(x, y, z);
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Opposite cast-iron helper ear tab along -X (dx = -21..-17)
  for (let dx = -21; dx <= -17; dx += 1) {
    const halfW = dx <= -20 ? 2.4 : 3.4;
    for (let dz = -4; dz <= 4; dz += 1) {
      if (Math.abs(dz) > halfW) continue;
      if (!isLod1 && dx === -19 && Math.abs(dz) <= 1.2) continue;
      const x = CX + dx;
      const z = CZ + dz;
      for (let y = 9; y <= 10; y += 1) {
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 10 ? pal.ironRim(x, y, z) : pal.ironDark(x, y, z), 'metallic_forged');
      }
    }
  }
}

/**
 * Builds the sizzling amber brown-butter pan jus pool across the skillet floor
 * (gy = 5) with subtle golden foam flecks around the perimeter.
 */
function buildBrownButterPool(g, pal, isLod1) {
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 14.7) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 5, z)) continue;
      const hash = ((dx * 37 + dz * 73) & 15);
      if (!isLod1 && r > 11.2 && hash < 3) {
        g.set(x, 5, z, pal.butterFoam(x, 5, z), 'glazed_ceramic');
      } else {
        g.set(x, 5, z, pal.panJus(x, 5, z), 'translucent_crystal');
      }
    }
  }
}

/**
 * Builds the thick seared myconid mushroom-cap steak (`gy = 5..12`) with a
 * purple-tinged fluted spore gill rim, rich seared chestnut-mahogany crust,
 * crosshatched diamond grill marks, and glistening brown-butter glaze.
 */
function buildMyconidSteak(g, pal, isLod1) {
  const sx0 = CX - 1;
  const sz0 = CZ;

  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      // Organic mushroom-cap steak silhouette with slight savory lobe & notch
      const angle = Math.atan2(dz, dx);
      const lobe = 1 + 0.08 * Math.cos(2 * angle - 0.5) - 0.07 * Math.exp(-Math.pow(angle - 2.4, 2) * 3.2);
      const rx = 10.8 * lobe;
      const rz = 8.4 * lobe;
      const normR = Math.hypot(dx / rx, dz / rz);
      if (normR > 1.0) continue;

      const x = sx0 + dx;
      const z = sz0 + dz;
      // Thick domed steak top profile
      const dome = Math.sqrt(Math.max(0, 1 - normR * normR * 0.72));
      const topY = Math.round(7.8 + dome * 4.0);

      for (let y = 5; y <= topY; y += 1) {
        if (!inBounds(x, y, z)) continue;

        // Lower perimeter exposes radial purple-tinged myconid spore gills
        if (y <= 7 && normR >= 0.74) {
          const gillStripe = Math.sin(angle * 26) > 0;
          const col = gillStripe ? pal.sporeGillLight(x, y, z) : pal.sporeGillDark(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
          continue;
        }

        // Top surface: seared mahogany crust with diamond grill marks & glaze
        if (y === topY) {
          const d1 = Math.abs(((dx + dz) % 5 + 5) % 5);
          const d2 = Math.abs(((dx - dz) % 5 + 5) % 5);
          const isGrillMark = normR < 0.88 && (d1 === 0 || d2 === 0);
          if (isGrillMark) {
            g.set(x, y, z, pal.grillChar(x, y, z), 'matte_voxel');
          } else if (!isLod1 && normR < 0.82 && ((dx * 13 + dz * 29) & 7) === 0) {
            g.set(x, y, z, pal.glazeSheen(x, y, z), 'translucent_crystal');
          } else {
            const col = normR > 0.84 ? pal.steakEdge(x, y, z) : pal.steakSear(x, y, z);
            g.set(x, y, z, col, 'glazed_ceramic');
          }
          continue;
        }

        // Dense meaty steak interior & seared side wall
        const col = normR > 0.82 ? pal.steakEdge(x, y, z) : pal.steakMeat(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Builds the melting pat of herb compound butter on top of the seared steak
 * (`gy = 12..14`) with golden melted butter rivulets trickling down the cap.
 */
function buildHerbCompoundButter(g, pal, isLod1) {
  const bx = CX - 1;
  const bz = CZ - 1;

  // Thick round compound butter pat (`gy = 12..14`)
  for (let y = 12; y <= 14; y += 1) {
    const rMax = y === 14 ? 2.6 : 3.2;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rMax) continue;
        const x = bx + dx;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;
        const isHerbFleck = !isLod1 && ((dx * 19 + dz * 31 + y * 7) & 7) === 0;
        if (isHerbFleck) {
          g.set(x, y, z, pal.herbGreen(x, y, z), 'matte_voxel');
        } else {
          g.set(x, y, z, pal.butterPat(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // Glossy melted butter collar & trailing rivulets (`translucent_crystal`)
  if (!isLod1) {
    const rivulets = [
      [3, 1], [4, 2], [5, 2], [6, 3],
      [-3, 2], [-4, 3], [-5, 3],
      [1, -3], [2, -4], [2, -5],
    ];
    for (const [rdx, rdz] of rivulets) {
      const x = bx + rdx;
      const z = bz + rdz;
      const dist = Math.hypot(rdx, rdz);
      const y = dist > 4.6 ? 11 : 12;
      if (inBounds(x, y, z)) {
        g.set(x, y, z, pal.butterMelt(x, y, z), 'translucent_crystal');
      }
    }
  }
}

/**
 * Builds four caramelized roasted baby shallots nestled in the skillet jus
 * around the myconid steak, plus a fresh rosemary sprig draped across one side.
 */
function buildShallotsAndRosemary(g, pal, isLod1) {
  const shallots = [
    { cx: CX + 9, cz: CZ - 8, rx: 2.6, ry: 2.0, rz: 2.0, rot: 0.4 },
    { cx: CX + 10, cz: CZ + 6, rx: 2.5, ry: 2.0, rz: 1.9, rot: -0.6 },
    { cx: CX - 10, cz: CZ + 7, rx: 2.4, ry: 1.9, rz: 2.0, rot: 0.9 },
    { cx: CX - 8, cz: CZ - 9, rx: 2.3, ry: 1.8, rz: 1.9, rot: -0.3 },
  ];

  for (const sh of shallots) {
    const cosR = Math.cos(sh.rot);
    const sinR = Math.sin(sh.rot);
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const lx = dx * cosR - dz * sinR;
          const lz = dx * sinR + dz * cosR;
          const ell =
            (lx * lx) / (sh.rx * sh.rx) +
            ((dy - 1.2) * (dy - 1.2)) / (sh.ry * sh.ry) +
            (lz * lz) / (sh.rz * sh.rz);
          if (ell > 1.0) continue;
          const x = sh.cx + dx;
          const y = 6 + dy;
          const z = sh.cz + dz;
          if (!inBounds(x, y, z)) continue;
          const isCutFace = lx > 0.6 && dy >= 1;
          const col = isCutFace
            ? pal.shallotCaramel(x, y, z)
            : pal.shallotSkin(x, y, z);
          g.set(x, y, z, col, isCutFace ? 'glazed_ceramic' : 'matte_voxel');
        }
      }
    }
  }

  // Fresh rosemary sprig draped across the upper-right steak shoulder & rim
  const stemPts = [
    [CX + 3, 12, CZ + 3],
    [CX + 4, 12, CZ + 4],
    [CX + 5, 11, CZ + 5],
    [CX + 6, 11, CZ + 6],
    [CX + 7, 10, CZ + 7],
    [CX + 8, 10, CZ + 8],
    [CX + 9, 10, CZ + 9],
    [CX + 10, 10, CZ + 10],
    [CX + 11, 11, CZ + 11],
  ];
  for (let i = 0; i < stemPts.length; i += 1) {
    const [sx, sy, sz] = stemPts[i];
    if (inBounds(sx, sy, sz)) {
      g.set(sx, sy, sz, pal.rosemaryStem(sx, sy, sz), 'matte_voxel');
    }
    // Opposite pine-like rosemary needles radiating from the stem
    if (i >= 1 && i <= 7) {
      const needles = isLod1
        ? [[1, 0, -1], [-1, 0, 1]]
        : [
            [1, 0, -1], [2, 1, -1],
            [-1, 0, 1], [-1, 1, 2],
            [0, 1, 0],
          ];
      for (const [nx, ny, nz] of needles) {
        const px = sx + nx;
        const py = sy + ny;
        const pz = sz + nz;
        if (inBounds(px, py, pz)) {
          g.set(px, py, pz, pal.herbGreen(px, py, pz), 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Builds gentle rising translucent steam wisps curling up from the sizzling
 * myconid steak and brown-butter skillet (`translucent_crystal`).
 */
function buildSteamWisps(g, pal, isLod1) {
  if (isLod1) return;
  const plumes = [
    { x0: CX - 4, z0: CZ - 3, yStart: 15, yEnd: 31, ampX: 1.9, ampZ: 1.3, phase: 0.2 },
    { x0: CX + 4, z0: CZ + 1, yStart: 14, yEnd: 28, ampX: 1.5, ampZ: 1.7, phase: 2.1 },
    { x0: CX - 1, z0: CZ + 5, yStart: 15, yEnd: 26, ampX: 1.4, ampZ: 1.2, phase: 4.0 },
  ];

  for (const p of plumes) {
    for (let y = p.yStart; y <= p.yEnd; y += 1) {
      const t = (y - p.yStart) / Math.max(1, p.yEnd - p.yStart);
      const wx = Math.round(p.x0 + Math.sin(t * Math.PI * 2.1 + p.phase) * p.ampX);
      const wz = Math.round(p.z0 + Math.cos(t * Math.PI * 1.8 + p.phase) * p.ampZ);
      if (inBounds(wx, y, wz)) {
        g.set(wx, y, wz, pal.steamWisp(wx, y, wz), 'translucent_crystal');
      }
      if (t > 0.25 && t < 0.78 && inBounds(wx + 1, y, wz)) {
        g.set(wx + 1, y, wz, pal.steamWisp(wx + 1, y, wz), 'translucent_crystal');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel === 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, {
    pivotX: CX,
    pivotY: 0,
    pivotZ: CZ,
    lodStep: isLod1 ? 2 : 1,
  });

  const pal = {
    beechMain: paint('timber', 0xd6b07c),
    beechEdge: paint('endgrain', 0xb78b56),
    ironDark: paint('metal', 0x26282c),
    ironRim: paint('metal', 0x3b3f45),
    panJus: paint('glaze', 0x7b4218),
    butterFoam: paint('plaster', 0xe5b962),
    sporeGillLight: paint('silk', 0x89589b),
    sporeGillDark: paint('plaster', 0x5c346b),
    steakSear: paint('glaze', 0x6f3c20),
    steakEdge: paint('plaster', 0x4f2814),
    steakMeat: paint('plaster', 0x7e4a2d),
    grillChar: paint('ashlar', 0x24130b),
    glazeSheen: paint('glaze', 0xa86026),
    butterPat: paint('glaze', 0xf2dc88),
    butterMelt: paint('glaze', 0xe8b948),
    herbGreen: paint('silk', 0x3f7834),
    rosemaryStem: paint('timber', 0x6b5336),
    shallotSkin: paint('plaster', 0x7d3a4b),
    shallotCaramel: paint('glaze', 0xc27a3e),
    steamWisp: paint('glaze', 0xdce6ee),
  };

  // 1. Beechwood trivet grounded at gy = 0..2
  buildBeechwoodTrivet(g, pal, isLod1);

  // 2. Heavy dark cast-iron skillet with twin pouring spouts & forged handles
  buildCastIronSkillet(g, pal, isLod1);

  // 3. Sizzling brown-butter pan jus pool
  buildBrownButterPool(g, pal, isLod1);

  // 4. Thick seared myconid mushroom-cap steak with spore gills & diamond grill marks
  buildMyconidSteak(g, pal, isLod1);

  // 5. Melting herb compound butter pat & golden rivulets
  buildHerbCompoundButter(g, pal, isLod1);

  // 6. Caramelized roasted baby shallots & fresh rosemary sprig
  buildShallotsAndRosemary(g, pal, isLod1);

  // 7. Rising translucent steam wisps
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
  min: Object.freeze({ x: -0.130, y: 0, z: -0.130 }),
  max: Object.freeze({ x: 0.220, y: 0.195, z: 0.130 }),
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
  name: '平底锅香煎菌人排',
  nameEn: 'Skillet Seared Myconid Steak',
  lore: '山毛榉木隔热垫上端放着带双导流嘴的重铸铁煎锅，锅内褐黄油汁滋滋作响，厚切香煎菌人菌盖排边缘透出淡紫孢子菌褶，表面烙有菱形炙烤格纹，顶覆融化香草复合黄油块，旁衬焦糖烤小葱头、迷迭香枝与袅袅热气。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'entree', 'skillet', 'myconid', 'steak', 'feast']),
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
