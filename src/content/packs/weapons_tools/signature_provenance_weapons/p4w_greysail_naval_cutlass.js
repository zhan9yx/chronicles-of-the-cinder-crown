import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_greysail_naval_cutlass';

// 灰帆海弯刀 (Greysail Naval Cutlass)
// Single-handed naval boarding cutlass (~0.97m): fluted brass capstan pommel,
// oiled teal-grey rayskin grip with twisted brass wire, pierced half-basket
// cup guard + curved D-knuckle bow with salt-verdigris patina, and broad
// single-edged nickel-steel saber blade with fuller and clipped swedge.

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'sword', 'cutlass', 'melee', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.97, 0.14]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.97, 0.14]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'weapon_rack_or_surface',
  interactionSockets: Object.freeze([]),
});

const C = {
  // Nickel-silver forged blade
  edgeBright: 0xf0f5fa,
  edgeLight: 0xdbe6f0,
  bevelLight: 0xc2d0de,
  bevelMid: 0xa2b3c4,
  steelMid: 0x8292a3,
  spineDark: 0x5b697a,
  fullerDeep: 0x424d5c,
  ironShadow: 0x2e3744,

  // Naval brass hardware
  brassHi: 0xf0c966,
  brassMain: 0xd9a844,
  brassMid: 0xb8892c,
  brassDeep: 0x916a20,
  brassShadow: 0x6b4d16,

  // Salt-spray verdigris patina & compass inlay
  verdigrisLight: 0x5c8b7e,
  verdigrisDark: 0x3d665c,
  seaGlassHi: 0x7ce6ed,
  seaGlassMid: 0x4dc3cc,

  // Oiled teal-grey rayskin grip
  rayHi: 0x475b5e,
  rayMid: 0x354547,
  rayDark: 0x283638,
  rayShadow: 0x1d2628,
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : ENTRY_ID;
  const lod = Number.isFinite(ctx.lod) ? ctx.lod : 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const VS = 1 / 128; // 0.0078125m per voxel; y = 0..123 => ~0.97m
  const W = 38;
  const H = 126;
  const D = 24;
  const cx = 16;
  const cz = 12;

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
  // 1. FLUTED NAVAL-BRASS CAPSTAN POMMEL (y = 0..11) — Grounded at y = 0
  // =========================================================================
  for (let y = 0; y <= 11; y++) {
    let rx = 3.2;
    let rz = 3.0;
    if (y === 0) {
      rx = 2.8;
      rz = 2.6;
    } else if (y === 1 || y === 2) {
      rx = 3.6;
      rz = 3.3;
    } else if (y >= 3 && y <= 6) {
      rx = 4.1;
      rz = 3.7;
    } else if (y === 7) {
      rx = 3.5;
      rz = 3.2;
    } else if (y === 8 || y === 9) {
      rx = 2.9;
      rz = 2.6;
    } else {
      rx = 3.2;
      rz = 2.8;
    }

    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;

        const ang = Math.atan2(dz, dx);
        const flute = Math.cos(ang * 8);
        // Carve shallow capstan flutes on mid drum
        if (y >= 3 && y <= 6 && d2 > 0.72 && flute < -0.35) continue;

        let col = C.brassMain;
        if (y === 0 || y === 8) {
          col = C.brassShadow;
        } else if (y === 2 || y === 7 || y === 11) {
          col = d2 > 0.6 ? C.brassHi : C.brassMain;
        } else if (y >= 3 && y <= 6) {
          if (flute < -0.1) col = C.verdigrisDark;
          else if (flute > 0.55 && d2 > 0.55) col = C.brassHi;
          else col = C.brassMid;
        } else {
          col = dx < 0 ? C.brassMain : C.brassDeep;
        }
        put(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // Pommel lanyard loop lug on spine (+x) side (y = 3..6)
  for (let y = 3; y <= 6; y++) {
    for (let dx = 4; dx <= 6; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (dx === 5 && (y === 4 || y === 5) && dz === 0) continue;
        const col = dx === 6 ? C.brassHi : C.brassMid;
        put(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 2. OILED TEAL-GREY RAYSKIN GRIP & TWISTED BRASS WIRE (y = 12..29)
  // =========================================================================
  for (let y = 12; y <= 29; y++) {
    const t = (y - 12) / 17;
    // Slight ergonomic belly and gentle naval curve
    const gripCx = cx + Math.sin(t * Math.PI) * 0.65;
    const isFerrule = y <= 13 || y >= 28;
    const rx = isFerrule ? 3.1 : 2.6 + Math.sin(t * Math.PI) * 0.45;
    const rz = isFerrule ? 2.5 : 2.1 + Math.sin(t * Math.PI) * 0.35;

    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;

        if (isFerrule) {
          const isRim = y === 12 || y === 29;
          const col = isRim ? C.brassHi : ((dx + dz) & 1 ? C.brassMain : C.brassDeep);
          put(gripCx + dx, y, cz + dz, col, 'metallic_forged');
          continue;
        }

        // Diagonal twisted brass wire grooves
        const ang = Math.atan2(dz, dx);
        const spiral = ((y * 0.95 + ang * 1.1) % 3.2 + 3.2) % 3.2;
        const onWire = d2 > 0.58 && spiral < 0.52;
        if (onWire) {
          const wireCol = dx < 0 ? C.brassHi : C.brassMain;
          put(gripCx + dx, y, cz + dz, wireCol, 'metallic_forged');
        } else {
          // Textured rayskin shagreen grain
          const grain = (Math.abs(Math.round(dx * 3 + y * 5 + dz * 7)) % 5);
          let col = C.rayMid;
          if (grain === 0) col = C.rayHi;
          else if (grain === 3) col = C.rayDark;
          else if (grain === 4) col = C.rayShadow;
          put(gripCx + dx, y, cz + dz, col);
        }
      }
    }
  }

  // =========================================================================
  // 3. CROSSGUARD BOLSTER, RECURVED QUILLON & PIERCED NAVAL HALF-BASKET (y = 5..36)
  // =========================================================================
  // Main bolster & crossguard bar (y = 30..34)
  for (let y = 30; y <= 34; y++) {
    for (let dx = -10; dx <= 7; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const taper = 1 - Math.abs(dx) / 11.5;
        const maxZ = Math.max(1.2, 4.2 * taper);
        if (Math.abs(dz) > maxZ) continue;
        // Trim corners at y=30 and y=34
        if ((y === 30 || y === 34) && (Math.abs(dx) > 6 || Math.abs(dz) > 2.8)) continue;

        let col = C.brassMain;
        if (y === 32 && Math.abs(dz) >= maxZ - 0.9) col = C.brassHi;
        else if (y === 30 || y === 34) col = C.brassDeep;
        else if ((dx + y) % 5 === 0 && Math.abs(dz) < 2) col = C.verdigrisDark;
        put(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // Recurved rear quillon fin (+x spine side) with rope-knot finial
  for (let s = 0; s <= 12; s++) {
    const t = s / 12;
    const qx = cx + 6 + t * 4.5;
    const qy = 32 - Math.pow(t, 1.35) * 4.5;
    const rad = t > 0.78 ? 1.65 : 1.15;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (dx * dx + dy * dy + dz * dz > rad * rad) continue;
          const col = t > 0.8 ? C.brassHi : (dy > 0 ? C.brassMain : C.brassDeep);
          put(qx + dx, qy + dy, cz + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // Sweeping D-shaped Naval Knuckle Bow connecting pommel (y=6) to crossguard (y=32) on -x side
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const by = 6 + t * 26;
    // Bulge outward to -11.5 voxels at mid-grip, curving smoothly back into pommel and guard
    const bulge = Math.sin(t * Math.PI);
    const bx = cx - (3.2 + 8.6 * Math.pow(bulge, 0.72));
    const halfZ = 1.6 + 0.9 * bulge;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -3; dz <= 3; dz++) {
          if (Math.abs(dz) > halfZ) continue;
          if (Math.abs(dx) === 1 && Math.abs(dz) > halfZ - 0.6) continue;
          const isEdge = Math.abs(dz) >= halfZ - 0.8 || dx === -1;
          let col = isEdge ? C.brassHi : C.brassMain;
          if (dx === 1 && Math.abs(dz) < 1) col = C.brassDeep;
          put(bx + dx, by + dy, cz + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // Pierced Naval Cup-Shell Basket Guard (y = 22..35) wrapping ±z sides on the -x edge front
  for (let y = 22; y <= 35; y++) {
    const ty = (y - 22) / 13; // 0 at lower lip, 1 at upper rim
    const sweepAngleMax = 1.38 * Math.sin(ty * Math.PI * 0.88 + 0.15);
    const shellRx = 9.5 + 2.2 * Math.sin(ty * Math.PI);
    const shellRz = 6.2 + 2.4 * Math.sin(ty * Math.PI * 0.9);

    for (let aStep = -26; aStep <= 26; aStep++) {
      const a = (aStep / 26) * sweepAngleMax; // 0 is directly at -x
      const sx = cx - Math.cos(a) * shellRx;
      const sz = cz + Math.sin(a) * shellRz;

      // Rolled rim along top (y >= 34) and bottom (y <= 23) and outer edges
      const isRim = y <= 23 || y >= 34 || Math.abs(aStep) >= 24;
      // Central anchor-rib & two side wave-ribs remain solid
      const isRib = Math.abs(aStep) <= 3 || Math.abs(Math.abs(aStep) - 13) <= 2 || Math.abs(y - 28.5) <= 1.1;

      // Pierced maritime cutouts between ribs
      const inCutout = !isRim && !isRib && (
        (y >= 25 && y <= 27 && Math.abs(aStep) >= 5 && Math.abs(aStep) <= 10) ||
        (y >= 30 && y <= 32 && Math.abs(aStep) >= 5 && Math.abs(aStep) <= 10) ||
        (y >= 25 && y <= 32 && Math.abs(aStep) >= 16 && Math.abs(aStep) <= 22 && ((y + Math.abs(aStep)) % 3 !== 0))
      );
      if (inCutout) continue;

      let col = C.brassMain;
      if (isRim) col = C.brassHi;
      else if (isRib) col = (y % 2 === 0) ? C.brassMid : C.brassMain;
      else if ((y + aStep) % 7 === 0) col = C.verdigrisLight;
      else col = C.brassDeep;

      put(sx, y, sz, col, 'metallic_forged');
      // Give the cup-shell 2-voxel wall thickness for clean rendering
      put(sx + Math.cos(a) * 0.9, y, sz - Math.sin(a) * 0.9, C.brassShadow, 'metallic_forged');
    }
  }

  // Side support struts tying the cup-shell back into the crossguard bolster (y = 30..33)
  for (let side of [-1, 1]) {
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      const x = cx - 2.0 - t * 6.5;
      const z = cz + side * (2.5 + Math.sin(t * Math.PI * 0.65) * 4.5);
      for (let dy = 0; dy <= 1; dy++) {
        put(x, 31 + dy, z, dy === 1 ? C.brassHi : C.brassMid, 'metallic_forged');
      }
    }
  }

  // Sea-glass compass cabochon emblem inset on outer front of knuckle bow (y = 18..21)
  for (let y = 18; y <= 21; y++) {
    for (let dz = -1; dz <= 1; dz++) {
      const isCenter = (y === 19 || y === 20) && dz === 0;
      const bx = cx - 12;
      put(bx, y, cz + dz, isCenter ? C.seaGlassHi : C.seaGlassMid, 'emissive_rune');
      put(bx + 1, y, cz + dz, C.brassHi, 'metallic_forged');
    }
  }

  // =========================================================================
  // 4. CURVED SINGLE-EDGED NICKEL-STEEL BOARDING BLADE (y = 34..123)
  // =========================================================================
  // Brass langet collar hugging the ricasso (y = 34..39)
  for (let y = 34; y <= 39; y++) {
    const t = (y - 34) / 5;
    const halfW = 3.2 - t * 0.6;
    for (let dx = -3; dx <= 4; dx++) {
      if (Math.abs(dx - 0.5) > halfW) continue;
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dz) === 2 && (y >= 38 || Math.abs(dx - 0.5) > halfW - 1.2)) continue;
        const isTrim = y === 34 || y === 39 || Math.abs(dz) === 2;
        const col = isTrim ? C.brassHi : (y === 36 ? C.verdigrisLight : C.brassMid);
        put(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // Blade geometry from y = 35 to y = 123 (length ~0.70m, total cutlass ~0.97m)
  for (let y = 35; y <= 123; y++) {
    const t = (y - 35) / (123 - 35); // 0 at ricasso -> 1 at tip

    // Classic naval cutlass backward curve toward +x (spine concave, edge convex)
    const spineX = cx + 2.6 + Math.pow(t, 1.85) * 8.2;

    // Blade width profile: broadens gently in upper belly, then clips sharply to tip
    let width;
    if (t < 0.72) {
      width = 6.2 + Math.sin((t / 0.72) * Math.PI * 0.85) * 1.9;
    } else {
      const tipT = (t - 0.72) / 0.28;
      // Clipped false-edge swedge curving to a sharp naval point
      width = 7.7 * (1 - Math.pow(tipT, 1.35));
    }
    width = Math.max(0.8, width);

    // Clip the spine slightly back in the final 16% to form a classic clipped cutlass point
    const clipBack = t > 0.84 ? Math.pow((t - 0.84) / 0.16, 1.4) * 2.2 : 0;
    const xSpine = spineX - clipBack;
    const xEdge = xSpine - width;

    const xMin = Math.floor(xEdge);
    const xMax = Math.ceil(xSpine);

    for (let ix = xMin; ix <= xMax; ix++) {
      // Normalized position across blade width: u = 0 at cutting edge (-x), u = 1 at spine (+x)
      const u = clamp((ix - xEdge) / Math.max(width, 0.001), 0, 1);

      // Blade cross-section half-thickness (thick spine tapering to razor edge)
      let halfZ;
      if (t > 0.90) {
        halfZ = u < 0.35 ? 0 : 0.6;
      } else if (u < 0.18) {
        halfZ = 0.0; // 1-voxel razor cutting edge
      } else if (u < 0.42) {
        halfZ = 1.0; // beveled cheek
      } else if (u >= 0.48 && u <= 0.72 && t >= 0.10 && t <= 0.74) {
        halfZ = 0.6; // recessed fuller channel!
      } else {
        halfZ = t < 0.65 ? 1.5 : 1.0; // sturdy spine ridge
      }

      const zLim = Math.round(halfZ);
      for (let dz = -zLim; dz <= zLim; dz++) {
        // Color selection for crisp multi-tone nickel-steel specular readability
        let col = C.steelMid;
        const isFalseEdge = t > 0.78 && u > 0.80;

        if (u < 0.16 || isFalseEdge) {
          col = (y % 4 === 0) ? C.edgeLight : C.edgeBright;
        } else if (u < 0.34) {
          col = Math.abs(dz) === zLim ? C.bevelLight : C.bevelMid;
        } else if (u >= 0.48 && u <= 0.72 && t >= 0.10 && t <= 0.74) {
          // Recessed fuller with subtle salt-etched chevron near ricasso
          if (t < 0.24 && (y % 3 === 0)) {
            col = C.verdigrisDark;
          } else {
            col = Math.abs(dz) === zLim ? C.fullerDeep : C.ironShadow;
          }
        } else if (u > 0.84) {
          col = Math.abs(dz) === zLim ? C.spineDark : C.fullerDeep;
        } else {
          col = Math.abs(dz) === zLim ? C.steelMid : C.spineDark;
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

export const entryId = 'c9_wpn_greysail_naval_cutlass';
