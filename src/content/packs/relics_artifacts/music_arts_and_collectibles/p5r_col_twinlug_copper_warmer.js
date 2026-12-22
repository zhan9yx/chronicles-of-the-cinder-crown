/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p5r_col_twinlug_copper_warmer.js
 * Session 5 Phase 5 (Wave P5F28 / Seat neon02) standalone Part R relic module:
 * `c11_col_twinlug_copper_warmer` (`pack_c11_music_arts_and_collectibles`).
 *
 * Hammered Copper Twin-Lug Tea & Wine Samovar Warmer (双耳铜暖壶):
 * - Heavy dark-stone & cast-iron circular ash-tray base grounded strictly flush
 *   at y = 0 (`matte_voxel`) with a recessed ash-catch trough (`g.clear()`).
 * - Lower ventilated charcoal firebox drum (`metallic_forged`) pierced with six
 *   arched grille openings (`g.clear()`) revealing a glowing bed of crimson-orange
 *   charcoal embers (`emissive_glow`) and charred coal tips (`matte_voxel`).
 * - Tall hammered red-copper belly urn (`metallic_forged`) with tsuchime dimple
 *   tonal modulation, brass belly and shoulder bands, hollowed interior (`g.clear()`),
 *   and a stepped domed copper lid topped with an ornate brass lotus-bud finial.
 * - Symmetrical carved brass twin-lug scroll handles with insulated dark-walnut
 *   grip sleeves and a front miniature brass dragon-head spigot tap with a T-bar
 *   valve turn-key.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_col_twinlug_copper_warmer';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_music_arts_and_collectibles';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 42;
const GRID_H = 54;
const GRID_D = 42;

const CX = 21;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '双耳铜暖壶',
  nameEn: 'Hammered Copper Twin-Lug Warmer',
  category: 'relic',
  subCategory: 'hearth_tableware_curio',
  voxelSizeMeters: VOXEL_SIZE,
  vesselMaterial: 'hammered_red_copper',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'copper_warmer_inspect',
      kind: 'inspect_curio',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.58 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.36 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.66 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'copper_warmer_curio',
      kind: 'clue',
      socket: 'copper_warmer_inspect',
      at: Object.freeze([0, 0.22, 0.06]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(ix, iy, iz, col, mat);
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.clear(ix, iy, iz);
}

/**
 * Outer radius profile of the copper samovar warmer body from y = 4 to y = 50.
 */
function vesselOuterRadius(y) {
  if (y <= 15) {
    // Lower ventilated charcoal firebox pedestal drum
    return 9.6 - Math.sin(((y - 4) / 11) * Math.PI) * 0.7;
  }
  if (y <= 17) {
    // Pinched waist collar
    return 8.6 + (y - 15) * 0.4;
  }
  if (y <= 39) {
    // Tall hammered red-copper belly urn swelling to r = 11.4 around y = 28
    const t = (y - 17) / 22;
    return 9.2 + Math.sin(t * Math.PI) * 2.3;
  }
  if (y <= 41) {
    // Flared brass-rimmed mouth collar
    return 9.6 + (y - 39) * 0.35;
  }
  if (y <= 47) {
    // Stepped domed copper lid
    const t = (y - 41) / 6;
    return Math.max(2.2, 9.4 * Math.cos(t * Math.PI * 0.48));
  }
  // Lotus-bud brass finial spire (y = 48..51)
  if (y === 48) return 2.4;
  if (y === 49) return 1.8;
  if (y === 50) return 1.2;
  return 0.7;
}

/**
 * Builds the heavy circular dark-basalt ash-tray base strictly flush at y = 0,
 * with a recessed circular ash-catch trough (`g.clear()`) and pale ash flecks.
 */
function buildAshTrayBase(g, pal) {
  for (let y = 0; y <= 3; y += 1) {
    const rOut = y === 0 ? 13.0 : (y <= 2 ? 12.6 : 12.2);
    for (let dx = -14; dx <= 14; dx += 1) {
      for (let dz = -14; dz <= 14; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isRim = r > rOut - 1.3;
        const p = y === 0
          ? pal.slateDark
          : isRim
            ? pal.slateEdge
            : pal.slateMid;
        setSafe(g, x, y, z, p(x, y, z), 'stone_ashlar');
      }
    }
  }

  // Carve recessed ash-catch drip trough around the firebox pedestal at y = 3 via g.clear()
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dz = -12; dz <= 12; dz += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 9.6 && r <= 11.2) {
        clearSafe(g, CX + dx, 3, CZ + dz);
        if (hash3(CX + dx, 2, CZ + dz) > 0.78) {
          setSafe(g, CX + dx, 2, CZ + dz, pal.ashPale(CX + dx, 2, CZ + dz), 'ash_ember');
        }
      }
    }
  }

  // Four tiny forged-brass decorative rim studs on the ash-tray lip
  const studs = [
    [CX - 11, CZ],
    [CX + 11, CZ],
    [CX, CZ - 11],
    [CX, CZ + 11],
  ];
  for (const [sx, sz] of studs) {
    setSafe(g, sx, 3, sz, pal.brassMid(sx, 3, sz), 'metallic_forged');
  }
}

/**
 * Builds the ventilated lower charcoal firebox drum (`g.clear()` arched vents),
 * glowing crimson-orange ember bed (`emissive_glow`), tall hammered red-copper
 * belly urn (`metallic_forged`), and stepped domed lid with brass lotus finial.
 */
function buildFireboxAndCopperUrn(g, pal) {
  // 1. Main turned firebox drum, hammered copper belly, domed lid & brass finial (y = 4..51)
  for (let y = 4; y <= 51; y += 1) {
    const rOut = vesselOuterRadius(y);
    const rIn = y <= 46 ? Math.max(0, rOut - 1.8) : 0;

    for (let dx = -12; dx <= 12; dx += 1) {
      for (let dz = -12; dz <= 12; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = CX + dx;
        const z = CZ + dz;

        if (y >= 5 && y <= 45 && r < rIn) {
          // Hollow firebox & interior urn cavity explicitly via g.clear()
          clearSafe(g, x, y, z);
          continue;
        }

        // Brass decorative bands at base collar, waist, shoulder, rim, and lotus finial
        const isBrassBand = (
          y === 4 || y === 5 || y === 15 || y === 16 || y === 18
          || y === 37 || y === 40 || y === 41 || y >= 47
        );

        let p;
        if (isBrassBand) {
          const isBead = (Math.round(Math.atan2(dz, dx) * 6) % 2 === 0) && (y === 18 || y === 37);
          p = y >= 48 || isBead ? pal.brassGold : (y === 15 || y === 40 ? pal.brassBright : pal.brassMid);
        } else if (y < 15) {
          // Lower firebox aged bronze-copper shell
          p = hash3(x, y, z) > 0.6 ? pal.copperDark : pal.copperAged;
        } else {
          // Hammered red-copper tsuchime dimple pattern across the tall belly & domed lid
          const dimple = Math.sin(x * 1.45 + y * 0.9) * Math.cos(z * 1.45 - y * 0.7);
          if (dimple > 0.42) p = pal.copperHighlight;
          else if (dimple > -0.15) p = pal.copperRed;
          else if (dimple > -0.58) p = pal.copperWarm;
          else p = pal.copperAged;
        }
        setSafe(g, x, y, z, p(x, y, z), 'metallic_forged');
      }
    }
  }

  // 2. Carve six arched ventilation grille windows into the lower firebox wall (y = 7..13) via g.clear()
  for (let y = 7; y <= 13; y += 1) {
    const archNarrow = y === 13 ? 0.14 : (y === 12 ? 0.24 : 0.32);
    for (let dx = -11; dx <= 11; dx += 1) {
      for (let dz = -11; dz <= 11; dz += 1) {
        const r = Math.hypot(dx, dz);
        if (r < 6.8 || r > 10.4) continue;
        const ang = Math.atan2(dz, dx) + Math.PI; // 0..2pi
        const sector = (ang / (Math.PI / 3)) % 1; // 6 evenly spaced windows
        if (Math.abs(sector - 0.5) <= archNarrow) {
          clearSafe(g, CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // 3. Glowing mounded charcoal ember bed inside the lower firebox (y = 5..12, r <= 7.2)
  for (let y = 5; y <= 12; y += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        const r = Math.hypot(dx, dz);
        const moundH = 12.2 - r * 0.65 + (hash3(CX + dx, 0, CZ + dz) - 0.5) * 1.6;
        if (y > moundH || r > 7.2) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const h = hash3(x, y, z);

        if (y > moundH - 1.1 && h > 0.62) {
          // Charred dark-coal crust chunks resting atop the glowing embers
          setSafe(g, x, y, z, pal.charcoalBlack(x, y, z), 'ash_ember');
        } else {
          const pGlow = (r < 3.5 && y <= 9) || h > 0.75
            ? pal.emberBright
            : h > 0.35
              ? pal.emberOrange
              : pal.emberCrimson;
          setSafe(g, x, y, z, pGlow(x, y, z), 'emissive_glow');
        }
      }
    }
  }

  // 4. Tiny steam-vent pinholes around the upper lid crown (y = 44..45) via g.clear()
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    const vx = Math.round(CX + Math.cos(a) * 5.2);
    const vz = Math.round(CZ + Math.sin(a) * 5.2);
    clearSafe(g, vx, 45, vz);
    clearSafe(g, vx, 44, vz);
  }

  // Dark insulated walnut collar ring directly beneath the top brass lotus finial
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 1.2 && r <= 2.3) {
        setSafe(g, CX + dx, 47, CZ + dz, pal.walnutGrip(CX + dx, 47, CZ + dz), 'timber_walnut');
      }
    }
  }
}

/**
 * Sculpts the symmetrical ornate forged-brass twin-lug scroll handles on the
 * left (-X) and right (+X) flanks with dark-walnut heat-insulated grips, plus
 * the front miniature brass dragon-head spigot tap with a T-bar valve switch.
 */
function buildTwinLugHandlesAndDragonTap(g, pal) {
  // 1. Ornate scrolled brass twin-lug handles at -X and +X (y = 22..37)
  for (const side of [-1, 1]) {
    // Upper & lower floral brass mounting rosettes on the copper belly
    for (const ry of [23, 35]) {
      const rBase = Math.round(vesselOuterRadius(ry));
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          const x = CX + side * rBase;
          const p = (dy === 0 && dz === 0) ? pal.brassGold : pal.brassMid;
          setSafe(g, x, ry + dy, CZ + dz, p(x, ry + dy, CZ + dz), 'metallic_forged');
        }
      }
    }

    // Sweeping brass scroll arms curving out to x = CX +- 16
    const armPts = [
      [11, 35],
      [13, 36],
      [15, 35],
      [16, 33],
      [16, 31],
      [16, 28],
      [16, 25],
      [15, 23],
      [13, 22],
      [11, 23],
    ];
    for (let i = 0; i < armPts.length - 1; i += 1) {
      const [ox0, y0] = armPts[i];
      const [ox1, y1] = armPts[i + 1];
      for (let s = 0; s <= 3; s += 1) {
        const t = s / 3;
        const ox = Math.round(ox0 + (ox1 - ox0) * t);
        const y = Math.round(y0 + (y1 - y0) * t);
        const x = CX + side * ox;

        // Heat-insulated dark walnut grip sleeve along the middle outer vertical bow
        const isGrip = ox >= 16 && y >= 25 && y <= 32;
        if (isGrip) {
          for (let dz = -1; dz <= 1; dz += 1) {
            setSafe(g, x, y, CZ + dz, pal.walnutGrip(x, y, CZ + dz), 'timber_walnut');
          }
          setSafe(g, x + side, y, CZ, pal.walnutDark(x + side, y, CZ), 'timber_walnut');
        } else {
          setSafe(g, x, y, CZ, pal.brassBright(x, y, CZ), 'metallic_forged');
          setSafe(g, x, y, CZ - 1, pal.brassMid(x, y, CZ - 1), 'metallic_forged');
          setSafe(g, x, y, CZ + 1, pal.brassMid(x, y, CZ + 1), 'metallic_forged');
        }
      }
    }

    // Carved brass scroll finial curls above & below the twin lugs
    setSafe(g, CX + side * 14, 37, CZ, pal.brassGold(CX + side * 14, 37, CZ), 'metallic_forged');
    setSafe(g, CX + side * 14, 21, CZ, pal.brassGold(CX + side * 14, 21, CZ), 'metallic_forged');
  }

  // 2. Front miniature brass dragon-head spigot tap (+Z, y = 19..27, z = CZ + 10 .. CZ + 18)
  const tapY = 22;

  // Stepped brass escutcheon plate bolted onto the lower-front copper belly
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
      const p = (dx === 0 && dy === 0) ? pal.brassGold : pal.brassMid;
      setSafe(g, CX + dx, tapY + dy, CZ + 11, p(CX + dx, tapY + dy, CZ + 11), 'metallic_forged');
    }
  }

  // Spigot neck tube projecting forward from z = CZ + 11 to CZ + 15
  for (let z = CZ + 11; z <= CZ + 15; z += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dy) === 1) continue;
        const p = dy > 0 ? pal.brassBright : pal.brassAged;
        setSafe(g, CX + dx, tapY + dy, z, p(CX + dx, tapY + dy, z), 'metallic_forged');
      }
    }
  }

  // Sculpted miniature dragon head spout at z = CZ + 15 .. CZ + 18
  for (let dx = -1; dx <= 1; dx += 1) {
    // Upper dragon snout & brow
    setSafe(g, CX + dx, tapY + 1, CZ + 16, pal.brassGold(CX + dx, tapY + 1, CZ + 16), 'metallic_forged');
    setSafe(g, CX + dx, tapY + 1, CZ + 17, pal.brassBright(CX + dx, tapY + 1, CZ + 17), 'metallic_forged');
    // Lower jaw & downward-curved pouring lip
    setSafe(g, CX + dx, tapY - 1, CZ + 16, pal.brassMid(CX + dx, tapY - 1, CZ + 16), 'metallic_forged');
  }
  // Curved dragon snout tip & open pouring bore via g.clear()
  setSafe(g, CX, tapY + 1, CZ + 18, pal.brassGold(CX, tapY + 1, CZ + 18), 'metallic_forged');
  setSafe(g, CX, tapY, CZ + 18, pal.brassBright(CX, tapY, CZ + 18), 'metallic_forged');
  setSafe(g, CX, tapY - 1, CZ + 17, pal.brassMid(CX, tapY - 1, CZ + 17), 'metallic_forged');
  setSafe(g, CX, tapY - 2, CZ + 17, pal.brassAged(CX, tapY - 2, CZ + 17), 'metallic_forged');
  clearSafe(g, CX, tapY, CZ + 17);

  // Twin swept miniature dragon horns behind the brow
  setSafe(g, CX - 1, tapY + 2, CZ + 15, pal.brassGold(CX - 1, tapY + 2, CZ + 15), 'metallic_forged');
  setSafe(g, CX + 1, tapY + 2, CZ + 15, pal.brassGold(CX + 1, tapY + 2, CZ + 15), 'metallic_forged');

  // T-bar cross-handle valve switch rising cleanly above the spigot neck (z = CZ + 13, y = 24..27)
  for (let y = tapY + 2; y <= tapY + 4; y += 1) {
    setSafe(g, CX, y, CZ + 13, pal.brassBright(CX, y, CZ + 13), 'metallic_forged');
  }
  for (let dx = -2; dx <= 2; dx += 1) {
    const p = Math.abs(dx) === 2 ? pal.brassGold : pal.brassBright;
    setSafe(g, CX + dx, tapY + 5, CZ + 13, p(CX + dx, tapY + 5, CZ + 13), 'metallic_forged');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    slateDark: paint('plaster', 0x1e2024),
    slateMid: paint('plaster', 0x2f333a),
    slateEdge: paint('plaster', 0x454a54),
    ashPale: paint('plaster', 0x8a8c90),

    walnutDark: paint('timber', 0x261812),
    walnutGrip: paint('timber', 0x42291c),
    charcoalBlack: paint('plaster', 0x1d1a1a),

    copperDark: paint('metal', 0x5c2b1e),
    copperAged: paint('metal', 0x7d3a24),
    copperWarm: paint('metal', 0xa64d2d),
    copperRed: paint('metal', 0xc46038),
    copperHighlight: paint('metal', 0xe08252),

    brassAged: paint('metal', 0x7a5c28),
    brassMid: paint('metal', 0xa88238),
    brassBright: paint('metal', 0xcfa44a),
    brassGold: paint('metal', 0xedc662),

    emberCrimson: paint('glaze', 0xc41e14),
    emberOrange: paint('glaze', 0xff5e18),
    emberBright: paint('glaze', 0xffb838),
  };

  buildAshTrayBase(g, pal);
  buildFireboxAndCopperUrn(g, pal);
  buildTwinLugHandlesAndDragonTap(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.128 }),
  max: Object.freeze({ x: 0.144, y: 0.416, z: 0.128 }),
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
    tag: 'relic_curio',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '双耳铜暖壶',
  nameEn: 'Hammered Copper Twin-Lug Warmer',
  lore: '通体手工槌目纹的紫铜高腹茶酒暖炉，座落于深色接灰石盘之上，腹下六窗通风炭火膛内红炭炽热，两侧饰雕花黄铜双耳与隔热胡桃木握柄，前腹设小龙头旋钮开关。',
  category: 'relic',
  domain: 'music_arts_and_collectibles',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'collectible', 'copper_warmer', 'samovar', 'dragon_spigot', 'charcoal_hearth']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 3,
    maxVertices: 45000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['timber_walnut', 'metallic_forged', 'stone_ashlar', 'emissive_glow', 'ash_ember']),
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
