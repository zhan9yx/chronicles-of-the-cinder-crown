/**
 * c5_wt_wep_emerald_twin_crescent_glaive — 翠玉双月长戟 (Emerald Twin-Crescent Glaive)
 * Phase 3 Wave P3A17 (neon04) Part B portable polearm weapon (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.010m, ~1.91m total length) with zero welded stand/base
 * - Twin sweeping forged-silver crescent blades in metallic_forged flanking a central leaf-pike
 * - Openwork leaf-shaped blade root (with g.clear cutouts) cradling a luminous emerald spirit-jade
 *   cabochon (emissive_rune, even-aligned >= 4x10x4 for crisp LOD0 & LOD1 glow)
 * - Deep teal-emerald heartwood polearm shaft with gilded twining vine ferrules and leaf-spear butt spike
 * - Top-level static AtomicSpec v1 item (tags + display/surface/cargo mounts) validated by readAtomicSpec
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.01;
const W = 46;
const H = 194;
const D = 12;

const CX = 23;
const CZ = 6;

export const entryId = 'c5_wt_wep_emerald_twin_crescent_glaive';

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.32, 1.91, 0.06]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'glaive',
      'polearm',
      'two_handed_weapon',
      'emeraldbough_weapon',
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
  silverDeep: 0x5c6a78,
  silverDark: 0x7b8a99,
  silverMid: 0xa6b5c4,
  silverLight: 0xd4e0ec,
  silverEdge: 0xf2f7fc,
  goldDeep: 0x7a591a,
  goldAged: 0xa67c28,
  goldMid: 0xd9ad44,
  goldBright: 0xf4d372,
  jadeDeep: 0x128f52,
  jadeMid: 0x2cd97c,
  jadeBright: 0x8effbf,
  woodDeep: 0x132824,
  woodMid: 0x1e3f39,
  woodWarm: 0x2b574e,
  woodGrain: 0x386e62,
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

function buildGlaiveVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Leaf-Spear Counterweight Butt Spike (Y: 0..16, grounded flush at Y = 0)
  for (let y = 0; y <= 13; y++) {
    const t = y / 13;
    // Leaf profile: sharp point at y=0, widest at y=7..8, tapering into gilded collar at y=13
    const halfW = t < 0.55
      ? 0.6 + Math.sin((t / 0.55) * (Math.PI / 2)) * 2.5
      : 3.1 - ((t - 0.55) / 0.45) * 1.3;
    const maxDx = Math.ceil(halfW);
    for (let dx = -maxDx; dx <= maxDx; dx++) {
      const adx = Math.abs(dx);
      if (adx > halfW + 0.2) continue;
      const isMidrib = adx === 0;
      const col = isMidrib
        ? PALETTE.goldBright
        : adx >= halfW - 0.8
          ? PALETTE.silverEdge
          : PALETTE.silverMid;
      setSafe(g, CX + dx, y, CZ - 1, col, 'metallic_forged');
      setSafe(g, CX + dx, y, CZ, col, 'metallic_forged');
      if (isMidrib && y >= 3 && y <= 12) {
        setSafe(g, CX, y, CZ - 2, PALETTE.goldMid, 'metallic_forged');
        setSafe(g, CX, y, CZ + 1, PALETTE.goldMid, 'metallic_forged');
      }
    }
  }
  // Butt gilded calyx ferrule (Y: 13..17)
  setBox(g, CX - 2, 13, CZ - 2, CX + 2, 16, CZ + 1, PALETTE.goldMid, 'metallic_forged');
  setBox(g, CX - 2, 15, CZ - 2, CX + 2, 15, CZ + 1, PALETTE.goldBright, 'metallic_forged');

  // 2. Deep Teal-Emerald Heartwood Polearm Shaft & Gilded Twining Vine Ferrules (Y: 17..128)
  for (let y = 17; y <= 128; y++) {
    for (let dz = -2; dz <= 1; dz++) {
      for (let dx = -2; dx <= 1; dx++) {
        // Rounded octagonal 4x4 shaft (even-aligned for rock-solid LOD1 survival)
        const d2 = (dx + 0.5) * (dx + 0.5) + (dz + 0.5) * (dz + 0.5);
        if (d2 <= 3.1) {
          const grain = ((y + dx * 3 + dz) & 3) === 0
            ? PALETTE.woodGrain
            : dx < 0
              ? PALETTE.woodDeep
              : ((y & 1) ? PALETTE.woodWarm : PALETTE.woodMid);
          setSafe(g, CX + dx, y, CZ + dz, grain, 'wood');
        }
      }
    }

    // Lower gilded vine band (Y: 40..46) & Upper grip vine band (Y: 98..104)
    if ((y >= 40 && y <= 46) || (y >= 98 && y <= 104)) {
      const isRim = y === 40 || y === 46 || y === 98 || y === 104;
      setBox(g, CX - 2, y, CZ - 2, CX + 1, y, CZ + 1, isRim ? PALETTE.goldBright : PALETTE.goldMid, 'metallic_forged');
    }

    // Mid-shaft spiral gilded twining vine wrapping (Y: 64..88)
    if (y >= 64 && y <= 88) {
      const ang = (y - 64) * 0.55;
      const vx = Math.round(CX - 0.5 + Math.cos(ang) * 1.9);
      const vz = Math.round(CZ - 0.5 + Math.sin(ang) * 1.9);
      setSafe(g, vx, y, vz, (y & 1) ? PALETTE.goldBright : PALETTE.goldMid, 'metallic_forged');
      setSafe(g, vx + (vx >= CX ? 0 : 1), y, vz, PALETTE.goldAged, 'metallic_forged');
    }
  }
  // Tiny emerald jade cabochon pips on the lower and upper gilded shaft bands
  setBox(g, CX - 1, 42, CZ + 1, CX, 44, CZ + 2, PALETTE.jadeMid, 'emissive_rune');
  setBox(g, CX - 1, 100, CZ + 1, CX, 102, CZ + 2, PALETTE.jadeMid, 'emissive_rune');

  // 3. Flared Botanical Leaf-Calyx Socket & Openwork Leaf Blade Root (Y: 120..152)
  // Flared gilded socket collar cradling the blade base (Y: 120..131)
  for (let y = 120; y <= 131; y++) {
    const t = (y - 120) / 11;
    const hw = Math.round(2 + t * 3.4);
    const hd = y >= 126 ? 2 : 1;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd - 1; dz <= hd; dz++) {
        if (Math.abs(dx) === hw && Math.abs(dz) >= hd) continue;
        const col = Math.abs(dx) >= hw - 1
          ? PALETTE.goldBright
          : y >= 128
            ? PALETTE.goldMid
            : PALETTE.goldAged;
        setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
      }
    }
  }

  // Leaf-shaped openwork forged silver & gold blade root housing (Y: 130..153)
  for (let y = 130; y <= 153; y++) {
    const t = (y - 130) / 23;
    const hw = Math.sin(t * Math.PI) * 6.8 + 1.8;
    const maxDx = Math.ceil(hw);
    for (let dx = -maxDx; dx <= maxDx; dx++) {
      const adx = Math.abs(dx);
      if (adx > hw) continue;
      const isOuterVein = adx >= hw - 1.5;
      const col = isOuterVein
        ? PALETTE.goldMid
        : adx <= 2
          ? PALETTE.goldBright
          : PALETTE.silverMid;
      setSafe(g, CX + dx, y, CZ - 1, col, 'metallic_forged');
      setSafe(g, CX + dx, y, CZ, col, 'metallic_forged');
      if (adx <= 2) {
        setSafe(g, CX + dx, y, CZ - 2, PALETTE.goldAged, 'metallic_forged');
        setSafe(g, CX + dx, y, CZ + 1, PALETTE.goldAged, 'metallic_forged');
      }
    }
  }
  // Openwork botanical leaf cutouts flanking the central emerald jade bezel via clearBox (g.clear)
  if (!coarse) {
    clearBox(g, CX - 5, 138, CZ - 2, CX - 4, 144, CZ + 2);
    clearBox(g, CX + 4, 138, CZ - 2, CX + 5, 144, CZ + 2);
  }

  // Luminous Emerald Spirit-Jade Heart Cabochon (even-aligned 4x10x4 so LOD0 & LOD1 both glow vividly!)
  for (let y = 136; y <= 145; y++) {
    const dy = (y - 140.5) / 4.8;
    const rx = Math.sqrt(Math.max(0, 1 - dy * dy)) * 2.3;
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) <= rx + 0.1) {
        const isCore = Math.abs(dx) <= 1 && Math.abs(y - 140.5) <= 2.5;
        const col = isCore
          ? PALETTE.jadeBright
          : Math.abs(dx) <= 1
            ? PALETTE.jadeMid
            : PALETTE.jadeDeep;
        for (let dz = -2; dz <= 1; dz++) {
          if (Math.abs(dx) >= 2 && (dz === -2 || dz === 1)) continue;
          setSafe(g, CX + dx, y, CZ + dz, col, 'emissive_rune');
        }
      }
    }
  }

  // Central Slender Leaf-Pike Tip rising above the jade heart (Y: 150..178)
  for (let y = 150; y <= 178; y++) {
    const t = (y - 150) / 28;
    const hw = Math.max(0.5, (1 - Math.pow(t, 1.35)) * 2.4);
    const maxDx = Math.ceil(hw);
    for (let dx = -maxDx; dx <= maxDx; dx++) {
      if (Math.abs(dx) > hw + 0.15) continue;
      const col = Math.abs(dx) === 0
        ? (y <= 162 ? PALETTE.jadeMid : PALETTE.silverLight)
        : PALETTE.silverEdge;
      const mat = (Math.abs(dx) === 0 && y <= 162) ? 'emissive_rune' : 'metallic_forged';
      setSafe(g, CX + dx, y, CZ - 1, col, mat);
      setSafe(g, CX + dx, y, CZ, col, mat);
    }
  }

  // 4. Twin Sweeping Forged-Silver Crescent Blades (Primary +X tall moon + Secondary -X counter-crescent)
  // 4a. Primary Tall Sweeping Crescent Glaive Blade (+X side, Y: 134..190)
  for (let y = 134; y <= 190; y++) {
    const t = (y - 134) / 56; // 0 at gilded root, 1 at high sweeping crescent tip
    // Graceful crescent arc: flares outward to +15 vx around mid-height, curves smoothly back to +2 vx at tip
    const outerX = CX + 4.5 + Math.sin(Math.pow(t, 0.85) * Math.PI) * 11.2 - t * 2.5;
    // Crescent blade width: broad curving belly (~5.2 vx) tapering to razor tip
    const width = Math.max(1.2, Math.sin(Math.pow(t, 0.72) * Math.PI) * 5.2 + (1 - t) * 1.4);
    const innerX = outerX - width;

    const x0 = Math.floor(innerX);
    const x1 = Math.ceil(outerX);
    for (let x = x0; x <= x1; x++) {
      const u = (x - innerX) / Math.max(1, width); // 0 = inner concave spine, 1 = outer razor crescent edge
      let col;
      if (t < 0.14 && u < 0.45) {
        col = PALETTE.goldMid;
      } else if (u < 0.24) {
        col = PALETTE.silverDeep;
      } else if (u < 0.50) {
        col = PALETTE.silverDark;
      } else if (u < 0.74) {
        col = PALETTE.silverMid;
      } else if (u < 0.90) {
        col = PALETTE.silverLight;
      } else {
        col = PALETTE.silverEdge;
      }

      // Centered 2-voxel Z blade thickness (even-safe CZ-1..CZ) with subtle fuller spine ridge
      setSafe(g, x, y, CZ - 1, col, 'metallic_forged');
      setSafe(g, x, y, CZ, col, 'metallic_forged');
      if (u >= 0.18 && u <= 0.42 && t < 0.78) {
        setSafe(g, x, y, CZ - 2, PALETTE.silverDark, 'metallic_forged');
        setSafe(g, x, y, CZ + 1, PALETTE.silverDark, 'metallic_forged');
      }
    }
  }

  // 4b. Secondary Counter-Balanced Crescent Hook Blade (-X side, Y: 130..176)
  for (let y = 130; y <= 176; y++) {
    const t = (y - 130) / 46; // 0 at lower blade root, 1 at upper hooked crescent horn
    // Counter-crescent arcs out to -14 vx around mid-height, curls upward into sharp moon horn at -5 vx
    const outerX = CX - 4.5 - Math.sin(Math.pow(t, 0.88) * Math.PI) * 10.6 - t * 0.8;
    const width = Math.max(1.2, Math.sin(Math.pow(t, 0.75) * Math.PI) * 4.6 + (1 - t) * 1.2);
    const innerX = outerX + width;

    const x0 = Math.floor(outerX);
    const x1 = Math.ceil(innerX);
    for (let x = x0; x <= x1; x++) {
      const u = (innerX - x) / Math.max(1, width); // 0 = inner spine, 1 = outer razor crescent edge
      let col;
      if (t < 0.16 && u < 0.45) {
        col = PALETTE.goldMid;
      } else if (u < 0.25) {
        col = PALETTE.silverDeep;
      } else if (u < 0.52) {
        col = PALETTE.silverDark;
      } else if (u < 0.75) {
        col = PALETTE.silverMid;
      } else if (u < 0.90) {
        col = PALETTE.silverLight;
      } else {
        col = PALETTE.silverEdge;
      }

      setSafe(g, x, y, CZ - 1, col, 'metallic_forged');
      setSafe(g, x, y, CZ, col, 'metallic_forged');
      if (u >= 0.18 && u <= 0.42 && t < 0.76) {
        setSafe(g, x, y, CZ - 2, PALETTE.silverDark, 'metallic_forged');
        setSafe(g, x, y, CZ + 1, PALETTE.silverDark, 'metallic_forged');
      }
    }
  }

  // Forged gilded bridge bars welding twin crescents solidly to the openwork leaf root (Y: 134..139)
  setBox(g, CX - 9, 134, CZ - 1, CX + 9, 137, CZ, PALETTE.goldMid, 'metallic_forged');
  setBox(g, CX - 7, 135, CZ - 1, CX + 7, 136, CZ, PALETTE.goldBright, 'metallic_forged');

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

  const g = buildGlaiveVoxels(lod);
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
  id: 'c5_wt_wep_emerald_twin_crescent_glaive',
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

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
