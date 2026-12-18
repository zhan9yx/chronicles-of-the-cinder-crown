/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p4w_gear_frostbone_archmammoth.js
 * Pack: pack_c8_mh_subspecies_and_endgame_gear
 * Frostbone Earthshaker Hammer (霜骸碎地锤):
 * - Portable two-handed SS-rank endgame warhammer at VS = 1/64 m/voxel (~1.47 m length
 *   x 0.69 m tusk span, zero welded forge pedestal/stand, single 6-connected solid structure
 *   grounded cleanly at gy = 0).
 * - Sculpted colossal frost-bone mammoth-skull hammer core bound with riveted glacial-iron
 *   anvil straps (metallic_forged), twin faceted glowing glacier-crystal striking faces and
 *   frost fissures (emissive_rune), sweeping curved frostbone arch-tusks and rear ice-fang
 *   spurs, reinforced frost-ironwood long haft with mammoth-hide dual grips and snowy fur
 *   cuffs, and a heavy studded glacial-iron counterweight pommel.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_end_gear_frostbone_archmammoth';

const VS = 1 / 64;
const DIM_X = 52;
const DIM_Y = 98;
const DIM_Z = 36;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'warhammer', 'melee', 'monster_forged', 'frost', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.6094, 1.4688, 0.3594]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.6094, 1.4688, 0.3594]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '霜骸碎地锤',
  category: 'weapon_portable',
  subCategory: 'endgame_warhammer',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_STEEL = paint('metal', 0x5c6d82);
const P_BONE = paint('plaster', 0xe2e8f0);
const P_WOOD = paint('timber', 0x2c3a4f);
const P_HIDE = paint('fur', 0x47362b);

const PAL = Object.freeze({
  // Glacial steel & dark slate iron (metallic_forged)
  steelAbyss: 0x0f172a,
  steelDark: 0x1e293b,
  steelMid: 0x364559,
  steelBright: P_STEEL(2, 6, 2),
  steelEdge: 0xb8c7d9,

  // Antique brass / gilt iron rivets (metallic_forged)
  brassBright: 0xc99f49,
  brassDark: 0x8a6723,

  // Frost-bone & ancient mammoth ivory (matte_voxel)
  bonePure: 0xf8fafc,
  boneLight: P_BONE(3, 3, 3),
  boneMid: 0xcbd5e1,
  boneShadow: 0x94a3b8,

  // Frost-ironwood shaft & mammoth-hide grips (matte_voxel)
  woodFrost: P_WOOD(4, 10, 4),
  hideMain: P_HIDE(2, 6, 2),
  hideDark: 0x2e221a,
  hideLight: 0x6b5342,

  // Glacier-ice crystal striking faces & frost energy veins (emissive_rune)
  iceDeep: 0x0284c7,
  iceCyan: 0x38bdf8,
  iceBright: 0x7dd3fc,
  iceCore: 0xe0f2fe,
});

const MAT_MATTE = 'matte_voxel';
const MAT_METAL = 'metallic_forged';
const MAT_RUNE = 'emissive_rune';

/**
 * 1. Heavy glacial-iron counterweight pommel grounded cleanly at y = 0 (y = 0..8).
 */
function buildGlacialPommel(g, cx, cz) {
  for (let y = 0; y <= 8; y++) {
    const r = y === 0 ? 2.2 : (y <= 5 ? 3.5 : 2.6);
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        if (Math.abs(dx) + Math.abs(dz) > r * 1.38) continue;
        const isRuneBand = y === 4 && d >= r - 0.9 && (dx === 0 || dz === 0);
        if (isRuneBand) {
          g.set(cx + dx, y, cz + dz, PAL.iceCyan, MAT_RUNE);
        } else {
          const col = (y === 0 || y === 8)
            ? PAL.steelBright
            : (d > r - 0.8 ? PAL.steelMid : PAL.steelDark);
          g.set(cx + dx, y, cz + dz, col, MAT_METAL);
        }
      }
    }
  }
  // 4 cardinal silver-iron pommel studs
  for (const [ox, oz] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
    g.box(cx + ox, 3, cz + oz, cx + ox, 5, cz + oz, PAL.steelEdge, MAT_METAL);
  }
}

/**
 * 2. Reinforced frost-ironwood long haft with mammoth-hide dual grips & snowy fur cuffs (y = 9..65).
 */
function buildFrostHaft(g, cx, cz) {
  for (let y = 9; y <= 65; y++) {
    const isLowerGrip = y >= 11 && y <= 24;
    const isUpperGrip = y >= 33 && y <= 45;
    const isFurCuff = y === 25 || y === 26 || y === 46 || y === 47;
    const isBolster = y === 10 || y === 32 || y === 48;
    const isThroat = y >= 59;

    const half = (isThroat || isFurCuff) ? 3 : 2;
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        if (Math.abs(dx) === half && Math.abs(dz) === half) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (isThroat) {
          const isRivet = (y === 61 || y === 64) && (dx === 0 || dz === 0) && (Math.abs(dx) === half || Math.abs(dz) === half);
          const col = isRivet ? PAL.brassBright : ((dx + dz + y) % 2 === 0 ? PAL.steelBright : PAL.steelDark);
          g.set(x, y, z, col, MAT_METAL);
          continue;
        }

        if (isFurCuff) {
          // Thick snowy mammoth-fur grip cuffs
          const tuft = ((x + y + z) % 3);
          const col = tuft === 0 ? PAL.bonePure : (tuft === 1 ? PAL.boneLight : PAL.boneMid);
          g.set(x, y, z, col, MAT_MATTE);
          continue;
        }

        if (isBolster) {
          g.set(x, y, z, (dx + dz) % 2 === 0 ? PAL.steelEdge : PAL.brassDark, MAT_METAL);
          continue;
        }

        if (isLowerGrip || isUpperGrip) {
          const spiral = ((y + dx * 2 + dz) % 4 + 4) % 4;
          let col = spiral === 0 ? PAL.hideDark : (spiral === 3 ? PAL.hideLight : PAL.hideMain);
          if ((Math.abs(dx) === half || Math.abs(dz) === half) && spiral === 2) {
            col = PAL.boneMid;
          }
          g.set(x, y, z, col, MAT_MATTE);
          continue;
        }

        // Frost-ironwood shaft with riveted steel langets on ±X
        if (Math.abs(dx) === half && dz === 0) {
          const isRivet = (y % 5 === 0);
          g.set(x, y, z, isRivet ? PAL.brassBright : PAL.steelBright, MAT_METAL);
        } else {
          const grain = ((y >> 1) + dx + dz) % 3;
          const col = grain === 0 ? PAL.steelDark : (grain === 1 ? PAL.woodFrost : PAL.steelMid);
          g.set(x, y, z, col, MAT_MATTE);
        }
      }
    }
  }
}

/**
 * 3. Colossal frost-bone mammoth-skull hammer core, iron anvil straps, and
 *    twin faceted glacier-crystal striking faces (y = 65..84, x = cx-19 .. cx+19).
 */
function buildFrostboneHammerHead(g, cx, cz) {
  const yCenter = 74;

  // 3a. Main frost-bone barrel core (dx = -16 .. +16, dy = -8 .. +8, dz = -6 .. +6)
  for (let dx = -16; dx <= 16; dx++) {
    const adx = Math.abs(dx);
    const t = adx / 16;
    const halfY = 8.2 - t * 1.4;
    const halfZ = 6.2 - t * 1.0;

    for (let dy = -9; dy <= 9; dy++) {
      if (Math.abs(dy) > halfY + 0.3) continue;
      for (let dz = -7; dz <= 7; dz++) {
        if (Math.abs(dz) > halfZ + 0.3) continue;
        // Faceted octagonal bone barrel profile
        if (Math.abs(dy) / halfY + Math.abs(dz) / halfZ > 1.48) continue;

        const x = cx + dx;
        const y = yCenter + dy;
        const z = cz + dz;

        // Heavy forged-steel anvil binding straps wrapping the central bone core (|dx| <= 4 or |dx| in [12..13])
        const isCenterStrap = adx <= 4;
        const isEndCollar = adx === 12 || adx === 13;
        if (isCenterStrap || isEndCollar) {
          const isEdge = adx === 4 || adx === 12 || adx === 13;
          const isRivet = (adx === 2 || adx === 12) && (dy === 0 || dz === 0) && (Math.abs(dy) >= halfY - 1.5 || Math.abs(dz) >= halfZ - 1.5);
          if (isRivet) {
            g.set(x, y, z, PAL.brassBright, MAT_METAL);
          } else if (adx === 0 && Math.abs(dz) >= halfZ - 1.2 && Math.abs(dy) <= 3) {
            // Glowing glacial rune core inlaid in the center anvil band
            g.set(x, y, z, Math.abs(dy) <= 1 ? PAL.iceCore : PAL.iceCyan, MAT_RUNE);
          } else {
            const col = isEdge ? PAL.steelBright : ((dy + dz) % 2 === 0 ? PAL.steelMid : PAL.steelDark);
            g.set(x, y, z, col, MAT_METAL);
          }
          continue;
        }

        // Frost-bone barrel with glowing glacier fissures
        const onSurf = Math.abs(dy) >= halfY - 1.3 || Math.abs(dz) >= halfZ - 1.3;
        const isFissure = onSurf && ((adx + Math.abs(dy)) === 10 || (adx === 8 && Math.abs(dy) <= 2));
        if (isFissure) {
          g.set(x, y, z, (adx === 8 && dy === 0) ? PAL.iceCore : PAL.iceCyan, MAT_RUNE);
        } else {
          const boneBand = ((adx + dy) % 4 + 4) % 4;
          const col = dy >= 4
            ? (boneBand === 0 ? PAL.boneLight : PAL.bonePure)
            : (boneBand === 0 ? PAL.boneShadow : (boneBand === 2 ? PAL.boneLight : PAL.boneMid));
          g.set(x, y, z, col, MAT_MATTE);
        }
      }
    }
  }

  // 3b. Twin faceted glacier-crystal striking heads erupting from both ends (|dx| = 15..19)
  for (const side of [-1, 1]) {
    for (let step = 0; step <= 4; step++) {
      const x = cx + side * (15 + step);
      const radY = Math.max(1.5, 6.2 - step * 1.15);
      const radZ = Math.max(1.5, 5.0 - step * 0.9);
      const ryi = Math.ceil(radY);
      const rzi = Math.ceil(radZ);

      for (let dy = -ryi; dy <= ryi; dy++) {
        for (let dz = -rzi; dz <= rzi; dz++) {
          // Diamond-faceted glacier crystal cross-section
          if (Math.abs(dy) / radY + Math.abs(dz) / radZ > 1.32) continue;
          const isSteelClaw = step <= 1 && (Math.abs(dy) >= ryi - 1 && Math.abs(dz) <= 1);
          if (isSteelClaw) {
            g.set(x, yCenter + dy, cz + dz, PAL.steelEdge, MAT_METAL);
          } else {
            let col = PAL.iceCyan;
            if (step >= 3 || (dy === 0 && dz === 0)) col = PAL.iceCore;
            else if (step === 2 || Math.abs(dy) + Math.abs(dz) <= 3) col = PAL.iceBright;
            else col = PAL.iceDeep;
            g.set(x, yCenter + dy, cz + dz, col, MAT_RUNE);
          }
        }
      }
    }
  }

  // 3c. Dorsal glacier-ice crown ridge atop the central anvil block (y = 82..86)
  for (let y = 82; y <= 86; y++) {
    const halfX = Math.max(0, 4 - (y - 82));
    const halfZ = Math.max(0, 2 - Math.floor((y - 82) / 2));
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const col = y >= 85 ? PAL.iceCore : (y === 84 ? PAL.iceBright : PAL.iceCyan);
        g.set(cx + dx, y, cz + dz, col, MAT_RUNE);
      }
    }
  }
}

/**
 * 4. Sweeping curved frostbone mammoth arch-tusks (+Z forward-upward) & rear ice-fang spurs (-Z),
 *    all orthogonally bridged so zero detached cells exist.
 */
function buildMammothArchTusks(g, cx, cz) {
  const yCenter = 74;

  // Pair of massive forward-and-upward sweeping frostbone arch-tusks (y = 75..93, z = cz+3..cz+12)
  for (const side of [-1, 1]) {
    let prevX = cx + side * 10;
    let prevY = yCenter + 2;
    let prevZ = cz + 3;

    for (let step = 0; step <= 18; step++) {
      const t = step / 18; // 0 at bone socket, 1 at curved glacier-ivory tusk tip
      const xc = Math.round(cx + side * (10 + t * 11.0 - Math.pow(t, 2.6) * 2.5));
      const yc = Math.round(yCenter + 2 + Math.pow(t, 1.35) * 17.0);
      const zc = Math.round(cz + 3 + Math.sin(t * Math.PI * 0.65) * 9.5);

      // Bridge orthogonally along X, Y, Z from previous step to current step
      const steps = Math.max(1, Math.abs(xc - prevX) + Math.abs(yc - prevY) + Math.abs(zc - prevZ));
      const rad = t < 0.45 ? 2 : (t < 0.80 ? 1 : 0);

      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const bx = Math.round(prevX + (xc - prevX) * f);
        const by = Math.round(prevY + (yc - prevY) * f);
        const bz = Math.round(prevZ + (zc - prevZ) * f);

        for (let dx = -rad; dx <= rad; dx++) {
          for (let dy = -rad; dy <= rad; dy++) {
            for (let dz = -rad; dz <= rad; dz++) {
              if (rad >= 2 && Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 3) continue;
              if (rad === 1 && Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 2) continue;

              const isSocket = step <= 2;
              const isIceTip = step >= 14;
              if (isSocket) {
                g.set(bx + dx, by + dy, bz + dz, (step === 1) ? PAL.steelEdge : PAL.steelMid, MAT_METAL);
              } else if (isIceTip) {
                g.set(bx + dx, by + dy, bz + dz, step >= 17 ? PAL.iceCore : PAL.iceBright, MAT_RUNE);
              } else {
                const ring = step % 3 === 0;
                const col = ring ? PAL.boneMid : (dy > 0 ? PAL.bonePure : PAL.boneLight);
                g.set(bx + dx, by + dy, bz + dz, col, MAT_MATTE);
              }
            }
          }
        }
      }

      strand(g, [[prevX, prevY, prevZ], [xc, yc, zc]], step >= 14 ? PAL.iceBright : PAL.boneLight, 0, step >= 14 ? MAT_RUNE : MAT_MATTE);
      prevX = xc;
      prevY = yc;
      prevZ = zc;
    }

    // Shorter rear counterweight ice-fang spur on -Z side (y = 76..86, z = cz-3..cz-9)
    let rPrevX = cx + side * 9;
    let rPrevY = yCenter + 2;
    let rPrevZ = cz - 3;
    for (let step = 0; step <= 10; step++) {
      const t = step / 10;
      const xc = Math.round(cx + side * (9 + t * 6.0));
      const yc = Math.round(yCenter + 2 + Math.pow(t, 1.3) * 10.0);
      const zc = Math.round(cz - 3 - t * 6.0);
      const rad = t < 0.55 ? 1 : 0;

      const sub = Math.max(1, Math.abs(xc - rPrevX) + Math.abs(yc - rPrevY) + Math.abs(zc - rPrevZ));
      for (let s = 0; s <= sub; s++) {
        const f = s / sub;
        const bx = Math.round(rPrevX + (xc - rPrevX) * f);
        const by = Math.round(rPrevY + (yc - rPrevY) * f);
        const bz = Math.round(rPrevZ + (zc - rPrevZ) * f);
        for (let dx = -rad; dx <= rad; dx++) {
          for (let dy = -rad; dy <= rad; dy++) {
            for (let dz = -rad; dz <= rad; dz++) {
              if (rad === 1 && Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 2) continue;
              const isIce = step >= 7;
              const col = isIce
                ? (step >= 9 ? PAL.iceCore : PAL.iceCyan)
                : (step <= 1 ? PAL.steelBright : PAL.boneLight);
              const mat = isIce ? MAT_RUNE : (step <= 1 ? MAT_METAL : MAT_MATTE);
              g.set(bx + dx, by + dy, bz + dz, col, mat);
            }
          }
        }
      }
      strand(g, [[rPrevX, rPrevY, rPrevZ], [xc, yc, zc]], step >= 7 ? PAL.iceCyan : PAL.boneLight, 0, step >= 7 ? MAT_RUNE : MAT_MATTE);
      rPrevX = xc;
      rPrevY = yc;
      rPrevZ = zc;
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = Math.floor(DIM_X / 2);
  const cz = 16;

  buildGlacialPommel(g, cx, cz);
  buildFrostHaft(g, cx, cz);
  buildFrostboneHammerHead(g, cx, cz);
  buildMammothArchTusks(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
