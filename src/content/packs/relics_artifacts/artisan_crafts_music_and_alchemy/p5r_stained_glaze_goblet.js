/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_stained_glaze_goblet.js
 * Phase 5 Wave P5A16 - c8_art_stained_glaze_goblet (Stained Glaze Goblet)
 * Wave-10C P0 Scale Polish: rescaled from 0.365m trophy to authentic handheld 0.170m goblet
 * at engine VS = 0.005m (34 voxels tall), 100% dry hollow bowl, zero static liquid, zero matte_voxel.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_stained_glaze_goblet';
export const entryId = id;

const VS = 0.005;
const SCALE_RATIO = 0.466; // 0.365m * 0.466 = 0.170m
const SIZE_M = Object.freeze([0.095, 0.17, 0.095]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'artisan_curio',
      'relic',
      'stained_glaze_goblet',
      'royal_chalice',
      'treasure',
    ]),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: SIZE_M }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'artisan_curio',
  functionalSlotType: 'ceremonial_goblet',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_curio',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.32 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.085, z: 0.06 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.44 }) }),
    }),
  ]),
});

const MAT_GLAZE = 'glaze';
const MAT_METAL = 'forged_metal';
const MAT_RUNE = 'emissive_rune';

const PAL = Object.freeze({
  goldDeep: 0x7d5914,
  goldMid: 0xbf8c24,
  goldBright: 0xedbe42,
  goldGlint: 0xffe585,
  cobaltDeep: 0x0f1c59,
  cobaltMid: 0x1b3794,
  cobaltBright: 0x2e5cd1,
  peacockDeep: 0x0c595e,
  peacockMid: 0x14918c,
  peacockBright: 0x36c7b6,
  flambePlum: 0x45124a,
  flambeViolet: 0x751a6b,
  flambeCrimson: 0xa82259,
  flambeRose: 0xd63c68,
  flambeBlush: 0xe87a98,
  glazeSky: 0x8eaad9,
  glazeMist: 0xc2d6f0,
  glazePearl: 0xebeff7,
  gemRuby: 0xff2e63,
  gemRose: 0xff80ab,
  gemEmerald: 0x2ee6c5,
  gemSapphire: 0x40c4ff,
  gemTopaz: 0xffe57f,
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

  const W = 28;
  const H = 36;
  const D = 28;
  const cx = 14;
  const cz = 14;

  const g = grid(W, H, D, VS);
  const paintCache = new Map();
  const sample = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = paintCache.get(key);
    if (!fn) { fn = paint(preset, hex); paintCache.set(key, fn); }
    return fn;
  };
  const put = (x, y, z, color, mat = MAT_GLAZE) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    if (mat === MAT_RUNE) g.set(ix, iy, iz, color, mat);
    else if (mat === MAT_METAL) g.set(ix, iy, iz, sample('metal', color)(ix, iy, iz), mat);
    else g.set(ix, iy, iz, sample('glaze', color)(ix, iy, iz), mat);
  };
  const clearAt = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.clear(ix, iy, iz);
  };

  const flambeGlaze = (x, y, z, theta, hNorm) => {
    const dripA = Math.sin(theta * 4 + Math.sin(y * 0.34) * 1.4) * 0.18;
    const dripB = Math.cos(theta * 7 - y * 0.45) * 0.10;
    const streak = Math.sin(theta * 11 + y * 0.18 + Math.cos(theta * 3) * 1.6);
    const band = Math.max(0, Math.min(1, hNorm + dripA + dripB));
    const n = hash3(x, y, z);
    if (streak > 0.86 && hNorm > 0.18 && hNorm < 0.86) return n > 0.5 ? PAL.glazePearl : PAL.glazeMist;
    if (streak > 0.72 && hNorm > 0.22 && hNorm < 0.82) return PAL.glazeSky;
    if (band < 0.24) return n > 0.45 ? PAL.cobaltMid : PAL.cobaltDeep;
    if (band < 0.40) return n > 0.5 ? PAL.cobaltBright : PAL.peacockDeep;
    if (band < 0.58) return n > 0.45 ? PAL.peacockBright : PAL.peacockMid;
    if (band < 0.74) return n > 0.5 ? PAL.flambeViolet : PAL.flambePlum;
    if (band < 0.88) return n > 0.45 ? PAL.flambeRose : PAL.flambeCrimson;
    return n > 0.4 ? PAL.flambeBlush : PAL.flambeRose;
  };

  // 1. Eight-lobed foliate gilded-gold chalice foot (y = 0..5) -> 0.025m base
  for (let y = 0; y <= 5; y += 1) {
    const t = y / 5;
    const baseR = y === 0 ? 8.6 : y === 1 ? 8.1 : 7.6 * Math.pow(1 - (y - 1) / 4.4, 0.82) + 2.3;
    const lobeAmp = (1 - t * 0.75) * 1.05;
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const lobe = Math.cos(theta * 8);
        const rMax = baseR + lobe * lobeAmp;
        if (dist > rMax) continue;
        const isSurface = dist >= rMax - 1.1;
        const onRib = Math.abs(Math.sin(theta * 4)) < 0.18;
        if (isSurface && y >= 2 && y <= 4 && lobe > 0.2 && !onRib) {
          put(cx + dx, y, cz + dz, flambeGlaze(cx + dx, y, cz + dz, theta, (y - 2) / 3), MAT_GLAZE);
        } else {
          const col = (onRib || y === 5) ? PAL.goldGlint : (y === 0 ? PAL.goldDeep : PAL.goldBright);
          put(cx + dx, y, cz + dz, col, MAT_METAL);
        }
      }
    }
  }
  // Hollow foot underside (y = 0..1)
  for (let y = 0; y <= 1; y += 1) {
    for (let dz = -6; dz <= 6; dz += 1) for (let dx = -6; dx <= 6; dx += 1) {
      if (Math.hypot(dx, dz) < 5.6 - y * 1.1) clearAt(cx + dx, y, cz + dz);
    }
  }

  const footGems = [PAL.gemRuby, PAL.gemEmerald, PAL.gemSapphire, PAL.gemTopaz];
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    put(cx + Math.cos(ang) * 8.4, 1, cz + Math.sin(ang) * 8.4, footGems[i % 4], MAT_RUNE);
  }

  // 2. Beaded baluster stem & jeweled knop (y = 6..16)
  for (let y = 6; y <= 16; y += 1) {
    let r = 2.4;
    let lobeAmp = 0;
    if (y === 7 || y === 14) r = 3.2;
    else if (y >= 8 && y <= 13) {
      const kt = (y - 8) / 5;
      r = 2.5 + Math.sin(kt * Math.PI) * 1.9;
      lobeAmp = Math.sin(kt * Math.PI) * 0.55;
    } else if (y >= 15) {
      const ct = (y - 15) / 1;
      r = 2.9 + ct * 2.8;
      lobeAmp = 0.5;
    }
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const rMax = r + Math.cos(theta * 8) * lobeAmp;
        if (dist > rMax) continue;
        const isBead = (y === 7 || y === 14) && dist >= rMax - 0.9;
        const col = isBead ? PAL.goldGlint : PAL.goldMid;
        put(cx + dx, y, cz + dz, col, MAT_METAL);
      }
    }
  }
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    put(cx + Math.cos(ang) * 4.7, 11, cz + Math.sin(ang) * 4.7, i % 2 === 0 ? PAL.gemRuby : PAL.gemEmerald, MAT_RUNE);
  }

  // 3. Kiln-transmutation flambe glaze chalice bowl & gold filigree (y = 16..33 => 34 voxels tall = 0.170m)
  const cupBaseY = 16;
  const cupTopY = 33;
  const cupH = cupTopY - cupBaseY;
  const cupOuterRadius = (y) => {
    const t = (y - cupBaseY) / cupH;
    return 5.0 + Math.pow(t, 0.62) * 3.8 + Math.pow(Math.max(0, t - 0.65), 1.6) * 2.4;
  };
  for (let y = cupBaseY; y <= cupTopY; y += 1) {
    const t = (y - cupBaseY) / cupH;
    const outerR = cupOuterRadius(y);
    const innerR = Math.max(0, outerR - 1.7);
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR) continue;
        const theta = Math.atan2(dz, dx);
        const isOuterSurf = dist >= outerR - 1.1;
        const isInnerSurf = y >= cupBaseY + 2 && dist <= innerR + 0.8;
        const sector = (((theta + Math.PI / 8) % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8;
        const sectorNorm = Math.abs(sector) / (Math.PI / 8);
        const archPeakT = 0.80 - sectorNorm * 0.24;
        const onLip = y >= cupTopY - 1;
        const onVerticalRib = isOuterSurf && sectorNorm > 0.84 && t < 0.84;
        const onPointedArch = isOuterSurf && Math.abs(t - archPeakT) < 0.06;
        const onLowerCalyx = isOuterSurf && t <= 0.18;
        if (onLip || onVerticalRib || onPointedArch || onLowerCalyx) {
          put(cx + dx, y, cz + dz, y === cupTopY ? PAL.goldGlint : PAL.goldBright, MAT_METAL);
        } else if (isInnerSurf) {
          put(cx + dx, y, cz + dz, y > 26 ? PAL.goldBright : PAL.goldMid, MAT_METAL);
        } else {
          put(cx + dx, y, cz + dz, flambeGlaze(cx + dx, y, cz + dz, theta, t), MAT_GLAZE);
        }
      }
    }
  }
  // Hollow dry bowl cavity (100% empty, zero static liquid)
  for (let y = cupBaseY + 3; y <= cupTopY; y += 1) {
    const clearR = Math.max(0, cupOuterRadius(y) - 1.75);
    for (let dz = -10; dz <= 10; dz += 1) for (let dx = -10; dx <= 10; dx += 1) {
      if (Math.hypot(dx, dz) < clearR) clearAt(cx + dx, y, cz + dz);
    }
  }
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const peakR = cupOuterRadius(29) + 0.4;
    put(cx + Math.cos(ang) * peakR, 29, cz + Math.sin(ang) * peakR, footGems[i % 4], MAT_RUNE);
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

const r3 = (v) => Number((v * SCALE_RATIO).toFixed(4));
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c8_art_stained_glaze_goblet_vessel',
    kind: 'beverage_vessel',
    closedShell: true,
    initialMass: 0,
    capacityLiters: Number((4.195 * Math.pow(SCALE_RATIO, 3)).toFixed(4)),
    floorY: r3(0.066),
    rimY: r3(0.31),
    innerBoundsM: Object.freeze({
      min: Object.freeze([r3(-0.074), r3(0.066), r3(-0.074)]),
      max: Object.freeze([r3(0.074), r3(0.31), r3(0.074)]),
    }),
    fillPort: Object.freeze({ localPos: Object.freeze([0, r3(0.31), 0]), normal: Object.freeze([0, 1, 0]), radiusM: r3(0.063) }),
    pourPort: Object.freeze({ localPos: Object.freeze([r3(0.067), r3(0.31), 0]), normal: Object.freeze([0.707, 0.707, 0]), radiusM: r3(0.026) }),
  }),
]);
