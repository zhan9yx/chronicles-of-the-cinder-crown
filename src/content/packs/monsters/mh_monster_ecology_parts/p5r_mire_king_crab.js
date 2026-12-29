/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_mire_king_crab.js
 * Phase 5 Wave P5A05 Craft - c6_mhe_part_mire_king_crab (泥沼蟹王巨型锯齿螯钳素材 / Mire King Crab Part).
 * High-precision hard-surface micro-voxel swamp crustacean crusher claw trophy sculpted at 1/80m
 * (0.0125m) grain: massive curved mire-green and ochre-brown mottled chitinous crusher palm
 * encrusted with calcified barnacle tubercles and dorsal bone spines, parted upper and lower
 * pincer jaws lined with opposing sharp ivory-white serrated teeth (with clean open inner jaw
 * cavity carved via `g.clear()`), and an armored wrist joint bound by a riveted forged-bronze
 * collar (`forged_metal`) and oiled hunter's leather straps resting stably on y = 0 (minY = 0,
 * groundOffsetY = 0, zero pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhe_part_mire_king_crab';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 42;
const DIM_Y = 38;
const DIM_Z = 70;

const CX = 21;

const SIZE_M = Object.freeze([0.3126, 0.4125, 0.7876]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'carvable_trophy', 'mire_king_crab', 'serrated_claw', 'portable']),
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
  category: 'monster_part',
  style: 'mh_ecology_specimen',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Mottled deep bog-green & rusty swamp-ochre thick crustacean carapace
  mireDeep: 0x162920,
  mireDark: 0x223d30,
  mireMid: 0x325744,
  mireBright: 0x49735b,
  ochreDeep: 0x59301a,
  ochreMid: 0x854925,
  ochreLight: 0xb06838,

  // Pale ventral carapace underbelly & ivory serrated crushing teeth
  bellyTan: 0xbda682,
  bellyCream: 0xdecba8,
  toothIvory: 0xf7f2e4,
  toothCream: 0xe0d6be,

  // Calcified barnacle clusters encrusting the shell
  barnacleWhite: 0xe8e6dc,
  barnacleGrey: 0x9ea39c,
  barnacleCore: 0x595e58,
  fleshInner: 0x7a3b34,

  // Forged-bronze wrist clamping collar & rivets (forged_metal)
  bronzeDark: 0x5c3c18,
  bronzeMid: 0xa67330,
  bronzeBright: 0xdb9f4b,

  // Hunter's oiled leather wrist lashing straps
  leatherWarm: 0x6b4124,
  leatherMid: 0x472915,
  leatherDark: 0x29170b,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return (h ^ (h >> 16)) >>> 0;
}

function shellColor(x, y, z, yNorm) {
  // Lower ventral surface transitions to pale tan/cream chitin
  if (yNorm < -0.52) {
    return ((x + z) & 1) === 0 ? PAL.bellyCream : PAL.bellyTan;
  }
  const mottle = Math.sin(x * 0.27 + z * 0.19) + Math.cos(y * 0.31 - z * 0.23);
  const h = hash3(x, y, z) & 15;
  if (mottle > 0.65) {
    return yNorm > 0.25 ? PAL.ochreLight : (h < 7 ? PAL.ochreMid : PAL.ochreDeep);
  }
  if (mottle < -0.55) {
    return h < 6 ? PAL.mireDeep : PAL.mireDark;
  }
  if (yNorm > 0.45) {
    return h < 6 ? PAL.mireBright : PAL.mireMid;
  }
  return h < 5 ? PAL.mireMid : (h < 11 ? PAL.mireDark : PAL.ochreDeep);
}

function paintEllipsoid(g, cx, cy, cz, rx, ry, rz, colorFn, mat = 1) {
  const ix0 = Math.max(0, Math.floor(cx - rx));
  const ix1 = Math.min(DIM_X - 1, Math.ceil(cx + rx));
  const iy0 = Math.max(0, Math.floor(cy - ry));
  const iy1 = Math.min(DIM_Y - 1, Math.ceil(cy + ry));
  const iz0 = Math.max(0, Math.floor(cz - rz));
  const iz1 = Math.min(DIM_Z - 1, Math.ceil(cz + rz));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const nz = (z - cz) / rz;
        if (nx * nx + ny * ny + nz * nz <= 1.0) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z, ny) : colorFn;
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);

  // =========================================================================
  // 1. ARMORED CARPUS WRIST JOINT & SEVERED CUT END (z = 5..21, minY = 0)
  // =========================================================================
  for (let z = 5; z <= 21; z += 1) {
    const t = (z - 5) / 16;
    const cx = CX - 2.0 + t * 2.0;
    const cy = 7.5 + Math.sin(t * Math.PI * 0.6) * 2.2;
    const rx = 6.8 + Math.sin(t * Math.PI) * 1.4;
    const ry = 6.8 + Math.sin(t * Math.PI) * 1.2;

    for (let dy = -9; dy <= 9; dy += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const py = Math.round(cy + dy);
        if (py < 0 || py >= DIM_Y) continue;
        const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d2 > 1.0) continue;
        const px = Math.round(cx + dx);
        if (px < 0 || px >= DIM_X) continue;

        if (z <= 6) {
          // Severed wrist joint face: pale chitin rim + dark inner joint tissue
          if (d2 < 0.45) {
            if (z === 5) continue;
            g.set(px, py, z, PAL.fleshInner, 1);
          } else {
            g.set(px, py, z, d2 > 0.78 ? PAL.bellyTan : PAL.toothCream, 1);
          }
        } else {
          g.set(px, py, z, shellColor(px, py, z, dy / ry), 1);
        }
      }
    }
  }
  // Explicitly hollow out the inner severed joint center at z = 5 via g.clear()
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (dx * dx + dy * dy <= 8) {
        g.clear(CX - 2 + dx, 7 + dy, 5);
      }
    }
  }

  // =========================================================================
  // 2. MASSIVE BULGING CRUSHER CLAW PALM / PROPODUS (z = 19..44, minY = 0)
  // =========================================================================
  for (let z = 19; z <= 44; z += 1) {
    const t = (z - 19) / 25;
    const bulge = Math.sin(t * Math.PI);
    const cx = CX + Math.sin(t * Math.PI * 0.85) * 2.2;
    const cy = 10.5 + bulge * 2.8;
    const rx = 7.4 + bulge * 5.4;
    const ry = 7.8 + bulge * 4.8;

    for (let dy = -13; dy <= 14; dy += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const py = Math.round(cy + dy);
        if (py < 0 || py >= DIM_Y) continue;
        // Slightly flatten grounded underside along y = 0..1 for natural weight
        const flatBoost = py <= 1 ? 1.12 : 1.0;
        const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d2 > flatBoost) continue;
        const px = Math.round(cx + dx);
        if (px < 0 || px >= DIM_X) continue;
        g.set(px, py, z, shellColor(px, py, z, dy / ry), 1);
      }
    }
  }

  // =========================================================================
  // 3. PARTED CURVED PINCER JAWS: LOWER POLLEX & UPPER DACTYLUS (z = 38..66)
  // =========================================================================
  // 3A. Lower Fixed Finger (Pollex): sweeping forward & curving subtly up to a hooked tip
  const lowerSteps = 56;
  for (let s = 0; s <= lowerSteps; s += 1) {
    const u = s / lowerSteps;
    const fz = 38 + u * 27.5;
    const fx = CX + 2.2 - Math.pow(u, 1.35) * 6.5;
    const fy = 6.2 - Math.sin(u * Math.PI * 0.7) * 2.2 + Math.pow(u, 2.2) * 8.5;
    const rx = 5.4 * (1 - u * 0.74) + 0.85;
    const ry = 4.6 * (1 - u * 0.72) + 0.85;
    paintEllipsoid(
      g,
      fx,
      fy,
      fz,
      rx,
      ry,
      2.1,
      (x, y, z, ny) => (u > 0.86 ? PAL.toothCream : shellColor(x, y, z, ny)),
      1
    );
  }

  // 3B. Upper Movable Finger (Dactylus): hinged at palm top (z = 39, y = 21), arcing high & hooking down
  const upperSteps = 58;
  for (let s = 0; s <= upperSteps; s += 1) {
    const u = s / upperSteps;
    const fz = 38.5 + u * 26.5;
    const fx = CX + 2.0 - Math.pow(u, 1.35) * 6.5;
    const fy = 20.5 + Math.sin(u * Math.PI * 0.88) * 9.2 - Math.pow(u, 2.1) * 10.0;
    const rx = 5.0 * (1 - u * 0.74) + 0.85;
    const ry = 4.4 * (1 - u * 0.72) + 0.85;
    paintEllipsoid(
      g,
      fx,
      fy,
      fz,
      rx,
      ry,
      2.1,
      (x, y, z, ny) => (u > 0.86 ? PAL.toothIvory : shellColor(x, y, z, ny)),
      1
    );
  }

  // 3C. Explicitly carve crisp open inner pincer jaw gap via g.clear() before placing serrated teeth
  for (let z = 44; z <= 61; z += 1) {
    const u = (z - 38) / 27.5;
    const fx = Math.round(CX + 2.2 - Math.pow(u, 1.35) * 6.5);
    const lowTop = Math.round(6.2 - Math.sin(u * Math.PI * 0.7) * 2.2 + Math.pow(u, 2.2) * 8.5 + (4.6 * (1 - u * 0.72) + 0.85));
    const highBot = Math.round(20.5 + Math.sin(u * Math.PI * 0.88) * 9.2 - Math.pow(u, 2.1) * 10.0 - (4.4 * (1 - u * 0.72) + 0.85));
    for (let y = lowTop + 1; y <= highBot - 1; y += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (y >= 0 && y < DIM_Y) {
          g.clear(fx + dx, y, z);
        }
      }
    }
  }

  // 3D. Opposing Sharp Ivory-White Serrated Crushing Teeth along both inner jaw edges
  const toothUs = [0.24, 0.38, 0.52, 0.66, 0.79];
  for (let i = 0; i < toothUs.length; i += 1) {
    const u = toothUs[i];
    const tz = Math.round(38 + u * 27.5);
    const tx = Math.round(CX + 2.2 - Math.pow(u, 1.35) * 6.5);
    const tSize = i <= 1 ? 2 : 1;

    // Lower jaw upward-pointing serrated tooth
    const lyBase = Math.round(6.2 - Math.sin(u * Math.PI * 0.7) * 2.2 + Math.pow(u, 2.2) * 8.5 + (4.6 * (1 - u * 0.72)));
    for (let dy = 0; dy <= tSize + 1; dy += 1) {
      const r = dy >= tSize + 1 ? 0 : 1;
      g.box(tx - r, lyBase + dy, tz - r, tx + r, lyBase + dy, tz + r, dy >= tSize ? PAL.toothIvory : PAL.toothCream, 'plaster');
    }

    // Upper jaw downward-pointing serrated tooth (offset slightly in Z for natural interlocking bite)
    const u2 = u + 0.05;
    const tz2 = Math.round(38.5 + u2 * 26.5);
    const tx2 = Math.round(CX + 2.0 - Math.pow(u2, 1.35) * 6.5);
    const uyBase = Math.round(20.5 + Math.sin(u2 * Math.PI * 0.88) * 9.2 - Math.pow(u2, 2.1) * 10.0 - (4.4 * (1 - u2 * 0.72)));
    for (let dy = 0; dy <= tSize + 1; dy += 1) {
      const r = dy >= tSize + 1 ? 0 : 1;
      g.box(tx2 - r, uyBase - dy, tz2 - r, tx2 + r, uyBase - dy, tz2 + r, dy >= tSize ? PAL.toothIvory : PAL.toothCream, 'plaster');
    }
  }

  // =========================================================================
  // 4. CALCIFIED BARNACLE CLUSTERS & DORSAL CRUSTACEAN BONE SPINES
  // =========================================================================
  // Barnacle volcano-like nodules encrusted on the upper/outer crusher carapace
  const barnacles = [
    [CX + 9, 17, 27, 2.6],
    [CX + 11, 14, 32, 2.2],
    [CX + 6, 21, 34, 2.5],
    [CX - 8, 16, 29, 2.3],
    [CX - 6, 19, 37, 2.0],
    [CX + 5, 13, 12, 2.1],
  ];
  for (const [bx, by, bz, br] of barnacles) {
    paintEllipsoid(
      g,
      bx,
      by,
      bz,
      br,
      br * 0.85,
      br,
      (x, y, z) => (y >= by + 1 ? PAL.barnacleWhite : PAL.barnacleGrey),
      'plaster'
    );
    // Tiny recessed dark barnacle crater at peak
    if (g.inBounds(Math.round(bx), Math.round(by + br * 0.75), Math.round(bz))) {
      g.set(Math.round(bx), Math.round(by + br * 0.75), Math.round(bz), PAL.barnacleCore, 'plaster');
    }
  }

  // Sharp swept-back crustacean bone spines along the dorsal palm & upper pincer crest
  const spines = [
    [CX + 1, 21, 24, 4],
    [CX + 2, 23, 30, 5],
    [CX + 2, 23, 36, 5],
    [CX + 1, 27, 45, 4],
    [CX - 1, 29, 51, 3],
  ];
  for (const [sx, sy, sz, sh] of spines) {
    for (let dy = 0; dy <= sh; dy += 1) {
      const r = dy >= sh - 1 ? 0 : 1;
      const czOff = -Math.round(dy * 0.45);
      const col = dy === sh ? PAL.toothIvory : (dy >= sh - 2 ? PAL.ochreLight : PAL.ochreDeep);
      g.box(sx - r, sy + dy, sz + czOff - r, sx + r, sy + dy, sz + czOff + r, col, 'plaster');
    }
  }

  // =========================================================================
  // 5. FORGED-BRONZE WRIST CLAMPING COLLAR & OILED LEATHER STRAPS (z = 14..20)
  // =========================================================================
  for (let z = 14; z <= 20; z += 1) {
    const t = (z - 5) / 16;
    const cx = CX - 2.0 + t * 2.0;
    const cy = 7.5 + Math.sin(t * Math.PI * 0.6) * 2.2;
    const rx = 6.8 + Math.sin(t * Math.PI) * 1.4 + 1.15;
    const ry = 6.8 + Math.sin(t * Math.PI) * 1.2 + 1.15;
    const isBronzeRing = z === 15 || z === 16 || z === 19;

    for (let deg = 0; deg < 360; deg += 6) {
      const th = (deg * Math.PI) / 180;
      const px = Math.round(cx + Math.cos(th) * rx);
      const py = Math.round(cy + Math.sin(th) * ry);
      if (py < 0 || py >= DIM_Y || px < 0 || px >= DIM_X) continue;

      if (isBronzeRing) {
        const isRivet = deg % 45 === 0 && z === 16;
        const col = isRivet ? PAL.bronzeBright : (z === 15 ? PAL.bronzeDark : PAL.bronzeMid);
        g.set(px, py, z, col, 'brass');
      } else {
        // Crossed oiled hunter's leather binding straps between bronze collars
        const lCol = ((deg + z * 11) % 30 < 15) ? PAL.leatherWarm : (py < cy ? PAL.leatherDark : PAL.leatherMid);
        g.set(px, py, z, lCol, 'fur');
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
  name: '泥沼蟹王巨型锯齿螯钳素材',
  nameEn: 'Mire King Crab Part',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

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
