/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_celadon_twin_lug_vase.js
 * Phase 5 Wave P5A12 Craft - c8_art_celadon_twin_lug_vase (青瓷双耳长颈瓶 / Celadon Twin-Lug Vase).
 * High-precision hard-surface micro-voxel artisan Longquan celadon porcelain gallery vase sculpted
 * at 1/100m (0.01m) grain: graceful powder-celadon and plum-celadon glazed ovoid belly with carved
 * lotus-petal relief ribs and Song-style ice-crackle glaze toning, exposed dark iron-clay foot ring
 * resting stably on y = 0 (`g.clear()` recessed base), slender flared neck with a genuinely hollowed
 * interior mouth (`g.clear()`), gilded porcelain lip rim and raised bowstring relief bands
 * (`forged_metal`), and symmetrical sculpted openwork twin celadon beast-scroll lugs with cleanly
 * pierced apertures (`g.clear()`), zero pedestal, groundOffsetY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_art_celadon_twin_lug_vase';
export const id = entryId;

const VS = 1 / 100; // 0.01m per voxel
const DIM_X = 38;
const DIM_Y = 58;
const DIM_Z = 34;

const CX = 19;
const CZ = 17;

const SIZE_M = Object.freeze([0.29, 0.56, 0.29]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['artisan_craft', 'relic', 'celadon_vase', 'longquan_porcelain', 'portable']),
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
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  dryShellOnly: true,
  fluidContainers: Object.freeze([
      Object.freeze({ id: 'vase_cavity', capacityLiters: 1.2, initialVolumeLiters: 0, initialFluidMass: 0 }),
    ]),
  category: 'relic',
  style: 'artisan_celadon_porcelain',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Exposed dark iron-clay stoneware foot ring (铁胎底足)
  ironClayDark: 0x362a24,
  ironClayMid: 0x524138,
  ironClayEdge: 0x6e594d,

  // Longquan celadon glaze spectrum (梅子青 -> 粉青 -> 玉质高光)
  celadonShadow: 0x3b635a,
  celadonPlum: 0x4f7f73,
  celadonDeep: 0x5f9487,
  celadonMid: 0x76ad9f,
  celadonPowder: 0x92c4b7,
  celadonLight: 0xb0d9ce,
  celadonJade: 0xcce8df,
  celadonSheen: 0xe3f4ee,

  // Song-style ice-crackle glaze network (金丝铁线冰裂纹)
  crackleIron: 0x435752,
  crackleGold: 0x9c8b63,
  cracklePale: 0xc2d6ce,

  // Recessed interior celadon shadow
  innerDeep: 0x26423c,
  innerMid: 0x385c54,

  // Gilded porcelain lip rim & bowstring relief rings (描金弦纹, forged_metal)
  goldDark: 0x8a6523,
  goldMid: 0xc79838,
  goldBright: 0xefd075,
});

// Smooth lathe outer radius profile for Longquan long-neck twin-lug vase (y = 0..55)
function vaseOuterRadius(y) {
  if (y <= 3) {
    // Slightly splayed iron-clay foot ring
    return 8.6 - y * 0.25;
  }
  if (y <= 18) {
    // Graceful swelling lower-to-mid ovoid belly
    const u = (y - 3) / 15;
    return 7.85 + Math.sin(u * Math.PI * 0.5) * 6.55;
  }
  if (y <= 31) {
    // Taut curving upper shoulder narrowing into the neck
    const u = (y - 18) / 13;
    const smooth = u * u * (3 - 2 * u);
    return 14.4 - smooth * 8.1;
  }
  if (y <= 46) {
    // Slender waisted tall neck
    const u = (y - 31) / 15;
    return 6.3 - Math.sin(u * Math.PI * 0.65) * 0.45 + u * 0.55;
  }
  // Gently flaring trumpet mouth lip (y = 47..55)
  const u = (y - 46) / 9;
  return 6.4 + Math.pow(u, 1.45) * 2.75;
}

// Deterministic polygonal ice-crackle line detector for Longquan glaze
function isIceCrackle(dx, y, dz) {
  const ang = Math.atan2(dz, dx);
  const w1 = Math.sin(ang * 5.0 + y * 0.27);
  const w2 = Math.cos(ang * 3.0 - y * 0.21 + 1.1);
  const w3 = Math.sin(ang * 7.0 - y * 0.14 - 0.6);
  return Math.abs(w1 + w2 * 0.5) < 0.095 || Math.abs(w2 - w3 * 0.45) < 0.075;
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);
  _w7CraftPaint(g, 'glaze');

  // =========================================================================
  // 1. LATHE-SCULPTED LONGQUAN CELADON BODY, IRON-CLAY FOOT & HOLLOW INTERIOR (y = 0..55)
  // =========================================================================
  for (let y = 0; y <= 55; y += 1) {
    const baseR = vaseOuterRadius(y);
    // Raised gilded bowstring relief rings at belly shoulder (y=26..27) and mid-neck (y=39..40)
    const isGoldBand = y === 26 || y === 39;
    const isGoldLip = y >= 54;
    const isSubtleRib = y === 25 || y === 27 || y === 38 || y === 40 || y === 51;
    const rMax = Math.ceil(baseR) + 2;

    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // Subtle carved lotus-petal relief flutes on lower belly (y = 6..15)
        let petalBump = 0;
        if (y >= 6 && y <= 15) {
          const env = Math.sin(((y - 6) / 9) * Math.PI);
          petalBump = Math.max(0, Math.cos(ang * 12)) * 0.48 * env;
        }
        const bandBump = isGoldBand ? 0.55 : (isSubtleRib ? 0.25 : 0);
        const rOuter = baseR + petalBump + bandBump;
        if (r > rOuter) continue;

        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;

        // Recessed hollow foot base underneath (y = 0..2, r < 6.0) via g.clear()
        if (y <= 2 && r < 6.0) {
          g.clear(px, y, pz);
          continue;
        }
        // Genuine hollow interior cavity from y = 9 up through open mouth at y = 55 via g.clear()
        const wallThick = y >= 47 ? 1.85 : (y >= 31 ? 2.15 : 2.5);
        const rInner = Math.max(0, baseR - wallThick);
        if (y >= 9 && r < rInner) {
          g.clear(px, y, pz);
          continue;
        }

        const isOuterSurf = r >= rOuter - 1.15;
        const isInnerSurf = y >= 9 && r <= rInner + 1.15;

        if (y <= 3) {
          // Exposed dark iron-clay foot ring (铁胎底足)
          const fCol = y === 0
            ? PAL.ironClayDark
            : (y === 3 && isOuterSurf ? PAL.ironClayEdge : (((dx + dz) & 1) === 0 ? PAL.ironClayMid : PAL.ironClayDark));
          g.set(px, y, pz, fCol, 'stone');
        } else if (isGoldLip) {
          // Gilded porcelain mouth lip rim (金釉口沿)
          const col = (y === 55 && r > rInner + 0.6)
            ? PAL.goldBright
            : (isOuterSurf ? PAL.goldMid : PAL.goldDark);
          g.set(px, y, pz, col, 'brass');
        } else if (isGoldBand && isOuterSurf) {
          // Raised gilded bowstring relief rings (描金弦纹)
          const col = ((dx + dz) & 2) === 0 ? PAL.goldBright : PAL.goldMid;
          g.set(px, y, pz, col, 'brass');
        } else if (isInnerSurf && !isOuterSurf) {
          // Glazed interior mouth & neck wall darkening smoothly with depth
          const iCol = y >= 48
            ? PAL.celadonMid
            : (y >= 38 ? PAL.celadonShadow : (y >= 26 ? PAL.innerMid : PAL.innerDeep));
          g.set(px, y, pz, iCol, 'glaze');
        } else if (isOuterSurf) {
          // Layered Longquan powder-celadon & plum-celadon glaze with ice-crackle & jade sheen
          const sheenDir = Math.cos(ang - 0.65); // soft specular highlight along front-right curve
          const crackle = y >= 7 && y <= 52 && isIceCrackle(dx, y, dz);

          if (crackle) {
            const cCol = ((dx + y + dz) % 3 === 0)
              ? PAL.crackleGold
              : (y > 28 ? PAL.cracklePale : PAL.crackleIron);
            g.set(px, y, pz, cCol, 'glaze');
          } else if (petalBump > 0.28) {
            // Thickened translucent glaze highlights on lotus-petal crests
            g.set(px, y, pz, sheenDir > 0.2 ? PAL.celadonJade : PAL.celadonLight, 'glaze');
          } else if (isSubtleRib) {
            g.set(px, y, pz, PAL.celadonJade, 'glaze');
          } else if (sheenDir > 0.72 && y >= 12 && y <= 50) {
            g.set(px, y, pz, sheenDir > 0.88 ? PAL.celadonSheen : PAL.celadonJade, 'glaze');
          } else if (y <= 7) {
            // Thick pooled plum-green celadon glaze near the foot line
            g.set(px, y, pz, ((dx + dz) & 1) === 0 ? PAL.celadonPlum : PAL.celadonShadow, 'glaze');
          } else if (y >= 32) {
            // Lighter powder-celadon glaze along slender upper neck
            const col = sheenDir > 0.15
              ? PAL.celadonLight
              : (((dx + y + dz) & 1) === 0 ? PAL.celadonPowder : PAL.celadonMid);
            g.set(px, y, pz, col, 'glaze');
          } else {
            // Main ovoid belly gradient from plum-celadon to powder-celadon
            const col = sheenDir > 0.25
              ? PAL.celadonPowder
              : (sheenDir < -0.35 ? PAL.celadonPlum : (((dx + y) & 1) === 0 ? PAL.celadonMid : PAL.celadonDeep));
            g.set(px, y, pz, col, 'glaze');
          }
        } else {
          // Solid porcelain core wall
          g.set(px, y, pz, PAL.celadonDeep, 1);
        }
      }
    }
  }

  // =========================================================================
  // 2. SYMMETRICAL OPENWORK SCULPTED CELADON TWIN LUGS / BEAST-SCROLL EARS (y = 28..47)
  // =========================================================================
  // Graceful C-scroll dragon/phoenix-head tubular handles on both left (-X) and right (+X) sides
  for (const side of [-1, 1]) {
    // Sweep curved C-scroll lug spine from upper shoulder (y=29) out to x=CX+side*14.5 and into neck (y=46)
    const lugSteps = 44;
    for (let s = 0; s <= lugSteps; s += 1) {
      const u = s / lugSteps; // 0 = lower shoulder attachment, 1 = upper neck beast-head clasp
      const y = 29.0 + u * 17.5;
      // Graceful outward S/C scroll arch leaving a generous open aperture against the neck
      const archOut = Math.sin(u * Math.PI) * 5.8 + (u > 0.72 ? Math.sin((u - 0.72) * Math.PI * 3.2) * 1.4 : 0);
      const xBase = vaseOuterRadius(y) - 0.5;
      const xCenter = CX + side * (xBase + archOut);

      // Rectangular-beveled celadon scroll cross-section (thicker at beast-head crest near u=0.82)
      const isCrest = u > 0.72 && u < 0.92;
      const isGiltCollar = Math.abs(u - 0.5) < 0.045 || Math.abs(u - 0.14) < 0.04;
      const radX = isCrest ? 2.2 : 1.7;
      const radZ = isCrest ? 2.6 : 2.1;

      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          for (let dy = -1; dy <= 1; dy += 1) {
            const d = (dx * dx) / (radX * radX) + (dz * dz) / (radZ * radZ) + (dy * dy) / 2.2;
            if (d > 1.0) continue;
            const px = Math.round(xCenter) + dx;
            const py = Math.round(y) + dy;
            const pz = CZ + dz;
            if (!g.inBounds(px, py, pz)) continue;

            if (isGiltCollar) {
              g.set(px, py, pz, Math.abs(dz) <= 1 ? PAL.goldBright : PAL.goldMid, 'brass');
            } else if (isCrest && Math.abs(dz) === 2 && dy === 0) {
              // Subtle gilded beast-eye stud on each sculpted lug crest
              g.set(px, py, pz, PAL.goldBright, 'brass');
            } else {
              const isEdge = d > 0.58;
              const col = isEdge
                ? (dy >= 0 ? PAL.celadonJade : PAL.celadonPowder)
                : PAL.celadonMid;
              g.set(px, py, pz, col, 'glaze');
            }
          }
        }
      }
    }

    // Explicitly carve crisp pierced ear apertures via g.clear() between neck wall and lug arch (y = 33..43)
    for (let y = 33; y <= 43; y += 1) {
      const u = (y - 29) / 17.5;
      const rNeck = vaseOuterRadius(y);
      const archOut = Math.sin(u * Math.PI) * 5.8;
      const xStart = Math.round(CX + side * (rNeck + 1.2));
      const xEnd = Math.round(CX + side * (rNeck + archOut - 2.1));
      const xLo = Math.min(xStart, xEnd);
      const xHi = Math.max(xStart, xEnd);
      if (xHi >= xLo) {
        for (let x = xLo; x <= xHi; x += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            if (g.inBounds(x, y, CZ + dz)) {
              g.clear(x, y, CZ + dz);
            }
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '青瓷双耳长颈瓶',
  nameEn: 'Celadon Twin-Lug Vase',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'glaze') {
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
