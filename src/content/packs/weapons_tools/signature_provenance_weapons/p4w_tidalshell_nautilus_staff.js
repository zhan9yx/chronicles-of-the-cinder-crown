/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_tidalshell_nautilus_staff.js
 * Phase 4 Part B Craft - c9_wpn_tidalshell_nautilus_staff (潮汐海螺杖 / Tidalshell Nautilus Staff).
 * High-precision portable provenance maritime priest staff sculpted at 1/64m (0.015625m) grain for
 * 1.75m human scale (~1.52m tall): logarithmic chambered mother-of-pearl nautilus shell crown with
 * terracotta tiger-flame stripes, glowing aquamarine tidal pearl nestled in the shell aperture
 * (`glass` + `emissive_rune`), branching red-coral sprigs (`stone`) rooted to both shell flanks
 * and coiling down the upper drift-ironwood shaft (`timber`), verdigris-bronze wave collars (`brass`),
 * sea-teal leather cord-bound grip (`fur`), and grounded sea-brass anti-slip reef ferrule (minY = 0,
 * groundOffsetY = 0, zero pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_tidalshell_nautilus_staff';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 36;
const DIM_Y = 100;
const DIM_Z = 20;

const CX = 18;
const CZ = 10;

const SIZE_M = Object.freeze([0.4218, 1.5156, 0.1406]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'staff', 'maritime', 'shell_inlay', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'staff',
  style: 'provenance_maritime',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '潮汐海螺杖',
  nameEn: 'Tidalshell Nautilus Staff',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Iridescent mother-of-pearl nautilus shell & terracotta tiger-flame bands
  nacreWhite: 0xfff8f2,
  nacreCream: 0xf2dfd3,
  nacreBlush: 0xe3bfa8,
  flameMid: 0xd47a55,
  flameDeep: 0x8c4e38,

  // Verdigris-bronze wave collars & aperture claw (metallic_forged)
  verdigrisLight: 0x68c4b4,
  verdigrisMid: 0x46968a,
  verdigrisDark: 0x295e57,

  // Sea-brass anti-slip reef ferrule & trim (metallic_forged)
  brassBright: 0xe8c15a,
  brassMid: 0xc49737,
  brassDeep: 0x7d5d1d,

  // Branching pelagic red coral sprigs & coiling vine
  coralBright: 0xf05d54,
  coralMid: 0xc93b32,
  coralDeep: 0x8a221c,

  // Weathered drift-ironwood shaft
  ironwoodLight: 0x7a5942,
  ironwoodMid: 0x593f2d,
  ironwoodDeep: 0x38261a,

  // Sea-teal mariner leather grip & tarred cord
  gripLight: 0x3d6875,
  gripMid: 0x2b4b54,
  cordDark: 0x192c33,

  // Luminous aquamarine tidal pearl (translucent_crystal + emissive_rune)
  pearlDeep: 0x1b998b,
  pearlMid: 0x4ee0cf,
  pearlGlow: 0xa8fff4,
});

function paintEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, mat = 1) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  const isFn = typeof colorOrFn === 'function';
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const nz = (z - cz) / rz;
        if (nx * nx + ny * ny + nz * nz <= 1.0) {
          const col = isFn ? colorOrFn(x, y, z) : colorOrFn;
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
}

function sweepBranch(g, pts, rStart, rEnd, colorOrFn, mat = 1, steps = 28) {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;
    const r = rStart * (1 - u) + rEnd * u;
    paintEllipsoid(g, x, y, z, r, r, r, colorOrFn, mat);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  _w7CraftPaint(g, 'scale');

  // =========================================================================
  // 1. GROUNDED SEA-BRASS ANTI-SLIP REEF FERRULE (y = 0..7, minY = 0)
  // =========================================================================
  const ferruleR = [1.8, 2.3, 2.7, 2.9, 2.6, 2.4, 2.6, 2.3];
  for (let y = 0; y <= 7; y += 1) {
    const r = ferruleR[y];
    const r2 = r * r;
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        if (y === 3 || y === 6) {
          g.set(CX + dx, y, CZ + dz, d2 > r2 * 0.55 ? PAL.verdigrisLight : PAL.verdigrisDark, 'brass');
        } else {
          const col = y === 0 ? PAL.brassDeep : (d2 > r2 * 0.55 ? PAL.brassBright : PAL.brassMid);
          g.set(CX + dx, y, CZ + dz, col, 'brass');
        }
      }
    }
  }

  // =========================================================================
  // 2. DRIFT-IRONWOOD SHAFT, SEA-TEAL GRIP & VERDIGRIS WAVE COLLARS (y = 8..72)
  // =========================================================================
  for (let y = 8; y <= 72; y += 1) {
    const isGrip = y >= 25 && y <= 46;
    const isWaveCollar = (y >= 23 && y <= 24) || (y >= 47 && y <= 48) || (y >= 64 && y <= 66);
    const isCrownCup = y >= 67 && y <= 72;
    let r = 2.25;
    if (isGrip) r = 2.65;
    if (isWaveCollar) r = 3.0;
    if (isCrownCup) r = 2.8 + ((y - 67) / 5) * 1.9;
    const r2 = r * r;

    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;

        if (isWaveCollar || isCrownCup) {
          const waveCrest = ((Math.abs(dx) + Math.abs(dz) + y) % 3 === 0);
          if (y === 65 || y === 70) {
            g.set(CX + dx, y, CZ + dz, waveCrest ? PAL.brassBright : PAL.brassMid, 'brass');
          } else {
            const col = waveCrest ? PAL.verdigrisLight : (d2 > r2 * 0.55 ? PAL.verdigrisMid : PAL.verdigrisDark);
            g.set(CX + dx, y, CZ + dz, col, 'brass');
          }
          continue;
        }

        if (isGrip) {
          const cordA = (y + dx + dz + 16) % 5 === 0;
          const cordB = (y - dx + dz + 16) % 5 === 0;
          if (cordA || cordB) {
            g.set(CX + dx, y, CZ + dz, PAL.cordDark, 'fur');
          } else {
            const col = ((y + dx) & 1) === 0 ? PAL.gripLight : PAL.gripMid;
            g.set(CX + dx, y, CZ + dz, col, 'fur');
          }
          continue;
        }

        // Weathered drift-ironwood grain
        const ridge = ((dx * 2 + dz + Math.floor(y / 3)) % 4 === 0);
        const col = ridge ? PAL.ironwoodDeep : ((dx + dz) >= 0 ? PAL.ironwoodLight : PAL.ironwoodMid);
        g.set(CX + dx, y, CZ + dz, col, 'timber');
      }
    }
  }

  // =========================================================================
  // 3. SPIRALING RED-CORAL VINE COILING UP UPPER SHAFT (y = 49..69)
  // =========================================================================
  const vinePts = [];
  for (let s = 0; s <= 14; s += 1) {
    const u = s / 14;
    const ang = u * Math.PI * 2.5;
    vinePts.push([
      CX + Math.cos(ang) * 2.7,
      49 + u * 20,
      CZ + Math.sin(ang) * 2.7,
    ]);
  }
  sweepBranch(
    g,
    vinePts,
    1.15,
    1.35,
    (x, y, z) => (((x + y + z) % 3 === 0) ? PAL.coralBright : ((y & 1) === 0 ? PAL.coralMid : PAL.coralDeep)),
    'stone',
    36
  );

  // =========================================================================
  // 4. LOGARITHMIC CHAMBERED MOTHER-OF-PEARL NAUTILUS CROWN (NY = 82, y = 70..94)
  // =========================================================================
  const NY = 82;
  const whorlPts = [];
  const whorlSteps = 32;
  for (let s = 0; s <= whorlSteps; s += 1) {
    const u = s / whorlSteps;
    const theta = u * Math.PI * 2.35;
    const rad = 8.8 * (1 - u * 0.78);
    whorlPts.push([
      CX - Math.cos(theta) * rad,
      NY + Math.sin(theta) * rad,
      CZ,
    ]);
  }

  for (let i = 1; i < whorlPts.length; i += 1) {
    const t = i / whorlPts.length;
    const rTubeXY = 4.3 * (1 - t * 0.56);
    const rTubeZ = 3.8 * (1 - t * 0.52);
    const isFlameBand = (i % 3 === 0);
    const mx = (whorlPts[i - 1][0] + whorlPts[i][0]) * 0.5;
    const my = (whorlPts[i - 1][1] + whorlPts[i][1]) * 0.5;
    paintEllipsoid(
      g,
      mx,
      my,
      CZ,
      rTubeXY,
      rTubeXY,
      rTubeZ,
      (x, y, z) => {
        if (isFlameBand) {
          return ((Math.abs(z - CZ) >= 2) ? PAL.flameDeep : PAL.flameMid);
        }
        return ((x + y) & 1) === 0 ? PAL.nacreWhite : (Math.abs(z - CZ) >= 2 ? PAL.nacreBlush : PAL.nacreCream);
      },
      isFlameBand ? 'glaze' : 'scale'
    );
  }

  // Solid iridescent mother-of-pearl inner core & dark umbilical eye
  paintEllipsoid(
    g,
    CX,
    NY,
    CZ,
    5.4,
    5.4,
    3.2,
    (x, y, z) => (Math.hypot(x - CX, y - NY) < 1.8 ? PAL.flameDeep : (((x + y) & 1) === 0 ? PAL.nacreWhite : PAL.nacreCream)),
    'glaze'
  );

  // Verdigris-bronze wave collar cradling the lower nautilus shell
  paintEllipsoid(
    g,
    CX,
    73.5,
    CZ,
    5.2,
    2.4,
    3.8,
    (x, y) => ((x + y) % 3 === 0 ? PAL.brassBright : ((x & 1) === 0 ? PAL.verdigrisLight : PAL.verdigrisMid)),
    'brass'
  );

  // Luminous aquamarine tidal sea-pearl nestled in the nautilus aperture (+X, +Z)
  paintEllipsoid(
    g,
    CX + 3.8,
    NY - 1.2,
    CZ + 1.4,
    3.1,
    3.3,
    2.8,
    (x, y, z) => {
      const d = Math.hypot(x - (CX + 3.8), y - (NY - 1.2), z - (CZ + 1.4));
      if (d < 1.6) return PAL.pearlGlow;
      return d < 2.4 ? PAL.pearlMid : PAL.pearlDeep;
    },
    'glass'
  );
  // Glowing inner tidal core (emissive_rune)
  g.box(CX + 3, NY - 2, CZ + 1, CX + 4, NY - 1, CZ + 2, PAL.pearlGlow, 'emissive_rune');
  // Verdigris-bronze clasp holding the tidal pearl lip
  g.box(CX + 2, NY - 5, CZ - 1, CX + 6, NY - 4, CZ + 2, PAL.verdigrisLight, 'brass');

  // =========================================================================
  // 5. BRANCHING RED-CORAL ANTLERS ROOTED TO NAUTILUS FLANKS (ZERO FLOATING)
  // =========================================================================
  const coralColor = (x, y, z) => {
    if (y >= 91) return PAL.coralBright;
    return ((x + y + z) % 3 === 0) ? PAL.coralBright : ((y & 1) === 0 ? PAL.coralMid : PAL.coralDeep);
  };
  // Left coral branch + secondary tine
  sweepBranch(
    g,
    [
      [CX - 7.5, NY - 1.5, CZ],
      [CX - 11.5, NY + 4.5, CZ + 1.5],
      [CX - 13.0, NY + 11.0, CZ + 0.5],
    ],
    1.7,
    0.85,
    coralColor,
    'stone',
    26
  );
  sweepBranch(
    g,
    [
      [CX - 10.5, NY + 3.5, CZ + 1.0],
      [CX - 12.5, NY + 7.0, CZ - 2.0],
    ],
    1.2,
    0.75,
    coralColor,
    'stone',
    14
  );

  // Right coral branch + upper crown tine
  sweepBranch(
    g,
    [
      [CX + 6.5, NY + 2.5, CZ],
      [CX + 11.0, NY + 8.5, CZ - 1.5],
      [CX + 12.5, NY + 13.5, CZ],
    ],
    1.6,
    0.85,
    coralColor,
    'stone',
    26
  );
  sweepBranch(
    g,
    [
      [CX + 9.5, NY + 6.5, CZ - 1.0],
      [CX + 11.5, NY + 9.5, CZ + 2.0],
    ],
    1.15,
    0.75,
    coralColor,
    'stone',
    14
  );

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  return finish(resolvedId, g, ctx, { atomicSpec, furnishingMeta, groundOffsetY: 0 });
}

export default spec;

function _w7CraftPaint(g, defaultPreset = 'scale') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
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
