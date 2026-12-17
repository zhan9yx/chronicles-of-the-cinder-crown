/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_harbor_fish_potatowedge.js
 * Session 5 Phase 4 (Wave P4F14 / Seat neon02) standalone Culinary V3.2 module:
 * `c11_snk_harbor_fish_potatowedge` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Sculpted Harbor Fish & Potato Wedges (`海港炸鱼薯角盘` / `Harbor Fish & Potato Wedges`):
 * - Shallow oval cream-white enamelware harbor platter trimmed with a classic
 *   cobalt-navy blue rim and a strictly flat foot ring grounded at y = 0
 *   (`glazed_ceramic`), lined with crinkled kraft greaseproof paper (`matte_voxel`).
 * - Two overlapping golden beer-battered fried cod fillets with craggy crisp
 *   crust texture and a heap of thick-cut skin-on rosemary potato wedges.
 * - Accompanied by a miniature glazed ramekin of creamy tartar sauce topped
 *   with a glossy sheen (`translucent_crystal`), a scoop of vibrant mushy green
 *   peas, two juicy fresh yellow lemon wedges (`translucent_crystal` pulp),
 *   and a forged iron tavern fork (`metallic_forged`) alongside the platter.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_snk_harbor_fish_potatowedge';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 18;
const GRID_D = 44;
const CX = 27;
const CZ = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '海港炸鱼薯角盘',
  nameEn: 'Harbor Fish & Potato Wedges',
  category: 'small_prop',
  subCategory: 'culinary_seafood',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.058 }),
  serving: Object.freeze({ portions: 2, style: 'enamel_harbor_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['seafood', 'fish', 'potato', 'platter', 'snack', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.1, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.1, 0.26]),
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
 * Stamps the shallow oval cream-white enamelware harbor platter with a cobalt
 * blue rim, strictly flat foot ring at gy = 0 (bounds.min.y === 0 across LOD0/LOD1),
 * and a crinkled kraft greaseproof paper liner inside.
 */
function buildEnamelPlatterAndPaper(g, pal, isLod1) {
  const rx = 23.0;
  const rz = 17.5;

  // Flat grounded enamel foot ring at gy = 0 (solid 2-vox base stability)
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const r = Math.hypot(dx / (rx - 4.5), dz / (rz - 3.5));
      if (r >= 0.68 && r <= 0.96) {
        const x = CX + dx;
        const z = CZ + dz;
        setSafe(g, x, 0, z, pal.enamelFoot(x, 0, z), 'glazed_ceramic');
      }
    }
  }

  // Smooth oval enamelware base floor (gy = 1..2)
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const r1 = Math.hypot(dx / (rx - 1.5), dz / (rz - 1.2));
      const r2 = Math.hypot(dx / rx, dz / rz);
      const x = CX + dx;
      const z = CZ + dz;
      if (r1 <= 1.0) {
        setSafe(g, x, 1, z, pal.enamelWhite(x, 1, z), 'glazed_ceramic');
      }
      if (r2 <= 1.0) {
        setSafe(g, x, 2, z, r2 > 0.92 ? pal.enamelBlue(x, 2, z) : pal.enamelWhite(x, 2, z), 'glazed_ceramic');
      }
    }
  }

  // Raised rolled cobalt-blue trimmed enamel rim (gy = 3..4)
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      const rIn = Math.hypot(dx / (rx - 2.2), dz / (rz - 2.0));
      const rOut = Math.hypot(dx / (rx + 0.6), dz / (rz + 0.5));
      if (rIn < 1.0 || rOut > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const isBlueLip = rOut >= 0.93;
      setSafe(g, x, 3, z, isBlueLip ? pal.enamelBlue(x, 3, z) : pal.enamelWhite(x, 3, z), 'glazed_ceramic');
      if (rOut >= 0.91) {
        setSafe(g, x, 4, z, isBlueLip ? pal.enamelBlue(x, 4, z) : pal.enamelBlueLight(x, 4, z), 'glazed_ceramic');
      }
    }
  }

  // Crinkled diagonal kraft greaseproof paper liner resting inside platter (gy = 3)
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -19; dx <= 15; dx += 1) {
      const u = dx * 0.94 + dz * 0.34;
      const v = -dx * 0.34 + dz * 0.94;
      if (Math.abs(u) > 16.5 || Math.abs(v) > 12.2) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (Math.hypot(dx / (rx - 2.4), dz / (rz - 2.2)) > 1.0) continue;
      const crinkle = !isLod1 && (Math.abs(u) > 14.8 || Math.abs(v) > 10.6) && ((x + z) % 3 === 0);
      setSafe(g, x, 3, z, pal.kraftPaper(x, 3, z), 'matte_voxel');
      if (crinkle) {
        setSafe(g, x, 4, z, pal.kraftFold(x, 4, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts a single golden beer-battered fried cod fillet with craggy crisp crust.
 */
function buildFriedCodFillet(g, cx, cz, yBase, angleRad, len, halfW, pal, isLod1, seed) {
  const ca = Math.cos(angleRad);
  const sa = Math.sin(angleRad);
  const span = Math.ceil(len * 0.5) + 3;

  for (let dz = -span; dz <= span; dz += 1) {
    for (let dx = -span; dx <= span; dx += 1) {
      const u = dx * ca + dz * sa;
      const v = -dx * sa + dz * ca;
      const t = u / (len * 0.5);
      if (Math.abs(t) > 1.0) continue;
      // Tapered fish-fillet silhouette: fuller head/belly end, slimmer tail end
      const taper = (1 - t * t) * (1 - t * 0.22);
      const localW = halfW * Math.max(0.18, taper);
      if (Math.abs(v) > localW) continue;

      const x = Math.round(cx + dx);
      const z = Math.round(cz + dz);
      const edgeNorm = Math.abs(v) / Math.max(0.5, localW);
      const bump = hash3(x, yBase, z + seed);
      const h = Math.max(1, Math.round((1 - edgeNorm * edgeNorm * 0.65) * 3.8 + bump * 1.1));

      for (let dy = 0; dy <= h; dy += 1) {
        const y = yBase + dy;
        const n = hash3(x, y, z + seed);
        let col;
        if (dy === 0) col = pal.batterDeep(x, y, z);
        else if (dy === h && n > 0.72) col = pal.batterCrisp(x, y, z);
        else if (n > 0.38) col = pal.batterGold(x, y, z);
        else col = pal.batterAmber(x, y, z);
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
      // Subtle sea-salt flake speckling on top crust in LOD0
      if (!isLod1 && bump > 0.93) {
        setSafe(g, x, yBase + h + 1, z, pal.saltFlake(x, yBase + h + 1, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts a hearty heap of thick-cut skin-on rosemary potato wedges.
 */
function buildPotatoWedges(g, pal, isLod1) {
  const wedges = isLod1
    ? [
        { cx: 31, cz: 14, y: 4, ang: 0.35, len: 9 },
        { cx: 35, cz: 18, y: 4, ang: -0.55, len: 9 },
        { cx: 28, cz: 11, y: 4, ang: 0.9, len: 8 },
        { cx: 32, cz: 16, y: 6, ang: 0.15, len: 8 },
        { cx: 26, cz: 14, y: 6, ang: -0.35, len: 8 },
      ]
    : [
        { cx: 31, cz: 14, y: 4, ang: 0.35, len: 9 },
        { cx: 35, cz: 18, y: 4, ang: -0.55, len: 9 },
        { cx: 28, cz: 11, y: 4, ang: 0.9, len: 8 },
        { cx: 24, cz: 12, y: 4, ang: -0.25, len: 8 },
        { cx: 32, cz: 16, y: 6, ang: 0.15, len: 8 },
        { cx: 26, cz: 14, y: 6, ang: -0.4, len: 8 },
        { cx: 30, cz: 13, y: 8, ang: 0.65, len: 7 },
      ];

  for (let idx = 0; idx < wedges.length; idx += 1) {
    const w = wedges[idx];
    const ca = Math.cos(w.ang);
    const sa = Math.sin(w.ang);
    const halfL = Math.floor(w.len / 2);
    for (let u = -halfL; u <= halfL; u += 1) {
      for (let v = -1; v <= 1; v += 1) {
        const x = Math.round(w.cx + u * ca - v * sa);
        const z = Math.round(w.cz + u * sa + v * ca);
        const topH = v === 0 ? 2 : 1;
        for (let dy = 0; dy <= topH; dy += 1) {
          const y = w.y + dy;
          const isSkin = v === -1 && dy <= 1;
          const isRosemary = dy === topH && hash3(x, y, z + idx * 13) > 0.84;
          const col = isRosemary
            ? pal.rosemaryLeaf(x, y, z)
            : (isSkin ? pal.potatoSkin(x, y, z) : (dy === topH ? pal.potatoCrisp(x, y, z) : pal.potatoFlesh(x, y, z)));
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * Sculpts the tartar sauce glazed ramekin (with translucent glossy sauce top),
 * mushy green peas scoop, two fresh yellow lemon wedges, and forged iron fork.
 */
function buildSidesAndFork(g, pal, isLod1) {
  // 1. Miniature glazed ceramic tartar sauce ramekin (cx = 42, cz = 14)
  const rx0 = 42;
  const rz0 = 14;
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 4.2) continue;
      const x = rx0 + dx;
      const z = rz0 + dz;
      setSafe(g, x, 3, z, pal.enamelWhite(x, 3, z), 'glazed_ceramic');
      if (r >= 3.1) {
        setSafe(g, x, 4, z, pal.enamelWhite(x, 4, z), 'glazed_ceramic');
        setSafe(g, x, 5, z, pal.enamelWhite(x, 5, z), 'glazed_ceramic');
        setSafe(g, x, 6, z, pal.enamelBlue(x, 6, z), 'glazed_ceramic');
      } else {
        setSafe(g, x, 4, z, pal.tartarCream(x, 4, z), 'matte_voxel');
        setSafe(g, x, 5, z, pal.tartarCream(x, 5, z), 'matte_voxel');
        // Glossy creamy tartar sauce sheen + green dill/caper flecks
        const isDill = hash3(x, 6, z) > 0.78;
        if (isDill) {
          setSafe(g, x, 6, z, pal.rosemaryLeaf(x, 6, z), 'matte_voxel');
        } else {
          setSafe(g, x, 6, z, pal.tartarGloss(x, 6, z), 'translucent_crystal');
        }
      }
    }
  }

  // 2. Vibrant mushy green peas scoop (cx = 36, cz = 28)
  const px0 = 36;
  const pz0 = 28;
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx / 4.8, dz / 3.8);
      if (r > 1.0) continue;
      const x = px0 + dx;
      const z = pz0 + dz;
      const h = Math.round((1 - r * r) * 3.0) + 3;
      for (let y = 3; y <= h; y += 1) {
        const n = hash3(x, y, z);
        const pCol = n > 0.65 ? pal.peaBright(x, y, z) : (n > 0.25 ? pal.peaMid(x, y, z) : pal.peaDark(x, y, z));
        setSafe(g, x, y, z, pCol, 'matte_voxel');
      }
    }
  }

  // 3. Two fresh yellow lemon wedges (cx = 43, cz = 26 and cx = 41, cz = 31)
  const lemons = [
    { cx: 43, cz: 26 },
    { cx: 41, cz: 31 },
  ];
  for (const lm of lemons) {
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (dy === 3 && Math.abs(dx) > 1) continue;
          const r = Math.hypot(dx / 3.2, dz / 2.2);
          if (r > 1.0) continue;
          const x = lm.cx + dx;
          const y = 3 + dy;
          const z = lm.cz + dz;
          const isPeel = dy === 0 || r > 0.78;
          if (isPeel) {
            setSafe(g, x, y, z, pal.lemonPeel(x, y, z), 'matte_voxel');
          } else {
            setSafe(g, x, y, z, pal.lemonPulp(x, y, z), 'translucent_crystal');
          }
        }
      }
    }
  }

  // 4. Forged iron tavern fork resting beside the platter (x = 55, z = 8..36, gy = 0..1)
  const fx = 55;
  for (let z = 8; z <= 27; z += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (z >= 21 && Math.abs(dx) > 0) continue;
      setSafe(g, fx + dx, 0, z, pal.forkDark(fx + dx, 0, z), 'metallic_forged');
      setSafe(g, fx + dx, 1, z, pal.forkIron(fx + dx, 1, z), 'metallic_forged');
    }
  }
  for (let z = 28; z <= 30; z += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      setSafe(g, fx + dx, 0, z, pal.forkDark(fx + dx, 0, z), 'metallic_forged');
      setSafe(g, fx + dx, 1, z, pal.forkIron(fx + dx, 1, z), 'metallic_forged');
    }
  }
  const tines = isLod1 ? [-1, 1] : [-2, 0, 2];
  for (const dx of tines) {
    for (let z = 31; z <= 36; z += 1) {
      setSafe(g, fx + dx, 1, z, pal.forkIron(fx + dx, 1, z), 'metallic_forged');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    enamelWhite: paint('glaze', 0xf4f2eb),
    enamelFoot: paint('glaze', 0xd6d2c7),
    enamelBlue: paint('glaze', 0x1e4a82),
    enamelBlueLight: paint('glaze', 0x3569ab),

    kraftPaper: paint('plaster', 0xd6b88d),
    kraftFold: paint('plaster', 0xc29f70),

    batterGold: paint('plaster', 0xd99230),
    batterCrisp: paint('plaster', 0xeab04d),
    batterAmber: paint('plaster', 0xb86f1c),
    batterDeep: paint('timber', 0x8a4d10),
    saltFlake: paint('plaster', 0xf7f5f0),

    potatoFlesh: paint('plaster', 0xe8c468),
    potatoCrisp: paint('plaster', 0xd69f3c),
    potatoSkin: paint('timber', 0x85532a),
    rosemaryLeaf: paint('silk', 0x2a6634),

    tartarCream: paint('silk', 0xf5f0e1),
    tartarGloss: paint('glaze', 0xfffdf5),

    peaBright: paint('silk', 0x67b848),
    peaMid: paint('silk', 0x4b9433),
    peaDark: paint('silk', 0x346e22),

    lemonPeel: paint('plaster', 0xf2cb2e),
    lemonPulp: paint('glaze', 0xfaf089),

    forkIron: paint('metal', 0x8f99a6),
    forkDark: paint('metal', 0x5c6470),
  };

  // 1. Shallow oval cobalt-rimmed enamel platter + kraft paper grounded flush at gy = 0
  buildEnamelPlatterAndPaper(g, pal, isLod1);

  // 2. Two overlapping golden beer-battered fried cod fillets
  buildFriedCodFillet(g, 18, 25, 4, 0.24, 18, 4.4, pal, isLod1, 17);
  buildFriedCodFillet(g, 21, 19, 6, -0.28, 17, 4.1, pal, isLod1, 41);

  // 3. Thick-cut skin-on rosemary potato wedges heap
  buildPotatoWedges(g, pal, isLod1);

  // 4. Tartar sauce ramekin, mushy green peas, fresh lemon wedges & forged iron fork
  buildSidesAndFork(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.18, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.18, y: 0.066, z: 0.132 }),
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
  name: '海港炸鱼薯角盘',
  nameEn: 'Harbor Fish & Potato Wedges',
  lore: '浅口搪瓷蓝边长圆海港餐盘衬垫牛皮油纸，盛装两块金黄酥脆麦芽面糊炸鳕鱼柳与带皮迷迭香厚切薯角，旁配釉盅奶白塔塔酱、青豆泥与两瓣鲜黄柠檬角，盘侧置一把海港锻铁叉。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'snack', 'seafood', 'fish', 'tavern_banquet']),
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
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'glazed_ceramic', 'translucent_crystal', 'metallic_forged']),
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
