/**
 * c11_mhg_thunderhoof_capacitor_halberd — 雷蹄蓄能战戟 (Thunderhoof Capacitor Halberd)
 * Phase 3 Wave P3A22 (neon04) Part B monster-forged electric polearm (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.010m, ~1.96m total length) with zero welded stand/base
 * - Insulated charred-ebony oak polearm shaft with copper grounding spike grounded at Y = 0
 * - Stacked purple-copper Tesla coil windings (metallic_forged) framing a faceted pale-azure
 *   thunder-crystal capacitor canister (translucent_crystal) with a glowing electric core (emissive_rune)
 * - Sweeping thunderbeast crescent halberd axe blade, opposite lightning-hook beak, and tall
 *   electric-arc rune spear tip (metallic_forged + emissive_rune, even-aligned for LOD0 & LOD1)
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.01;
const W = 50;
const H = 200;
const D = 16;

const CX = 25;
const CZ = 8;

export const id = 'c11_mhg_thunderhoof_capacitor_halberd';
export const entryId = id;

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.4, 1.96, 0.09]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'halberd',
      'polearm',
      'mh_forged',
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
  oakDeep: 0x1a1514,
  oakDark: 0x29211f,
  oakMid: 0x3b2f2c,
  oakWarm: 0x52423d,
  copperDeep: 0x6b2f24,
  copperDark: 0x944332,
  copperMid: 0xc46046,
  copperBright: 0xe88a68,
  hornSteelDeep: 0x2c323b,
  hornSteelDark: 0x454e5c,
  hornSteelMid: 0x717f8f,
  steelLight: 0xb8c6d4,
  steelEdge: 0xedf4fa,
  crystalDeep: 0x2e82c8,
  crystalMid: 0x66bcf4,
  crystalLight: 0xb8e8ff,
  arcDeep: 0x169eff,
  arcMid: 0x56dcff,
  arcCore: 0xd0fbff,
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

function buildThunderHalberdVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Copper-Grounded Lightning-Rod Butt Spike (Y: 0..14, grounded flush at Y = 0)
  for (let y = 0; y <= 14; y++) {
    const t = y / 14;
    const r = y <= 10 ? 0.65 + (y / 10) * 1.95 : 2.6;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dz) <= r) {
          const isCopperRing = y >= 11 || y === 6;
          const col = isCopperRing
            ? (y === 13 ? PALETTE.copperBright : PALETTE.copperMid)
            : y <= 3
              ? PALETTE.steelLight
              : PALETTE.hornSteelDark;
          setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // 2. Insulated Charred-Ebony Oak Long Shaft & Copper Insulator Collars (Y: 14..119)
  for (let y = 14; y <= 119; y++) {
    const isInsulatorBand = (y >= 42 && y <= 48) || (y >= 86 && y <= 92);
    const isRib = isInsulatorBand && (y % 2 === 0);
    const r = isRib ? 2.65 : isInsulatorBand ? 2.25 : 2.0;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dz) <= r) {
          if (isInsulatorBand) {
            const col = isRib ? PALETTE.copperBright : PALETTE.copperDeep;
            setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
          } else {
            const grain = ((y + dx * 3 + dz) & 3) === 0
              ? PALETTE.oakWarm
              : dx < 0
                ? PALETTE.oakDeep
                : ((y & 1) ? PALETTE.oakMid : PALETTE.oakDark);
            setSafe(g, CX + dx, y, CZ + dz, grain, 'wood');
          }
        }
      }
    }
    // Spiral purple-copper grounding lead winding up upper shaft into Tesla coil (Y: 94..118)
    if (y >= 94 && y <= 118) {
      const ang = (y - 94) * 0.62;
      const wx = Math.round(CX + Math.cos(ang) * 2.1);
      const wz = Math.round(CZ + Math.sin(ang) * 2.1);
      setSafe(g, wx, y, wz, (y & 1) ? PALETTE.copperBright : PALETTE.copperMid, 'metallic_forged');
    }
  }

  // 3. Purple-Copper Tesla Coil Windings & Pale-Azure Thunder-Crystal Capacitor Canister (Y: 118..148)
  // 3a. Lower Tesla Coil Fin Stack (Y: 118..126) & Upper Tesla Coil Fin Stack (Y: 141..148)
  for (const [y0, y1] of [[118, 126], [141, 148]]) {
    for (let y = y0; y <= y1; y++) {
      const isFin = (y - y0) % 2 === 0;
      const r = isFin ? 4.4 : 3.3;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dz);
          if (d <= r) {
            const col = isFin
              ? (d >= r - 1.0 ? PALETTE.copperBright : PALETTE.copperMid)
              : PALETTE.copperDark;
            setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
          }
        }
      }
    }
  }

  // 3b. Pale-Azure Thunder-Crystal Capacitor Canister (Y: 126..141)
  for (let y = 126; y <= 141; y++) {
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.74);
        if (oct <= 4.3) {
          const isRim = oct >= 3.2;
          const col = isRim ? PALETTE.crystalLight : oct >= 2.2 ? PALETTE.crystalMid : PALETTE.crystalDeep;
          setSafe(g, CX + dx, y, CZ + dz, col, 'translucent_crystal');
        }
      }
    }
  }
  // Four purple-copper vertical capacitor cage rods bracing the crystal canister (NE, NW, SE, SW)
  for (const [rx, rz] of [
    [CX + 3, CZ + 3],
    [CX - 3, CZ + 3],
    [CX + 3, CZ - 3],
    [CX - 3, CZ - 3],
  ]) {
    setBox(g, rx, 125, rz, rx + (rx > CX ? 1 : -1), 142, rz + (rz > CZ ? 1 : -1), PALETTE.copperMid, 'metallic_forged');
  }
  // Inner glowing electric-blue plasma core inside the capacitor canister (even-aligned 4x10x4 for LOD0 & LOD1)
  setBox(g, CX - 2, 129, CZ - 2, CX + 1, 138, CZ + 1, PALETTE.arcMid, 'emissive_rune');
  setBox(g, CX - 1, 131, CZ - 1, CX, 136, CZ, PALETTE.arcCore, 'emissive_rune');
  // Four cardinal discharge arcs peeking cleanly onto the outer canister walls (even-aligned 2x2)
  setBox(g, CX - 1, 132, CZ + 3, CX, 135, CZ + 4, PALETTE.arcCore, 'emissive_rune');
  setBox(g, CX - 1, 132, CZ - 4, CX, 135, CZ - 3, PALETTE.arcCore, 'emissive_rune');

  // 4. Horned Thunderbeast Crescent Halberd Axe Blade (+X side, Y: 128..178)
  for (let y = 128; y <= 178; y++) {
    const t = (y - 128) / 50; // 0 = lower horn hook, 1 = upper sweeping crescent horn
    // Dramatic broad crescent moon profile peaking at X = CX + 21 around y = 154
    const outerX = CX + 5.5 + Math.sin(t * Math.PI) * 15.8;
    // Concave inner cutout near the capacitor coil, joined by sturdy upper & lower horned bridges
    const bridgeIn = (t < 0.28 || t > 0.72) ? 3.5 : 8.5 - Math.sin(t * Math.PI) * 1.2;
    const innerX = CX + bridgeIn;
    if (outerX <= innerX + 0.8) continue;

    const x0 = Math.floor(innerX);
    const x1 = Math.ceil(outerX);
    const span = Math.max(1, outerX - innerX);

    for (let x = x0; x <= x1; x++) {
      const u = (x - innerX) / span; // 0 = inner spine/horn-ridge, 1 = outer razor crescent edge
      let col;
      let mat = 'metallic_forged';
      if (u < 0.26) {
        // Dark ribbed thunderbeast horn-steel spine
        col = (y % 4 === 0) ? PALETTE.hornSteelDeep : PALETTE.hornSteelDark;
      } else if (u >= 0.34 && u <= 0.48 && t >= 0.14 && t <= 0.86) {
        // Crackling electric-blue arc-rune fuller channel sweeping along the crescent blade
        col = (y % 3 === 0) ? PALETTE.arcCore : PALETTE.arcMid;
        mat = 'emissive_rune';
      } else if (u < 0.72) {
        col = PALETTE.hornSteelMid;
      } else if (u < 0.88) {
        col = PALETTE.steelLight;
      } else {
        col = PALETTE.steelEdge;
      }

      // Centered even-safe 2-voxel blade core in Z (CZ-1..CZ) + thicker horned spine
      setSafe(g, x, y, CZ - 1, col, mat);
      setSafe(g, x, y, CZ, col, mat);
      if (u < 0.28 && mat === 'metallic_forged') {
        setSafe(g, x, y, CZ - 2, PALETTE.hornSteelDeep, 'metallic_forged');
        setSafe(g, x, y, CZ + 1, PALETTE.hornSteelDeep, 'metallic_forged');
      }
    }
  }
  // Copper-forged mounting straps clamping the crescent axe blade onto the Tesla coils
  setBox(g, CX + 3, 141, CZ - 2, CX + 9, 146, CZ + 1, PALETTE.copperMid, 'metallic_forged');
  setBox(g, CX + 3, 121, CZ - 2, CX + 7, 125, CZ + 1, PALETTE.copperMid, 'metallic_forged');

  // 5. Counter-Balanced Horned Lightning-Hook Beak (-X side, Y: 136..162)
  for (let i = 0; i <= 32; i++) {
    const t = i / 32; // 0 at socket, 1 at wicked downturned beak point
    const bx = CX - 4.0 - t * 13.0;
    const by = 148.0 + Math.sin(t * Math.PI * 0.75) * 6.5 - Math.pow(t, 2.0) * 11.5;
    const halfH = Math.max(0.9, 3.4 * (1 - t * 0.72));
    const hi = Math.ceil(halfH);
    for (let dy = -hi; dy <= hi; dy++) {
      const col = t > 0.82
        ? PALETTE.arcCore
        : t < 0.22
          ? PALETTE.copperMid
          : dy > 0
            ? PALETTE.steelLight
            : PALETTE.hornSteelDark;
      const mat = t > 0.82 ? 'emissive_rune' : 'metallic_forged';
      setSafe(g, bx, by + dy, CZ - 1, col, mat);
      setSafe(g, bx, by + dy, CZ, col, mat);
    }
  }

  // 6. Tall Electric-Arc Rune Halberd Spear Tip (Y: 148..195)
  for (let y = 148; y <= 195; y++) {
    const t = (y - 148) / 47;
    const halfW = t < 0.25
      ? 3.4 + (t / 0.25) * 1.4
      : Math.max(0.55, 4.8 * (1 - Math.pow((t - 0.25) / 0.75, 1.25)));
    const maxDx = Math.ceil(halfW);
    for (let dx = -maxDx; dx <= maxDx; dx++) {
      const adx = Math.abs(dx);
      if (adx > halfW + 0.15) continue;
      const u = adx / Math.max(0.5, halfW);

      // Central electric-arc rune channel running up the core of the spear tip (Y: 152..180, even-safe)
      if (y >= 152 && y <= 180 && adx <= 1 && halfW >= 1.8) {
        const col = (y % 4 <= 1) ? PALETTE.arcCore : PALETTE.arcMid;
        setSafe(g, CX + dx, y, CZ - 1, col, 'emissive_rune');
        setSafe(g, CX + dx, y, CZ, col, 'emissive_rune');
      } else {
        const col = u > 0.78
          ? PALETTE.steelEdge
          : u > 0.45
            ? PALETTE.steelLight
            : PALETTE.hornSteelMid;
        setSafe(g, CX + dx, y, CZ - 1, col, 'metallic_forged');
        setSafe(g, CX + dx, y, CZ, col, 'metallic_forged');
        if (!coarse && u < 0.35 && y <= 174) {
          setSafe(g, CX + dx, y, CZ - 2, PALETTE.hornSteelDark, 'metallic_forged');
          setSafe(g, CX + dx, y, CZ + 1, PALETTE.hornSteelDark, 'metallic_forged');
        }
      }
    }
  }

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
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = buildThunderHalberdVoxels(lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    atomicSpec,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);

  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id: 'c11_mhg_thunderhoof_capacitor_halberd',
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
