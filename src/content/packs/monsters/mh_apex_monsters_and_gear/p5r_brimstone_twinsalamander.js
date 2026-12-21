/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p5r_brimstone_twinsalamander.js
 * Phase 5 Wave P5A08 - c7_apex_part_brimstone_twinsalamander (硫磺双首螈焦硫晶腺角核素材 / Brimstone Twinsalamander Part)
 *
 * Pure hard-surface micro-voxel apex monster ecology specimen (VS = 0.008m, groundOffsetY === 0):
 * - Stepped volcanic-obsidian specimen plinth with under-arch recess (g.clear()) and riveted
 *   scorched-bronze corner claws and twin containment hoops (metallic_forged) firmly grounded at y = 0.
 * - Symmetric apex bifurcated charred-bone horn-crests sweeping outward and upward with forked
 *   secondary tines, osteoderm ridges, and inlaid glowing brimstone-orange fissure veins (emissive_rune).
 * - Central lava-cracked osteoderm bone bridge (hollowed archway via g.clear()) cinched with a
 *   scorched-bronze keystone collar linking the twin bright-yellow faceted sulfur crystal gland sacs
 *   (translucent_crystal + emissive_rune).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_apex_part_brimstone_twinsalamander';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.696, 0.592, 0.288]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'breakable_part',
      'apex_trophy',
      'relic',
      'brimstone_twinsalamander',
      'venom_sac',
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
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.28, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_METAL = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_RUNE = 'emissive_rune';

// 22-shade charred obsidian bone, volcanic slag, scorched bronze, bright yellow sulfur crystals & brimstone lava fire
const PAL = Object.freeze({
  // Charred obsidian-bone horn crests & plinth
  boneVoid: 0x141216,
  boneChar: 0x211e24,
  boneDark: 0x332e36,
  boneMid: 0x4a434d,
  boneAsh: 0x695f69,
  boneHighlight: 0x8c8085,

  // Heated volcanic slag crust bordering molten cracks
  slagDark: 0x4d2618,
  slagHot: 0x75381d,

  // Scorched forged-bronze hoops, keystone collar & rivets (metallic_forged)
  bronzeDeep: 0x3d2817,
  bronzeDark: 0x694524,
  bronzeMid: 0x996934,
  bronzeBright: 0xcf974e,

  // Faceted bright-yellow sulfur crystal clusters (translucent_crystal)
  sulfurDeep: 0xbfa10a,
  sulfurGold: 0xe6c817,
  sulfurBright: 0xf7e340,
  sulfurPale: 0xfff58f,

  // Incandescent brimstone-orange lava cracks & sulfur-fire gland veins (emissive_rune)
  fireCrimson: 0xc9320c,
  fireOrange: 0xf25c11,
  fireBright: 0xff8c1a,
  fireAmber: 0xffc824,
  fireSulfur: 0xfff052,
  fireWhiteHot: 0xffffb5,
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

  const W = 94;
  const H = 82;
  const D = 64;
  const cx = 47;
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

  const charredBoneShade = (x, y, z, boost = 0) => {
    const n = hash3(x, y, z);
    if (boost > 0.72) return n > 0.45 ? PAL.boneHighlight : PAL.boneAsh;
    if (boost > 0.32) return n > 0.5 ? PAL.boneAsh : PAL.boneMid;
    if (boost < -0.3) return n > 0.45 ? PAL.boneChar : PAL.boneVoid;
    return n > 0.52 ? PAL.boneMid : PAL.boneDark;
  };

  // Helper for sharp 6-faceted bright-yellow sulfur crystal prisms
  const sculptSulfurCrystal = (ox, oy, oz, dx, dy, dz, len, baseR) => {
    const mag = Math.hypot(dx, dy, dz) || 1;
    const ux = dx / mag;
    const uy = dy / mag;
    const uz = dz / mag;
    const refX = Math.abs(uy) < 0.9 ? 0 : 1;
    const refY = Math.abs(uy) < 0.9 ? 1 : 0;
    const refZ = 0;
    const vx0 = uy * refZ - uz * refY;
    const vy0 = uz * refX - ux * refZ;
    const vz0 = ux * refY - uy * refX;
    const vMag = Math.hypot(vx0, vy0, vz0) || 1;
    const vx = vx0 / vMag;
    const vy = vy0 / vMag;
    const vz = vz0 / vMag;
    const wx = uy * vz - uz * vy;
    const wy = uz * vx - ux * vz;
    const wz = ux * vy - uy * vx;

    const steps = Math.ceil(len * 2.2);
    for (let s = 0; s <= steps; s += 1) {
      const f = s / steps;
      const rad = f < 0.65
        ? baseR * (1 - f * 0.2)
        : baseR * 0.87 * Math.max(0.1, (1 - f) / 0.35);
      const px = ox + ux * (f * len);
      const py = oy + uy * (f * len);
      const pz = oz + uz * (f * len);
      const rInt = Math.ceil(rad + 0.5);
      for (let b = -rInt; b <= rInt; b += 1) {
        for (let a = -rInt; a <= rInt; a += 1) {
          const ang = Math.atan2(b, a);
          const sector = ((ang % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
          const maxR = rad / Math.max(0.866, Math.cos(sector));
          const dist = Math.hypot(a, b);
          if (dist > maxR) continue;

          const gx = px + vx * a + wx * b;
          const gy = py + vy * a + wy * b;
          const gz = pz + vz * a + wz * b;
          const isOuter = dist >= maxR - 1.3;
          const onEdge = Math.abs(sector) > (Math.PI / 6) - 0.14 && isOuter;

          if (f < 0.18 && isOuter) {
            put(gx, gy, gz, PAL.slagHot, MAT_SOLID);
          } else if (isOuter && !onEdge && f < 0.80) {
            const col = f > 0.55 ? PAL.sulfurPale : (f > 0.32 ? PAL.sulfurBright : PAL.sulfurGold);
            put(gx, gy, gz, col, MAT_CRYSTAL);
          } else {
            let col = PAL.fireSulfur;
            if (f > 0.78 || dist < maxR * 0.42) col = PAL.fireWhiteHot;
            else if (onEdge) col = PAL.fireAmber;
            else if (f < 0.28) col = PAL.sulfurDeep;
            put(gx, gy, gz, col, MAT_RUNE);
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. VOLCANIC-OBSIDIAN SPECIMEN PLINTH & SCORCHED-BRONZE CLAWS (y = 0..10)
  // =========================================================================
  for (let y = 0; y <= 6; y += 1) {
    const rx = y <= 2 ? 32.5 : (y <= 4 ? 30.5 : 28.5);
    const rz = y <= 2 ? 17.5 : (y <= 4 ? 16.0 : 14.5);
    for (let z = cz - 19; z <= cz + 19; z += 1) {
      for (let x = cx - 34; x <= cx + 34; x += 1) {
        const ax = Math.abs(x - cx) / rx;
        const az = Math.abs(z - cz) / rz;
        if (ax <= 1.0 && az <= 1.0 && ax + az <= 1.62) {
          const isRim = ax > 0.88 || az > 0.86 || ax + az > 1.50;
          const col = y === 6
            ? (isRim ? PAL.boneMid : PAL.boneDark)
            : (isRim ? PAL.boneDark : PAL.boneVoid);
          put(x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // Carve central plinth under-archway recess via g.clear()
  for (let y = 0; y <= 3; y += 1) {
    for (let x = cx - 10; x <= cx + 10; x += 1) {
      if (Math.abs(x - cx) <= 9 - y * 2) {
        for (let z = cz - 18; z <= cz + 18; z += 1) {
          clearAt(x, y, z);
        }
      }
    }
  }

  // Four riveted scorched-bronze corner clamp claws & front nameplate (metallic_forged)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const gx = cx + sx * 25;
      const gz = cz + sz * 12;
      for (let y = 0; y <= 8; y += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.abs(dx) + Math.abs(dz) <= 3) {
              const isRivet = (y === 6 || y === 3) && dx === 0 && dz === 0;
              put(gx + dx, y, gz + dz, isRivet ? PAL.bronzeBright : (y <= 2 ? PAL.bronzeDeep : PAL.bronzeMid), MAT_METAL);
            }
          }
        }
      }
    }
  }
  for (let y = 1; y <= 4; y += 1) {
    for (let x = cx - 8; x <= cx + 8; x += 1) {
      const isBorder = y === 1 || y === 4 || Math.abs(x - cx) === 8;
      put(x, y, cz + 17, isBorder ? PAL.bronzeDeep : (Math.abs(x - cx) === 7 ? PAL.bronzeBright : PAL.bronzeMid), MAT_METAL);
    }
  }

  // =========================================================================
  // 2. CENTRAL LAVA-CRACKED OSTEODERM BONE BRIDGE & KEYSTONE RING (y = 14..32)
  // =========================================================================
  for (let x = cx - 22; x <= cx + 22; x += 1) {
    const u = (x - cx) / 22; // -1..1
    const archY = 23.5 - u * u * 7.5;
    const radY = 5.4 - Math.abs(u) * 1.1;
    const radZ = 6.2 - Math.abs(u) * 0.9;

    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dy = -6; dy <= 6; dy += 1) {
        const d = Math.hypot(dy / radY, dz / radZ);
        if (d <= 1.0) {
          const wy = Math.round(archY + dy);
          const wz = cz + dz;
          // Zig-zag molten brimstone lava fissure running along the bridge spine & flanks
          const crackDist = Math.abs(dz - Math.sin(x * 0.35) * 2.2);
          const inCrack = crackDist < 1.05 && d > 0.55;
          const nearCrack = crackDist < 2.1 && d > 0.65;

          if (inCrack) {
            const col = Math.abs(u) < 0.35 ? PAL.fireWhiteHot : (dy > 0 ? PAL.fireAmber : PAL.fireOrange);
            put(x, wy, wz, col, MAT_RUNE);
          } else if (nearCrack) {
            put(x, wy, wz, PAL.slagHot, MAT_SOLID);
          } else {
            const isVertebra = Math.abs(x - cx) % 4 === 0 && dy > 2;
            put(x, wy, wz, charredBoneShade(x, wy, wz, isVertebra ? 0.65 : (dy > 0 ? 0.25 : -0.2)), MAT_SOLID);
          }
        }
      }
    }
  }

  // Carve crisp open arch underneath the bone bridge via g.clear()
  for (let y = 7; y <= 17; y += 1) {
    for (let x = cx - 9; x <= cx + 9; x += 1) {
      if (Math.hypot((x - cx) / 9.2, (y - 7) / 10.2) <= 1.0) {
        for (let z = cz - 9; z <= cz + 9; z += 1) {
          clearAt(x, y, z);
        }
      }
    }
  }

  // Central scorched-bronze keystone collar cinching the middle of the lava-cracked bridge
  for (let dx = -3; dx <= 3; dx += 1) {
    const isEdge = Math.abs(dx) === 3;
    for (let a = 0; a < 36; a += 1) {
      const ang = (a / 36) * Math.PI * 2;
      const by = 23.5 + Math.sin(ang) * 6.5;
      const bz = cz + Math.cos(ang) * 7.2;
      const isRivet = dx === 0 && a % 6 === 0;
      fillSphere(
        cx + dx,
        by,
        bz,
        0.9,
        1.1,
        1.1,
        isRivet ? PAL.bronzeBright : (isEdge ? PAL.bronzeDeep : PAL.bronzeMid),
        MAT_METAL
      );
    }
  }

  // =========================================================================
  // 3. TWIN SYMMETRIC BIFURCATED CHARRED-BONE APEX HORN-CRESTS (y = 6..72)
  // =========================================================================
  for (const s of [-1, 1]) {
    // Solid pedestal anchor pillar under each twin sac/crest base
    for (let y = 6; y <= 18; y += 1) {
      fillSphere(cx + s * 19, y, cz, 8.2, 2.2, 8.2, (x, y2, z) => charredBoneShade(x, y2, z, -0.25), MAT_SOLID);
    }

    // Primary towering charred-bone horn arch sweeping outward then curving proudly upward
    const mainP0 = [cx + s * 17, 13, cz - 4];
    const mainP1 = [cx + s * 39, 22, cz - 10];
    const mainP2 = [cx + s * 44, 52, cz - 3];
    const mainP3 = [cx + s * 29, 71, cz + 6];

    const STEPS = 110;
    for (let i = 0; i <= STEPS; i += 1) {
      const t = i / STEPS;
      const [px, py, pz] = cubicBezier(mainP0, mainP1, mainP2, mainP3, t);
      // Segmented osteoderm bone ridges along the horn crest
      const segWave = Math.pow(Math.max(0, Math.cos(t * Math.PI * 16)), 4);
      const r = Math.max(1.0, 6.2 * Math.pow(1 - t * 0.82, 0.85) + segWave * 0.85);

      fillSphere(px, py, pz, r, r * 0.95, r * 0.9, (x, y, z, dx, dy, dz) => {
        // Glowing brimstone-orange sulfur-fire fissure vein inlaid along the inner/front ridge
        const onVein = s * dx < -0.45 && Math.abs(dz) < 0.35 && t > 0.08 && t < 0.84;
        if (onVein) return t > 0.55 ? PAL.fireSulfur : (t > 0.25 ? PAL.fireBright : PAL.fireOrange);
        if (segWave > 0.65 && t < 0.82) return PAL.boneHighlight;
        return charredBoneShade(x, y, z, dy * 0.5 + t * 0.35);
      }, MAT_SOLID);

      // Explicit emissive_rune brimstone fissure stripe along inner edge of the charred horn
      if (t > 0.10 && t < 0.85 && i % 2 === 0) {
        const vx = px - s * (r * 0.82);
        const vy = py;
        const vz = pz + 0.6;
        put(vx, vy, vz, t > 0.6 ? PAL.fireSulfur : (i % 6 === 0 ? PAL.fireAmber : PAL.fireOrange), MAT_RUNE);
      }
    }

    // Secondary forked bone tine branching forward & outward at mid-arch (双叉骨嵴)
    const forkP0 = cubicBezier(mainP0, mainP1, mainP2, mainP3, 0.42);
    const forkP1 = [forkP0[0] + s * 8, forkP0[1] + 5, forkP0[2] + 9];
    const forkP2 = [forkP0[0] + s * 6, forkP0[1] + 15, forkP0[2] + 17];
    const forkP3 = [forkP0[0] - s * 2, forkP0[1] + 24, forkP0[2] + 15];

    for (let i = 0; i <= 54; i += 1) {
      const t = i / 54;
      const [fx, fy, fz] = cubicBezier(forkP0, forkP1, forkP2, forkP3, t);
      const r = Math.max(0.85, 3.6 * (1 - t * 0.76));
      fillSphere(fx, fy, fz, r, r, r, (x, y, z, _dx, dy) => {
        if (t > 0.78) return PAL.boneHighlight;
        return charredBoneShade(x, y, z, dy * 0.4 + 0.2);
      }, MAT_SOLID);
      if (t > 0.12 && t < 0.72 && i % 3 === 0) {
        put(fx, fy - r * 0.75, fz + 0.5, PAL.fireBright, MAT_RUNE);
      }
    }

    // =========================================================================
    // 4. BRIGHT-YELLOW SULFUR CRYSTAL GLAND SACS & BRONZE HOOPS (x = cx ± 18)
    // =========================================================================
    const gx = cx + s * 18.5;
    const gy = 22.5;
    const gz = cz + 3.0;

    // Distended ribbed brimstone gland sac body cradled inside each twin bone fork
    fillSphere(gx, gy, gz, 8.8, 10.2, 8.4, (x, y, z, dx, dy, dz) => {
      const radial = Math.hypot(dx, dy, dz);
      const rib = Math.cos(Math.atan2(dz, dx) * 6 + dy * 2.2);
      // Scorched volcanic casing below, glowing bright sulfur-fire veins & yellow core peeking through ribs
      if (dy < -0.45 && radial > 0.72) return charredBoneShade(x, y, z, -0.2);
      if (rib > 0.58 && radial > 0.74) return PAL.slagDark;
      if (dy > 0.15) return radial < 0.7 ? PAL.fireWhiteHot : PAL.fireSulfur;
      return rib < -0.2 ? PAL.fireAmber : PAL.fireOrange;
    }, MAT_SOLID);

    // Paint bright emissive_rune brimstone-fire ducts wrapping each gland sac
    for (let a = 0; a < 24; a += 1) {
      const ang = (a / 24) * Math.PI * 2;
      const rx = gx + Math.cos(ang) * 8.6;
      const ry = gy + Math.sin(ang * 2) * 3.5;
      const rz = gz + Math.sin(ang) * 8.2;
      put(rx, ry, rz, a % 3 === 0 ? PAL.fireWhiteHot : PAL.fireSulfur, MAT_RUNE);
    }

    // Erupting faceted bright-yellow sulfur crystal cluster bursting from top & front of each gland sac
    sculptSulfurCrystal(gx, gy + 5.5, gz, -s * 0.18, 1.0, 0.16, 22.0, 4.0);
    sculptSulfurCrystal(gx + s * 3.2, gy + 4.5, gz + 2.5, s * 0.34, 0.92, 0.35, 16.5, 2.9);
    sculptSulfurCrystal(gx - s * 2.8, gy + 4.0, gz + 3.2, -s * 0.32, 0.88, 0.42, 14.5, 2.6);
    sculptSulfurCrystal(gx + s * 1.0, gy + 2.0, gz + 5.5, s * 0.15, 0.55, 0.85, 12.0, 2.4);

    // Scorched-bronze containment hoop cinching the sulfur gland sac down to the specimen plinth
    for (let a = 0; a < 42; a += 1) {
      const ang = (a / 42) * Math.PI * 2;
      const hx = gx + Math.cos(ang) * 9.5;
      const hz = gz + Math.sin(ang) * 9.1;
      const isRivet = a % 7 === 0;
      put(hx, 15, hz, PAL.bronzeDeep, MAT_METAL);
      put(hx, 16, hz, isRivet ? PAL.bronzeBright : PAL.bronzeMid, MAT_METAL);
      put(hx, 17, hz, PAL.bronzeDark, MAT_METAL);
    }
    // Vertical bronze tie-down straps bolting the hoop to plinth y = 6..16
    for (const tz of [-8.8, 8.8]) {
      for (let y = 6; y <= 16; y += 1) {
        put(gx, y, gz + tz, y % 4 === 0 ? PAL.bronzeBright : PAL.bronzeMid, MAT_METAL);
        put(gx + s, y, gz + tz, PAL.bronzeDark, MAT_METAL);
      }
    }

    // Glowing brimstone-fire conduit arching from each sulfur gland sac into the central keystone collar
    for (let k = 0; k <= 24; k += 1) {
      const f = k / 24;
      const cx2 = gx * (1 - f) + cx * f;
      const cy2 = (gy + 6) * (1 - f) + 29 * f + Math.sin(f * Math.PI) * 5.0;
      const cz2 = gz * (1 - f) + (cz + 5) * f;
      fillSphere(cx2, cy2, cz2, 1.35, 1.35, 1.35, f > 0.4 && f < 0.7 ? PAL.fireWhiteHot : PAL.fireOrange, MAT_RUNE);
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

function _w7CraftPaint(g, defaultPreset = 'ashlar') {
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
