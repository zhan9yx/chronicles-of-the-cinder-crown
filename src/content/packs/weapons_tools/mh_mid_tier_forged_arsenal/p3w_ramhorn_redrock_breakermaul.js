/**
 * c11_mhg_ramhorn_redrock_breakermaul — 羊角红岩破城锤 (Ramhorn Redrock Breakermaul)
 * Phase 3 Wave P3A21 (neon04) Part B monster-forged siege warhammer (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.010m, ~1.54m total length) with zero welded stand/base
 * - Heavy crimson-redrock basalt maul head wrapped by twin giant spiral-ribbed mountain ramhorns
 * - Forged-iron clamping hoops and armor-piercing battering cone spikes (metallic_forged)
 * - Jagged glowing amber tectonic crack runes across the basalt core (emissive_rune, LOD0 & LOD1)
 * - Scorched hardwood long haft reinforced with red-copper riveted iron collars grounded at Y = 0
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.01;
const W = 60;
const H = 158;
const D = 36;

const CX = 30;
const CZ = 18;

export const id = 'c11_mhg_ramhorn_redrock_breakermaul';
export const entryId = id;

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.55, 1.49, 0.25]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'breakermaul',
      'hammer',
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
  redrockDeep: 0x451a15,
  redrockDark: 0x692820,
  redrockMid: 0x8e392b,
  redrockWarm: 0xb04f3a,
  hornDeep: 0x524030,
  hornDark: 0x7a624a,
  hornMid: 0xa68968,
  hornLight: 0xcfb48e,
  hornTip: 0xe6d2b2,
  ironDeep: 0x242930,
  ironDark: 0x39404b,
  ironMid: 0x5c6776,
  ironBright: 0x9aa6b5,
  copperDark: 0x8a4120,
  copperMid: 0xc86436,
  copperBright: 0xea8b56,
  amberDeep: 0xd46a0c,
  amberMid: 0xff9b1f,
  amberBright: 0xffde6a,
  haftDark: 0x361e14,
  haftMid: 0x543120,
  haftWarm: 0x70432b,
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

function buildBreakermaulVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Heavy Forged-Iron & Red-Copper Counterweight Pommel (Y: 0..10, grounded flush at Y = 0)
  for (let y = 0; y <= 10; y++) {
    const r = y <= 2 ? 2.2 + y * 0.5 : y <= 7 ? 3.5 : 3.5 - ((y - 7) / 3) * 1.0;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.74);
        if (oct <= r) {
          const isCopperRing = y === 4 || y === 5;
          const col = isCopperRing
            ? (oct >= r - 0.9 ? PALETTE.copperBright : PALETTE.copperMid)
            : oct >= r - 0.9
              ? PALETTE.ironMid
              : PALETTE.ironDark;
          setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // 2. Scorched Hardwood Long Haft with Red-Copper Riveted Iron Collars (Y: 10..112)
  for (let y = 10; y <= 112; y++) {
    const isIronCollar = (y >= 24 && y <= 29) || (y >= 56 && y <= 61) || y >= 94;
    const r = isIronCollar ? 2.85 : 2.45;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          if (isIronCollar) {
            const isRivetRow = y === 26 || y === 27 || y === 58 || y === 59 || y === 98 || y === 99 || y === 106 || y === 107;
            const isRivetPos = isRivetRow && d >= r - 0.95 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
            const col = isRivetPos
              ? PALETTE.copperBright
              : y === 94 || y === 95
                ? PALETTE.copperMid
                : d >= r - 0.85
                  ? PALETTE.ironMid
                  : PALETTE.ironDark;
            setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
          } else {
            const grain = ((y + dx * 3 + dz) & 3) === 0
              ? PALETTE.haftWarm
              : dx < 0
                ? PALETTE.haftDark
                : PALETTE.haftMid;
            setSafe(g, CX + dx, y, CZ + dz, grain, 'wood');
          }
        }
      }
    }
  }
  // Flared forged-iron neck cheeks & copper gusset rivets entering head (Y: 104..114)
  setBox(g, CX - 5, 106, CZ - 4, CX + 5, 113, CZ + 4, PALETTE.ironDark, 'metallic_forged');
  setBox(g, CX - 4, 108, CZ - 4, CX + 4, 111, CZ + 4, PALETTE.copperMid, 'metallic_forged');

  // 3. Massive Craggy Crimson-Redrock Basalt Hammer Head & Forged Iron Hoops (Y: 112..146, X: 9..51)
  const headCy = 128;
  for (let x = 9; x <= 51; x++) {
    const nx = (x - CX) / 21; // -1..+1
    const barrel = 1.0 - Math.pow(Math.abs(nx), 2.2) * 0.18;
    const isHoop = (x >= 18 && x <= 21) || (x >= 39 && x <= 42);
    const isEndPlate = x <= 12 || x >= 48;

    const ry = 14.5 * barrel + (isHoop ? 1.1 : 0);
    const rz = 10.6 * barrel + (isHoop ? 1.1 : 0);

    for (let y = 111; y <= 146; y++) {
      const dy = y - headCy;
      for (let z = 6; z <= 30; z++) {
        const dz = z - CZ;
        // Faceted octagonal boulder cross-section
        const ay = Math.abs(dy) / ry;
        const az = Math.abs(dz) / rz;
        const oct = Math.max(ay, az, (ay + az) * 0.72);
        if (oct > 1.0) continue;

        const isOuter = oct >= 0.78;
        if (isHoop || isEndPlate) {
          const isCopperStud = isOuter && isHoop && (x === 19 || x === 20 || x === 40 || x === 41)
            && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1);
          const col = isCopperStud
            ? PALETTE.copperBright
            : isOuter && dy > 4
              ? PALETTE.ironBright
              : dy < -4
                ? PALETTE.ironDeep
                : PALETTE.ironMid;
          setSafe(g, x, y, z, col, 'metallic_forged');
        } else {
          // Layered volcanic crimson-redrock basalt striations
          const strata = ((x * 2 + y * 3 + z) % 7 + 7) % 7;
          let col;
          if (dy > 5) {
            col = strata <= 2 ? PALETTE.redrockWarm : PALETTE.redrockMid;
          } else if (dy > -4) {
            col = strata === 0 ? PALETTE.redrockDeep : strata <= 3 ? PALETTE.redrockMid : PALETTE.redrockDark;
          } else {
            col = strata <= 3 ? PALETTE.redrockDeep : PALETTE.redrockDark;
          }
          setSafe(g, x, y, z, col, undefined);
        }
      }
    }
  }

  // 4. Armor-Piercing Forged-Iron Battering Cone Spikes on Both Impact Faces (X: 3..10 and X: 50..57)
  // 4a. Central colossal 4-sided armor-piercing iron cone spikes (-X and +X)
  for (const dir of [-1, 1]) {
    for (let step = 0; step <= 7; step++) {
      const sx = dir < 0 ? 10 - step : 50 + step;
      const half = Math.max(0.8, 4.6 * (1 - step / 7.6));
      const hi = Math.ceil(half);
      for (let dy = -hi; dy <= hi; dy++) {
        for (let dz = -hi; dz <= hi; dz++) {
          if (Math.abs(dy) + Math.abs(dz) <= half * 1.35 && Math.abs(dy) <= half && Math.abs(dz) <= half) {
            const col = step >= 5
              ? PALETTE.ironBright
              : step >= 3
                ? PALETTE.ironMid
                : PALETTE.ironDark;
            setSafe(g, sx, headCy + dy, CZ + dz, col, 'metallic_forged');
          }
        }
      }
    }
    // 4 flanking corner breaker studs around each impact face
    for (const [sy, sz] of [
      [headCy + 7, CZ + 5],
      [headCy + 7, CZ - 5],
      [headCy - 7, CZ + 5],
      [headCy - 7, CZ - 5],
    ]) {
      const bx0 = dir < 0 ? 6 : 51;
      const bx1 = dir < 0 ? 9 : 54;
      setBox(g, bx0, sy - 1, sz - 1, bx1, sy + 1, sz + 1, PALETTE.ironBright, 'metallic_forged');
    }
  }

  // 5. Twin Giant Spiral-Ribbed Mountain Ramhorns Wrapping the Redrock Head (Y: 108..153)
  // Two monumental coiled horns spring from the top crown (CX +/- 5, Y = 144), arch widely over the
  // front/back basalt flanks (+Z and -Z), curl tightly beneath the head, and thrust their horn tips forward!
  for (const side of [-1, 1]) {
    const hornSteps = 96;
    for (let i = 0; i <= hornSteps; i++) {
      const t = i / hornSteps; // 0 = thick horn root at top crest, 1 = curled sharp forward horn tip
      // Parametric helical spiral wrapping around the redrock barrel axis
      const theta = -0.35 + t * Math.PI * 1.62; // sweeps from top (+Y) -> front/outer -> bottom -> forward tip
      const hornR = 3.8 * (1 - t * 0.68); // thick 3.8 vx horn base tapering to 1.2 vx tip
      const spiralRad = 12.8 - t * 2.0;

      // X drifts outward from center crest toward side flanks then curls slightly back inward
      const hx = CX + side * (4.0 + Math.sin(t * Math.PI * 0.85) * 14.5);
      const hy = headCy + 2.0 + Math.cos(theta) * (spiralRad + 2.8);
      const hz = CZ + Math.sin(theta) * (spiralRad - 1.2);

      // Annular horn growth ridges every 5 steps
      const isGroove = (i % 6) === 0;
      const effR = isGroove ? hornR * 0.86 : hornR;
      const ri = Math.ceil(effR);

      for (let dy = -ri; dy <= ri; dy++) {
        for (let dz = -ri; dz <= ri; dz++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy, dz);
            if (d <= effR) {
              let col;
              if (t > 0.84) {
                col = PALETTE.hornTip;
              } else if (isGroove) {
                col = PALETTE.hornDeep;
              } else if (dy > 0) {
                col = t > 0.5 ? PALETTE.hornLight : PALETTE.hornMid;
              } else {
                col = PALETTE.hornDark;
              }
              setSafe(g, hx + dx, hy + dy, hz + dz, col, undefined);
            }
          }
        }
      }
    }
  }

  // 6. Glowing Amber-Gold Tectonic Crack Runes across Redrock Head (emissive_rune, even-aligned for LOD0 & LOD1)
  // Front (+Z) & Rear (-Z) jagged amber fissure veins on the central basalt faces
  for (const sgn of [-1, 1]) {
    const fz0 = sgn > 0 ? CZ + 9 : CZ - 11;
    const fz1 = sgn > 0 ? CZ + 11 : CZ - 9;
    // Central glowing amber rune heart (4x4 even-aligned)
    setBox(g, CX - 2, headCy - 2, fz0, CX + 1, headCy + 1, fz1, PALETTE.amberMid, 'emissive_rune');
    setBox(g, CX - 1, headCy - 1, fz0, CX, headCy, fz1, PALETTE.amberBright, 'emissive_rune');
    // Diagonal tectonic crack branches left & right (2x2 even-aligned)
    setBox(g, CX - 6, headCy + 2, fz0, CX - 3, headCy + 3, fz1, PALETTE.amberDeep, 'emissive_rune');
    setBox(g, CX + 2, headCy - 4, fz0, CX + 5, headCy - 3, fz1, PALETTE.amberDeep, 'emissive_rune');
    if (!coarse) {
      setBox(g, CX - 5, headCy - 5, fz0, CX - 4, headCy - 4, fz1, PALETTE.amberMid, 'emissive_rune');
      setBox(g, CX + 4, headCy + 4, fz0, CX + 5, headCy + 5, fz1, PALETTE.amberMid, 'emissive_rune');
    }
  }
  // Top crown glowing amber rift between the two ramhorn roots (Y: 141..143)
  setBox(g, CX - 2, 141, CZ - 2, CX + 1, 143, CZ + 1, PALETTE.amberBright, 'emissive_rune');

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

  const g = buildBreakermaulVoxels(lod);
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
  id: 'c11_mhg_ramhorn_redrock_breakermaul',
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
