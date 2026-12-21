import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_verdigris_cragcleave_axe';

// 青铜开山斧 (Verdigris Cragcleave Axe)
// Ancient high-tin cast-bronze crag-cleaving battleaxe (~1.10m): octagonal
// bronze butt-cap with transverse bone pin, ironbirch long haft with dual
// braided palm-cord grips and riveted bronze collars, thick patinated verdigris
// axe eye with rear crag-splitting hammer poll and turquoise jade medallion,
// and a broad crescent bronze blade with mountain-scroll patina and golden edge.

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'axe', 'battleaxe', 'bronze', 'melee', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 1.1, 0.11]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 1.1, 0.11]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'weapon_rack_or_surface',
  interactionSockets: Object.freeze([]),
});

const C = {
  // High-tin golden-bronze edge & cast bronze hardware
  goldEdge: 0xffeeb5,
  bronzeHi: 0xf0cc6e,
  brightBronze: 0xe0b44c,
  midBronze: 0xa67c32,
  darkBronze: 0x8c6523,
  bronzeShadow: 0x634819,

  // Ancient verdigris patina
  verdigrisHi: 0x6ec2a8,
  verdigrisLight: 0x55a88f,
  verdigrisMid: 0x3d7867,
  verdigrisDeep: 0x2c5c4e,
  verdigrisShadow: 0x1d3f36,

  // Turquoise-emerald jade medallion
  jadeGlow: 0x85ffd6,
  jadeCore: 0x28b88a,

  // Ironbirch wood haft
  birchHi: 0x946b45,
  birchMain: 0x7d5836,
  birchMid: 0x634529,
  birchDark: 0x4d341e,

  // Braided palm-cord grips
  cordHi: 0x7d6040,
  cordMain: 0x695036,
  cordMid: 0x523d28,
  cordDark: 0x3b2c1c,

  // Carved bone locking pins
  boneHi: 0xf0e8d6,
  boneMain: 0xe6dec8,
  boneShadow: 0xbdb39b,
};

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : ENTRY_ID;
  const lod = Number.isFinite(ctx.lod) ? ctx.lod : 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const VS = 1 / 100; // 0.01m per voxel; y = 0..109 => 1.10m
  const W = 44;
  const H = 112;
  const D = 18;
  const cx = 25;
  const cz = 9;

  const g = _w7CraftPaint(grid(W, H, D, VS));

  const put = (x, y, z, color, channel = 'opaque_voxel') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    if (channel && channel !== 'opaque_voxel') {
      g.set(ix, iy, iz, color, channel);
    } else {
      g.set(ix, iy, iz, color);
    }
  };

  // =========================================================================
  // 1. OCTAGONAL BRONZE BUTT-CAP & BONE CROSS-PIN (y = 0..10) — Grounded at y = 0
  // =========================================================================
  for (let y = 0; y <= 10; y++) {
    let rad = 2.8;
    if (y === 0) rad = 2.2;
    else if (y === 1) rad = 2.9;
    else if (y >= 2 && y <= 7) rad = 3.7;
    else if (y === 8 || y === 9) rad = 3.2;
    else rad = 2.8;

    const rLim = Math.ceil(rad);
    for (let dx = -rLim; dx <= rLim; dx++) {
      for (let dz = -rLim; dz <= rLim; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;

        let col = C.darkBronze;
        if (y === 0) col = C.bronzeShadow;
        else if (y === 2 || y === 7 || y === 10) col = C.brightBronze;
        else if (y >= 4 && y <= 5 && Math.abs(dx) + Math.abs(dz) > 3) col = C.verdigrisMid;
        else col = dx < 0 ? C.midBronze : C.darkBronze;
        put(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // Transverse white bone locking pin through butt-cap (x = cx - 4..cx + 4, y = 4..5)
  for (let dx = -4; dx <= 4; dx++) {
    for (let dy = 4; dy <= 5; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) === 4 && Math.abs(dz) === 1) continue;
        const col = Math.abs(dx) >= 3 ? C.boneHi : (dy === 4 ? C.boneShadow : C.boneMain);
        put(cx + dx, dy, cz + dz, col);
      }
    }
  }

  // =========================================================================
  // 2. IRONBIRCH HAFT, DUAL BRAIDED PALM-CORD GRIPS & BRONZE COLLARS (y = 11..99)
  // =========================================================================
  const collarYs = [37, 38, 67, 68, 74, 75];

  for (let y = 11; y <= 99; y++) {
    const isCollar = collarYs.includes(y);
    const inGrip = (y >= 14 && y <= 36) || (y >= 48 && y <= 66);
    const rad = isCollar ? 3.2 : (inGrip ? 2.75 : 2.45);
    const rLim = Math.ceil(rad);

    for (let dx = -rLim; dx <= rLim; dx++) {
      for (let dz = -rLim; dz <= rLim; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;

        if (isCollar) {
          const isStud = (dx === 0 || dz === 0) && oct > rad - 0.8;
          const col = isStud ? C.bronzeHi : ((dx + dz) % 2 === 0 ? C.brightBronze : C.darkBronze);
          put(cx + dx, y, cz + dz, col, 'metallic_forged');
          continue;
        }

        if (inGrip) {
          // Braided herringbone palm-cord grip
          const ang = Math.atan2(dz, dx);
          const braid = Math.sin(y * 1.15 + Math.abs(ang) * 2.4);
          let col = C.cordMain;
          if (braid > 0.45) col = C.cordHi;
          else if (braid < -0.55) col = C.cordDark;
          else if (braid < -0.1) col = C.cordMid;
          put(cx + dx, y, cz + dz, col);
          continue;
        }

        // Ironbirch woodgrain
        const grain = Math.abs(dx * 3 + Math.floor(y / 3) + dz * 2) % 4;
        let col = C.birchMain;
        if (grain === 0 && dx <= 0) col = C.birchHi;
        else if (grain === 2) col = C.birchMid;
        else if (grain === 3) col = C.birchDark;
        put(cx + dx, y, cz + dz, col);
      }
    }
  }

  // Second bone locking pin protruding through ±z just below axe eye (y = 71..72)
  for (let dz = -4; dz <= 4; dz++) {
    for (let y = 71; y <= 72; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dz) === 4 && Math.abs(dx) === 1) continue;
        const col = Math.abs(dz) >= 3 ? C.boneHi : (y === 71 ? C.boneShadow : C.boneMain);
        put(cx + dx, y, cz + dz, col);
      }
    }
  }

  // =========================================================================
  // 3. THICK-CAST VERDIGRIS AXE SOCKET, HAMMER POLL & JADE MEDALLION (y = 76..109)
  // =========================================================================
  // Heavy patinated bronze axe eye (y = 76..100)
  for (let y = 76; y <= 100; y++) {
    const isTrim = y <= 77 || y >= 99;
    const halfZ = isTrim ? 4 : 4;
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dx) === 4 && Math.abs(dz) === halfZ) continue;
        let col = C.verdigrisDeep;
        if (isTrim) {
          col = Math.abs(dz) === halfZ ? C.brightBronze : C.midBronze;
        } else if (Math.abs(dz) === halfZ && (y === 80 || y === 96)) {
          col = C.verdigrisLight;
        } else if ((dx + y + dz) % 5 === 0) {
          col = C.verdigrisMid;
        } else if (Math.abs(dz) < 3) {
          col = C.verdigrisShadow;
        }
        put(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // Rear crag-splitting square bronze hammer poll (+x side, x = cx + 4..cx + 12, y = 81..95)
  for (let ox = 4; ox <= 12; ox++) {
    const ix = cx + ox;
    const isNeck = ox <= 6;
    const isFace = ox >= 11;
    const maxY = isNeck ? 5 : (ox === 12 ? 5 : 7);
    const maxZ = isNeck ? 3 : (ox === 12 ? 3 : 4);

    for (let dy = -maxY; dy <= maxY; dy++) {
      for (let dz = -maxZ; dz <= maxZ; dz++) {
        if (Math.abs(dy) === maxY && Math.abs(dz) === maxZ) continue;
        // Sculpted waffle teeth on outermost poll face (ox === 12)
        if (ox === 12 && (Math.abs(dy) % 2 === 1 && Math.abs(dz) % 2 === 1)) continue;

        let col = C.darkBronze;
        if (isFace) {
          col = ox === 12 ? C.goldEdge : C.brightBronze;
        } else if (Math.abs(dy) === maxY || Math.abs(dz) === maxZ) {
          col = ox >= 9 ? C.brightBronze : C.midBronze;
        } else if (ox === 7 || ox === 8) {
          col = (dy + dz) % 2 === 0 ? C.verdigrisDeep : C.bronzeShadow;
        } else {
          col = C.darkBronze;
        }
        put(ix, 88 + dy, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // Framed turquoise-emerald jade medallion on both ±z cheeks of axe eye (y = 85..91)
  for (const side of [-1, 1]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const manh = Math.abs(dx) + Math.abs(dy);
        if (manh > 4) continue;
        const z = cz + side * 5;
        if (manh <= 2) {
          const col = manh <= 1 ? C.jadeGlow : C.jadeCore;
          put(cx + dx, 88 + dy, z, col, 'emissive_rune');
        } else {
          put(cx + dx, 88 + dy, z, C.brightBronze, 'metallic_forged');
        }
      }
    }
  }

  // Tapered octagonal bronze crown spire finial atop axe eye (y = 101..109)
  for (let y = 101; y <= 109; y++) {
    const t = (y - 101) / 8;
    const rad = 3.4 * (1 - t * 0.78);
    const rLim = Math.ceil(rad);
    for (let dx = -rLim; dx <= rLim; dx++) {
      for (let dz = -rLim; dz <= rLim; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;
        const col = t > 0.65 ? C.goldEdge : (y === 101 ? C.darkBronze : C.brightBronze);
        put(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 4. BROAD CRESCENT HIGH-TIN BRONZE CRAG-CLEAVING BLADE (-x side, y = 63..105)
  // =========================================================================
  for (let y = 63; y <= 105; y++) {
    const u = (y - 84) / 21; // -1 at lower horn -> +1 at upper horn
    // Broad sweeping crescent arc reaching out to cx - 22 at horns and cx - 19 at belly
    const outerSpan = 17.5 + (1 - u * u) * 2.2 + Math.pow(Math.abs(u), 2.0) * 4.5;
    const leftX = cx - outerSpan;

    // Inner throat contour: carved lower beard throat below y = 76 and flared upper neck above y = 98
    let rightX;
    if (y < 76) {
      const bt = (76 - y) / 13;
      rightX = cx - 4.0 - Math.pow(bt, 0.78) * 11.0;
    } else if (y > 98) {
      const tt = (y - 98) / 7;
      rightX = cx - 4.0 - Math.pow(tt, 0.85) * 10.5;
    } else {
      rightX = cx - 4.0;
    }

    const xMin = Math.floor(leftX);
    const xMax = Math.ceil(rightX);

    for (let ix = xMin; ix <= xMax; ix++) {
      const fromEdge = ix - leftX; // 0 at sharp cutting edge on -x

      // Archaic mountain-wave relief chevron pattern on patinated blade belly
      const mountainWave = Math.abs(((ix - cx) * 0.75 + Math.abs(y - 84) * 0.65) % 4.5);
      const isReliefRib = fromEdge >= 6.0 && fromEdge <= 13.5 && y >= 72 && y <= 96 && mountainWave < 1.15;

      // Cross-section taper: 1-voxel honed gold edge -> bevel -> thick cast bronze cheek with relief
      let halfZ;
      if (fromEdge <= 1.2) {
        halfZ = 0; // razor golden edge
      } else if (fromEdge <= 3.6) {
        halfZ = 1; // gleaming high-tin bronze bevel
      } else if (isReliefRib) {
        halfZ = 3; // embossed archaic mountain-scroll relief rib
      } else if (fromEdge <= 14.5) {
        halfZ = 2; // thick cast verdigris blade belly
      } else {
        halfZ = 3; // stout socket transition neck
      }

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        let col = C.verdigrisDeep;
        if (fromEdge <= 1.2) {
          col = C.goldEdge;
        } else if (fromEdge <= 2.6) {
          col = C.bronzeHi;
        } else if (fromEdge <= 4.0) {
          col = C.brightBronze;
        } else if (fromEdge <= 5.6) {
          col = Math.abs(dz) === halfZ ? C.midBronze : C.darkBronze;
        } else if (isReliefRib) {
          col = Math.abs(dz) === halfZ ? C.verdigrisHi : C.verdigrisLight;
        } else {
          const mottling = Math.abs(ix * 3 + y * 5 + dz * 7) % 5;
          if (mottling === 0) col = C.verdigrisLight;
          else if (mottling <= 2) col = C.verdigrisMid;
          else if (mottling === 3) col = C.verdigrisDeep;
          else col = C.verdigrisShadow;
        }
        put(ix, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(entryId, g, finishOpts, { atomicSpec, furnishingMeta, groundOffsetY: 0 });
}

export default { atomicSpec, furnishingMeta, build };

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

export const entryId = 'c9_wpn_verdigris_cragcleave_axe';
