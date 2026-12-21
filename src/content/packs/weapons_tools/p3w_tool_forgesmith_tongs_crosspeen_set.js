/**
 * c5_wt_tool_forgesmith_tongs_crosspeen_set — 铁匠火钳与横头锻锤组 (Forgesmith Tongs and Cross-Peen Hammer Set)
 * Phase 3 Wave P3A16 (neon04) Part B portable crafting tool set (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.008m), crossed resting arrangement grounded directly at Y = 0
 *   with zero welded stand/base
 * - Black-forged steel long-handled blacksmith tongs in metallic_forged with red-copper pivot rivet
 *   and curved wolf-jaws showing warm dark-red ember-heated tips
 * - Cross-peen forging hammer resting across the tongs, featuring a heavy black-forged steel head
 *   (bright polished square striking face + tapered cross-peen wedge), red-copper overstrike collar,
 *   and contoured walnut wood handle
 * - Top-level static AtomicSpec v1 item (tags + display/surface/cargo mounts) validated by readAtomicSpec
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.008;
const W = 68;
const H = 16;
const D = 54;

const CX = 34;
const CZ = 27;

export const entryId = 'c5_wt_tool_forgesmith_tongs_crosspeen_set';

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.368, 0.072, 0.28]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'tongs',
      'smith_hammer',
      'crafting_tool',
      'small_prop',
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
  forgeBlack: 0x20242a,
  forgeDark: 0x2d333b,
  forgeScale: 0x3f4752,
  forgeHighlight: 0x57616e,
  steelMid: 0x8693a0,
  steelBright: 0xc2ceda,
  steelFace: 0xe2eaf2,
  heatDarkRed: 0x6e1f17,
  heatCrimson: 0x9c2f1d,
  heatEmber: 0xc84b24,
  copperDark: 0x8c4422,
  copperMid: 0xc26336,
  copperBright: 0xe68854,
  brassPin: 0xdfb24c,
  walnutDark: 0x3b2214,
  walnutMid: 0x573420,
  walnutWarm: 0x73482d,
  walnutGrain: 0x8a593a,
});

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.set(ix, iy, iz, color, mat);
}

function drawCapsule(g, x0, y0, z0, x1, y1, z1, rXZ, rY, colorFn, mat) {
  const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const steps = Math.max(1, Math.ceil(dist * 2.5));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const ix0 = Math.floor(cx - rXZ);
    const ix1 = Math.ceil(cx + rXZ);
    const iy0 = Math.floor(cy - rY);
    const iy1 = Math.ceil(cy + rY);
    const iz0 = Math.floor(cz - rXZ);
    const iz1 = Math.ceil(cz + rXZ);
    for (let y = iy0; y <= iy1; y++) {
      for (let z = iz0; z <= iz1; z++) {
        for (let x = ix0; x <= ix1; x++) {
          const dx = (x - cx) / Math.max(0.5, rXZ);
          const dy = (y - cy) / Math.max(0.5, rY);
          const dz = (z - cz) / Math.max(0.5, rXZ);
          if (dx * dx + dy * dy + dz * dz <= 1.05) {
            const col = typeof colorFn === 'function' ? colorFn(t, x, y, z) : colorFn;
            setSafe(g, x, y, z, col, mat);
          }
        }
      }
    }
  }
}

function buildSmithSetVoxels(lod) {
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // =========================================================================
  // 1. Black-Forged Long-Handled Blacksmith Tongs (resting flat on Y = 0..4)
  // Oriented along axis angle = +32 deg in X-Z (reins at -X/-Z, jaws at +X/+Z)
  // =========================================================================
  const tAng = 0.56; // ~32 deg
  const tCos = Math.cos(tAng);
  const tSin = Math.sin(tAng);
  const tPerpX = -tSin;
  const tPerpZ = tCos;

  // Pivot boss center sits slightly forward of center so reins are long & jaws crisp
  const bossX = CX + 6.5;
  const bossZ = CZ + 4.0;

  const tongPt = (along, side) => [
    bossX + along * tCos + side * tPerpX,
    bossZ + along * tSin + side * tPerpZ,
  ];

  // 1a. Twin long forged reins extending rearward (along: -34..0)
  for (const sgn of [-1, 1]) {
    // Upper rein bends from boss to spread handle, resting solidly at y = 0..2
    const [rx0, rz0] = tongPt(-1.0, sgn * 1.1);
    const [rx1, rz1] = tongPt(-14.0, sgn * 2.8);
    const [rx2, rz2] = tongPt(-33.5, sgn * 4.4);

    drawCapsule(g, rx0, 1.4, rz0, rx1, 1.2, rz1, 1.35, 1.2, (t, x, y) => {
      return y >= 2 ? PALETTE.forgeScale : PALETTE.forgeDark;
    }, 'metallic_forged');

    drawCapsule(g, rx1, 1.2, rz1, rx2, 1.0, rz2, 1.15, 1.1, (t, x, y) => {
      if (t > 0.88) return PALETTE.forgeHighlight;
      return ((x + y) & 1) ? PALETTE.forgeDark : PALETTE.forgeBlack;
    }, 'metallic_forged');
  }

  // 1b. Thickened Forged Pivot Boss & Red-Copper Rivet (y = 0..4)
  for (let y = 0; y <= 3; y++) {
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const r = Math.hypot(dx, dz);
        if (r <= 3.4) {
          const col = y === 3
            ? PALETTE.forgeHighlight
            : r > 2.4
              ? PALETTE.forgeBlack
              : PALETTE.forgeScale;
          setSafe(g, bossX + dx, y, bossZ + dz, col, 'metallic_forged');
        }
      }
    }
  }
  // Prominent red-copper through-rivet head on top & bottom of pivot boss (2x2+ for LOD1)
  for (let y = 0; y <= 4; y++) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dz) <= 2) {
          const col = y === 4
            ? PALETTE.copperBright
            : y === 3
              ? PALETTE.copperMid
              : PALETTE.copperDark;
          setSafe(g, bossX + dx, y, bossZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // 1c. Curved Wolf-Jaw Clamping Jaws with Warm Ember-Tinted Dark-Red Heated Tips (along: 1..15)
  for (const sgn of [-1, 1]) {
    const [jx0, jz0] = tongPt(1.5, sgn * 1.0);
    const [jx1, jz1] = tongPt(8.0, sgn * 3.2);
    const [jx2, jz2] = tongPt(14.5, sgn * 1.4);

    // Base jaw shoulder (forged black transitioning to warm dark-red heat patina)
    drawCapsule(g, jx0, 1.5, jz0, jx1, 1.6, jz1, 1.45, 1.35, (t, x, y) => {
      if (t > 0.65) return PALETTE.heatDarkRed;
      return y >= 2 ? PALETTE.forgeScale : PALETTE.forgeDark;
    }, 'metallic_forged');

    // Curved inward gripping jaw tips (warm dark-red to dull ember crimson heat-blush)
    drawCapsule(g, jx1, 1.6, jz1, jx2, 1.6, jz2, 1.35, 1.35, (t, x, y) => {
      if (t > 0.68) return PALETTE.heatEmber;
      if (t > 0.30) return PALETTE.heatCrimson;
      return PALETTE.heatDarkRed;
    }, 'metallic_forged');
  }

  // =========================================================================
  // 2. Cross-Peen Forging Hammer (resting crossed over the tongs at -38 deg)
  // Handle butt rests at (-X, +Z) y = 0..3, crosses over tongs at center,
  // heavy forged head rests solidly at (+X, -Z) y = 0..8
  // =========================================================================
  const hAng = -0.66; // ~-38 deg
  const hCos = Math.cos(hAng);
  const hSin = Math.sin(hAng);
  const hPerpX = -hSin;
  const hPerpZ = hCos;

  // Hammer handle axis passes over the tongs' reins around (CX - 3, CZ - 1)
  const hMidX = CX - 2.0;
  const hMidZ = CZ - 1.0;

  const hamPt = (along, side) => [
    hMidX + along * hCos + side * hPerpX,
    hMidZ + along * hSin + side * hPerpZ,
  ];

  // 2a. Contoured Walnut Wood Handle (along: -22..+18)
  // Butt end rests on ground (y = 1.6), arches smoothly over tongs (y = 4.6), enters head eye (y = 4.2)
  const handleSteps = 72;
  for (let i = 0; i <= handleSteps; i++) {
    const t = i / handleSteps;
    const along = -21.5 + t * 39.5;
    const [hx, hz] = hamPt(along, 0);
    // Natural resting slope: butt touches y=0 at t=0, clears tongs around t=0.50, seats in head eye at t=1
    const hy = t < 0.45
      ? 1.8 + (t / 0.45) * 3.1
      : 4.9 - ((t - 0.45) / 0.55) * 0.7;

    // Ergonomic palm swell near butt, slim grip waist, flared neck entering hammer eye
    const swell = t < 0.25 ? 1.15 : t < 0.65 ? 0.96 : 1.08;
    const rSide = 1.55 * swell;
    const rVert = 1.85 * swell;

    const ix0 = Math.floor(hx - rSide - 1);
    const ix1 = Math.ceil(hx + rSide + 1);
    const iz0 = Math.floor(hz - rSide - 1);
    const iz1 = Math.ceil(hz + rSide + 1);
    const iy0 = Math.max(0, Math.floor(hy - rVert));
    const iy1 = Math.min(H - 1, Math.ceil(hy + rVert));

    for (let y = iy0; y <= iy1; y++) {
      for (let z = iz0; z <= iz1; z++) {
        for (let x = ix0; x <= ix1; x++) {
          const dx = x - hx;
          const dz = z - hz;
          const localSide = dx * hPerpX + dz * hPerpZ;
          const localAlong = dx * hCos + dz * hSin;
          const dy = y - hy;
          const dNorm = (localSide * localSide) / (rSide * rSide)
            + (dy * dy) / (rVert * rVert)
            + (localAlong * localAlong) / 2.2;
          if (dNorm <= 1.0) {
            // Hammered copper overstrike collar right below the hammer head (along: 8.5..13.5)
            if (along >= 8.5 && along <= 13.5) {
              const isBand = along <= 9.5 || along >= 12.5;
              const col = isBand
                ? PALETTE.copperBright
                : y >= hy + 0.8
                  ? PALETTE.copperMid
                  : PALETTE.copperDark;
              setSafe(g, x, y, z, col, 'metallic_forged');
            } else {
              const grain = ((Math.round(along * 0.7) + y * 2) & 3) === 0
                ? PALETTE.walnutGrain
                : dy > 0.6
                  ? PALETTE.walnutWarm
                  : dy < -0.6
                    ? PALETTE.walnutDark
                    : PALETTE.walnutMid;
              setSafe(g, x, y, z, grain, 'wood');
            }
          }
        }
      }
    }
  }
  // Small brass retention pins on the copper overstrike collar
  const [pinX, pinZ] = hamPt(11.0, 0);
  setSafe(g, pinX, 6, pinZ, PALETTE.brassPin, 'metallic_forged');
  setSafe(g, pinX + hPerpX * 1.5, 5, pinZ + hPerpZ * 1.5, PALETTE.brassPin, 'metallic_forged');

  // 2b. Heavy Black-Forged Cross-Peen Hammer Head (centered at along = 16.5, spanning side = -8..+8)
  // Oriented perpendicular to handle; bottom cheek rests solidly on Y = 0..1!
  const headAlong = 16.5;
  const headCy = 4.2;
  for (let s = -8.5; s <= 8.5; s += 0.5) {
    // Side < 0: heavy square-beveled striking face (-8.5..-3.5)
    // Side ~ 0: thick chamfered central eye cheek (-3.5..+3.5)
    // Side > 0: tapered horizontal cross-peen wedge (+3.5..+8.5)
    let halfAlong;
    let halfY;
    if (s < -3.0) {
      // Heavy octagonal striking poll
      halfAlong = 3.1;
      halfY = 3.8;
    } else if (s <= 3.0) {
      // Swollen central eye boss
      halfAlong = 3.5;
      halfY = 4.1;
    } else {
      // Tapered cross-peen wedge narrowing horizontally along handle axis while staying tall in Y
      const u = (s - 3.0) / 5.5; // 0..1 toward wedge edge
      halfAlong = 3.2 - u * 2.1; // tapers cleanly to ~1.1 vx ridge
      halfY = 3.8 - u * 0.35;
    }

    const [cx, cz] = hamPt(headAlong, s);
    for (let da = -4; da <= 4; da += 0.5) {
      if (Math.abs(da) > halfAlong) continue;
      for (let dy = -4; dy <= 4; dy++) {
        const y = Math.round(headCy + dy);
        if (y < 0 || y >= H) continue;
        // Octagonal chamfer on striking poll and eye cheeks
        if (Math.abs(dy) > halfY) continue;
        if (Math.abs(da) + Math.abs(dy) > halfAlong + halfY - 1.4) continue;

        const wx = cx + da * hCos;
        const wz = cz + da * hSin;

        let col;
        if (s <= -7.2) {
          // Bright polished steel striking face
          col = Math.abs(da) < 2.0 && Math.abs(dy) < 2.5 ? PALETTE.steelFace : PALETTE.steelBright;
        } else if (s <= -6.0) {
          // Beveled transition behind striking face
          col = PALETTE.steelMid;
        } else if (s >= 7.2) {
          // Bright honed cross-peen forging wedge edge
          col = PALETTE.steelBright;
        } else if (s >= 5.5) {
          col = PALETTE.steelMid;
        } else {
          // Matte black-forged octagonal cheek with subtle hammered highlight
          col = dy >= 2
            ? PALETTE.forgeHighlight
            : ((Math.round(s * 2) + y) & 3) === 0
              ? PALETTE.forgeBlack
              : PALETTE.forgeScale;
        }
        setSafe(g, wx, y, wz, col, 'metallic_forged');
      }
    }
  }

  // Protruding walnut eye-tenon & iron cross-wedge on top of the hammer eye (along = 19.8..20.5)
  const [eyeX, eyeZ] = hamPt(20.0, 0);
  setSafe(g, eyeX, 4, eyeZ, PALETTE.walnutWarm, 'wood');
  setSafe(g, eyeX, 5, eyeZ, PALETTE.walnutDark, 'wood');
  setSafe(g, eyeX + hPerpX, 4, eyeZ + hPerpZ, PALETTE.steelMid, 'metallic_forged');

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

  const g = buildSmithSetVoxels(lod);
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
  id: 'c5_wt_tool_forgesmith_tongs_crosspeen_set',
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'metal') {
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
