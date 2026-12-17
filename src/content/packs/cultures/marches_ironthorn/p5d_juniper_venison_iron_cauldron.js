/**
 * @file src/content/packs/cultures/marches_ironthorn/p5d_juniper_venison_iron_cauldron.js
 * Session 5 Phase 5 - Wave P5F04 (Three-Legged Iron Cauldron Juniper Braised Snow-Venison).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c3_it_dish_juniper_venison_iron_cauldron`
 * (`pack_c3_culture_marches_ironthorn`):
 * - Heavy round frontier oak serving board with forged iron edge studs,
 *   grounded strictly flush at y = 0 across both LOD0 and LOD1 (`matte_organic`).
 * - Three-legged pot-bellied cast-iron cauldron with folded collar rim, square
 *   lug ears, and a tall arched iron bail handle (`metallic_forged`), warming
 *   over a small glowing hearth-ember ring nestled beneath the legs (`emissive_glow`).
 * - Rich glossy reddish-brown juniper venison stew surface (`glazed_ceramic`)
 *   loaded with braised snow-venison chunks, golden-orange carrot coins, dusty
 *   indigo juniper berries, fresh frontier herb sprigs, and a long wooden
 *   serving ladle resting across the rim.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_it_dish_juniper_venison_iron_cauldron';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_marches_ironthorn';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 44;
const GRID_D = 58;
const CX = 29;
const CZ = 29;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '三足小铁锅杜松子炖雪鹿肉',
  nameEn: 'Three-Legged Iron Cauldron Juniper Braised Snow-Venison',
  category: 'dish_tableware',
  subCategory: 'culinary_ironthorn_stew',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'simmering_hot', foodSurfaceY: 0.114 }),
  serving: Object.freeze({ portions: 2, style: 'three_legged_iron_cauldron' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['cauldron', 'venison', 'stew', 'juniper', 'cast_iron', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.22, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.22, 0.30]),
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
 * 1. Builds the heavy round frontier oak wooden platter grounded strictly flush
 * at gy = 0..2 across both LOD0 and LOD1, with forged iron perimeter studs.
 */
function buildWoodenPlatter(g, pal) {
  const outerR = 23.0;
  for (let dx = -24; dx <= 24; dx++) {
    for (let dz = -24; dz <= 24; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > outerR) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      for (let y = 0; y <= 2; y++) {
        // Chamfered top outer edge and shallow inner rim groove
        if (y === 2 && r > outerR - 0.8) continue;
        if (y === 2 && r > 18.8 && r < 20.1) continue;

        let col = pal.woodBase;
        if (y === 0) {
          col = pal.woodDark;
        } else if (r < 11.5 && y === 2) {
          // Darkened heat patina directly under the cauldron embers
          col = (x + z) % 3 === 0 ? pal.woodScorch : pal.woodDark;
        } else if (r >= 20.1) {
          col = (x + z) % 2 === 0 ? pal.woodRim : pal.woodMid;
        } else {
          col = (dx % 4 === 0 || (dx * 2 + dz) % 7 === 0) ? pal.woodGrain : pal.woodBase;
        }
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Six forged iron perimeter rivets around the wooden platter rim
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const rx = Math.round(CX + Math.cos(a) * 21.2);
    const rz = Math.round(CZ + Math.sin(a) * 21.2);
    if (inBounds(rx, 2, rz)) {
      g.set(rx, 2, rz, pal.ironHighlight, 'metallic_forged');
      g.set(rx, 3, rz, pal.ironRim, 'metallic_forged');
    }
  }
}

/**
 * 2. Builds the small glowing hearth-ember bed nestled inside an iron ash tray
 * beneath the three cauldron legs (`emissive_glow` warm amber-orange glow).
 */
function buildUnderCauldronEmbers(g, pal) {
  for (let dx = -9; dx <= 9; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 8.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 3, z)) continue;

      if (r >= 7.2) {
        // Low forged iron ash-retaining collar
        g.set(x, 3, z, pal.ironDark, 'metallic_forged');
        g.set(x, 4, z, pal.ironBody, 'metallic_forged');
      } else {
        const hash = ((x * 29 + z * 17) >>> 0) % 11;
        g.set(x, 3, z, hash < 5 ? pal.emberDeep : pal.charcoalAsh, hash < 5 ? 'emissive_glow' : 'matte_organic');
        if (r < 6.4 && hash < 7) {
          const isHot = hash < 3 || r < 3.5;
          g.set(x, 4, z, isHot ? pal.emberHot : pal.emberDeep, 'emissive_glow');
          if (r < 4.2 && hash % 2 === 0) {
            g.set(x, 5, z, pal.emberBright, 'emissive_glow');
          }
        }
      }
    }
  }
}

/**
 * 3. Builds the three-legged pot-bellied cast-iron cauldron with folded collar rim,
 * square lug ears, and tall arched forged iron bail handle.
 */
function buildIronCauldron(g, pal) {
  // Three sturdy splayed cast-iron legs (gy = 3..8) at 120-degree intervals
  for (let leg = 0; leg < 3; leg++) {
    const angle = (leg / 3) * Math.PI * 2 + Math.PI / 6;
    for (let y = 3; y <= 8; y++) {
      const t = (y - 3) / 5;
      const rad = 11.4 - t * 2.2;
      const lx = CX + Math.cos(angle) * rad;
      const lz = CZ + Math.sin(angle) * rad;
      const legR = y <= 4 ? 1.8 : 2.1;

      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.hypot(dx, dz) > legR) continue;
          const x = Math.round(lx + dx);
          const z = Math.round(lz + dz);
          if (!inBounds(x, y, z)) continue;
          g.set(x, y, z, y === 3 ? pal.ironDark : pal.ironBody, 'metallic_forged');
        }
      }
    }
  }

  // Pot-bellied cauldron body (gy = 6..21)
  for (let y = 6; y <= 21; y++) {
    let outerR;
    if (y === 6) outerR = 9.0;
    else if (y === 7) outerR = 11.8;
    else if (y <= 15) {
      // Rounded bulbous belly peaking around y = 12
      const u = (y - 12) / 5.5;
      outerR = 15.8 - u * u * 2.6;
    } else if (y <= 18) {
      // Neck constriction below folded rim
      outerR = 14.3 - (y - 16) * 0.45;
    } else if (y === 19) {
      // Flared folded collar rim
      outerR = 15.2;
    } else {
      outerR = 15.8;
    }

    const wallThick = y >= 19 ? 2.1 : 2.0;
    const innerR = y <= 8 ? 0 : outerR - wallThick;

    for (let dx = -17; dx <= 17; dx++) {
      for (let dz = -17; dz <= 17; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          let col = pal.ironBody;
          if (y >= 20) {
            col = (x + z) % 2 === 0 ? pal.ironHighlight : pal.ironRim;
          } else if (y === 13 && r >= outerR - 1.0) {
            // Forged equatorial belly seam band
            col = pal.ironHighlight;
          } else if (y <= 8) {
            col = pal.ironDark;
          } else if ((x * 5 + y * 3 + z * 7) % 11 === 0) {
            col = pal.ironRim;
          }
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // Two square-lugged side ears (left -X and right +X at gy = 18..22)
  for (const side of [-1, 1]) {
    const earBaseX = CX + side * 15;
    for (let step = 0; step <= 3; step++) {
      const x = earBaseX + side * step;
      for (let dz = -2; dz <= 2; dz++) {
        const z = CZ + dz;
        for (let y = 18; y <= 22; y++) {
          // Hollow lug eye at center
          if (step === 2 && Math.abs(dz) <= 1 && y === 20) continue;
          if (!inBounds(x, y, z)) continue;
          const col = y === 22 ? pal.ironHighlight : (step === 3 ? pal.ironRim : pal.ironBody);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // Tall arched forged iron bail handle pivoting from the two ears, tilted slightly back (-Z)
  const archSteps = 44;
  for (let i = 0; i <= archSteps; i++) {
    const t = i / archSteps;
    const angle = Math.PI * (1 - t); // PI -> 0
    const hx = CX + Math.cos(angle) * 17.2;
    const lift = Math.sin(angle);
    const hy = 21.0 + lift * 13.5;
    const hz = CZ - lift * 4.5;

    for (let dx = -1; dx <= 0; dx++) {
      for (let dy = 0; dy <= 1; dy++) {
        for (let dz = -1; dz <= 0; dz++) {
          const x = Math.round(hx + dx);
          const y = Math.round(hy + dy);
          const z = Math.round(hz + dz);
          if (!inBounds(x, y, z)) continue;
          const isCrown = lift > 0.92;
          const col = isCrown ? pal.ironHighlight : ((i % 3 === 0) ? pal.ironRim : pal.ironBody);
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * 4. Fills the cauldron with rich glossy reddish-brown juniper venison broth
 * (`glazed_ceramic`), braised snow-venison chunks, golden carrot coins, dusty
 * indigo juniper berries, and frontier herb sprigs (`matte_organic`).
 */
function buildJuniperVenisonStew(g, pal) {
  // Rich simmering reddish-brown venison broth base (gy = 15..17)
  for (let y = 15; y <= 17; y++) {
    const rad = y === 17 ? 12.6 : 13.0;
    for (let dx = -13; dx <= 13; dx++) {
      for (let dz = -13; dz <= 13; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > rad) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        const hash = ((x * 23 + z * 37) >>> 0) % 13;
        let col = pal.brothMid;
        if (y === 17) {
          if (hash === 0 || hash === 5) col = pal.brothSheen;
          else if (r > 10.2) col = pal.brothEdge;
          else col = hash % 3 === 0 ? pal.brothDeep : pal.brothMid;
        } else {
          col = pal.brothDeep;
        }
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Hearty braised snow-venison thick chunks rising slightly above the broth (gy = 17..20)
  const meatChunks = [
    { x: CX - 5, z: CZ - 3, rx: 3.6, ry: 2.6, rz: 3.0 },
    { x: CX + 4, z: CZ - 4, rx: 3.4, ry: 2.5, rz: 2.9 },
    { x: CX - 2, z: CZ + 4, rx: 3.8, ry: 2.7, rz: 3.2 },
    { x: CX + 6, z: CZ + 3, rx: 2.9, ry: 2.2, rz: 2.7 },
    { x: CX - 7, z: CZ + 3, rx: 2.7, ry: 2.1, rz: 2.5 },
  ];
  for (const m of meatChunks) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dy = 0; dy <= 3; dy++) {
        for (let dz = -4; dz <= 4; dz++) {
          const d = (dx * dx) / (m.rx * m.rx) + (dy * dy) / (m.ry * m.ry) + (dz * dz) / (m.rz * m.rz);
          if (d > 1.0) continue;
          const x = Math.round(m.x + dx);
          const y = 17 + dy;
          const z = Math.round(m.z + dz);
          if (!inBounds(x, y, z)) continue;
          const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 9;
          const isGlazedTop = dy >= 2 && hash <= 2;
          if (isGlazedTop) {
            g.set(x, y, z, pal.brothSheen, 'glazed_ceramic');
          } else {
            const col = dy >= 2 ? pal.venisonCrust : (hash % 2 === 0 ? pal.venisonTender : pal.venisonDark);
            g.set(x, y, z, col, 'matte_organic');
          }
        }
      }
    }
  }

  // Golden & orange highland carrot slices peeking through the stew
  const carrots = [
    [CX + 1, 18, CZ - 1, true],
    [CX - 6, 18, CZ - 7, false],
    [CX + 7, 18, CZ - 1, true],
    [CX - 4, 18, CZ + 8, false],
    [CX + 2, 18, CZ + 7, true],
  ];
  for (const [cx0, cy0, cz0, isGold] of carrots) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        const x = cx0 + dx;
        const z = cz0 + dz;
        if (!inBounds(x, cy0, z)) continue;
        const col = isGold
          ? (dx === 0 && dz === 0 ? pal.carrotGoldCore : pal.carrotGold)
          : (dx === 0 && dz === 0 ? pal.carrotOrangeBright : pal.carrotOrange);
        g.set(x, cy0, z, col, 'matte_organic');
      }
    }
  }

  // Dusty indigo-blue juniper berries scattered across the venison and broth
  const berries = [
    [CX - 3, 19, CZ - 1],
    [CX + 3, 19, CZ - 6],
    [CX + 1, 19, CZ + 3],
    [CX - 7, 19, CZ + 1],
    [CX + 6, 19, CZ + 5],
    [CX - 1, 18, CZ - 7],
    [CX + 8, 18, CZ - 4],
    [CX - 4, 19, CZ + 5],
  ];
  for (const [bx, by, bz] of berries) {
    if (inBounds(bx, by, bz)) {
      g.set(bx, by, bz, pal.juniperDark, 'matte_organic');
      if (inBounds(bx, by + 1, bz)) {
        g.set(bx, by + 1, bz, pal.juniperBloom, 'matte_organic');
      }
    }
  }

  // Fresh frontier thyme & juniper herb sprigs crowning the center of the stew
  for (let t = 0; t <= 8; t++) {
    const x = CX - 4 + t;
    const z = CZ + 1 - Math.round(t * 0.45);
    const y = 20 + (t >= 2 && t <= 6 ? 1 : 0);
    if (!inBounds(x, y, z)) continue;
    g.set(x, y, z, pal.herbStem, 'matte_organic');
    if (inBounds(x, y + 1, z)) g.set(x, y + 1, z, t % 2 === 0 ? pal.herbBright : pal.herbDeep, 'matte_organic');
    if (t % 2 === 0 && inBounds(x, y, z + 1)) g.set(x, y, z + 1, pal.herbDeep, 'matte_organic');
    if (t % 2 === 1 && inBounds(x, y, z - 1)) g.set(x, y, z - 1, pal.herbBright, 'matte_organic');
  }
}

/**
 * 5. Builds a long carved wooden-handled serving ladle dipping into the front-right
 * of the stew and resting across the cauldron rim.
 */
function buildWoodenLadle(g, pal) {
  // Ladle cup partly submerged at (CX + 4, 17, CZ + 5)
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 2.3 || r < 1.1) continue;
      const x = CX + 4 + dx;
      const z = CZ + 5 + dz;
      if (inBounds(x, 18, z)) {
        g.set(x, 18, z, pal.ladleWood, 'matte_organic');
      }
    }
  }

  // Slanted long wooden ladle handle rising out over the front-right rim (+X, +Z)
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(CX + 5 + t * 14.5);
    const y = Math.round(18 + t * 10.5);
    const z = Math.round(CZ + 6 + t * 10.5);
    if (!inBounds(x, y, z)) continue;

    // Slight iron reinforcement ferrule near the top of the handle
    const isCollar = i === 16 || i === 17;
    const mat = isCollar ? 'metallic_forged' : 'matte_organic';
    const col = isCollar
      ? pal.ironHighlight
      : (i >= 18 ? pal.ladleLight : (i % 2 === 0 ? pal.ladleWood : pal.ladleDark));

    g.set(x, y, z, col, mat);
    if (inBounds(x, y + 1, z)) g.set(x, y + 1, z, isCollar ? pal.ironRim : pal.ladleLight, mat);
    if (i >= 18 && inBounds(x + 1, y, z)) g.set(x + 1, y, z, pal.ladleWood, 'matte_organic');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, ...rest) => rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, ...rest);

  const pal = {
    // Frontier oak wooden platter
    woodBase: paint('timber', 0x734b2f),
    woodMid: paint('timber', 0x5d3a22),
    woodDark: paint('timber', 0x3f2616),
    woodGrain: paint('timber', 0x875a3a),
    woodRim: paint('timber', 0x4d301c),
    woodScorch: paint('timber', 0x29180f),
    // Three-legged cast-iron cauldron & bail handle
    ironDark: paint('metal', 0x1c1e23),
    ironBody: paint('metal', 0x2b2e35),
    ironRim: paint('metal', 0x3e424b),
    ironHighlight: paint('metal', 0x555b66),
    // Under-cauldron hearth embers (emissive_glow)
    emberDeep: paint('glaze', 0xd63612),
    emberHot: paint('glaze', 0xff6e20),
    emberBright: paint('glaze', 0xffa638),
    charcoalAsh: paint('ashlar', 0x363230),
    // Simmering reddish-brown juniper venison broth (glazed_ceramic)
    brothDeep: paint('glaze', 0x4f1c12),
    brothMid: paint('glaze', 0x732a18),
    brothEdge: paint('glaze', 0x5c2114),
    brothSheen: paint('glaze', 0xa64622),
    // Snow-venison chunks, carrots, juniper berries & herbs
    venisonDark: paint('timber', 0x451a14),
    venisonCrust: paint('timber', 0x6b281c),
    venisonTender: paint('timber', 0x883628),
    carrotOrange: paint('plaster', 0xd96b24),
    carrotOrangeBright: paint('plaster', 0xee8532),
    carrotGold: paint('plaster', 0xdca530),
    carrotGoldCore: paint('plaster', 0xf0c248),
    juniperDark: paint('silk', 0x263252),
    juniperBloom: paint('silk', 0x4e6694),
    herbStem: paint('timber', 0x57442a),
    herbDeep: paint('silk', 0x2e5c2c),
    herbBright: paint('silk', 0x4d8740),
    // Wooden serving ladle
    ladleWood: paint('timber', 0x9e6c3f),
    ladleLight: paint('timber', 0xba8452),
    ladleDark: paint('timber', 0x7a4f2c),
  };

  // 1. Round frontier oak platter grounded strictly at gy = 0..2
  buildWoodenPlatter(g, pal);

  // 2. Glowing hearth-ember coals nestled beneath the cauldron legs
  buildUnderCauldronEmbers(g, pal);

  // 3. Three-legged pot-bellied cast-iron cauldron with lugs & arched bail handle
  buildIronCauldron(g, pal);

  // 4. Rich juniper venison stew with meat chunks, carrots, berries & herbs
  buildJuniperVenisonStew(g, pal);

  // 5. Long carved wooden serving ladle resting across the cauldron rim
  buildWoodenLadle(g, pal);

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
  min: Object.freeze({ x: -0.145, y: 0, z: -0.145 }),
  max: Object.freeze({ x: 0.145, y: 0.215, z: 0.145 }),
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
  name: '三足小铁锅杜松子炖雪鹿肉',
  nameEn: 'Three-Legged Iron Cauldron Juniper Braised Snow-Venison',
  lore: '铸铁三足小圆腹折边方耳炖锅内滚沸着浓香红褐肉汤，选用霜脊雪鹿后腿厚切块配杜松子浆果与黄胡萝卜慢火煨透，一碗下肚风雪寒意尽散。',
  category: 'dish_tableware',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'cauldron', 'venison', 'stew', 'ironthorn']),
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
    declaredVertices: 25000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'glazed_ceramic', 'emissive_glow']),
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
