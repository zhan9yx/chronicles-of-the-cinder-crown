/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 09 Carbon-06 (Part 2 / 2 -> Full-Pack 48/48 Closeout):
 * `pack_c6_mh_monster_ecology_parts` (`domain: 'monsters'`).
 *
 * Implements all 24 articulated skeletal hunting-ecology monsters (`creatures_fauna_and_pets`,
 * `voxelSizeMeters <= 0.024m`, `<= 36 DC`, 100% 5-clip `motion()` verified) to unite with
 * `mastercraftPart1.js` (24 field tracks & carvable trophies) for 100% V3 pack completion:
 *   - 11 `quadruped` species (23 nodes each, full 18 mandatory anatomical joints, `graze`)
 *   -  2 `winged_drake` species (27 nodes each, full 18 quadruped joints + 4 wing nodes, `fly`)
 *   -  5 `arachnid` species (25-29 nodes each, `scuttle`)
 *   -  1 `avian` species (20 nodes, `fly`)
 *   -  1 `biped` species (20 nodes, `roar`)
 *   -  3 `serpentine_aquatic` species (12-13 nodes each, `swim`)
 *   -  1 `slime_elemental` species (13 nodes, `pulse`)
 *
 * Strict hygiene: zero external IP terms, zero smooth geometry words, zero middle-dots, zero emoji.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_SOLID = 1;

const C = Object.freeze({
  boneIvory: paint('plaster', 0xebe2cf),
  clawDark: paint('scale', 0x232022),
  basaltDark: paint('ashlar', 0x2e2a28),
  graniteMid: paint('ashlar', 0x6b655d),
  graniteLight: paint('ashlar', 0x9c958b),
  mossGreen: paint('thatch', 0x4b7d36),
  mossBright: paint('thatch', 0x6ea649),
  frostIce: paint('glaze', 0x7fd8ff),
  frostDeep: paint('glaze', 0x398fc2),
  snowWhite: paint('fur', 0xedf4fa),
  magmaOrange: paint('glaze', 0xf56e1e),
  magmaGold: paint('glaze', 0xffd95c),
  thunderGold: paint('glaze', 0xf5c838),
  thunderCyan: paint('glaze', 0x52dcff),
  venomViolet: paint('glaze', 0x9e42b5),
  venomLime: paint('glaze', 0x8ef04d),
  crimsonHorn: paint('scale', 0xa62626),
  goldMetal: paint('metal', 0xdfb040),
  ironScale: paint('metal', 0x565f6e),
  steelEdge: paint('metal', 0x98a4b5),
});

function sweepLimb(g, samples, colorFn, mat = MAT_SOLID) {
  for (let i = 1; i < samples.length; i += 1) {
    const a = samples[i - 1];
    const b = samples[i];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.6));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        a[3] + (b[3] - a[3]) * t,
        a[4] + (b[4] - a[4]) * t,
        a[5] + (b[5] - a[5]) * t,
        colorFn,
        mat
      );
    }
  }
}

function stampVane(g, p0, p1, p2, fillCol, edgeCol, rad = 0.95, mat = MAT_SOLID) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      g.ellipsoid(px, py, pz, rad, rad, rad, isEdge ? edgeCol : fillCol, mat);
    }
  }
}

function makeEcologySolve(vs, archetype, extraFn = null) {
  return (n, t, clip) => {
    const key = n.name;
    const r = n.rotation;
    const p = n.position;
    if (clip === 'roar' || clip === 'stagger') {
      const wave = Math.sin(5.2 * t);
      if (key === 'pelvis' || key === 'torso' || key === 'body') {
        p.y += vs * (1.8 + 1.4 * Math.abs(wave));
        r.x -= 0.20 + 0.06 * wave;
      } else if (key.startsWith('neck') || key === 'head') {
        r.x -= 0.25 - 0.08 * wave;
        r.y += 0.12 * Math.sin(4 * t);
      } else if (key === 'jaw') {
        r.x += 0.55 + 0.14 * Math.abs(wave);
      } else if (key.startsWith('arm')) {
        r.x -= 0.68 + 0.24 * wave;
        r.z += n.side * (0.34 + 0.14 * wave);
      }
    } else if (clip === 'defeat') {
      if (key === 'pelvis' || key === 'torso' || key === 'body') {
        p.y -= vs * 4.5;
        r.z += 0.28;
      }
    }
    if (archetype === 'arachnid' && clip === 'attack' && key.startsWith('arm_')) {
      r.x -= 0.44 * Math.sin(5 * t + n.phase * 0.3);
    } else if (archetype === 'serpentine_aquatic' && (clip === 'swim' || clip === 'walk' || clip === 'run')) {
      const amp = clip === 'run' ? 0.36 : clip === 'swim' ? 0.42 : 0.24;
      const spd = clip === 'run' ? 5.5 : 3.4;
      if (key === 'torso' || key.startsWith('neck')) {
        r.y += amp * 0.55 * Math.sin(t * spd + (key === 'torso' ? 0.7 : 1.4));
      } else if (key.startsWith('ear')) {
        r.z += n.side * 0.25 * Math.sin(t * spd);
      }
    } else if (archetype === 'slime_elemental') {
      if (clip === 'pulse' && key.startsWith('arm_')) {
        r.z += n.side * (0.28 + 0.22 * Math.sin(4 * t));
        r.x += 0.18 * Math.cos(4 * t + n.phase);
      } else if (clip === 'attack' && key.startsWith('arm_')) {
        r.x -= 0.52 * Math.sin(5 * t);
      }
    }
    extraFn?.(n, t, clip, vs);
  };
}

function createWorldRig(id, vs, archetype, ctx = {}, extraSolve = null) {
  const { bone, complete } = rig(id, vs, archetype, ctx, {
    solve: makeEcologySolve(vs, archetype, extraSolve),
  });
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, pivot, wBox, sculptFn) {
    const wx0 = Math.min(Math.floor(wBox[0]), Math.round(pivot[0]) - 4);
    const wx1 = Math.max(Math.ceil(wBox[1]), Math.round(pivot[0]) + 4);
    const wy0 = Math.min(Math.floor(wBox[2]), Math.round(pivot[1]) - 4);
    const wy1 = Math.max(Math.ceil(wBox[3]), Math.round(pivot[1]) + 4);
    const wz0 = Math.min(Math.floor(wBox[4]), Math.round(pivot[2]) - 4);
    const wz1 = Math.max(Math.ceil(wBox[5]), Math.round(pivot[2]) + 4);

    const dims = [wx1 - wx0 + 1, wy1 - wy0 + 1, wz1 - wz0 + 1];
    const anchor = [Math.round(pivot[0]) - wx0, Math.round(pivot[1]) - wy0, Math.round(pivot[2]) - wz0];

    bone(name, parent, pivot.map(Math.round), dims, anchor, (g) => {
      const wrap = (c) =>
        typeof c === 'function' ? (lx, ly, lz) => c(lx + wx0, ly + wy0, lz + wz0) : c;
      const wg = {
        set(x, y, z, c, m = MAT_SOLID) {
          const ix = Math.round(x);
          const iy = Math.round(y);
          const iz = Math.round(z);
          g.set(ix - wx0, iy - wy0, iz - wz0, typeof c === 'function' ? c(ix, iy, iz) : c, m);
        },
        box(x0, y0, z0, x1, y1, z1, c, m = MAT_SOLID) {
          g.box(
            Math.round(x0) - wx0,
            Math.round(y0) - wy0,
            Math.round(z0) - wz0,
            Math.round(x1) - wx0,
            Math.round(y1) - wy0,
            Math.round(z1) - wz0,
            wrap(c),
            m
          );
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = MAT_SOLID) {
          g.ellipsoid(cx - wx0, cy - wy0, cz - wz0, rx, ry, rz, wrap(c), m);
        },
        sweep(samples, c, m = MAT_SOLID) {
          sweepLimb(
            g,
            samples.map((s) => [s[0] - wx0, s[1] - wy0, s[2] - wz0, s[3], s[4], s[5]]),
            wrap(c),
            m
          );
        },
        line(pts, c, r = 1, m = MAT_SOLID) {
          strand(
            g,
            pts.map((p) => [p[0] - wx0, p[1] - wy0, p[2] - wz0]),
            wrap(c),
            r,
            m
          );
        },
        vane(p0, p1, p2, fillC, edgeC, rad = 0.95, m = MAT_SOLID) {
          stampVane(
            g,
            [p0[0] - wx0, p0[1] - wy0, p0[2] - wz0],
            [p1[0] - wx0, p1[1] - wy0, p1[2] - wz0],
            [p2[0] - wx0, p2[1] - wy0, p2[2] - wz0],
            wrap(fillC),
            wrap(edgeC),
            rad,
            m
          );
        },
      };
      sculptFn(wg);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  }

  return { wBone, complete };
}

/* ==========================================================================
 * SHARED QUADRUPED CHASSIS + 11 QUADRUPED ECOLOGICAL MONSTERS (`graze`)
 * ========================================================================== */

function buildQuadrupedMonster(id, ctx, cfg) {
  const {
    vs,
    hipY,
    shY,
    pelvisZ,
    torsoZ,
    pelvisR,
    torsoR,
    legX,
    splayX = 0,
    frontZ,
    backZ,
    neckLen,
    neckLift,
    neckR,
    headR,
    snoutLen,
    tailLens,
    tailR,
    tailDrop = [2, 2, 2],
    bodyCol,
    bellyCol,
    darkCol,
    accentCol,
    eyeCol = 0xffb830,
    onPelvis,
    onTorso,
    onNeck,
    onHead,
    onJaw,
    onEar,
    onLimb,
    onFoot,
    onTail,
  } = cfg;

  const { wBone, complete } = createWorldRig(id, vs, 'quadruped', ctx);
  const shadeBody = (x, y, z) => (y < hipY - pelvisR[1] * 0.42 ? bellyCol(x, y, z) : bodyCol(x, y, z));
  const midZ = Math.round((pelvisZ + torsoZ) * 0.5);

  wBone(
    'pelvis',
    'root',
    [0, hipY, pelvisZ],
    [-pelvisR[0] - 12, pelvisR[0] + 12, Math.max(2, hipY - pelvisR[1] - 6), hipY + pelvisR[1] + 22, pelvisZ - pelvisR[2] - 6, midZ + 6],
    (wg) => {
      wg.ellipsoid(0, hipY, pelvisZ, pelvisR[0], pelvisR[1], pelvisR[2], shadeBody);
      wg.sweep(
        [
          [0, hipY, pelvisZ, pelvisR[0] * 0.9, pelvisR[1] * 0.9, 4],
          [0, Math.round((hipY + shY) * 0.5), midZ + 2, torsoR[0] * 0.85, torsoR[1] * 0.85, 4],
        ],
        shadeBody
      );
      onPelvis?.(wg);
    }
  );

  const neckBaseZ = torsoZ + torsoR[2] - 3;
  const neckBaseY = shY + 2;
  wBone(
    'torso',
    'pelvis',
    [0, Math.round((hipY + shY) * 0.5), midZ],
    [-torsoR[0] - 14, torsoR[0] + 14, Math.max(2, shY - torsoR[1] - 8), shY + torsoR[1] + 30, midZ - 5, neckBaseZ + 8],
    (wg) => {
      wg.sweep(
        [
          [0, Math.round((hipY + shY) * 0.5), midZ - 1, pelvisR[0] * 0.88, pelvisR[1] * 0.88, 5],
          [0, shY, torsoZ, torsoR[0], torsoR[1], torsoR[2]],
          [0, neckBaseY, neckBaseZ, neckR * 1.15, neckR * 1.15, 4],
        ],
        shadeBody
      );
      onTorso?.(wg);
    }
  );

  const headZ = neckBaseZ + neckLen;
  const headY = neckBaseY + neckLift;
  wBone(
    'neck_0',
    'torso',
    [0, neckBaseY, neckBaseZ],
    [-neckR - 14, neckR + 14, neckBaseY - neckR - 10, Math.max(neckBaseY, headY) + neckR + 20, neckBaseZ - 5, headZ + 6],
    (wg) => {
      wg.sweep(
        [
          [0, neckBaseY, neckBaseZ - 1, neckR * 1.15, neckR * 1.15, 4],
          [0, headY, headZ + 1, neckR * 0.92, neckR * 0.92, 4],
        ],
        shadeBody
      );
      onNeck?.(wg, neckBaseY, neckBaseZ, headY, headZ);
    }
  );

  const snoutZ = headZ + headR[2] + snoutLen;
  wBone(
    'head',
    'neck_0',
    [0, headY, headZ],
    [-headR[0] - 24, headR[0] + 24, headY - headR[1] - 14, headY + headR[1] + 32, headZ - 14, snoutZ + 16],
    (wg) => {
      wg.ellipsoid(0, headY + 1, headZ + Math.round(headR[2] * 0.55), headR[0], headR[1], headR[2], bodyCol);
      wg.sweep(
        [
          [0, headY, headZ + Math.round(headR[2] * 0.7), headR[0] * 0.76, headR[1] * 0.65, 4],
          [0, headY - 1, snoutZ, headR[0] * 0.52, headR[1] * 0.48, 3.5],
        ],
        bodyCol
      );
      wg.ellipsoid(0, headY, snoutZ + 1, headR[0] * 0.42, 2.5, 2.5, darkCol);
      for (const s of [-1, 1]) {
        wg.ellipsoid(s * Math.max(3, headR[0] - 1.5), headY + 2, headZ + Math.round(headR[2] * 0.75), 1.8, 2.0, 2.2, eyeCol);
        wg.set(s * Math.round(headR[0]), headY + 3, headZ + Math.round(headR[2] * 0.75) + 1, 0xffffff);
      }
      onHead?.(wg, headY, headZ, snoutZ);
    }
  );

  const jawY = headY - Math.max(4, Math.round(headR[1] * 0.65));
  const jawZ = headZ + 3;
  wBone(
    'jaw',
    'head',
    [0, jawY, jawZ],
    [-headR[0] - 10, headR[0] + 10, jawY - 10, jawY + 10, jawZ - 4, snoutZ + 10],
    (wg) => {
      wg.sweep(
        [
          [0, jawY, jawZ, headR[0] * 0.62, 2.8, 3.5],
          [0, jawY, snoutZ - 1, headR[0] * 0.42, 2.2, 3.0],
        ],
        bellyCol
      );
      onJaw?.(wg, jawY, jawZ, snoutZ);
    }
  );

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * Math.max(4, Math.round(headR[0] * 0.78)), headY + Math.round(headR[1] * 0.55), headZ + 3];
    wBone(
      `ear_${side}`,
      'head',
      earPivot,
      [
        s < 0 ? earPivot[0] - 22 : earPivot[0] - 4,
        s < 0 ? earPivot[0] + 4 : earPivot[0] + 22,
        earPivot[1] - 14,
        earPivot[1] + 22,
        earPivot[2] - 18,
        earPivot[2] + 14,
      ],
      (wg) => {
        if (onEar) {
          onEar(wg, s, earPivot);
        } else {
          wg.sweep(
            [
              [earPivot[0], earPivot[1], earPivot[2], 2.4, 2.4, 2.4],
              [earPivot[0] + s * 5, earPivot[1] + 8, earPivot[2] - 4, 1.3, 1.3, 1.3],
            ],
            accentCol
          );
        }
      }
    );

    for (const isFront of [true, false]) {
      const key = `leg_${isFront ? 'F' : 'B'}${side}`;
      const attachParent = isFront ? 'torso' : 'pelvis';
      const topY = isFront ? shY - 3 : hipY - 2;
      const topZ = isFront ? frontZ : backZ;
      const hx = s * legX;
      const kx = s * (legX + splayX);
      const kneeY = Math.max(8, Math.round(topY * 0.52));
      const kneeZ = topZ + (isFront ? -4 : 5);
      const ankleY = 4;
      const ankleZ = topZ + (isFront ? 1 : -1);
      const rUp = isFront ? cfg.foreR ?? 5.2 : cfg.hindR ?? 5.6;
      const rLo = isFront ? (cfg.foreLowerR ?? rUp * 0.78) : rUp * 0.72;

      wBone(
        `${key}_upper`,
        attachParent,
        [hx, topY, topZ],
        [
          Math.min(hx, kx) - 12,
          Math.max(hx, kx) + 12,
          kneeY - 5,
          topY + 8,
          Math.min(topZ, kneeZ) - 10,
          Math.max(topZ, kneeZ) + 10,
        ],
        (wg) => {
          wg.sweep(
            [
              [hx - s * 2, topY + 1, topZ, rUp * 1.05, rUp * 1.1, rUp],
              [kx, kneeY, kneeZ, rLo * 1.05, rLo * 1.05, rLo * 1.05],
            ],
            bodyCol
          );
          onLimb?.(wg, s, isFront, true, [hx, topY, topZ], [kx, kneeY, kneeZ]);
        }
      );

      wBone(
        `${key}_lower`,
        `${key}_upper`,
        [kx, kneeY, kneeZ],
        [kx - 12, kx + 12, 1, kneeY + 6, Math.min(kneeZ, ankleZ) - 10, Math.max(kneeZ, ankleZ) + 10],
        (wg) => {
          wg.sweep(
            [
              [kx, kneeY, kneeZ, rLo, rLo, rLo],
              [kx, ankleY, ankleZ, rLo * 0.88, rLo * 0.88, rLo * 0.88],
            ],
            darkCol
          );
          onLimb?.(wg, s, isFront, false, [kx, kneeY, kneeZ], [kx, ankleY, ankleZ]);
        }
      );

      wBone(
        `foot_${isFront ? 'F' : 'B'}${side}`,
        `${key}_lower`,
        [kx, ankleY, ankleZ],
        [kx - 10, kx + 10, 0, ankleY + 6, ankleZ - 8, ankleZ + 14],
        (wg) => {
          if (onFoot) {
            onFoot(wg, s, isFront, [kx, ankleY, ankleZ], rLo);
          } else {
            wg.ellipsoid(kx, 2.2, ankleZ + 1.5, rLo + 1.2, 2.4, rLo + 2.2, darkCol);
            for (const c of [-2, 0, 2]) {
              wg.line([[kx + c, 2, ankleZ + rLo], [kx + c, 1, ankleZ + rLo + 4]], C.boneIvory, 1.0);
            }
          }
        }
      );
    }
  }

  let tz = pelvisZ - pelvisR[2] + 2;
  let ty = hipY + 1;
  for (let j = 0; j < 3; j += 1) {
    const segLen = tailLens[j];
    const nextZ = tz - segLen;
    const nextY = ty - tailDrop[j];
    const r0 = tailR[j];
    const r1 = tailR[j + 1];
    wBone(
      `tail_${j}`,
      j === 0 ? 'pelvis' : `tail_${j - 1}`,
      [0, ty, tz],
      [-22, 22, Math.min(ty, nextY) - 12, Math.max(ty, nextY) + 18, nextZ - 14, tz + 6],
      (wg) => {
        wg.sweep(
          [
            [0, ty, tz + 1, r0, r0, 3.5],
            [0, nextY, nextZ, r1, r1, 3.5],
          ],
          j === 2 ? accentCol : bodyCol
        );
        onTail?.(wg, j, [0, ty, tz], [0, nextY, nextZ]);
      }
    );
    tz = nextZ;
    ty = nextY;
  }

  return complete();
}

// 1. c6_mhe_cragback_lizard (岩背巨蜥)
export function buildCragbackLizard(id, ctx = {}) {
  const cragScale = paint('scale', 0x6b635a);
  const gularSand = paint('plaster', 0xd6c4a3);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.022,
    hipY: 18,
    shY: 20,
    pelvisZ: -17,
    torsoZ: 9,
    pelvisR: [11, 8.5, 13],
    torsoR: [13.5, 10, 17],
    legX: 11,
    splayX: 5,
    frontZ: 15,
    backZ: -17,
    foreR: 4.8,
    hindR: 5.2,
    neckLen: 10,
    neckLift: 2,
    neckR: 8.0,
    headR: [8.5, 7.2, 10],
    snoutLen: 10,
    tailLens: [11, 11, 13],
    tailR: [6.8, 5.2, 4.2, 7.5],
    tailDrop: [2, 2, 0],
    bodyCol: cragScale,
    bellyCol: gularSand,
    darkCol: C.basaltDark,
    accentCol: C.graniteLight,
    onTorso(wg) {
      // Staggered backward-tilted basalt crag dorsal slabs & amber geothermal fissures!
      for (let z = -6; z <= 20; z += 6) {
        for (const s of [-1, 1]) {
          wg.sweep([[s * 3, 28, z, 3.4, 3.4, 3.0], [s * 5, 39, z - 4, 1.5, 1.5, 1.8]], C.basaltDark);
        }
        wg.ellipsoid(0, 29, z + 2, 2.0, 2.0, 2.0, C.magmaOrange);
      }
    },
    onNeck(wg, ny, nz) {
      wg.ellipsoid(0, ny - 5, nz + 5, 5.5, 3.5, 6.0, gularSand); // soft vulnerable gular pouch
    },
    onEar(wg, s, [ex, ey, ez]) {
      wg.sweep([[ex, ey, ez, 2.5, 2.5, 2.5], [ex + s * 7, ey + 6, ez - 8, 1.1, 1.1, 1.1]], C.graniteLight);
    },
    onTail(wg, j, _p0, [x1, y1, z1]) {
      if (j === 2) {
        // Asymmetrical fused basalt anvil club-hammer tail!
        wg.ellipsoid(x1, y1, z1, 8.5, 5.5, 7.5, C.basaltDark);
        for (const s of [-1, 1]) {
          wg.sweep([[s * 6, y1, z1, 2.2, 2.2, 2.2], [s * 13, y1 + 3, z1 - 2, 1.0, 1.0, 1.0]], C.graniteLight);
        }
        wg.line([[-3, y1, z1 - 6], [3, y1 + 1, z1 - 6]], C.magmaOrange, 1.2);
      }
    },
  });
}

// 2. c6_mhe_frosthorn_stag (霜角古鹿)
export function buildFrosthornStag(id, ctx = {}) {
  const stagSlate = paint('fur', 0x7e94ab);
  const stagDark = paint('fur', 0x3b4c61);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.018,
    hipY: 31,
    shY: 34,
    pelvisZ: -16,
    torsoZ: 9,
    pelvisR: [9.5, 10, 12],
    torsoR: [11, 12, 15],
    legX: 8,
    frontZ: 15,
    backZ: -15,
    foreR: 4.0,
    hindR: 4.5,
    neckLen: 11,
    neckLift: 13,
    neckR: 6.5,
    headR: [6.8, 6.5, 8.5],
    snoutLen: 8,
    tailLens: [5, 5, 5],
    tailR: [3.2, 2.8, 2.5, 1.5],
    tailDrop: [-1, 1, 2],
    bodyCol: stagSlate,
    bellyCol: C.snowWhite,
    darkCol: stagDark,
    accentCol: C.frostIce,
    eyeCol: 0x38bdf8,
    onTorso(wg) {
      // Layered hoarfrost winter chest mane
      wg.ellipsoid(0, 31, 21, 11.5, 11.0, 7.0, C.snowWhite);
    },
    onHead(wg, hy, hz) {
      // Grand 4-branched sweeping crystalline frost-antler crown!
      for (const s of [-1, 1]) {
        wg.sweep(
          [
            [s * 4, hy + 5, hz + 3, 2.2, 2.2, 2.2],
            [s * 11, hy + 14, hz - 2, 1.9, 1.9, 1.9],
            [s * 18, hy + 23, hz - 8, 1.5, 1.5, 1.5],
            [s * 21, hy + 30, hz - 4, 1.0, 1.0, 1.0],
          ],
          C.frostIce
        );
        wg.line([[s * 9, hy + 11, hz], [s * 11, hy + 18, hz + 7]], C.snowWhite, 1.2);
        wg.line([[s * 15, hy + 19, hz - 5], [s * 16, hy + 28, hz + 1]], C.frostDeep, 1.2);
      }
    },
    onFoot(wg, _s, _f, [kx, , az]) {
      wg.box(kx - 2, 0, az - 2, kx + 2, 4, az + 4, C.clawDark);
    },
  });
}

// 3. c6_mhe_shadow_strigibear (影翼枭熊)
export function buildShadowStrigibear(id, ctx = {}) {
  const shadowPlume = paint('feather', 0x342d42);
  const umberHide = paint('fur', 0x523f35);
  const owlDisc = paint('feather', 0x9c8873);
  const raptorBeak = paint('scale', 0xdba237);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.022,
    hipY: 26,
    shY: 31,
    pelvisZ: -16,
    torsoZ: 10,
    pelvisR: [13, 12, 14],
    torsoR: [16, 15, 17],
    legX: 12,
    splayX: 2,
    frontZ: 15,
    backZ: -15,
    foreR: 6.5,
    hindR: 6.2,
    neckLen: 8,
    neckLift: 3,
    neckR: 11,
    headR: [10.5, 9.5, 9.5],
    snoutLen: 5,
    tailLens: [6, 6, 6],
    tailR: [5.0, 5.5, 5.0, 3.0],
    tailDrop: [2, 2, 2],
    bodyCol: shadowPlume,
    bellyCol: umberHide,
    darkCol: C.clawDark,
    accentCol: owlDisc,
    eyeCol: 0xffe047,
    onHead(wg, hy, hz, sz) {
      // Strigiform facial feather disc & hooked golden owl-raptor tearing beak!
      wg.ellipsoid(0, hy + 1, hz + 8, 9.5, 8.5, 3.0, owlDisc);
      wg.sweep([[0, hy, sz - 3, 4.2, 4.2, 3.0], [0, hy - 5, sz + 3, 1.4, 2.2, 2.0]], raptorBeak);
    },
    onEar(wg, s, [ex, ey, ez]) {
      // Long swept owl plumicorn ear-tufts!
      wg.sweep([[ex, ey + 2, ez, 2.8, 2.8, 2.2], [ex + s * 9, ey + 13, ez - 5, 1.2, 1.2, 1.2]], shadowPlume);
    },
    onLimb(wg, s, isFront, isUpper, p0, p1) {
      if (isFront) {
        // Feathered foreleg wing-mantles flaring backward off the forelimbs!
        const zSpan = isUpper ? -14 : -10;
        wg.vane(p0, p1, [p0[0] + s * 6, Math.round((p0[1] + p1[1]) * 0.5), p0[2] + zSpan], shadowPlume, owlDisc, 1.1);
      }
    },
  });
}

// 4. c6_mhe_thunder_mane_lion (雷鬃山狮)
export function buildThunderManeLion(id, ctx = {}) {
  const stormHide = paint('fur', 0x3f4c63);
  const paleBelly = paint('fur', 0xc8d4e3);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.021,
    hipY: 27,
    shY: 30,
    pelvisZ: -17,
    torsoZ: 10,
    pelvisR: [10.5, 10.5, 13],
    torsoR: [13, 13, 16],
    legX: 9,
    frontZ: 15,
    backZ: -16,
    foreR: 5.0,
    hindR: 5.2,
    neckLen: 10,
    neckLift: 5,
    neckR: 9.5,
    headR: [9.0, 8.5, 9.5],
    snoutLen: 8,
    tailLens: [12, 12, 13],
    tailR: [3.8, 3.2, 2.8, 4.5],
    tailDrop: [2, 1, -2],
    bodyCol: stormHide,
    bellyCol: paleBelly,
    darkCol: C.clawDark,
    accentCol: C.thunderGold,
    eyeCol: 0x54e0ff,
    onTorso(wg) {
      // Spiked golden & cyan storm-charged lion mane wreathing shoulders!
      wg.ellipsoid(0, 32, 18, 16.5, 16.0, 9.0, C.thunderGold);
      for (let a = 0; a < 10; a += 1) {
        const ang = (a / 10) * Math.PI * 1.4 - Math.PI * 0.7;
        const mx = Math.round(Math.sin(ang) * 16);
        const my = 33 + Math.round(Math.cos(ang) * 15);
        wg.sweep([[mx * 0.7, my * 0.9, 17, 2.8, 2.8, 2.8], [mx * 1.25, my + 7, 11, 1.1, 1.1, 1.1]], a % 2 === 0 ? C.thunderGold : C.thunderCyan);
      }
    },
    onNeck(wg, ny, nz) {
      wg.ellipsoid(0, ny + 2, nz + 4, 13.5, 13.0, 7.5, C.thunderGold);
    },
    onHead(wg, hy, _hz, sz) {
      for (const s of [-1, 1]) {
        wg.sweep([[s * 4.5, hy - 2, sz - 3, 2.0, 2.0, 2.0], [s * 5, hy - 11, sz - 2, 1.0, 1.0, 1.0]], C.boneIvory);
      }
    },
    onTail(wg, j, _p0, [x1, y1, z1]) {
      if (j === 2) {
        for (const s of [-1, 1]) {
          wg.sweep([[0, y1, z1 + 3, 2.5, 2.5, 2.5], [s * 8, y1 + 6, z1 - 7, 1.1, 1.1, 1.1]], C.thunderGold);
        }
      }
    },
  });
}

// 5. c6_mhe_magmacore_tortoise (熔核铁龟)
export function buildMagmacoreTortoise(id, ctx = {}) {
  const ironShell = paint('metal', 0x3b3838);
  const slagBelly = paint('ashlar', 0x5c463c);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.024,
    hipY: 19,
    shY: 20,
    pelvisZ: -15,
    torsoZ: 8,
    pelvisR: [19, 11, 15],
    torsoR: [22, 13, 19],
    legX: 16,
    splayX: 3,
    frontZ: 15,
    backZ: -14,
    foreR: 6.5,
    hindR: 6.5,
    neckLen: 9,
    neckLift: -1,
    neckR: 8.0,
    headR: [8.5, 7.5, 9],
    snoutLen: 6,
    tailLens: [7, 7, 8],
    tailR: [5.5, 4.5, 3.5, 2.0],
    tailDrop: [2, 2, 1],
    bodyCol: ironShell,
    bellyCol: slagBelly,
    darkCol: C.basaltDark,
    accentCol: C.magmaOrange,
    onTorso(wg) {
      // Domed ironclad carapace grooved with incandescent magma seams + twin smoking dorsal magma chimneys!
      wg.ellipsoid(0, 24, 6, 23, 13, 21, (x, y, z) =>
        y > 26 && (Math.abs(x) % 8 === 0 || Math.abs(z) % 8 === 0) ? C.magmaOrange(x, y, z) : ironShell(x, y, z)
      );
      for (const [cxM, czM, topY] of [
        [-7, 9, 50],
        [7, 4, 48],
      ]) {
        wg.sweep([[cxM, 34, czM, 5.2, 5.2, 5.2], [cxM, topY, czM - 2, 3.8, 3.8, 3.8]], C.basaltDark);
        wg.ellipsoid(cxM, topY + 1, czM - 2, 2.6, 1.8, 2.6, C.magmaGold);
      }
      // Ironclad front ramming breastplates
      for (const s of [-1, 1]) {
        wg.box(s * 14 - 4, 15, 23, s * 14 + 4, 24, 27, C.steelEdge);
      }
    },
    onPelvis(wg) {
      wg.ellipsoid(0, 22, -14, 19, 11, 14, ironShell);
    },
  });
}

// 6. c6_mhe_obsidian_boar (黑曜野猪)
export function buildObsidianBoar(id, ctx = {}) {
  const obsidianHide = paint('metal', 0x22232b);
  const slagMud = paint('ashlar', 0x4f3d36);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.021,
    hipY: 24,
    shY: 29,
    pelvisZ: -15,
    torsoZ: 10,
    pelvisR: [12, 11, 13],
    torsoR: [15, 14, 17],
    legX: 10,
    frontZ: 15,
    backZ: -15,
    foreR: 5.4,
    hindR: 5.6,
    neckLen: 9,
    neckLift: -2,
    neckR: 11,
    headR: [9.5, 8.5, 10],
    snoutLen: 10,
    tailLens: [6, 6, 7],
    tailR: [3.5, 2.5, 2.0, 3.2],
    tailDrop: [2, 2, 1],
    bodyCol: obsidianHide,
    bellyCol: slagMud,
    darkCol: C.basaltDark,
    accentCol: C.magmaOrange,
    onTorso(wg) {
      // Jagged glassy obsidian razorback shards & glowing volcanic slag seams
      for (let z = -3; z <= 21; z += 5) {
        wg.sweep([[0, 40, z, 3.2, 3.0, 2.5], [0, 54, z - 4, 1.1, 1.1, 1.5]], obsidianHide);
        wg.line([[0, 42, z + 1], [0, 52, z - 3]], C.magmaOrange, 1.0);
      }
    },
    onHead(wg, hy, _hz, sz) {
      for (const s of [-1, 1]) {
        wg.sweep(
          [
            [s * 6, hy - 3, sz - 4, 2.6, 2.6, 2.6],
            [s * 12, hy + 4, sz + 4, 2.0, 2.0, 2.0],
            [s * 11, hy + 14, sz + 7, 1.1, 1.1, 1.1],
          ],
          C.boneIvory
        );
      }
    },
  });
}

// 7. c6_mhe_mossback_bear (苔背岩熊)
export function buildMossbackBear(id, ctx = {}) {
  const valleyFur = paint('fur', 0x543c2b);
  const muzzleTan = paint('fur', 0x8f735b);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.023,
    hipY: 27,
    shY: 32,
    pelvisZ: -16,
    torsoZ: 10,
    pelvisR: [14, 13, 14],
    torsoR: [16.5, 15.5, 17],
    legX: 12,
    splayX: 2,
    frontZ: 15,
    backZ: -15,
    foreR: 6.8,
    foreLowerR: 7.0,
    hindR: 6.5,
    neckLen: 8,
    neckLift: 2,
    neckR: 11,
    headR: [9.8, 9.0, 9.5],
    snoutLen: 8,
    tailLens: [5, 5, 4],
    tailR: [4.2, 3.5, 2.8, 2.0],
    tailDrop: [3, 2, 2],
    bodyCol: valleyFur,
    bellyCol: muzzleTan,
    darkCol: C.clawDark,
    accentCol: C.mossGreen,
    onTorso(wg) {
      // Moss-granite dorsal armor backplate + bright white crescent throat-mark weakpoint!
      wg.ellipsoid(0, 46, 9, 13.5, 5.5, 14.5, C.graniteMid);
      wg.ellipsoid(0, 49, 9, 11.5, 3.5, 12.5, C.mossGreen);
      wg.ellipsoid(0, 28, 24, 8.5, 5.0, 3.0, C.snowWhite); // white crescent throat blaze
    },
    onEar(wg, s, [ex, ey, ez]) {
      wg.ellipsoid(ex + s * 2, ey + 4, ez - 1, 3.6, 3.8, 2.4, valleyFur);
    },
    onFoot(wg, _s, isFront, [kx, , az]) {
      const r = isFront ? 7.5 : 5.8;
      wg.ellipsoid(kx, 3, az + 2, r, 3.2, r + 1.2, isFront ? C.graniteMid : C.clawDark);
      for (const c of [-3, 0, 3]) wg.line([[kx + c, 2, az + r], [kx + c, 1, az + r + 4]], C.boneIvory, 1.2);
    },
  });
}

// 8. c6_mhe_venomcrest_salamander (毒冠火蜥)
export function buildVenomcrestSalamander(id, ctx = {}) {
  const marshSkin = paint('glaze', 0x2f263b);
  const sulfurBelly = paint('glaze', 0xd6b038);
  const poisonCrimson = paint('glaze', 0xc92a6a);
  const salamanderHide = (x, y, z) =>
    (Math.floor(x / 5) + Math.floor(z / 6)) % 5 === 0 && y > 17 ? sulfurBelly(x, y, z) : marshSkin(x, y, z);

  return buildQuadrupedMonster(id, ctx, {
    vs: 0.02,
    hipY: 16,
    shY: 18,
    pelvisZ: -17,
    torsoZ: 9,
    pelvisR: [9.5, 7.5, 13],
    torsoR: [11, 8.5, 16],
    legX: 10,
    splayX: 5,
    frontZ: 14,
    backZ: -16,
    foreR: 4.2,
    hindR: 4.5,
    neckLen: 11,
    neckLift: 3,
    neckR: 7.5,
    headR: [8.5, 6.2, 9.5],
    snoutLen: 8,
    tailLens: [13, 14, 15],
    tailR: [6.2, 5.0, 3.8, 1.8],
    tailDrop: [1, 1, 0],
    bodyCol: salamanderHide,
    bellyCol: sulfurBelly,
    darkCol: marshSkin,
    accentCol: poisonCrimson,
    eyeCol: 0x9ef048,
    onNeck(wg, ny, nz) {
      // Distended glowing magenta-violet gular venom sac beneath throat!
      wg.ellipsoid(0, ny - 5, nz + 6, 7.2, 5.5, 7.5, poisonCrimson);
    },
    onEar(wg, s, [ex, ey, ez]) {
      // Flared crimson-and-violet poison hood gill-frills (`ear_L` / `ear_R`)!
      wg.vane([ex, ey, ez], [ex + s * 18, ey + 13, ez - 7], [ex + s * 19, ey - 6, ez - 5], poisonCrimson, C.venomViolet, 1.05);
    },
    onTail(wg, _j, [x0, y0, z0], [x1, y1, z1]) {
      // Amphibian vertical caudal fin crest along tail spine
      wg.vane([0, y0 + 2, z0], [0, Math.round((y0 + y1) * 0.5) + 8, Math.round((z0 + z1) * 0.5)], [0, y1 + 2, z1], poisonCrimson, sulfurBelly, 0.95);
    },
  });
}

// 9. c6_mhe_ironscale_pangolin (铁甲穿山)
export function buildIronscalePangolin(id, ctx = {}) {
  const underPink = paint('fur', 0xb88b7a);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.02,
    hipY: 20,
    shY: 20,
    pelvisZ: -16,
    torsoZ: 9,
    pelvisR: [12.5, 11, 14],
    torsoR: [14, 12.5, 17],
    legX: 10,
    frontZ: 14,
    backZ: -15,
    foreR: 5.2,
    hindR: 5.5,
    neckLen: 10,
    neckLift: -3,
    neckR: 7.2,
    headR: [6.5, 5.8, 9],
    snoutLen: 10,
    tailLens: [12, 13, 14],
    tailR: [8.5, 6.8, 4.8, 2.2],
    tailDrop: [2, 2, 1],
    bodyCol: C.ironScale,
    bellyCol: underPink,
    darkCol: C.basaltDark,
    accentCol: C.steelEdge,
    onTorso(wg) {
      // Tiered overlapping artichoke-style forged-iron dorsal armor scales!
      for (let z = -4; z <= 21; z += 5) {
        wg.ellipsoid(0, 25, z, 15.2, 11.5, 2.5, z % 10 === 1 ? C.steelEdge : C.ironScale);
      }
    },
    onPelvis(wg) {
      for (const z of [-22, -16, -10]) {
        wg.ellipsoid(0, 23, z, 13.5, 10.2, 2.5, C.ironScale);
      }
    },
    onFoot(wg, _s, isFront, [kx, , az], rLo) {
      wg.ellipsoid(kx, 2.2, az + 1, rLo + 1, 2.4, rLo + 2, C.basaltDark);
      const clawL = isFront ? 9 : 4; // huge excavator foreclaws!
      for (const c of [-3, 0, 3]) {
        wg.sweep([[kx + c, 2.5, az + 3, 1.5, 1.5, 1.5], [kx + c, 1.0, az + 3 + clawL, 0.8, 0.8, 0.8]], C.steelEdge);
      }
    },
  });
}

// 10. c6_mhe_redhorn_aurochs (赤角蛮牛)
export function buildRedhornAurochs(id, ctx = {}) {
  const bullCoat = paint('fur', 0x4a2f22);
  const bullShag = paint('fur', 0x2e1c14);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.023,
    hipY: 28,
    shY: 34,
    pelvisZ: -17,
    torsoZ: 10,
    pelvisR: [13, 12.5, 14],
    torsoR: [16.5, 16.5, 18],
    legX: 11,
    frontZ: 16,
    backZ: -16,
    foreR: 5.6,
    hindR: 5.8,
    neckLen: 9,
    neckLift: -3,
    neckR: 12,
    headR: [10, 9.5, 10],
    snoutLen: 8,
    tailLens: [8, 9, 9],
    tailR: [3.2, 2.5, 2.2, 3.8],
    tailDrop: [4, 4, 3],
    bodyCol: bullCoat,
    bellyCol: bullShag,
    darkCol: C.clawDark,
    accentCol: C.crimsonHorn,
    onTorso(wg) {
      // Towering armored muscular shoulder hump!
      wg.ellipsoid(0, 46, 12, 12.5, 8.0, 11.5, bullShag);
      wg.ellipsoid(0, 51, 12, 8.5, 3.5, 8.5, C.graniteMid);
    },
    onHead(wg, hy, hz) {
      // Sweeping wide blood-crimson battle horns curving outward & forward!
      for (const s of [-1, 1]) {
        wg.sweep(
          [
            [s * 7, hy + 5, hz + 4, 4.0, 4.0, 4.0],
            [s * 19, hy + 7, hz + 5, 3.2, 3.2, 3.2],
            [s * 23, hy + 14, hz + 15, 2.2, 2.2, 2.2],
            [s * 18, hy + 19, hz + 22, 1.1, 1.1, 1.1],
          ],
          C.crimsonHorn
        );
      }
    },
    onFoot(wg, _s, _f, [kx, , az]) {
      wg.box(kx - 3, 0, az - 3, kx + 3, 4, az + 5, C.clawDark);
    },
  });
}

// 11. c6_mhe_jadescale_waterbeast (翠鳞水兽)
export function buildJadescaleWaterbeast(id, ctx = {}) {
  const jadeScale = paint('scale', 0x2e8568);
  const spongeMane = paint('thatch', 0xe3b43b);
  const creamBelly = paint('plaster', 0xdce8dc);
  return buildQuadrupedMonster(id, ctx, {
    vs: 0.021,
    hipY: 19,
    shY: 21,
    pelvisZ: -17,
    torsoZ: 10,
    pelvisR: [11, 9.5, 14],
    torsoR: [13, 11, 17],
    legX: 11,
    splayX: 4,
    frontZ: 15,
    backZ: -16,
    foreR: 4.8,
    hindR: 5.0,
    neckLen: 11,
    neckLift: 3,
    neckR: 11,
    headR: [8.5, 7.2, 10],
    snoutLen: 9,
    tailLens: [11, 12, 14],
    tailR: [6.5, 5.8, 6.2, 5.0],
    tailDrop: [2, 1, 0],
    bodyCol: jadeScale,
    bellyCol: creamBelly,
    darkCol: jadeScale,
    accentCol: spongeMane,
    onTorso(wg) {
      // Billowing golden spongy water-storage collar ruff + emerald dorsal fin crest!
      wg.ellipsoid(0, 24, 21, 16.5, 14.5, 8.0, spongeMane);
      wg.vane([0, 30, 14], [0, 41, 2], [0, 29, -6], jadeScale, C.thunderCyan, 1.0);
    },
    onNeck(wg, ny, nz) {
      wg.ellipsoid(0, ny + 1, nz + 4, 15.0, 13.5, 8.5, spongeMane);
    },
    onEar(wg, s, [ex, ey, ez]) {
      wg.vane([ex, ey, ez], [ex + s * 11, ey + 6, ez - 8], [ex + s * 10, ey - 4, ez - 7], spongeMane, jadeScale, 1.0);
    },
    onTail(wg, j, [x0, y0, z0], [x1, y1, z1]) {
      if (j === 2) {
        wg.ellipsoid(0, y1, Math.round((z0 + z1) * 0.5), 11.0, 2.5, 8.5, jadeScale);
      }
    },
  });
}

/* ==========================================================================
 * WINGED DRAKE CHASSIS + 2 WINGED DRAKE ECOLOGICAL MONSTERS (`fly`)
 * ========================================================================== */

function buildWingedDrakeMonster(id, ctx, cfg) {
  const {
    vs,
    hipY,
    shY,
    pelvisZ,
    torsoZ,
    pelvisR,
    torsoR,
    legX,
    splayX = 2,
    frontZ,
    backZ,
    neckLen,
    neckLift,
    neckR,
    headR,
    snoutLen,
    tailLens,
    tailR,
    tailDrop = [2, 1, 0],
    wingSpanX = 44,
    wingLiftY = 24,
    bodyCol,
    bellyCol,
    darkCol,
    accentCol,
    wingSparCol,
    wingMembraneCol,
    eyeCol = 0xffc83b,
    onTorso,
    onHead,
    onEar,
    onTail,
  } = cfg;

  const { wBone, complete } = createWorldRig(id, vs, 'winged_drake', ctx);
  const shadeBody = (x, y, z) => (y < hipY - pelvisR[1] * 0.4 ? bellyCol(x, y, z) : bodyCol(x, y, z));
  const midZ = Math.round((pelvisZ + torsoZ) * 0.5);

  wBone(
    'pelvis',
    'root',
    [0, hipY, pelvisZ],
    [-pelvisR[0] - 10, pelvisR[0] + 10, Math.max(2, hipY - pelvisR[1] - 6), hipY + pelvisR[1] + 18, pelvisZ - pelvisR[2] - 6, midZ + 6],
    (wg) => {
      wg.ellipsoid(0, hipY, pelvisZ, pelvisR[0], pelvisR[1], pelvisR[2], shadeBody);
      wg.sweep(
        [
          [0, hipY, pelvisZ, pelvisR[0] * 0.9, pelvisR[1] * 0.9, 4],
          [0, Math.round((hipY + shY) * 0.5), midZ + 2, torsoR[0] * 0.85, torsoR[1] * 0.85, 4],
        ],
        shadeBody
      );
    }
  );

  const neckBaseZ = torsoZ + torsoR[2] - 3;
  const neckBaseY = shY + 3;
  wBone(
    'torso',
    'pelvis',
    [0, Math.round((hipY + shY) * 0.5), midZ],
    [-torsoR[0] - 12, torsoR[0] + 12, Math.max(2, shY - torsoR[1] - 8), shY + torsoR[1] + 24, midZ - 5, neckBaseZ + 8],
    (wg) => {
      wg.sweep(
        [
          [0, Math.round((hipY + shY) * 0.5), midZ - 1, pelvisR[0] * 0.88, pelvisR[1] * 0.88, 5],
          [0, shY, torsoZ, torsoR[0], torsoR[1], torsoR[2]],
          [0, neckBaseY, neckBaseZ, neckR * 1.15, neckR * 1.15, 4],
        ],
        shadeBody
      );
      onTorso?.(wg);
    }
  );

  const headZ = neckBaseZ + neckLen;
  const headY = neckBaseY + neckLift;
  wBone(
    'neck_0',
    'torso',
    [0, neckBaseY, neckBaseZ],
    [-neckR - 10, neckR + 10, neckBaseY - neckR - 8, Math.max(neckBaseY, headY) + neckR + 16, neckBaseZ - 5, headZ + 6],
    (wg) => {
      wg.sweep(
        [
          [0, neckBaseY, neckBaseZ - 1, neckR * 1.12, neckR * 1.12, 4],
          [0, headY, headZ + 1, neckR * 0.9, neckR * 0.9, 4],
        ],
        shadeBody
      );
    }
  );

  const snoutZ = headZ + headR[2] + snoutLen;
  wBone(
    'head',
    'neck_0',
    [0, headY, headZ],
    [-headR[0] - 20, headR[0] + 20, headY - headR[1] - 12, headY + headR[1] + 26, headZ - 16, snoutZ + 14],
    (wg) => {
      wg.ellipsoid(0, headY + 1, headZ + Math.round(headR[2] * 0.55), headR[0], headR[1], headR[2], bodyCol);
      wg.sweep(
        [
          [0, headY, headZ + Math.round(headR[2] * 0.7), headR[0] * 0.74, headR[1] * 0.64, 4],
          [0, headY - 1, snoutZ, headR[0] * 0.48, headR[1] * 0.45, 3.5],
        ],
        bodyCol
      );
      for (const s of [-1, 1]) {
        wg.ellipsoid(s * Math.max(3, headR[0] - 1.5), headY + 2, headZ + Math.round(headR[2] * 0.75), 1.8, 2.0, 2.2, eyeCol);
        wg.set(s * Math.round(headR[0]), headY + 3, headZ + Math.round(headR[2] * 0.75) + 1, 0xffffff);
      }
      onHead?.(wg, headY, headZ, snoutZ);
    }
  );

  const jawY = headY - Math.max(4, Math.round(headR[1] * 0.65));
  const jawZ = headZ + 3;
  wBone(
    'jaw',
    'head',
    [0, jawY, jawZ],
    [-headR[0] - 8, headR[0] + 8, jawY - 10, jawY + 8, jawZ - 4, snoutZ + 10],
    (wg) => {
      wg.sweep(
        [
          [0, jawY, jawZ, headR[0] * 0.6, 2.6, 3.5],
          [0, jawY, snoutZ - 1, headR[0] * 0.4, 2.0, 3.0],
        ],
        bellyCol
      );
      for (const s of [-1, 1]) {
        wg.line([[s * 3, jawY + 1, snoutZ - 3], [s * 3, jawY + 4, snoutZ - 2]], C.boneIvory, 1.0);
      }
    }
  );

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * Math.max(4, Math.round(headR[0] * 0.78)), headY + Math.round(headR[1] * 0.55), headZ + 3];
    wBone(
      `ear_${side}`,
      'head',
      earPivot,
      [
        s < 0 ? earPivot[0] - 20 : earPivot[0] - 4,
        s < 0 ? earPivot[0] + 4 : earPivot[0] + 20,
        earPivot[1] - 10,
        earPivot[1] + 22,
        earPivot[2] - 20,
        earPivot[2] + 10,
      ],
      (wg) => {
        if (onEar) {
          onEar(wg, s, earPivot);
        } else {
          wg.sweep([[earPivot[0], earPivot[1], earPivot[2], 2.5, 2.5, 2.5], [earPivot[0] + s * 8, earPivot[1] + 11, earPivot[2] - 12, 1.1, 1.1, 1.1]], accentCol);
        }
      }
    );

    // Articulated two-stage wyvern wings (`wing_{L,R}_{inner,outer}`) anchored firmly inside dorsal torso
    const wRoot = [s * Math.max(6, Math.round(torsoR[0] - 3)), shY + Math.round(torsoR[1] - 3), torsoZ + 3];
    const wElbow = [s * Math.round(torsoR[0] + wingSpanX * 0.46), shY + wingLiftY, torsoZ + 1];
    const wTip = [s * Math.round(torsoR[0] + wingSpanX), shY + Math.round(wingLiftY * 0.65), torsoZ - 11];

    wBone(
      `wing_${side}_inner`,
      'torso',
      wRoot,
      [
        Math.min(wRoot[0], wElbow[0]) - 8,
        Math.max(wRoot[0], wElbow[0]) + 8,
        Math.min(wRoot[1], wElbow[1]) - 16,
        Math.max(wRoot[1], wElbow[1]) + 10,
        torsoZ - 26,
        torsoZ + 12,
      ],
      (wg) => {
        wg.sweep(
          [
            [wRoot[0] - s * 2, wRoot[1] - 1, wRoot[2], 3.8, 3.8, 3.8],
            [wElbow[0], wElbow[1], wElbow[2], 2.8, 2.8, 2.8],
          ],
          wingSparCol
        );
        // Alula thumb-claw at wing elbow
        wg.sweep(
          [
            [wElbow[0], wElbow[1], wElbow[2], 2.2, 2.2, 2.2],
            [wElbow[0] + s * 3, wElbow[1] + 5, wElbow[2] + 7, 1.0, 1.0, 1.0],
          ],
          C.boneIvory
        );
        // Inner patagium wing membrane anchored back to torso flank
        const flankAnchor = [wRoot[0], wRoot[1] - 4, torsoZ - 16];
        const midTrail = [Math.round((wRoot[0] + wElbow[0]) * 0.55), wRoot[1] + 4, torsoZ - 20];
        wg.vane(wRoot, wElbow, midTrail, wingMembraneCol, wingSparCol, 0.95);
        wg.vane(wRoot, midTrail, flankAnchor, wingMembraneCol, darkCol, 0.95);
      }
    );

    wBone(
      `wing_${side}_outer`,
      `wing_${side}_inner`,
      wElbow,
      [
        Math.min(wElbow[0], wTip[0]) - 8,
        Math.max(wElbow[0], wTip[0]) + 8,
        shY - 6,
        Math.max(wElbow[1], wTip[1]) + 10,
        torsoZ - 34,
        torsoZ + 8,
      ],
      (wg) => {
        wg.sweep(
          [
            [wElbow[0], wElbow[1], wElbow[2], 2.7, 2.7, 2.7],
            [wTip[0], wTip[1], wTip[2], 1.4, 1.4, 1.4],
          ],
          wingSparCol
        );
        const ray1 = [Math.round(wElbow[0] + (wTip[0] - wElbow[0]) * 0.72), shY + 5, torsoZ - 24];
        const ray2 = [Math.round(wElbow[0] + (wTip[0] - wElbow[0]) * 0.34), shY + 2, torsoZ - 26];
        wg.line([wElbow, ray1], wingSparCol, 1.3);
        wg.line([wElbow, ray2], wingSparCol, 1.3);
        wg.vane(wElbow, wTip, ray1, wingMembraneCol, wingSparCol, 0.95);
        wg.vane(wElbow, ray1, ray2, wingMembraneCol, accentCol, 0.95);
      }
    );

    for (const isFront of [true, false]) {
      const key = `leg_${isFront ? 'F' : 'B'}${side}`;
      const attachParent = isFront ? 'torso' : 'pelvis';
      const topY = isFront ? shY - 3 : hipY - 2;
      const topZ = isFront ? frontZ : backZ;
      const hx = s * legX;
      const kx = s * (legX + splayX);
      const kneeY = Math.max(8, Math.round(topY * 0.52));
      const kneeZ = topZ + (isFront ? -4 : 5);
      const ankleY = 4;
      const ankleZ = topZ + (isFront ? 1 : -1);
      const rUp = isFront ? 4.8 : 5.6;
      const rLo = rUp * 0.76;

      wBone(
        `${key}_upper`,
        attachParent,
        [hx, topY, topZ],
        [Math.min(hx, kx) - 10, Math.max(hx, kx) + 10, kneeY - 5, topY + 8, Math.min(topZ, kneeZ) - 10, Math.max(topZ, kneeZ) + 10],
        (wg) => {
          wg.sweep(
            [
              [hx - s * 2, topY + 1, topZ, rUp * 1.05, rUp * 1.1, rUp],
              [kx, kneeY, kneeZ, rLo * 1.05, rLo * 1.05, rLo * 1.05],
            ],
            bodyCol
          );
        }
      );

      wBone(
        `${key}_lower`,
        `${key}_upper`,
        [kx, kneeY, kneeZ],
        [kx - 10, kx + 10, 1, kneeY + 6, Math.min(kneeZ, ankleZ) - 10, Math.max(kneeZ, ankleZ) + 10],
        (wg) => {
          wg.sweep(
            [
              [kx, kneeY, kneeZ, rLo, rLo, rLo],
              [kx, ankleY, ankleZ, rLo * 0.88, rLo * 0.88, rLo * 0.88],
            ],
            darkCol
          );
        }
      );

      wBone(
        `foot_${isFront ? 'F' : 'B'}${side}`,
        `${key}_lower`,
        [kx, ankleY, ankleZ],
        [kx - 10, kx + 10, 0, ankleY + 6, ankleZ - 8, ankleZ + 14],
        (wg) => {
          wg.ellipsoid(kx, 2.2, ankleZ + 1.5, rLo + 1.2, 2.4, rLo + 2.4, darkCol);
          for (const c of [-2.5, 0, 2.5]) {
            wg.line([[kx + c, 2, ankleZ + rLo], [kx + c, 1, ankleZ + rLo + 5]], C.boneIvory, 1.1);
          }
        }
      );
    }
  }

  let tz = pelvisZ - pelvisR[2] + 2;
  let ty = hipY + 1;
  for (let j = 0; j < 3; j += 1) {
    const segLen = tailLens[j];
    const nextZ = tz - segLen;
    const nextY = ty - tailDrop[j];
    const r0 = tailR[j];
    const r1 = tailR[j + 1];
    wBone(
      `tail_${j}`,
      j === 0 ? 'pelvis' : `tail_${j - 1}`,
      [0, ty, tz],
      [-20, 20, Math.min(ty, nextY) - 10, Math.max(ty, nextY) + 16, nextZ - 14, tz + 6],
      (wg) => {
        wg.sweep(
          [
            [0, ty, tz + 1, r0, r0, 3.5],
            [0, nextY, nextZ, r1, r1, 3.5],
          ],
          j === 2 ? accentCol : bodyCol
        );
        onTail?.(wg, j, [0, ty, tz], [0, nextY, nextZ]);
      }
    );
    tz = nextZ;
    ty = nextY;
  }

  return complete();
}

// 12. c6_mhe_redscale_wyvern (赤鳞飞龙)
export function buildRedscaleWyvern(id, ctx = {}) {
  const wyvernCrimson = paint('scale', 0x9e2420);
  const emberBelly = paint('scale', 0xd99b52);
  const scorchedMembrane = paint('silk', 0x5e1d1b);
  return buildWingedDrakeMonster(id, ctx, {
    vs: 0.024,
    hipY: 25,
    shY: 29,
    pelvisZ: -16,
    torsoZ: 9,
    pelvisR: [11, 10, 13],
    torsoR: [13.5, 12, 16],
    legX: 10,
    splayX: 2,
    frontZ: 14,
    backZ: -15,
    neckLen: 12,
    neckLift: 9,
    neckR: 7.5,
    headR: [8.0, 7.2, 9.5],
    snoutLen: 9,
    tailLens: [12, 13, 14],
    tailR: [6.5, 5.0, 3.8, 3.0],
    tailDrop: [2, 1, -2],
    wingSpanX: 44,
    wingLiftY: 25,
    bodyCol: wyvernCrimson,
    bellyCol: emberBelly,
    darkCol: C.basaltDark,
    accentCol: C.magmaOrange,
    wingSparCol: wyvernCrimson,
    wingMembraneCol: scorchedMembrane,
    eyeCol: 0xffe45e,
    onTorso(wg) {
      // Glowing furnace chest core & dorsal volcanic keel spines
      wg.ellipsoid(0, 25, 22, 7.5, 6.5, 4.0, C.magmaOrange);
      for (let z = -4; z <= 18; z += 6) {
        wg.sweep([[0, 39, z, 2.4, 2.4, 2.4], [0, 48, z - 4, 1.0, 1.0, 1.0]], C.crimsonHorn);
      }
    },
    onHead(wg, hy, hz, sz) {
      // Swept crimson crest horns + nasal horn spike
      wg.sweep([[0, hy + 2, sz - 2, 2.0, 2.0, 2.0], [0, hy + 8, sz + 2, 0.9, 0.9, 0.9]], C.boneIvory);
      for (const s of [-1, 1]) {
        wg.sweep(
          [
            [s * 5, hy + 5, hz + 3, 2.8, 2.8, 2.8],
            [s * 11, hy + 13, hz - 9, 1.8, 1.8, 1.8],
            [s * 13, hy + 18, hz - 15, 1.0, 1.0, 1.0],
          ],
          C.boneIvory
        );
      }
    },
    onTail(wg, j, _p0, [x1, y1, z1]) {
      if (j === 2) {
        // Barbed flame-spade tail club (`barbed_flame_tail`)
        wg.vane([0, y1 + 1, z1 + 8], [-12, y1 + 3, z1 - 3], [0, y1 + 1, z1 - 9], wyvernCrimson, C.magmaOrange, 1.1);
        wg.vane([0, y1 + 1, z1 + 8], [12, y1 + 3, z1 - 3], [0, y1 + 1, z1 - 9], wyvernCrimson, C.magmaOrange, 1.1);
      }
    },
  });
}

// 13. c6_mhe_greywing_stonebeast (灰翼石兽)
export function buildGreywingStonebeast(id, ctx = {}) {
  const ashGranite = paint('ashlar', 0x73706a);
  const slateMembrane = paint('ashlar', 0x45474d);
  const calcifiedBone = paint('plaster', 0xc9c3b5);
  return buildWingedDrakeMonster(id, ctx, {
    vs: 0.023,
    hipY: 24,
    shY: 29,
    pelvisZ: -15,
    torsoZ: 9,
    pelvisR: [12, 10.5, 13],
    torsoR: [14.5, 13, 16],
    legX: 11,
    splayX: 3,
    frontZ: 14,
    backZ: -14,
    neckLen: 10,
    neckLift: 6,
    neckR: 8.5,
    headR: [8.8, 7.8, 9.5],
    snoutLen: 7,
    tailLens: [11, 12, 13],
    tailR: [6.8, 5.2, 4.0, 4.5],
    tailDrop: [2, 1, 0],
    wingSpanX: 42,
    wingLiftY: 24,
    bodyCol: ashGranite,
    bellyCol: C.graniteLight,
    darkCol: C.basaltDark,
    accentCol: calcifiedBone,
    wingSparCol: calcifiedBone,
    wingMembraneCol: slateMembrane,
    eyeCol: 0x70e4ff,
    onTorso(wg) {
      // Craggy gargoyle shoulder pauldrons & weathered moss-tinged dorsal ridges
      for (const s of [-1, 1]) {
        wg.ellipsoid(s * 12, 34, 14, 5.5, 5.0, 6.5, C.basaltDark);
      }
      for (let z = -3; z <= 17; z += 5) {
        wg.sweep([[0, 40, z, 2.8, 2.8, 2.4], [0, 47, z - 3, 1.2, 1.2, 1.4]], z % 2 === 0 ? calcifiedBone : C.mossGreen);
      }
    },
    onHead(wg, hy, hz) {
      // Heavy curved granite brow horns (`granite_brow_horns`)
      for (const s of [-1, 1]) {
        wg.sweep(
          [
            [s * 6, hy + 5, hz + 4, 3.2, 3.2, 3.2],
            [s * 14, hy + 11, hz - 3, 2.4, 2.4, 2.4],
            [s * 12, hy + 18, hz + 4, 1.2, 1.2, 1.2],
          ],
          calcifiedBone
        );
      }
    },
    onTail(wg, j, _p0, [x1, y1, z1]) {
      if (j === 2) {
        wg.ellipsoid(x1, y1, z1 - 2, 6.5, 5.5, 6.5, C.basaltDark);
        for (const s of [-1, 1]) {
          wg.sweep([[s * 4, y1, z1 - 2, 2.0, 2.0, 2.0], [s * 10, y1 + 3, z1 - 4, 1.0, 1.0, 1.0]], calcifiedBone);
        }
      }
    },
  });
}

/* ==========================================================================
 * 5 ARACHNID & CARAPACE ECOLOGICAL MONSTERS (`arachnid`, `scuttle`)
 * ========================================================================== */

// 14. c6_mhe_mire_king_crab (沼泥蟹王 — 27 nodes)
export function buildMireKingCrab(id, ctx = {}) {
  const vs = 0.022;
  const mireShell = paint('scale', 0x5c4738);
  const mudCrust = paint('ashlar', 0x3d3129);
  const crabCoral = paint('scale', 0xb85233);
  const bellyChitin = paint('plaster', 0xc9b497);
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx);

  wBone('pelvis', 'root', [0, 16, -9], [-20, 20, 8, 28, -24, 6], (wg) => {
    wg.ellipsoid(0, 16, -9, 16, 6.5, 13, bellyChitin);
    wg.ellipsoid(0, 20, -9, 17, 5.5, 12, mudCrust);
  });

  wBone('torso', 'pelvis', [0, 18, 1], [-26, 26, 10, 42, -8, 22], (wg) => {
    // Wide mud-crusted hexagonal carapace crowned with jagged bog-rock & swamp-reed tufts!
    wg.ellipsoid(0, 22, 4, 22, 9.5, 15, (x, y, z) => (y > 27 ? mudCrust(x, y, z) : mireShell(x, y, z)));
    for (const s of [-1, 1]) {
      wg.sweep([[s * 16, 23, 6, 3.5, 3.0, 3.5], [s * 24, 26, 9, 1.4, 1.4, 1.4]], crabCoral);
      wg.sweep([[s * 8, 29, 2, 4.0, 4.0, 4.0], [s * 10, 38, -2, 2.0, 2.0, 2.0]], C.graniteMid);
    }
    wg.ellipsoid(0, 32, 3, 9.0, 4.5, 8.0, C.mossGreen);
    wg.sweep([[0, 34, 4, 3.0, 3.0, 3.0], [0, 41, 1, 1.3, 1.3, 1.3]], C.mossBright);
  });

  wBone('head', 'torso', [0, 20, 15], [-12, 12, 13, 30, 11, 24], (wg) => {
    wg.ellipsoid(0, 20, 17, 8.5, 5.0, 4.5, crabCoral);
  });

  wBone('jaw', 'head', [0, 16, 17], [-9, 9, 11, 21, 13, 24], (wg) => {
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.2, 15.5, 18.5, 2.8, 2.2, 3.0, bellyChitin);
    }
    wg.ellipsoid(0, 16, 20, 3.5, 1.8, 1.8, C.frostIce); // bubbling mire foam
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 23, 17], [s * 5 - 5, s * 5 + 5, 19, 34, 13, 23], (wg) => {
      // Articulated periscope eye-stalks
      wg.sweep([[s * 5, 22, 17, 1.8, 1.8, 1.8], [s * 6, 30, 19, 2.2, 2.2, 2.2]], crabCoral);
      wg.ellipsoid(s * 6, 30.5, 20, 1.8, 1.8, 1.8, 0xffe047);
    });
  }

  // Asymmetric left oversized crusher giant chela + right serrated cutter pincer
  wBone('arm_L_upper', 'torso', [-16, 19, 12], [-30, -11, 12, 28, 7, 26], (wg) => {
    wg.sweep([[-14, 19, 11, 4.5, 4.5, 4.5], [-24, 21, 21, 5.2, 5.2, 5.2]], crabCoral);
  });
  wBone('arm_L_lower', 'arm_L_upper', [-24, 21, 21], [-36, -12, 10, 37, 16, 40], (wg) => {
    // Monumental shield-like crusher giant chela (`crusher_giant_chela`)
    wg.ellipsoid(-24, 23, 28, 7.5, 10.5, 9.5, (x, y, z) => (y > 28 ? mudCrust(x, y, z) : crabCoral(x, y, z)));
    wg.sweep([[-22, 27, 33, 4.0, 3.5, 4.0], [-16, 24, 38, 2.0, 2.0, 2.0]], C.boneIvory);
    wg.sweep([[-22, 17, 33, 4.2, 3.5, 4.0], [-16, 20, 38, 2.0, 2.0, 2.0]], C.boneIvory);
  });

  wBone('arm_R_upper', 'torso', [16, 19, 12], [11, 28, 12, 27, 7, 25], (wg) => {
    wg.sweep([[14, 19, 11, 3.8, 3.8, 3.8], [22, 19, 20, 4.0, 4.0, 4.0]], crabCoral);
  });
  wBone('arm_R_lower', 'arm_R_upper', [22, 19, 20], [13, 30, 11, 28, 16, 37], (wg) => {
    wg.ellipsoid(22, 19, 25, 4.8, 5.5, 6.5, crabCoral);
    wg.sweep([[21, 22, 29, 2.2, 2.0, 2.5], [17, 20, 35, 1.1, 1.1, 1.1]], C.boneIvory);
    wg.sweep([[21, 16, 29, 2.2, 2.0, 2.5], [17, 18, 35, 1.1, 1.1, 1.1]], C.boneIvory);
  });

  const legSpecs = [
    ['1', true, 'torso', 15, 8, 28, 10],
    ['2', false, 'torso', 16, 1, 30, 1],
    ['3', true, 'pelvis', 13, -6, 27, -8],
    ['4', false, 'pelvis', 12, -13, 24, -18],
  ];
  for (const [idx, alt, par, x0, z0, xk, zk] of legSpecs) {
    for (const s of [-1, 1]) {
      const pre = alt ? `leg_${s < 0 ? 'L' : 'R'}_${idx}` : `leg_${s < 0 ? 'L' : 'R'}${idx}`;
      const p0 = [s * x0, 16, z0];
      const pk = [s * xk, 19, zk];
      const pf = [s * (xk + 4), 1, zk];
      wBone(`${pre}_upper`, par, p0, [Math.min(p0[0], pk[0]) - 6, Math.max(p0[0], pk[0]) + 6, 12, 25, Math.min(z0, zk) - 6, Math.max(z0, zk) + 6], (wg) => {
        wg.sweep([[p0[0] - s * 2, 16, z0, 3.2, 3.2, 3.2], [pk[0], pk[1], pk[2], 2.8, 2.8, 2.8]], mireShell);
      });
      wBone(`${pre}_lower`, `${pre}_upper`, pk, [Math.min(pk[0], pf[0]) - 5, Math.max(pk[0], pf[0]) + 5, 0, 24, zk - 6, zk + 6], (wg) => {
        wg.sweep([[pk[0], pk[1], pk[2], 2.7, 2.7, 2.7], [pf[0], 2, pf[2], 1.4, 1.4, 1.4]], mudCrust);
        wg.set(pf[0], 1, pf[2], C.clawDark);
      });
    }
  }

  return complete();
}

// 15. c6_mhe_prism_beetle (晶壳甲虫 — 23 nodes)
export function buildPrismBeetle(id, ctx = {}) {
  const vs = 0.016;
  const prismBlue = paint('glaze', 0x266bd1);
  const prismEmerald = paint('glaze', 0x24b383);
  const prismViolet = paint('glaze', 0x7b3fe4);
  const chitinDark = paint('metal', 0x1e2436);
  const prismElytra = (x, y, z) => {
    const band = Math.abs(Math.floor((x + z) / 6)) % 3;
    if (band === 0) return prismBlue(x, y, z);
    if (band === 1) return prismEmerald(x, y, z);
    return prismViolet(x, y, z);
  };
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx);

  wBone('pelvis', 'root', [0, 17, -10], [-20, 20, 7, 34, -29, 8], (wg) => {
    // Faceted iridescent prism elytra carapace (`prism_elytra_carapace`)
    wg.ellipsoid(0, 19, -11, 16, 11, 16, prismElytra);
    wg.line([[0, 30, 3], [0, 29, -24]], C.goldMetal, 1.4); // golden elytra seam
    for (const s of [-1, 1]) {
      wg.sweep([[s * 7, 28, -9, 3.0, 3.0, 5.0], [s * 9, 32, -14, 1.5, 1.5, 2.5]], C.thunderCyan);
    }
  });

  wBone('torso', 'pelvis', [0, 18, 5], [-19, 19, 9, 39, 0, 36], (wg) => {
    wg.ellipsoid(0, 19, 10, 14.5, 9.5, 10.5, chitinDark);
    wg.ellipsoid(0, 23, 10, 13.5, 7.5, 9.5, prismBlue);
    // Upper pronotum thoracic horn overhanging the head
    wg.sweep([[0, 26, 13, 4.0, 3.8, 4.0], [0, 33, 24, 2.6, 2.6, 2.6], [0, 35, 33, 1.2, 1.2, 1.2]], C.goldMetal);
  });

  wBone('head', 'torso', [0, 16, 19], [-14, 14, 10, 41, 15, 43], (wg) => {
    wg.ellipsoid(0, 16, 21, 7.5, 5.5, 6.0, chitinDark);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6, 17, 22, 2.0, 2.2, 2.2, C.magmaGold);
    }
    // Monumental Y-forked rhino horn (`forked_rhino_horn`) sweeping up to y=39!
    wg.sweep([[0, 17, 25, 3.4, 3.4, 3.4], [0, 26, 34, 2.8, 2.8, 2.8]], prismViolet);
    for (const s of [-1, 1]) {
      wg.sweep([[0, 26, 34, 2.2, 2.2, 2.2], [s * 8, 37, 40, 1.2, 1.2, 1.2]], C.thunderCyan);
    }
  });

  wBone('jaw', 'head', [0, 13, 22], [-9, 9, 9, 18, 18, 30], (wg) => {
    for (const s of [-1, 1]) {
      wg.sweep([[s * 4, 13, 23, 2.0, 1.8, 2.0], [s * 2, 12, 28, 1.0, 1.0, 1.0]], C.goldMetal);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 18, 22], [s * 5 - 10, s * 5 + 10, 14, 28, 18, 32], (wg) => {
      wg.sweep([[s * 5, 18, 22, 1.4, 1.4, 1.4], [s * 12, 23, 28, 2.4, 1.5, 2.4]], C.goldMetal);
    });
    wBone(`arm_${side}_upper`, 'torso', [s * 11, 15, 15], [s * 11 - 10, s * 11 + 10, 10, 22, 11, 27], (wg) => {
      wg.sweep([[s * 10, 15, 15, 2.8, 2.8, 2.8], [s * 17, 14, 24, 2.4, 2.4, 2.4]], chitinDark);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 17, 14, 24], [s * 17 - 8, s * 17 + 8, 1, 19, 20, 34], (wg) => {
      wg.sweep([[s * 17, 14, 24, 2.2, 2.2, 2.2], [s * 19, 2, 31, 1.3, 1.3, 1.3]], prismEmerald);
    });
  }

  const beetleLegs = [
    ['1', true, 'torso', 12, 8, 24, 9],
    ['2', false, 'torso', 13, 1, 26, -1],
    ['3', true, 'pelvis', 12, -11, 25, -16],
  ];
  for (const [idx, alt, par, x0, z0, xk, zk] of beetleLegs) {
    for (const s of [-1, 1]) {
      const pre = alt ? `leg_${s < 0 ? 'L' : 'R'}_${idx}` : `leg_${s < 0 ? 'L' : 'R'}${idx}`;
      wBone(`${pre}_upper`, par, [s * x0, 15, z0], [Math.min(s * x0, s * xk) - 6, Math.max(s * x0, s * xk) + 6, 11, 23, Math.min(z0, zk) - 6, Math.max(z0, zk) + 6], (wg) => {
        wg.sweep([[s * (x0 - 2), 15, z0, 3.0, 3.0, 3.0], [s * xk, 17, zk, 2.5, 2.5, 2.5]], chitinDark);
      });
      wBone(`${pre}_lower`, `${pre}_upper`, [s * xk, 17, zk], [Math.min(s * xk, s * (xk + 4)) - 5, Math.max(s * xk, s * (xk + 4)) + 5, 0, 22, zk - 6, zk + 6], (wg) => {
        wg.sweep([[s * xk, 17, zk, 2.4, 2.4, 2.4], [s * (xk + 4), 1.5, zk, 1.3, 1.3, 1.3]], prismBlue);
      });
    }
  }

  return complete();
}

// 16. c6_mhe_thorn_sand_scorpion (棘尾沙蝎 — 29 nodes)
export function buildThornSandScorpion(id, ctx = {}) {
  const vs = 0.021;
  const duneChitin = paint('scale', 0xc99649);
  const darkBronze = paint('scale', 0x593c1e);
  const sandBelly = paint('plaster', 0xe3cba1);
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx);

  wBone('pelvis', 'root', [0, 13, -10], [-17, 17, 6, 24, -25, 4], (wg) => {
    wg.ellipsoid(0, 13, -10, 12.5, 6.0, 13.5, (x, y, z) => (y < 11 ? sandBelly(x, y, z) : duneChitin(x, y, z)));
    for (let z = -19; z <= -3; z += 5) {
      for (const s of [-1, 1]) {
        wg.sweep([[s * 6, 17, z, 1.8, 1.8, 1.8], [s * 9, 22, z - 2, 0.9, 0.9, 0.9]], darkBronze);
      }
    }
  });

  wBone('torso', 'pelvis', [0, 14, 2], [-18, 18, 7, 24, -3, 19], (wg) => {
    wg.ellipsoid(0, 14, 7, 13.5, 6.5, 11, (x, y, z) => (Math.abs(z) % 4 === 0 && y > 16 ? darkBronze(x, y, z) : duneChitin(x, y, z)));
  });

  wBone('head', 'torso', [0, 15, 16], [-10, 10, 10, 22, 12, 24], (wg) => {
    wg.ellipsoid(0, 15, 18, 7.5, 4.5, 4.5, darkBronze);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 2.5, 18, 18, 1.5, 1.5, 1.5, C.venomLime);
      wg.ellipsoid(s * 5.5, 16, 20, 1.3, 1.3, 1.3, C.venomLime);
    }
  });

  wBone('jaw', 'head', [0, 12, 18], [-7, 7, 8, 17, 14, 25], (wg) => {
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2.5, 12, 18, 1.8, 1.8, 1.8], [s * 2, 11, 23, 1.0, 1.0, 1.0]], C.clawDark);
    }
  });

  // Twin ribbed desert pedipalp pincers (`twin_pedipalp_pincers`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`arm_${side}_upper`, 'torso', [s * 11, 14, 14], [Math.min(s * 11, s * 20) - 6, Math.max(s * 11, s * 20) + 6, 9, 21, 10, 27], (wg) => {
      wg.sweep([[s * 9, 14, 13, 3.5, 3.2, 3.5], [s * 19, 15, 23, 3.8, 3.5, 3.8]], duneChitin);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 19, 15, 23], [s * 19 - 9, s * 19 + 9, 9, 24, 19, 39], (wg) => {
      wg.ellipsoid(s * 18, 15, 28, 5.2, 4.8, 6.2, darkBronze);
      wg.sweep([[s * 16, 17, 32, 2.2, 2.0, 2.2], [s * 13, 16, 37, 1.0, 1.0, 1.0]], C.boneIvory);
      wg.sweep([[s * 16, 13, 32, 2.2, 2.0, 2.2], [s * 13, 14, 37, 1.0, 1.0, 1.0]], C.boneIvory);
    });
  }

  const scorpLegs = [
    ['1', true, 'torso', 11, 10, 23, 12],
    ['2', false, 'torso', 12, 4, 25, 4],
    ['3', true, 'pelvis', 10, -5, 24, -6],
    ['4', false, 'pelvis', 10, -13, 22, -16],
  ];
  for (const [idx, alt, par, x0, z0, xk, zk] of scorpLegs) {
    for (const s of [-1, 1]) {
      const pre = alt ? `leg_${s < 0 ? 'L' : 'R'}_${idx}` : `leg_${s < 0 ? 'L' : 'R'}${idx}`;
      wBone(`${pre}_upper`, par, [s * x0, 13, z0], [Math.min(s * x0, s * xk) - 5, Math.max(s * x0, s * xk) + 5, 9, 21, Math.min(z0, zk) - 5, Math.max(z0, zk) + 5], (wg) => {
        wg.sweep([[s * (x0 - 2), 13, z0, 2.6, 2.6, 2.6], [s * xk, 16, zk, 2.3, 2.3, 2.3]], duneChitin);
      });
      wBone(`${pre}_lower`, `${pre}_upper`, [s * xk, 16, zk], [Math.min(s * xk, s * (xk + 4)) - 5, Math.max(s * xk, s * (xk + 4)) + 5, 0, 21, zk - 5, zk + 5], (wg) => {
        wg.sweep([[s * xk, 16, zk, 2.2, 2.2, 2.2], [s * (xk + 4), 1.5, zk, 1.2, 1.2, 1.2]], darkBronze);
      });
    }
  }

  // Overarching 4-segment barbed metasoma tail + glowing venom telson stinger (`venom_telson_stinger`)
  const tailChain = [
    ['tail_0', 'pelvis', [0, 15, -21], [0, 25, -28], 4.8, 4.2],
    ['tail_1', 'tail_0', [0, 25, -28], [0, 37, -23], 4.2, 3.8],
    ['tail_2', 'tail_1', [0, 37, -23], [0, 44, -11], 3.8, 3.4],
    ['tail_3', 'tail_2', [0, 44, -11], [0, 42, 1], 3.4, 4.4],
  ];
  for (const [tName, tPar, p0, p1, r0, r1] of tailChain) {
    wBone(tName, tPar, p0, [-10, 10, Math.min(p0[1], p1[1]) - 7, Math.max(p0[1], p1[1]) + 8, Math.min(p0[2], p1[2]) - 7, Math.max(p0[2], p1[2]) + 10], (wg) => {
      wg.sweep([[p0[0], p0[1], p0[2], r0, r0, r0], [p1[0], p1[1], p1[2], r1, r1, r1]], duneChitin);
      for (const s of [-1, 1]) {
        wg.line([[s * 3, Math.round((p0[1] + p1[1]) * 0.5), Math.round((p0[2] + p1[2]) * 0.5)], [s * 6, Math.round((p0[1] + p1[1]) * 0.5) + 3, Math.round((p0[2] + p1[2]) * 0.5) - 2]], darkBronze, 1.1);
      }
      if (tName === 'tail_3') {
        wg.ellipsoid(0, 42, 2, 4.5, 4.2, 5.0, C.venomViolet);
        wg.sweep([[0, 42, 5, 2.4, 2.4, 2.4], [0, 36, 9, 0.9, 0.9, 0.9]], C.venomLime);
      }
    });
  }

  return complete();
}

// 17. c6_mhe_mist_scythe_mantis (雾镰螳螂 — 24 nodes)
export function buildMistScytheMantis(id, ctx = {}) {
  const vs = 0.019;
  const mistJade = paint('glaze', 0x5eb88a);
  const deadBough = paint('timber', 0x594636);
  const mistVeil = paint('glaze', 0xb6ebd8);
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx);

  wBone('pelvis', 'root', [0, 19, -8], [-13, 13, 10, 29, -24, 6], (wg) => {
    wg.ellipsoid(0, 19, -9, 8.5, 7.0, 14, (x, y, z) => (y > 21 ? mistJade(x, y, z) : deadBough(x, y, z)));
  });

  wBone('tail_0', 'pelvis', [0, 20, -21], [-12, 12, 13, 28, -37, -17], (wg) => {
    wg.sweep([[0, 20, -20, 6.5, 5.5, 4.0], [0, 22, -34, 2.2, 2.0, 3.0]], mistJade);
    for (const s of [-1, 1]) {
      wg.vane([0, 23, -19], [s * 9, 25, -28], [0, 22, -35], mistVeil, mistJade, 0.95);
    }
  });

  wBone('torso', 'pelvis', [0, 21, 3], [-18, 18, 15, 45, -14, 20], (wg) => {
    // Upright elongated praying-mantis prothorax + flaring mist-wing elytra (`mist_wing_elytra`)
    wg.sweep([[0, 20, 2, 6.0, 5.5, 5.0], [0, 31, 9, 4.5, 4.5, 4.5], [0, 41, 15, 4.2, 4.2, 4.2]], deadBough);
    for (const s of [-1, 1]) {
      wg.vane([s * 3, 25, 4], [s * 15, 31, -8], [s * 4, 21, -12], mistVeil, mistJade, 0.95);
    }
  });

  wBone('head', 'torso', [0, 41, 15], [-10, 10, 35, 48, 11, 24], (wg) => {
    wg.ellipsoid(0, 42, 17, 5.5, 4.5, 3.8, mistJade);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.5, 43, 18, 2.6, 3.0, 2.6, 0x9ef048); // bulging compound eyes
    }
  });

  wBone('jaw', 'head', [0, 38, 17], [-6, 6, 33, 42, 13, 23], (wg) => {
    wg.ellipsoid(0, 37.5, 18, 3.0, 2.2, 2.2, deadBough);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 3, 44, 17], [s * 3 - 9, s * 3 + 9, 40, 56, 13, 29], (wg) => {
      wg.sweep([[s * 3, 44, 17, 1.1, 1.1, 1.1], [s * 9, 53, 25, 0.8, 0.8, 0.8]], deadBough);
    });

    // Folded serrated raptorial fore-scythes (`raptorial_fore_scythes`)
    wBone(`arm_${side}_upper`, 'torso', [s * 4, 36, 13], [Math.min(s * 4, s * 11) - 5, Math.max(s * 4, s * 11) + 5, 22, 40, 9, 28], (wg) => {
      wg.sweep([[s * 4, 36, 13, 2.8, 2.8, 2.8], [s * 10, 26, 24, 3.2, 3.2, 3.2]], mistJade);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 10, 26, 24], [s * 10 - 6, s * 10 + 6, 14, 38, 16, 36], (wg) => {
      wg.sweep([[s * 10, 26, 24, 3.0, 3.4, 3.0], [s * 9, 34, 32, 2.2, 2.8, 2.2], [s * 8, 17, 33, 1.0, 1.2, 1.0]], mistVeil);
      for (let k = 0; k < 4; k += 1) {
        wg.line([[s * 9, 24 + k * 2, 26 + k], [s * 9, 20 + k * 2, 28 + k]], C.boneIvory, 0.9);
      }
    });
  }

  const mantisLegs = [
    ['1', true, 'torso', 5, 4, 19, 6],
    ['2', false, 'pelvis', 7, -4, 21, -5],
    ['3', true, 'pelvis', 7, -13, 20, -18],
  ];
  for (const [idx, alt, par, x0, z0, xk, zk] of mantisLegs) {
    for (const s of [-1, 1]) {
      const pre = alt ? `leg_${s < 0 ? 'L' : 'R'}_${idx}` : `leg_${s < 0 ? 'L' : 'R'}${idx}`;
      const y0 = par === 'torso' ? 21 : 18;
      wBone(`${pre}_upper`, par, [s * x0, y0, z0], [Math.min(s * x0, s * xk) - 5, Math.max(s * x0, s * xk) + 5, 14, 29, Math.min(z0, zk) - 5, Math.max(z0, zk) + 5], (wg) => {
        wg.sweep([[s * (x0 - 1), y0, z0, 2.3, 2.3, 2.3], [s * xk, 23, zk, 2.0, 2.0, 2.0]], deadBough);
      });
      wBone(`${pre}_lower`, `${pre}_upper`, [s * xk, 23, zk], [Math.min(s * xk, s * (xk + 4)) - 5, Math.max(s * xk, s * (xk + 4)) + 5, 0, 27, zk - 5, zk + 5], (wg) => {
        wg.sweep([[s * xk, 23, zk, 1.9, 1.9, 1.9], [s * (xk + 4), 1.5, zk, 1.1, 1.1, 1.1]], mistJade);
      });
    }
  }

  return complete();
}

// 18. c6_mhe_silversilk_spider (银丝洞蛛 — 26 nodes)
export function buildSilversilkSpider(id, ctx = {}) {
  const vs = 0.02;
  const caveSlate = paint('scale', 0x2a2e3d);
  const silverSilk = paint('plaster', 0xdde6f2);
  const indigoBand = paint('glaze', 0x4b5985);
  const spiderAbdomen = (x, y, z) =>
    y > 23 && Math.abs(Math.abs(x) - Math.abs(z + 13) * 0.7) < 2.2 ? silverSilk(x, y, z) : caveSlate(x, y, z);
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx);

  wBone('pelvis', 'root', [0, 20, -13], [-18, 18, 8, 36, -30, 5], (wg) => {
    wg.ellipsoid(0, 21, -13, 13.5, 11.5, 15.5, spiderAbdomen);
  });

  wBone('tail_0', 'pelvis', [0, 18, -26], [-9, 9, 11, 26, -37, -22], (wg) => {
    // Glistening silversilk spinneret sac (`silversilk_spinneret_sac`)
    wg.ellipsoid(0, 18, -29, 5.5, 5.0, 5.5, silverSilk);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2, 18, -32, 1.8, 1.8, 1.8], [s * 3, 16, -35, 1.0, 1.0, 1.0]], C.frostIce);
    }
  });

  wBone('torso', 'pelvis', [0, 17, 1], [-15, 15, 9, 28, -4, 20], (wg) => {
    wg.ellipsoid(0, 17, 8, 10.5, 7.5, 10.5, caveSlate);
    wg.line([[0, 24, 2], [0, 24, 15]], silverSilk, 1.3);
  });

  wBone('head', 'torso', [0, 17, 17], [-9, 9, 11, 25, 13, 25], (wg) => {
    wg.ellipsoid(0, 17, 19, 6.5, 5.0, 4.5, indigoBand);
    // Cluster of 6 glowing cyan cavern eyes
    for (const [ex, ey] of [[-3, 19], [-1.2, 20], [1.2, 20], [3, 19], [-2.5, 17], [2.5, 17]]) {
      wg.set(Math.round(ex), ey, 23, C.thunderCyan);
    }
  });

  wBone('jaw', 'head', [0, 14, 19], [-8, 8, 6, 18, 15, 27], (wg) => {
    // Dripping venom chelicerae (`venom_chelicerae`)
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2.8, 14, 20, 2.2, 2.2, 2.2], [s * 2.2, 8, 23, 1.0, 1.0, 1.0]], C.venomViolet);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`arm_${side}_upper`, 'torso', [s * 7, 16, 16], [s * 7 - 7, s * 7 + 7, 11, 23, 12, 26], (wg) => {
      wg.sweep([[s * 6, 16, 16, 2.2, 2.2, 2.2], [s * 10, 18, 23, 2.0, 2.0, 2.0]], indigoBand);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 10, 18, 23], [s * 10 - 6, s * 10 + 6, 7, 22, 19, 31], (wg) => {
      wg.sweep([[s * 10, 18, 23, 1.9, 1.9, 1.9], [s * 8, 10, 28, 1.1, 1.1, 1.1]], silverSilk);
    });
  }

  const spiderLegs = [
    ['1', true, 'torso', 8, 13, 22, 20],
    ['2', false, 'torso', 9, 8, 25, 9],
    ['3', true, 'torso', 8, 3, 24, -1],
    ['4', false, 'pelvis', 9, -4, 22, -13],
  ];
  for (const [idx, alt, par, x0, z0, xk, zk] of spiderLegs) {
    for (const s of [-1, 1]) {
      const pre = alt ? `leg_${s < 0 ? 'L' : 'R'}_${idx}` : `leg_${s < 0 ? 'L' : 'R'}${idx}`;
      wBone(`${pre}_upper`, par, [s * x0, 17, z0], [Math.min(s * x0, s * xk) - 5, Math.max(s * x0, s * xk) + 5, 13, 37, Math.min(z0, zk) - 5, Math.max(z0, zk) + 5], (wg) => {
        wg.sweep([[s * (x0 - 2), 17, z0, 2.4, 2.4, 2.4], [s * xk, 32, zk, 2.1, 2.1, 2.1]], caveSlate);
      });
      wBone(`${pre}_lower`, `${pre}_upper`, [s * xk, 32, zk], [Math.min(s * xk, s * (xk + 6)) - 5, Math.max(s * xk, s * (xk + 6)) + 5, 0, 36, zk - 5, zk + 5], (wg) => {
        wg.sweep(
          [[s * xk, 32, zk, 2.0, 2.0, 2.0], [s * (xk + 6), 1.5, zk, 1.1, 1.1, 1.1]],
          (x, y, z) => (Math.floor(y / 6) % 2 === 0 ? indigoBand(x, y, z) : silverSilk(x, y, z))
        );
      });
    }
  }

  return complete();
}

/* ==========================================================================
 * AVIAN, BIPED, SERPENTINE-AQUATIC & SLIME-ELEMENTAL ECOLOGICAL MONSTERS
 * ========================================================================== */

// 19. c6_mhe_gale_crest_hawk (青羽岚鹰 — avian, 20 nodes, `fly`)
export function buildGaleCrestHawk(id, ctx = {}) {
  const vs = 0.021;
  const azurePlume = paint('feather', 0x247ca8);
  const stormTeal = paint('feather', 0x1b5275);
  const windSilver = paint('feather', 0xdcebf5);
  const raptorGold = paint('scale', 0xe3a832);
  const { wBone, complete } = createWorldRig(id, vs, 'avian', ctx);

  wBone('pelvis', 'root', [0, 22, -6], [-13, 13, 11, 33, -19, 7], (wg) => {
    wg.ellipsoid(0, 22, -6, 9.0, 8.5, 10.5, (x, y, z) => (y < 19 ? windSilver(x, y, z) : azurePlume(x, y, z)));
  });

  wBone('torso', 'pelvis', [0, 25, 2], [-15, 15, 14, 39, -3, 19], (wg) => {
    wg.ellipsoid(0, 27, 6, 11.0, 10.0, 11.5, (x, y, z) => (z > 10 || y < 23 ? windSilver(x, y, z) : azurePlume(x, y, z)));
    wg.ellipsoid(0, 32, 4, 9.5, 6.0, 9.5, stormTeal);
  });

  wBone('neck_0', 'torso', [0, 34, 12], [-9, 9, 29, 44, 8, 20], (wg) => {
    wg.sweep([[0, 33, 11, 6.5, 6.5, 5.5], [0, 41, 16, 5.2, 5.2, 4.5]], windSilver);
  });

  wBone('head', 'neck_0', [0, 41, 16], [-10, 10, 35, 58, 2, 32], (wg) => {
    wg.ellipsoid(0, 42, 18, 5.8, 5.2, 6.2, azurePlume);
    // Hooked golden raptor beak
    wg.sweep([[0, 41, 22, 3.2, 3.2, 3.2], [0, 39, 28, 1.8, 2.2, 2.2], [0, 36, 29, 1.0, 1.2, 1.0]], raptorGold);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5, 43, 20, 1.6, 1.8, 1.8, 0xffe047);
    }
    // Swept azure aero-crest (`azure_aero_crest`)
    wg.sweep([[0, 46, 17, 2.5, 2.5, 3.0], [0, 53, 8, 1.8, 2.2, 2.5], [0, 56, 4, 1.0, 1.0, 1.2]], C.thunderCyan);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2, 45, 16, 1.8, 1.8, 2.0], [s * 4, 51, 9, 1.0, 1.0, 1.2]], azurePlume);
    }
  });

  wBone('jaw', 'head', [0, 38, 19], [-6, 6, 33, 42, 15, 28], (wg) => {
    wg.sweep([[0, 38, 19, 2.4, 1.8, 2.5], [0, 37, 25, 1.2, 1.2, 1.5]], raptorGold);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 43, 17], [s * 5 - 8, s * 5 + 8, 39, 51, 8, 21], (wg) => {
      wg.sweep([[s * 4, 43, 17, 1.8, 1.8, 1.8], [s * 10, 48, 10, 1.0, 1.0, 1.0]], windSilver);
    });

    // Wide sweeping two-stage wind-pinion wings (`primary_wind_pinions`)
    const wRoot = [s * 9, 31, 6];
    const wElbow = [s * 28, 42, 4];
    const wTip = [s * 51, 47, -10];

    wBone(`wing_${side}_inner`, 'torso', wRoot, [Math.min(wRoot[0], wElbow[0]) - 6, Math.max(wRoot[0], wElbow[0]) + 6, 22, 48, -14, 12], (wg) => {
      wg.sweep([[wRoot[0] - s * 2, 31, 6, 3.5, 3.2, 3.5], [wElbow[0], wElbow[1], wElbow[2], 2.6, 2.4, 2.6]], stormTeal);
      wg.vane(wRoot, wElbow, [s * 20, 27, -11], azurePlume, windSilver, 1.05);
      wg.vane(wRoot, [s * 20, 27, -11], [s * 9, 25, -8], stormTeal, windSilver, 1.05);
    });

    wBone(`wing_${side}_outer`, `wing_${side}_inner`, wElbow, [Math.min(wElbow[0], wTip[0]) - 6, Math.max(wElbow[0], wTip[0]) + 6, 24, 52, -22, 10], (wg) => {
      wg.sweep([[wElbow[0], wElbow[1], wElbow[2], 2.5, 2.3, 2.5], [wTip[0], wTip[1], wTip[2], 1.3, 1.3, 1.3]], windSilver);
      wg.vane(wElbow, wTip, [s * 39, 33, -18], azurePlume, C.thunderCyan, 1.0);
      wg.vane(wElbow, [s * 39, 33, -18], [s * 26, 28, -14], stormTeal, windSilver, 1.0);
    });

    // Feathered raptor thighs & golden taloned feet
    wBone(`leg_${side}_upper`, 'pelvis', [s * 6, 17, -4], [s * 6 - 6, s * 6 + 6, 7, 22, -10, 4], (wg) => {
      wg.sweep([[s * 5, 18, -4, 3.8, 3.8, 3.8], [s * 7, 10, -2, 2.6, 2.6, 2.6]], windSilver);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 7, 10, -2], [s * 7 - 5, s * 7 + 5, 1, 14, -7, 5], (wg) => {
      wg.sweep([[s * 7, 10, -2, 2.2, 2.2, 2.2], [s * 7, 3, 0, 1.8, 1.8, 1.8]], raptorGold);
    });
    wBone(`foot_${side}`, `leg_${side}_lower`, [s * 7, 3, 0], [s * 7 - 7, s * 7 + 7, 0, 7, -7, 10], (wg) => {
      wg.ellipsoid(s * 7, 2.2, 1, 2.8, 1.8, 3.2, raptorGold);
      for (const c of [-3, 0, 3]) {
        wg.line([[s * 7 + c * 0.6, 2, 3], [s * 7 + c, 1, 8]], C.clawDark, 1.0);
      }
      wg.line([[s * 7, 2, -2], [s * 7, 1, -5]], C.clawDark, 1.0);
    });
  }

  // Broad flared rudder tail fan (`rudder_tail_fan`)
  wBone('tail_0', 'pelvis', [0, 22, -15], [-13, 13, 15, 28, -28, -11], (wg) => {
    wg.vane([0, 23, -14], [-10, 22, -25], [10, 22, -25], azurePlume, stormTeal, 1.05);
  });
  wBone('tail_1', 'tail_0', [0, 22, -24], [-19, 19, 14, 28, -40, -20], (wg) => {
    wg.vane([-9, 22, -23], [-16, 20, -37], [0, 20, -38], azurePlume, C.thunderCyan, 1.0);
    wg.vane([9, 22, -23], [16, 20, -37], [0, 20, -38], azurePlume, C.thunderCyan, 1.0);
    wg.vane([-9, 22, -23], [9, 22, -23], [0, 20, -38], stormTeal, windSilver, 1.0);
  });

  return complete();
}

// 20. c6_mhe_whitefur_snow_ape (白毛雪猿 — biped, 21 nodes, `roar`)
export function buildWhitefurSnowApe(id, ctx = {}) {
  const vs = 0.023;
  const glacierSkin = paint('scale', 0x3b4d63);
  const silverShag = paint('fur', 0xc9d7e6);
  const { wBone, complete } = createWorldRig(id, vs, 'biped', ctx);

  wBone('pelvis', 'root', [0, 25, -3], [-16, 16, 15, 36, -15, 9], (wg) => {
    wg.ellipsoid(0, 25, -3, 12.5, 8.5, 9.5, C.snowWhite);
  });

  wBone('tail_0', 'pelvis', [0, 24, -11], [-7, 7, 18, 30, -20, -7], (wg) => {
    wg.sweep([[0, 24, -10, 3.8, 3.8, 3.5], [0, 22, -17, 2.2, 2.2, 2.2]], silverShag);
  });

  wBone('torso', 'pelvis', [0, 32, -1], [-23, 23, 24, 65, -13, 18], (wg) => {
    // Barrel-chested white-furred torso with slate-blue pectoral plates & icicle shoulder-mane (`icicle_shoulder_mane`)
    wg.sweep([[0, 31, -1, 13.0, 9.5, 9.5], [0, 43, 3, 17.5, 13.5, 12.0]], C.snowWhite);
    wg.ellipsoid(0, 39, 12, 10.5, 9.0, 4.5, glacierSkin);
    for (const s of [-1, 1]) {
      for (const [dx, dz, topY] of [
        [8, 1, 61],
        [14, 3, 63],
        [11, -4, 58],
      ]) {
        wg.sweep([[s * dx, 50, dz, 3.2, 3.2, 3.2], [s * (dx + 3), topY, dz - 3, 1.1, 1.1, 1.1]], C.frostIce);
      }
    }
  });

  wBone('neck_0', 'torso', [0, 51, 5], [-12, 12, 46, 58, -3, 14], (wg) => {
    wg.ellipsoid(0, 52, 6, 9.5, 5.5, 7.5, silverShag);
  });

  wBone('head', 'neck_0', [0, 54, 8], [-13, 13, 47, 65, 0, 22], (wg) => {
    wg.ellipsoid(0, 55, 10, 8.5, 7.5, 8.0, C.snowWhite);
    wg.ellipsoid(0, 54, 15, 6.5, 5.0, 4.5, glacierSkin);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.5, 57, 17, 1.6, 1.6, 1.6, C.thunderCyan);
      wg.sweep([[s * 7, 53, 11, 3.2, 3.2, 3.0], [s * 11, 49, 13, 1.5, 1.5, 1.5]], C.snowWhite); // snowy cheek beard
    }
  });

  wBone('jaw', 'head', [0, 49, 11], [-9, 9, 41, 54, 6, 22], (wg) => {
    wg.ellipsoid(0, 48.5, 14, 5.5, 3.2, 5.0, glacierSkin);
    for (const s of [-1, 1]) {
      wg.line([[s * 3, 50, 17], [s * 3, 53, 17]], C.boneIvory, 1.1);
    }
    wg.sweep([[0, 46, 16, 2.8, 2.2, 2.2], [0, 42, 17, 1.1, 1.1, 1.1]], C.frostIce); // frost chin icicle
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 58, 9], [s * 7 - 8, s * 7 + 8, 53, 66, 3, 16], (wg) => {
      wg.sweep([[s * 7, 58, 9, 2.4, 2.4, 2.4], [s * 12, 64, 6, 1.1, 1.1, 1.1]], C.frostDeep);
    });

    // Colossal brawler arms & cyan-ice-armored knuckles (`frost_armored_knuckles`)
    wBone(`arm_${side}_upper`, 'torso', [s * 16, 45, 4], [Math.min(s * 16, s * 23) - 8, Math.max(s * 16, s * 23) + 8, 26, 52, -4, 15], (wg) => {
      wg.sweep([[s * 14, 45, 4, 6.8, 6.8, 6.8], [s * 22, 31, 7, 5.8, 5.8, 5.8]], C.snowWhite);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 22, 31, 7], [s * 22 - 9, s * 22 + 9, 11, 36, 1, 20], (wg) => {
      wg.sweep([[s * 22, 31, 7, 5.8, 5.8, 5.8], [s * 23, 15, 13, 6.4, 6.4, 6.4]], silverShag);
    });
    wBone(`hand_${side}`, `arm_${side}_lower`, [s * 23, 15, 13], [s * 23 - 10, s * 23 + 10, 2, 22, 5, 25], (wg) => {
      wg.ellipsoid(s * 23, 10, 15, 7.2, 6.5, 7.2, C.frostDeep);
      for (const kz of [11, 15, 19]) {
        wg.sweep([[s * 25, 11, kz, 2.4, 2.4, 2.4], [s * 30, 9, kz + 2, 1.1, 1.1, 1.1]], C.frostIce);
      }
    });

    // Sturdy hindlegs & planted snow-feet
    wBone(`leg_${side}_upper`, 'pelvis', [s * 9, 22, -3], [s * 9 - 8, s * 9 + 8, 9, 27, -10, 6], (wg) => {
      wg.sweep([[s * 8, 22, -3, 5.8, 5.8, 5.8], [s * 10, 12, -1, 4.8, 4.8, 4.8]], C.snowWhite);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 10, 12, -1], [s * 10 - 7, s * 10 + 7, 1, 16, -8, 6], (wg) => {
      wg.sweep([[s * 10, 12, -1, 4.6, 4.6, 4.6], [s * 10, 4, -2, 4.2, 4.2, 4.2]], silverShag);
    });
    wBone(`foot_${side}`, `leg_${side}_lower`, [s * 10, 4, -2], [s * 10 - 7, s * 10 + 7, 0, 8, -8, 9], (wg) => {
      wg.ellipsoid(s * 10, 2.5, 1, 5.2, 2.6, 6.5, glacierSkin);
      for (const c of [-2.5, 0, 2.5]) {
        wg.line([[s * 10 + c, 2, 6], [s * 10 + c, 1, 8]], C.clawDark, 1.0);
      }
    });
  }

  return complete();
}

// 21. c6_mhe_goldhorn_sandwyrm (金角沙蛟 — serpentine_aquatic, 13 nodes, `swim`)
export function buildGoldhornSandwyrm(id, ctx = {}) {
  const vs = 0.023;
  const duneScale = paint('scale', 0xc9933b);
  const bronzePlate = paint('metal', 0x7a4e1d);
  const sandBelly = paint('plaster', 0xebd7ad);
  const { wBone, complete } = createWorldRig(id, vs, 'serpentine_aquatic', ctx);

  wBone('pelvis', 'root', [0, 10, -8], [-16, 16, 1, 24, -23, 8], (wg) => {
    wg.sweep([[0, 9, -19, 8.5, 7.5, 5.0], [0, 10, -8, 10.0, 8.5, 6.0], [0, 14, 4, 10.5, 9.0, 5.0]], (x, y, z) =>
      y < 7 ? sandBelly(x, y, z) : duneScale(x, y, z)
    );
    for (let z = -17; z <= 2; z += 6) {
      wg.sweep([[0, 17, z, 2.5, 2.5, 2.5], [0, 23, z - 3, 1.1, 1.1, 1.1]], C.goldMetal);
    }
  });

  wBone('torso', 'pelvis', [0, 14, 4], [-22, 22, 6, 40, 0, 23], (wg) => {
    wg.sweep([[0, 14, 3, 10.5, 9.0, 5.0], [0, 21, 11, 11.0, 9.5, 5.5], [0, 27, 19, 9.5, 8.5, 5.0]], (x, y, z) =>
      y < 16 ? sandBelly(x, y, z) : duneScale(x, y, z)
    );
    // Lateral bronze dune-gliding hydrofoil fins + tall golden dorsal sail fin
    for (const s of [-1, 1]) {
      wg.vane([s * 9, 18, 14], [s * 20, 13, 5], [s * 8, 15, 3], bronzePlate, C.goldMetal, 1.05);
    }
    wg.vane([0, 27, 15], [0, 38, 7], [0, 21, 3], C.goldMetal, bronzePlate, 1.05);
  });

  wBone('neck_0', 'torso', [0, 27, 19], [-12, 12, 19, 39, 15, 31], (wg) => {
    wg.sweep([[0, 27, 18, 9.2, 8.2, 4.5], [0, 32, 27, 8.2, 7.5, 4.5]], duneScale);
  });

  wBone('head', 'neck_0', [0, 32, 27], [-14, 14, 24, 46, 23, 50], (wg) => {
    wg.ellipsoid(0, 33, 32, 8.5, 6.8, 7.5, bronzePlate);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.5, 35, 34, 1.8, 1.8, 2.0, C.thunderCyan);
      // Twin forward-spiraled golden drill-horns (`spiraled_gold_horns`)
      wg.sweep(
        [
          [s * 4.5, 36, 35, 3.2, 3.2, 3.2],
          [s * 5.5, 40, 42, 2.2, 2.2, 2.2],
          [s * 3.0, 43, 48, 1.0, 1.0, 1.0],
        ],
        C.goldMetal
      );
    }
  });

  wBone('jaw', 'head', [0, 28, 29], [-10, 10, 21, 33, 25, 42], (wg) => {
    wg.sweep([[0, 28, 29, 6.2, 3.2, 4.0], [0, 27, 38, 4.2, 2.4, 3.5]], sandBelly);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 32, 30], [Math.min(s * 7, s * 21) - 4, Math.max(s * 7, s * 21) + 4, 24, 39, 19, 35], (wg) => {
      // Sweeping bronze sand-plow cheek fins (`sand_plow_cheek_fins`)
      wg.vane([s * 7, 33, 32], [s * 20, 29, 22], [s * 7, 29, 24], C.goldMetal, bronzePlate, 1.05);
    });
  }

  const wyrmTail = [
    ['tail_0', 'pelvis', [0, 9, -19], [0, 11, -30], 8.0, 6.6],
    ['tail_1', 'tail_0', [0, 11, -30], [0, 15, -40], 6.6, 5.2],
    ['tail_2', 'tail_1', [0, 15, -40], [0, 20, -49], 5.2, 4.0],
    ['tail_3', 'tail_2', [0, 20, -49], [0, 24, -57], 4.0, 2.6],
  ];
  for (const [tName, tPar, p0, p1, r0, r1] of wyrmTail) {
    wBone(tName, tPar, p0, [-18, 18, Math.min(p0[1], p1[1]) - 8, Math.max(p0[1], p1[1]) + 14, p1[2] - 8, p0[2] + 5], (wg) => {
      wg.sweep([[p0[0], p0[1], p0[2] + 1, r0, r0 * 0.9, 3.5], [p1[0], p1[1], p1[2], r1, r1 * 0.9, 3.5]], duneScale);
      if (tName === 'tail_3') {
        wg.vane([0, 21, -48], [-15, 25, -60], [0, 25, -59], C.goldMetal, bronzePlate, 1.0);
        wg.vane([0, 21, -48], [15, 25, -60], [0, 25, -59], C.goldMetal, bronzePlate, 1.0);
        wg.vane([0, 22, -49], [0, 34, -59], [0, 24, -58], C.goldMetal, duneScale, 1.0);
      }
    });
  }

  return complete();
}

// 22. c6_mhe_abyss_lantern_shark (深海灯鲛 — serpentine_aquatic, 13 nodes, `swim`)
export function buildAbyssLanternShark(id, ctx = {}) {
  const vs = 0.023;
  const abyssHide = paint('scale', 0x1c2840);
  const trenchBelly = paint('plaster', 0x8fa6bd);
  const deepIndigo = paint('glaze', 0x2c3f6e);
  const sharkShade = (x, y, z) => {
    if (Math.abs(y - 19) <= 1 && Math.abs(z) % 6 <= 1) return C.thunderCyan(x, y, z);
    return y < 12 ? trenchBelly(x, y, z) : abyssHide(x, y, z);
  };
  const { wBone, complete } = createWorldRig(id, vs, 'serpentine_aquatic', ctx);

  wBone('pelvis', 'root', [0, 17, -10], [-14, 14, 2, 30, -25, 6], (wg) => {
    wg.ellipsoid(0, 17, -10, 9.5, 9.0, 12.5, sharkShade);
    for (const s of [-1, 1]) {
      wg.vane([s * 6, 10, -8], [s * 12, 3, -15], [s * 5, 10, -16], deepIndigo, C.thunderCyan, 0.95);
    }
  });

  wBone('torso', 'pelvis', [0, 18, 2], [-17, 17, 4, 47, -3, 21], (wg) => {
    wg.ellipsoid(0, 19, 7, 12.5, 11.0, 13.5, sharkShade);
    // Towering serrated dorsal fin (`serrated_dorsal_fin`)
    wg.vane([0, 28, 12], [0, 45, -1], [0, 27, -3], abyssHide, C.thunderCyan, 1.1);
    for (const yNotch of [33, 38, 42]) {
      wg.sweep([[0, yNotch, 0, 1.8, 1.8, 1.8], [0, yNotch + 2, -4, 0.9, 0.9, 0.9]], C.frostIce);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'torso', [s * 11, 14, 9], [Math.min(s * 11, s * 28) - 4, Math.max(s * 11, s * 28) + 4, 1, 20, -4, 15], (wg) => {
      // Sweeping abyssal pectoral hydro-fins touching y=2
      wg.vane([s * 10, 15, 12], [s * 27, 3, -1], [s * 10, 12, 0], abyssHide, C.thunderCyan, 1.05);
    });
  }

  wBone('neck_0', 'torso', [0, 19, 18], [-14, 14, 9, 31, 14, 26], (wg) => {
    wg.ellipsoid(0, 19, 20, 11.0, 9.5, 5.0, sharkShade);
    for (const gz of [18, 20, 22]) {
      for (const s of [-1, 1]) wg.line([[s * 10, 16, gz], [s * 10, 22, gz]], C.thunderCyan, 0.9);
    }
  });

  wBone('head', 'neck_0', [0, 20, 23], [-14, 14, 13, 45, 19, 48], (wg) => {
    wg.sweep([[0, 21, 22, 10.2, 8.2, 5.0], [0, 21, 34, 6.2, 4.8, 4.5]], abyssHide);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 7.5, 23, 28, 1.8, 1.8, 2.0, C.thunderCyan);
      for (let tz = 26; tz <= 34; tz += 3) {
        wg.line([[s * 4.5, 17, tz], [s * 4.2, 14, tz]], C.boneIvory, 0.95);
      }
    }
    // Overarching dermal illicium stalk + radiant bioluminescent esca lure (`bioluminescent_esca_lure`)
    wg.sweep(
      [
        [0, 26, 26, 2.4, 2.4, 2.4],
        [0, 39, 33, 1.7, 1.7, 1.7],
        [0, 42, 41, 1.4, 1.4, 1.4],
        [0, 35, 44, 1.3, 1.3, 1.3],
      ],
      deepIndigo
    );
    wg.ellipsoid(0, 33, 44, 3.8, 4.2, 3.8, C.thunderCyan);
    wg.ellipsoid(0, 33, 45, 2.2, 2.4, 2.2, C.magmaGold);
  });

  wBone('jaw', 'head', [0, 14, 23], [-11, 11, 7, 20, 19, 38], (wg) => {
    wg.sweep([[0, 14, 23, 7.8, 3.2, 4.0], [0, 13, 33, 4.8, 2.4, 3.5]], trenchBelly);
    for (const s of [-1, 1]) {
      for (let tz = 25; tz <= 33; tz += 3) {
        wg.line([[s * 4.0, 15, tz], [s * 3.8, 18, tz + 1]], C.boneIvory, 1.0);
      }
    }
  });

  const sharkTail = [
    ['tail_0', 'pelvis', [0, 17, -21], [0, 17, -31], 7.8, 6.2],
    ['tail_1', 'tail_0', [0, 17, -31], [0, 18, -40], 6.2, 4.6],
    ['tail_2', 'tail_1', [0, 18, -40], [0, 19, -48], 4.6, 3.2],
    ['tail_3', 'tail_2', [0, 19, -48], [0, 20, -54], 3.2, 2.2],
  ];
  for (const [tName, tPar, p0, p1, r0, r1] of sharkTail) {
    wBone(tName, tPar, p0, [-10, 10, 3, 43, p1[2] - 12, p0[2] + 5], (wg) => {
      wg.sweep([[p0[0], p0[1], p0[2] + 1, r0, r0, 3.5], [p1[0], p1[1], p1[2], r1, r1, 3.5]], sharkShade);
      if (tName === 'tail_3') {
        wg.vane([0, 20, -48], [0, 41, -63], [0, 20, -56], abyssHide, C.thunderCyan, 1.05);
        wg.vane([0, 19, -48], [0, 5, -60], [0, 20, -56], deepIndigo, C.thunderCyan, 1.05);
      }
    });
  }

  return complete();
}

// 23. c6_mhe_sandstone_boa (砂岩土蟒 — serpentine_aquatic, 13 nodes, `swim`)
export function buildSandstoneBoa(id, ctx = {}) {
  const vs = 0.02;
  const sandstoneScale = paint('scale', 0xc49452);
  const canyonDiamond = paint('ashlar', 0x5c3e24);
  const rattleBone = paint('plaster', 0xded0ae);
  const boaPattern = (x, y, z) =>
    (Math.abs(Math.floor(x / 4)) + Math.abs(Math.floor((y + z) / 5))) % 3 === 0 ? canyonDiamond(x, y, z) : sandstoneScale(x, y, z);
  const { wBone, complete } = createWorldRig(id, vs, 'serpentine_aquatic', ctx);

  // Heavy grounded S-coil loop (`pelvis`) anchoring the raised canyon-viper strike column
  wBone('pelvis', 'root', [0, 7, -4], [-20, 20, 0, 16, -22, 14], (wg) => {
    wg.sweep(
      [
        [5, 6, -16, 6.2, 5.2, 5.2],
        [13, 6, -6, 6.8, 5.5, 5.5],
        [4, 6, 5, 7.2, 5.8, 5.8],
        [-11, 7, 2, 7.2, 5.8, 5.8],
        [-4, 10, 9, 7.0, 6.0, 5.8],
      ],
      boaPattern
    );
  });

  wBone('torso', 'pelvis', [-3, 10, 9], [-13, 13, 6, 35, 3, 20], (wg) => {
    wg.sweep(
      [
        [-3, 10, 9, 6.8, 6.0, 5.8],
        [0, 21, 13, 6.2, 5.8, 5.5],
        [0, 31, 15, 5.8, 5.5, 5.2],
      ],
      (x, y, z) => (z > 16 ? rattleBone(x, y, z) : boaPattern(x, y, z))
    );
  });

  wBone('neck_0', 'torso', [0, 31, 15], [-10, 10, 27, 45, 9, 22], (wg) => {
    wg.sweep([[0, 31, 15, 5.6, 5.4, 5.0], [0, 41, 17, 5.2, 5.0, 4.8]], boaPattern);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'neck_0', [s * 5, 36, 16], [Math.min(s * 5, s * 19) - 4, Math.max(s * 5, s * 19) + 4, 24, 46, 9, 21], (wg) => {
      // Wide plated sandstone cobra-hood plates (`sandstone_hood_plates`)
      wg.vane([s * 4, 43, 17], [s * 18, 36, 13], [s * 4, 27, 15], sandstoneScale, canyonDiamond, 1.15);
    });
  }

  wBone('head', 'neck_0', [0, 41, 17], [-11, 11, 36, 48, 13, 32], (wg) => {
    wg.ellipsoid(0, 42, 21, 6.8, 4.5, 6.5, canyonDiamond);
    wg.sweep([[0, 42, 23, 5.5, 3.8, 4.0], [0, 41, 29, 3.8, 2.8, 3.0]], sandstoneScale);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 43, 23, 1.6, 1.6, 1.8, C.magmaGold);
    }
  });

  wBone('jaw', 'head', [0, 38, 19], [-8, 8, 31, 42, 15, 31], (wg) => {
    wg.sweep([[0, 38, 19, 4.8, 2.4, 3.5], [0, 37, 27, 3.2, 1.8, 2.8]], rattleBone);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2.8, 40, 26, 1.3, 1.3, 1.3], [s * 2.8, 35, 27, 0.8, 0.8, 0.8]], C.boneIvory);
    }
  });

  // Raised canyon rattle-tail chain (`rattle_tail_ridge`)
  const boaTail = [
    ['tail_0', 'pelvis', [5, 6, -16], [-4, 8, -26], 5.6, 4.6],
    ['tail_1', 'tail_0', [-4, 8, -26], [0, 15, -33], 4.6, 3.8],
    ['tail_2', 'tail_1', [0, 15, -33], [0, 25, -36], 3.8, 3.2],
    ['tail_3', 'tail_2', [0, 25, -36], [0, 37, -36], 3.5, 2.4],
  ];
  for (const [tName, tPar, p0, p1, r0, r1] of boaTail) {
    wBone(tName, tPar, p0, [-12, 12, Math.min(p0[1], p1[1]) - 6, Math.max(p0[1], p1[1]) + 6, Math.min(p0[2], p1[2]) - 6, Math.max(p0[2], p1[2]) + 6], (wg) => {
      if (tName === 'tail_3') {
        for (let k = 0; k < 5; k += 1) {
          wg.ellipsoid(0, 26 + k * 2.6, -36, 3.6 - k * 0.35, 1.7, 3.6 - k * 0.35, k % 2 === 0 ? rattleBone : canyonDiamond);
        }
      } else {
        wg.sweep([[p0[0], p0[1], p0[2], r0, r0 * 0.9, r0], [p1[0], p1[1], p1[2], r1, r1 * 0.9, r1]], boaPattern);
      }
    });
  }

  return complete();
}

// 24. c6_mhe_gloomglow_medusa (幽荧浮母 — slime_elemental, 13 nodes, `pulse`)
export function buildGloomglowMedusa(id, ctx = {}) {
  const vs = 0.015;
  const bellViolet = paint('glaze', 0x5c2d91);
  const bellIndigo = paint('glaze', 0x2c2359);
  const oralMagenta = paint('glaze', 0xb844a8);
  const { wBone, complete } = createWorldRig(id, vs, 'slime_elemental', ctx);

  wBone('body', 'root', [0, 36, 0], [-24, 24, 23, 53, -24, 24], (wg) => {
    // Vaulted bioluminescent cavern umbrella bell ribbed with 8 glowing cyan-gold meridians
    wg.ellipsoid(0, 36, 0, 20.0, 13.0, 20.0, (x, y, z) => {
      if (y < 28) return oralMagenta(x, y, z);
      const ang = Math.atan2(z, x);
      const rib = Math.abs(Math.sin(ang * 4)) > 0.92;
      if (rib && y > 29) return C.thunderCyan(x, y, z);
      return y > 41 ? bellViolet(x, y, z) : bellIndigo(x, y, z);
    });
    wg.ellipsoid(0, 48, 0, 8.0, 3.0, 8.0, C.thunderCyan);
  });

  wBone('head', 'body', [0, 33, 0], [-11, 11, 22, 41, -11, 11], (wg) => {
    // Radiant suspended central mana nucleus (`central_mana_nucleus`)
    wg.ellipsoid(0, 31, 0, 7.5, 6.5, 7.5, C.thunderCyan);
    wg.ellipsoid(0, 31, 0, 4.5, 8.0, 4.5, C.magmaGold);
  });

  // Central ruffled paralytic oral arms (`paralytic_oral_arms`)
  wBone('tail_0', 'head', [0, 25, 0], [-11, 11, 10, 29, -11, 11], (wg) => {
    for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      wg.sweep([[ox * 0.6, 26, oz * 0.6, 2.8, 2.8, 2.8], [ox * 1.3, 13, oz * 1.3, 2.4, 2.4, 2.4]], oralMagenta);
    }
  });

  wBone('tail_1', 'tail_0', [0, 13, 0], [-12, 12, 0, 17, -12, 12], (wg) => {
    wg.ellipsoid(0, 13, 0, 6.5, 2.2, 6.5, oralMagenta);
    for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      wg.sweep([[ox * 1.2, 13, oz * 1.2, 2.3, 2.3, 2.3], [ox * 0.8, 1.5, oz * 0.8, 1.2, 1.2, 1.2]], C.venomViolet);
    }
  });

  // 4 articulated marginal stinging tentacle pairs (`arm_{FL,FR,BL,BR}_{upper,lower}`)
  const quads = [
    ['FL', -1, 1],
    ['FR', 1, 1],
    ['BL', -1, -1],
    ['BR', 1, -1],
  ];
  for (const [tag, sx, sz] of quads) {
    const p0 = [sx * 12, 28, sz * 12];
    const pk = [sx * 17, 16, sz * 17];
    const pf = [sx * 15, 3, sz * 15];
    wBone(`arm_${tag}_upper`, 'body', p0, [Math.min(p0[0], pk[0]) - 5, Math.max(p0[0], pk[0]) + 5, 12, 33, Math.min(p0[2], pk[2]) - 5, Math.max(p0[2], pk[2]) + 5], (wg) => {
      wg.sweep([[sx * 11, 29, sz * 11, 2.6, 2.6, 2.6], [pk[0], pk[1], pk[2], 2.0, 2.0, 2.0]], bellViolet);
      wg.ellipsoid(sx * 15, 21, sz * 15, 2.4, 2.0, 2.4, C.thunderCyan);
    });
    wBone(`arm_${tag}_lower`, `arm_${tag}_upper`, pk, [Math.min(pk[0], pf[0]) - 5, Math.max(pk[0], pf[0]) + 5, 0, 20, Math.min(pk[2], pf[2]) - 5, Math.max(pk[2], pf[2]) + 5], (wg) => {
      wg.sweep([[pk[0], pk[1], pk[2], 1.9, 1.9, 1.9], [pf[0], pf[1], pf[2], 1.1, 1.1, 1.1]], oralMagenta);
      wg.ellipsoid(sx * 16, 9, sz * 16, 2.0, 1.8, 2.0, C.thunderCyan);
    });
  }

  return complete();
}

/* ==========================================================================
 * EXACT MEASURED LOD0 SPANS & PART 2 UPGRADE ADAPTER (24 / 24 MONSTERS)
 * ========================================================================== */

export const PART2_MH_MONSTER_V3_SPECS = Object.freeze({
  c6_mhe_cragback_lizard: { vs: 0.022, span: [41, 41, 127], build: buildCragbackLizard },
  c6_mhe_frosthorn_stag: { vs: 0.018, span: [45, 81, 97], build: buildFrosthornStag },
  c6_mhe_redscale_wyvern: { vs: 0.024, span: [119, 61, 133], build: buildRedscaleWyvern },
  c6_mhe_mire_king_crab: { vs: 0.022, span: [71, 42, 63], build: buildMireKingCrab },
  c6_mhe_prism_beetle: { vs: 0.016, span: [63, 38, 69], build: buildPrismBeetle },
  c6_mhe_shadow_strigibear: { vs: 0.022, span: [43, 56, 101], build: buildShadowStrigibear },
  c6_mhe_thunder_mane_lion: { vs: 0.021, span: [43, 57, 128], build: buildThunderManeLion },
  c6_mhe_magmacore_tortoise: { vs: 0.024, span: [51, 54, 105], build: buildMagmacoreTortoise },
  c6_mhe_thorn_sand_scorpion: { vs: 0.021, span: [61, 47, 71], build: buildThornSandScorpion },
  c6_mhe_mist_scythe_mantis: { vs: 0.019, span: [53, 53, 72], build: buildMistScytheMantis },
  c6_mhe_gale_crest_hawk: { vs: 0.021, span: [105, 58, 70], build: buildGaleCrestHawk },
  c6_mhe_obsidian_boar: { vs: 0.021, span: [31, 56, 110], build: buildObsidianBoar },
  c6_mhe_silversilk_spider: { vs: 0.02, span: [63, 34, 66], build: buildSilversilkSpider },
  c6_mhe_mossback_bear: { vs: 0.023, span: [43, 53, 99], build: buildMossbackBear },
  c6_mhe_venomcrest_salamander: { vs: 0.02, span: [55, 41, 128], build: buildVenomcrestSalamander },
  c6_mhe_goldhorn_sandwyrm: { vs: 0.023, span: [43, 43, 111], build: buildGoldhornSandwyrm },
  c6_mhe_abyss_lantern_shark: { vs: 0.023, span: [57, 45, 112], build: buildAbyssLanternShark },
  c6_mhe_whitefur_snow_ape: { vs: 0.023, span: [63, 66, 42], build: buildWhitefurSnowApe },
  c6_mhe_ironscale_pangolin: { vs: 0.02, span: [31, 37, 126], build: buildIronscalePangolin },
  c6_mhe_gloomglow_medusa: { vs: 0.015, span: [41, 51, 41], build: buildGloomglowMedusa },
  c6_mhe_redhorn_aurochs: { vs: 0.023, span: [51, 55, 116], build: buildRedhornAurochs },
  c6_mhe_greywing_stonebeast: { vs: 0.023, span: [117, 60, 123], build: buildGreywingStonebeast },
  c6_mhe_sandstone_boa: { vs: 0.02, span: [39, 46, 72], build: buildSandstoneBoa },
  c6_mhe_jadescale_waterbeast: { vs: 0.021, span: [39, 43, 127], build: buildJadescaleWaterbeast },
});

export function upgradeMhEcologyPart2Entry(entry) {
  const spec = PART2_MH_MONSTER_V3_SPECS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
