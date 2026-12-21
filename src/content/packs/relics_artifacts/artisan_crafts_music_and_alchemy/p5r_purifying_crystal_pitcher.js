/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_purifying_crystal_pitcher.js
 * Phase 5 Wave P5A15 Craft - c8_art_purifying_crystal_pitcher (净水水晶执壶 / Purifying Crystal Pitcher).
 * High-precision hard-surface micro-voxel artisan silver-mounted faceted crystal ewer sculpted at
 * 1/100m (0.01m) grain: scalloped forged-silver footed calyx resting stably on y = 0 (`g.clear()`
 * recessed foot) with 8 chased silver clasp ribs embracing a 12-faceted ice-blue crystal vessel
 * (`translucent_crystal`), genuinely hollowed upper neck and mouth (`g.clear()`), solid micro-voxel
 * purified sky-blue liquid layers and a glowing faceted sapphire filter core inside the lower belly
 * (`emissive_rune` + `translucent_crystal`, zero fluid/cloth/vegetation features), high-arched forged-
 * silver scroll handle, and a graceful crane-neck pouring spout (`metallic_forged`), groundOffsetY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_art_purifying_crystal_pitcher';
export const id = entryId;

const VS = 1 / 100; // 0.01m per voxel
const DIM_X = 32;
const DIM_Y = 54;
const DIM_Z = 48;

const CX = 16;
const CZ = 24;

const SIZE_M = Object.freeze([0.25, 0.54, 0.43]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['artisan_craft', 'relic', 'crystal_pitcher', 'silver_ewer', 'portable']),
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
  category: 'relic',
  style: 'artisan_silver_crystal',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Forged & chased silver foot, filigree ribs, spout & scroll handle (metallic_forged)
  silverShadow: 0x5c6673,
  silverDark: 0x7d8a99,
  silverMid: 0xaab7c7,
  platinumTint: 0xc2cfe0,
  silverBright: 0xd8e2ed,
  silverGleam: 0xf2f7fc,

  // Faceted ice-blue crystal pitcher walls (translucent_crystal)
  crystalDeep: 0x4b86a8,
  crystalIce: 0x7ec0e0,
  crystalPale: 0xb5e2f5,
  crystalFrost: 0xdff5ff,

  // Solid micro-voxel purified sky-blue liquid interior layers (translucent_crystal)
  aquaDeep: 0x0e7490,
  aquaMid: 0x06b6d4,
  aquaSky: 0x38bdf8,
  aquaLight: 0x7dd3fc,
  aquaMeniscus: 0xbae6fd,

  // Glowing sapphire purifying filter core & collar jewels (emissive_rune / translucent_crystal)
  sapphireDeep: 0x1d4ed8,
  sapphireBright: 0x3b82f6,
  sapphireGlow: 0x60a5fa,
  coreWhite: 0xf0f9ff,

  // Subtle gold collar fillet accent beads
  goldAccent: 0xdfb85c,
});

// Lathe outer radius of the crystal pitcher body from y = 0..47
function pitcherRadius(y) {
  if (y <= 2) {
    // Flared forged-silver pedestal foot
    return 9.2 - y * 0.7;
  }
  if (y <= 6) {
    // Waisted silver stem rising into calyx cup
    const u = (y - 2) / 4;
    return 7.8 - Math.sin(u * Math.PI) * 1.4 + u * 1.2;
  }
  if (y <= 19) {
    // Broad crystal ovoid belly swelling to r = 12.0
    const u = (y - 6) / 13;
    return 9.0 + Math.sin(u * Math.PI * 0.5) * 3.1;
  }
  if (y <= 34) {
    // Sweeping shoulder narrowing to slender neck
    const u = (y - 19) / 15;
    const smooth = u * u * (3 - 2 * u);
    return 12.1 - smooth * 6.8;
  }
  if (y <= 42) {
    // Slender silver-collared crystal neck
    const u = (y - 34) / 8;
    return 5.3 + u * 0.5;
  }
  // Flared pouring lip collar (y = 43..47)
  const u = (y - 42) / 5;
  return 5.8 + Math.pow(u, 1.35) * 2.1;
}

// 12-faceted polygonal radius modulation for cut crystal prism look
function facetScale(ang) {
  const sector = Math.PI / 6; // 30 deg per facet (12 facets)
  const local = ((ang % sector) + sector) % sector - sector * 0.5;
  return 0.965 / Math.cos(local * 0.85);
}

function paintCurveTube(g, pts, rStart, rEnd, steps, colorFn, mat = 'metallic_forged') {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;
    const rad = rStart * (1 - u) + rEnd * u;
    const r = Math.ceil(rad);

    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > rad * rad) continue;
          const px = Math.round(x) + dx;
          const py = Math.round(y) + dy;
          const pz = Math.round(z) + dz;
          if (py >= 0 && g.inBounds(px, py, pz)) {
            const col = typeof colorFn === 'function' ? colorFn(px, py, pz, u, dx, dy, dz) : colorFn;
            g.set(px, py, pz, col, mat);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. SILVER PEDESTAL FOOT, FACETED CRYSTAL BODY, SOLID LIQUID & HOLLOW MOUTH (y = 0..47)
  // =========================================================================
  for (let y = 0; y <= 47; y += 1) {
    const baseR = pitcherRadius(y);
    const isSilverFoot = y <= 7;
    const isSilverWaistBand = y === 21 || y === 34 || y === 45 || y === 46 || y === 47;
    const rMax = Math.ceil(baseR * 1.15) + 2;

    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // Scalloped 8-lobe silver foot profile vs 12-faceted crystal body profile
        const shapeMod = isSilverFoot
          ? 1.0 + Math.cos(ang * 8) * 0.045
          : facetScale(ang);
        const bandBump = isSilverWaistBand ? 0.55 : 0;
        const rOuter = baseR * shapeMod + bandBump;
        if (r > rOuter) continue;

        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;

        // Recessed hollow underside of silver pedestal foot (y = 0..1) via g.clear()
        if (y <= 1 && r < 5.8) {
          g.clear(px, y, pz);
          continue;
        }

        const wallThick = y >= 35 ? 1.75 : 2.15;
        const rInner = Math.max(0, baseR * shapeMod - wallThick);

        // Upper hollow neck & open mouth above purified liquid level (y >= 23) carved via g.clear()
        if (y >= 23 && r < rInner) {
          g.clear(px, y, pz);
          continue;
        }

        const isOuterSurf = r >= rOuter - 1.25;
        // 8 vertical chased silver clasp ribs rising from the calyx up to the waist band (y = 7..22)
        const onSilverRib = !isSilverFoot && y >= 7 && y <= 22 && isOuterSurf && Math.abs(Math.cos(ang * 4)) > 0.94;
        // Sharp facet edge highlight lines on the 12-sided crystal body
        const sectorPos = Math.abs((((ang % (Math.PI / 6)) + Math.PI / 6) % (Math.PI / 6)) - Math.PI / 12);
        const isFacetRidge = sectorPos > (Math.PI / 12) * 0.72;

        if (isSilverFoot) {
          const isBead = (y === 2 || y === 6) && isOuterSurf && Math.abs(Math.sin(ang * 8)) > 0.7;
          const col = isBead
            ? PAL.goldAccent
            : (y === 0 ? PAL.silverShadow : (y === 3 || y === 7 ? PAL.silverGleam : (isOuterSurf ? PAL.silverBright : PAL.silverDark)));
          g.set(px, y, pz, col, 'metallic_forged');
        } else if (isSilverWaistBand && isOuterSurf) {
          // Chased silver bands at belly waist, neck collar, and flared lip
          const isJewel = (y === 34 || y === 46) && Math.abs(Math.cos(ang * 4)) > 0.96;
          if (isJewel) {
            g.set(px, y, pz, PAL.sapphireGlow, 'emissive_rune');
          } else {
            const col = y === 47
              ? PAL.silverGleam
              : (((dx + dz) & 2) === 0 ? PAL.silverBright : (y === 45 ? PAL.goldAccent : PAL.silverMid));
            g.set(px, y, pz, col, 'metallic_forged');
          }
        } else if (onSilverRib) {
          g.set(px, y, pz, ((y & 2) === 0 ? PAL.silverGleam : PAL.platinumTint), 'metallic_forged');
        } else if (y >= 8 && y <= 22 && r < rInner) {
          // Solid micro-voxel interior: glowing sapphire purifying filter core + pure sky-blue liquid layers
          const coreDist = Math.abs(dx) + Math.abs(dz) + Math.abs(y - 13) * 0.85;
          if (y >= 8 && y <= 17 && coreDist <= 4.4) {
            if (y === 8 || y === 9) {
              // Tiny silver lotus cradle anchoring the sapphire filter core to the pitcher floor
              g.set(px, y, pz, PAL.silverBright, 'metallic_forged');
            } else if (coreDist <= 1.8) {
              g.set(px, y, pz, PAL.coreWhite, 'emissive_rune');
            } else if (coreDist <= 3.0) {
              g.set(px, y, pz, PAL.sapphireGlow, 'emissive_rune');
            } else {
              g.set(px, y, pz, ((dx + y + dz) & 1) === 0 ? PAL.sapphireBright : PAL.sapphireDeep, 'translucent_crystal');
            }
          } else if (y === 22) {
            // Crisp sky-blue liquid meniscus highlight at y = 22
            const isRipple = Math.abs(r - 4.5) < 0.8 || Math.abs(r - 8.2) < 0.7;
            g.set(px, y, pz, isRipple ? PAL.aquaMeniscus : PAL.aquaLight, 'translucent_crystal');
          } else {
            // Layered translucent purified sky-blue liquid micro-voxels (depth-graded)
            const lCol = y >= 18
              ? PAL.aquaSky
              : (y >= 13 ? (((dx + y + dz) & 1) === 0 ? PAL.aquaMid : PAL.aquaSky) : PAL.aquaDeep);
            g.set(px, y, pz, lCol, 'translucent_crystal');
          }
        } else {
          // Faceted ice-blue crystal vessel walls (translucent_crystal)
          const cCol = isFacetRidge
            ? PAL.crystalFrost
            : (y >= 23 ? (((dx + y + dz) & 1) === 0 ? PAL.crystalPale : PAL.crystalIce) : (((dx + y) & 2) === 0 ? PAL.crystalIce : PAL.crystalDeep));
          g.set(px, y, pz, cCol, 'translucent_crystal');
        }
      }
    }
  }

  // =========================================================================
  // 2. GRACEFUL CRANE-NECK FORGED-SILVER POURING SPOUT (+Z, y = 24..48)
  // =========================================================================
  // Ornate silver spout collar boss on front upper belly (z = CZ + 10, y = 24..28)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx / 3.0, dy / 2.2) <= 1.0) {
        g.set(CX + dx, 26 + dy, CZ + 10, PAL.silverBright, 'metallic_forged');
        g.set(CX + dx, 26 + dy, CZ + 11, PAL.silverMid, 'metallic_forged');
      }
    }
  }

  // Sweeping S-curve crane-neck pouring spout arching up to pouring lip at (CX, 47, CZ + 20)
  const spoutPts = [
    [CX, 26, CZ + 10],
    [CX, 29, CZ + 15],
    [CX, 37, CZ + 17],
    [CX, 44, CZ + 18],
    [CX, 47, CZ + 21],
  ];
  paintCurveTube(
    g,
    spoutPts,
    2.4,
    1.55,
    42,
    (px, py, pz, u, dx, dy) => {
      if (u > 0.88) return PAL.silverGleam;
      if (dy >= 1) return PAL.silverBright;
      return ((px + py + pz) & 1) === 0 ? PAL.silverMid : PAL.silverDark;
    },
    'metallic_forged'
  );

  // Carve hollow pouring trough at the crane-beak tip via g.clear()
  g.clear(CX, 48, CZ + 20);
  g.clear(CX, 47, CZ + 20);
  g.clear(CX, 48, CZ + 21);

  // Slender decorative forged-silver tie-strut bracing spout cleanly to upper neck collar (y = 41)
  paintCurveTube(
    g,
    [[CX, 41, CZ + 5], [CX, 42, CZ + 11], [CX, 41, CZ + 17]],
    0.9,
    0.9,
    16,
    (px, py, pz, u) => (Math.abs(u - 0.5) < 0.14 ? PAL.goldAccent : PAL.silverBright),
    'metallic_forged'
  );

  // =========================================================================
  // 3. HIGH-ARCHED FORGED-SILVER SCROLL HANDLE (-Z, y = 17..51)
  // =========================================================================
  const handlePts = [
    [CX, 44, CZ - 6],
    [CX, 50, CZ - 10],
    [CX, 51, CZ - 15],
    [CX, 44, CZ - 19],
    [CX, 32, CZ - 19],
    [CX, 22, CZ - 16],
    [CX, 18, CZ - 11],
  ];
  paintCurveTube(
    g,
    handlePts,
    1.85,
    1.55,
    56,
    (px, py, pz, u, dx, dy) => {
      if (Math.abs(u - 0.28) < 0.05 || Math.abs(u - 0.72) < 0.04) return PAL.goldAccent;
      if (dy >= 1 || Math.abs(dx) === 0) return PAL.silverGleam;
      return ((py + pz) & 1) === 0 ? PAL.silverBright : PAL.silverDark;
    },
    'metallic_forged'
  );

  // Sculpted silver thumb-rest scroll volute crowning the upper handle arch (y = 51..53)
  g.set(CX, 52, CZ - 12, PAL.silverGleam, 'metallic_forged');
  g.set(CX, 52, CZ - 13, PAL.silverBright, 'metallic_forged');
  g.set(CX, 53, CZ - 12, PAL.sapphireGlow, 'emissive_rune');

  // Ensure crisp open finger loop between the scroll handle and the rear vessel wall via g.clear()
  for (let y = 24; y <= 41; y += 1) {
    const rBody = pitcherRadius(y) + 1.5;
    const zStart = Math.round(CZ - rBody - 1);
    const zEnd = CZ - 16;
    for (let z = zEnd; z <= zStart; z += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (g.inBounds(CX + dx, y, z)) g.clear(CX + dx, y, z);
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
  name: '净水水晶执壶',
  nameEn: 'Purifying Crystal Pitcher',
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
