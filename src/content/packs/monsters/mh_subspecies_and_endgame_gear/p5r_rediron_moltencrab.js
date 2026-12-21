/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_rediron_moltencrab.js
 * Phase 5 Wave P5A20 - c8_end_part_rediron_moltencrab (赤铁熔岩蟹灼铁重螯素材 / Rediron Moltencrab Part)
 *
 * Pure hard-surface micro-voxel endgame subspecies monster specimen (VS = 0.008m, groundOffsetY === 0):
 * - Grounded slag-basalt & riveted cast-iron specimen cradle (metallic_forged) with carved under-archways (g.clear()).
 * - Segmented carpus wrist joint and massive heavy propodus claw palm clad in stepped overlapping red-iron
 *   forged armor plates, incandescent molten-iron fissure seams (emissive_rune), and 3 carved dorsal furnace
 *   exhaust vents (g.clear() cavities with white-hot glowing throats).
 * - Slightly open dual-finger heavy pincer jaws with carved inner bite gap (g.clear()), forged-iron hinge boss,
 *   and 10 interlocking red-hot serrated crushing teeth.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_end_part_rediron_moltencrab';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.648, 0.376, 0.264]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'breakable_part',
      'endgame_trophy',
      'relic',
      'rediron_moltencrab',
      'molten_pincer',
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
  subcategory: 'endgame_monster_part',
  functionalSlotType: 'trophy_specimen',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_specimen',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.21, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    }),
  ]),
});

// Valid engine material channels
const MAT_SOLID = 1;
const MAT_METAL = 'metallic_forged';
const MAT_RUNE = 'emissive_rune';
const MAT_CRYSTAL = 'translucent_crystal';

// 22-shade flat integer hex palette (zero 0x000000)
const PAL = Object.freeze({
  // Slag-basalt & scorched cast-iron (6)
  basaltVoid: 0x1a1718,
  ironCharcoal: 0x292527,
  ironGunmetal: 0x3f3b3e,
  steelBevel: 0x5c575c,
  slagUmber: 0x45322c,
  ashIron: 0x736b6e,

  // Stepped red-iron forged crab armor (6)
  redIronVoid: 0x471c19,
  redIronDark: 0x6b2620,
  redIronMid: 0x943328,
  redIronCherry: 0xb8402e,
  redIronBright: 0xd95538,
  copperRivet: 0xa66538,

  // Incandescent molten-iron seams, furnace vents & hot teeth (6)
  emberCrimson: 0xbd1e14,
  magmaRed: 0xe63517,
  moltenOrange: 0xff621a,
  furnaceAmber: 0xff9426,
  solarGold: 0xffca4a,
  whiteHotCore: 0xfff3c4,

  // Heat-tarnished bronze & ember crystal accents (4)
  bronzeDark: 0x5c4223,
  bronzeMid: 0x8c6635,
  emberRuby: 0x9e1b1b,
  amberCrystal: 0xe07b24,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function resolveBuildArgs(idOrCtx, maybeCtx) {
  if (typeof idOrCtx === 'string') {
    return { targetId: idOrCtx, ctx: maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {} };
  }
  if (idOrCtx && typeof idOrCtx === 'object') {
    return { targetId: id, ctx: idOrCtx };
  }
  return { targetId: id, ctx: {} };
}

export function build(idOrCtx = {}, maybeCtx) {
  const { targetId, ctx } = resolveBuildArgs(idOrCtx, maybeCtx);
  const lod = Number.isInteger(ctx.lodLevel)
    ? ctx.lodLevel
    : (Number.isInteger(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 92;
  const H = 58;
  const D = 52;
  const cx = 44;
  const cz = 26;

  const g = _w7CraftPaint(grid(W, H, D, VS));

  const setV = (x, y, z, color, mat = MAT_SOLID) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || xi >= W || yi < 0 || yi >= H || zi < 0 || zi >= D) return;
    g.set(xi, yi, zi, color, mat);
  };

  const clearV = (x, y, z) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || xi >= W || yi < 0 || yi >= H || zi < 0 || zi >= D) return;
    g.clear(xi, yi, zi);
  };

  const stampSegment = (p0, p1, radiusFn, colorFn, matFn) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz);
    const steps = Math.max(2, Math.ceil(len * 2.2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = p0[0] + dx * t;
      const py = p0[1] + dy * t;
      const pz = p0[2] + dz * t;
      const r = typeof radiusFn === 'function' ? radiusFn(t) : radiusFn;
      const ri = Math.ceil(r + 0.3);
      for (let ox = -ri; ox <= ri; ox++) {
        for (let oy = -ri; oy <= ri; oy++) {
          for (let oz = -ri; oz <= ri; oz++) {
            const x = Math.round(px + ox);
            const y = Math.round(py + oy);
            const z = Math.round(pz + oz);
            const d = Math.hypot(x - px, y - py, z - pz);
            if (d <= r) {
              const col = typeof colorFn === 'function' ? colorFn(x, y, z, t, d) : colorFn;
              const mat = typeof matFn === 'function' ? matFn(x, y, z, t, d) : matFn;
              setV(x, y, z, col, mat);
            }
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. SLAG-BASALT & RIVETED CAST-IRON SPECIMEN CRADLE (y = 0..12)
  // =========================================================================
  for (let y = 0; y <= 4; y++) {
    const rx = y === 0 ? 31.5 : (y === 4 ? 28.5 : 30.0);
    const rz = y === 0 ? 16.5 : (y === 4 ? 14.0 : 15.2);
    for (let x = cx - 33; x <= cx + 33; x++) {
      for (let z = cz - 18; z <= cz + 18; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const chamfer = (dx / rx) * 0.72 + (dz / rz) * 0.72;
        if (dx > rx || dz > rz || chamfer > 1.06) continue;

        const onEdge = dx >= rx - 1.5 || dz >= rz - 1.5 || chamfer >= 0.99;
        const h = hash3(x, y, z);
        if (onEdge) {
          const col = y === 4 ? PAL.copperRivet : (y === 0 ? PAL.ironCharcoal : PAL.ironGunmetal);
          setV(x, y, z, col, MAT_METAL);
        } else {
          const col = y === 0 ? PAL.basaltVoid : (h > 0.55 ? PAL.slagUmber : PAL.ironCharcoal);
          setV(x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // Carve twin recessed under-arch reliefs along front & back of baseplate (g.clear())
  for (let y = 0; y <= 1; y++) {
    for (const xOff of [-12, 12]) {
      for (let ox = -5; ox <= 5; ox++) {
        if (y === 1 && Math.abs(ox) >= 4) continue;
        for (let z = cz - 17; z <= cz + 17; z++) {
          if (Math.abs(z - cz) >= 10) {
            clearV(cx + xOff + ox, y, z);
          }
        }
      }
    }
  }

  // Four riveted bronze-iron corner feet + two heavy cast-iron cradle yokes (y = 4..14)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      stampSegment(
        [cx + sx * 25.0, 0, cz + sz * 12.2],
        [cx + sx * 23.0, 5.2, cz + sz * 10.6],
        1.7,
        (_x, y) => (y >= 4 ? PAL.bronzeMid : PAL.bronzeDark),
        MAT_METAL
      );
    }
  }
  // Rear yoke supporting carpus wrist joint (x = cx - 23)
  for (const sz of [-1, 1]) {
    stampSegment(
      [cx - 23, 4, cz + sz * 5.5],
      [cx - 25, 16, cz + sz * 8.0],
      2.1,
      (_x, y) => (y >= 13 ? PAL.copperRivet : PAL.ironGunmetal),
      MAT_METAL
    );
  }
  // Front yoke cradling heavy claw palm belly (x = cx - 3)
  for (const sz of [-1, 1]) {
    stampSegment(
      [cx - 3, 4, cz + sz * 6.5],
      [cx - 3, 14, cz + sz * 10.2],
      2.3,
      (_x, y) => (y >= 12 ? PAL.copperRivet : PAL.ironGunmetal),
      MAT_METAL
    );
  }
  // Central forged-iron belly stanchion connecting palm directly to base (y = 4..13)
  stampSegment(
    [cx - 8, 4, cz],
    [cx - 8, 13.5, cz],
    3.6,
    PAL.ironCharcoal,
    MAT_METAL
  );

  // =========================================================================
  // 2. SEGMENTED CARPUS WRIST JOINT (x = cx - 37 .. cx - 20, y = 13..34)
  // =========================================================================
  for (let x = cx - 37; x <= cx - 20; x++) {
    const t = (x - (cx - 37)) / 17; // 0 (severed wrist) -> 1 (palm socket)
    const centerY = 20.5 + t * 5.0;
    const radY = 7.2 + t * 4.2;
    const radZ = 7.6 + t * 4.4;
    // Articulation ring grooves at t ~ 0.35 and t ~ 0.72
    const onSeam = Math.abs(t - 0.36) < 0.06 || Math.abs(t - 0.72) < 0.06;
    const scaleMod = onSeam ? 0.90 : 1.0;

    for (let y = Math.floor(centerY - radY); y <= Math.ceil(centerY + radY); y++) {
      for (let z = Math.floor(cz - radZ); z <= Math.ceil(cz + radZ); z++) {
        const ny = (y - centerY) / (radY * scaleMod);
        const nz = (z - cz) / (radZ * scaleMod);
        const d2 = ny * ny + nz * nz;
        if (d2 > 1.0) continue;

        const h = hash3(x, y, z);
        if (x <= cx - 35) {
          // Severed wrist marrow cross-section with glowing molten core vessel
          if (d2 < 0.32) {
            setV(x, y, z, d2 < 0.14 ? PAL.whiteHotCore : PAL.moltenOrange, MAT_RUNE);
          } else if (d2 < 0.68) {
            setV(x, y, z, PAL.emberRuby, MAT_CRYSTAL);
          } else {
            setV(x, y, z, PAL.ironCharcoal, MAT_METAL);
          }
        } else if (onSeam && d2 > 0.65) {
          setV(x, y, z, ny > 0 ? PAL.furnaceAmber : PAL.magmaRed, MAT_RUNE);
        } else {
          const isDorsalPlate = ny > 0.25 && d2 > 0.6;
          const col = isDorsalPlate
            ? (h > 0.5 ? PAL.redIronMid : PAL.redIronDark)
            : (ny < -0.35 ? PAL.ironCharcoal : (h > 0.5 ? PAL.ironGunmetal : PAL.redIronVoid));
          setV(x, y, z, col, MAT_METAL);
        }
      }
    }
  }

  // Knuckle iron spikes jutting from carpus wrist dorsal/outer flank
  for (const [sx, sy, sz, tx, ty, tz] of [
    [cx - 30, 29, cz - 5, cx - 33, 35, cz - 10],
    [cx - 26, 31, cz + 5, cx - 29, 37, cz + 10],
    [cx - 32, 23, cz + 8, cx - 36, 25, cz + 13],
  ]) {
    stampSegment(
      [sx, sy, sz],
      [tx, ty, tz],
      (u) => 2.2 * (1 - u * 0.72),
      (_x, _y, _z, u) => (u > 0.7 ? PAL.redIronBright : (u > 0.35 ? PAL.redIronDark : PAL.ironCharcoal)),
      MAT_METAL
    );
  }

  // =========================================================================
  // 3. MASSIVE HEAVY CLAW PALM (PROPODUS) WITH STEPPED RED-IRON ARMOR PLATES
  //    (x = cx - 21 .. cx + 12, y = 11..42)
  // =========================================================================
  for (let x = cx - 21; x <= cx + 12; x++) {
    const t = (x - (cx - 21)) / 33; // 0 (wrist junction) -> 1 (pincer root)
    const centerY = 25.5 + Math.sin(t * Math.PI) * 2.5 - t * 1.5;
    const radY = 12.2 + Math.sin(t * Math.PI) * 3.8 - t * 1.6;
    const radZ = 11.4 + Math.sin(t * Math.PI) * 3.2 - t * 2.4;

    // 4 stepped overlapping dorsal red-iron armor shingle tiers along x
    const tierFloat = t * 4.0;
    const tierFrac = tierFloat - Math.floor(tierFloat);
    const stepBoost = tierFrac * 1.35; // Rises toward back edge of each shingle then drops sharply
    const isMoltenFissure = tierFrac < 0.12 && t > 0.08 && t < 0.94;

    for (let y = Math.floor(centerY - radY - 2); y <= Math.ceil(centerY + radY + 3); y++) {
      for (let z = Math.floor(cz - radZ - 2); z <= Math.ceil(cz + radZ + 2); z++) {
        const dy = y - centerY;
        const dz = z - cz;
        // Asymmetric crab-claw profile: fuller rounded dorsal dome, slightly flattened armored belly
        const effRadY = dy > 0 ? (radY + stepBoost) : (radY * 0.88);
        const effRadZ = radZ + (dy > 2 ? stepBoost * 0.45 : 0);
        const ny = dy / effRadY;
        const nz = dz / effRadZ;
        // Slight faceted octagonal cross-section for forged-plate feel
        const ellip = ny * ny + nz * nz;
        const facet = Math.max(Math.abs(ny), Math.abs(nz), (Math.abs(ny) + Math.abs(nz)) * 0.72);
        const shape = ellip * 0.72 + (facet * facet) * 0.28;
        if (shape > 1.0) continue;

        const h = hash3(x, y, z);
        const onOuterShell = shape > 0.76;
        const isDorsalArmor = dy > 1.5;
        const isLateralSeam = Math.abs(dy + 1.5) <= 1.0 && Math.abs(nz) > 0.72 && t > 0.12 && t < 0.9;

        if ((isMoltenFissure && dy > -2 && onOuterShell) || isLateralSeam) {
          // Incandescent molten-iron glow shining from between armor plate seams
          const hotCol = (Math.abs(dz) < 5 && dy > 4)
            ? PAL.whiteHotCore
            : (tierFrac < 0.06 ? PAL.solarGold : PAL.moltenOrange);
          setV(x, y, z, hotCol, MAT_RUNE);
        } else if (isDorsalArmor) {
          // Stepped overlapping forged red-iron carapace plates
          let col = PAL.redIronMid;
          if (tierFrac > 0.84 && onOuterShell) col = PAL.redIronBright;
          else if (Math.abs(dz) < 4 && dy > effRadY * 0.78) col = PAL.redIronCherry;
          else if (h < 0.35) col = PAL.redIronDark;
          else if (h > 0.82) col = PAL.ironGunmetal;
          setV(x, y, z, col, MAT_METAL);
        } else {
          // Heavy scorched cast-iron ventral underside & slag bevels
          let col = dy < -effRadY * 0.65 ? PAL.ironCharcoal : PAL.ironGunmetal;
          if (h > 0.72 && onOuterShell) col = PAL.redIronVoid;
          else if (h < 0.18 && onOuterShell) col = PAL.steelBevel;
          setV(x, y, z, col, MAT_METAL);
        }
      }
    }
  }

  // 3 Carved Dorsal Furnace Exhaust Vents / Slag Pores along palm spine (g.clear() + glowing core)
  const ventCenters = [
    [cx - 14, 39, cz],
    [cx - 5, 41, cz],
    [cx + 3, 39, cz],
  ];
  for (const [vx, vy, vz] of ventCenters) {
    // Raised cast-iron furnace bezel collar
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const r = Math.hypot(dx, dz);
        if (r <= 3.1 && r >= 1.5) {
          setV(vx + dx, vy, vz + dz, r > 2.4 ? PAL.ironCharcoal : PAL.steelBevel, MAT_METAL);
          setV(vx + dx, vy + 1, vz + dz, PAL.redIronBright, MAT_METAL);
        }
      }
    }
    // Carve vent bore cavity with g.clear()
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        clearV(vx + dx, vy + 1, vz + dz);
        clearV(vx + dx, vy, vz + dz);
        clearV(vx + dx, vy - 1, vz + dz);
        // Incandescent white-hot furnace throat at bottom of carved vent
        setV(vx + dx, vy - 2, vz + dz, (dx === 0 && dz === 0) ? PAL.whiteHotCore : PAL.furnaceAmber, MAT_RUNE);
      }
    }
  }

  // Forged-iron hinge boss & glowing molten pivot ring for movable upper pincer (x = cx + 6, y = 32)
  for (const sz of [-1, 1]) {
    stampSegment(
      [cx + 6, 32, cz + sz * 7.5],
      [cx + 6, 32, cz + sz * 11.2],
      3.1,
      (_x, _y, _z, t, d) => (d > 2.1 ? PAL.copperRivet : (t > 0.7 ? PAL.furnaceAmber : PAL.ironCharcoal)),
      (_x, _y, _z, t, d) => (t > 0.7 && d <= 2.1 ? MAT_RUNE : MAT_METAL)
    );
  }

  // =========================================================================
  // 4. SLIGHTLY OPEN MASSIVE DUAL PINCER JAWS + 10 RED-HOT SERRATED TEETH
  // =========================================================================
  // 4A. Fixed Lower Pincer Finger (Pollex): sweeping forward from (cx+6, 17) to hooked tip (cx+40, 23)
  const evalLowerPincer = (t) => {
    const x = cx + 6 + t * 34.5;
    const y = 16.5 - Math.sin(t * Math.PI * 0.7) * 2.8 + Math.pow(t, 2.2) * 8.2;
    const z = cz - Math.sin(t * Math.PI) * 1.4;
    const r = 6.2 * (1 - t * 0.76);
    return [x, y, z, Math.max(1.3, r)];
  };

  for (let i = 0; i < 24; i++) {
    const t0 = i / 24;
    const t1 = (i + 1) / 24;
    const p0 = evalLowerPincer(t0);
    const p1 = evalLowerPincer(t1);
    stampSegment(
      p0,
      p1,
      (u) => p0[3] + (p1[3] - p0[3]) * u,
      (x, y, z, u) => {
        const t = t0 + (t1 - t0) * u;
        const py = p0[1] + (p1[1] - p0[1]) * u;
        const h = hash3(x, y, z);
        if (t > 0.82) return y > py ? PAL.furnaceAmber : PAL.redIronBright;
        if (y < py - 1.2) return PAL.ironCharcoal;
        if (Math.abs(y - py) < 0.8 && Math.abs(z - cz) > p0[3] * 0.65 && t < 0.78) return PAL.moltenOrange;
        return h > 0.5 ? PAL.redIronDark : PAL.ironGunmetal;
      },
      (_x, y, z, u) => {
        const t = t0 + (t1 - t0) * u;
        const py = p0[1] + (p1[1] - p0[1]) * u;
        if (t > 0.86 && y > py) return MAT_RUNE;
        if (Math.abs(y - py) < 0.8 && Math.abs(z - cz) > p0[3] * 0.65 && t < 0.78) return MAT_RUNE;
        return MAT_METAL;
      }
    );
  }

  // 4B. Movable Upper Pincer Finger (Dactylus): arching high from hinge (cx+5, 34) to hooked tip (cx+41, 31)
  const evalUpperPincer = (t) => {
    const x = cx + 5 + t * 36.5;
    const y = 34.0 + Math.sin(t * Math.PI * 0.82) * 11.2 - Math.pow(t, 2.3) * 10.5;
    const z = cz + Math.sin(t * Math.PI) * 1.2;
    const r = 6.6 * (1 - t * 0.76);
    return [x, y, z, Math.max(1.4, r)];
  };

  for (let i = 0; i < 26; i++) {
    const t0 = i / 26;
    const t1 = (i + 1) / 26;
    const p0 = evalUpperPincer(t0);
    const p1 = evalUpperPincer(t1);
    stampSegment(
      p0,
      p1,
      (u) => p0[3] + (p1[3] - p0[3]) * u,
      (x, y, z, u) => {
        const t = t0 + (t1 - t0) * u;
        const py = p0[1] + (p1[1] - p0[1]) * u;
        const h = hash3(x, y, z);
        const onRidgeStep = Math.abs((t * 6) - Math.round(t * 6)) < 0.14;
        if (t > 0.84) return y < py ? PAL.solarGold : PAL.redIronBright;
        if (onRidgeStep && y > py + 0.5 && t > 0.15 && t < 0.8) return PAL.moltenOrange;
        if (y > py + 1.0) return h > 0.5 ? PAL.redIronBright : PAL.redIronCherry;
        return h > 0.5 ? PAL.redIronMid : PAL.redIronDark;
      },
      (_x, y, _z, u) => {
        const t = t0 + (t1 - t0) * u;
        const py = p0[1] + (p1[1] - p0[1]) * u;
        const onRidgeStep = Math.abs((t * 6) - Math.round(t * 6)) < 0.14;
        if (t > 0.88 && y < py) return MAT_RUNE;
        if (onRidgeStep && y > py + 0.5 && t > 0.15 && t < 0.8) return MAT_RUNE;
        return MAT_METAL;
      }
    );
  }

  // 4C. Explicitly carve crisp open pincer bite cavity between upper & lower fingers (g.clear())
  for (let x = cx + 13; x <= cx + 38; x++) {
    const t = Math.min(1, Math.max(0, (x - (cx + 6)) / 34.5));
    const lowP = evalLowerPincer(t);
    const upP = evalUpperPincer(t);
    const yMin = Math.ceil(lowP[1] + lowP[3] * 0.65);
    const yMax = Math.floor(upP[1] - upP[3] * 0.65);
    for (let y = yMin; y <= yMax; y++) {
      for (let z = cz - 7; z <= cz + 7; z++) {
        clearV(x, y, z);
      }
    }
  }

  // 4D. 10 Interlocking Red-Hot Serrated Crushing Teeth along both inner bite margins
  for (let k = 0; k < 5; k++) {
    // 5 lower crushing teeth pointing upward into the carved pincer gap
    const tl = 0.22 + k * 0.145;
    const lp = evalLowerPincer(tl);
    const tHeight = 4.2 - k * 0.35;
    stampSegment(
      [lp[0], lp[1] + lp[3] * 0.45, lp[2]],
      [lp[0] + 1.2, lp[1] + lp[3] * 0.45 + tHeight, lp[2]],
      (u) => (1.9 - k * 0.12) * (1 - u * 0.72),
      (_x, _y, _z, u) => (u > 0.65 ? PAL.solarGold : (u > 0.3 ? PAL.magmaRed : PAL.redIronDark)),
      (_x, _y, _z, u) => (u > 0.4 ? MAT_RUNE : MAT_METAL)
    );

    // 5 upper crushing teeth staggered slightly forward, pointing downward into the gap
    const tu = 0.26 + k * 0.145;
    const up = evalUpperPincer(tu);
    const uHeight = 4.4 - k * 0.35;
    stampSegment(
      [up[0], up[1] - up[3] * 0.45, up[2]],
      [up[0] + 0.8, up[1] - up[3] * 0.45 - uHeight, up[2]],
      (u) => (2.0 - k * 0.12) * (1 - u * 0.72),
      (_x, _y, _z, u) => (u > 0.65 ? PAL.whiteHotCore : (u > 0.3 ? PAL.moltenOrange : PAL.emberCrimson)),
      (_x, _y, _z, u) => (u > 0.35 ? MAT_RUNE : MAT_METAL)
    );
  }

  // Slag-amber heat crystal nodules encrusting the outer palm shoulder
  for (const [kx, ky, kz, dx, dy, dz] of [
    [cx - 12, 33, cz + 10, -2, 3.5, 3.5],
    [cx - 2, 34, cz - 10, 1.5, 3.5, -3.5],
  ]) {
    stampSegment(
      [kx, ky, kz],
      [kx + dx, ky + dy, kz + dz],
      (u) => 1.8 * (1 - u * 0.68),
      (_x, _y, _z, u) => (u > 0.6 ? PAL.amberCrystal : PAL.emberRuby),
      MAT_CRYSTAL
    );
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
