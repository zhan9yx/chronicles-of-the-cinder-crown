/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p5r_trp_astral_alignment_blade_altar.js
 * Session 5 Phase 5 (Wave P5F17 / Seat neon04) standalone Part R relic module:
 * `c11_trp_astral_alignment_blade_altar` (`pack_c11_deepwell_traps_puzzles_and_camps`).
 *
 * Astral Alignment Blade Plinth (星象对位剑台):
 * - Stepped volcanic-obsidian puzzle plinth (~1.38m wide x 1.25m tall) grounded flush at
 *   y = 0 (`stone_basalt` basalt foundation + `glazed_ceramic` polished obsidian panels),
 *   framed with forged-brass corner clamps and an astronomic degree bezel (`metallic_forged`).
 * - Three deep cross-shaped sword slots carved cleanly with `g.clear()`, each housing a
 *   forged-brass mechanical spring-tongue at the base (`metallic_forged`).
 * - Central slot holds an inserted ancient relic broadsword hilt (`metallic_forged` +
 *   `leather_dark` leather grip), illuminating sapphire-blue and astral-gold constellation
 *   polylines and star-runes (`emissive_rune`) across the tabletop and front mural face.
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_trp_astral_alignment_blade_altar';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_deepwell_traps_puzzles_and_camps';
export const VOXEL_SIZE = 0.025;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 54;
const GRID_D = 40;
const CX = 30;
const CZ = 20;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '星象对位剑台',
  nameEn: 'Astral Alignment Blade Plinth',
  category: 'relic',
  subCategory: 'dungeon_puzzle_plinth',
  voxelSizeMeters: VOXEL_SIZE,
  plinthHeightMeters: 0.85,
  slotCount: 3,
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'altar_front_align',
      kind: 'puzzle_altar',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.92 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.58 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.00 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'astral_blade_control',
      kind: 'control',
      socket: 'altar_front_align',
      at: Object.freeze([0, 0.85, -0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'astral_star_clue',
      kind: 'clue',
      socket: 'altar_front_align',
      at: Object.freeze([0, 0.45, 0.34]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'astral_relic_blade',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.85, -0.05]),
    minOffsetMeters: 0,
    maxOffsetMeters: 0.12,
    description: 'Ancient relic broadsword hilt depressing the central astral alignment spring-tongue',
  }),
]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving grounding, glowing star-runes, and metalwork.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 'stone_basalt';
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = (matId > 0 ? src.materialKeys[matId - 1] : null) || 'stone_basalt';
              let score = 1;
              if (dy === 0 && sy === 0) score += 20;
              if (matKey === 'emissive_rune') score += 16;
              else if (matKey === 'metallic_forged') score += 7;
              else if (matKey === 'glazed_ceramic') score += 3;
              if (oy === 1) score += 1;
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Sculpts the stepped dark-basalt foundation, polished obsidian plinth body,
 * forged-brass corner clamps, and flared tabletop astronomic bezel (gy = 0..33).
 */
function buildObsidianPlinth(g, pal) {
  // 1. Stepped dark-basalt foundation (gy = 0..5), strictly grounded at gy = 0
  for (let y = 0; y <= 5; y += 1) {
    const shrink = y >= 3 ? 2 : 0;
    const x0 = 3 + shrink;
    const x1 = 57 - shrink;
    const z0 = 4 + shrink;
    const z1 = 36 - shrink;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if ((x === x0 || x === x1) && (z === z0 || z === z1)) continue;
        const onEdge = x === x0 || x === x1 || z === z0 || z === z1;
        const col = onEdge ? pal.basaltLight(x, y, z)
          : (y <= 1 ? pal.basaltDeep(x, y, z) : pal.basaltMid(x, y, z));
        g.set(x, y, z, col, 'stone_basalt');
      }
    }
  }

  // 2. Main sculpted obsidian pedestal shaft (gy = 6..26)
  for (let y = 6; y <= 26; y += 1) {
    const x0 = 7;
    const x1 = 53;
    const z0 = 7;
    const z1 = 33;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const isCornerClamp = (x <= x0 + 2 || x >= x1 - 2) && (z <= z0 + 2 || z >= z1 - 2);
        const isTrimBand = (y === 6 || y === 26) && (x === x0 || x === x1 || z === z0 || z === z1);

        // Recessed side fluted panels on left/right faces
        const isSideRecess = (x === x0 || x === x1) && y >= 10 && y <= 22 && z >= 12 && z <= 28 && ((z % 3) === 0);
        if (isSideRecess) continue;

        if (isCornerClamp || isTrimBand) {
          const isRivet = (y === 9 || y === 16 || y === 23) && (x === x0 || x === x1 || z === z0 || z === z1);
          const col = isRivet ? pal.brassBright(x, y, z)
            : (y === 26 || y === 6 ? pal.brassMid(x, y, z) : pal.brassDark(x, y, z));
          g.set(x, y, z, col, 'metallic_forged');
        } else {
          const onWall = x === x0 || x === x1 || z === z0 || z === z1;
          const h = hash3D(x, y, z, 19);
          const col = h > 0.72 ? pal.obsidianSheen(x, y, z)
            : (onWall ? pal.obsidianMid(x, y, z) : pal.obsidianDeep(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 3. Flared obsidian tabletop slab & forged-brass astronomic bezel (gy = 27..33)
  for (let y = 27; y <= 33; y += 1) {
    const flare = y <= 28 ? 1 : (y <= 30 ? 2 : 3);
    const x0 = 7 - flare;
    const x1 = 53 + flare;
    const z0 = 7 - Math.min(2, flare);
    const z1 = 33 + Math.min(2, flare);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if ((x === x0 || x === x1) && (z === z0 || z === z1)) continue;
        const onOuterRim = x === x0 || x === x1 || z === z0 || z === z1;
        const onInnerBezel = y === 33 && (x === x0 + 1 || x === x1 - 1 || z === z0 + 1 || z === z1 - 1);

        if ((y >= 31 && onOuterRim) || onInnerBezel) {
          const isDegreeTick = y === 33 && (((x % 4) === 0) || ((z % 4) === 0));
          const col = isDegreeTick ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z);
          g.set(x, y, z, col, 'metallic_forged');
        } else if (y === 27 || y === 28) {
          g.set(x, y, z, pal.basaltMid(x, y, z), 'stone_basalt');
        } else {
          const h = hash3D(x, y, z, 37);
          const col = h > 0.78 ? pal.obsidianSheen(x, y, z) : pal.obsidianMid(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Carves three genuine cross-shaped sword slots into the obsidian tabletop
 * using `g.clear()`, installs forged-brass rim guards and recessed spring-tongues
 * (`槽底簧舌`), and illuminates the central activated slot halo.
 */
function carveThreeCrossBladeSlots(g, pal) {
  const slots = [
    { cx: 14, cz: 20, activated: false },
    { cx: CX, cz: 18, activated: true },
    { cx: 46, cz: 20, activated: false },
  ];

  for (let s = 0; s < slots.length; s += 1) {
    const sl = slots[s];

    // 1. Raised forged-brass cross-slot collar bezel on tabletop (gy = 33)
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const inLongBar = Math.abs(dx) <= 4 && Math.abs(dz) <= 2;
        const inCrossBar = Math.abs(dx) <= 2 && Math.abs(dz) <= 4;
        if (!inLongBar && !inCrossBar) continue;
        const x = sl.cx + dx;
        const z = sl.cz + dz;
        const col = sl.activated ? pal.brassBright(x, 33, z) : pal.brassMid(x, 33, z);
        g.set(x, 33, z, col, 'metallic_forged');
      }
    }

    // 2. Carve genuine deep cross-shaped cavity (gy = 28..33) via `g.clear()`
    for (let y = 28; y <= 33; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const inLongSlot = Math.abs(dx) <= 3 && Math.abs(dz) <= 1;
          const inCrossSlot = Math.abs(dx) <= 1 && Math.abs(dz) <= 3;
          if (!inLongSlot && !inCrossSlot) continue;
          g.clear(sl.cx + dx, y, sl.cz + dz);
        }
      }
    }

    // 3. Forged-brass spring-tongue pressure plate (`槽底簧舌`) at cavity floor (gy = 28..29)
    const tongueY = sl.activated ? 28 : 29;
    for (let dx = -2; dx <= 2; dx += 1) {
      g.set(sl.cx + dx, tongueY, sl.cz, pal.brassBright(sl.cx + dx, tongueY, sl.cz), 'metallic_forged');
    }
    for (let dz = -2; dz <= 2; dz += 1) {
      g.set(sl.cx, tongueY, sl.cz + dz, pal.brassMid(sl.cx, tongueY, sl.cz + dz), 'metallic_forged');
    }

    // 4. Activated central slot emits luminous blue-gold star-rune halo along inner lip
    if (sl.activated) {
      const haloPts = [
        [sl.cx - 4, 33, sl.cz],
        [sl.cx + 4, 33, sl.cz],
        [sl.cx, 33, sl.cz - 4],
        [sl.cx, 33, sl.cz + 4],
      ];
      for (const [hx, hy, hz] of haloPts) {
        g.set(hx, hy, hz, pal.runeGold(hx, hy, hz), 'emissive_rune');
      }
    }
  }
}

/**
 * Sculpts the ancient relic broadsword hilt plunged vertically into the
 * central activated cross-slot (gy = 29..49).
 */
function buildInsertedRelicBlade(g, pal) {
  const bx = CX;
  const bz = 18;

  // 1. Heavy forged-steel blade ricasso descending into the central slot (gy = 29..35)
  for (let y = 29; y <= 35; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const isFuller = dx === 0;
      const col = isFuller ? pal.steelDark(bx + dx, y, bz) : pal.steelBright(bx + dx, y, bz);
      g.set(bx + dx, y, bz, col, 'metallic_forged');
    }
    // Central ridge thickness
    g.set(bx, y, bz - 1, pal.steelMid(bx, y, bz - 1), 'metallic_forged');
    g.set(bx, y, bz + 1, pal.steelMid(bx, y, bz + 1), 'metallic_forged');
  }

  // 2. Wide star-winged forged-brass crossguard (`护手`, gy = 36..38)
  for (let dx = -6; dx <= 6; dx += 1) {
    const wingLift = Math.abs(dx) >= 4 ? 1 : 0;
    const baseY = 36 + wingLift;
    for (let dy = 0; dy <= 1; dy += 1) {
      const y = baseY + dy;
      const zSpan = Math.abs(dx) <= 2 ? 1 : 0;
      for (let dz = -zSpan; dz <= zSpan; dz += 1) {
        const col = Math.abs(dx) >= 5 || dy === 1
          ? pal.brassBright(bx + dx, y, bz + dz)
          : pal.brassMid(bx + dx, y, bz + dz);
        g.set(bx + dx, y, bz + dz, col, 'metallic_forged');
      }
    }
  }
  // Glowing sapphire-blue astral gem inlaid at center of crossguard
  g.set(bx, 37, bz + 1, pal.runeCyan(bx, 37, bz + 1), 'emissive_rune');
  g.set(bx, 37, bz - 1, pal.runeCyan(bx, 37, bz - 1), 'emissive_rune');

  // 3. Ribbed dark-leather wrapped grip with brass wire rings (gy = 38..45)
  for (let y = 38; y <= 45; y += 1) {
    const isRing = y === 40 || y === 43;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        if (isRing) {
          g.set(bx + dx, y, bz + dz, pal.brassMid(bx + dx, y, bz + dz), 'metallic_forged');
        } else {
          g.set(bx + dx, y, bz + dz, pal.leatherGrip(bx + dx, y, bz + dz), 'leather_dark');
        }
      }
    }
  }

  // 4. Faceted octagonal astral pommel crowned with a glowing star node (gy = 46..49)
  for (let y = 46; y <= 49; y += 1) {
    const r = y === 47 || y === 48 ? 2.1 : 1.4;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const isStarCore = y === 49 && dx === 0 && dz === 0;
        if (isStarCore) {
          g.set(bx, y, bz, pal.runeGold(bx, y, bz), 'emissive_rune');
        } else {
          const col = y >= 48 ? pal.brassBright(bx + dx, y, bz + dz) : pal.steelMid(bx + dx, y, bz + dz);
          g.set(bx + dx, y, bz + dz, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Etches luminous sapphire-cyan and astral-gold constellation polylines
 * (`星宿折线`) across the tabletop circuits and front obsidian mural face.
 */
function buildAstralConstellationInlays(g, pal) {
  // 1. Tabletop glowing astral alignment circuits radiating from central slot (gy = 33)
  const topLines = [
    [[CX - 5, 33, 18], [22, 33, 15], [19, 33, 20]],
    [[CX + 5, 33, 18], [38, 33, 15], [41, 33, 20]],
    [[CX, 33, 23], [CX, 33, 31]],
    [[CX, 33, 13], [CX, 33, 8]],
    [[14, 33, 15], [14, 33, 10], [22, 33, 10]],
    [[46, 33, 15], [46, 33, 10], [38, 33, 10]],
  ];
  for (let i = 0; i < topLines.length; i += 1) {
    const pts = topLines[i];
    const isLit = i <= 3;
    strand(
      g,
      pts,
      (x, y, z) => (isLit ? pal.runeCyan(x, y, z) : pal.brassBright(x, y, z)),
      0,
      isLit ? 'emissive_rune' : 'metallic_forged',
    );
  }
  // Golden star-node junctions on the tabletop
  const topNodes = [
    [22, 33, 15],
    [38, 33, 15],
    [CX, 33, 27],
    [CX, 33, 10],
  ];
  for (const [nx, ny, nz] of topNodes) {
    g.set(nx, ny, nz, pal.runeGold(nx, ny, nz), 'emissive_rune');
  }

  // 2. Front obsidian mural face constellation polyline (`z = 33, gy = 9..23`)
  const frontZ = 33;
  const frontConstellation = [
    [13, 14, frontZ],
    [19, 20, frontZ],
    [25, 16, frontZ],
    [30, 22, frontZ],
    [35, 16, frontZ],
    [41, 20, frontZ],
    [47, 13, frontZ],
  ];
  strand(g, frontConstellation, (x, y, z) => pal.runeCyan(x, y, z), 0, 'emissive_rune');
  // Lower secondary constellation branch
  strand(
    g,
    [[19, 20, frontZ], [24, 11, frontZ], [30, 13, frontZ], [36, 11, frontZ], [41, 20, frontZ]],
    (x, y, z) => pal.runeDeep(x, y, z),
    0,
    'emissive_rune',
  );
  // Bright astral-gold star vertex nodes along the front constellation
  for (const [sx, sy, sz] of frontConstellation) {
    g.set(sx, sy, sz, pal.runeGold(sx, sy, sz), 'emissive_rune');
  }

  // 3. Back obsidian wall symmetric geometric star polyline (`z = 7`)
  const backZ = 7;
  strand(
    g,
    [[15, 15, backZ], [23, 21, backZ], [30, 14, backZ], [37, 21, backZ], [45, 15, backZ]],
    (x, y, z) => pal.runeDeep(x, y, z),
    0,
    'emissive_rune',
  );
  for (const [sx, sy] of [[23, 21], [30, 14], [37, 21]]) {
    g.set(sx, sy, backZ, pal.runeGold(sx, sy, backZ), 'emissive_rune');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    basaltDeep: paint('ashlar', 0x1b1e24),
    basaltMid: paint('ashlar', 0x2b3038),
    basaltLight: paint('ashlar', 0x424954),

    obsidianDeep: paint('glaze', 0x10131c),
    obsidianMid: paint('glaze', 0x1a2030),
    obsidianSheen: paint('glaze', 0x2b364f),

    brassDark: paint('metal', 0x6b4e24),
    brassMid: paint('metal', 0xa67c37),
    brassBright: paint('metal', 0xdbb05c),

    steelDark: paint('metal', 0x3b404a),
    steelMid: paint('metal', 0x6c7585),
    steelBright: paint('metal', 0xa6b2c4),

    leatherGrip: paint('plaster', 0x4a291a),

    runeDeep: paint('glaze', 0x2979d9),
    runeCyan: paint('glaze', 0x57c7ff),
    runeGold: paint('glaze', 0xffdb6e),
  };

  // 1. Stepped basalt foundation, polished obsidian plinth & brass clamps
  buildObsidianPlinth(g, pal);

  // 2. Carve 3 genuine cross-shaped sword slots with brass spring-tongues
  carveThreeCrossBladeSlots(g, pal);

  // 3. Ancient relic broadsword hilt plunged into the central activated slot
  buildInsertedRelicBlade(g, pal);

  // 4. Luminous sapphire-blue and astral-gold constellation polylines & star nodes
  buildAstralConstellationInlays(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving grounding & star-runes
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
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
  min: Object.freeze({ x: -0.6875, y: 0, z: -0.4125 }),
  max: Object.freeze({ x: 0.6875, y: 1.25, z: 0.4125 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '星象对位剑台',
  nameEn: 'Astral Alignment Blade Plinth',
  lore: '雕满星宿折线的黑曜石方台开有三道十字剑槽，须按壁画星位插入残剑压合槽底簧舌以点亮星纹。',
  category: 'relic',
  domain: 'deepwell_traps_puzzles_and_camps',
  craftTier: MASTER,
  tags: Object.freeze([
    'relic',
    'puzzle',
    'astral',
    'obsidian',
    'blade_altar',
    'constellation',
    'deepwell',
    'dungeon',
  ]),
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
