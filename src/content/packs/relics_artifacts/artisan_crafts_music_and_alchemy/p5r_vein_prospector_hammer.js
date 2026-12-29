/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_vein_prospector_hammer.js
 * Phase 5 Wave P5A16 - c8_art_vein_prospector_hammer (探矿脉岩地质锤 / Vein Prospector Hammer)
 *
 * Pure hard-surface micro-voxel artisan curio (VS = 0.005m, groundOffsetY === 0):
 * - Fractured dark slate-basalt ore rock specimen with inlaid gold ore vein and amber mineral
 *   crystals resting solidly at y = 0, naturally propping the hammer head at a display pitch.
 * - Turned walnut handle with spiraled tanned-leather anti-slip grip wrap, forged-brass pommel
 *   cap (pierced lanyard eye via g.clear()) grounded at y = 0, and riveted brass neck langets
 *   (metallic_forged).
 * - Dual-ended forged-steel geological hammer head featuring a chamfered square flat striking
 *   face, a slender curved chisel-pick point, and a glowing vein-sensing amber crystal eye
 *   (emissive_rune + translucent_crystal) set in a chased brass bezel on the hammer neck.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_vein_prospector_hammer';
export const entryId = id;

const VS = 0.005; // 5mm artisan prospector tool micro-voxel scale
const SIZE_M = Object.freeze([0.390, 0.140, 0.215]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'artisan_curio',
      'relic',
      'prospector_hammer',
      'geology_tool',
      'alchemy_curio',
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
  functionalSlotType: 'prospector_tool_specimen',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_curio',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.10, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.70 }) }),
    }),
  ]),
});

const MAT_SOLID = 'stone';
const MAT_WOOD = 'timber';
const MAT_LEATHER = 'fur';
const MAT_STEEL = 'forged_metal';
const MAT_METAL = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_RUNE = 'emissive_rune';

// 22-shade ore bedrock, walnut wood, spiraled leather wrap, forged steel, chased brass & amber vein-sensing crystal
const PAL = Object.freeze({
  // Fractured slate-basalt ore rock specimen
  rockVoid: 0x1b1e24,
  rockDark: 0x2d323b,
  rockMid: 0x454c59,
  rockEdge: 0x646d7d,

  // Turned walnut wood hammer handle
  walnutDeep: 0x2b170e,
  walnutDark: 0x4a2919,
  walnutMid: 0x693c24,
  walnutLight: 0x8a5334,

  // Spiraled tanned-leather anti-slip grip wrap
  leatherDark: 0x3d1f12,
  leatherMid: 0x63341d,
  leatherLight: 0x874a28,

  // Forged-steel hammer head, square poll & chisel pick (metallic_forged)
  steelDark: 0x252b36,
  steelMid: 0x424c5c,
  steelLight: 0x717f94,
  steelEdge: 0xb5c4d6,

  // Forged-brass pommel cap, collar rings, bezel & rock gold vein (metallic_forged)
  brassDark: 0x78551a,
  brassMid: 0xb8862b,
  brassBright: 0xedc051,

  // Vein-sensing amber crystal eye & glowing mineral specks (emissive_rune)
  amberDeep: 0xd96b0b,
  amberBright: 0xffaa1f,
  amberCore: 0xfff08a,

  // Translucent faceted amber crystal outer dome (translucent_crystal)
  amberGlass: 0xff9924,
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

  const W = 92;
  const H = 44;
  const D = 56;
  const cz = 28;

  const rawG = grid(W, H, D, VS);
  rawG.materialKeys = ['stone'];
  rawG._matIndexByKey = new Map([['stone', 1]]);
  const g = _w7CraftPaint(rawG, 'ashlar');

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

  const walnutShade = (x, y, z, boost = 0) => {
    const grain = Math.sin(x * 0.14 + Math.sin(y * 0.45) * 1.4);
    const n = hash3(Math.round(x), Math.round(y), Math.round(z));
    if (boost > 0.55 || grain > 0.6) return n > 0.45 ? PAL.walnutLight : PAL.walnutMid;
    if (boost < -0.3 || grain < -0.6) return n > 0.45 ? PAL.walnutDark : PAL.walnutDeep;
    return n > 0.5 ? PAL.walnutMid : PAL.walnutDark;
  };

  const steelShade = (x, y, z, boost = 0) => {
    const n = hash3(Math.round(x), Math.round(y), Math.round(z));
    if (boost > 0.72) return PAL.steelEdge;
    if (boost > 0.32) return n > 0.45 ? PAL.steelLight : PAL.steelMid;
    if (boost < -0.3) return PAL.steelDark;
    return n > 0.5 ? PAL.steelMid : PAL.steelDark;
  };

  // =========================================================================
  // 1. MINIATURE FRACTURED ORE ROCK SPECIMEN SUPPORT (y = 0..17, x = 56..82)
  // =========================================================================
  const rockCx = 68;
  const rockCz = cz + 2;

  for (let y = 0; y <= 17; y += 1) {
    const t = y / 17;
    const rx = 14.5 * (1 - t * 0.38);
    const rz = 13.5 * (1 - t * 0.34);
    for (let z = rockCz - 15; z <= rockCz + 15; z += 1) {
      for (let x = rockCx - 16; x <= rockCx + 16; x += 1) {
        const dx = (x - rockCx) / rx;
        const dz = (z - rockCz) / rz;
        const ang = Math.atan2(dz, dx);
        // Angular cleaved rock-facet profile (multi-plane basalt/slate cleavage)
        const facet = 1 + Math.cos(ang * 5 + 0.4) * 0.14 + Math.sin(ang * 3 - y * 0.12) * 0.10;
        const d = Math.hypot(dx, dz) / facet;
        if (d > 1.0) continue;

        // Diagonal gold-ore & amber-quartz mineral vein splitting through the rock
        const veinDist = Math.abs((x - rockCx) * 0.65 + (z - rockCz) * 0.75 - (y - 7) * 0.8);
        const isVein = veinDist < 1.35 && d > 0.65;
        const isAmberNodule = isVein && (y % 4 === 0);

        if (isAmberNodule) {
          put(x, y, z, PAL.amberBright, MAT_RUNE);
        } else if (isVein) {
          put(x, y, z, y > 10 ? PAL.brassBright : PAL.brassMid, MAT_METAL);
        } else {
          const isEdge = d > 0.86 || y >= 15;
          const n = hash3(x, y, z);
          const col = isEdge
            ? (n > 0.45 ? PAL.rockEdge : PAL.rockMid)
            : (y <= 3 ? PAL.rockVoid : (n > 0.5 ? PAL.rockMid : PAL.rockDark));
          put(x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // Two small amber crystal shards jutting from the front-right ore vein on the rock
  for (let s = 0; s <= 6; s += 1) {
    const f = s / 6;
    fillSphere(rockCx + 8 + f * 3.5, 9 + f * 4.5, rockCz + 5 + f * 2.5, 1.4 - f * 0.8, 1.4 - f * 0.8, 1.4 - f * 0.8, f > 0.6 ? PAL.amberCore : PAL.amberBright, MAT_RUNE);
    fillSphere(rockCx + 10 + f * 2.5, 6 + f * 3.0, rockCz + 2 - f * 2.0, 1.2 - f * 0.7, 1.2 - f * 0.7, 1.2 - f * 0.7, PAL.amberGlass, MAT_CRYSTAL);
  }

  // =========================================================================
  // 2. OBLIQUE TURNED WALNUT HANDLE, LEATHER GRIP & BRASS POMMEL (y = 0..22)
  // =========================================================================
  // Handle rests solidly from grounded brass pommel (x=12, y=3.5, z=30) up onto the ore rock (x=66, y=20.5, z=27)
  const pStart = [12, 3.6, cz + 2];
  const pEnd = [67, 20.5, cz - 1];
  const hxDir = pEnd[0] - pStart[0];
  const hyDir = pEnd[1] - pStart[1];
  const hzDir = pEnd[2] - pStart[2];
  const hLen = Math.hypot(hxDir, hyDir, hzDir);
  const ux = hxDir / hLen;
  const uy = hyDir / hLen;
  const uz = hzDir / hLen;

  // Orthonormal cross-section vectors (v = up-normal, w = side-normal)
  const vx = -uy;
  const vy = ux;
  const vz = 0;
  const vMag = Math.hypot(vx, vy) || 1;
  const nvx = vx / vMag;
  const nvy = vy / vMag;
  const nvz = vz;
  const nwx = uy * nvz - uz * nvy;
  const nwy = uz * nvx - ux * nvz;
  const nwz = ux * nvy - uy * nvx;

  const H_STEPS = 110;
  for (let i = 0; i <= H_STEPS; i += 1) {
    const t = i / H_STEPS;
    const px = pStart[0] + hxDir * t;
    const py = pStart[1] + hyDir * t;
    const pz = pStart[2] + hzDir * t;

    // Ergonomic oval handle profile: flared pommel, sculpted grip swell, slender waist, thick neck collar
    const gripSwell = t > 0.14 && t < 0.56 ? Math.sin(((t - 0.14) / 0.42) * Math.PI) * 0.65 : 0;
    const rVert = 3.2 + gripSwell - (t > 0.56 && t < 0.82 ? 0.45 : 0) + (t > 0.84 ? 0.5 : 0);
    const rSide = rVert * 0.78;

    const inPommel = t < 0.11;
    const inLowerFerrule = t >= 0.11 && t < 0.15;
    const inLeatherGrip = t >= 0.15 && t <= 0.55;
    const inUpperFerrule = t > 0.55 && t <= 0.59;
    const inNeckCollar = t >= 0.84;

    const rMax = Math.ceil(rVert + 1);
    for (let b = -rMax; b <= rMax; b += 1) {
      for (let a = -rMax; a <= rMax; a += 1) {
        const d = Math.hypot(a / rVert, b / rSide);
        if (d > 1.0) continue;

        const gx = px + nvx * a + nwx * b;
        const gy = Math.max(0, Math.round(py + nvy * a + nwy * b));
        const gz = pz + nvz * a + nwz * b;
        const theta = Math.atan2(b, a);

        if (inPommel || inLowerFerrule || inUpperFerrule) {
          const isBead = Math.abs(t - 0.13) < 0.012 || Math.abs(t - 0.57) < 0.012 || t < 0.03;
          put(gx, gy, gz, isBead ? PAL.brassBright : (a < -1 ? PAL.brassDark : PAL.brassMid), MAT_METAL);
        } else if (inNeckCollar && d > 0.72) {
          // Forged-brass & riveted cheek langet collar reinforcing hammer neck
          const isRivet = Math.abs(t - 0.90) < 0.018 && Math.abs(a) < 1.2;
          put(gx, gy, gz, isRivet ? PAL.brassBright : (Math.abs(b) > rSide * 0.55 ? PAL.brassMid : PAL.steelMid), isRivet || Math.abs(b) > rSide * 0.55 ? MAT_METAL : MAT_STEEL);
        } else if (inLeatherGrip && d > 0.74) {
          // Spiraled tanned-leather anti-slip wrap with diagonal seam ridges
          const spiral = Math.sin(t * Math.PI * 26 + theta * 1.5);
          const col = spiral > 0.65 ? PAL.leatherLight : (spiral < -0.55 ? PAL.leatherDark : PAL.leatherMid);
          put(gx, gy, gz, col, MAT_LEATHER);
        } else {
          put(gx, gy, gz, walnutShade(gx, gy, gz, a / rVert * 0.6), MAT_WOOD);
        }
      }
    }
  }

  // Ensure grounded brass pommel rests cleanly flush on y = 0..2 with pierced lanyard loop (g.clear())
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -3; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dz) <= 2.8) {
        put(pStart[0] + dx, 0, pStart[2] + dz, PAL.brassDark, MAT_METAL);
        put(pStart[0] + dx, 1, pStart[2] + dz, PAL.brassMid, MAT_METAL);
      }
    }
  }
  // Pierced brass lanyard eye ring extending from rear of pommel (x = 7..11, y = 1..5)
  for (let a = 0; a < 20; a += 1) {
    const ang = (a / 20) * Math.PI * 2;
    const lx = pStart[0] - 3.5 + Math.cos(ang) * 2.4;
    const ly = 2.6 + Math.sin(ang) * 2.2;
    put(lx, Math.max(0, Math.round(ly)), pStart[2], a % 3 === 0 ? PAL.brassBright : PAL.brassMid, MAT_METAL);
  }
  clearAt(pStart[0] - 3, 2, pStart[2]);
  clearAt(pStart[0] - 4, 3, pStart[2]);

  // =========================================================================
  // 3. DUAL-ENDED FORGED-STEEL HAMMER HEAD & AMBER VEIN-SENSING CRYSTAL EYE
  // =========================================================================
  // Centered around pEnd = [67, 20.5, cz - 1], spanning across Z (flat square poll at +Z, slender chisel-pick at -Z)
  const headX = pEnd[0];
  const headY = pEnd[1];
  const headZ = pEnd[2];

  // Central octagonal forged-steel hammer eye boss (z = headZ - 6 .. headZ + 6)
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.72);
        if (oct > 5.8) continue;
        const x = headX + dx;
        const y = Math.round(headY + dy);
        const z = headZ + dz;
        const isChamfer = oct > 4.8 || Math.abs(dz) === 6;
        put(x, y, z, steelShade(x, y, z, isChamfer ? 0.55 : dy / 6 * 0.4), MAT_STEEL);
      }
    }
  }

  // Carve circular socket recesses on top/front cheek & insert glowing amber vein-sensing crystal eye!
  for (const sSide of [-1, 1]) {
    // Recess cheek eye cavity via g.clear()
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        if (Math.hypot(dy, dz) <= 3.2) {
          clearAt(headX + sSide * 5, Math.round(headY + dy), headZ + dz);
          clearAt(headX + sSide * 6, Math.round(headY + dy), headZ + dz);
        }
      }
    }
    // Chased octagonal forged-brass eye bezel ring (brass)
    for (let a = 0; a < 24; a += 1) {
      const ang = (a / 24) * Math.PI * 2;
      const by = headY + Math.sin(ang) * 3.8;
      const bz = headZ + Math.cos(ang) * 3.8;
      put(headX + sSide * 5.8, by, bz, a % 4 === 0 ? PAL.brassBright : PAL.brassMid, MAT_METAL);
    }
    // Glowing amber vein-sensing crystal eye core (emissive_rune) + translucent faceted outer dome
    fillSphere(headX + sSide * 5.2, headY, headZ, 1.8, 2.5, 2.5, (x, y, z, _dx, dy, dz) => (
      Math.hypot(dy, dz) < 0.52 ? PAL.amberCore : (Math.hypot(dy, dz) < 0.8 ? PAL.amberBright : PAL.amberDeep)
    ), MAT_RUNE);
    fillSphere(headX + sSide * 6.5, headY, headZ, 1.2, 2.0, 2.0, PAL.amberGlass, MAT_CRYSTAL);
  }

  // Also set a secondary upward-facing glowing amber crystal lens on top crown of the hammer head!
  for (let a = 0; a < 20; a += 1) {
    const ang = (a / 20) * Math.PI * 2;
    put(headX + Math.cos(ang) * 3.2, headY + 6, headZ + Math.sin(ang) * 3.2, PAL.brassBright, MAT_METAL);
  }
  fillSphere(headX, headY + 6.2, headZ, 2.2, 1.3, 2.2, (x, y, z, dx, _dy, dz) => (
    Math.hypot(dx, dz) < 0.55 ? PAL.amberCore : PAL.amberBright
  ), MAT_RUNE);

  // +Z END: Heavy Chamfered Square Flat Forged-Steel Striking Face (平击方锻钢面, z = headZ + 6 .. headZ + 18)
  for (let s = 1; s <= 12; s += 1) {
    const f = s / 12; // 0 = neck, 1 = flat striking face
    // Slight waisted neck fuller at f = 0.25, flaring cleanly into crisp square impact poll at f = 0.7..1.0
    const half = f < 0.4 ? (4.6 - Math.sin(f / 0.4 * Math.PI) * 0.8) : (4.6 + (f - 0.4) * 1.6);
    const z = headZ + 6 + s;
    const isFace = s === 12;
    const isBevel = s === 11;
    for (let dy = -Math.ceil(half); dy <= Math.ceil(half); dy += 1) {
      for (let dx = -Math.ceil(half); dx <= Math.ceil(half); dx += 1) {
        const bevelCut = (isFace || isBevel) ? 1.45 : 1.65;
        if (Math.abs(dx) <= half && Math.abs(dy) <= half && Math.abs(dx) + Math.abs(dy) <= half * bevelCut) {
          const isRim = Math.abs(dx) >= half - 1 || Math.abs(dy) >= half - 1;
          const col = isFace
            ? (isRim ? PAL.steelEdge : PAL.steelLight)
            : (isBevel ? PAL.steelEdge : steelShade(headX + dx, headY + dy, z, dy / half * 0.5));
          put(headX + dx, headY + dy, z, col, MAT_STEEL);
        }
      }
    }
  }

  // -Z END: Slender Curved Chisel-Pick Point (修长尖凿镐尖, z = headZ - 6 .. headZ - 24)
  for (let s = 1; s <= 36; s += 1) {
    const f = s / 36; // 0 = neck, 1 = razor chisel-pick tip
    const pz = headZ - 6 - f * 18.5;
    // Gentle predatory geological pick curve dipping slightly downward toward the tip
    const py = headY - Math.pow(f, 1.8) * 4.5;
    const halfX = Math.max(0.65, 4.4 * Math.pow(1 - f * 0.86, 0.9));
    const halfY = Math.max(0.55, 4.2 * Math.pow(1 - f * 0.88, 1.1));

    for (let dy = -Math.ceil(halfY); dy <= Math.ceil(halfY); dy += 1) {
      for (let dx = -Math.ceil(halfX); dx <= Math.ceil(halfX); dx += 1) {
        const nx = dx / halfX;
        const ny = dy / halfY;
        // Diamond-beveled chisel pick cross-section with crisp central dorsal spine
        if (Math.abs(nx) * 0.88 + Math.abs(ny) * 0.88 <= 1.0) {
          const isSpine = Math.abs(nx) < 0.25 || f > 0.78;
          const col = isSpine ? PAL.steelEdge : steelShade(headX + dx, py + dy, pz, ny * 0.5 + f * 0.35);
          put(headX + dx, py + dy, pz, col, MAT_STEEL);
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(targetId, g, finishOpts, {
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

function _w7CraftPaint(g, defaultPreset = 'metal') {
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
export const kineticParts = Object.freeze([]);
