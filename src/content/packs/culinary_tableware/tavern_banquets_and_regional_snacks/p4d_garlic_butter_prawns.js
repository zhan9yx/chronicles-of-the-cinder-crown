/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/p4d_garlic_butter_prawns.js
 * Session 5 Phase 4 (Wave P4F13 / Seat neon04) standalone culinary tableware module:
 * `c11_snk_garlic_butter_prawns` (pack_c11_tavern_banquets_and_regional_snacks).
 *
 * Garlic Butter Prawns (蒜香黄油大虾盘):
 * - Oval seasoned cast-iron sizzling skillet with hammered copper rim and loop
 *   handles (`forged_metal`/`brass`/`metal`) seated on a beveled walnut wooden underliner
 *   board strictly grounded at y = 0 (`canonical PBR`), filled with sizzling
 *   golden garlic butter sauce and oil bubbles (`glaze`), holding
 *   six plump butterflied coral-red prawns arranged in a ring with raised tail
 *   fans, topped with crispy toasted garlic chips, bright green chopped parsley,
 *   and two fresh yellow lemon wedges, paired with two toasted baguette slices
 *   resting on the right ledge of the wooden board.
 */

import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c11_snk_garlic_butter_prawns';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_tavern_banquets_and_regional_snacks';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 18;
const GRID_D = 48;
const SKILLET_CX = 26;
const SKILLET_CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '蒜香黄油大虾盘',
  category: 'small_prop',
  subCategory: 'tavern_banquet_dish',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 2, style: 'sizzling_skillet' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['banquet', 'seafood', 'prawns', 'skillet', 'butter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.1, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.1, 0.28]),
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

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Stamps the beveled walnut wooden underliner board strictly grounded at gy = 0
 * (`canonical PBR`), featuring a recessed oval cradle for the sizzling skillet
 * and a right-side ledge for the toasted baguette slices.
 */
function buildWoodenTrivet(g, pal) {
  const boardCX = 32;
  const boardCZ = 24;

  for (let y = 0; y <= 2; y += 1) {
    const hx = y === 0 ? 27.0 : 28.5;
    const hz = y === 0 ? 17.5 : 18.8;
    const cr = y === 0 ? 8.0 : 9.0;

    for (let z = 4; z <= GRID_D - 5; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const dBoard = roundedRectSDF(x, z, boardCX, boardCZ, hx, hz, cr);
        if (dBoard > 0) continue;

        // Carve recessed oval cradle at gy = 2 where the skillet sits
        if (y === 2) {
          const oval = Math.hypot((x - SKILLET_CX) / 18.2, (z - SKILLET_CZ) / 13.4);
          if (oval < 1.0) continue;
        }

        const isBevelEdge = dBoard >= -1.5;
        let col = pal.woodMid(x, y, z);
        if (y === 0 || isBevelEdge) {
          col = pal.woodDark(x, y, z);
        } else if ((z + Math.floor(x * 0.25)) % 4 === 0) {
          col = pal.woodGrain(x, y, z);
        }
        g.set(x, y, z, col, 'timber');
      }
    }
  }
}

/**
 * Stamps the oval seasoned cast-iron sizzling skillet with hammered copper rim
 * and dual forged copper side loop handles (`forged_metal`/`brass`/`metal`).
 */
function buildCastIronCopperSkillet(g, pal) {
  for (let z = 6; z <= GRID_D - 7; z += 1) {
    for (let x = 4; x <= 49; x += 1) {
      const dx = x - SKILLET_CX;
      const dz = z - SKILLET_CZ;

      // Solid cast-iron skillet floor seated in the wooden cradle (gy = 2..3)
      const ovalBase = Math.hypot(dx / 17.8, dz / 13.0);
      if (ovalBase <= 1.0) {
        g.set(x, 2, z, pal.ironDark(x, 2, z), 'forged_metal');
        g.set(x, 3, z, pal.ironMid(x, 3, z), 'forged_metal');
      }

      // Flaring dark cast-iron skillet walls (gy = 4..6)
      for (let y = 4; y <= 6; y += 1) {
        const flare = (y - 4) * 0.65;
        const rIn = Math.hypot(dx / (16.4 + flare), dz / (11.6 + flare));
        const rOut = Math.hypot(dx / (18.4 + flare), dz / (13.6 + flare));
        if (rIn >= 1.0 && rOut <= 1.0) {
          const col = rOut >= 0.94 ? pal.ironDark(x, y, z) : pal.ironMid(x, y, z);
          g.set(x, y, z, col, 'forged_metal');
        }
      }

      // Hammered copper rolled rim lip (gy = 7..8)
      const rimIn = Math.hypot(dx / 17.6, dz / 12.8);
      const rimOut = Math.hypot(dx / 20.4, dz / 15.6);
      if (rimIn >= 1.0 && rimOut <= 1.0) {
        const isTopLip = rimOut >= 0.89;
        g.set(
          x,
          7,
          z,
          isTopLip ? pal.copperDeep(x, 7, z) : pal.copperBright(x, 7, z),
          'forged_metal'
        );
        if (rimIn >= 1.03 && rimOut <= 0.97) {
          g.set(x, 8, z, pal.copperBright(x, 8, z), 'forged_metal');
        }
      }
    }
  }

  // Forged copper loop handles on left (x = 3..6) and right (x = 46..49) ends of the skillet
  for (const side of [-1, 1]) {
    const hxBase = SKILLET_CX + side * 20;
    for (let z = SKILLET_CZ - 4; z <= SKILLET_CZ + 4; z += 1) {
      const dz = Math.abs(z - SKILLET_CZ);
      for (let step = 0; step <= 3; step += 1) {
        const x = hxBase + side * step;
        const isLoopBar = step === 3 || dz >= 3;
        if (!isLoopBar) continue;
        if (x < 1 || x >= GRID_W - 1) continue;
        const y = step >= 2 ? 8 : 7;
        g.set(x, y, z, step === 3 ? pal.copperBright(x, y, z) : pal.copperDeep(x, y, z), 'forged_metal');
      }
    }
  }
}

/**
 * Fills the skillet well with sizzling golden garlic butter sauce and rising
 * butter bubbles (`glaze`).
 */
function buildGarlicButterPool(g, pal, isLod1) {
  for (let y = 4; y <= 5; y += 1) {
    const rx = y === 4 ? 16.5 : 17.1;
    const rz = y === 4 ? 11.7 : 12.3;
    for (let z = SKILLET_CZ - 13; z <= SKILLET_CZ + 13; z += 1) {
      for (let x = SKILLET_CX - 18; x <= SKILLET_CX + 18; x += 1) {
        const oval = Math.hypot((x - SKILLET_CX) / rx, (z - SKILLET_CZ) / rz);
        if (oval > 1.0) continue;
        const n = hash2D(x, z, 29);
        let col;
        if (y === 4) {
          col = pal.butterDeep(x, y, z);
        } else {
          col = n > 0.82 ? pal.butterFoam(x, y, z) : pal.butterGold(x, y, z);
        }
        g.set(x, y, z, col, 'glass');

        // Sizzling golden butter bubbles on the surface (LOD0)
        if (!isLod1 && y === 5 && oval > 0.55 && oval < 0.94 && n > 0.93) {
          g.set(x, 6, z, pal.butterFoam(x, 6, z), 'glass');
        }
      }
    }
  }
}

/**
 * Stamps one plump roasted butterflied prawn curled in a C-arc with coral-red
 * segmented shell, pearly-white split dorsal flesh, and a raised crimson tail
 * fan (`canonical PBR`).
 */
function stampButterfliedPrawn(g, ringAngle, pal, isLod1) {
  const orbitX = 10.6;
  const orbitZ = 7.4;
  const pcx = SKILLET_CX + Math.cos(ringAngle) * orbitX;
  const pcz = SKILLET_CZ + Math.sin(ringAngle) * orbitZ;

  // Tangent direction along the ring so prawns nestle head-to-tail
  const baseYaw = ringAngle + Math.PI * 0.52;
  const segments = 16;

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments; // 0 = plump head/shoulder end, 1 = curled tail fan
    const arc = (t - 0.5) * 2.15;
    const localR = 3.5;
    const lx = Math.cos(arc) * localR - 1.2;
    const lz = Math.sin(arc) * localR;

    const cosY = Math.cos(baseYaw);
    const sinY = Math.sin(baseYaw);
    const sx = pcx + lx * cosY - lz * sinY;
    const sz = pcz + lx * sinY + lz * cosY;
    // Arch rises slightly toward the curled tail tip
    const sy = 6.2 + Math.sin(t * Math.PI) * 1.9 + (t > 0.72 ? (t - 0.72) * 8.5 : 0);

    // Body tapers smoothly from plump thorax (r ~ 2.45) to narrow tail base (r ~ 1.05)
    const rad = 2.45 * (1 - t * 0.56);
    const ir = Math.ceil(rad);

    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dy * 1.08, dz);
          if (d > rad) continue;

          const gx = Math.round(sx + dx);
          const gy = Math.round(sy + dy);
          const gz = Math.round(sz + dz);
          if (gx < 2 || gx >= GRID_W - 2 || gy < 4 || gy >= GRID_H - 1 || gz < 2 || gz >= GRID_D - 2) continue;

          let col;
          if (t >= 0.84) {
            // Crimson fanned prawn tail fin
            col = dy >= 0 ? pal.prawnTail(gx, gy, gz) : pal.prawnChar(gx, gy, gz);
          } else if (dy >= rad * 0.25 && d <= rad * 0.85 && t > 0.12 && t < 0.78) {
            // Butterflied open dorsal split revealing tender pearly-white prawn meat
            col = Math.abs(dx) <= 1 ? pal.prawnMeat(gx, gy, gz) : pal.prawnBlush(gx, gy, gz);
          } else {
            // Roasted coral-red shell with subtle segment banding
            const isBand = i % 3 === 0;
            if (isBand) {
              col = pal.prawnCoral(gx, gy, gz);
            } else if (dy < -1) {
              col = pal.prawnChar(gx, gy, gz);
            } else {
              col = pal.prawnShell(gx, gy, gz);
            }
          }
          g.set(gx, gy, gz, col, 'scale');
        }
      }
    }

    // Fanned forked tail tips at t === 1
    if (i === segments) {
      const tx = Math.round(sx);
      const ty = Math.min(GRID_H - 2, Math.round(sy + 1));
      const tz = Math.round(sz);
      for (const [ox, oz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (tx + ox >= 2 && tx + ox < GRID_W - 2 && tz + oz >= 2 && tz + oz < GRID_D - 2) {
          g.set(tx + ox, ty, tz + oz, pal.prawnTail(tx + ox, ty, tz + oz), 'scale');
        }
      }
    }

    // Dusted parsley flecks & crispy garlic bits clinging to prawn backs (LOD0)
    if (!isLod1 && i % 4 === 2 && t < 0.75) {
      const hx = Math.round(sx);
      const hy = Math.min(GRID_H - 2, Math.round(sy + rad));
      const hz = Math.round(sz);
      g.set(hx, hy, hz, i % 8 === 2 ? pal.parsleyBright(hx, hy, hz) : pal.garlicChip(hx, hy, hz), i % 8 === 2 ? 'foliage' : 'plaster');
    }
  }
}

/**
 * Stamps two bright yellow lemon wedges nestled in the center of the prawn ring
 * plus crispy toasted garlic chips and chopped parsley across the skillet.
 */
function buildLemonGarlicAndParsley(g, pal, isLod1) {
  // Two fresh yellow lemon wedges in the skillet center
  const wedges = [
    { cx: SKILLET_CX - 1.5, cy: 7.2, cz: SKILLET_CZ - 1.8, yaw: 0.4 },
    { cx: SKILLET_CX + 2.2, cy: 7.0, cz: SKILLET_CZ + 2.0, yaw: -2.4 },
  ];
  for (const w of wedges) {
    const cosY = Math.cos(w.yaw);
    const sinY = Math.sin(w.yaw);
    for (let u = -4; u <= 4; u += 1) {
      for (let v = 0; v <= 4; v += 1) {
        const r = Math.hypot(u / 4.2, v / 3.6);
        if (r > 1.0) continue;
        for (let t = -1; t <= 1; t += 1) {
          const rx = u * cosY - t * sinY;
          const rz = u * sinY + t * cosY;
          const gx = Math.round(w.cx + rx);
          const gy = Math.round(w.cy + v - 1.5);
          const gz = Math.round(w.cz + rz);
          if (gy < 5 || gy >= GRID_H - 1) continue;

          let col;
          if (r >= 0.84) {
            col = pal.lemonRind(gx, gy, gz);
          } else if (r >= 0.72) {
            col = pal.lemonPith(gx, gy, gz);
          } else {
            col = pal.lemonPulp(gx, gy, gz);
          }
          g.set(gx, gy, gz, col, 'plaster');
        }
      }
    }
  }

  // Crispy toasted garlic chips floating in the golden butter
  const chips = [
    [18, 6, 17], [22, 6, 15], [32, 6, 16], [37, 6, 20],
    [35, 6, 31], [29, 6, 33], [19, 6, 30], [15, 6, 24],
    [25, 6, 21], [28, 6, 27],
  ];
  const chipCount = isLod1 ? 5 : chips.length;
  for (let i = 0; i < chipCount; i += 1) {
    const [cx, cy, cz] = chips[i];
    g.set(cx, cy, cz, pal.garlicChip(cx, cy, cz), 'plaster');
    g.set(cx + 1, cy, cz, pal.garlicCrisp(cx + 1, cy, cz), 'plaster');
  }

  // Bright emerald chopped parsley scattered over the garlic butter
  const herbs = [
    [16, 6, 20], [20, 6, 18], [24, 6, 14], [30, 6, 15],
    [35, 6, 18], [39, 6, 24], [36, 6, 29], [31, 6, 32],
    [23, 6, 33], [17, 6, 28], [26, 6, 24], [29, 6, 22],
  ];
  const herbCount = isLod1 ? 6 : herbs.length;
  for (let i = 0; i < herbCount; i += 1) {
    const [hx, hy, hz] = herbs[i];
    g.set(hx, hy, hz, i % 2 === 0 ? pal.parsleyBright(hx, hy, hz) : pal.parsleyDeep(hx, hy, hz), 'foliage');
  }
}

/**
 * Stamps two crusty toasted baguette slices resting diagonally on the right
 * ledge of the walnut wooden board (`canonical PBR`).
 */
function buildToastedBaguetteSlices(g, pal, isLod1) {
  const slices = [
    { cx: 52.5, cy: 5.5, cz: 20.5, yaw: 0.35, pitch: 0.32 },
    { cx: 54.0, cy: 5.5, cz: 27.5, yaw: 0.22, pitch: 0.36 },
  ];

  for (const s of slices) {
    const cosY = Math.cos(s.yaw);
    const sinY = Math.sin(s.yaw);
    const cosP = Math.cos(s.pitch);
    const sinP = Math.sin(s.pitch);

    for (let u = -5; u <= 5; u += 1) {
      for (let v = -3; v <= 3; v += 1) {
        const ell = Math.hypot(u / 4.8, v / 2.9);
        if (ell > 1.0) continue;
        for (let w = -1; w <= 1; w += 1) {
          const py = v * cosP - w * sinP;
          const pz = v * sinP + w * cosP;
          const rx = u * cosY + pz * sinY;
          const rz = -u * sinY + pz * cosY;

          const gx = Math.round(s.cx + rx);
          const gy = Math.round(s.cy + py);
          const gz = Math.round(s.cz + rz);
          if (gx < 2 || gx >= GRID_W - 2 || gy < 3 || gy >= GRID_H - 1 || gz < 2 || gz >= GRID_D - 2) continue;

          let col;
          if (ell >= 0.78) {
            col = u > 2 || v > 1 ? pal.breadChar(gx, gy, gz) : pal.breadCrust(gx, gy, gz);
          } else {
            const isHerb = !isLod1 && w === 1 && hash2D(gx * 7, gz * 5, 73) > 0.86;
            if (isHerb) {
              col = pal.parsleyBright(gx, gy, gz);
            } else {
              col = w >= 0 && hash2D(gx, gz, 31) > 0.48
                ? pal.breadButter(gx, gy, gz)
                : pal.breadCrumb(gx, gy, gz);
            }
          }
          g.set(gx, gy, gz, col, 'plaster');
        }
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);

  const pal = {
    woodDark: paint('timber', 0x4a2e1b),
    woodMid: paint('timber', 0x6b4328),
    woodGrain: paint('timber', 0x825433),

    ironDark: paint('metal', 0x22252b),
    ironMid: paint('metal', 0x363b44),
    copperBright: paint('metal', 0xd97d42),
    copperDeep: paint('metal', 0x9c4d22),

    butterDeep: paint('glaze', 0xd19219),
    butterGold: paint('glaze', 0xf2bc2e),
    butterFoam: paint('glaze', 0xffe482),

    prawnShell: paint('glaze', 0xe33d1e),
    prawnCoral: paint('glaze', 0xf5693d),
    prawnChar: paint('glaze', 0x9c2011),
    prawnTail: paint('glaze', 0xc42116),
    prawnMeat: paint('plaster', 0xf8e5d6),
    prawnBlush: paint('plaster', 0xf2b9a0),

    garlicChip: paint('plaster', 0xebd088),
    garlicCrisp: paint('timber', 0xba7d2c),
    parsleyBright: paint('glaze', 0x3ba834),
    parsleyDeep: paint('glaze', 0x226e24),

    lemonRind: paint('glaze', 0xf2cf22),
    lemonPith: paint('plaster', 0xf7f2dc),
    lemonPulp: paint('glaze', 0xfae878),

    breadCrust: paint('timber', 0xa86426),
    breadChar: paint('timber', 0x693914),
    breadCrumb: paint('plaster', 0xf0dc9e),
    breadButter: paint('glaze', 0xe6c155),
  };

  // 1. Beveled walnut wooden underliner board strictly grounded at gy = 0
  buildWoodenTrivet(g, pal);

  // 2. Oval seasoned cast-iron sizzling skillet with hammered copper rim & handles
  buildCastIronCopperSkillet(g, pal);

  // 3. Sizzling golden garlic butter sauce pool with rising bubbles
  buildGarlicButterPool(g, pal, isLod1);

  // 4. Six plump butterflied coral-red prawns arranged in a ring
  for (let i = 0; i < 6; i += 1) {
    const angle = (i * Math.PI) / 3 + 0.22;
    stampButterfliedPrawn(g, angle, pal, isLod1);
  }

  // 5. Two fresh yellow lemon wedges, crispy toasted garlic chips & chopped parsley
  buildLemonGarlicAndParsley(g, pal, isLod1);

  // 6. Two diagonal toasted baguette slices on the right wooden board ledge
  buildToastedBaguetteSlices(g, pal, isLod1);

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
  min: Object.freeze({ x: -0.18, y: 0, z: -0.114 }),
  max: Object.freeze({ x: 0.18, y: 0.084, z: 0.114 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '蒜香黄油大虾盘',
  nameEn: 'Garlic Butter Prawns',
  lore: '椭圆铜边铸铁滋滋盘稳坐于胡桃木隔热托盘上，盘内六只通红饱满的开背大虾环状码放于金黄冒泡的蒜蓉黄油汁中，点缀焦脆蒜片、翠绿欧芹碎与两片黄柠檬角，木托右侧搭配两片烘烤法棍。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'banquet', 'seafood', 'prawns', 'skillet', 'butter', 'small_prop']),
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
