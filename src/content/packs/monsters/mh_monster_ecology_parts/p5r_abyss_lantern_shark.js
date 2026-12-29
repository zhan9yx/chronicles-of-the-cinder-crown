/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_abyss_lantern_shark.js
 * Phase 5 Wave P5A03 - c6_mhe_part_abyss_lantern_shark (深渊灯笼鲨发光触角与颚骨素材 / Abyss Lantern Shark Part)
 *
 * Pure hard-surface micro-voxel trophy specimen (VS = 0.008m, ~0.44m x 0.70m x 0.48m, groundOffsetY === 0):
 * - Stepped obsidian-slate specimen cradle with leather lashing straps and forged brass clamps (forged_metal).
 * - Sculpted curved deep-sea shark serrated upper jawbone (hollowed palatal cavity via g.clear()) with
 *   two staggered rows of razor fangs and dark-blue dermal-scaled armored frontal cranium with carved eye sockets.
 * - Forward-arching segmented bone-knuckle illicium stalk with recessed bioluminescent nerve channel (emissive_rune).
 * - Suspended multi-faceted cyan-mint bioluminescent esca lure sac cradled in dark dermal calyx ribs,
 *   trailing four curled photophore barbels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhe_part_abyss_lantern_shark';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.376, 0.688, 0.472]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'carvable_trophy',
      'relic',
      'lantern',
      'abyss_lantern_shark',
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
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.28, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
    }),
  ]),
});

const MAT_SOLID = 'scale';
const MAT_METAL = 'forged_metal';
const MAT_RUNE = 'emissive_rune';

// 22-shade abyssal dermal scale, cartilaginous shark jaw, tanned leather, forged brass & bioluminescent esca palette
const PAL = Object.freeze({
  // Specimen slate-obsidian cradle
  slateDeep: 0x181c24,
  slateMid: 0x262d38,
  slateEdge: 0x394252,

  // Deep-sea armored shark dermal scales
  scaleAbyss: 0x0d1626,
  scaleDark: 0x15243d,
  scaleMid: 0x1f3659,
  scaleRidge: 0x2e4d78,
  scaleHighlight: 0x486e9e,

  // Cartilaginous jawbone, skull crests & serrated teeth
  boneShadow: 0x6b6356,
  boneAged: 0x948a77,
  boneMid: 0xc2b7a1,
  boneIvory: 0xded6c4,
  toothEnamel: 0xf4efe4,

  // Tanned leather specimen lashing straps
  leatherDark: 0x3b2314,
  leatherMid: 0x5c3720,
  leatherLight: 0x7d4e2f,

  // Forged brass specimen clamps, rivets & plaque
  brassDark: 0x6e5124,
  brassMid: 0xa67c37,
  brassBright: 0xd9ae57,

  // Bioluminescent abyssal esca & nerve photophores
  lureDeep: 0x0d7ea8,
  lureCyan: 0x1ec8eb,
  lureBright: 0x6ef4ff,
  lureCore: 0xbafff2,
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

  const W = 76;
  const H = 92;
  const D = 80;
  const cx = 38;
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

  const scaleShade = (x, y, z, boost = 0) => {
    // Imbricated deep-sea shark dermal denticle scale pattern
    const row = Math.floor((y + z * 0.5) / 3);
    const cellX = ((x + (row % 2) * 2) % 4 + 4) % 4;
    const cellY = ((y + Math.floor(z * 0.5)) % 3 + 3) % 3;
    const n = hash3(x, y, z);
    if (cellX === 0 || cellY === 0) return boost > 0.4 ? PAL.scaleDark : PAL.scaleAbyss;
    if (boost > 0.7 || (cellX === 2 && cellY === 2 && n > 0.55)) return PAL.scaleHighlight;
    if (boost > 0.25 || n > 0.62) return PAL.scaleRidge;
    return n > 0.25 ? PAL.scaleMid : PAL.scaleDark;
  };

  const boneShade = (x, y, z, bright = 0) => {
    const n = hash3(x, y, z);
    if (bright > 0.75) return n > 0.35 ? PAL.toothEnamel : PAL.boneIvory;
    if (bright > 0.3) return n > 0.4 ? PAL.boneIvory : PAL.boneMid;
    if (bright < -0.3) return n > 0.4 ? PAL.boneShadow : PAL.boneAged;
    return n > 0.55 ? PAL.boneMid : PAL.boneAged;
  };

  // =========================================================================
  // 1. STEPPED SPECIMEN CRADLE BASE, LEATHER STRAPS & BRASS CLAMPS (y = 0..8)
  // =========================================================================
  for (let y = 0; y <= 6; y += 1) {
    const rx = y <= 2 ? 23.5 : (y <= 4 ? 21.5 : 19.5);
    const rz = y <= 2 ? 22.5 : (y <= 4 ? 20.5 : 18.5);
    for (let z = cz - 24; z <= cz + 24; z += 1) {
      for (let x = cx - 25; x <= cx + 25; x += 1) {
        const ax = Math.abs(x - cx) / rx;
        const az = Math.abs(z - cz) / rz;
        // Chamfered octagonal specimen plinth
        if (ax <= 1.0 && az <= 1.0 && ax + az <= 1.52) {
          const isRim = ax > 0.88 || az > 0.88 || ax + az > 1.40;
          const col = y === 6
            ? (isRim ? PAL.slateEdge : PAL.slateMid)
            : (isRim ? PAL.slateMid : PAL.slateDeep);
          put(x, y, z, col, 'stone');
        }
      }
    }
  }

  // Carve recessed center channel & perimeter drainage groove in specimen base via g.clear()
  for (let z = cz - 14; z <= cz + 14; z += 1) {
    for (let x = cx - 12; x <= cx + 12; x += 1) {
      const dist = Math.hypot((x - cx) / 11, (z - cz) / 13);
      if (dist <= 0.78) {
        clearAt(x, 6, z);
      }
    }
  }

  // Front etched brass specimen nameplate (+Z face of plinth)
  for (let y = 1; y <= 4; y += 1) {
    for (let x = cx - 8; x <= cx + 8; x += 1) {
      const isBorder = y === 1 || y === 4 || Math.abs(x - cx) === 8;
      const isRivet = (y === 2 || y === 3) && Math.abs(x - cx) === 7;
      put(x, y, cz + 22, isRivet ? PAL.brassBright : (isBorder ? PAL.brassDark : PAL.brassMid), MAT_METAL);
    }
  }

  // Four corner forged brass mounting brackets gripping the base rim
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = cx + sx * 15;
      const bz = cz + sz * 13;
      for (let y = 1; y <= 9; y += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            if (Math.abs(dx) + Math.abs(dz) <= 3) {
              const col = y >= 8 || Math.abs(dx) === 2 ? PAL.brassBright : (y <= 3 ? PAL.brassDark : PAL.brassMid);
              put(bx + dx, y, bz + dz, col, MAT_METAL);
            }
          }
        }
      }
      // Curved brass claw jaw gripping inward toward specimen
      for (let step = 0; step <= 6; step += 1) {
        const px = bx - sx * step * 0.8;
        const py = 8 + Math.sin((step / 6) * Math.PI * 0.6) * 4.5;
        const pz = bz - sz * step * 0.55;
        fillSphere(px, py, pz, 1.4, 1.3, 1.4, step >= 5 ? PAL.brassBright : PAL.brassMid, MAT_METAL);
      }
    }
  }

  // =========================================================================
  // 2. DEEP-SEA SHARK ARMORED FRONTAL SKULL & SCALED BROW PLATE (y = 6..34)
  // =========================================================================
  // Broad cartilaginous cranial block anchored to base, tapering upward into swept brow keel
  for (let y = 6; y <= 31; y += 1) {
    const t = (y - 6) / 25; // 0 at base, 1 at crest
    const zCenter = cz - 6 + t * 4 - t * t * 3;
    const halfX = Math.round(16.5 * (1 - t * 0.56) + Math.sin(t * Math.PI) * 2.5);
    const halfZ = Math.round(14.5 * (1 - t * 0.34));

    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        const nx = dx / Math.max(1, halfX);
        const nz = dz / Math.max(1, halfZ);
        // Hydrodynamic teardrop-shield cross-section: broader at back/cheeks, pointed snout ridge forward
        const taper = nz > 0 ? 1 - nz * 0.38 : 1 - Math.abs(nz) * 0.16;
        const r2 = (nx / taper) * (nx / taper) + nz * nz;
        if (r2 <= 1.0) {
          const x = cx + dx;
          const z = Math.round(zCenter + dz);
          const isOuter = r2 > 0.72 || y >= 28;
          const isKeel = Math.abs(dx) <= 2 && nz > -0.6 && y >= 15;
          if (isOuter || isKeel) {
            const boost = isKeel ? 0.78 : (y > 22 ? 0.35 : 0.05);
            put(x, y, z, scaleShade(x, y, z, boost), MAT_SOLID);
          } else {
            put(x, y, z, boneShade(x, y, z, -0.2), 'plaster');
          }
        }
      }
    }
  }

  // Swept-back armored brow ridges / cheek fin flanges on left and right
  for (const sx of [-1, 1]) {
    for (let i = 0; i <= 18; i += 1) {
      const u = i / 18;
      const fx = cx + sx * (10 + u * 11.5);
      const fy = 22 - u * 7 + Math.sin(u * Math.PI) * 3.5;
      const fz = cz - 2 - u * 13;
      const r = 3.2 - u * 1.4;
      fillSphere(fx, fy, fz, r * 0.85, r * 1.15, r * 1.1, (x, y, z) => scaleShade(x, y, z, u > 0.5 ? 0.5 : 0.25), MAT_SOLID);
    }
  }

  // Carve deep-sea orbital eye sockets via g.clear() + raised supraorbital bone crest & photophore pores
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 12;
    const ey = 21;
    const ez = cz + 2;
    clearSphere(ex, ey, ez, 4.2, 3.6, 4.5);
    // Supraorbital bone rim around socket
    for (let a = 0; a < 24; a += 1) {
      const ang = (a / 24) * Math.PI * 2;
      const rx = ex + sx * 1.2;
      const ry = ey + Math.sin(ang) * 4.2;
      const rz = ez + Math.cos(ang) * 4.8;
      put(rx, ry, rz, a % 3 === 0 ? PAL.boneIvory : PAL.scaleHighlight, a % 3 === 0 ? 'plaster' : MAT_SOLID);
    }
    // 3 glowing lateral-line bioluminescent sensory pores behind each eye socket
    for (let p = 0; p < 3; p += 1) {
      const px = cx + sx * (14 - p * 0.6);
      const py = 18 + p * 2.2;
      const pz = cz - 6 - p * 3.5;
      put(px, py, pz, PAL.lureBright, MAT_RUNE);
      put(px + sx, py, pz, PAL.lureCyan, MAT_RUNE);
    }
  }

  // =========================================================================
  // 3. CURVED SERRATED SHARK UPPER JAWBONE ARCH & DOUBLE-ROW FANGS (y = 8..27)
  // =========================================================================
  // Horseshoe parabolic upper jaw sweeping prominently forward (+Z)
  for (let i = -24; i <= 24; i += 1) {
    const u = i / 24; // -1..1
    const jx = cx + Math.sin(u * Math.PI * 0.54) * 19.5;
    const jz = cz + 2 + Math.cos(u * Math.PI * 0.54) * 21.5;
    const jy = 21.5 - u * u * 7.5;
    const rBone = 3.6 - Math.abs(u) * 0.7;

    // Upper jawbone arch (ivory-aged cartilage with dark gumline underside)
    fillSphere(jx, jy, jz, rBone * 0.95, rBone * 1.05, rBone * 0.95, (x, y, z, _dx, dy) => {
      if (dy > 0.35 && Math.abs(u) < 0.75) return scaleShade(x, y, z, 0.3);
      return boneShade(x, y, z, dy > -0.1 ? 0.35 : -0.25);
    }, 'plaster');

    // Lower mandibular support brace curving underneath to anchor jaw solidly into cradle base
    const ly = 9.5 + (1 - u * u) * 2.2;
    const lrad = 2.4 - Math.abs(u) * 0.4;
    fillSphere(jx * 0.96 + cx * 0.04, ly, jz - 1.5, lrad, lrad * 0.85, lrad, (x, y, z) => boneShade(x, y, z, 0.1), 'plaster');
  }

  // Rear mandibular hinge pillars connecting upper jaw corners to lower cradle base
  for (const sx of [-1, 1]) {
    for (let y = 7; y <= 17; y += 1) {
      fillSphere(cx + sx * 17.5, y, cz + 1, 3.0, 1.8, 3.0, (x, y2, z) => boneShade(x, y2, z, 0.05), 'plaster');
    }
  }

  // Carve hollow palatal mouth cavity under the upper jaw arch via g.clear()
  clearSphere(cx, 15.5, cz + 12.5, 11.5, 4.8, 9.5);

  // Two staggered rows of sculpted triangular serrated shark teeth along upper jaw
  for (let i = -20; i <= 20; i += 4) {
    const u = i / 24;
    const tx = cx + Math.sin(u * Math.PI * 0.54) * 19.2;
    const tz = cz + 2 + Math.cos(u * Math.PI * 0.54) * 21.2;
    const tyBase = 19.2 - u * u * 7.2;
    const toothLen = Math.round(7.5 - Math.abs(u) * 2.4);

    // Outer primary serrated fang (swept slightly inward and downward)
    for (let s = 0; s <= toothLen; s += 1) {
      const f = s / Math.max(1, toothLen);
      const px = tx + (cx - tx) * f * 0.12;
      const py = tyBase - s;
      const pz = tz - f * 1.4;
      const wTooth = Math.max(0.55, (1 - f) * 1.75);
      // Serrated notch modulation along tooth edge
      const serrate = s % 2 === 0 ? 0.25 : -0.15;
      fillSphere(px, py, pz, wTooth + serrate, 0.85, wTooth * 0.75, f > 0.55 ? PAL.toothEnamel : PAL.boneIvory, 'plaster');
    }

    // Inner staggered replacement fang
    if (Math.abs(i) <= 16) {
      const u2 = (i + 2) / 24;
      const ix2 = cx + Math.sin(u2 * Math.PI * 0.54) * 16.5;
      const iz2 = cz + 1.5 + Math.cos(u2 * Math.PI * 0.54) * 18.2;
      const iyBase = 18.8 - u2 * u2 * 6.5;
      const innerLen = Math.max(3, toothLen - 2);
      for (let s = 0; s <= innerLen; s += 1) {
        const f = s / innerLen;
        fillSphere(
          ix2 + (cx - ix2) * f * 0.18,
          iyBase - s,
          iz2 - f * 1.6,
          Math.max(0.5, (1 - f) * 1.15),
          0.75,
          Math.max(0.5, (1 - f) * 0.9),
          f > 0.5 ? PAL.toothEnamel : PAL.boneMid,
          'plaster'
        );
      }
    }
  }

  // Lower jaw small upward-pointing counter-teeth
  for (let i = -14; i <= 14; i += 5) {
    const u = i / 24;
    const tx = cx + Math.sin(u * Math.PI * 0.54) * 18.2;
    const tz = cz + 1 + Math.cos(u * Math.PI * 0.54) * 19.6;
    const tyBase = 11.2 + (1 - u * u) * 2.0;
    for (let s = 0; s <= 3; s += 1) {
      const f = s / 3;
      fillSphere(tx, tyBase + s, tz - f * 0.8, 1.0 - f * 0.45, 0.7, 0.9 - f * 0.4, PAL.toothEnamel, 'plaster');
    }
  }

  // Tanned leather specimen lashing straps wrapping over skull flanks & rear jaw hinge onto cradle base
  for (const zBand of [cz - 10, cz - 1]) {
    for (let a = 0; a <= 48; a += 1) {
      const ang = (a / 48) * Math.PI; // arch over skull from left base to right base
      const lx = cx + Math.cos(ang) * 17.5;
      const ly = 5.5 + Math.sin(ang) * 22.0;
      const lz = zBand + Math.sin(ang) * 2.0;
      for (let dz = -1; dz <= 1; dz += 1) {
        const isEdge = Math.abs(dz) === 1;
        const col = isEdge ? PAL.leatherDark : (a % 4 === 0 ? PAL.leatherLight : PAL.leatherMid);
        fillSphere(lx, ly, lz + dz, 1.25, 1.15, 0.9, col, 'fur');
      }
    }
    // Brass strap buckles on both flanks
    for (const sx of [-1, 1]) {
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          if (Math.abs(dy) === 2 || Math.abs(dz) === 2 || dy === 0) {
            put(cx + sx * 18, 11 + dy, zBand + dz, PAL.brassBright, MAT_METAL);
          }
        }
      }
    }
  }

  // =========================================================================
  // 4. SEGMENTED BONE-KNUCKLE ILLICIUM LURE STALK (y = 26..85, z = 24..64)
  // =========================================================================
  // Reinforced dorsal skull socket collar & brass retaining ring
  fillSphere(cx, 28, cz - 6, 6.2, 4.2, 6.2, (x, y, z) => scaleShade(x, y, z, 0.45), MAT_SOLID);
  for (let a = 0; a < 28; a += 1) {
    const ang = (a / 28) * Math.PI * 2;
    const rx = cx + Math.cos(ang) * 5.8;
    const rz = cz - 6 + Math.sin(ang) * 5.8;
    put(rx, 30, rz, a % 4 === 0 ? PAL.brassBright : PAL.brassMid, MAT_METAL);
    put(rx, 31, rz, PAL.brassDark, MAT_METAL);
  }

  // Cubic Bezier overarching illicium spine sweeping up & forward over the serrated jaw
  const p0 = [cx, 28, cz - 6];
  const p1 = [cx, 66, cz - 15];
  const p2 = [cx, 91, cz + 14];
  const p3 = [cx, 72, cz + 27];

  const STEPS = 120;
  for (let i = 0; i <= STEPS; i += 1) {
    const t = i / STEPS;
    const [sx, sy, sz] = cubicBezier(p0, p1, p2, p3, t);
    // Smooth taper from 4.4 voxels at root down to 1.9 voxels at distal tip
    const baseR = 4.4 * (1 - t * 0.56);
    // 6 articulated bone-knuckle joint swellings along the stalk
    const jointWave = Math.pow(Math.max(0, Math.cos(t * Math.PI * 6 * 2 - 0.8)), 6);
    const r = baseR + jointWave * 1.45;

    fillSphere(sx, sy, sz, r * 0.92, r, r, (x, y, z, dx, dy, dz) => {
      if (jointWave > 0.52) return boneShade(x, y, z, 0.45);
      // Dorsal ridge highlight vs shadowed underside
      return scaleShade(x, y, z, dy > 0.25 ? 0.55 : -0.1);
    }, jointWave > 0.52 ? 'plaster' : MAT_SOLID);

    // Underside glowing bioluminescent nerve groove feeding the esca lure
    if (i > 8 && i < STEPS - 2 && i % 2 === 0) {
      const col = (i % 6 === 0) ? PAL.lureBright : PAL.lureCyan;
      put(sx, sy - r * 0.85, sz + (t < 0.45 ? 1.2 : -0.8), col, MAT_RUNE);
    }

    // Swept dorsal bone spines along upper arch crest
    if (i === 24 || i === 44 || i === 64 || i === 82) {
      const spineLen = i === 44 ? 7 : 5;
      for (let k = 1; k <= spineLen; k += 1) {
        const sf = k / spineLen;
        fillSphere(
          sx,
          sy + r + k * 0.85,
          sz - k * 0.75,
          Math.max(0.55, (1 - sf) * 1.35),
          Math.max(0.55, (1 - sf) * 1.35),
          Math.max(0.55, (1 - sf) * 1.35),
          sf > 0.55 ? PAL.boneIvory : PAL.scaleHighlight,
          sf > 0.55 ? 'plaster' : MAT_SOLID
        );
      }
    }
  }

  // =========================================================================
  // 5. MULTI-FACETED BIOLUMINESCENT ESCA LURE SAC & BARBELS (y = 39..71)
  // =========================================================================
  const lx = cx;
  const ly = 59.5;
  const lz = cz + 27;

  // Fluted dark dermal calyx cap with 6 curved retaining ribs cradling top of esca
  fillSphere(lx, ly + 10.5, lz, 5.2, 3.2, 5.2, (x, y, z) => scaleShade(x, y, z, 0.35), MAT_SOLID);

  // Polyhedral 8-faceted teardrop bioluminescent lure organ (emissive_rune + dark bio-lattice ribs)
  for (let y = Math.floor(ly - 12); y <= Math.ceil(ly + 11); y += 1) {
    const dy = (y - ly) / 11.5; // -1 (bottom tip) .. +1 (top calyx)
    // Teardrop profile: fuller upper-middle, tapered lower diamond tip
    const profile = dy >= 0
      ? Math.pow(Math.max(0, 1 - dy * dy), 0.58)
      : Math.pow(Math.max(0, 1 - Math.abs(dy)), 0.72);
    const maxR = 9.2 * profile;
    if (maxR < 0.7) continue;

    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const ang = Math.atan2(dz, dx);
        // 8-sided faceted prism modulation (creates crisp flat crystal/lantern facets)
        const sector = ((ang % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8;
        const facetRadius = maxR / Math.max(0.86, Math.cos(sector));
        const dist = Math.hypot(dx, dz);

        if (dist <= facetRadius) {
          const x = lx + dx;
          const z = lz + dz;
          const onSeam = Math.abs(sector) > (Math.PI / 8) - 0.12 && dist > facetRadius - 1.5;
          const onCalyxRib = dy > 0.22 && onSeam;

          if (onCalyxRib) {
            // Dark abyssal cartilaginous rib gripping the upper facets
            put(x, y, z, scaleShade(x, y, z, 0.5), MAT_SOLID);
          } else if (onSeam && dy > -0.65) {
            // Facet edge highlight in deep cerulean / cyan
            put(x, y, z, PAL.lureDeep, MAT_RUNE);
          } else {
            // Layered bioluminescent glow gradient from bright mint core to cyan-cerulean rim
            const radial = dist / Math.max(1, facetRadius);
            let col = PAL.lureCyan;
            if (Math.abs(dy - 0.08) < 0.35 && radial < 0.68) {
              col = PAL.lureCore;
            } else if (dy > -0.25 && radial < 0.88) {
              col = PAL.lureBright;
            } else if (dy < -0.55 || radial > 0.92) {
              col = PAL.lureDeep;
            }
            put(x, y, z, col, MAT_RUNE);
          }
        }
      }
    }
  }

  // 4 curled bioluminescent lure barbels / photophore tendrils hanging beneath the esca apex
  const barbelAngles = [0.35, 1.9, 3.5, 5.05];
  for (let b = 0; b < barbelAngles.length; b += 1) {
    const ang = barbelAngles[b];
    const spread = b % 2 === 0 ? 4.8 : 3.6;
    const len = b % 2 === 0 ? 11 : 9;
    for (let s = 0; s <= len; s += 1) {
      const f = s / len;
      const bx = lx + Math.cos(ang + f * 0.8) * (1.8 + f * spread);
      const by = ly - 10.5 - s * 0.95;
      const bz = lz + Math.sin(ang + f * 0.8) * (1.8 + f * spread);
      const isTip = s >= len - 1;
      fillSphere(
        bx,
        by,
        bz,
        isTip ? 1.35 : 0.78,
        isTip ? 1.45 : 0.85,
        isTip ? 1.35 : 0.78,
        isTip ? PAL.lureCore : (s % 2 === 0 ? PAL.lureBright : PAL.lureCyan),
        MAT_RUNE
      );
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
