/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_muttonfat_porcelain_pot.js
 * Phase 5 Wave P5A14 - c8_art_muttonfat_porcelain_pot (羊脂白玉瓷执壶 / Muttonfat Porcelain Pot)
 *
 * Pure hard-surface micro-voxel artisan heirloom (VS = 0.004m, groundOffsetY === 0):
 * - Lush mutton-fat jade porcelain 12-lobed melon-fluted ewer with warm milk-white, moon-white,
 *   and pale celadon-grey glaze pooling transitions, seated on a hollowed ring-foot (g.clear())
 *   with crisp gilded-gold foot and mouth rim hairlines (metallic_forged).
 * - Graceful S-curved slender pouring spout with carved bore (g.clear()), gilded spout lip, and
 *   gilded cloud-scroll bridge strut; symmetric high-arched ribbon strap handle with open finger
 *   loop cleanly cleared via g.clear() and gilded thumb-rest stud.
 * - Domed fitted lid crowned with a sculpted 6-petal mutton-fat jade lotus-bud finial seated in
 *   a gilded lotus calyx ring.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_muttonfat_porcelain_pot';
export const entryId = id;

const VS = 0.005; // 5mm museum porcelain micro-voxel scale
const SIZE_M = Object.freeze([0.410, 0.450, 0.235]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'artisan_curio',
      'relic',
      'porcelain_pot',
      'muttonfat_jade',
      'tea_ewer',
    ]),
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
  subcategory: 'artisan_curio',
  functionalSlotType: 'porcelain_tea_ewer',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_curio',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.16, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.70 }) }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_METAL = 'metallic_forged';

// 20-shade mutton-fat cream, moon-white, pale celadon-grey glaze pooling, biscuit foot & gilded gold trim
const PAL = Object.freeze({
  // Warm mutton-fat jade porcelain cream highlights & body
  jadePure: 0xfcfaf2,
  jadeMilk: 0xf7f2e4,
  jadeIvory: 0xefe8d6,
  jadeCream: 0xe5dcc7,
  jadeWarmShadow: 0xd8ceb8,
  jadeTaupe: 0xc7bda6,

  // Moon-white & pale celadon-grey glaze pooling in melon flutes & undercuts
  moonWhite: 0xe8f0ee,
  moonCeladon: 0xd9e4e2,
  celadonValley: 0xc2d1cf,
  glazeShadow: 0xa8b5b4,
  glazeDeep: 0x8c9696,

  // Unglazed warm porcelain biscuit foot-well
  biscuitLight: 0xb8a38a,
  biscuitMid: 0x9c866d,
  biscuitDark: 0x7d6954,

  // Delicate underglaze celadon-slate hairline accents
  underglazeDark: 0x5e7d8c,
  underglazeLight: 0x83a4b3,

  // Gilded-gold mouth rim, foot ring, lotus calyx & spout trim (metallic_forged)
  goldDeep: 0x8a651a,
  goldMid: 0xc7952c,
  goldBright: 0xf0c44d,
  goldGlint: 0xffe588,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function cubicBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const u2 = u * u;
  const t2 = t * t;
  return [
    u2 * u * p0[0] + 3 * u2 * t * p1[0] + 3 * u * t2 * p2[0] + t2 * t * p3[0],
    u2 * u * p0[1] + 3 * u2 * t * p1[1] + 3 * u * t2 * p2[1] + t2 * t * p3[1],
    u2 * u * p0[2] + 3 * u2 * t * p1[2] + 3 * u * t2 * p2[2] + t2 * t * p3[2],
  ];
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 96;
  const H = 96;
  const D = 64;
  const cx = 48;
  const cz = 32;

  const g = _w7CraftPaint(grid(W, H, D, VS));

  const put = (x, y, z, color, mat = MAT_SOLID) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, color, mat);
  };

  const clearAt = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.clear(ix, iy, iz);
  };

  const fillSphere = (px, py, pz, rx, ry, rz, colFn, mat = MAT_SOLID) => {
    const x0 = Math.max(0, Math.floor(px - rx));
    const x1 = Math.min(W - 1, Math.ceil(px + rx));
    const y0 = Math.max(0, Math.floor(py - ry));
    const y1 = Math.min(H - 1, Math.ceil(py + ry));
    const z0 = Math.max(0, Math.floor(pz - rz));
    const z1 = Math.min(D - 1, Math.ceil(pz + rz));
    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - py) / ry;
      for (let z = z0; z <= z1; z += 1) {
        const dz = (z - pz) / rz;
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - px) / rx;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            const col = typeof colFn === 'function' ? colFn(x, y, z, dx, dy, dz) : colFn;
            g.set(x, y, z, col, mat);
          }
        }
      }
    }
  };

  // Mutton-fat jade porcelain glaze shader: creamy specular highlight on lobes, moon-white & celadon pooling in flutes
  const jadeGlaze = (x, y, z, lobeVal = 0, heightNorm = 0.5) => {
    const n = hash3(x, y, z);
    // Subtle specular sheen along upper-front-left surface
    const sheen = ((x - cx) * -0.015 + (z - cz) * 0.022 + heightNorm * 0.65);
    if (lobeVal < -0.58) {
      return heightNorm < 0.35 ? PAL.glazeShadow : (n > 0.45 ? PAL.celadonValley : PAL.moonCeladon);
    }
    if (lobeVal < -0.22) {
      return n > 0.5 ? PAL.moonCeladon : PAL.jadeWarmShadow;
    }
    if (sheen > 0.72 && lobeVal > 0.25) return PAL.jadePure;
    if (sheen > 0.45) return n > 0.35 ? PAL.jadeMilk : PAL.moonWhite;
    if (heightNorm < 0.24) return n > 0.5 ? PAL.jadeTaupe : PAL.jadeWarmShadow;
    return n > 0.5 ? PAL.jadeIvory : PAL.jadeCream;
  };

  // =========================================================================
  // 1. SPLAYED RING-FOOT, 12-LOBED MELON BELLY & FLARED NECK (y = 0..69)
  // =========================================================================
  const ewerRadius = (y) => {
    if (y <= 8) {
      // Splayed Song ring-foot narrowing smoothly to waist at y = 8
      return 15.8 - (y / 8) * 2.2;
    }
    if (y <= 52) {
      // Lush pear-melon rounded belly peaking around y = 32 (r = 23.5)
      const t = (y - 8) / 44;
      return 13.6 + Math.sin(Math.pow(t, 0.88) * Math.PI) * 10.2 - t * 2.8;
    }
    if (y <= 63) {
      // Graceful slender swan-like ewer neck
      const t = (y - 52) / 11;
      return 10.8 - Math.sin(t * Math.PI) * 1.1;
    }
    // Delicate cupped flaring mouth rim (y = 64..69)
    const t = (y - 63) / 6;
    return 10.8 + Math.pow(t, 1.35) * 3.4;
  };

  for (let y = 0; y <= 69; y += 1) {
    const baseR = ewerRadius(y);
    const hNorm = y / 69;
    // 12-lobed melon fluting strongest across belly (y = 14..48), smoothing cleanly into foot & neck
    const fluteEnv = (y >= 11 && y <= 51) ? Math.sin(((y - 11) / 40) * Math.PI) : 0;

    for (let dz = -26; dz <= 26; dz += 1) {
      for (let dx = -26; dx <= 26; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const lobe = Math.cos(theta * 12);
        const rMax = baseR + fluteEnv * lobe * 1.35;
        if (dist > rMax) continue;

        const x = cx + dx;
        const z = cz + dz;
        const isSurface = dist >= rMax - 1.6;

        // Gilded-gold hairline trim bands at foot edge (y=1), foot-waist (y=8), shoulder (y=52), and mouth lip (y=68..69)
        const isGoldBand = isSurface && (y === 1 || y === 8 || y === 52 || y >= 68);
        // Subtle underglaze celadon-slate lotus-petal collar engraving at y = 12..16 and y = 49..50
        const isUnderglaze = isSurface && ((y === 13 && lobe > 0.3) || (y === 50 && Math.cos(theta * 24) > 0.45));

        if (isGoldBand) {
          const isGlint = (x - cx) < 0 && (z - cz) > 0;
          put(x, y, z, isGlint ? PAL.goldGlint : (y === 8 ? PAL.goldMid : PAL.goldBright), MAT_METAL);
        } else if (isUnderglaze) {
          put(x, y, z, y === 13 ? PAL.underglazeLight : PAL.underglazeDark, MAT_SOLID);
        } else if (y === 0) {
          put(x, y, z, PAL.biscuitDark, MAT_SOLID);
        } else {
          put(x, y, z, jadeGlaze(x, y, z, fluteEnv > 0.1 ? lobe : 0.2, hNorm), MAT_SOLID);
        }
      }
    }
  }

  // Carve authentic recessed unglazed biscuit ring-foot underside via g.clear() (y = 0..4)
  for (let y = 0; y <= 4; y += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < 11.2) {
          if (y === 4) {
            put(cx + dx, y, cz + dz, d < 5 ? PAL.biscuitLight : PAL.biscuitMid, MAT_SOLID);
          } else {
            clearAt(cx + dx, y, cz + dz);
          }
        }
      }
    }
  }

  // Carve upper mouth bore cavity via g.clear() before seating the domed lid (y = 58..69)
  for (let y = 58; y <= 69; y += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        if (Math.hypot(dx, dz) < 8.4) {
          clearAt(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // =========================================================================
  // 2. DOMED FITTED LID & 6-PETAL LOTUS-BUD JADE FINIAL (y = 66..89)
  // =========================================================================
  // Fitted lid skirt seated cleanly inside mouth rim & pagoda-curved dome rising to y = 78
  for (let y = 66; y <= 78; y += 1) {
    const t = Math.max(0, (y - 68) / 10);
    const r = y < 68
      ? 8.2
      : (y === 68 || y === 69 ? 13.0 : 12.6 * Math.pow(Math.max(0, 1 - t), 0.72) + 1.5);
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const theta = Math.atan2(dz, dx);
          const isGoldRim = (y === 69 || y === 70) && d >= r - 1.4;
          const isCalyx = y === 77 && d <= 4.6;
          if (isGoldRim || isCalyx) {
            put(cx + dx, y, cz + dz, isCalyx ? PAL.goldGlint : PAL.goldBright, MAT_METAL);
          } else {
            put(cx + dx, y, cz + dz, jadeGlaze(cx + dx, y, cz + dz, Math.cos(theta * 12) * 0.5, 0.85), MAT_SOLID);
          }
        }
      }
    }
  }

  // Sculpted 6-petal mutton-fat jade lotus-bud finial knob (莲苞玉钮, y = 78..89)
  for (let y = 78; y <= 89; y += 1) {
    const t = (y - 78) / 11; // 0 = calyx base, 1 = pointed lotus bud tip
    const profile = Math.sin(Math.pow(t, 0.78) * Math.PI) * 4.8 + (1 - t) * 1.2;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const petal = Math.cos(theta * 6);
        const rMax = profile * (1 + petal * 0.14);
        if (d <= rMax) {
          const col = t > 0.78
            ? PAL.jadePure
            : jadeGlaze(cx + dx, y, cz + dz, petal, 0.92);
          put(cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // =========================================================================
  // 3. GRACEFUL S-CURVED SLENDER POURING SPOUT (+X, y = 26..72)
  // =========================================================================
  const spP0 = [cx + 18, 29, cz];
  const spP1 = [cx + 36, 32, cz];
  const spP2 = [cx + 33, 59, cz];
  const spP3 = [cx + 43, 72, cz];

  // Sculpted lotus-collar root cuff where spout emerges from melon belly
  fillSphere(cx + 21, 29, cz, 5.2, 6.4, 5.8, (x, y, z) => jadeGlaze(x, y, z, 0.4, 0.45), MAT_SOLID);

  const SP_STEPS = 88;
  for (let i = 0; i <= SP_STEPS; i += 1) {
    const t = i / SP_STEPS;
    const [sx, sy, sz] = cubicBezier(spP0, spP1, spP2, spP3, t);
    const r = 4.9 * (1 - t * 0.50);
    const isGoldLip = t > 0.93;
    fillSphere(
      sx,
      sy,
      sz,
      r,
      r,
      r,
      (x, y, z, _dx, dy) => (isGoldLip ? (dy > 0 ? PAL.goldGlint : PAL.goldBright) : jadeGlaze(x, y, z, dy, 0.4 + t * 0.5)),
      isGoldLip ? MAT_METAL : MAT_SOLID
    );
  }

  // Carve real hollow pouring bore inside the spout tip via g.clear()
  for (let i = SP_STEPS - 9; i <= SP_STEPS + 2; i += 1) {
    const t = Math.min(1.03, i / SP_STEPS);
    const [sx, sy, sz] = cubicBezier(spP0, spP1, spP2, spP3, Math.min(1, t));
    const ox = t > 1 ? sx + (t - 1) * 40 : sx;
    const oy = t > 1 ? sy + (t - 1) * 30 : sy;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (Math.hypot(dy, dz) <= 1.2) {
          clearAt(ox, oy + dy, sz + dz);
        }
      }
    }
  }

  // Delicate gilded cloud-scroll bridge strut linking upper spout neck to ewer shoulder (metallic_forged)
  const strutA = [cx + 11, 56, cz];
  const strutB = cubicBezier(spP0, spP1, spP2, spP3, 0.72);
  for (let i = 0; i <= 28; i += 1) {
    const f = i / 28;
    const bx = strutA[0] + (strutB[0] - strutA[0]) * f;
    const by = strutA[1] + (strutB[1] - strutA[1]) * f + Math.sin(f * Math.PI * 2) * 1.8;
    const bz = cz;
    fillSphere(bx, by, bz, 1.15, 1.15, 1.15, f > 0.35 && f < 0.65 ? PAL.goldGlint : PAL.goldMid, MAT_METAL);
  }

  // =========================================================================
  // 4. SYMMETRIC HIGH-ARCHED RIBBON HANDLE (-X, y = 23..71, LOOP CLEARED)
  // =========================================================================
  const hP0 = [cx - 10, 58, cz];
  const hP1 = [cx - 34, 76, cz];
  const hP2 = [cx - 42, 42, cz];
  const hP3 = [cx - 21, 24, cz];

  const H_STEPS = 96;
  for (let i = 0; i <= H_STEPS; i += 1) {
    const t = i / H_STEPS;
    const [hx, hy, hz] = cubicBezier(hP0, hP1, hP2, hP3, t);
    // Flat-oval ribbon strap handle cross-section (wider along Z, sleek along X/Y)
    const rXY = 2.4 + Math.sin(t * Math.PI) * 0.55;
    const rZ = 3.6 - Math.abs(t - 0.5) * 0.9;
    const isGoldCuff = t < 0.06 || t > 0.94;
    fillSphere(
      hx,
      hy,
      hz,
      rXY,
      rXY,
      rZ,
      (x, y, z, _dx, dy, dz) => {
        if (isGoldCuff) return PAL.goldBright;
        // Central dorsal ridge along ribbon handle
        const ridge = Math.abs(dz) < 0.25 ? 0.65 : -0.15;
        return jadeGlaze(x, y, z, ridge, 0.45 + (1 - t) * 0.45);
      },
      isGoldCuff ? MAT_METAL : MAT_SOLID
    );
  }

  // Gilded thumb-rest stud & cloud scroll perched atop the handle arch crest
  const crest = cubicBezier(hP0, hP1, hP2, hP3, 0.28);
  fillSphere(crest[0] - 0.5, crest[1] + 2.6, cz, 2.2, 1.8, 2.2, PAL.goldGlint, MAT_METAL);
  fillSphere(crest[0] - 0.5, crest[1] + 1.2, cz, 2.6, 1.1, 2.6, PAL.goldMid, MAT_METAL);

  // Explicit g.clear() pass through the inner handle finger-loop void to guarantee crisp open clearance
  for (let y = 34; y <= 52; y += 1) {
    for (let x = cx - 28; x <= cx - 22; x += 1) {
      if (Math.hypot((x - (cx - 25)) / 3.2, (y - 44) / 8.5) <= 1.0) {
        for (let dz = -5; dz <= 5; dz += 1) {
          clearAt(x, y, cz + dz);
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(targetId, __w25bTagGrid(g, __W25B_RULES), finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
});

function _w7CraftPaint(g, defaultPreset = 'glaze') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'glazed_ceramic' || k === '1') return defaultPreset;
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c8_art_muttonfat_porcelain_pot_vessel",
    "kind": "beverage_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 11.929,
    "floorY": 0.081,
    "rimY": 0.383,
    "innerBoundsM": {
      "min": [
        -0.148,
        0.081,
        -0.085
      ],
      "max": [
        0.148,
        0.383,
        0.085
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.383,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.072
    },
    "pourPort": {
      "localPos": [
        0.133,
        0.383,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.03
    }
  }),
]);




function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }
function __w25bWrapHandle(buildFn, rules) {
  return function(...args) {
    let lastGrid = null;
    const ctxIdx = args.length >= 2 ? 1 : (args.length === 1 && args[0] && typeof args[0] === 'object' ? 0 : -1);
    if (ctxIdx >= 0 && args[ctxIdx] && typeof args[ctxIdx] === 'object') {
      const origInspect = args[ctxIdx].inspectGrid;
      args[ctxIdx] = {
        ...args[ctxIdx],
        inspectGrid: (g, name) => {
          __w25bTagGrid(g, rules);
          lastGrid = g;
          if (typeof origInspect === 'function') origInspect(g, name);
        },
      };
    }
    const res = buildFn(...args);
    if (res && res.object3D && lastGrid) {
      const mKeys = lastGrid.materialKeys;
      res.object3D.traverse?.((node) => {
        if (node && node.userData && node.userData.materialKey === 'matte_voxel') {
          node.userData.materialKey = mKeys[0] || rules.fallback;
        }
      });
    }
    return res;
  };
}

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 32 && h <= 58 && s > 0.34 && v > 0.45),
        __w25bRule('ashlar', (r,g,b,h,s,v) => s < 0.15 && v < 0.38),
      ]; rules.fallback = 'glaze'; return rules;
    })();
