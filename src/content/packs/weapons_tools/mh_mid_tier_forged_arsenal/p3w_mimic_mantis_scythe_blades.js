/**
 * c11_mhg_mimic_mantis_scythe_blades — 拟态螳螂镰刃双刀 (Mimic Mantis Scythe Dual Blades)
 * Phase 3 Wave P3A20 (neon04) Part B monster-forged dual blades (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.008m), crossed pair of raptorial mantis scythe blades grounded
 *   directly at Y = 0 with zero welded stand/base
 * - Emerald and jade-green iridescent mantis carapace backs (iridescent_scale) paired with luminous
 *   bio-luminescent wing-vein streaks (emissive_rune, even-aligned for LOD0 & LOD1)
 * - Closely-spaced serrated forged-steel inner cutting edges & raptorial fang teeth (metallic_forged)
 * - Segmented mantis knuckle-joint guards and deep espresso-brown silk-cord wrapped twin grips
 * - Top-level static AtomicSpec v1 item (tags + display/surface/cargo mounts) validated by readAtomicSpec
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.008;
const W = 74;
const H = 96;
const D = 20;

const CX = 37;
const CZ = 10;

export const entryId = 'c11_mhg_mimic_mantis_scythe_blades';
export const id = entryId;

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.44, 0.736, 0.072]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'dual_blades',
      'forged_blade',
      'dagger',
      'monster_forged',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
    ]),
  }),
});

const PALETTE = Object.freeze({
  mantisDeep: 0x154028,
  mantisDark: 0x1e5e38,
  mantisMid: 0x2f8a4f,
  mantisBright: 0x4ec06f,
  mantisJade: 0x82e69a,
  veinDeep: 0x22c852,
  veinMid: 0x62ff7a,
  veinBright: 0xc2ff9c,
  steelDark: 0x4b5663,
  steelMid: 0x8696a6,
  steelLight: 0xc5d2de,
  steelEdge: 0xf0f6fc,
  cordDeep: 0x2b1912,
  cordMid: 0x472a1d,
  cordWarm: 0x663e2b,
  cordLight: 0x82523a,
});

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.set(ix, iy, iz, color, mat);
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.set(x, y, z, color, mat);
      }
    }
  }
}

/**
 * Sculpt one complete mantis raptorial scythe blade.
 * side = +1: handle starts bottom-left (-X), crosses center near y=24, blade sweeps up-right (+X) then hooks inward!
 * side = -1: exact X-mirror, offset slightly in Z so the crossed pair stands cleanly side-by-side.
 */
function sculptMantisBlade(g, side, zCenter, coarse) {
  // 1. Recurved Chitin Pommel Claw & Silk-Cord Wrapped Grip (s = 0..28)
  for (let i = 0; i <= 56; i++) {
    const t = i / 56; // 0 at pommel tip (y=0), 1 at knuckle-joint guard (y=29)
    const y = t * 29.0;
    // Handle angles cleanly from bottom outward (-side * 12) across center (0) at y = 26
    const cx = CX + side * (-12.5 + t * 14.5 + Math.sin(t * Math.PI) * 1.2);
    const cz = zCenter;

    if (t < 0.14) {
      // Recurved emerald chitin pommel claw grounded flush at y = 0..3
      const clawX = cx - side * (0.14 - t) * 12;
      setBox(g, clawX - 1, y, cz - 1, clawX + 1, y + 1, cz + 1, PALETTE.mantisMid, 'iridescent_scale');
    } else {
      // Deep espresso-brown silk-cord wrapped ergonomic grip (3x3 core)
      const rad = 1.9 + Math.sin(t * Math.PI) * 0.45;
      const ri = Math.ceil(rad);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dz) <= rad) {
            // Outer dorsal spine ridge of grip shows emerald chitin strip
            const isChitinBack = dx * side < -1.1;
            if (isChitinBack) {
              setSafe(g, cx + dx, y, cz + dz, PALETTE.mantisDark, 'iridescent_scale');
            } else {
              const band = (Math.round(y) + dx * 2 + dz) % 4;
              const col = band === 0
                ? PALETTE.cordDeep
                : band === 1
                  ? PALETTE.cordLight
                  : band === 2
                    ? PALETTE.cordWarm
                    : PALETTE.cordMid;
              setSafe(g, cx + dx, y, cz + dz, col, undefined);
            }
          }
        }
      }
    }
  }

  // 2. Segmented Mantis Knuckle-Joint Guard & Defensive Chitin Spur (y = 26..37)
  const gx = CX + side * 2.5;
  const gy = 30;
  for (let dy = -4; dy <= 6; dy++) {
    for (let dx = -4; dx <= 5; dx++) {
      const lx = dx * side;
      if (Math.hypot(lx * 0.85, dy * 0.9) <= 4.4) {
        const isRim = Math.hypot(lx * 0.85, dy * 0.9) >= 3.2;
        const col = isRim
          ? PALETTE.mantisJade
          : dy > 1
            ? PALETTE.mantisBright
            : PALETTE.mantisMid;
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dz) === 2 && Math.hypot(lx, dy) > 2.8) continue;
          setSafe(g, gx + dx, gy + dy, zCenter + dz, col, 'iridescent_scale');
        }
      }
    }
  }
  // Swept defensive outer knuckle spur & forged steel joint rivet
  for (let s = 0; s <= 10; s++) {
    const u = s / 10;
    const sx = gx + side * (3.5 + u * 5.2);
    const sy = gy - 1.5 - u * 4.2;
    setBox(g, sx - 1, sy, zCenter - 1, sx, sy + 1, zCenter + 1, u > 0.65 ? PALETTE.mantisJade : PALETTE.mantisBright, 'iridescent_scale');
  }
  // Forged steel knuckle joint rivet
  setBox(g, gx - 1, gy, zCenter - 2, gx + 1, gy + 1, zCenter + 2, PALETTE.steelLight, 'metallic_forged');

  // 3. Sweeping Raptorial Mantis Scythe Blade (t = 0..1 from guard y=32 to hooked sickle tip y=90)
  const bladeSteps = 128;
  for (let i = 0; i <= bladeSteps; i++) {
    const t = i / bladeSteps;

    // Dramatic praying-mantis foreleg curve:
    // Rises outward strongly (t=0..0.58) to X = CX + side * 26, then hooks sharply inward & up to a wicked sickle point!
    let spineX;
    let spineY;
    if (t < 0.58) {
      const u = t / 0.58;
      spineX = CX + side * (3.5 + Math.pow(u, 0.85) * 23.5);
      spineY = 32.5 + u * 41.0;
    } else {
      const u = (t - 0.58) / 0.42;
      // Sickle hook bends smoothly upward to peak y=90 then curves inward toward centerline
      spineX = CX + side * (27.0 + Math.sin(u * Math.PI * 0.5) * 1.2 - Math.pow(u, 1.55) * 17.5);
      spineY = 73.5 + Math.sin(u * Math.PI * 0.68) * 17.5;
    }

    // Approximate local tangent & inward-pointing normal toward the concave serrated cutting edge
    const tNext = Math.min(1, t + 0.01);
    let nxX;
    let nxY;
    if (tNext < 0.58) {
      const u2 = tNext / 0.58;
      nxX = CX + side * (3.5 + Math.pow(u2, 0.85) * 23.5) - spineX;
      nxY = 32.5 + u2 * 41.0 - spineY;
    } else {
      const u2 = (tNext - 0.58) / 0.42;
      nxX = CX + side * (27.0 + Math.sin(u2 * Math.PI * 0.5) * 1.2 - Math.pow(u2, 1.55) * 17.5) - spineX;
      nxY = 73.5 + Math.sin(u2 * Math.PI * 0.68) * 17.5 - spineY;
    }
    const len = Math.max(1e-4, Math.hypot(nxX, nxY));
    const tx = nxX / len;
    const ty = nxY / len;
    // Inward normal pointing toward concave belly (toward -side in X, downward in Y at the hook)
    const inX = -side * ty;
    const inY = side * tx;

    // Blade width: broad sculptural raptorial femur (8.5 vx) tapering cleanly to acute sickle tip (1.4 vx)
    const bladeW = t < 0.62
      ? 6.4 + Math.sin((t / 0.62) * Math.PI * 0.85) * 2.6
      : Math.max(1.3, 8.2 * (1 - Math.pow((t - 0.62) / 0.38, 1.25)));

    const segSteps = Math.ceil(bladeW * 2);
    for (let k = 0; k <= segSteps; k++) {
      const u = k / segSteps; // 0 = outer mantis carapace spine, 1 = inner serrated steel edge
      const px = spineX + inX * bladeW * u;
      const py = spineY + inY * bladeW * u;

      if (u < 0.44) {
        // Outer segmented iridescent mantis carapace spine (3 voxels thick in Z)
        const segRib = (i % 14) < 3;
        const col = segRib
          ? PALETTE.mantisDeep
          : u < 0.14
            ? PALETTE.mantisJade
            : u < 0.28
              ? PALETTE.mantisBright
              : PALETTE.mantisMid;
        for (let dz = -1; dz <= 1; dz++) {
          setSafe(g, px, py, zCenter + dz, col, 'iridescent_scale');
        }
      } else if (u < 0.58 && t > 0.08 && t < 0.88) {
        // Bio-luminescent emerald/chartreuse wing-vein channel along carapace-to-steel seam (even-safe 2x2)
        const pulse = (i % 10) < 6;
        const col = pulse ? PALETTE.veinMid : PALETTE.veinDeep;
        setSafe(g, px, py, zCenter - 1, col, 'emissive_rune');
        setSafe(g, px, py, zCenter, pulse ? PALETTE.veinBright : PALETTE.veinMid, 'emissive_rune');
      } else {
        // Inner honed forged-steel blade bevel (metallic_forged, 2-voxel centered Z for LOD1 survival)
        const col = u > 0.86
          ? PALETTE.steelEdge
          : u > 0.72
            ? PALETTE.steelLight
            : u > 0.58
              ? PALETTE.steelMid
              : PALETTE.steelDark;
        setSafe(g, px, py, zCenter - 1, col, 'metallic_forged');
        setSafe(g, px, py, zCenter, col, 'metallic_forged');
      }
    }

    // 4. Closely-Spaced Raptorial Serration Steel Fang Teeth along inner concave belly (8 teeth per blade)
    if (!coarse && i >= 16 && i <= 104 && i % 11 === 0) {
      const toothBaseX = spineX + inX * (bladeW - 0.5);
      const toothBaseY = spineY + inY * (bladeW - 0.5);
      const toothLen = 2.8;
      for (let d = 0; d <= 5; d++) {
        const v = d / 5;
        // Tooth angles slightly backward toward the hilt like real mantis raptorial spines
        const fx = toothBaseX + (inX - tx * 0.45) * toothLen * v;
        const fy = toothBaseY + (inY - ty * 0.45) * toothLen * v;
        const col = v > 0.6 ? PALETTE.steelEdge : PALETTE.steelLight;
        setSafe(g, fx, fy, zCenter - 1, col, 'metallic_forged');
        setSafe(g, fx, fy, zCenter, col, 'metallic_forged');
      }
    }
  }
}

function buildMantisDualBladesVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // Sculpt crossed pair offset slightly in Z (CZ-2 and CZ+2) so both blades remain crisp & distinct
  sculptMantisBlade(g, 1, CZ - 2, coarse);
  sculptMantisBlade(g, -1, CZ + 2, coarse);

  return g;
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = buildMantisDualBladesVoxels(lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    atomicSpec,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);

  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id: 'c11_mhg_mimic_mantis_scythe_blades',
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'scale') {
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
