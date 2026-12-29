/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p5r_frostwing_icedrake.js
 * Phase 5 Wave P5A09 - c7_apex_part_frostwing_icedrake (霜翼冰龙寒晶翼骨棘羽素材 / Frostwing Icedrake Part)
 *
 * Pure hard-surface micro-voxel apex monster ecology specimen (VS = 0.008m, groundOffsetY === 0):
 * - Chamfered dark glacial-slate specimen plinth with carved under-archways (g.clear()) and
 *   forged silver-steel clamps, corner studs, and wrist-collar clasps (metallic_forged) grounded at y = 0.
 * - Dramatic fanned apex icedrake wing-bone armature: frosted-ivory humerus & forearm rising to
 *   an armored carpal wrist nexus (embedding an aurora ice-blue core via emissive_rune) with hooked
 *   thumb-claw and four radiating knuckle-jointed wing-finger spars.
 * - Multi-layered overlapping faceted ice-blue crystalline feather-blades (translucent_crystal)
 *   spanning the wing bays with concave scalloped trailing edges and sharp hexagonal icicle frost
 *   prisms erupting from every wing-finger tip.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_apex_part_frostwing_icedrake';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.808, 0.704, 0.200]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'breakable_part',
      'apex_trophy',
      'relic',
      'frostwing_icedrake',
      'wing_blade',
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
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.20 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
    }),
  ]),
});

const MAT_SOLID = 'plaster';
const MAT_METAL = 'forged_metal';
const MAT_CRYSTAL = 'ice';
const MAT_RUNE = 'emissive_rune';

// 22-shade glacial slate, frosted dragon wing-bone, glacier sapphire, faceted ice crystal, aurora glow & silver-steel
const PAL = Object.freeze({
  // Glacial dark slate plinth
  slateDeep: 0x161d29,
  slateMid: 0x243042,
  slateEdge: 0x384961,

  // Frosted icedrake wing-bone & knuckle cartilage
  boneShadow: 0x59697d,
  boneCool: 0x7d8fa6,
  boneMid: 0xa6b7cc,
  boneFrost: 0xd0dce8,
  boneIvory: 0xedf4fa,

  // Deep glacier sapphire structural ribs & under-facets
  glacierDeep: 0x13385e,
  glacierMid: 0x1c598f,
  glacierBright: 0x2d82bd,

  // Faceted crystalline ice-blade wing feathers & icicles (translucent_crystal)
  iceBlue: 0x38a3e0,
  iceCyan: 0x6bc7f5,
  iceFrost: 0xa8e4ff,
  iceWhite: 0xdcf5ff,

  // Aurora ice-blue core & crystalline marrow veins (emissive_rune)
  auroraDeep: 0x0ea5e9,
  auroraCyan: 0x38e8ff,
  auroraBright: 0x8af7ff,
  auroraCore: 0xe0ffff,

  // Forged silver-steel specimen clamps, wrist collar & rivets (metallic_forged)
  steelDark: 0x526070,
  steelMid: 0x8c9eb3,
  steelBright: 0xd1deeb,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function evalArc(p0, p1, bow, t) {
  const s = Math.sin(t * Math.PI);
  return [
    p0[0] + (p1[0] - p0[0]) * t + bow[0] * s,
    p0[1] + (p1[1] - p0[1]) * t + bow[1] * s,
    p0[2] + (p1[2] - p0[2]) * t + bow[2] * s,
  ];
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 104;
  const H = 92;
  const D = 44;
  const cx = 42;
  const cz = 22;

  const g = grid(W, H, D, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  _w7CraftPaint(g, 'plaster');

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

  const boneShade = (x, y, z, boost = 0) => {
    const n = hash3(x, y, z);
    if (boost > 0.72) return n > 0.4 ? PAL.boneIvory : PAL.boneFrost;
    if (boost > 0.32) return n > 0.45 ? PAL.boneFrost : PAL.boneMid;
    if (boost < -0.28) return n > 0.45 ? PAL.boneShadow : PAL.boneCool;
    return n > 0.5 ? PAL.boneMid : PAL.boneCool;
  };

  // Helper to sculpt a sharp 6-faceted hexagonal frost icicle prism along any direction
  const sculptIcicle = (ox, oy, oz, dx, dy, dz, len, baseR) => {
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

    const steps = Math.ceil(len * 2.1);
    for (let s = 0; s <= steps; s += 1) {
      const f = s / steps;
      const rad = Math.max(0.45, baseR * (1 - f * 0.88));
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
          const isOuter = dist >= maxR - 1.2;
          if (!isOuter && f < 0.72) {
            put(gx, gy, gz, f > 0.45 ? PAL.auroraCore : PAL.auroraCyan, MAT_RUNE);
          } else {
            const col = f > 0.72 ? PAL.iceWhite : (f > 0.38 ? PAL.iceFrost : PAL.iceCyan);
            put(gx, gy, gz, col, MAT_CRYSTAL);
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. GLACIAL-SLATE SPECIMEN PLINTH & SILVER-STEEL CLAMPS (y = 0..10)
  // =========================================================================
  const plinthCx = cx + 6;
  for (let y = 0; y <= 6; y += 1) {
    const rx = y <= 2 ? 32.5 : (y <= 4 ? 30.5 : 28.5);
    const rz = y <= 2 ? 12.5 : (y <= 4 ? 11.2 : 10.0);
    for (let z = cz - 14; z <= cz + 14; z += 1) {
      for (let x = plinthCx - 34; x <= plinthCx + 34; x += 1) {
        const ax = Math.abs(x - plinthCx) / rx;
        const az = Math.abs(z - cz) / rz;
        if (ax <= 1.0 && az <= 1.0 && ax + az <= 1.62) {
          const isRim = ax > 0.88 || az > 0.86 || ax + az > 1.50;
          const col = y === 6
            ? (isRim ? PAL.slateEdge : PAL.slateMid)
            : (isRim ? PAL.slateMid : PAL.slateDeep);
          put(x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // Carve recessed under-archways along front & back of plinth via g.clear()
  for (let y = 0; y <= 2; y += 1) {
    for (let x = plinthCx - 16; x <= plinthCx + 16; x += 1) {
      if (Math.abs(x - plinthCx) <= 14 - y * 2) {
        for (let z = cz - 13; z <= cz + 13; z += 1) {
          if (Math.abs(z - cz) >= 7) clearAt(x, y, z);
        }
      }
    }
  }

  // Four corner silver-steel specimen clamps & front brushed-steel nameplate (metallic_forged)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const gx = plinthCx + sx * 25;
      const gz = cz + sz * 8;
      for (let y = 0; y <= 8; y += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.abs(dx) + Math.abs(dz) <= 3) {
              const isRivet = (y === 6 || y === 3) && dx === 0 && dz === 0;
              put(gx + dx, y, gz + dz, isRivet ? PAL.steelBright : (y <= 2 ? PAL.steelDark : PAL.steelMid), MAT_METAL);
            }
          }
        }
      }
    }
  }
  for (let y = 1; y <= 4; y += 1) {
    for (let x = plinthCx - 8; x <= plinthCx + 8; x += 1) {
      const isBorder = y === 1 || y === 4 || Math.abs(x - plinthCx) === 8;
      put(x, y, cz + 12, isBorder ? PAL.steelDark : (Math.abs(x - plinthCx) === 7 ? PAL.steelBright : PAL.steelMid), MAT_METAL);
    }
  }

  // =========================================================================
  // 2. ICEDRAKE HUMERUS, FOREARM & CARPAL WING-WRIST NEXUS (y = 6..78)
  // =========================================================================
  const rootPos = [cx - 18, 9, cz];
  const elbowPos = [cx - 24, 34, cz + 2];
  const wristPos = [cx - 10, 64, cz - 1];

  // Heavy silver-steel locking stanchion bolting the humerus root solidly to plinth y = 5..17
  for (let y = 5; y <= 17; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        if (Math.hypot(dx / 5.5, dz / 4.5) <= 1.0) {
          const isCollar = y === 16 || y === 11 || Math.abs(dx) >= 4;
          put(rootPos[0] + dx, y, cz + dz, isCollar ? PAL.steelBright : PAL.steelMid, MAT_METAL);
        }
      }
    }
  }

  // Sculpt humerus (root -> elbow) & armored forearm (elbow -> carpal wrist)
  const sculptArmSegment = (a, b, bow, r0, r1, steps, collarT) => {
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const [px, py, pz] = evalArc(a, b, bow, t);
      const r = r0 + (r1 - r0) * t;
      const inCollar = Math.abs(t - collarT) < 0.065;
      fillSphere(
        px,
        py,
        pz,
        r + (inCollar ? 1.1 : 0),
        r + (inCollar ? 1.1 : 0),
        r * 0.92 + (inCollar ? 1.1 : 0),
        (x, y, z, dx, dy) => {
          if (inCollar) return Math.abs(t - collarT) < 0.025 ? PAL.steelBright : PAL.steelDark;
          if (dx > 0.45 && Math.abs(dy) < 0.35 && t > 0.15 && t < 0.85) return PAL.auroraCyan;
          return boneShade(x, y, z, dy * 0.55 + 0.15);
        },
        inCollar ? MAT_METAL : MAT_SOLID
      );
      // Glowing aurora marrow seam along inner forearm edge
      if (!inCollar && t > 0.12 && t < 0.88 && i % 3 === 0) {
        put(px + r * 0.8, py, pz, PAL.auroraBright, MAT_RUNE);
      }
    }
  };

  sculptArmSegment(rootPos, elbowPos, [-3.0, 0, 1.0], 5.4, 4.8, 48, 0.48);
  sculptArmSegment(elbowPos, wristPos, [-2.5, 3.0, -1.0], 4.8, 4.4, 58, 0.55);

  // Rear elbow frost-crystal spur jutting backward-left
  sculptIcicle(elbowPos[0] - 3, elbowPos[1] - 1, elbowPos[2], -0.85, -0.35, 0.15, 13.0, 2.8);

  // Armored carpal wrist joint housing the glowing aurora ice-blue core & silver-steel bezel
  fillSphere(wristPos[0], wristPos[1], wristPos[2], 6.4, 6.4, 5.4, (x, y, z, dx, dy, dz) => {
    const r = Math.hypot(dx, dy);
    if (r < 0.52 && Math.abs(dz) > 0.4) return PAL.auroraCore;
    if (r < 0.72 && Math.abs(dz) > 0.35) return PAL.auroraCyan;
    return boneShade(x, y, z, dy * 0.5 + 0.3);
  }, MAT_SOLID);

  // Glowing aurora ice-blue core crystal embedded on front & back of wrist joint (emissive_rune)
  fillSphere(wristPos[0], wristPos[1], wristPos[2] + 3.2, 3.1, 3.3, 2.2, (x, y, z, dx, dy) => (
    Math.hypot(dx, dy) < 0.55 ? PAL.auroraCore : PAL.auroraCyan
  ), MAT_RUNE);
  fillSphere(wristPos[0], wristPos[1], wristPos[2] - 3.2, 2.8, 3.0, 2.0, PAL.auroraBright, MAT_RUNE);

  // Riveted silver-steel wrist-core bezel ring (metallic_forged)
  for (let a = 0; a < 28; a += 1) {
    const ang = (a / 28) * Math.PI * 2;
    const rx = wristPos[0] + Math.cos(ang) * 4.4;
    const ry = wristPos[1] + Math.sin(ang) * 4.4;
    put(rx, ry, wristPos[2] + 4.0, a % 4 === 0 ? PAL.steelBright : PAL.steelMid, MAT_METAL);
    put(rx, ry, wristPos[2] - 4.0, a % 4 === 0 ? PAL.steelBright : PAL.steelDark, MAT_METAL);
  }

  // Hooked razor alula thumb-claw & frost crest erupting upward from carpal wrist
  for (let i = 0; i <= 26; i += 1) {
    const t = i / 26;
    const [tx, ty, tz] = evalArc(
      [wristPos[0] - 1, wristPos[1] + 4, wristPos[2]],
      [wristPos[0] - 9, wristPos[1] + 22, wristPos[2] - 3],
      [-4.0, 3.0, -1.0],
      t
    );
    const r = Math.max(0.75, 2.8 * (1 - t * 0.78));
    fillSphere(tx, ty, tz, r, r, r, t > 0.65 ? PAL.boneIvory : boneShade(tx, ty, tz, 0.4), MAT_SOLID);
  }
  sculptIcicle(wristPos[0] + 1, wristPos[1] + 5, wristPos[2] - 1, 0.25, 0.95, -0.15, 16.0, 2.8);

  // =========================================================================
  // 3. FOUR RADIATING WING-FINGER SPARS & MULTI-LAYERED ICE-BLADE FEATHERS
  // =========================================================================
  const fingers = [
    { tip: [cx + 46, 80, cz - 4], bow: [4.0, 7.5, -2.0], r0: 3.6, r1: 1.0, icicleLen: 15.0 },
    { tip: [cx + 50, 56, cz + 1], bow: [5.5, 4.0, 0.5],  r0: 3.2, r1: 0.95, icicleLen: 14.0 },
    { tip: [cx + 43, 33, cz + 4], bow: [4.5, 1.5, 2.0],  r0: 2.8, r1: 0.9, icicleLen: 12.5 },
    { tip: [cx + 26, 15, cz + 6], bow: [3.0, -1.0, 2.5], r0: 2.5, r1: 0.9, icicleLen: 10.5 },
  ];

  // Secondary silver-steel anchor prop supporting Finger 4 onto right side of plinth (rock-solid double grounding!)
  for (let y = 5; y <= 16; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= 3) {
          put(cx + 25 + dx, y, cz + 5 + dz, (y === 15 || y === 10) ? PAL.steelBright : PAL.steelMid, MAT_METAL);
        }
      }
    }
  }

  // Sculpt each of the 4 phalange wing-finger spars with knuckle-joint swellings & tip icicles
  for (let fIdx = 0; fIdx < fingers.length; fIdx += 1) {
    const fn = fingers[fIdx];
    const steps = 76;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const [px, py, pz] = evalArc(wristPos, fn.tip, fn.bow, t);
      // 3 distinct phalange knuckle swellings along each finger bone
      const knuckle = Math.pow(Math.max(0, Math.cos((t - 0.12) * Math.PI * 6)), 8);
      const r = fn.r0 + (fn.r1 - fn.r0) * t + knuckle * 0.95;

      fillSphere(px, py, pz, r, r, r * 0.9, (x, y, z, _dx, dy) => {
        if (knuckle > 0.55) return PAL.boneIvory;
        return boneShade(x, y, z, dy * 0.5 + 0.2);
      }, MAT_SOLID);

      // Glowing aurora ice-blue channel along underside of finger spar
      if (t > 0.08 && t < 0.88 && i % 3 === 0) {
        put(px, py - r * 0.85, pz, t > 0.55 ? PAL.auroraBright : PAL.auroraCyan, MAT_RUNE);
      }

      // Leading-edge serrated frost-crystal barbs along Finger 1
      if (fIdx === 0 && (i === 24 || i === 44 || i === 62)) {
        sculptIcicle(px, py + 1, pz, 0.55, 0.82, -0.15, 9.5, 1.9);
      }
    }

    // Sharp hexagonal icicle prism erupting from every wing-finger tip!
    const dirX = fn.tip[0] - wristPos[0];
    const dirY = fn.tip[1] - wristPos[1];
    const dirZ = fn.tip[2] - wristPos[2];
    sculptIcicle(fn.tip[0], fn.tip[1], fn.tip[2], dirX, dirY, dirZ, fn.icicleLen, 2.3);
    // Flanking minor frost-shard needles at each finger tip
    sculptIcicle(fn.tip[0], fn.tip[1], fn.tip[2], dirX + 4, dirY + 12, dirZ - 5, fn.icicleLen * 0.55, 1.4);
    sculptIcicle(fn.tip[0], fn.tip[1], fn.tip[2], dirX - 2, dirY - 12, dirZ + 5, fn.icicleLen * 0.52, 1.35);
  }

  // Multi-layered overlapping faceted crystalline ice-blade feather panes spanning every wing bay
  const buildCrystalWingBay = (pA1, bowA, pB1, bowB, bladeCount) => {
    const uSteps = 44;
    const vSteps = 34;
    for (let iu = 1; iu < uSteps; iu += 1) {
      const u = iu / uSteps; // 0 = upper finger A, 1 = lower finger B
      // Deep concave scalloped trailing edge between finger tips
      const maxT = 0.90 - Math.sin(u * Math.PI) * 0.24;
      // Layered feather-blade shingle stepping (creates distinct overlapping crystalline blade ridges!)
      const bladePhase = u * bladeCount;
      const bladeIdx = Math.floor(bladePhase);
      const bladeFrac = bladePhase - bladeIdx;
      const zStep = (bladeIdx % 2 === 0 ? 1 : -1) * 0.8 + (bladeFrac - 0.5) * 1.4;

      for (let iv = 3; iv <= vSteps; iv += 1) {
        const t = (iv / vSteps) * maxT;
        const posA = evalArc(wristPos, pA1, bowA, t);
        const posB = evalArc(wristPos, pB1, bowB, t);
        const px = posA[0] + (posB[0] - posA[0]) * u;
        const py = posA[1] + (posB[1] - posA[1]) * u;
        const pz = posA[2] + (posB[2] - posA[2]) * u + zStep;

        const isBladeSpine = Math.abs(bladeFrac - 0.5) < 0.14;
        const isTrailingEdge = t >= maxT - 0.10;
        const isInnerBay = t < 0.28;

        if (isTrailingEdge) {
          // Razor frost-white glowing aurora crystal edge
          fillSphere(px, py, pz, 0.85, 0.85, 0.85, isBladeSpine ? PAL.auroraCore : PAL.auroraBright, MAT_RUNE);
        } else if (isBladeSpine && t > 0.18) {
          // Central crystalline feather quill vein (aurora glow near core, frost-white outward)
          const col = t < 0.52 ? PAL.auroraCyan : PAL.iceWhite;
          put(px, py, pz, col, t < 0.52 ? MAT_RUNE : MAT_CRYSTAL);
          put(px, py, pz + 1, PAL.iceFrost, MAT_CRYSTAL);
        } else if (isInnerBay) {
          // Deep glacier sapphire structural membrane near wrist socket
          const col = bladeFrac > 0.5 ? PAL.glacierBright : PAL.glacierMid;
          fillSphere(px, py, pz, 0.95, 0.95, 0.95, col, MAT_SOLID);
        } else {
          // Translucent faceted ice-blue crystalline blade planes
          const facetCol = bladeFrac < 0.35
            ? PAL.iceBlue
            : (bladeFrac > 0.68 ? PAL.iceFrost : PAL.iceCyan);
          fillSphere(px, py, pz, 0.9, 0.9, 0.85, facetCol, MAT_CRYSTAL);
        }
      }
    }
  };

  buildCrystalWingBay(fingers[0].tip, fingers[0].bow, fingers[1].tip, fingers[1].bow, 5);
  buildCrystalWingBay(fingers[1].tip, fingers[1].bow, fingers[2].tip, fingers[2].bow, 5);
  buildCrystalWingBay(fingers[2].tip, fingers[2].bow, fingers[3].tip, fingers[3].bow, 4);

  // Inner trailing crystal feather bay connecting Finger 4 down to the grounded elbow/forearm
  for (let iu = 1; iu < 24; iu += 1) {
    const u = iu / 24;
    const maxT = 0.80 - Math.sin(u * Math.PI) * 0.22;
    for (let iv = 2; iv <= 22; iv += 1) {
      const t = (iv / 22) * maxT;
      const posA = evalArc(wristPos, fingers[3].tip, fingers[3].bow, t);
      const posB = evalArc(wristPos, elbowPos, [2.5, -3.0, 1.0], t);
      const px = posA[0] + (posB[0] - posA[0]) * u;
      const py = posA[1] + (posB[1] - posA[1]) * u;
      const pz = posA[2] + (posB[2] - posA[2]) * u;
      const isEdge = t >= maxT - 0.12;
      put(px, py, pz, isEdge ? PAL.auroraBright : (t < 0.35 ? PAL.glacierDeep : PAL.iceBlue), isEdge ? MAT_RUNE : MAT_CRYSTAL);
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

function _w7CraftPaint(g, defaultPreset = 'scale') {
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
