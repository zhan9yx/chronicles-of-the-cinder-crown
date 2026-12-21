/**
 * @file src/content/packs/furnishings/at4_01_bootblack_footrest.js
 * Stage 2 Atomic Asset Session 4 AT4-01 #1: `c10_urb_bootblack_footrest` (擦靴脚踏凳).
 * Street-corner wooden bootblack footrest station (`VS = 1/64`, grounded cleanly at `minY = 0`)
 * featuring mortise-and-tenon oak framing, a copper-trimmed sloped cast-iron shoe rest, a
 * divided side polish-tin and brush tray aligned to `polish_tray_surface`, a lower pull-out
 * sundries shelf with brass handle, and hanging boot-buffing cloths (`clothParts >= 1`,
 * `pin: 'top'`), with zero static water or baked fire/smoke voxels.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'c10_urb_bootblack_footrest';

const VS = 1 / 64; // 0.015625 m/voxel (meets furnishing ceiling <= 0.02m)
const W = 80;
const H = 48;
const D = 64;

export const spec = Object.freeze({
  id: entryId,
  name: '擦靴脚踏凳',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c10_urb_bootblack_footrest_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.36, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'bootblack_station',
    kind: 'station',
    domain: 'leatherwork',
    socket: 'sock_c10_urb_bootblack_footrest_front',
    at: [0, 0.34, 0],
  },
  {
    id: 'polish_tray_surface',
    kind: 'surface',
    socket: 'sock_c10_urb_bootblack_footrest_front',
    at: [0.16, 0.22, 0.04],
    clearanceM: [0.24, 0.18, 0.24],
    accepts: ['polish_tin', 'brush_tool', 'rag_cloth'],
  }
);

function oakGrain(baseHex, darkHex) {
  const hi = shadeColorHex(baseHex, 1.07);
  return (x, y, z) => {
    const plank = ((y >> 2) + (z >> 3)) & 1;
    if ((x & 7) === 0 && (y & 3) === 0) return darkHex;
    return plank ? baseHex : hi;
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

export function build(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  const OAK_MID = 0x734e30;
  const OAK_DARK = 0x4f341f;
  const WALNUT_TRIM = 0x3b2616;
  const IRON_CAST = 0x30343b;
  const COPPER_TRIM = 0xb8763e;
  const BRASS_WARM = 0xc49c48;
  const BRISTLE_TAN = 0x9c8460;

  const wood = oakGrain(OAK_MID, OAK_DARK);

  // Box footprint: x = 16..63 (48 vox = 0.75m), z = 16..47 (32 vox = 0.50m)
  const X0 = 16;
  const X1 = 63;
  const Z0 = 16;
  const Z1 = 47;
  const SPLIT_X = 42; // Left (16..42): footrest pedestal; Right (43..63): divided polish/brush tray

  // =========================================================================
  // 1. SIX MORTISE-AND-TENON OAK LEGS & GROUNDED FOOT PADS (gy = 0..18)
  // =========================================================================
  const legCorners = [
    [X0, Z0],
    [X0, Z1 - 3],
    [X1 - 3, Z0],
    [X1 - 3, Z1 - 3],
    [SPLIT_X - 1, Z0],
    [SPLIT_X - 1, Z1 - 3],
  ];
  for (const [lx, lz] of legCorners) {
    const topY = lx <= SPLIT_X ? 18 : 16;
    for (let y = 0; y <= topY; y += 1) {
      for (let dz = 0; dz <= 3; dz += 1) {
        for (let dx = 0; dx <= 3; dx += 1) {
          const isShoe = y <= 1;
          g.set(lx + dx, y, lz + dz, isShoe ? WALNUT_TRIM : OAK_DARK);
        }
      }
    }
  }

  // =========================================================================
  // 2. LOWER PULL-OUT SUNDRIES SHELF / DRAWER & BRASS PULL (gy = 4..10)
  // =========================================================================
  for (let z = Z0 + 2; z <= Z1 - 2; z += 1) {
    for (let x = X0 + 2; x <= X1 - 2; x += 1) {
      g.set(x, 4, z, OAK_DARK);
      g.set(x, 5, z, OAK_DARK);
      const isSide = x <= X0 + 3 || x >= X1 - 3 || z <= Z0 + 3 || z >= Z1 - 3;
      if (isSide) {
        for (let y = 6; y <= 10; y += 1) {
          g.set(x, y, z, wood(x, y, z));
        }
      }
    }
  }
  // Slightly pulled-out front drawer face & forged brass pull handle (z = Z1..Z1+2)
  for (let x = X0 + 6; x <= SPLIT_X - 2; x += 1) {
    for (let y = 4; y <= 10; y += 1) {
      const isEdge = y === 4 || y === 10 || x === X0 + 6 || x === SPLIT_X - 2;
      g.set(x, y, Z1, isEdge ? WALNUT_TRIM : wood(x, y, Z1));
      g.set(x, y, Z1 + 1, isEdge ? WALNUT_TRIM : wood(x, y, Z1 + 1));
    }
  }
  for (let x = X0 + 13; x <= X0 + 21; x += 1) {
    const isPost = x === X0 + 13 || x === X0 + 21;
    g.set(x, 7, Z1 + 3, BRASS_WARM, 'forged_metal');
    g.set(x, 8, Z1 + 3, BRASS_WARM, 'forged_metal');
    if (isPost) {
      g.set(x, 7, Z1 + 2, BRASS_WARM, 'forged_metal');
      g.set(x, 8, Z1 + 2, BRASS_WARM, 'forged_metal');
    }
  }

  // =========================================================================
  // 3. LEFT MORTISE-AND-TENON FOOTREST PEDESTAL BOX (x = X0..SPLIT_X, gy = 10..18)
  // =========================================================================
  for (let y = 10; y <= 18; y += 1) {
    for (let z = Z0; z <= Z1; z += 1) {
      for (let x = X0; x <= SPLIT_X; x += 1) {
        const isShell = y >= 17 || x <= X0 + 1 || x >= SPLIT_X - 1 || z <= Z0 + 1 || z >= Z1 - 1;
        if (isShell) {
          const isCornerCap = y >= 16 && (x <= X0 + 2 || x >= SPLIT_X - 2) && (z <= Z0 + 2 || z >= Z1 - 2);
          g.set(x, y, z, isCornerCap ? COPPER_TRIM : wood(x, y, z), isCornerCap ? 'forged_metal' : undefined);
        }
      }
    }
  }

  // =========================================================================
  // 4. COPPER-TRIMMED SLOPED CAST-IRON BOOT REST BRACKET (gy = 19..30)
  // =========================================================================
  const REST_CX = (X0 + SPLIT_X) >> 1; // 29
  // Twin flared cast-iron support stanchions
  for (const sz of [Z0 + 8, Z1 - 8]) {
    for (let y = 19; y <= 24; y += 1) {
      const hw = y <= 20 ? 4 : 2;
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -hw; dx <= hw; dx += 1) {
          g.set(REST_CX + dx, y, sz + dz, IRON_CAST, 'forged_metal');
        }
      }
    }
  }
  // Sloped contoured cast-iron shoe plate tilting toward front (+z) with copper rim & heel stop
  for (let z = Z0 + 4; z <= Z1 - 2; z += 1) {
    const t = (z - (Z0 + 4)) / (Z1 - 2 - (Z0 + 4)); // 0 at rear heel, 1 at front toe
    const plateY = 28 - Math.round(t * 5); // 28 at heel (~0.44m) -> 23 at toe (~0.36m)
    const halfW = t < 0.35 ? 4 : 6;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isRim = Math.abs(dx) >= halfW - 1 || z <= Z0 + 5 || z >= Z1 - 3;
      g.set(REST_CX + dx, plateY, z, isRim ? COPPER_TRIM : IRON_CAST, 'forged_metal');
      g.set(REST_CX + dx, plateY - 1, z, IRON_CAST, 'forged_metal');
      // Raised copper-trimmed heel stop ridge at rear of shoe rest
      if (z <= Z0 + 5 && Math.abs(dx) <= 4) {
        g.set(REST_CX + dx, plateY + 1, z, COPPER_TRIM, 'forged_metal');
        g.set(REST_CX + dx, plateY + 2, z, COPPER_TRIM, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 5. RIGHT DIVIDED POLISH-TIN & BRUSH TRAY (x = SPLIT_X+1..X1, gy = 12..16, floor ~0.22m)
  // =========================================================================
  for (let z = Z0; z <= Z1; z += 1) {
    for (let x = SPLIT_X + 1; x <= X1; x += 1) {
      g.set(x, 12, z, wood(x, 12, z));
      g.set(x, 13, z, wood(x, 13, z));
      const isWall = x >= X1 - 1 || z <= Z0 + 1 || z >= Z1 - 1 || (z >= ((Z0 + Z1) >> 1) - 1 && z <= ((Z0 + Z1) >> 1));
      if (isWall) {
        for (let y = 14; y <= 16; y += 1) {
          const isCorner = y === 16 && x >= X1 - 2 && (z <= Z0 + 2 || z >= Z1 - 2);
          g.set(x, y, z, isCorner ? COPPER_TRIM : y === 16 ? WALNUT_TRIM : wood(x, y, z), isCorner ? 'forged_metal' : undefined);
        }
      }
    }
  }

  // Fine detail props inside rear tray bay & brass studs (gated on detail so LOD1 < LOD0 cleanly)
  if (detail) {
    // Round brass shoe-polish tin in rear tray bay
    for (let y = 14; y <= 17; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (dx * dx + dz * dz <= 10) {
            g.set(SPLIT_X + 8 + dx, y, Z0 + 8 + dz, y === 17 ? COPPER_TRIM : BRASS_WARM, 'forged_metal');
          }
        }
      }
    }
    // Horsehair buffing brush resting in side slot
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        g.set(X1 - 5 + dx, 14, Z0 + 8 + dz, BRISTLE_TAN);
        g.set(X1 - 5 + dx, 15, Z0 + 8 + dz, BRISTLE_TAN);
        g.set(X1 - 5 + dx, 16, Z0 + 8 + dz, WALNUT_TRIM);
      }
    }
    // Decorative brass studs along front top apron
    for (let x = X0 + 4; x <= SPLIT_X - 4; x += 6) {
      g.set(x, 16, Z1 + 1, BRASS_WARM, 'forged_metal');
      g.set(x + 1, 16, Z1 + 1, BRASS_WARM, 'forged_metal');
    }
  }

  // Left-side forged brass towel bar for hanging boot-polishing cloth
  for (let z = Z0 + 6; z <= Z1 - 6; z += 1) {
    g.set(X0 - 2, 14, z, BRASS_WARM, 'forged_metal');
    if (z === Z0 + 6 || z === Z1 - 6) {
      g.set(X0 - 1, 14, z, BRASS_WARM, 'forged_metal');
    }
  }

  // =========================================================================
  // 6. HANGING BOOT-BUFFING CLOTHS (2 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const clothParts = Object.freeze([
    // Hanging linen buffing cloth draped over left brass towel bar
    Object.freeze({
      position: Object.freeze([toX(X0 - 2.6), toY(9.0), toZ((Z0 + Z1) * 0.5)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0xc9bfa8,
      pin: 'top',
      amplitude: 0.025,
      phase: 0.4,
    }),
    // Dark polish rag tucked at front-right tray lip
    Object.freeze({
      position: Object.freeze([toX(X1 - 8), toY(10.5), toZ(Z1 + 1.2)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
      tint: 0x5c4a3e,
      pin: 'top',
      amplitude: 0.02,
      phase: 1.5,
    }),
  ]);

  const h = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    clothParts,
    kineticParts: Object.freeze([]),
  });
  h.groundOffsetY = 0;
  return h;
}

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
