/**
 * c11_mhg_frostshell_armadillo_shieldmaul — 霜甲犰狳盾锤 (Frostshell Armadillo Shieldmaul)
 * Phase 3 Wave P3A19 (neon04) Part B monster-forged heavy warhammer/maul (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.010m, ~1.50m total length) with zero welded stand/base
 * - Colossal shield-maul head clad in 5 overlapping frost-white and ice-blue armadillo osteoderm
 *   carapace bands clamped by twin riveted forged-steel straps (metallic_forged)
 * - Dual faceted glacial-ice armor-piercing impact faces & dorsal frost crest (translucent_crystal)
 *   backed by glowing glacial-cyan frost seams (emissive_rune, even-aligned for LOD0 & LOD1)
 * - Heavy tundra-fur wrapped haft with forged-steel collar and counterweight pommel grounded at Y = 0
 * - Top-level static AtomicSpec v1 item (tags + display/surface/cargo mounts) validated by readAtomicSpec
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.01;
const W = 60;
const H = 154;
const D = 38;

const CX = 30;
const CZ = 19;

export const entryId = 'c11_mhg_frostshell_armadillo_shieldmaul';

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.54, 1.5, 0.22]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'warhammer',
      'maul',
      'two_handed_weapon',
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
  shellDeep: 0x2f4961,
  shellBlue: 0x527999,
  shellFrost: 0x8fb8d6,
  shellWhite: 0xd6e6f2,
  shellCrest: 0xeff7fc,
  steelDeep: 0x262c34,
  steelDark: 0x3b4450,
  steelMid: 0x5d6978,
  steelBright: 0x9aa8b8,
  steelRivet: 0xc8d4e0,
  iceDeep: 0x3282b8,
  iceMid: 0x62beeb,
  iceLight: 0x9ce2fc,
  iceEdge: 0xdcf7ff,
  frostGlowDeep: 0x12b0e0,
  frostGlowMid: 0x42e6ff,
  frostGlowCore: 0xaef9ff,
  furDark: 0x382c26,
  furMid: 0x57463d,
  furWarm: 0x786357,
  furLight: 0x9a8475,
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

function buildShieldmaulVoxels(lod) {
  const coarse = lod >= 1;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Heavy Forged-Steel Counterweight Pommel (Y: 0..11, grounded flush at Y = 0)
  for (let y = 0; y <= 11; y++) {
    const t = y / 11;
    const r = y <= 2 ? 2.2 + y * 0.5 : y <= 7 ? 3.5 : 3.5 - ((y - 7) / 4) * 1.1;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.74);
        if (oct <= r) {
          const isRim = oct >= r - 0.9;
          const col = y === 5 || y === 6
            ? PALETTE.steelBright
            : isRim
              ? PALETTE.steelMid
              : PALETTE.steelDark;
          setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // 2. Heavy Tundra-Fur Wrapped Haft & Forged Steel Grip Bands (Y: 11..108)
  for (let y = 11; y <= 108; y++) {
    // Shaggy tundra-fur tufts at lower grip collar (14..24) and upper collar (80..94)
    const isLowerFur = y >= 13 && y <= 24;
    const isUpperFur = y >= 80 && y <= 94;
    const isSteelBand = (y >= 44 && y <= 48) || (y >= 64 && y <= 68) || y >= 95;
    const baseR = isUpperFur
      ? 3.1 + Math.sin(((y - 80) / 14) * Math.PI) * 0.9
      : isLowerFur
        ? 2.9 + Math.sin(((y - 13) / 11) * Math.PI) * 0.6
        : isSteelBand
          ? 2.75
          : 2.45;
    const ri = Math.ceil(baseR);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= baseR) {
          if (isSteelBand) {
            const isRivet = (y === 46 || y === 66 || y === 100) && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d >= baseR - 0.9;
            const col = isRivet
              ? PALETTE.steelRivet
              : y >= 102
                ? PALETTE.steelMid
                : PALETTE.steelDark;
            setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
          } else if (isLowerFur || isUpperFur) {
            // Layered shaggy tundra pelt tones
            const tuft = ((y * 3 + dx * 5 + dz * 7) % 4 + 4) % 4;
            const col = tuft === 0
              ? PALETTE.furLight
              : tuft === 1
                ? PALETTE.furWarm
                : tuft === 2
                  ? PALETTE.furMid
                  : PALETTE.furDark;
            setSafe(g, CX + dx, y, CZ + dz, col, undefined);
          } else {
            // Cross-wrapped dark fur-leather haft
            const wrap = (y + dx * 2 + dz) % 5;
            const col = wrap === 0
              ? PALETTE.furDark
              : wrap <= 2
                ? PALETTE.furMid
                : PALETTE.furWarm;
            setSafe(g, CX + dx, y, CZ + dz, col, undefined);
          }
        }
      }
    }
  }
  // Flared forged-steel neck cheeks bracing the maul head (Y: 100..112)
  setBox(g, CX - 5, 104, CZ - 4, CX + 5, 110, CZ + 4, PALETTE.steelDark, 'metallic_forged');
  setBox(g, CX - 4, 106, CZ - 4, CX + 4, 109, CZ + 4, PALETTE.steelMid, 'metallic_forged');

  // 3. Colossal Layered Frostshell Armadillo Shield-Maul Head (Y: 109..144, X: 9..51, Z: 8..30)
  const headCy = 126;
  for (let x = 10; x <= 50; x++) {
    const dx = x - CX; // -20..+20
    const nx = dx / 20; // -1..+1
    // Barrel/shield-dome silhouette: thick central armadillo carapace tapering slightly to impact collars
    const barrelScale = 1.0 - Math.pow(Math.abs(nx), 2.4) * 0.22;

    // 5 overlapping osteoderm armadillo shell bands along X (band width ~8 vx)
    const bandIdx = Math.floor((x - 10) / 8);
    const bandLocal = (x - 10) % 8;
    const isBandSeam = bandLocal === 0 && x > 10 && x < 50;
    const bandStep = (bandLocal / 8) * 1.1; // subtle overlapping shingle ridge

    // Twin heavy forged-steel clamping straps at X = 18..21 and X = 39..42
    const isSteelStrap = (x >= 18 && x <= 21) || (x >= 39 && x <= 42);
    // Steel end-collars framing the crystal impact faces at X = 10..12 and X = 48..50
    const isEndCollar = x <= 12 || x >= 48;

    const ry = 15.2 * barrelScale + (isSteelStrap ? 0.9 : isBandSeam ? -0.9 : bandStep * 0.65);
    const rzFront = 11.4 * barrelScale + (isSteelStrap ? 0.9 : bandStep * 0.55); // broader curved shield-face (+Z)
    const rzBack = 9.4 * barrelScale + (isSteelStrap ? 0.8 : bandStep * 0.4);

    for (let y = 109; y <= 144; y++) {
      const dy = y - headCy;
      for (let z = 7; z <= 31; z++) {
        const dz = z - CZ;
        const rz = dz >= 0 ? rzFront : rzBack;
        // Rounded octagonal shield-barrel cross-section
        const norm = (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (norm > 1.0) continue;

        const isOuterShell = norm >= 0.72;
        if (isSteelStrap || isEndCollar) {
          const isRivet = isOuterShell && (x === 19 || x === 20 || x === 40 || x === 41)
            && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1);
          const col = isRivet
            ? PALETTE.steelRivet
            : isOuterShell && dy > 4
              ? PALETTE.steelBright
              : dy < -4
                ? PALETTE.steelDeep
                : PALETTE.steelMid;
          setSafe(g, x, y, z, col, 'metallic_forged');
        } else {
          // Layered frost-white / ice-blue armadillo osteoderm armor plates
          let col;
          if (isBandSeam) {
            col = PALETTE.shellDeep;
          } else if (dy > 6) {
            col = bandLocal >= 5 ? PALETTE.shellCrest : PALETTE.shellWhite;
          } else if (dy > -2) {
            col = (bandIdx & 1) === 0 ? PALETTE.shellFrost : PALETTE.shellWhite;
          } else {
            col = bandLocal <= 2 ? PALETTE.shellDeep : PALETTE.shellBlue;
          }
          setSafe(g, x, y, z, col, undefined);
        }
      }
    }
  }

  // 4. Dual Faceted Glacial-Ice Armor-Piercing Impact Faces & Glowing Frost Core (X: 3..10 and X: 50..57)
  // 4a. Left (-X) Broad Hexagonal Ice-Crystal Battering Face (X: 4..10)
  for (let x = 4; x <= 10; x++) {
    const t = (10 - x) / 6; // 0 at steel collar, 1 at protruding crystal impact face
    const rY = 12.2 * (1 - t * 0.24);
    const rZ = 9.0 * (1 - t * 0.24);
    for (let y = headCy - 13; y <= headCy + 13; y++) {
      const dy = y - headCy;
      for (let z = CZ - 10; z <= CZ + 10; z++) {
        const dz = z - CZ;
        const hex = Math.max(Math.abs(dy) / rY, (Math.abs(dy) * 0.5 / rY) + (Math.abs(dz) * 0.866 / rZ));
        if (hex <= 1.0) {
          const isFacetRim = hex >= 0.78 || x <= 5;
          const col = x === 4
            ? PALETTE.iceEdge
            : isFacetRim
              ? PALETTE.iceLight
              : x >= 8
                ? PALETTE.iceDeep
                : PALETTE.iceMid;
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }
  // 4 protruding ice-crystal ram studs on the left battering face
  for (const [sy, sz] of [
    [headCy + 5, CZ + 4],
    [headCy + 5, CZ - 4],
    [headCy - 5, CZ + 4],
    [headCy - 5, CZ - 4],
  ]) {
    setBox(g, 3, sy - 1, sz - 1, 5, sy + 1, sz + 1, PALETTE.iceEdge, 'translucent_crystal');
  }

  // 4b. Right (+X) Tapered Glacial-Ice Armor-Crusher Wedge Face (X: 50..56)
  for (let x = 50; x <= 56; x++) {
    const t = (x - 50) / 6; // 0 at collar, 1 at sharp ice wedge ridge
    const rY = 12.0 * (1 - t * 0.12);
    const rZ = 8.6 * (1 - t * 0.78); // narrows cleanly into a vertical armor-splitting ice wedge
    for (let y = headCy - 13; y <= headCy + 13; y++) {
      const dy = y - headCy;
      for (let z = CZ - 9; z <= CZ + 9; z++) {
        const dz = z - CZ;
        if (Math.abs(dy) <= rY && Math.abs(dz) <= Math.max(1.2, rZ)) {
          if (Math.abs(dy) / rY + Math.abs(dz) / Math.max(1.5, rZ) > 1.55) continue;
          const col = x >= 55
            ? PALETTE.iceEdge
            : x >= 53
              ? PALETTE.iceLight
              : x <= 51
                ? PALETTE.iceDeep
                : PALETTE.iceMid;
          setSafe(g, x, y, z, col, 'translucent_crystal');
        }
      }
    }
  }

  // 5. Dorsal Frost-Crystal Spine Crest along top of Armadillo Shell (Y: 141..149)
  const crestSpikes = [
    [16, 147, 2],
    [23, 148, 3],
    [30, 149, 3],
    [37, 148, 3],
    [44, 147, 2],
  ];
  for (const [sx, topY, halfW] of crestSpikes) {
    for (let y = 140; y <= topY; y++) {
      const u = (y - 140) / Math.max(1, topY - 140);
      const r = Math.max(0.8, halfW * (1 - u * 0.72));
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dz) <= r) {
            const col = u > 0.72 ? PALETTE.iceEdge : u > 0.35 ? PALETTE.iceLight : PALETTE.iceMid;
            setSafe(g, sx + dx, y, CZ + dz, col, 'translucent_crystal');
          }
        }
      }
    }
  }

  // 6. Glowing Glacial-Cyan Frost Rune Core & Impact Seams (emissive_rune, even-aligned >= 2x2 for LOD0 & LOD1)
  // Left impact face glowing central frost heart (X: 4..7, Y: 124..127, Z: 18..20)
  setBox(g, 4, headCy - 2, CZ - 1, 7, headCy + 1, CZ + 1, PALETTE.frostGlowMid, 'emissive_rune');
  setBox(g, 4, headCy - 1, CZ - 1, 5, headCy, CZ, PALETTE.frostGlowCore, 'emissive_rune');
  // Right impact wedge glowing vertical frost core seam (X: 52..55, Y: 122..129, Z: 18..19)
  setBox(g, 52, headCy - 4, CZ - 1, 55, headCy + 3, CZ, PALETTE.frostGlowMid, 'emissive_rune');
  setBox(g, 54, headCy - 2, CZ - 1, 55, headCy + 1, CZ, PALETTE.frostGlowCore, 'emissive_rune');
  // Front shield-brow glowing frost-rune chevrons between the steel straps (Z: 28..30, even-aligned)
  setBox(g, CX - 2, headCy - 2, CZ + 9, CX + 1, headCy + 1, CZ + 11, PALETTE.frostGlowMid, 'emissive_rune');
  setBox(g, CX - 1, headCy - 1, CZ + 10, CX, headCy, CZ + 11, PALETTE.frostGlowCore, 'emissive_rune');
  // Dorsal base frost glow seam along top of shell
  if (!coarse) {
    setBox(g, CX - 4, 141, CZ - 1, CX + 3, 142, CZ, PALETTE.frostGlowDeep, 'emissive_rune');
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
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = buildShieldmaulVoxels(lod);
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
  id: 'c11_mhg_frostshell_armadillo_shieldmaul',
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
