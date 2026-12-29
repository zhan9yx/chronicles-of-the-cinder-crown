/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p5r_ironbeak_hammershark.js
 * Phase 5 Wave P5A10 - c7_apex_part_ironbeak_hammershark (铁喙锤头鲨重铁T形颅锤素材 / Ironbeak Hammershark Part)
 *
 * Pure hard-surface micro-voxel apex monster ecology specimen (VS = 0.008m, groundOffsetY === 0):
 * - Chamfered dark sea-basalt specimen plinth with carved under-archways (g.clear()), riveted
 *   forged-iron corner gussets, and central mounting stanchion (metallic_forged) firmly grounded at y = 0.
 * - Armored deep-sea shark cranial neck with carved lateral gill-slit notches (g.clear()), dorsal
 *   iron-plated keel crest, and horseshoe serrated lower jawbone with double-row ivory fangs.
 * - Wide-winged apex T-shaped metallic-forged hammerhead cephalofoil with beveled armor plates,
 *   protruding hooked forged-iron ramming beak (fuller grooves carved via g.clear()), and armored
 *   eye-stalk sockets housing glowing cyan-blue deep-sea sensory crystal orbs (emissive_rune + translucent_crystal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_apex_part_ironbeak_hammershark';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.792, 0.448, 0.496]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'breakable_part',
      'apex_trophy',
      'relic',
      'ironbeak_hammershark',
      'hammer_skull',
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
  subcategory: 'apex_monster_part',
  functionalSlotType: 'trophy_specimen',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_specimen',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.26, z: 0.26 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
    }),
  ]),
});

const MAT_SOLID = 'stone';
const MAT_METAL = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_RUNE = 'emissive_rune';

// 22-shade sea-basalt dermal hide, heavy forged-iron cephalofoil, bronze-steel trim, jawbone teeth & cyan sensory orbs
const PAL = Object.freeze({
  // Sea-basalt plinth & deep-sea shark dermal armor hide
  hideVoid: 0x111722,
  hideDeep: 0x1c2636,
  hideDark: 0x2a394f,
  hideMid: 0x3e526e,
  hideHighlight: 0x5b7394,

  // Heavy forged-iron T-hammer cranial armor & ramming beak (metallic_forged)
  ironVoid: 0x1d222b,
  ironDark: 0x2f3745,
  ironMid: 0x4c586b,
  ironLight: 0x7c8ca3,
  ironEdge: 0xb8c8db,

  // Weathered bronze-steel rivets & bezel trim (metallic_forged)
  bronzeDark: 0x7a5c32,
  bronzeBright: 0xb88f4d,

  // Serrated lower jawbone & razor shark teeth
  boneShadow: 0x6b6456,
  boneAged: 0x9c9280,
  boneIvory: 0xcfc6b4,
  toothEnamel: 0xf2ede2,

  // Cyan-blue deep-sea sensory crystal orbs & electro-sensory pores (emissive_rune)
  orbDeep: 0x0c7ba8,
  orbCyan: 0x18c4e8,
  orbBright: 0x5ef2ff,
  orbCore: 0xc7ffff,

  // Faceted crystal outer lenses over sensory orbs (translucent_crystal)
  lensDeep: 0x1d9fd4,
  lensBright: 0x7ce6ff,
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

  const W = 104;
  const H = 68;
  const D = 76;
  const cx = 52;
  const cz = 34;

  const rawG = grid(W, H, D, VS);
  rawG.materialKeys = [MAT_SOLID];
  rawG._matIndexByKey = new Map([[MAT_SOLID, 1]]);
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

  const clearSphere = (px, py, pz, rx, ry, rz) => {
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
            g.clear(x, y, z);
          }
        }
      }
    }
  };

  const hideShade = (x, y, z, boost = 0) => {
    const n = hash3(x, y, z);
    if (boost > 0.65) return n > 0.45 ? PAL.hideHighlight : PAL.hideMid;
    if (boost > 0.25) return n > 0.5 ? PAL.hideMid : PAL.hideDark;
    if (boost < -0.3) return n > 0.45 ? PAL.hideDeep : PAL.hideVoid;
    return n > 0.5 ? PAL.hideDark : PAL.hideDeep;
  };

  const ironShade = (x, y, z, boost = 0) => {
    const n = hash3(x, y, z);
    if (boost > 0.78) return PAL.ironEdge;
    if (boost > 0.42) return n > 0.4 ? PAL.ironLight : PAL.ironMid;
    if (boost < -0.3) return n > 0.45 ? PAL.ironVoid : PAL.ironDark;
    return n > 0.52 ? PAL.ironMid : PAL.ironDark;
  };

  // =========================================================================
  // 1. SEA-BASALT SPECIMEN PLINTH & FORGED-IRON STANCHION (y = 0..14)
  // =========================================================================
  for (let y = 0; y <= 6; y += 1) {
    const rx = y <= 2 ? 25.5 : (y <= 4 ? 23.5 : 21.5);
    const rz = y <= 2 ? 19.5 : (y <= 4 ? 17.8 : 16.0);
    for (let z = cz - 21; z <= cz + 21; z += 1) {
      for (let x = cx - 27; x <= cx + 27; x += 1) {
        const ax = Math.abs(x - cx) / rx;
        const az = Math.abs(z - cz) / rz;
        if (ax <= 1.0 && az <= 1.0 && ax + az <= 1.58) {
          const isRim = ax > 0.88 || az > 0.88 || ax + az > 1.46;
          const col = y === 6
            ? (isRim ? PAL.hideMid : PAL.hideDark)
            : (isRim ? PAL.hideDark : PAL.hideVoid);
          put(x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // Carve recessed under-archways on front & back of plinth via g.clear()
  for (let y = 0; y <= 2; y += 1) {
    for (let x = cx - 12; x <= cx + 12; x += 1) {
      if (Math.abs(x - cx) <= 10 - y * 2) {
        for (let z = cz - 20; z <= cz + 20; z += 1) {
          if (Math.abs(z - cz) >= 13) clearAt(x, y, z);
        }
      }
    }
  }

  // Four riveted forged-iron plinth corner gussets & front nameplate (metallic_forged)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const gx = cx + sx * 19;
      const gz = cz + sz * 14;
      for (let y = 0; y <= 8; y += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.abs(dx) + Math.abs(dz) <= 3) {
              const isRivet = (y === 6 || y === 3) && dx === 0 && dz === 0;
              put(gx + dx, y, gz + dz, isRivet ? PAL.bronzeBright : (y <= 2 ? PAL.ironVoid : PAL.ironMid), MAT_METAL);
            }
          }
        }
      }
    }
  }
  for (let y = 1; y <= 4; y += 1) {
    for (let x = cx - 7; x <= cx + 7; x += 1) {
      const isBorder = y === 1 || y === 4 || Math.abs(x - cx) === 7;
      put(x, y, cz + 19, isBorder ? PAL.ironVoid : (Math.abs(x - cx) === 6 ? PAL.bronzeBright : PAL.ironMid), MAT_METAL);
    }
  }

  // Heavy central forged-iron mounting stanchion bolting the cranial neck to the plinth
  for (let y = 5; y <= 18; y += 1) {
    for (let dz = -7; dz <= 6; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        if (Math.hypot(dx / 6.8, dz / 6.2) <= 1.0) {
          const isFlange = y === 7 || y === 13 || Math.abs(dx) >= 5;
          put(cx + dx, y, cz - 5 + dz, isFlange ? PAL.ironLight : PAL.ironDark, MAT_METAL);
        }
      }
    }
  }

  // =========================================================================
  // 2. ARMORED SHARK CRANIAL NECK, DORSAL KEEL & SERRATED LOWER JAW (y = 8..54)
  // =========================================================================
  // Swept-back hydrodynamic shark cervical cranium connecting stanchion to T-hammer head
  for (let z = cz - 21; z <= cz + 12; z += 1) {
    const t = (z - (cz - 21)) / 33; // 0 = rear neck (-Z), 1 = T-head junction (+Z)
    const cyNeck = 22 + t * 11;
    const rx = 12.5 - Math.abs(t - 0.55) * 3.5;
    const ry = 10.5 - (1 - t) * 2.5;
    for (let dy = -12; dy <= 12; dy += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const x = cx + dx;
          const y = Math.round(cyNeck + dy);
          // Armored forged-iron dorsal ridge plates over upper skull, dark dermal hide below
          const isIronPlate = dy > ry * 0.25 && Math.abs(dx) < rx * 0.78;
          const isSeam = Math.abs(z - cz) % 7 === 0 && isIronPlate;
          if (isIronPlate) {
            put(x, y, z, isSeam ? PAL.ironVoid : ironShade(x, y, z, dy / ry * 0.7), MAT_METAL);
          } else {
            put(x, y, z, hideShade(x, y, z, dy / ry * 0.4), MAT_SOLID);
          }
        }
      }
    }
  }

  // Carve 3 pairs of deep recessed shark gill-slit notches along rear cranial flanks via g.clear()
  for (const sx of [-1, 1]) {
    for (let s = 0; s < 3; s += 1) {
      const gz = cz - 14 + s * 4;
      for (let y = 17; y <= 27; y += 1) {
        clearAt(cx + sx * 10, y, gz);
        clearAt(cx + sx * 11, y, gz);
        clearAt(cx + sx * 12, y, gz);
      }
    }
  }

  // Swept-back forged-iron dorsal shark-fin keel crest atop cranium (y = 32..56)
  for (let i = 0; i <= 26; i += 1) {
    const f = i / 26;
    const fy = 33 + f * 22;
    const fzStart = cz + 5 - f * 22;
    const fzEnd = cz - 15 - f * 8;
    const halfX = Math.max(1, Math.round(3.6 * (1 - f * 0.72)));
    for (let z = Math.round(fzEnd); z <= Math.round(fzStart); z += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        const isLeadingEdge = z >= Math.round(fzStart) - 2;
        put(cx + dx, fy, z, isLeadingEdge ? PAL.ironEdge : ironShade(cx + dx, fy, z, f * 0.6), MAT_METAL);
      }
    }
  }

  // Horseshoe serrated shark lower jawbone remnant anchored below the T-hammer head (y = 9..24)
  for (let i = -20; i <= 20; i += 1) {
    const u = i / 20;
    const jx = cx + Math.sin(u * Math.PI * 0.56) * 14.5;
    const jz = cz + 1 + Math.cos(u * Math.PI * 0.56) * 16.5;
    const jy = 14.5 + u * u * 5.0;
    const rJaw = 2.9 - Math.abs(u) * 0.4;
    fillSphere(jx, jy, jz, rJaw, rJaw * 0.9, rJaw, (x, y, z, _dx, dy) => (
      dy > 0.2 ? PAL.boneIvory : (dy < -0.3 ? PAL.boneShadow : PAL.boneAged)
    ), MAT_SOLID);
  }
  // Connect lower jaw rear hinges firmly up into neck cranium & down to plinth brackets
  for (const sx of [-1, 1]) {
    for (let y = 7; y <= 22; y += 1) {
      fillSphere(cx + sx * 13.5, y, cz + 1, 2.5, 1.8, 2.5, PAL.boneAged, MAT_SOLID);
    }
  }
  // Carve hollow mouth cavity inside lower jaw via g.clear()
  clearSphere(cx, 17.5, cz + 9.5, 8.8, 4.5, 7.2);

  // Two staggered rows of razor-sharp curved triangular shark teeth along the lower jaw
  for (let i = -16; i <= 16; i += 4) {
    const u = i / 20;
    const tx = cx + Math.sin(u * Math.PI * 0.56) * 14.2;
    const tz = cz + 1 + Math.cos(u * Math.PI * 0.56) * 16.2;
    const tyBase = 16.5 + u * u * 4.5;
    const tLen = Math.round(6.0 - Math.abs(u) * 2.0);
    for (let s = 0; s <= tLen; s += 1) {
      const f = s / Math.max(1, tLen);
      fillSphere(
        tx + (cx - tx) * f * 0.14,
        tyBase + s,
        tz - f * 1.4,
        Math.max(0.5, (1 - f) * 1.4),
        0.75,
        Math.max(0.5, (1 - f) * 1.1),
        f > 0.45 ? PAL.toothEnamel : PAL.boneIvory,
        MAT_SOLID
      );
    }
  }

  // =========================================================================
  // 3. WIDE-WINGED T-SHAPED FORGED-IRON HAMMERHEAD CEPHALOFOIL (x = cx ± 44)
  // =========================================================================
  const wingSpanX = 43;
  for (let dx = -wingSpanX; dx <= wingSpanX; dx += 1) {
    const u = Math.abs(dx) / wingSpanX; // 0 at center prow, 1 at outer eye-stalk hammer tip
    // Swept-back predatory hammerhead wing curvature & subtle downward dihedral arch
    const zCenter = cz + 14.5 - Math.pow(u, 1.35) * 9.5;
    const yCenter = 34.5 - u * u * 2.8;
    // Chord depth & vertical thickness: thick armored center, sleek airfoil mid-wing, flared hammerhead end-caps
    const halfZ = 8.2 * (1 - u * 0.25) + (u > 0.78 ? (u - 0.78) * 12.0 : 0);
    const halfY = 7.4 * (1 - u * 0.34) + (u > 0.80 ? (u - 0.80) * 10.0 : 0);

    const x = cx + dx;
    for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz += 1) {
      const nz = dz / halfZ; // -1 = trailing edge, +1 = leading impact edge
      for (let dy = -Math.ceil(halfY); dy <= Math.ceil(halfY); dy += 1) {
        const ny = dy / halfY;
        // Chiseled octagonal armor-plate cross-section (sharper beveled leading edge!)
        const edgeSharp = nz > 0 ? 1.15 : 0.95;
        const d = Math.hypot(nz * edgeSharp, ny);
        if (d > 1.0) continue;

        const y = Math.round(yCenter + dy);
        const z = Math.round(zCenter + dz);

        // Armor plate seam lines & bronze-steel rivets across the T-hammer wing
        const isPlateSeam = Math.abs(dx) % 11 === 0 && d > 0.82;
        const isLeadingBevel = nz > 0.68 && Math.abs(ny) < 0.45;
        const isDorsalRidge = ny > 0.68 && Math.abs(nz) < 0.4;
        const isRivet = (Math.abs(dx) % 11 === 5) && Math.abs(nz) < 0.2 && ny > 0.82;

        if (isRivet) {
          put(x, y, z, PAL.bronzeBright, MAT_METAL);
        } else if (isPlateSeam) {
          put(x, y, z, PAL.ironVoid, MAT_METAL);
        } else if (isLeadingBevel) {
          put(x, y, z, PAL.ironEdge, MAT_METAL);
        } else if (ny < -0.58 && u > 0.16 && u < 0.86) {
          // Dark dermal under-plating with glowing cyan electro-sensory pores (Ampullae of Lorenzini)
          const isPore = Math.abs(dx) % 5 === 0 && Math.abs(dz) <= 1;
          put(x, y, z, isPore ? PAL.orbBright : hideShade(x, y, z, -0.2), isPore ? MAT_RUNE : MAT_SOLID);
        } else {
          const boost = isDorsalRidge ? 0.62 : (ny * 0.5 + nz * 0.25);
          put(x, y, z, ironShade(x, y, z, boost), MAT_METAL);
        }
      }
    }
  }

  // =========================================================================
  // 4. FRONT HOOKED FORGED-IRON RAMMING BEAK (z = cz + 17..cz + 37)
  // =========================================================================
  for (let s = 0; s <= 42; s += 1) {
    const f = s / 42; // 0 at T-head prow, 1 at hooked beak point
    const bz = cz + 17 + f * 20.5;
    // Aquiline predatory iron beak: arches slightly up then hooks sharply downward at the ramming tip
    const by = 34.5 + Math.sin(f * Math.PI * 0.78) * 3.5 - Math.pow(f, 2.2) * 8.5;
    const halfX = Math.max(0.7, 7.8 * Math.pow(1 - f * 0.90, 0.85));
    const halfY = Math.max(0.8, 6.4 * Math.pow(1 - f * 0.86, 0.82));

    for (let dy = -Math.ceil(halfY); dy <= Math.ceil(halfY); dy += 1) {
      const ny = dy / halfY;
      for (let dx = -Math.ceil(halfX); dx <= Math.ceil(halfX); dx += 1) {
        const nx = dx / halfX;
        // Diamond-faceted armor-piercing beak cross-section (sharp top keel & lower cutting edge)
        const diamond = Math.abs(nx) * 0.92 + Math.abs(ny) * 0.82;
        if (diamond > 1.0) continue;

        const x = cx + dx;
        const y = Math.round(by + dy);
        const z = Math.round(bz);

        const isKeelEdge = Math.abs(nx) < 0.22 && (ny > 0.65 || ny < -0.65);
        const isRootRune = f > 0.08 && f < 0.22 && Math.abs(ny) < 0.25 && Math.abs(nx) > 0.62;
        if (isRootRune) {
          put(x, y, z, PAL.orbBright, MAT_RUNE);
        } else if (isKeelEdge || f > 0.78) {
          put(x, y, z, PAL.ironEdge, MAT_METAL);
        } else {
          put(x, y, z, ironShade(x, y, z, ny * 0.55 + f * 0.3), MAT_METAL);
        }
      }
    }
  }

  // Carve recessed twin blood-groove fullers along both sides of the iron ramming beak via g.clear()
  for (const sx of [-1, 1]) {
    for (let s = 8; s <= 26; s += 1) {
      const f = s / 42;
      const bz = Math.round(cz + 17 + f * 20.5);
      const by = Math.round(34.5 + Math.sin(f * Math.PI * 0.78) * 3.5 - Math.pow(f, 2.2) * 8.5);
      const halfX = Math.round(7.8 * Math.pow(1 - f * 0.90, 0.85));
      if (halfX >= 3) {
        clearAt(cx + sx * halfX, by, bz);
        clearAt(cx + sx * (halfX - 1), by, bz);
      }
    }
  }

  // =========================================================================
  // 5. EYE-STALK CYAN-BLUE SENSORY CRYSTAL ORBS & IRON SHROUDS (x = cx ± 44)
  // =========================================================================
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 43;
    const ey = 32;
    const ez = cz + 6;

    // Carve armored orbital socket recess into outer hammerhead tip via g.clear()
    clearSphere(ex + sx * 2.2, ey, ez, 4.2, 4.6, 5.2);

    // Swept-back forged-iron brow hood & stabilizer tail-barb on each hammerhead wing tip
    for (let k = 0; k <= 14; k += 1) {
      const f = k / 14;
      const bx = ex + sx * (1.5 + Math.sin(f * Math.PI) * 2.2);
      const by = ey + 4.8 - f * 1.5;
      const bz = ez - 2.0 - f * 11.5;
      const r = Math.max(0.8, 2.8 * (1 - f * 0.72));
      fillSphere(bx, by, bz, r, r * 0.85, r, f > 0.6 ? PAL.ironEdge : PAL.ironMid, MAT_METAL);
    }

    // Bronze-steel riveted orbital bezel ring around the sensory crystal orb
    for (let a = 0; a < 28; a += 1) {
      const ang = (a / 28) * Math.PI * 2;
      const ry = ey + Math.sin(ang) * 4.9;
      const rz = ez + Math.cos(ang) * 5.2;
      put(ex + sx * 1.5, ry, rz, a % 4 === 0 ? PAL.bronzeBright : PAL.bronzeDark, MAT_METAL);
      put(ex + sx * 2.4, ry, rz, PAL.ironLight, MAT_METAL);
    }

    // Faceted glowing cyan-blue deep-sea sensory crystal orb (emissive_rune inner core + translucent_crystal outer dome)
    fillSphere(ex + sx * 2.4, ey, ez, 3.6, 3.8, 4.0, (x, y, z, dx, dy, dz) => {
      const r = Math.hypot(dy, dz);
      if (r < 0.48 && sx * dx > 0) return PAL.orbCore;
      if (r < 0.76) return PAL.orbBright;
      return PAL.orbCyan;
    }, MAT_RUNE);

    // Outer translucent faceted crystal lens cap protruding slightly outward from socket
    fillSphere(ex + sx * 4.2, ey, ez, 2.2, 3.0, 3.2, (x, y, z, dx, dy, dz) => (
      Math.hypot(dy, dz) < 0.55 ? PAL.lensBright : PAL.lensDeep
    ), MAT_CRYSTAL);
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
