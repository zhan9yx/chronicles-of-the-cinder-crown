/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_nautical_brass_sextant.js
 * Phase 5 Wave P5A14 Craft - c8_art_nautical_brass_sextant (航海黄铜六分仪 / Nautical Brass Sextant).
 * High-precision hard-surface micro-voxel artisan maritime sextant sculpted at 1/120m (0.00833m)
 * grain: upright openwork 60-degree forged-brass A-frame with genuinely pierced triangular lattice
 * bays (`g.clear()`), inlaid silver graduated degree arc limb, pivoting brass index vernier arm
 * with micrometer drum and viewing aperture, miniature stepped monocular brass telescope with coated
 * objective lens (`g.clear()` hood + `translucent_crystal` + `emissive_rune` optical glint), index
 * and horizon mirrors with 3 colored solar shade filter lenses (ruby, emerald, amber), and a turned
 * walnut wood handle & triple brass leveling feet resting stably on y = 0, groundOffsetY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_art_nautical_brass_sextant';
export const id = entryId;

const VS = 1 / 120; // 0.008333m per voxel
const DIM_X = 56;
const DIM_Y = 54;
const DIM_Z = 34;

const CX = 28;
const CZ = 16;

const SIZE_M = Object.freeze([0.3666, 0.4167, 0.15]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['artisan_craft', 'relic', 'nautical_sextant', 'brass_instrument', 'portable']),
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
  style: 'artisan_nautical_optics',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Polished & aged forged brass frame, limb & telescope barrel (metallic_forged)
  brassDark: 0x5c4119,
  bronzeMid: 0x7d5320,
  brassMid: 0x9e7129,
  brassGold: 0xc99638,
  brassBright: 0xedd072,

  // Inlaid silver graduated arc scale & etched vernier ticks (metallic_forged)
  silverDark: 0x7a8591,
  silverMid: 0xbcc7d4,
  silverBright: 0xeaf1f7,
  tickInk: 0x1d232b,

  // Turned walnut handle & dark ebony optical eyepiece
  walnutDeep: 0x382012,
  walnutMid: 0x5c361e,
  walnutLight: 0x824f2c,
  ebonyGrip: 0x1b1a1f,

  // Coated telescope lens, mirrors & 3 colored solar shade filters
  lensDeep: 0x0c4a6e,
  lensCyan: 0x38bdf8,
  glintWhite: 0xf8fafc,
  mirrorIce: 0xcfe8f7,
  filterRuby: 0xdc2626,
  filterRubyGlow: 0xf87171,
  filterEmerald: 0x10b981,
  filterAmber: 0xf59e0b,
});

function paintTube(g, p0, p1, rad, colorFn, mat = 'metallic_forged') {
  const dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const steps = Math.max(10, Math.ceil(dist * 2.2));
  const r = Math.ceil(rad);
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const fx = p0[0] + (p1[0] - p0[0]) * u;
    const fy = p0[1] + (p1[1] - p0[1]) * u;
    const fz = p0[2] + (p1[2] - p0[2]) * u;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > rad * rad) continue;
          const px = Math.round(fx) + dx;
          const py = Math.round(fy) + dy;
          const pz = Math.round(fz) + dz;
          if (py >= 0 && g.inBounds(px, py, pz)) {
            const col = typeof colorFn === 'function' ? colorFn(px, py, pz, u) : colorFn;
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

  const PX = CX;
  const PY = 45; // Top index-mirror pivot apex
  const PZ = CZ;
  const HALF_SPAN = (34 * Math.PI) / 180; // 68 deg total brass sector arc

  // =========================================================================
  // 1. OPENWORK 60-DEGREE SECTOR FORGED-BRASS A-FRAME & SILVER GRADUATED ARC
  // =========================================================================
  for (let y = 5; y <= 49; y += 1) {
    for (let x = 4; x <= DIM_X - 5; x += 1) {
      const dx = x - PX;
      const dy = PY - y; // positive downward from apex
      const r = Math.hypot(dx, dy);
      if (r > 38.5) continue;

      // Angle measured from straight down (-Y): -HALF_SPAN (left) .. +HALF_SPAN (right)
      const ang = Math.atan2(dx, dy);
      const absAng = Math.abs(ang);

      // Apex pivot boss circle (r <= 5.2)
      const inPivotBoss = r <= 5.2;
      // Lower graduated limb arc (r = 32.0..38.0 within sector)
      const inArcLimb = r >= 32.0 && r <= 38.0 && absAng <= HALF_SPAN;
      // Left & right outer sector legs
      const inOuterLegs = r >= 4.5 && r <= 38.0 && absAng >= HALF_SPAN - 0.115 && absAng <= HALF_SPAN + 0.02;
      // Central vertical bracing strut & two curved intermediate ribs (creating pierced triangular bays)
      const inCenterStrut = r >= 5.0 && r <= 33.0 && Math.abs(dx) <= 1.25;
      const inMidRib1 = r >= 15.0 && r <= 17.4 && absAng <= HALF_SPAN;
      const inMidRib2 = r >= 23.6 && r <= 25.8 && absAng <= HALF_SPAN;

      if (!inPivotBoss && !inArcLimb && !inOuterLegs && !inCenterStrut && !inMidRib1 && !inMidRib2) {
        // Ensure all triangular openwork frame bays remain crisply pierced
        for (let dz = -2; dz <= 2; dz += 1) {
          if (g.inBounds(x, y, PZ + dz)) g.clear(x, y, PZ + dz);
        }
        continue;
      }

      for (let dz = -1; dz <= 1; dz += 1) {
        const pz = PZ + dz;
        if (!g.inBounds(x, y, pz)) continue;

        if (inArcLimb && dz === 1 && r >= 33.4 && r <= 36.8 && absAng <= HALF_SPAN - 0.04) {
          // Fine inlaid silver graduated degree arc scale on front face (+Z)
          const degTick = Math.round((ang / HALF_SPAN) * 30);
          const isMajorTick = (degTick % 5 === 0) && r <= 35.8;
          const isMinorTick = (degTick % 2 === 0) && r <= 34.8;
          const col = isMajorTick
            ? PAL.tickInk
            : (isMinorTick ? PAL.silverDark : (r > 35.6 ? PAL.silverBright : PAL.silverMid));
          g.set(x, y, pz, col, 'metallic_forged');
        } else if (inPivotBoss) {
          const col = r < 2.2
            ? PAL.brassBright
            : (dz === 1 ? PAL.brassGold : (r > 4.2 ? PAL.brassDark : PAL.brassMid));
          g.set(x, y, pz, col, 'metallic_forged');
        } else if (inArcLimb) {
          const isEdge = r < 32.9 || r > 37.1;
          const col = isEdge ? PAL.brassBright : (dz === 1 ? PAL.brassGold : PAL.bronzeMid);
          g.set(x, y, pz, col, 'metallic_forged');
        } else {
          // Openwork forged brass A-frame ribs & legs
          const col = dz === 1
            ? PAL.brassGold
            : (dz === 0 ? PAL.brassMid : PAL.brassDark);
          g.set(x, y, pz, col, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 2. THREE GROUNDED BRASS LEVELING FEET & REAR TURNED WALNUT HANDLE (y = 0..22)
  // =========================================================================
  // Left & right knurled brass leveling feet anchoring the lower arc corners firmly onto y = 0
  for (const side of [-1, 1]) {
    const fx = Math.round(PX + side * Math.sin(HALF_SPAN - 0.04) * 35.0);
    const arcY = Math.round(PY - Math.cos(HALF_SPAN - 0.04) * 35.0); // ~14
    // Vertical brass leg post descending cleanly to y = 0
    for (let y = 0; y <= arcY; y += 1) {
      const rFoot = y <= 1 ? 2.8 : (y <= 3 ? 2.1 : 1.5);
      const r = Math.ceil(rFoot);
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.hypot(dx, dz) > rFoot) continue;
          const px = fx + dx;
          const pz = PZ + dz;
          if (g.inBounds(px, y, pz)) {
            const col = y === 0
              ? PAL.brassDark
              : (y === 2 || y === 5 ? PAL.brassBright : PAL.brassGold);
            g.set(px, y, pz, col, 'metallic_forged');
          }
        }
      }
    }
  }

  // Turned walnut wood maritime handle mounted behind the frame (z = PZ - 9..-2) with grounded brass foot
  // Upper & lower forged-brass handle brackets connecting handle cleanly to the rear of the A-frame
  g.box(PX - 2, 23, PZ - 7, PX + 2, 25, PZ - 1, PAL.brassMid, 'metallic_forged');
  g.box(PX - 2, 10, PZ - 7, PX + 2, 12, PZ - 1, PAL.brassMid, 'metallic_forged');

  // Turned walnut cylindrical grip with ergonomic waist & grounded brass pommel base at y = 0
  for (let y = 0; y <= 26; y += 1) {
    const u = y / 26;
    const isBrassCap = y <= 3 || y >= 24;
    const rGrip = y <= 1 ? 3.2 : (isBrassCap ? 2.6 : 2.5 + Math.sin(u * Math.PI) * 1.1);
    const r = Math.ceil(rGrip);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rGrip) continue;
        const px = PX + dx;
        const pz = PZ - 7 + dz;
        if (!g.inBounds(px, y, pz)) continue;
        if (isBrassCap) {
          g.set(px, y, pz, y === 2 || y === 25 ? PAL.brassBright : PAL.brassGold, 'metallic_forged');
        } else {
          const grain = ((y + Math.round(Math.atan2(dz, dx) * 3)) & 1) === 0;
          const col = d > rGrip - 0.9 ? (grain ? PAL.walnutLight : PAL.walnutMid) : PAL.walnutDeep;
          g.set(px, y, pz, col, 1);
        }
      }
    }
  }

  // =========================================================================
  // 3. PIVOTING INDEX VERNIER ARM, READING WINDOW & MICROMETER DRUM (ang = +14 deg)
  // =========================================================================
  const armAng = (14 * Math.PI) / 180;
  const armDx = Math.sin(armAng);
  const armDy = -Math.cos(armAng);
  const perpX = Math.cos(armAng);
  const perpY = Math.sin(armAng);

  for (let s = 0; s <= 40; s += 0.5) {
    const ax = PX + armDx * s;
    const ay = PY + armDy * s;
    // Narrow pointer shaft tapering slightly, flaring into vernier reading shoe at s = 31..40
    const isShoe = s >= 31 && s <= 39.5;
    const halfW = isShoe ? 3.6 : (1.9 - (s / 40) * 0.4);

    for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 0.5) {
      if (Math.abs(w) > halfW) continue;
      const px = Math.round(ax + perpX * w);
      const py = Math.round(ay + perpY * w);
      if (py < 2 || !g.inBounds(px, py, PZ + 2)) continue;

      // Open vernier reading window aperture carved cleanly via g.clear() at s = 33..36.5
      if (isShoe && s >= 33.2 && s <= 36.4 && Math.abs(w) <= 1.6) {
        g.clear(px, py, PZ + 2);
        g.clear(px, py, PZ + 3);
        continue;
      }
      const isBevel = Math.abs(w) >= halfW - 0.7;
      g.set(px, py, PZ + 2, isBevel ? PAL.brassBright : PAL.brassGold, 'metallic_forged');
      if (isShoe && Math.abs(w) <= 2.4 && s >= 36.5) {
        g.set(px, py, PZ + 3, PAL.brassMid, 'metallic_forged');
      }
    }
  }

  // Knurled micrometer tangent drum & brass clamp screw at the bottom of the index arm
  const drumX = Math.round(PX + armDx * 39.5);
  const drumY = Math.round(PY + armDy * 39.5);
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = 1; dz <= 4; dz += 1) {
        if (Math.hypot(dy, dz - 2.5) <= 2.0 && drumY + dy >= 2 && g.inBounds(drumX + dx, drumY + dy, PZ + dz)) {
          const col = (dx & 1) === 0 ? PAL.silverBright : PAL.brassDark;
          g.set(drumX + dx, drumY + dy, PZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 4. INDEX MIRROR AT APEX (PX, PY = 45, z = PZ + 2..6)
  // =========================================================================
  g.box(PX - 3, PY - 2, PZ + 2, PX + 3, PY + 3, PZ + 5, PAL.brassGold, 'metallic_forged');
  // Reflective coated index mirror face facing lower-left toward horizon mirror
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = 3; dz <= 5; dz += 1) {
      g.set(PX - 3, PY + dy, PZ + dz, dy === 1 && dz === 4 ? PAL.glintWhite : PAL.mirrorIce, dy === 1 && dz === 4 ? 'emissive_rune' : 'translucent_crystal');
    }
  }
  g.set(PX, PY + 4, PZ + 3, PAL.brassBright, 'metallic_forged');

  // =========================================================================
  // 5. MINIATURE STEPPED MONOCULAR BRASS TELESCOPE (Right Leg -> Horizon Mirror)
  // =========================================================================
  // Mounted via brass collar bracket onto the right sector leg (x = PX + 11, y = 29)
  g.box(PX + 9, 27, PZ + 1, PX + 13, 31, PZ + 5, PAL.brassMid, 'metallic_forged');

  // Telescope optical tube spanning from eyepiece (PX + 22, 31) to flared objective hood (PX + 4, 27)
  const teleSteps = 34;
  for (let s = 0; s <= teleSteps; s += 1) {
    const u = s / teleSteps; // 0 = right eyepiece, 1 = left flared objective hood
    const tx = PX + 22 - u * 18.0;
    const ty = 31.5 - u * 4.5;
    const tz = PZ + 4.5;
    // Stepped telescoping barrel profile: ebony eyepiece -> slender drawtube -> main tube -> flared objective hood
    const rTube = u < 0.14 ? 2.1 : (u < 0.36 ? 1.85 : (u < 0.78 ? 2.45 : 2.95));
    const isRing = Math.abs(u - 0.36) < 0.04 || Math.abs(u - 0.78) < 0.04 || u > 0.94;
    const r = Math.ceil(rTube);

    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rTube) continue;
        const px = Math.round(tx);
        const py = Math.round(ty) + dy;
        const pz = Math.round(tz) + dz;
        if (!g.inBounds(px, py, pz)) continue;

        if (u > 0.86 && d < rTube - 1.0) {
          // Hollowed objective lens hood opening via g.clear()
          g.clear(px, py, pz);
        } else if (u >= 0.80 && u <= 0.86 && d < rTube - 0.8) {
          // Coated sapphire-cyan objective glass lens with optical specular glint
          const isGlint = dy === 1 && dz === 1;
          g.set(px, py, pz, isGlint ? PAL.glintWhite : (d < 1.1 ? PAL.lensCyan : PAL.lensDeep), isGlint ? 'emissive_rune' : 'translucent_crystal');
        } else if (u < 0.14) {
          g.set(px, py, pz, d > 1.3 ? PAL.ebonyGrip : PAL.walnutDeep, 1);
        } else {
          const col = isRing
            ? PAL.brassBright
            : (dy >= 1 ? PAL.brassGold : (dy <= -1 ? PAL.brassDark : PAL.brassMid));
          g.set(px, py, pz, col, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 6. HORIZON MIRROR & 3 COLORED SOLAR SHADE FILTER LENSES (Left Sector Leg)
  // =========================================================================
  // Horizon mirror mounted on left sector leg at (PX - 10, 26, PZ + 3..6)
  g.box(PX - 12, 23, PZ + 1, PX - 8, 29, PZ + 5, PAL.brassMid, 'metallic_forged');
  for (let dy = 24; dy <= 28; dy += 1) {
    for (let dz = 3; dz <= 5; dz += 1) {
      const isGlint = dy === 27 && dz === 4;
      g.set(PX - 8, dy, PZ + dz, isGlint ? PAL.glintWhite : (dy >= 26 ? PAL.mirrorIce : PAL.lensCyan), isGlint ? 'emissive_rune' : 'translucent_crystal');
    }
  }

  // Hinged brass filter bar holding 3 circular colored solar shade filters (ruby, emerald, amber)
  paintTube(g, [PX - 12, 30, PZ + 4], [PX - 4, 34, PZ + 4], 0.9, PAL.brassGold, 'metallic_forged');
  const shades = [
    { cx: PX - 11, cy: 33, col: PAL.filterRuby, hi: PAL.filterRubyGlow },
    { cx: PX - 7, cy: 35, col: PAL.filterEmerald, hi: PAL.glintWhite },
    { cx: PX - 3, cy: 37, col: PAL.filterAmber, hi: PAL.glintWhite },
  ];
  for (const sh of shades) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > 2.4) continue;
        const px = sh.cx;
        const py = sh.cy + dy;
        const pz = PZ + 4 + dz;
        if (!g.inBounds(px, py, pz)) continue;
        if (d >= 1.55) {
          g.set(px, py, pz, PAL.brassBright, 'metallic_forged');
        } else {
          const isGlint = dy === 1 && dz === 0;
          g.set(px, py, pz, isGlint ? sh.hi : sh.col, isGlint ? 'emissive_rune' : 'translucent_crystal');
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
  name: '航海黄铜六分仪',
  nameEn: 'Nautical Brass Sextant',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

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
