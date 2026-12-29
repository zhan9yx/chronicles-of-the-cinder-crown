/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_redhorn_aurochs.js
 * Phase 5 Wave P5A06 - c6_mhe_part_redhorn_aurochs (红角野牛赤铁弯角素材 / Redhorn Aurochs Part)
 *
 * Pure hard-surface micro-voxel monster ecology specimen (VS = 0.008m, groundOffsetY === 0):
 * - Chamfered charred-oak specimen plinth with carved under-arch recesses (g.clear()) and
 *   riveted forged-iron corner brackets and central skull-cradle stanchion (forged_metal).
 * - Rugged scorched-brown and weathered ivory aurochs frontal skull crown with carved orbital
 *   and nasal notches (g.clear()), ossified horn pedicles, and a riveted wrought-iron bridge yoke.
 * - Symmetric massive redhorn aurochs horns sweeping outward, forward, and gracefully upward,
 *   sculpted with helical spiral growth-ring ridges transitioning from dark-brown root through
 *   layered oxblood-crimson keratin to metallic dark-crimson iron-hardened tips (forged_metal),
 *   cinched with forged-iron retaining collars.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhe_part_redhorn_aurochs';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.744, 0.552, 0.312]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'carvable_trophy',
      'relic',
      'redhorn_aurochs',
      'trophy_horn',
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.28, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
    }),
  ]),
});

const MAT_SOLID = 'fur';
const MAT_METAL = 'forged_metal';

// 21-shade charred oak, scorched frontal bone, umber-to-crimson keratin, red-iron tips & forged wrought iron
const PAL = Object.freeze({
  // Charred oak plinth
  oakDeep: 0x1c1512,
  oakMid: 0x2e221b,
  oakEdge: 0x453328,

  // Scorched-brown to weathered ivory frontal skull bone
  boneScorch: 0x3d2e24,
  boneUmber: 0x5c4738,
  boneAged: 0x826a55,
  boneMid: 0xad967d,
  boneIvory: 0xd4c2ab,

  // Horn root dark brown to layered oxblood-crimson keratin
  hornRootDeep: 0x2b1814,
  hornRootBrown: 0x4a221a,
  hornOxblood: 0x6b1a16,
  hornCrimson: 0x8f1f19,
  hornScarlet: 0xb52b21,
  hornHighlight: 0xd64533,

  // Hardened metallic dark-crimson red-iron horn tips (forged_metal)
  redIronDark: 0x4d1717,
  redIronMid: 0x7a2422,
  redIronBright: 0xb03c35,

  // Forged wrought-iron retaining collars, yoke & plinth brackets (forged_metal)
  ironShadow: 0x1c2029,
  ironDark: 0x2e3542,
  ironMid: 0x4d5668,
  ironHighlight: 0x7d889c,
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

function cubicBezierTangent(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [
    3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]),
    3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]),
    3 * u * u * (p1[2] - p0[2]) + 6 * u * t * (p2[2] - p1[2]) + 3 * t * t * (p3[2] - p2[2]),
  ];
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 104;
  const H = 74;
  const D = 66;
  const cx = 52;
  const cz = 26;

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

  const boneShade = (x, y, z, boost = 0) => {
    const n = hash3(x, y, z);
    if (boost > 0.72) return n > 0.4 ? PAL.boneIvory : PAL.boneMid;
    if (boost > 0.32) return n > 0.45 ? PAL.boneMid : PAL.boneAged;
    if (boost < -0.3) return n > 0.45 ? PAL.boneScorch : PAL.boneUmber;
    return n > 0.5 ? PAL.boneAged : PAL.boneUmber;
  };

  // =========================================================================
  // 1. CHARRED-OAK & FORGED-IRON SPECIMEN PLINTH (y = 0..10)
  // =========================================================================
  for (let y = 0; y <= 6; y += 1) {
    const rx = y <= 2 ? 24.5 : (y <= 4 ? 22.5 : 20.5);
    const rz = y <= 2 ? 15.5 : (y <= 4 ? 14.0 : 12.5);
    for (let z = cz - 17; z <= cz + 17; z += 1) {
      for (let x = cx - 26; x <= cx + 26; x += 1) {
        const ax = Math.abs(x - cx) / rx;
        const az = Math.abs(z - cz) / rz;
        if (ax <= 1.0 && az <= 1.0 && ax + az <= 1.62) {
          const isRim = ax > 0.88 || az > 0.86 || ax + az > 1.50;
          const grain = ((x + Math.floor(z * 0.5)) % 5 === 0) ? 1 : 0;
          const col = y === 6
            ? (isRim ? PAL.oakEdge : PAL.oakMid)
            : (isRim || grain ? PAL.oakMid : PAL.oakDeep);
          put(x, y, z, col, 'timber');
        }
      }
    }
  }

  // Carve arched under-cut plinth feet recesses via g.clear() on front & back edges
  for (let y = 0; y <= 2; y += 1) {
    for (let x = cx - 12; x <= cx + 12; x += 1) {
      if (Math.abs(x - cx) <= 10 - y * 2) {
        for (let z = cz - 16; z <= cz + 16; z += 1) {
          if (Math.abs(z - cz) >= 10) {
            clearAt(x, y, z);
          }
        }
      }
    }
  }

  // Four riveted wrought-iron plinth corner guards & central iron cradle stanchion
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const gx = cx + sx * 18;
      const gz = cz + sz * 11;
      for (let y = 0; y <= 7; y += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.abs(dx) + Math.abs(dz) <= 3) {
              const isRivet = y === 5 && dx === 0 && dz === 0;
              put(gx + dx, y, gz + dz, isRivet ? PAL.ironHighlight : (y <= 2 ? PAL.ironShadow : PAL.ironDark), MAT_METAL);
            }
          }
        }
      }
    }
  }

  // Heavy central forged-iron Y-cradle stanchion supporting the frontal skull crown
  for (let y = 5; y <= 14; y += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        if (Math.abs(dx) <= 6 + (y - 5) * 0.35 && Math.abs(dz) <= 5) {
          const isEdge = Math.abs(dx) >= 5 || Math.abs(dz) === 5;
          put(cx + dx, y, cz + dz, isEdge ? PAL.ironMid : PAL.ironDark, MAT_METAL);
        }
      }
    }
  }

  // =========================================================================
  // 2. RUGGED SCORCHED-BROWN AUROCHS FRONTAL SKULL CROWN (y = 8..35)
  // =========================================================================
  // Broad heavy cranial boss tapering downward toward nasal bridge (+Z) and thick at top crest
  for (let y = 8; y <= 34; y += 1) {
    const t = (y - 8) / 26; // 0 at nasal base, 1 at top intercornual ridge
    const halfX = Math.round(9.5 + Math.sin(t * Math.PI * 0.78) * 9.5 + t * 2.5);
    const halfZ = Math.round(9.5 * (1 - Math.abs(t - 0.55) * 0.45));
    const zShift = Math.round((1 - t) * 5.0 - 2.0);

    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        const nx = dx / Math.max(1, halfX);
        const nz = dz / Math.max(1, halfZ);
        // Shield-shaped bovine frontal boss with raised twin brow ridges
        const browMod = 1 + Math.exp(-Math.pow((Math.abs(nx) - 0.55) * 3.5, 2)) * 0.16;
        const r2 = (nx / browMod) * (nx / browMod) + nz * nz;
        if (r2 <= 1.0) {
          const x = cx + dx;
          const z = cz + zShift + dz;
          const isSagittalRidge = Math.abs(dx) <= 2 && nz > 0.25 && t > 0.2;
          const isCrest = t > 0.78 || (Math.abs(nx) > 0.65 && t > 0.45);
          // Scorched-brown lower/recessed areas transitioning to pale weathered ivory bone crest
          const boost = isSagittalRidge
            ? 0.75
            : (isCrest ? 0.45 : (t < 0.28 || nz < -0.35 ? -0.42 : 0.08));
          put(x, y, z, boneShade(x, y, z, boost), 'plaster');
        }
      }
    }
  }

  // Carve authentic recessed bovine orbital eye-sockets & lower nasal cavity via g.clear()
  for (const sx of [-1, 1]) {
    clearSphere(cx + sx * 11.5, 13.5, cz + 7.5, 3.6, 3.4, 4.2);
    // Raised supraorbital bone brow arch above each eye notch
    for (let a = 0; a <= 14; a += 1) {
      const ang = (a / 14) * Math.PI;
      const bx = cx + sx * (11.5 + Math.cos(ang) * 3.4);
      const by = 14.5 + Math.sin(ang) * 3.6;
      const bz = cz + 6.5 + Math.sin(ang) * 1.5;
      fillSphere(bx, by, bz, 1.3, 1.2, 1.4, PAL.boneIvory, 'plaster');
    }
  }
  clearSphere(cx, 10.5, cz + 10.5, 3.4, 2.8, 3.2);

  // Heavy riveted forged-iron yoke strap binding the frontal skull boss centrally (forged_metal)
  for (let y = 7; y <= 35; y += 1) {
    for (let dz = -11; dz <= 12; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const x = cx + dx;
        const z = cz + dz;
        const hasBone = g.get(x, y, z) !== 0;
        const nearFrontOrTop = (z >= cz + 6 && z <= cz + 11) || (z <= cz - 7 && z >= cz - 10) || y >= 33;
        if (hasBone && nearFrontOrTop) {
          const isEdge = Math.abs(dx) === 3;
          const isRivet = dx === 0 && y % 6 === 0;
          put(
            x,
            y,
            z + (z > cz ? 1 : (z < cz ? -1 : 0)),
            isRivet ? PAL.ironHighlight : (isEdge ? PAL.ironShadow : PAL.ironMid),
            MAT_METAL
          );
        }
      }
    }
  }
  // Central forged-iron heraldic boss stud on front forehead
  fillSphere(cx, 23, cz + 9.5, 3.2, 3.2, 1.8, (x, y, z, dx, dy) => {
    const r = Math.hypot(dx, dy);
    return r < 0.45 ? PAL.redIronBright : (r < 0.78 ? PAL.ironHighlight : PAL.ironDark);
  }, MAT_METAL);

  // =========================================================================
  // 3. SYMMETRIC MASSIVE REDHORN AUROCHS HORNS WITH HELICAL GROWTH RIDGES
  // =========================================================================
  for (const s of [-1, 1]) {
    // Sweeping outward, forward (+Z), then curving proudly upward and slightly inward at tip
    const p0 = [cx + s * 11.5, 24.5, cz - 1.5];
    const p1 = [cx + s * 36.0, 17.5, cz + 6.5];
    const p2 = [cx + s * 51.0, 41.5, cz + 25.0];
    const p3 = [cx + s * 39.5, 67.5, cz + 18.0];

    // Rugged ossified bone pedicle burr collar joining skull to horn base
    fillSphere(p0[0], p0[1], p0[2], 6.8, 7.2, 6.8, (x, y, z) => boneShade(x, y, z, -0.25), 'plaster');

    const STEPS = 140;
    for (let i = 0; i <= STEPS; i += 1) {
      const t = i / STEPS;
      const [px, py, pz] = cubicBezier(p0, p1, p2, p3, t);
      const [tx, ty, tz] = cubicBezierTangent(p0, p1, p2, p3, t);
      const tMag = Math.hypot(tx, ty, tz) || 1;
      const ux = tx / tMag;
      const uy = ty / tMag;
      const uz = tz / tMag;

      // Orthonormal cross-section basis (v, w) perpendicular to horn tangent
      const refX = 0;
      const refY = Math.abs(uy) < 0.9 ? 1 : 0;
      const refZ = Math.abs(uy) < 0.9 ? 0 : 1;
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

      // Taper from thick oval root (7.4 voxels) to razor-sharp tip (0.95 voxels)
      const baseR = 7.4 * Math.pow(1 - t * 0.87, 0.88);
      // Forged wrought-iron retaining collars tightly banding the horn at t = 0.13 and t = 0.43
      const inRootBand = Math.abs(t - 0.13) < 0.032;
      const inMidBand = Math.abs(t - 0.43) < 0.026;
      const inIronBand = inRootBand || inMidBand;
      const isBandEdge = Math.abs(Math.abs(t - 0.13) - 0.032) < 0.008 || Math.abs(Math.abs(t - 0.43) - 0.026) < 0.007;

      const rMax = Math.ceil(baseR + (inIronBand ? 1.8 : 1.1));
      for (let b = -rMax; b <= rMax; b += 1) {
        for (let a = -rMax; a <= rMax; a += 1) {
          // Slightly elliptical cross-section (taller than wide like real wild aurochs horn)
          const ellDist = Math.hypot(a * 1.06, b * 0.92);
          const theta = Math.atan2(b, a);

          // Helical spiral growth-ring annuli wrapping around the horn shaft
          const spiralPhase = t * Math.PI * 28 + s * theta * 2.0;
          const ridgeWave = Math.cos(spiralPhase);
          const growthAmp = (t > 0.06 && t < 0.84 && !inIronBand) ? (0.58 * (1 - t * 0.55)) : 0;
          const localR = baseR + (inIronBand ? 1.05 : ridgeWave * growthAmp);

          if (ellDist > localR) continue;

          const gx = px + vx * a + wx * b;
          const gy = py + vy * a + wy * b;
          const gz = pz + vz * a + wz * b;

          if (inIronBand && ellDist >= baseR - 0.4) {
            // Riveted wrought-iron retaining band (forged_metal)
            const isRivet = !isBandEdge && Math.abs(Math.cos(theta * 4)) > 0.92;
            const col = isRivet
              ? PAL.ironHighlight
              : (isBandEdge ? PAL.ironShadow : (ellDist > baseR + 0.5 ? PAL.ironMid : PAL.ironDark));
            put(gx, gy, gz, col, MAT_METAL);
          } else if (t >= 0.72) {
            // Metallic dark-crimson hardened red-iron horn tips (forged_metal)
            const tipF = (t - 0.72) / 0.28;
            let col = PAL.redIronDark;
            if (tipF > 0.62 || (ridgeWave > 0.45 && tipF > 0.25)) col = PAL.redIronBright;
            else if (tipF > 0.25 || b > 0) col = PAL.redIronMid;
            put(gx, gy, gz, col, 'plaster');
          } else {
            // Keratin horn color gradient: dark charred brown root -> deep oxblood -> bright crimson spiral ridges
            const n = hash3(Math.round(gx), Math.round(gy), Math.round(gz));
            let col = PAL.hornCrimson;
            if (t < 0.14) {
              col = ridgeWave > 0.2 ? PAL.hornRootBrown : PAL.hornRootDeep;
            } else if (t < 0.28) {
              col = ridgeWave > 0.35 ? PAL.hornOxblood : (ridgeWave < -0.25 ? PAL.hornRootDeep : PAL.hornRootBrown);
            } else if (t < 0.52) {
              if (ridgeWave > 0.42) col = PAL.hornScarlet;
              else if (ridgeWave < -0.35) col = PAL.hornOxblood;
              else col = n > 0.5 ? PAL.hornCrimson : PAL.hornOxblood;
            } else {
              if (ridgeWave > 0.45) col = PAL.hornHighlight;
              else if (ridgeWave < -0.3) col = PAL.hornOxblood;
              else col = n > 0.45 ? PAL.hornScarlet : PAL.hornCrimson;
            }
            put(gx, gy, gz, col, 'plaster');
          }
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
  g.materialKeys = ['fur'];
  g._matIndexByKey = new Map([['fur', 1]]);
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'fur' || k === '1') return defaultPreset;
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
