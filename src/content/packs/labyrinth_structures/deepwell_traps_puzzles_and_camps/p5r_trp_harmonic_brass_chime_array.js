/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p5r_trp_harmonic_brass_chime_array.js
 * Session 5 Phase 5 (Wave P5F18 / Seat neon02) standalone Part R relic module:
 * `c11_trp_harmonic_brass_chime_array` (`pack_c11_deepwell_traps_puzzles_and_camps`).
 *
 * Harmonic Brass Chime Bar Array (`音律敲击铜阵`):
 * - Dressed deepwell-slate foundation plinth grounded strictly flush at y = 0,
 *   supporting twin braced dark-walnut pillars and a carved overhead crossbeam
 *   reinforced with forged-bronze corner brackets (`matte_voxel`, `metallic_forged`).
 * - Five graduated square-bore resonant brass chime tubes suspended in harmonic
 *   stair-step order from bronze hooks, hollowed internally via `g.clear()` with
 *   front acoustic resonance slots and inlaid pitch runes (`metallic_forged`,
 *   `emissive_rune`).
 * - Central forged-bronze tuning-fork resonance spring-lock housing below the
 *   chimes cradling a luminous harmonic core (`metallic_forged`, `emissive_glow`).
 * - Accompanied on the front plinth by an angled stone notation stele inscribed
 *   with glowing pitch-sequence bars (`emissive_rune`) and a felt-headed walnut
 *   striking mallet resting on brass pegs.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_trp_harmonic_brass_chime_array';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_deepwell_traps_puzzles_and_camps';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 68;
const GRID_H = 64;
const GRID_D = 36;

const CX = 34;
const CZ = 17;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '音律敲击铜阵',
  nameEn: 'Harmonic Brass Chime Bar Array',
  category: 'relic',
  subCategory: 'acoustic_puzzle_mechanism',
  voxelSizeMeters: VOXEL_SIZE,
  chimeCount: 5,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'chime_array_front_play',
      kind: 'puzzle_console',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.85 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.52 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.92 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'chime_mallet_rest',
      kind: 'surface',
      socket: 'chime_array_front_play',
      at: Object.freeze([0.40, 0.15, 0.22]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['mallet', 'tool', 'small_prop']),
      clearanceM: Object.freeze([0.36, 0.20, 0.18]),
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
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Stamps the stepped deepwell slate plinth grounded strictly flush at gy = 0
 * and the carved dark-walnut chime frame with bronze brackets.
 */
function buildSlatePlinthAndWalnutFrame(g, pal) {
  // 1. Stepped dressed deepwell slate plinth (gy = 0..5)
  for (let y = 0; y <= 5; y += 1) {
    const inset = y >= 4 ? 2 : (y >= 2 ? 1 : 0);
    const minX = 4 + inset;
    const maxX = 63 - inset;
    const minZ = 6 + inset;
    const maxZ = 29 - inset;

    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const isCornerPlate =
          y === 5 &&
          ((x <= minX + 2 || x >= maxX - 2) && (z <= minZ + 2 || z >= maxZ - 2));
        if (isCornerPlate) {
          setSafe(g, x, y, z, pal.bronzeAged(x, y, z), 'metallic_forged');
          continue;
        }
        const isEdge = x === minX || x === maxX || z === minZ || z === maxZ || y === 0;
        const isJoint = y === 5 && (x === 21 || x === 34 || x === 47);
        const col = isEdge || isJoint
          ? pal.slateDark(x, y, z)
          : (hash3(x >> 1, y, z >> 1) > 0.65 ? pal.slateLight(x, y, z) : pal.slateBase(x, y, z));
        setSafe(g, x, y, z, col, 'stone_ashlar');
      }
    }
  }

  // 2. Twin carved dark-walnut upright pillars with bronze foot shoes & braces (gy = 6..55)
  const pillarXs = [10, 57];
  for (const px of pillarXs) {
    for (let y = 6; y <= 55; y += 1) {
      const isShoe = y <= 9;
      const isCollar = y >= 50 && y <= 53;
      const hw = isShoe ? 3 : 2;
      for (let dz = -hw; dz <= hw; dz += 1) {
        for (let dx = -hw; dx <= hw; dx += 1) {
          const x = px + dx;
          const z = CZ + dz;
          if (isShoe || isCollar) {
            const isRim = Math.abs(dx) === hw || Math.abs(dz) === hw;
            setSafe(g, x, y, z, isRim ? pal.bronzeBright(x, y, z) : pal.bronzeAged(x, y, z), 'metallic_forged');
          } else {
            const isCorner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
            const col = isCorner ? pal.walnutDark(x, y, z) : (hash3(x, y >> 1, z) > 0.62 ? pal.walnutWarm(x, y, z) : pal.walnutBase(x, y, z));
            setSafe(g, x, y, z, col, 'timber_walnut');
          }
        }
      }
    }

    // Diagonal front-and-back walnut knee braces supporting the uprights (gy = 6..18)
    for (let s = 0; s <= 11; s += 1) {
      const by = 6 + s;
      const bOff = Math.round(7 - s * 0.55);
      for (const dirZ of [-1, 1]) {
        const bz = CZ + dirZ * bOff;
        for (let dx = -1; dx <= 1; dx += 1) {
          setSafe(g, px + dx, by, bz, pal.walnutDark(px + dx, by, bz), 'timber_walnut');
          setSafe(g, px + dx, by, bz - dirZ, pal.walnutBase(px + dx, by, bz - dirZ), 'timber_walnut');
        }
      }
    }
  }

  // 3. Heavy carved walnut overhead crossbeam with upturned pagoda ends (gy = 54..60)
  for (let y = 54; y <= 59; y += 1) {
    const minX = y >= 57 ? 3 : 5;
    const maxX = y >= 57 ? 64 : 62;
    const minZ = y === 59 ? CZ - 4 : CZ - 3;
    const maxZ = y === 59 ? CZ + 4 : CZ + 3;
    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const isEndCap = x <= minX + 1 || x >= maxX - 1;
        const isTopRidge = y === 59 && Math.abs(z - CZ) <= 1;
        if (isEndCap && y >= 55 && y <= 58) {
          setSafe(g, x, y, z, pal.bronzeBright(x, y, z), 'metallic_forged');
        } else {
          const col = isTopRidge || y === 54
            ? pal.walnutDark(x, y, z)
            : (hash3(x >> 2, y, z) > 0.6 ? pal.walnutWarm(x, y, z) : pal.walnutBase(x, y, z));
          setSafe(g, x, y, z, col, 'timber_walnut');
        }
      }
    }
  }
  // Crown brass crest bar along top center of crossbeam (gy = 60)
  for (let x = 14; x <= 53; x += 1) {
    setSafe(g, x, 60, CZ, pal.bronzeBright(x, 60, CZ), 'metallic_forged');
  }
}

/**
 * Sculpts the five graduated hollow square-bore resonant brass chime tubes
 * suspended from bronze hooks, hollowed cleanly via g.clear() with pitch runes.
 */
function buildFiveHarmonicBrassChimes(g, pal) {
  const pipes = [
    { cx: 18, yBot: 14, yTop: 50, runeY: 32 },
    { cx: 26, yBot: 18, yTop: 50, runeY: 34 },
    { cx: 34, yBot: 22, yTop: 50, runeY: 36 },
    { cx: 42, yBot: 26, yTop: 50, runeY: 38 },
    { cx: 50, yBot: 30, yTop: 50, runeY: 40 },
  ];

  for (let idx = 0; idx < pipes.length; idx += 1) {
    const p = pipes[idx];

    // 1. Bronze suspension eyelet & chain link from crossbeam (gy = 51..53)
    for (let y = 51; y <= 53; y += 1) {
      setSafe(g, p.cx, y, CZ, pal.bronzeBright(p.cx, y, CZ), 'metallic_forged');
      if (y === 51 || y === 53) {
        setSafe(g, p.cx - 1, y, CZ, pal.bronzeAged(p.cx - 1, y, CZ), 'metallic_forged');
        setSafe(g, p.cx + 1, y, CZ, pal.bronzeAged(p.cx + 1, y, CZ), 'metallic_forged');
      }
    }

    // 2. Square-bore resonant brass chime tube (5x5 outer, hollowed 3x3 bore via g.clear())
    for (let y = p.yBot; y <= p.yTop; y += 1) {
      const isCollar = y === p.yBot || y === p.yBot + 1 || y === p.yTop || y === p.yTop - 1;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const x = p.cx + dx;
          const z = CZ + dz;
          const isOuter = Math.abs(dx) === 2 || Math.abs(dz) === 2;
          if (!isOuter) {
            // Hollow square resonant chamber inside the brass tube
            g.clear(x, y, z);
            continue;
          }
          const isCornerEdge = Math.abs(dx) === 2 && Math.abs(dz) === 2;
          let col;
          if (isCollar) {
            col = isCornerEdge ? pal.brassBright(x, y, z) : pal.copperBand(x, y, z);
          } else if (isCornerEdge) {
            col = pal.brassBright(x, y, z);
          } else {
            col = hash3(x, y, z) > 0.65 ? pal.brassBright(x, y, z) : pal.brassBase(x, y, z);
          }
          setSafe(g, x, y, z, col, 'metallic_forged');
        }
      }
    }

    // 3. Acoustic resonance sound-slot carved cleanly through front & back faces via g.clear()
    const slotY0 = p.yTop - 8;
    const slotY1 = p.yTop - 5;
    for (let y = slotY0; y <= slotY1; y += 1) {
      g.clear(p.cx, y, CZ + 2);
      g.clear(p.cx, y, CZ - 2);
    }

    // 4. Glowing harmonic pitch rune inlaid on front face of each brass chime bar
    setSafe(g, p.cx, p.runeY, CZ + 2, pal.runeCyan(p.cx, p.runeY, CZ + 2), 'emissive_rune');
    setSafe(g, p.cx, p.runeY + 1, CZ + 2, pal.runeCyan(p.cx, p.runeY + 1, CZ + 2), 'emissive_rune');
    setSafe(g, p.cx - 1, p.runeY, CZ + 2, pal.runeGold(p.cx - 1, p.runeY, CZ + 2), 'emissive_rune');
    setSafe(g, p.cx + 1, p.runeY, CZ + 2, pal.runeGold(p.cx + 1, p.runeY, CZ + 2), 'emissive_rune');
  }
}

/**
 * Sculpts the central forged-bronze tuning-fork resonance spring-lock mechanism,
 * the carved stone notation stele with glowing pitch sequence, and the striking mallet.
 */
function buildLockSteleAndMallet(g, pal) {
  // 1. Forged-bronze tuning-fork resonance spring lock centered on plinth (x = 28..40, gy = 6..15)
  for (let y = 6; y <= 9; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const x = CX + dx;
        const z = CZ + dz;
        const isTrim = Math.abs(dx) === 5 || Math.abs(dz) === 3 || y === 9;
        setSafe(g, x, y, z, isTrim ? pal.bronzeBright(x, y, z) : pal.bronzeAged(x, y, z), 'metallic_forged');
      }
    }
  }
  // Twin upright bronze tuning-fork prongs flanking a glowing harmonic lock core (gy = 10..15)
  for (let y = 10; y <= 15; y += 1) {
    for (const side of [-3, 3]) {
      setSafe(g, CX + side, y, CZ, pal.brassBright(CX + side, y, CZ), 'metallic_forged');
      setSafe(g, CX + side, y, CZ + 1, pal.bronzeBright(CX + side, y, CZ + 1), 'metallic_forged');
    }
    if (y >= 10 && y <= 13) {
      // Glowing cyan-gold harmonic resonance core nestled between tuning-fork prongs
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const isCenter = dx === 0 && dz === 0 && (y === 11 || y === 12);
          setSafe(
            g,
            CX + dx,
            y,
            CZ + dz,
            isCenter ? pal.coreBright(CX + dx, y, CZ + dz) : pal.coreCyan(CX + dx, y, CZ + dz),
            'emissive_glow',
          );
        }
      }
    }
  }

  // 2. Carved stone notation stele on front-left plinth (x = 8..22, z = 23..26, gy = 6..18)
  for (let y = 6; y <= 18; y += 1) {
    const zBack = 23 + Math.floor((y - 6) * 0.12);
    for (let x = 8; x <= 22; x += 1) {
      if (y === 18 && (x === 8 || x === 22)) continue;
      for (let dz = 0; dz <= 2; dz += 1) {
        const z = zBack + dz;
        const isFrame = x === 8 || x === 22 || y === 6 || y === 18;
        setSafe(g, x, y, z, isFrame ? pal.slateDark(x, y, z) : pal.slateBase(x, y, z), 'stone_ashlar');
      }
    }
  }
  // Five glowing staggered musical pitch-sequence bars inscribed on stele front (1-4-2-5-3)
  const seqHeights = [10, 14, 11, 15, 12];
  for (let i = 0; i < 5; i += 1) {
    const rx = 10 + i * 2 + (i >= 3 ? 1 : 0);
    const ry = seqHeights[i];
    const rz = 26 + Math.floor((ry - 6) * 0.12);
    setSafe(g, rx, ry, rz, pal.runeCyan(rx, ry, rz), 'emissive_rune');
    setSafe(g, rx + 1, ry, rz, pal.runeGold(rx + 1, ry, rz), 'emissive_rune');
    setSafe(g, rx, ry + 1, rz, pal.runeCyan(rx, ry + 1, rz), 'emissive_rune');
  }

  // 3. Walnut & felt striking mallet resting on twin brass cradle pegs (front-right plinth, gy = 6..9)
  // Twin brass pegs at x = 47 and x = 56, z = 25
  for (const px of [47, 56]) {
    setSafe(g, px, 6, 25, pal.bronzeBright(px, 6, 25), 'metallic_forged');
    setSafe(g, px, 7, 25, pal.bronzeAged(px, 7, 25), 'metallic_forged');
  }
  // Turned walnut mallet shaft (x = 45..58, z = 25, gy = 8)
  for (let x = 45; x <= 58; x += 1) {
    const isFerrule = x === 45 || x === 46;
    setSafe(
      g,
      x,
      8,
      25,
      isFerrule ? pal.brassBright(x, 8, 25) : pal.walnutWarm(x, 8, 25),
      isFerrule ? 'metallic_forged' : 'timber_walnut',
    );
  }
  // Padded ivory-felt mallet striker head at x = 42..44, z = 24..26, gy = 7..9
  for (let y = 7; y <= 9; y += 1) {
    for (let z = 24; z <= 26; z += 1) {
      for (let x = 42; x <= 44; x += 1) {
        if (Math.hypot(x - 43, y - 8, z - 25) > 1.65) continue;
        setSafe(g, x, y, z, y === 9 ? pal.feltBright(x, y, z) : pal.feltBase(x, y, z), 'cloth_velvet');
      }
    }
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
    slateBase: paint('plaster', 0x555d66),
    slateLight: paint('plaster', 0x737d87),
    slateDark: paint('plaster', 0x353b42),

    walnutBase: paint('timber', 0x4f301d),
    walnutWarm: paint('timber', 0x6e442a),
    walnutDark: paint('timber', 0x2e1a0e),

    brassBase: paint('metal', 0xc79532),
    brassBright: paint('metal', 0xebd16b),
    bronzeBright: paint('metal', 0xb88635),
    bronzeAged: paint('metal', 0x6e5122),
    copperBand: paint('metal', 0xa8552a),

    feltBase: paint('plaster', 0xe0d6c1),
    feltBright: paint('plaster', 0xf5efe0),

    runeCyan: paint('glaze', 0x42e3d8),
    runeGold: paint('glaze', 0xffc440),
    coreCyan: paint('glaze', 0x36d4eb),
    coreBright: paint('glaze', 0xc9faff),
  };

  // 1. Stepped deepwell slate plinth & carved walnut chime frame grounded at gy = 0
  buildSlatePlinthAndWalnutFrame(g, pal);

  // 2. Five graduated hollow square-bore resonant brass chime tubes
  buildFiveHarmonicBrassChimes(g, pal);

  // 3. Tuning-fork resonance spring lock, stone notation stele & striking mallet
  buildLockSteleAndMallet(g, pal);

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
  min: Object.freeze({ x: -0.775, y: 0, z: -0.3 }),
  max: Object.freeze({ x: 0.775, y: 1.525, z: 0.3 }),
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
    tag: 'relic_puzzle',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '音律敲击铜阵',
  nameEn: 'Harmonic Brass Chime Bar Array',
  lore: '深井青石基座上立胡桃木牌楼横梁，高低悬列五根中空方腔共鸣黄铜声管，底座正中嵌青铜音叉共鸣簧锁，旁置微光音符记谱石碑与毡头敲击木槌。',
  category: 'relic',
  domain: 'deepwell_traps_puzzles_and_camps',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'puzzle', 'chime_array', 'brass_pipes', 'harmonic_lock', 'deepwell']),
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
    declaredPrimitives: 4,
    maxVertices: 45000,
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['emissive_rune', 'timber_walnut', 'metallic_forged', 'stone_ashlar', 'emissive_glow', 'cloth_velvet']),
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
