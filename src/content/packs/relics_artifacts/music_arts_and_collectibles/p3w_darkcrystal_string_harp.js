/**
 * c11_col_darkcrystal_string_harp — 暗晶弦竖琴 (Darkcrystal String Harp)
 * Phase 3 Wave P3A24 (neon04) Part B portable string instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m portable lap-harp scale (VS = 0.008m, ~0.66m tall) with zero welded stand/base
 * - Curved tapered obsidian-ebony resonator soundbox grounded flush at Y = 0 with silver bridge trim
 * - Sculpted translucent dark-amethyst crystal forepillar & flowing harmonic S-neck (translucent_crystal)
 * - Completely open hollow harp frame spanned by 11 taut silver (metallic_forged) and luminous
 *   starlight-astral (emissive_rune) strings, topped with silver tuning pegs and a star-moon crest
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.008;
const W = 58;
const H = 86;
const D = 24;

const CZ = 12;

export const id = 'c11_col_darkcrystal_string_harp';
export const entryId = id;

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.416, 0.664, 0.104]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'harp',
      'string',
      'collectible',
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
  ebonyDeep: 0x16121c,
  ebonyDark: 0x221c2b,
  ebonyMid: 0x332a40,
  ebonyGrain: 0x473c57,
  crystalDeep: 0x4a1b7a,
  crystalMid: 0x7632b8,
  crystalLight: 0xa864e8,
  crystalEdge: 0xd8aaff,
  silverDark: 0x768291,
  silverMid: 0xb2becb,
  silverBright: 0xe4edf6,
  silverGlint: 0xf6faff,
  starViolet: 0xc278ff,
  starCyan: 0x78c8ff,
  starCore: 0xf2e6ff,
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

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.clear(ix, iy, iz);
}

// Parametric harmonic neck height Y(x) for x in [12..50]
function neckYAt(x) {
  const t = Math.max(0, Math.min(1, (x - 12) / 38));
  // Graceful Celtic harp S-curve: high crown at x=12 (y=77), gentle dip, smooth rise to shoulder x=50 (y=59)
  return 77.0 - t * 18.0 - Math.sin(t * Math.PI * 1.15) * 7.5;
}

// Parametric soundboard front-bridge height Y(x) for x in [24..50]
function soundboardYAt(x) {
  const t = Math.max(0, Math.min(1, (x - 24) / 26));
  return 6.0 + t * 53.0;
}

function buildDarkcrystalHarpVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Curved Tapered Obsidian-Ebony Resonator Soundbox (angled from bottom X=24,Y=0 up to X=50,Y=60)
  // Self-standing knee foot grounded flush at Y = 0 (ZERO welded pedestal!)
  const sbSteps = 96;
  for (let i = 0; i <= sbSteps; i++) {
    const t = i / sbSteps; // 0 = broad base at Y=1, 1 = slim shoulder at Y=60
    const sx = 24.0 + t * 26.5 + Math.sin(t * Math.PI) * 1.6;
    const sy = 1.0 + t * 59.0;
    const halfThick = 3.8 - t * 1.5; // thickness along X-Y normal
    const halfZ = 6.2 - t * 3.1;     // tapers gracefully from 6.2 vx at base to 3.1 vx at shoulder

    const rx = Math.ceil(halfThick);
    const rz = Math.ceil(halfZ);
    for (let dz = -rz; dz <= rz; dz++) {
      for (let dx = -rx; dx <= rx; dx++) {
        // Curved lute-back resonator cross-section (flat angled soundboard on -X, arched back on +X)
        const norm = (dx * dx) / (halfThick * halfThick) + (dz * dz) / (halfZ * halfZ);
        if (norm > 1.05) continue;
        const isFrontBridge = dx <= -halfThick + 1.2 && Math.abs(dz) <= 1.2;
        const isSilverEdge = Math.abs(dz) >= halfZ - 1.0 && dx <= -halfThick + 1.6;
        if (isFrontBridge || isSilverEdge) {
          setSafe(g, sx + dx, sy, CZ + dz, isFrontBridge ? PALETTE.silverBright : PALETTE.silverMid, 'metallic_forged');
        } else {
          const grain = ((Math.round(sy) + dz * 2) & 3) === 0
            ? PALETTE.ebonyGrain
            : dx > 0
              ? PALETTE.ebonyDeep
              : ((Math.round(sy) & 1) ? PALETTE.ebonyMid : PALETTE.ebonyDark);
          setSafe(g, sx + dx, sy, CZ + dz, grain, 'wood');
        }
      }
    }
  }
  // Ebony & silver base knee block uniting soundbox base and forepillar foot cleanly at Y = 0..6
  setBox(g, 19, 0, CZ - 5, 29, 5, CZ + 5, PALETTE.ebonyDark, 'wood');
  setBox(g, 19, 0, CZ - 5, 29, 1, CZ + 5, PALETTE.silverDark, 'metallic_forged');
  setBox(g, 20, 4, CZ - 5, 28, 5, CZ + 5, PALETTE.silverMid, 'metallic_forged');
  // Recessed acoustic sound-holes on rear of ebony soundbox (g.clear)
  if (!coarse) {
    for (const [hx, hy] of [[34, 18], [41, 34]]) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          clearSafe(g, hx + 3, hy + dy, CZ + dz);
        }
      }
    }
  }

  // 2. Sculpted Translucent Dark-Amethyst Forepillar (graceful outward bow from (20, 3) -> (8, 42) -> (12, 79))
  const pilSteps = 110;
  for (let i = 0; i <= pilSteps; i++) {
    const t = i / pilSteps; // 0 = base knee, 1 = tall crown
    const px = 20.0 - Math.sin(t * Math.PI * 0.88) * 11.5 - t * 6.5;
    const py = 3.0 + t * 76.0;
    const r = 2.6 + Math.sin(t * Math.PI) * 0.85;
    const ri = Math.ceil(r);
    const isSilverBand = (i % 22) <= 2 && t > 0.1 && t < 0.9;

    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.74);
        if (oct <= r) {
          if (isSilverBand && oct >= r - 1.1) {
            setSafe(g, px + dx, py, CZ + dz, PALETTE.silverBright, 'metallic_forged');
          } else {
            const isFacet = oct >= r - 0.9;
            const col = isFacet
              ? PALETTE.crystalEdge
              : dx < 0
                ? PALETTE.crystalLight
                : dz < 0
                  ? PALETTE.crystalDeep
                  : PALETTE.crystalMid;
            setSafe(g, px + dx, py, CZ + dz, col, 'translucent_crystal');
          }
        }
      }
    }
  }

  // 3. Flowing Harmonic S-Neck Arch (X: 11..51) in Translucent Amethyst & Silver Trim + Tuning Pegs
  for (let x = 11; x <= 51; x++) {
    const ny = neckYAt(x);
    const t = (x - 11) / 40;
    const halfH = 3.0 - t * 0.6;
    const halfZ = 2.5 - t * 0.3;
    const hi = Math.ceil(halfH);
    const zi = Math.ceil(halfZ);
    for (let dy = -hi; dy <= hi; dy++) {
      for (let dz = -zi; dz <= zi; dz++) {
        const norm = (dy * dy) / (halfH * halfH) + (dz * dz) / (halfZ * halfZ);
        if (norm > 1.05) continue;
        const isSilverSpine = dy >= halfH - 1.0 || (dy <= -halfH + 1.0 && Math.abs(dz) <= 1);
        if (isSilverSpine) {
          setSafe(g, x, ny + dy, CZ + dz, dy > 0 ? PALETTE.silverBright : PALETTE.silverMid, 'metallic_forged');
        } else {
          const col = dy > 0 ? PALETTE.crystalLight : Math.abs(dz) >= zi - 1 ? PALETTE.crystalEdge : PALETTE.crystalMid;
          setSafe(g, x, ny + dy, CZ + dz, col, 'translucent_crystal');
        }
      }
    }
  }

  // 4. Sculpted Silver & Amethyst Star-Moon Crest Medallion at Forepillar Crown (X: 9..17, Y: 74..82)
  const crestX = 12;
  const crestY = 78;
  // Silver crescent moon frame hugging the amethyst crown
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const rOuter = Math.hypot(dx, dy);
      const rInner = Math.hypot(dx - 1.5, dy - 0.5);
      if (rOuter <= 4.3 && rInner >= 2.6) {
        for (let dz = -3; dz <= 3; dz++) {
          if (Math.abs(dz) === 3 && rOuter > 3.2) continue;
          setSafe(g, crestX + dx, crestY + dy, CZ + dz, dz === 0 ? PALETTE.silverGlint : PALETTE.silverBright, 'metallic_forged');
        }
      }
    }
  }
  // Luminous starlight-violet astral gem seated inside the silver crescent (even-aligned 2x4x4 for LOD0 & LOD1)
  setBox(g, crestX, crestY - 1, CZ - 2, crestX + 2, crestY + 1, CZ + 2, PALETTE.starViolet, 'emissive_rune');
  setBox(g, crestX + 1, crestY, CZ - 1, crestX + 2, crestY + 1, CZ + 1, PALETTE.starCore, 'emissive_rune');

  // 5. 11 Protruding Sterling-Silver Tuning Pegs & Open-Air Taut Silver / Starlight Strings
  // Strings span cleanly from neckYAt(sx) down to the diagonal soundbox bridge without filling the frame!
  const stringXs = [16, 19, 22, 25, 28, 31, 34, 37, 40, 43, 46];
  for (let idx = 0; idx < stringXs.length; idx++) {
    const sx = stringXs[idx];
    const yTop = Math.floor(neckYAt(sx) - 2);
    // Bass strings (x < 24) anchor cleanly into the ebony knee block; treble strings anchor along soundboard
    const yBot = sx < 24 ? 5 : Math.ceil(soundboardYAt(sx));

    // Protruding silver tuning peg on the harmonic neck (Z = CZ + 2..CZ + 4 and CZ - 4..CZ - 2)
    const pegY = Math.round(neckYAt(sx));
    setBox(g, sx, pegY, CZ + 2, sx, pegY + 1, CZ + 4, PALETTE.silverBright, 'metallic_forged');
    setSafe(g, sx, pegY, CZ + 4, PALETTE.silverGlint, 'metallic_forged');

    // Alternating luminous starlight-astral strings (emissive_rune) & bright silver strings (metallic_forged)
    const isStarString = idx % 2 === 0;
    const col = isStarString
      ? (idx % 4 === 0 ? PALETTE.starCyan : PALETTE.starViolet)
      : PALETTE.silverBright;
    const mat = isStarString ? 'emissive_rune' : 'metallic_forged';

    // In LOD0 draw crisp 1-voxel taut strings; for even-aligned star strings use 2-voxel Z on every other
    // step so LOD1 still shows delicate shimmering harp strings!
    for (let y = yBot; y <= yTop; y++) {
      setSafe(g, sx, y, CZ, col, mat);
      if (isStarString) {
        setSafe(g, sx, y, CZ - 1, y % 5 === 0 ? PALETTE.starCore : col, mat);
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

  const g = buildDarkcrystalHarpVoxels(lod);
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
  id: 'c11_col_darkcrystal_string_harp',
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'glaze') {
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
