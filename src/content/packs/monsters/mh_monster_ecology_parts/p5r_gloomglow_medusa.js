/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_gloomglow_medusa.js
 * Phase 5 Wave P5A04 - c6_mhe_part_gloomglow_medusa (幽光水母伞核结晶囊素材 / Gloomglow Medusa Part)
 *
 * Pure hard-surface micro-voxel monster ecology specimen (VS = 0.008m, groundOffsetY === 0):
 * - Octagonal abyssal-slate specimen base ring cinched with leather pads and riveted forged-brass
 *   containment straps and buckle clasps (metallic_forged) firmly grounded at y = 0.
 * - Eight-lobed scalloped calcified and crystallized medusa umbrella bell dome (translucent_crystal +
 *   layered ossified chitin ribs), with real hollow subumbrella cavity carved via g.clear().
 * - Eight primary helically coiled ossified tentacles descending from the scalloped bell rim to
 *   anchor onto the ground ring, plus four inner spiraling oral arms framing the central core.
 * - Faceted bioluminescent violet-indigo-cyan neural nucleus (emissive_rune + translucent_crystal)
 *   suspended inside the hollow bell and linked to radial glowing nerve veins.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhe_part_gloomglow_medusa';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.464, 0.656, 0.464]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'carvable_trophy',
      'relic',
      'mana_nucleus',
      'gloomglow_medusa',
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
  subcategory: 'monster_ecology_part',
  functionalSlotType: 'trophy_specimen',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_specimen',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.30, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_METAL = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_RUNE = 'emissive_rune';

// 22-shade abyssal slate, calcified chitin, crystallized bell, violet-indigo neural glow, leather & forged brass
const PAL = Object.freeze({
  // Abyssal slate specimen base
  slateDeep: 0x161824,
  slateMid: 0x24283b,
  slateEdge: 0x363c54,

  // Ossified tentacles & calcified umbrella ribs
  chitinDeep: 0x251a40,
  chitinDark: 0x3b2766,
  chitinMid: 0x55398c,
  chitinRidge: 0x7655b3,
  chitinPale: 0xa385d6,

  // Crystallized umbrella bell facets (translucent_crystal)
  crysDeep: 0x46237a,
  crysViolet: 0x6b3bb5,
  crysAmethyst: 0x8c5ee0,
  crysIndigo: 0x4b7be5,

  // Bioluminescent neural nucleus & nerve filaments (emissive_rune)
  glowViolet: 0x6d28d9,
  glowMagenta: 0xa855f7,
  glowIndigoCyan: 0x38bdf8,
  glowCore: 0xc4f5ff,

  // Forged brass specimen containment band & buckle clasps (metallic_forged)
  brassDark: 0x6b4e22,
  brassMid: 0xa37834,
  brassBright: 0xd9ae55,

  // Oiled leather cinch pads under brass buckles
  leatherDark: 0x362015,
  leatherMid: 0x523120,
  leatherLight: 0x70452e,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 72;
  const H = 90;
  const D = 72;
  const cx = 36;
  const cz = 36;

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

  const chitinShade = (x, y, z, boost = 0) => {
    const n = hash3(x, y, z);
    const rib = ((y + Math.floor((x + z) * 0.5)) % 4 + 4) % 4;
    if (boost > 0.75 || (rib === 0 && n > 0.55)) return PAL.chitinPale;
    if (boost > 0.35 || n > 0.65) return PAL.chitinRidge;
    if (boost < -0.25 || rib === 3) return PAL.chitinDeep;
    return n > 0.4 ? PAL.chitinMid : PAL.chitinDark;
  };

  // =========================================================================
  // 1. SPECIMEN BASE RING, LEATHER CINCH PADS & BRASS BUCKLE BAND (y = 0..10)
  // =========================================================================
  for (let y = 0; y <= 5; y += 1) {
    const rOuter = y <= 1 ? 21.5 : (y <= 3 ? 20.0 : 18.5);
    for (let z = cz - 23; z <= cz + 23; z += 1) {
      for (let x = cx - 23; x <= cx + 23; x += 1) {
        const ax = Math.abs(x - cx) / rOuter;
        const az = Math.abs(z - cz) / rOuter;
        // Octagonal stepped specimen plinth
        if (ax <= 1.0 && az <= 1.0 && ax + az <= 1.44) {
          const isRim = ax > 0.86 || az > 0.86 || ax + az > 1.32;
          const col = y === 5
            ? (isRim ? PAL.slateEdge : PAL.slateMid)
            : (isRim ? PAL.slateMid : PAL.slateDeep);
          put(x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // Carve recessed central specimen well inside plinth via g.clear()
  for (let y = 3; y <= 5; y += 1) {
    for (let z = cz - 12; z <= cz + 12; z += 1) {
      for (let x = cx - 12; x <= cx + 12; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= 10.5) {
          clearAt(x, y, z);
        }
      }
    }
  }

  // Forged-brass perimeter containment band encircling plinth at y = 2..4
  for (let a = 0; a < 120; a += 1) {
    const ang = (a / 120) * Math.PI * 2;
    const rad = 19.6;
    const bx = cx + Math.cos(ang) * rad;
    const bz = cz + Math.sin(ang) * rad;
    const isRivet = a % 10 === 0;
    put(bx, 2, bz, PAL.brassDark, MAT_METAL);
    put(bx, 3, bz, isRivet ? PAL.brassBright : PAL.brassMid, MAT_METAL);
    put(bx, 4, bz, PAL.brassDark, MAT_METAL);
  }

  // =========================================================================
  // 2. EIGHT-LOBED SCALLOPED CRYSTALLIZED UMBRELLA BELL DOME (y = 48..81)
  // =========================================================================
  // Outer scalloped dome built first, then inner subumbrella cavity carved cleanly with g.clear()
  const bellBaseY = 50;
  const bellTopY = 80;
  const bellH = bellTopY - bellBaseY;

  for (let y = bellBaseY - 4; y <= bellTopY + 1; y += 1) {
    const t = Math.max(0, Math.min(1, (y - bellBaseY) / bellH));
    // Flared bell profile: widest near t = 0.12, domed gracefully to apex at t = 1
    const baseR = 25.5 * Math.pow(Math.max(0, 1 - Math.pow(t, 1.85)), 0.56) + Math.sin(t * Math.PI) * 2.2;

    for (let dz = -29; dz <= 29; dz += 1) {
      for (let dx = -29; dx <= 29; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // 8 distinct scalloped umbrella lobes with crisp flute valleys
        const lobeWave = Math.cos(ang * 8);
        const lobeFactor = (1 - t * 0.72) * 3.1;
        const maxR = baseR + lobeWave * lobeFactor;

        // Scalloped lower skirt rim dips further down at each of the 8 lobe peaks
        const rimFloorY = bellBaseY - Math.round((lobeWave * 0.5 + 0.5) * 4.2);
        if (y < rimFloorY || dist > maxR) continue;

        const x = cx + dx;
        const z = cz + dz;
        const nearOuter = dist >= maxR - 3.6 || y >= bellTopY - 3;
        if (!nearOuter) continue;

        // 8 raised calcified chitin structural ribs running from apex down each lobe crest
        const onRib = lobeWave > 0.76 && dist > 3.5;
        const onValleyGroove = lobeWave < -0.78 && dist > 6.5;
        const isRimTrim = y <= rimFloorY + 2 && dist >= maxR - 2.6;

        if (onRib) {
          put(x, y, z, chitinShade(x, y, z, t > 0.65 ? 0.65 : 0.3), MAT_SOLID);
        } else if (isRimTrim) {
          // Glowing marginal rhopalia sensory trim along scalloped rim
          const col = lobeWave > 0.65 ? PAL.glowIndigoCyan : PAL.glowMagenta;
          put(x, y, z, col, MAT_RUNE);
        } else if (onValleyGroove && t > 0.15 && t < 0.88) {
          // Glowing radial nerve canal inlaid along each valley seam
          put(x, y, z, (y % 3 === 0) ? PAL.glowIndigoCyan : PAL.glowViolet, MAT_RUNE);
        } else {
          // Translucent crystallized amethyst-indigo bell facets
          const n = hash3(x, y, z);
          let col = PAL.crysViolet;
          if (t > 0.72) col = n > 0.45 ? PAL.crysAmethyst : PAL.crysIndigo;
          else if (dist > maxR - 1.5) col = PAL.crysIndigo;
          else if (n < 0.32) col = PAL.crysDeep;
          put(x, y, z, col, MAT_CRYSTAL);
        }
      }
    }
  }

  // Carve true hollow subumbrella dome interior via g.clear() so the suspended neural core is framed in open air
  for (let y = bellBaseY - 4; y <= bellTopY - 5; y += 1) {
    const t = Math.max(0, Math.min(1, (y - bellBaseY) / bellH));
    const innerR = 20.5 * Math.pow(Math.max(0, 1 - Math.pow(t, 1.85)), 0.58);
    for (let dz = -22; dz <= 22; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        if (Math.hypot(dx, dz) < innerR) {
          clearAt(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // Crown crystal crest & calcified apical rosette atop the umbrella dome (y = 77..82)
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const rx = cx + Math.cos(ang) * 4.5;
    const rz = cz + Math.sin(ang) * 4.5;
    fillSphere(rx, 79.5, rz, 1.8, 1.5, 1.8, PAL.chitinPale, MAT_SOLID);
  }
  fillSphere(cx, 80.5, cz, 2.8, 2.2, 2.8, PAL.glowIndigoCyan, MAT_RUNE);

  // =========================================================================
  // 3. CENTRAL MANUBRIUM STALK & FACETED BIOLUMINESCENT NEURAL CORE (y = 4..76)
  // =========================================================================
  // Central ossified support column anchoring the glowing neural nucleus from base plinth to bell ceiling
  for (let y = 3; y <= 76; y += 1) {
    const t = (y - 3) / 73;
    // Narrower waist, wider root socket & upper calyx
    const r = (y < 14) ? (4.6 - (y - 3) * 0.2) : (y > 62 ? (2.2 + (y - 62) * 0.16) : 2.1);
    const twist = t * Math.PI * 3.5;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const ang = Math.atan2(dz, dx) + twist;
          const isNerve = Math.cos(ang * 4) > 0.72 && d > r - 1.1;
          put(
            cx + dx,
            y,
            cz + dz,
            isNerve ? PAL.glowIndigoCyan : chitinShade(cx + dx, y, cz + dz, 0.2),
            isNerve ? MAT_RUNE : MAT_SOLID
          );
        }
      }
    }
  }

  // Faceted octahedral bioluminescent violet-indigo-cyan neural nucleus (y = 33..59)
  const coreY = 46;
  const coreH = 13.5;
  const coreMaxR = 11.5;

  for (let y = Math.floor(coreY - coreH); y <= Math.ceil(coreY + coreH); y += 1) {
    const dy = Math.abs(y - coreY) / coreH; // 0 at equator, 1 at top/bottom tips
    if (dy > 1.0) continue;
    const sliceR = coreMaxR * (1 - dy * 0.92);

    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        // Octahedral L1-blended faceted diamond cross-section
        const ang = Math.atan2(dz, dx);
        const octDist = (Math.abs(dx) + Math.abs(dz)) * 0.74 + Math.max(Math.abs(dx), Math.abs(dz)) * 0.26;
        if (octDist > sliceR) continue;

        const x = cx + dx;
        const z = cz + dz;
        const isShell = octDist >= sliceR - 2.1;
        const onRidge = Math.abs(Math.sin(ang * 4)) < 0.22 && octDist >= sliceR - 1.5;

        if (onRidge) {
          // Glowing bright cyan-white facet ribs
          put(x, y, z, dy < 0.45 ? PAL.glowCore : PAL.glowIndigoCyan, MAT_RUNE);
        } else if (isShell && dy > 0.42) {
          // Outer translucent amethyst crystal casing over upper/lower cones
          put(x, y, z, dy > 0.72 ? PAL.crysIndigo : PAL.crysAmethyst, MAT_CRYSTAL);
        } else {
          // Radiant bioluminescent violet-magenta-cyan neural core
          let col = PAL.glowMagenta;
          if (dy < 0.28 && octDist < sliceR * 0.65) col = PAL.glowCore;
          else if (dy < 0.52) col = PAL.glowIndigoCyan;
          else if (octDist > sliceR * 0.8) col = PAL.glowViolet;
          put(x, y, z, col, MAT_RUNE);
        }
      }
    }
  }

  // Four inner spiraling oral-arm filaments coiling around the neural nucleus from base to subumbrella ceiling
  for (let k = 0; k < 4; k += 1) {
    const baseAng = (k / 4) * Math.PI * 2 + Math.PI / 4;
    for (let s = 0; s <= 72; s += 1) {
      const f = s / 72;
      const y = 6 + f * 62;
      // Bulges outward around the neural core (f ~ 0.58)
      const rad = 5.5 + Math.sin(f * Math.PI) * 8.8;
      const ang = baseAng + f * Math.PI * 1.45;
      const ox = cx + Math.cos(ang) * rad;
      const oz = cz + Math.sin(ang) * rad;
      const rArm = 1.85 - Math.abs(f - 0.5) * 0.7;
      fillSphere(ox, y, oz, rArm, rArm * 0.9, rArm, (x, y2, z) => {
        if (s % 5 === 0) return PAL.glowMagenta;
        return chitinShade(x, y2, z, 0.45);
      }, s % 5 === 0 ? MAT_RUNE : MAT_SOLID);
    }
  }

  // =========================================================================
  // 4. EIGHT HELICALLY COILED OSSIFIED TENTACLES GROUNDED TO y = 0 (y = 0..52)
  // =========================================================================
  for (let i = 0; i < 8; i += 1) {
    const lobeAng = (i / 8) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const twistDir = isMajor ? 1 : -1;
    const steps = 84;

    for (let s = 0; s <= steps; s += 1) {
      const f = s / steps; // 0 at scalloped bell rim (y=49), 1 at ground coil (y=1)
      const y = 49 * (1 - f) + 1.0;

      // Sweeps gracefully inward near waist (f~0.45), then flares out into grounded spiral root claws at base
      const bellR = 23.2;
      const waistR = isMajor ? 15.8 : 18.2;
      const footR = isMajor ? 22.8 : 19.6;
      const rad = f < 0.5
        ? bellR + (waistR - bellR) * Math.sin(f * Math.PI)
        : waistR + (footR - waistR) * Math.pow((f - 0.5) * 2, 1.25);

      const ang = lobeAng + twistDir * (f * 0.92 + Math.sin(f * Math.PI * 2) * 0.14);
      const tx = cx + Math.cos(ang) * rad;
      const tz = cz + Math.sin(ang) * rad;

      // Articulated bone-chitin ridge beads along the ossified tentacle
      const nodule = Math.pow(Math.max(0, Math.cos(f * Math.PI * 10)), 6);
      const rTent = (isMajor ? 2.45 : 1.95) * (1 - f * 0.22) + nodule * 0.65;

      fillSphere(tx, y, tz, rTent, rTent * 0.95, rTent, (x, y2, z) => {
        if (nodule > 0.6) return PAL.chitinPale;
        return chitinShade(x, y2, z, isMajor ? 0.25 : 0.05);
      }, MAT_SOLID);

      // Glowing bioluminescent nematocyst bead on every second major nodule
      if (isMajor && s > 6 && s < steps - 8 && s % 12 === 0) {
        const gx = cx + Math.cos(ang) * (rad + rTent * 0.75);
        const gz = cz + Math.sin(ang) * (rad + rTent * 0.75);
        put(gx, y, gz, PAL.glowIndigoCyan, MAT_RUNE);
        put(gx, y + 1, gz, PAL.glowCore, MAT_RUNE);
      }

      // Grounded curled tip anchoring flush at y = 0..2
      if (f >= 0.90) {
        const curlT = (f - 0.90) / 0.10;
        const fx = cx + Math.cos(ang + twistDir * curlT * 0.35) * (rad + curlT * 2.2);
        const fz = cz + Math.sin(ang + twistDir * curlT * 0.35) * (rad + curlT * 2.2);
        fillSphere(fx, 1.2, fz, 1.9, 1.4, 1.9, (x, y2, z) => chitinShade(x, y2, z, 0.15), MAT_SOLID);
        put(fx, 0, fz, PAL.chitinDeep, MAT_SOLID);
      }
    }
  }

  // =========================================================================
  // 5. FOUR ARCHED FORGED-BRASS SPECIMEN STRAP BUCKLES & LEATHER PADS (y = 0..17)
  // =========================================================================
  // Cinching the 4 major tentacle legs firmly onto the octagonal specimen plinth
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + 0.72;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const px = cx + cosA * 19.5;
    const pz = cz + sinA * 19.5;

    // Leather cinch pad wrapping tentacle base at y = 6..13
    for (let y = 6; y <= 13; y += 1) {
      for (let t = -3; t <= 3; t += 1) {
        const lx = px - sinA * t;
        const lz = pz + cosA * t;
        const col = (Math.abs(t) === 3 || y === 6 || y === 13) ? PAL.leatherDark : (y % 2 === 0 ? PAL.leatherLight : PAL.leatherMid);
        fillSphere(lx, y, lz, 1.15, 0.85, 1.15, col, MAT_SOLID);
      }
    }

    // Forged-brass arched buckle clasp bolted from plinth base (y = 0) up over the leather strap (y = 15)
    for (let y = 0; y <= 15; y += 1) {
      const archOut = y >= 5 && y <= 13 ? 2.4 : 1.3;
      const bx = cx + cosA * (19.5 + archOut);
      const bz = cz + sinA * (19.5 + archOut);
      for (let t = -2; t <= 2; t += 1) {
        const cx2 = bx - sinA * t;
        const cz2 = bz + cosA * t;
        const isEdge = Math.abs(t) === 2 || y === 0 || y === 15;
        const isPin = t === 0 && (y === 3 || y === 10 || y === 14);
        put(cx2, y, cz2, isPin ? PAL.brassBright : (isEdge ? PAL.brassDark : PAL.brassMid), MAT_METAL);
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

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'chitin_shell' || k === '1') return defaultPreset;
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
        if (node && node.userData && (!node.userData.materialKey || /^matte(?:_|$)/.test(node.userData.materialKey))) {
          node.userData.materialKey = mKeys[0] || rules.fallback;
        }
      });
    }
    return res;
  };
}

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('emissive_rune', (r,g,b,h,s,v) => h >= 165 && h <= 215 && s > 0.38 && v > 0.50),
        __w25bRule('emissive_rune', (r,g,b,h,s,v) => h >= 285 && h <= 340 && s > 0.42 && v > 0.50),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 30 && h <= 58 && s > 0.42 && v > 0.40),
        __w25bRule('stone', (r,g,b,h,s,v) => s < 0.18 && v < 0.45),
      ]; rules.fallback = 'scale'; return rules;
    })();
