/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_redhorn_aurochs_greatsword.js
 * Pack: pack_c6_mh_monster_forged_gear
 * Redhorn Aurochs Greatsword (赤角原牛大剑):
 * - Portable two-handed monster-forged greatsword at VS = 1/64 m/voxel (~1.58 m length,
 *   zero display stand/pedestal, single 6-connected solid structure grounded cleanly at gy = 0).
 * - Sculpted broad bone-cleaver blade (dark-crimson segmented aurochs-horn spine with dorsal
 *   notches and bronze clamps, recessed steel fuller with raised rivets, and beveled honed
 *   forged-steel cutting edge in metallic_forged), sweeping twin curved Redhorn Aurochs horn
 *   crossguard with ivory tips, coarse crimson-leather two-handed grip with rawhide lacing,
 *   and a cast-bronze bull-head counterweight pommel.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_redhorn_aurochs_greatsword';

const VS = 1 / 64;
const DIM_X = 44;
const DIM_Y = 104;
const DIM_Z = 20;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'greatsword', 'melee', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.5468, 1.5781, 0.1094]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.5468, 1.5781, 0.1094]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '赤角原牛大剑',
  category: 'weapon_portable',
  subCategory: 'two_handed_greatsword',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_STEEL = paint('metal', 0x7a8594);
const P_BRONZE = paint('metal', 0xc48e3b);
const P_HORN = paint('ashlar', 0x7d221b);
const P_LEATHER = paint('fur', 0x6b1c17);

const PAL = Object.freeze({
  // Forged steel blade & recessed fuller (metallic_forged)
  steelDark: 0x353b44,
  steelMid: 0x57606d,
  steelBright: P_STEEL(2, 6, 2),
  steelEdge: 0xb6c0cc,

  // Cast bronze bull-head pommel, guard hub, clamps & rivets (metallic_forged)
  bronzeDark: 0x80561e,
  bronzeMid: P_BRONZE(2, 6, 2),
  bronzeBright: 0xdca74f,
  bronzeHighlight: 0xf2cc79,

  // Dark-crimson Redhorn Aurochs spine & curved crossguard horns
  redhornAbyss: 0x3b100e,
  redhornDark: 0x5c1814,
  redhornMid: P_HORN(4, 4, 4),
  redhornBright: 0xa33024,
  redhornRidge: 0xc44533,

  // Curved horn ivory tips
  ivoryTip: 0xe3d5b8,
  ivoryShaded: 0xc2ae8b,

  // Coarse crimson leather grip & rawhide lacing
  leatherMain: P_LEATHER(2, 6, 2),
  leatherDark: 0x45120f,
  rawhideLace: 0xcfa568,

  // Obsidian bull-eye inlay
  eyeObsidian: 0x1c191a,
});

const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_HORN = 'plaster';
const MAT_LEATHER = 'fur';
const MAT_OBSIDIAN = 'glaze';

/**
 * 1. Cast-bronze bull-head counterweight pommel grounded cleanly at y = 0 (y = 0..8).
 */
function buildBullHeadPommel(g, cx, cz) {
  // Grounded flat muzzle base (y = 0..2)
  g.box(cx - 2, 0, cz - 2, cx + 2, 1, cz + 2, PAL.bronzeMid, MAT_BRASS);
  g.box(cx - 1, 0, cz - 2, cx + 1, 0, cz + 2, PAL.bronzeDark, MAT_BRASS);
  // Sculpted bronze bull head block (y = 2..7)
  g.box(cx - 3, 2, cz - 2, cx + 3, 6, cz + 2, PAL.bronzeMid, MAT_BRASS);
  g.box(cx - 2, 2, cz - 3, cx + 2, 6, cz + 3, PAL.bronzeBright, MAT_BRASS);
  // Nose ring boss on front/back muzzle (y = 1..2)
  g.box(cx - 1, 1, cz - 3, cx + 1, 2, cz - 3, PAL.bronzeHighlight, MAT_BRASS);
  g.box(cx - 1, 1, cz + 3, cx + 1, 2, cz + 3, PAL.bronzeHighlight, MAT_BRASS);
  // Dark inlaid obsidian eyes & raised bronze brow ridges
  for (const sz of [-3, 3]) {
    g.set(cx - 2, 4, cz + sz, PAL.eyeObsidian, MAT_OBSIDIAN);
    g.set(cx + 2, 4, cz + sz, PAL.eyeObsidian, MAT_OBSIDIAN);
    g.box(cx - 2, 5, cz + sz, cx + 2, 5, cz + sz, PAL.bronzeHighlight, MAT_BRASS);
  }
  // Stubby upward-curling bronze pommel horns flanking the grip base (y = 5..8)
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 3, 5, cz - 1, cx + sx * 4, 6, cz + 1, PAL.bronzeBright, MAT_BRASS);
    g.box(cx + sx * 4, 6, cz, cx + sx * 4, 7, cz, PAL.bronzeHighlight, MAT_BRASS);
  }
  // Forged-steel pommel-to-hilt collar (y = 7..8)
  g.box(cx - 2, 7, cz - 2, cx + 2, 8, cz + 2, PAL.steelMid, MAT_METAL);
}

/**
 * 2. Coarse crimson-leather two-handed hilt with rawhide cross-lacing (y = 9..28).
 */
function buildTwoHandedHilt(g, cx, cz) {
  for (let y = 9; y <= 28; y++) {
    const isMidRing = y === 18 || y === 19;
    const isEndBolster = y === 9 || y === 28;

    const halfX = isMidRing || isEndBolster ? 3 : 2;
    const halfZ = 2;

    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (isMidRing || isEndBolster) {
          const col = (dx + y) % 2 === 0 ? PAL.bronzeBright : PAL.bronzeDark;
          g.set(x, y, z, col, MAT_BRASS);
          continue;
        }

        // Steel tang spine ribs visible along the narrow -X / +X sides
        if (Math.abs(dx) === halfX && dz === 0) {
          const isBronze = y % 4 === 0;
          g.set(x, y, z, isBronze ? PAL.bronzeMid : PAL.steelMid, isBronze ? MAT_BRASS : MAT_METAL);
          continue;
        }

        // Spiral-wrapped crimson leather with diagonal rawhide lacing
        const spiral = ((y + dx * 2 + dz) % 4 + 4) % 4;
        let col = spiral === 0 ? PAL.leatherDark : PAL.leatherMain;
        if (Math.abs(dz) === halfZ && spiral === 2 && Math.abs(dx) <= 1) {
          col = PAL.rawhideLace;
        }
        g.set(x, y, z, col, MAT_LEATHER);
      }
    }
  }
}

/**
 * 3. Twin curved Redhorn Aurochs horn crossguard & bronze bull-brow hub (y = 29..42).
 */
function buildRedhornCrossguard(g, cx, cz) {
  // Central heavy forged-bronze & blackened-steel crossguard hub (x = cx-6..cx+6, y = 29..35)
  g.box(cx - 5, 29, cz - 3, cx + 5, 35, cz + 3, PAL.steelDark, MAT_METAL);
  g.box(cx - 6, 30, cz - 2, cx + 6, 34, cz + 2, PAL.bronzeMid, MAT_BRASS);
  // Raised bronze aurochs brow-crest plaque on both faces (cz-3 & cz+3)
  for (const sz of [-3, 3]) {
    g.box(cx - 4, 31, cz + sz, cx + 4, 33, cz + sz, PAL.bronzeBright, MAT_BRASS);
    g.box(cx - 2, 30, cz + sz, cx + 2, 34, cz + sz, PAL.bronzeHighlight, MAT_BRASS);
    g.set(cx, 32, cz + sz, PAL.redhornBright, MAT_HORN);
    // Flanking copper-bronze studs
    g.set(cx - 4, 32, cz + sz, PAL.bronzeHighlight, MAT_BRASS);
    g.set(cx + 4, 32, cz + sz, PAL.bronzeHighlight, MAT_BRASS);
  }

  // Twin sweeping curved Redhorn Aurochs horns along -X and +X (dx = ±6 .. ±17)
  for (const dir of [-1, 1]) {
    let prevY = 32;
    for (let step = 0; step <= 11; step++) {
      const t = step / 11; // 0 at ferrule collar, 1 at curved ivory horn tip
      const x = cx + dir * (6 + step);
      // Graceful upward curve: dips slightly at base then sweeps sharply upward to y = 42
      const yc = Math.round(32 - Math.sin(t * Math.PI * 0.4) * 1.0 + Math.pow(t, 1.85) * 11.0);
      const yMin = Math.min(yc, prevY);
      const yMax = Math.max(yc, prevY);
      prevY = yc;

      const radY = t < 0.45 ? 2 : (t < 0.82 ? 1 : 0);
      const radZ = t < 0.4 ? 2 : (t < 0.78 ? 1 : 0);
      const isCollar = step <= 1;
      const isIvoryTip = step >= 9;

      for (let yRun = yMin; yRun <= yMax; yRun++) {
        for (let dy = -radY; dy <= radY; dy++) {
          for (let dz = -radZ; dz <= radZ; dz++) {
            if (radY >= 2 && radZ >= 2 && Math.abs(dy) === radY && Math.abs(dz) === radZ) continue;
            const y = yRun + dy;
            const z = cz + dz;

            if (isCollar) {
              const col = (step === 0) ? PAL.bronzeDark : PAL.bronzeBright;
              g.set(x, y, z, col, MAT_BRASS);
            } else if (isIvoryTip) {
              const col = (step === 11 || dy > 0) ? PAL.ivoryTip : PAL.ivoryShaded;
              g.set(x, y, z, col, MAT_HORN);
            } else {
              // Segmented crimson bull-horn growth rings
              const ring = step % 2 === 0;
              let col = ring ? PAL.redhornMid : PAL.redhornDark;
              if (dy === radY) col = ring ? PAL.redhornRidge : PAL.redhornBright;
              else if (dy === -radY) col = PAL.redhornAbyss;
              g.set(x, y, z, col, MAT_HORN);
            }
          }
        }
      }
    }
  }
}

/**
 * 4. Broad bone-cleaver greatsword blade (y = 35..100):
 *    - Heavy segmented dark-crimson horn spine (-X) with dorsal notches & bronze clamps
 *    - Recessed steel fuller with 6 raised forged-bronze rivets
 *    - Broad beveled forged-steel cutting edge (+X) sweeping into a cleaver point at y = 100
 */
function buildCleaverBlade(g, cx, cz) {
  const yBase = 35;
  const yTip = 100;

  for (let y = yBase; y <= yTip; y++) {
    const t = (y - yBase) / (yTip - yBase);

    // Spine side (-X) stays straight & massive until y = 84, then clips diagonally toward the point
    let xMin;
    if (y <= 84) {
      xMin = cx - 7;
    } else {
      const clipT = (y - 84) / (yTip - 84);
      xMin = Math.round((cx - 7) + clipT * 9.5);
    }

    // Cutting edge side (+X) swells slightly toward the cleaver belly (y = 65..86), then sweeps to tip
    let xMax;
    if (y <= 84) {
      const swell = Math.sin(t * Math.PI * 0.85) * 1.4;
      xMax = Math.round(cx + 6.5 + swell);
    } else {
      const tipT = (y - 84) / (yTip - 84);
      xMax = Math.round((cx + 7.5) - Math.pow(tipT, 1.35) * 4.8);
    }

    if (xMin > xMax) {
      xMin = xMax;
    }

    // Dorsal horn spine notches along -X edge
    const isSpineNotch = y === 48 || y === 62 || y === 76;
    if (isSpineNotch && xMin < xMax - 2) {
      xMin += 1;
    }

    const isBronzeClamp = y === 42 || y === 56 || y === 70 || y === 82;

    for (let x = xMin; x <= xMax; x++) {
      const dx = x - cx;
      const distFromEdge = xMax - x;
      const distFromSpine = x - xMin;

      // Determine blade cross-section half-thickness along Z
      let halfZ;
      if (distFromEdge === 0) {
        halfZ = 0; // Razor-sharp honed cutting edge
      } else if (distFromEdge === 1) {
        halfZ = 1; // Primary steel bevel
      } else if (distFromEdge === 2 && y > 88) {
        halfZ = 1;
      } else if (dx >= -1 && dx <= 1 && y >= 39 && y <= 83) {
        halfZ = 1; // Recessed central blood fuller channel
      } else {
        halfZ = y > 92 ? 1 : 2; // Heavy spine & steel flats
      }

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const z = cz + dz;

        // 1. Dark-crimson segmented horn spine plating (dx <= -2)
        if (dx <= -2 && y <= 92) {
          if (isBronzeClamp && distFromSpine <= 4) {
            const col = (Math.abs(dz) === halfZ) ? PAL.bronzeBright : PAL.bronzeMid;
            g.set(x, y, z, col, MAT_BRASS);
            continue;
          }
          // Segmented redhorn carapace plates with subtle ridges
          const seg = Math.floor((y - yBase) / 7) % 2;
          const isSeam = (y - yBase) % 7 === 0;
          let col = seg === 0 ? PAL.redhornMid : PAL.redhornDark;
          if (isSeam) col = PAL.redhornAbyss;
          else if (distFromSpine === 0) col = (y % 2 === 0) ? PAL.redhornRidge : PAL.redhornBright;
          else if (Math.abs(dz) === halfZ && (y + x) % 3 === 0) col = PAL.redhornBright;
          else if (Math.abs(dz) === halfZ && dx === -2) col = PAL.redhornRidge;
          g.set(x, y, z, col, MAT_HORN);
          continue;
        }

        // 2. Recessed steel fuller channel (dx in [-1..1])
        if (dx >= -1 && dx <= 1 && y >= 39 && y <= 83) {
          g.set(x, y, z, dx === 0 ? PAL.steelDark : PAL.steelMid, MAT_METAL);
          continue;
        }

        // 3. Forged-steel beveled cutting blade (+X & cleaver tip) with subtle forged-grain striations
        let col = PAL.steelMid;
        if (distFromEdge === 0) {
          col = PAL.steelEdge;
        } else if (distFromEdge === 1) {
          col = ((y + x) % 3 === 0) ? PAL.steelEdge : PAL.steelBright;
        } else if (distFromEdge === 2) {
          col = ((y + dx) % 4 === 0) ? PAL.steelMid : PAL.steelBright;
        } else {
          const grain = ((y * 2 + x * 3 + dz) % 5 + 5) % 5;
          col = (Math.abs(dz) === halfZ)
            ? (grain === 0 ? PAL.steelDark : (grain === 2 ? PAL.steelBright : PAL.steelMid))
            : PAL.steelDark;
        }
        g.set(x, y, z, col, MAT_METAL);
      }
    }

    // Protruding dorsal horn spurs just above each spine notch (y = 50, 64, 78)
    if (y === 50 || y === 64 || y === 78) {
      g.box(cx - 8, y, cz - 1, cx - 8, y + 1, cz + 1, PAL.redhornRidge, MAT_HORN);
      g.set(cx - 9, y + 1, cz, PAL.ivoryShaded, MAT_HORN);
    }
  }

  // 6 raised forged-bronze structural rivets seated inside the recessed fuller channel
  const rivetYs = [43, 51, 59, 67, 75, 82];
  for (const ry of rivetYs) {
    g.box(cx, ry, cz - 2, cx, ry + 1, cz + 2, PAL.bronzeBright, MAT_BRASS);
    g.set(cx, ry, cz - 2, PAL.bronzeHighlight, MAT_BRASS);
    g.set(cx, ry, cz + 2, PAL.bronzeHighlight, MAT_BRASS);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
  const cx = Math.floor(DIM_X / 2);
  const cz = Math.floor(DIM_Z / 2);

  buildBullHeadPommel(g, cx, cz);
  buildTwoHandedHilt(g, cx, cz);
  buildRedhornCrossguard(g, cx, cz);
  buildCleaverBlade(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
