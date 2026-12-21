/**
 * c2_wep_greyharbor_brass_guard_cutlass — 灰港黄铜护手弯刀 (Greyharbor Brass-Guard Naval Cutlass)
 * Phase 3 Wave P3A11 (neon04) Part B portable weapon (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.008m, ~0.89m total length) with zero welded stand/base
 * - Slightly up-curved single-edged naval cutlass blade in metallic_forged with reinforced dark
 *   steel spine, recessed fuller (blood groove), hamon transition, and bright honed bevel
 * - Openwork sculpted brass half-basket knuckle guard with curved quillon and carved cutouts
 * - Contoured sharkskin grip with diagonal leather/brass wire wrap and anchor-crested brass pommel
 * - Top-level static AtomicSpec v1 item (tags + display/surface/cargo mounts) validated by readAtomicSpec
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.008;
const W = 38;
const H = 114;
const D = 22;

const CX = 19;
const CZ = 11;

export const entryId = 'c2_wep_greyharbor_brass_guard_cutlass';

// Exact world dimensions matching the sculpted cutlass bounds (w ~0.18m, h ~0.90m, d ~0.13m)
const ITEM_SIZE_M = Object.freeze([0.184, 0.896, 0.128]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'cutlass',
      'forged_blade',
      'one_handed_sword',
      'greyharbor_weapon',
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
  brassDeep: 0x5c4118,
  brassAged: 0x8d6728,
  brassMid: 0xc99a3e,
  brassBright: 0xefc968,
  copperAccent: 0xb6693a,
  steelFuller: 0x4f5b66,
  steelDark: 0x6b7885,
  steelMid: 0x919fab,
  steelLight: 0xb9c5d1,
  steelEdge: 0xe6edf4,
  steelGlint: 0xf4f8fc,
  sharkDark: 0x1b242b,
  sharkMid: 0x28353f,
  sharkLight: 0x384955,
  leatherCord: 0x5a3423,
  leatherDark: 0x3c2116,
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

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function buildCutlassVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Multi-Faceted Brass Anchor-Crest Pommel (Y: 0..8, grounded flush at Y = 0)
  // Bottom peen cap grounded cleanly on y = 0..1
  setBox(g, CX - 2, 0, CZ - 2, CX + 1, 1, CZ + 1, PALETTE.brassDeep, 'metallic_forged');
  // Faceted brass counterweight ball (Y: 2..7)
  for (let y = 1; y <= 7; y++) {
    const dy = (y - 4) / 3.2;
    const rad = Math.sqrt(Math.max(0, 1 - dy * dy)) * 3.6;
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const r = Math.hypot(dx, dz);
        if (r <= rad) {
          const isEquatorialBand = y === 4 && r >= rad - 1.1;
          const isAnchorBar = (y >= 2 && y <= 6 && Math.abs(dx) <= 1 && Math.abs(dz) >= rad - 1.0);
          const col = isAnchorBar
            ? PALETTE.brassBright
            : isEquatorialBand
              ? PALETTE.brassDeep
              : y >= 5
                ? PALETTE.brassMid
                : PALETTE.brassAged;
          setSafe(g, CX - 1 + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }
  // Lower ribbed brass ferrule collar (Y: 8..9)
  setBox(g, CX - 3, 8, CZ - 2, CX + 1, 9, CZ + 2, PALETTE.brassBright, 'metallic_forged');
  setBox(g, CX - 3, 8, CZ - 2, CX + 1, 8, CZ + 2, PALETTE.brassAged, 'metallic_forged');

  // 2. Contoured Sharkskin Grip with Diagonal Leather & Brass Wire Wrap (Y: 10..24)
  for (let y = 10; y <= 24; y++) {
    const t = (y - 10) / 14;
    // Gentle ergonomic swell in middle of grip and subtle curve toward pommel
    const cx = CX - 1 + Math.round(Math.sin(t * Math.PI) * 0.6);
    const rx = 2.2 + Math.sin(t * Math.PI) * 0.5;
    const rz = 1.9 + Math.sin(t * Math.PI) * 0.4;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        const nx = dx / rx;
        const nz = dz / rz;
        if (nx * nx + nz * nz <= 1.0) {
          const spiral = (y + dx * 2 + dz) % 5;
          if (spiral === 0) {
            setSafe(g, cx + dx, y, CZ + dz, PALETTE.brassMid, 'metallic_forged');
          } else if (spiral === 1) {
            setSafe(g, cx + dx, y, CZ + dz, PALETTE.leatherCord, 'wood');
          } else if (spiral === 2) {
            setSafe(g, cx + dx, y, CZ + dz, PALETTE.leatherDark, 'wood');
          } else {
            const grain = ((cx + dx + y * 3 + dz) & 1) === 0 ? PALETTE.sharkMid : PALETTE.sharkLight;
            const col = dx < 0 ? PALETTE.sharkDark : grain;
            setSafe(g, cx + dx, y, CZ + dz, col, undefined);
          }
        }
      }
    }
  }
  // Upper brass bolster ferrule beneath guard (Y: 23..25)
  setBox(g, CX - 3, 23, CZ - 3, CX + 2, 25, CZ + 3, PALETTE.brassMid, 'metallic_forged');
  setBox(g, CX - 3, 24, CZ - 3, CX + 2, 24, CZ + 3, PALETTE.brassBright, 'metallic_forged');

  // 3. Sculpted Openwork Brass Half-Basket Naval Guard (Y: 4..29)
  // 3a. Flared oval cup-shell guard plate around blade base (Y: 25..28)
  for (let y = 25; y <= 28; y++) {
    const flare = (y - 25) * 0.65;
    for (let dz = -7; dz <= 7; dz++) {
      for (let dx = -7; dx <= 9; dx++) {
        const rx = 6.2 + flare;
        const rz = 5.4 + flare * 0.6;
        const dist = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (dist <= 1.0 && (y === 26 || y === 27 || dist >= 0.55)) {
          const isRim = dist >= 0.78;
          const col = isRim
            ? PALETTE.brassBright
            : y === 25
              ? PALETTE.brassAged
              : PALETTE.brassMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }
  // 3b. Rear hooked quillon curving down toward -X with rolled brass finial (X: 9..14, Y: 20..26)
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const qx = CX - 5 - t * 4.5 + Math.sin(t * Math.PI) * 0.8;
    const qy = 26 - t * 5.2 - Math.sin(t * Math.PI) * 1.1;
    setBox(g, qx - 1, qy - 1, CZ - 1, qx, qy, CZ + 1, i > 11 ? PALETTE.brassBright : PALETTE.brassMid, 'metallic_forged');
  }
  // Rolled finial bead at rear quillon tip
  setBox(g, CX - 10, 19, CZ - 2, CX - 8, 21, CZ + 1, PALETTE.brassBright, 'metallic_forged');

  // 3c. Main curved brass knuckle-bow sweeping from front guard cup down to pommel (Y: 4..27)
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const y = 26.5 - t * 22.0;
    const bulge = Math.sin(t * Math.PI);
    const x = CX + 4.5 + bulge * 6.5 - t * 2.5;
    // Central main spine bar (2x2+ thick for crisp LOD0 & LOD1 survival)
    setBox(
      g,
      Math.round(x) - 1,
      Math.round(y),
      CZ - 1,
      Math.round(x) + 1,
      Math.round(y) + 1,
      CZ + 1,
      bulge > 0.65 ? PALETTE.brassBright : PALETTE.brassMid,
      'metallic_forged'
    );
    // Twin sweeping side basket bars enclosing the knuckles with real openwork cutouts
    if (t >= 0.08 && t <= 0.88) {
      const sideSpan = Math.round(2.4 + bulge * 4.2);
      const sx = Math.round(x - 1.6 - bulge * 0.6);
      for (const sgn of [-1, 1]) {
        setBox(
          g,
          sx - 1,
          Math.round(y),
          CZ + sgn * sideSpan - 1,
          sx,
          Math.round(y) + 1,
          CZ + sgn * sideSpan,
          PALETTE.brassAged,
          'metallic_forged'
        );
      }
    }
  }
  // Cross-ribbed decorative brass scroll braces & compass-anchor medallion on outer knuckle bow
  for (const braceY of [11, 16, 21]) {
    const t = (26.5 - braceY) / 22.0;
    const bulge = Math.sin(t * Math.PI);
    const bx = Math.round(CX + 3.2 + bulge * 5.8 - t * 2.5);
    const zSpan = Math.round(2.4 + bulge * 4.0);
    setBox(g, bx, braceY, CZ - zSpan, bx + 1, braceY + 1, CZ + zSpan, PALETTE.brassMid, 'metallic_forged');
  }
  // Carved openwork windows inside side basket shell so light passes cleanly through the guard
  if (!coarse) {
    clearBox(g, CX + 5, 13, CZ - 5, CX + 9, 15, CZ - 2);
    clearBox(g, CX + 5, 13, CZ + 2, CX + 9, 15, CZ + 5);
    clearBox(g, CX + 6, 18, CZ - 5, CX + 10, 20, CZ - 2);
    clearBox(g, CX + 6, 18, CZ + 2, CX + 10, 20, CZ + 5);
  }
  // Embossed copper-gold anchor badge on central outer bow (Y: 14..18)
  setBox(g, CX + 10, 14, CZ - 1, CX + 11, 18, CZ + 1, PALETTE.copperAccent, 'metallic_forged');
  setBox(g, CX + 11, 15, CZ - 2, CX + 11, 16, CZ + 2, PALETTE.brassBright, 'metallic_forged');

  // 4. Broad Slightly-Curved Single-Edged Naval Cutlass Blade (Y: 27..111)
  // Brass habaki / blade collar seating blade into guard (Y: 27..30)
  setBox(g, CX - 4, 27, CZ - 2, CX + 3, 30, CZ + 2, PALETTE.brassBright, 'metallic_forged');
  setBox(g, CX - 4, 28, CZ - 2, CX + 3, 29, CZ + 2, PALETTE.copperAccent, 'metallic_forged');

  for (let y = 30; y <= 111; y++) {
    const t = (y - 30) / 81; // 0 at ricasso, 1 at blade tip

    // Gentle upward naval sabre curve: spine arcs softly toward -X then clips forward at the point
    const spineCurve = -Math.pow(t, 1.85) * 7.2 + (t > 0.84 ? Math.pow((t - 0.84) / 0.16, 1.5) * 4.2 : 0);
    const spineX = CX - 3.2 + spineCurve;

    // Broad naval cutlass belly: sturdy ricasso (5.6 vx), swells cleanly near y=74..96 (6.8 vx), tapers to keen clip-point
    let bladeWidth;
    if (t < 0.72) {
      bladeWidth = 5.4 + Math.sin((t / 0.72) * Math.PI * 0.85) * 1.6;
    } else {
      const u = (t - 0.72) / 0.28;
      bladeWidth = Math.max(1.2, 6.7 * (1 - Math.pow(u, 1.45)));
    }
    const edgeX = spineX + bladeWidth;
    const xStart = Math.floor(spineX);
    const xEnd = Math.ceil(edgeX);

    // Fuller (blood groove) runs from y = 36 to y = 89 along the upper-mid blade
    const inFullerY = y >= 36 && y <= 89;

    for (let x = xStart; x <= xEnd; x++) {
      const u = (x - spineX) / Math.max(1, bladeWidth); // 0 = spine (-X), 1 = cutting edge (+X)

      // Cross-section thickness in Z: thick reinforced spine -> recessed fuller -> flat -> tapered razor bevel
      let halfZ;
      if (u < 0.24) {
        halfZ = t > 0.88 ? 1 : 2; // reinforced spine
      } else if (inFullerY && u >= 0.26 && u <= 0.56) {
        halfZ = 0.6; // deep recessed fuller channel
      } else if (u < 0.78) {
        halfZ = t > 0.85 ? 1 : 1.5; // blade flat
      } else {
        halfZ = 0.6; // keen single-bevel cutting edge
      }

      // Color shading by blade anatomy
      let col;
      if (y <= 35 && u >= 0.2 && u <= 0.75) {
        // Forged ricasso with dark etched fuller start
        col = u < 0.45 ? PALETTE.steelDark : PALETTE.steelMid;
      } else if (u < 0.22) {
        col = PALETTE.steelDark;
      } else if (inFullerY && u >= 0.26 && u <= 0.56) {
        col = PALETTE.steelFuller;
      } else if (u < 0.74) {
        // Subtle forged wave hamon along blade flat
        const wave = Math.sin(y * 0.35) * 0.06;
        col = u > 0.64 + wave ? PALETTE.steelLight : PALETTE.steelMid;
      } else if (u < 0.90) {
        col = PALETTE.steelEdge;
      } else {
        col = PALETTE.steelGlint;
      }

      if (halfZ <= 0.8) {
        // 2-voxel centered core in Z (CZ-1..CZ) so even-voxel LOD1 preserves the blade edge cleanly
        setSafe(g, x, y, CZ - 1, col, 'metallic_forged');
        setSafe(g, x, y, CZ, col, 'metallic_forged');
      } else if (halfZ <= 1.6) {
        for (let dz = -1; dz <= 1; dz++) {
          setSafe(g, x, y, CZ + dz, col, 'metallic_forged');
        }
      } else {
        for (let dz = -2; dz <= 2; dz++) {
          setSafe(g, x, y, CZ + dz, Math.abs(dz) === 2 ? PALETTE.steelDark : col, 'metallic_forged');
        }
      }
    }
  }

  // Decorative brass sea-wave inlay on ricasso faces (Y: 31..34)
  setBox(g, CX - 3, 31, CZ - 2, CX - 1, 33, CZ + 2, PALETTE.brassMid, 'metallic_forged');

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

  const g = buildCutlassVoxels(lod);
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
  id: 'c2_wep_greyharbor_brass_guard_cutlass',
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
