/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 09 Carbon-09: Part 2/2 V3 Mastercraft builders (remaining 18 ranch
 * companion pets & honeybee cluster) completing `pack_c8_ranch_livestock_pets_and_coops` 36/36 V3 coverage.
 */

import {
  paint,
  strand,
  lathe,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';

// ============================================================================
// SHARED ANATOMICAL RIG BUILDERS (Quadruped / Winged Glider / Avian)
// ============================================================================

function buildCompanionQuadruped(id, ctx, cfg) {
  const {
    archetype = 'quadruped',
    vs,
    hipY,
    hipZ,
    pelvisOffsetY = 0,
    torsoOffsetY = 0,
    pelvisR,
    torsoR,
    torsoLen,
    legX,
    upperLen,
    lowerLen,
    upperR,
    lowerR,
    pawR,
    bend = 3,
    splayX = 0,
    neckDY,
    neckDZ,
    neckR,
    headR,
    headLen,
    snoutR,
    jawDrop,
    earX,
    earY,
    earZ,
    tailSegs,
    coatFn,
    pawPaint,
    wingCfg = null,
    sculptPelvisExtra,
    sculptTorsoExtra,
    sculptNeckExtra,
    sculptHeadExtra,
    sculptJaw,
    sculptEar,
    sculptPawExtra,
    solve,
  } = cfg;

  const { bone, complete } = rig(id, vs, archetype, ctx, solve ? { solve } : {});
  bone('root', null, [0, 0, 0]);

  const [rxP, ryP, rzP] = pelvisR;
  const pY = hipY + pelvisOffsetY;

  // 1. Pelvis
  bone(
    'pelvis',
    'root',
    [0, pY, -hipZ],
    [rxP * 2 + 14, ryP * 2 + 20, rzP * 2 + 14],
    [rxP + 7, ryP + 10, rzP + 7],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z, rxP, ryP, rzP, coatFn);
      sculptPelvisExtra?.(g, x, y, z);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 2. Torso (origin placed 3 cells inside front of pelvis)
  const [rxT, ryT, rzT] = torsoR;
  const torsoOriginZ = -hipZ + rzP - 3;
  const tY = hipY + torsoOffsetY;
  bone(
    'torso',
    'pelvis',
    [0, pY, torsoOriginZ],
    [rxT * 2 + 18, ryT * 2 + Math.abs(torsoOffsetY - pelvisOffsetY) + 24, torsoLen + rzT * 2 + 16],
    [rxT + 9, ryT + 10, 6],
    (g, x, y, z) => {
      const dy = tY - pY;
      strand(g, [[x, y, z], [x, y + dy, z + torsoLen]], coatFn, Math.max(2, Math.min(rxT, ryT) - 1));
      g.ellipsoid(x, y + dy, z + Math.round(torsoLen * 0.55), rxT, ryT, rzT, coatFn);
      sculptTorsoExtra?.(g, x, y + dy, z, torsoLen);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 3. Neck (`neck_0`, origin inside front chest of torso)
  const neckOriginY = tY + Math.round(ryT * 0.25);
  const neckOriginZ = torsoOriginZ + Math.round(torsoLen * 0.55) + rzT - 3;
  bone(
    'neck_0',
    'torso',
    [0, neckOriginY, neckOriginZ],
    [neckR * 2 + 16, Math.abs(neckDY) + neckR * 2 + 18, Math.abs(neckDZ) + neckR * 2 + 16],
    [neckR + 8, neckR + 7, neckR + 5],
    (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y + neckDY, z + neckDZ]], coatFn, neckR);
      sculptNeckExtra?.(g, x, y, z, neckDY, neckDZ);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 4. Head (origin at exact endpoint of neck_0)
  const headOriginY = neckOriginY + neckDY;
  const headOriginZ = neckOriginZ + neckDZ;
  bone(
    'head',
    'neck_0',
    [0, headOriginY, headOriginZ],
    [headR * 2 + 28, headR * 2 + 30, headLen + snoutR * 2 + 22],
    [headR + 14, headR + 11, 8],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z + Math.round(headLen * 0.35), headR, headR, Math.round(headLen * 0.55), coatFn);
      strand(g, [[x, y, z], [x, y - 1, z + headLen]], coatFn, snoutR);
      sculptHeadExtra?.(g, x, y, z, headLen);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 5. Jaw
  bone(
    'jaw',
    'head',
    [0, headOriginY - jawDrop, headOriginZ + 2],
    [snoutR * 2 + 14, 22, headLen + 16],
    [snoutR + 7, 11, 4],
    (g, x, y, z) => {
      sculptJaw(g, x, y, z, headLen);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  // 6. Ears (`ear_L`, `ear_R`), 4 Articulated Legs + Paws, and Optional Gliding Membranes (`wing_L/R_inner/outer`)
  const frontHipZ = torsoOriginZ + Math.round(torsoLen * 0.72);
  const backHipZ = -hipZ - Math.round(rzP * 0.2);

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone(
      `ear_${side}`,
      'head',
      [s * earX, headOriginY + earY, headOriginZ + earZ],
      [28, 34, 26],
      [14, 8, 13],
      (g, x, y, z) => {
        sculptEar(g, x, y, z, s, side);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    for (const front of [true, false]) {
      const legKey = `leg_${front ? 'F' : 'B'}${side}`;
      const hz = front ? frontHipZ : backHipZ;
      const hx = s * legX;
      const kneeDZ = front ? -bend : bend;
      const legTopY = (front ? tY : pY) - 2;
      const outX = s * splayX;

      bone(
        `${legKey}_upper`,
        front ? 'torso' : 'pelvis',
        [hx, legTopY, hz],
        [upperR * 2 + Math.abs(outX) * 2 + 12, upperLen + upperR * 2 + 12, Math.abs(kneeDZ) * 2 + upperR * 2 + 12],
        [upperR + Math.abs(outX) + 6, upperLen + upperR + 5, Math.abs(kneeDZ) + upperR + 6],
        (g, x, y, z) => {
          strand(g, [[x, y, z], [x + outX, y - upperLen, z + kneeDZ]], coatFn, upperR);
          g.ellipsoid(x, y - 1, z, upperR + 1, upperR + 1, upperR + 1, coatFn);
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );

      const kneeX = hx + outX;
      const kneeY = legTopY - upperLen;
      const kneeZ = hz + kneeDZ;
      bone(
        `${legKey}_lower`,
        `${legKey}_upper`,
        [kneeX, kneeY, kneeZ],
        [lowerR * 2 + 12, lowerLen + lowerR * 2 + 12, Math.abs(kneeDZ) * 2 + lowerR * 2 + 12],
        [lowerR + 6, lowerLen + lowerR + 5, Math.abs(kneeDZ) + lowerR + 6],
        (g, x, y, z) => {
          strand(g, [[x, y, z], [x, y - lowerLen, z - kneeDZ]], coatFn, lowerR);
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );

      const ankleY = kneeY - lowerLen;
      bone(
        `paw_${front ? 'F' : 'B'}${side}`,
        `${legKey}_lower`,
        [kneeX, ankleY, hz],
        [pawR * 2 + 14, Math.max(8, ankleY + pawR + 8), pawR * 2 + 16],
        [pawR + 7, Math.max(3, ankleY + 2), pawR + 5],
        (g, x, y, z) => {
          strand(g, [[x, y, z], [x, 2, z + 1]], pawPaint, pawR);
          g.ellipsoid(x, 2, z + 2, pawR + 1, 2, pawR + 2, pawPaint);
          sculptPawExtra?.(g, x, 2, z + 2, s, front);
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );
    }

    if (wingCfg) {
      const { innerSpan, outerSpan, chordZ, innerPaint, outerPaint, trimPaint } = wingCfg;
      const wOriginX = s * (rxT - 2);
      const wOriginY = tY + 1;
      const wOriginZ = torsoOriginZ + Math.round(torsoLen * 0.5);

      bone(
        `wing_${side}_inner`,
        'torso',
        [wOriginX, wOriginY, wOriginZ],
        [innerSpan * 2 + 14, 18, chordZ + 14],
        [innerSpan + 7, 9, Math.round(chordZ * 0.5) + 7],
        (g, x, y, z) => {
          const halfC = Math.round(chordZ * 0.5);
          for (let i = 0; i <= innerSpan; i += 1) {
            const lift = Math.round(2 * Math.sin((i / innerSpan) * Math.PI));
            g.box(x + s * i, y + lift - 1, z - halfC, x + s * i, y + lift + 1, z + halfC, innerPaint);
          }
          strand(g, [[x, y, z + halfC], [x + s * innerSpan, y + 1, z + halfC - 1]], trimPaint, 2);
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );

      bone(
        `wing_${side}_outer`,
        `wing_${side}_inner`,
        [wOriginX + s * innerSpan, wOriginY + 1, wOriginZ],
        [outerSpan * 2 + 14, 18, chordZ + 14],
        [outerSpan + 7, 9, Math.round(chordZ * 0.5) + 7],
        (g, x, y, z) => {
          const halfC = Math.round(chordZ * 0.45);
          for (let i = 0; i <= outerSpan; i += 1) {
            const taper = Math.max(2, Math.round(halfC * (1 - (i / outerSpan) * 0.55)));
            const drop = Math.round((i / outerSpan) * 2);
            g.box(x + s * i, y - drop - 1, z - taper, x + s * i, y - drop + 1, z + taper, outerPaint);
          }
          strand(g, [[x, y, z + halfC], [x + s * outerSpan, y - 2, z + 2]], trimPaint, 2);
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );
    }
  }

  // 7. Three-Segment Articulated Tail (`tail_0`, `tail_1`, `tail_2`)
  let tx = 0;
  let ty = pY + Math.round(ryP * 0.2);
  let tz = -hipZ - rzP + 2;
  for (let j = 0; j < 3; j += 1) {
    const [dx, dy, dz, tr, segPaint] = tailSegs[j];
    bone(
      `tail_${j}`,
      j === 0 ? 'pelvis' : `tail_${j - 1}`,
      [tx, ty, tz],
      [Math.abs(dx) * 2 + tr * 2 + 12, Math.abs(dy) * 2 + tr * 2 + 12, Math.abs(dz) * 2 + tr * 2 + 12],
      [Math.abs(dx) + tr + 6, Math.abs(dy) + tr + 6, Math.abs(dz) + tr + 6],
      (g, x, y, z) => {
        strand(g, [[x, y, z], [x + dx, y + dy, z + dz]], segPaint || coatFn, tr);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );
    tx += dx;
    ty += dy;
    tz += dz;
  }

  return complete();
}

function buildCompanionAvian(id, ctx, cfg) {
  const {
    vs,
    bodyY,
    bodyR,
    frontLen,
    neckDY,
    neckDZ,
    neckR,
    headR,
    billLen,
    billR,
    legX,
    thighLen,
    wingSpanX,
    wingBackZ,
    tailDY,
    tailDZ,
    bodyPaint,
    breastPaint,
    neckPaint,
    headPaint,
    billPaint,
    legPaint,
    wingInnerPaint,
    wingOuterPaint,
    tailPaint,
    sculptTorsoExtra,
    sculptHeadExtra,
    sculptJawExtra,
    sculptWingInnerExtra,
    sculptWingOuterExtra,
    sculptLegLowerExtra,
    sculptTailExtra,
  } = cfg;

  const { bone, complete } = rig(id, vs, 'avian', ctx);
  bone('root', null, [0, 0, 0]);

  const [rxB, ryB, rzB] = bodyR;

  bone(
    'pelvis',
    'root',
    [0, bodyY, -4],
    [rxB * 2 + 12, ryB * 2 + 12, rzB * 2 + 12],
    [rxB + 6, ryB + 6, rzB + 6],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z, rxB, ryB, rzB, bodyPaint);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  const torsoZ = -4 + rzB - 4;
  bone(
    'torso',
    'pelvis',
    [0, bodyY + 1, torsoZ],
    [rxB * 2 + 14, ryB * 2 + 14, frontLen + rzB * 2 + 12],
    [rxB + 7, ryB + 7, 6],
    (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y + 1, z + frontLen]], breastPaint || bodyPaint, Math.max(2, Math.min(rxB, ryB) - 1));
      g.ellipsoid(x, y, z + Math.round(frontLen * 0.6), rxB, ryB, Math.round(rzB * 0.85), breastPaint || bodyPaint);
      sculptTorsoExtra?.(g, x, y, z, frontLen);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  const neckZ = torsoZ + frontLen;
  const neckY = bodyY + 3;
  bone(
    'neck_0',
    'torso',
    [0, neckY, neckZ],
    [neckR * 2 + 14, Math.abs(neckDY) + neckR * 2 + 14, Math.abs(neckDZ) + neckR * 2 + 14],
    [neckR + 7, neckR + 6, neckR + 6],
    (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y + neckDY, z + neckDZ]], neckPaint, neckR);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  const headY = neckY + neckDY;
  const headZ = neckZ + neckDZ;
  bone(
    'head',
    'neck_0',
    [0, headY, headZ],
    [headR * 2 + 18, headR * 2 + 28, headR * 2 + billLen + 18],
    [headR + 9, headR + 8, headR + 5],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z + 1, headR, headR, headR + 1, headPaint);
      strand(g, [[x, y - 1, z + headR], [x, y - 2, z + headR + billLen]], billPaint, billR);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * (headR - 1), y + 1, z + 2, 1, 2, 2, 0x161414);
        g.set(x + s * headR, y + 2, z + 3, 0xffffff);
      }
      sculptHeadExtra?.(g, x, y, z, headR, billLen);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  bone(
    'jaw',
    'head',
    [0, headY - 2, headZ + headR - 1],
    [billR * 2 + 12, 18, billLen + 14],
    [billR + 6, 10, 4],
    (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y - 1, z + Math.max(3, billLen - 1)]], billPaint, Math.max(2, billR));
      sculptJawExtra?.(g, x, y, z);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const wx = s * (rxB - 2);
    const wy = bodyY + 3;
    const wz = torsoZ + Math.round(frontLen * 0.45);

    bone(
      `wing_${side}_inner`,
      'torso',
      [wx, wy, wz],
      [wingSpanX * 2 + 18, 24, wingBackZ + 20],
      [wingSpanX + 9, 12, wingBackZ + 9],
      (g, x, y, z) => {
        const tipX = x + s * wingSpanX;
        strand(g, [[x, y, z], [tipX, y, z - Math.round(wingBackZ * 0.45)]], wingInnerPaint, 3);
        for (let k = 0; k <= wingBackZ; k += 2) {
          strand(
            g,
            [[x, y - 1, z - k], [x + s * Math.max(2, wingSpanX - Math.floor(k / 4)), y - 2, z - k]],
            wingInnerPaint,
            2
          );
        }
        sculptWingInnerExtra?.(g, x, y, z, s, wingSpanX, wingBackZ);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    bone(
      `wing_${side}_outer`,
      `wing_${side}_inner`,
      [wx + s * wingSpanX, wy, wz - Math.round(wingBackZ * 0.45)],
      [24, 24, wingBackZ + 20],
      [12, 12, 8],
      (g, x, y, z) => {
        for (let f = 0; f < 3; f += 1) {
          strand(
            g,
            [[x, y - f, z], [x + s * 4, y - 1 - f * 2, z - wingBackZ + f * 2]],
            wingOuterPaint,
            2
          );
        }
        sculptWingOuterExtra?.(g, x, y, z, s, wingBackZ);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const lx = s * legX;
    const hipLegY = bodyY - ryB + 3;
    bone(
      `leg_${side}_upper`,
      'pelvis',
      [lx, hipLegY, -2],
      [16, thighLen + 12, 16],
      [8, thighLen + 5, 8],
      (g, x, y, z) => {
        strand(g, [[x, y, z], [x, y - thighLen, z - 1]], bodyPaint, 2);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const kneeY = hipLegY - thighLen;
    bone(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, kneeY, -3],
      [18, Math.max(10, kneeY + 8), 24],
      [9, Math.max(4, kneeY + 2), 9],
      (g, x, y, z) => {
        strand(g, [[x, y, z], [x, 2, z + 2]], legPaint, 2);
        for (const td of [-2, 0, 2]) {
          strand(g, [[x, 1, z + 2], [x + td, 1, z + 8]], legPaint, 1);
        }
        strand(g, [[x, 1, z + 2], [x, 1, z - 3]], legPaint, 1);
        sculptLegLowerExtra?.(g, x, y, z, side);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );
  }

  bone(
    'tail_0',
    'pelvis',
    [0, bodyY + 1, -4 - rzB + 3],
    [24, Math.abs(tailDY) + 20, Math.abs(tailDZ) + 20],
    [12, 10, Math.abs(tailDZ) + 12],
    (g, x, y, z) => {
      for (const sx of [-2, 0, 2]) {
        strand(g, [[x, y, z], [x + sx, y + tailDY, z - tailDZ]], tailPaint, 2);
      }
      sculptTailExtra?.(g, x, y, z, tailDY, tailDZ);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  return complete();
}

// ============================================================================
// 18 BESPOKE COMPANION PET & RANCH CRITTER BUILDERS
// ============================================================================

// 1. Homestead Herding Sheepdog (`看家牧羊犬`, quadruped, vs = 0.014m)
function buildHomesteadSheepdog(id, ctx) {
  const blackFur = paint('fur', 0x26272c);
  const whiteFur = paint('fur', 0xf2f0e8);
  const tanPip = paint('fur', 0xc28348);
  const bandana = paint('silk', 0xb03228);
  const brass = paint('metal', 0xdba946);

  const collieCoat = (x, y, z) => {
    if (y < 24 && Math.abs(x) < 7) return whiteFur(x, y, z);
    return blackFur(x, y, z);
  };

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.014,
    hipY: 30,
    hipZ: 16,
    pelvisR: [9, 10, 13],
    torsoR: [10, 11, 16],
    torsoLen: 18,
    legX: 6,
    upperLen: 13,
    lowerLen: 12,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 3,
    neckDY: 10,
    neckDZ: 8,
    neckR: 6,
    headR: 7,
    headLen: 13,
    snoutR: 3,
    jawDrop: 4,
    earX: 5,
    earY: 5,
    earZ: 2,
    tailSegs: [
      [0, 3, -6, 3, blackFur],
      [0, 5, -5, 3, blackFur],
      [0, 5, -4, 3, whiteFur],
    ],
    coatFn: collieCoat,
    pawPaint: whiteFur,
    sculptTorsoExtra(g, x, y, z, len) {
      // Fluffy snowy chest bib ruff
      g.ellipsoid(x, y - 3, z + len, 8, 8, 6, whiteFur);
    },
    sculptNeckExtra(g, x, y, z, dy, dz) {
      // Red ranch neckerchief bandana & brass herding medal
      g.ellipsoid(x, y + Math.round(dy * 0.4), z + Math.round(dz * 0.4), 7, 6, 4, bandana);
      g.box(x - 1, y - 3, z + 7, x + 1, y, z + 9, brass);
    },
    sculptHeadExtra(g, x, y, z, headLen) {
      // White forehead blaze, tan eyebrow pips & dark wet nose
      g.box(x - 2, y - 2, z + 3, x + 2, y + 6, z + headLen, whiteFur);
      g.ellipsoid(x, y, z + headLen + 1, 2, 2, 2, 0x171516);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 2, z + 6, 2, 2, 2, 0x3b2416);
        g.ellipsoid(x + s * 4, y + 4, z + 6, 2, 1, 2, tanPip);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], whiteFur, 3);
    },
    sculptEar(g, x, y, z, s) {
      // Semi-pricked tipped sheepdog ears
      strand(g, [[x, y, z], [x + s * 4, y + 8, z], [x + s * 6, y + 5, z + 4]], blackFur, 2);
    },
  });
}

// 2. Truffle Black-Snout Piglet (`寻菌黑鼻猪`, quadruped, vs = 0.009m)
function buildTruffleBlackSnoutPiglet(id, ctx) {
  const boarBrown = paint('fur', 0x5f4636);
  const fawnStripe = paint('fur', 0xa68360);
  const blackSnout = paint('glaze', 0x262222);
  const earPink = paint('glaze', 0xc98b82);
  const brass = paint('metal', 0xd6a444);

  const stripedPiglet = (x, y, z) => (Math.abs(x) % 5 <= 1 && y > 18 ? fawnStripe(x, y, z) : boarBrown(x, y, z));

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.009,
    hipY: 19,
    hipZ: 12,
    pelvisR: [11, 10, 12],
    torsoR: [12, 11, 14],
    torsoLen: 14,
    legX: 6,
    upperLen: 8,
    lowerLen: 7,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 2,
    neckDY: 3,
    neckDZ: 6,
    neckR: 7,
    headR: 7,
    headLen: 11,
    snoutR: 4,
    jawDrop: 3,
    earX: 5,
    earY: 4,
    earZ: 2,
    tailSegs: [
      [2, 3, -3, 2, boarBrown],
      [-2, 3, -2, 2, fawnStripe],
      [2, -1, -2, 2, boarBrown],
    ],
    coatFn: stripedPiglet,
    pawPaint: blackSnout,
    sculptNeckExtra(g, x, y, z) {
      g.ellipsoid(x, y - 3, z + 4, 3, 3, 3, brass);
    },
    sculptHeadExtra(g, x, y, z, headLen) {
      // Damp glossy black truffle-sniffing snout disc
      g.ellipsoid(x, y, z + headLen + 2, 5, 4, 2, blackSnout);
      g.set(x - 2, y, z + headLen + 4, 0x4f4343);
      g.set(x + 2, y, z + headLen + 4, 0x4f4343);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 2, z + 6, 2, 2, 2, 0x141212);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], boarBrown, 3);
    },
    sculptEar(g, x, y, z, s) {
      strand(g, [[x, y, z], [x + s * 5, y + 6, z + 3]], boarBrown, 2);
      g.set(x + s * 4, y + 4, z + 4, earPink(x, y, z));
    },
  });
}

// 3. Snow-White Longtail Ferret (`雪白长尾貂`, quadruped, vs = 0.0075m)
function buildSnowWhiteLongtailFerret(id, ctx) {
  const snowFur = paint('fur', 0xf6f4ed);
  const creamFur = paint('fur', 0xe2dac8);
  const ermineTip = paint('fur', 0x38322f);
  const pinkNose = paint('glaze', 0xe5928e);

  const ferretCoat = (x, y, z) => (y > 22 ? creamFur(x, y, z) : snowFur(x, y, z));

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.0075,
    hipY: 16,
    hipZ: 14,
    pelvisOffsetY: 3,
    torsoOffsetY: 5,
    pelvisR: [7, 8, 11],
    torsoR: [7, 8, 14],
    torsoLen: 18,
    legX: 5,
    upperLen: 8,
    lowerLen: 7,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 2,
    neckDY: 8,
    neckDZ: 7,
    neckR: 5,
    headR: 6,
    headLen: 10,
    snoutR: 3,
    jawDrop: 3,
    earX: 5,
    earY: 3,
    earZ: 2,
    tailSegs: [
      [0, -2, -7, 3, snowFur],
      [0, -2, -7, 3, creamFur],
      [0, 1, -6, 3, ermineTip],
    ],
    coatFn: ferretCoat,
    pawPaint: pinkNose,
    sculptHeadExtra(g, x, y, z, headLen) {
      g.ellipsoid(x, y, z + headLen + 1, 2, 2, 2, pinkNose);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 4, y + 2, z + 5, 2, 2, 2, 0x1f1617);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], snowFur, 2);
    },
    sculptEar(g, x, y, z, s) {
      strand(g, [[x, y, z], [x + s * 4, y + 5, z]], creamFur, 2);
      g.set(x + s * 3, y + 3, z + 2, pinkNose(x, y, z));
    },
  });
}

// 4. Mossback Stone Tortoise (`青苔背石龟`, quadruped, vs = 0.0085m, high moss dome Y >= 34)
function buildMossbackStoneTortoise(id, ctx) {
  const stoneShell = paint('scale', 0x5c5950);
  const shellRim = paint('ashlar', 0x827a6a);
  const mossDeep = paint('thatch', 0x4f7c38);
  const mossBright = paint('thatch', 0x79a848);
  const oliveSkin = paint('scale', 0x6b6f52);

  const shellCoat = (x, y, z) => {
    if (y > 23) return ((x + z) % 5 < 2) ? mossBright(x, y, z) : mossDeep(x, y, z);
    if (y < 13) return shellRim(x, y, z);
    return stoneShell(x, y, z);
  };

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.0085,
    hipY: 16,
    hipZ: 10,
    pelvisR: [14, 13, 13],
    torsoR: [15, 15, 15],
    torsoLen: 12,
    legX: 11,
    upperLen: 7,
    lowerLen: 5,
    upperR: 4,
    lowerR: 3,
    pawR: 3,
    bend: 2,
    splayX: 2,
    neckDY: 3,
    neckDZ: 8,
    neckR: 4,
    headR: 5,
    headLen: 9,
    snoutR: 3,
    jawDrop: 3,
    earX: 4,
    earY: 1,
    earZ: 2,
    tailSegs: [
      [0, -2, -4, 3, oliveSkin],
      [0, -1, -3, 2, oliveSkin],
      [0, 0, -3, 2, oliveSkin],
    ],
    coatFn: shellCoat,
    pawPaint: oliveSkin,
    sculptTorsoExtra(g, x, y, z, len) {
      // Flared stone marginal scutes & lush mossy cushions + tiny sprout atop carapace dome
      const cz = z + Math.round(len * 0.45);
      g.ellipsoid(x, y - 4, cz, 16, 4, 17, shellRim);
      g.ellipsoid(x, y + 13, cz - 2, 10, 5, 11, mossDeep);
      strand(g, [[x + 2, y + 16, cz], [x + 3, y + 21, cz + 1]], mossBright, 1);
      g.ellipsoid(x + 4, y + 21, cz + 1, 3, 1, 2, mossBright);
    },
    sculptHeadExtra(g, x, y, z) {
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 4, y + 1, z + 5, 1, 2, 2, 0x171814);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], oliveSkin, 3);
    },
    sculptEar(g, x, y, z, s) {
      // Symmetrical temporal tortoise cheek scutes
      strand(g, [[x, y, z], [x + s * 3, y + 1, z - 2]], shellRim, 2);
    },
  });
}

// 5. Azure-Glow Cave Lizard (`幽蓝荧光蜥`, quadruped, vs = 0.0075m, dorsal glow crest Y >= 32)
function buildAzureGlowCaveLizard(id, ctx) {
  const slateScale = paint('scale', 0x2c394a);
  const silverBelly = paint('scale', 0x6f8296);
  const cyanGlow = paint('glaze', 0x45d6eb);
  const deepAzure = paint('glaze', 0x2482b8);
  const goldEye = paint('glaze', 0xebb838);

  const lizardScale = (x, y, z) => {
    if (y < 13) return silverBelly(x, y, z);
    if ((Math.floor(x / 3) + Math.floor(z / 4)) % 5 === 0) return cyanGlow(x, y, z);
    return slateScale(x, y, z);
  };

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.0075,
    hipY: 15,
    hipZ: 12,
    pelvisR: [8, 8, 11],
    torsoR: [9, 9, 13],
    torsoLen: 15,
    legX: 7,
    upperLen: 6,
    lowerLen: 6,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 2,
    splayX: 3,
    neckDY: 4,
    neckDZ: 7,
    neckR: 5,
    headR: 6,
    headLen: 11,
    snoutR: 3,
    jawDrop: 3,
    earX: 5,
    earY: 2,
    earZ: 2,
    tailSegs: [
      [0, 1, -8, 3, slateScale],
      [2, 2, -8, 2, deepAzure],
      [-2, 3, -7, 2, cyanGlow],
    ],
    coatFn: lizardScale,
    pawPaint: deepAzure,
    sculptTorsoExtra(g, x, y, z, len) {
      // Bioluminescent azure dorsal fin-spines rising along back
      for (let dz = 2; dz <= len; dz += 5) {
        strand(g, [[x, y + 6, z + dz], [x, y + 16, z + dz - 2]], cyanGlow, 1);
      }
    },
    sculptPelvisExtra(g, x, y, z) {
      for (const dz of [-4, 2]) {
        strand(g, [[x, y + 5, z + dz], [x, y + 13, z + dz - 2]], cyanGlow, 1);
      }
    },
    sculptHeadExtra(g, x, y, z) {
      strand(g, [[x, y + 4, z + 2], [x, y + 12, z - 2]], cyanGlow, 1);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 2, z + 6, 2, 2, 2, goldEye);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], silverBelly, 3);
      // Glowing azure throat dewlap sac
      g.ellipsoid(x, y - 3, z + 3, 3, 3, 4, cyanGlow);
    },
    sculptEar(g, x, y, z, s) {
      // Glowing cyan-edged side frill fins
      strand(g, [[x, y, z], [x + s * 6, y + 5, z - 3]], cyanGlow, 2);
    },
  });
}

// 6. Gold-Spotted Tree Frog Pet (`金斑树蛙宠`, quadruped, vs = 0.0065m, crouched high poise Y >= 36)
function buildGoldspotTreeFrogPet(id, ctx) {
  const leafGreen = paint('glaze', 0x46a848);
  const paleBelly = paint('plaster', 0xdde8c6);
  const goldSpot = paint('glaze', 0xefc034);
  const orangeToe = paint('glaze', 0xe37828);
  const rubyEye = paint('glaze', 0xc42826);

  const frogSkin = (x, y, z) => {
    if (y < 14) return paleBelly(x, y, z);
    if ((Math.floor(x / 3) + Math.floor(z / 3)) % 5 === 0) return goldSpot(x, y, z);
    return leafGreen(x, y, z);
  };

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.0065,
    hipY: 15,
    hipZ: 8,
    torsoOffsetY: 4,
    pelvisR: [10, 9, 10],
    torsoR: [11, 10, 11],
    torsoLen: 10,
    legX: 8,
    upperLen: 7,
    lowerLen: 6,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 3,
    splayX: 3,
    neckDY: 4,
    neckDZ: 5,
    neckR: 7,
    headR: 8,
    headLen: 10,
    snoutR: 5,
    jawDrop: 3,
    earX: 7,
    earY: 1,
    earZ: 2,
    // Compact dorsal urostyle & coccyx ridge so frog silhouette stays tailless while keeping 18-bone rig!
    tailSegs: [
      [0, -1, -2, 3, leafGreen],
      [0, -2, -2, 2, leafGreen],
      [0, -1, -2, 2, goldSpot],
    ],
    coatFn: frogSkin,
    pawPaint: orangeToe,
    sculptHeadExtra(g, x, y, z) {
      // Prominent bulging ruby-red tree-frog eyes on upper cranium -> boosts Y span >= 36!
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 6, y + 6, z + 5, 3, 4, 3, rubyEye);
        g.set(x + s * 8, y + 7, z + 6, 0x161212);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      // Rounded golden-cream vocal throat sac
      g.ellipsoid(x, y - 2, z + 4, 6, 4, 5, paleBelly);
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], paleBelly, 3);
    },
    sculptEar(g, x, y, z, s) {
      // Golden tympanic ear drum discs
      g.ellipsoid(x + s * 2, y, z, 2, 3, 3, goldSpot);
    },
    sculptPawExtra(g, x, y, z, s) {
      // Orange adhesive suction-cup toe pads
      for (const td of [-3, 0, 3]) {
        g.ellipsoid(x + td + s, y, z + 3, 2, 1, 2, orangeToe);
      }
    },
  });
}

// 7. Pinecone Red Squirrel (`松果红松鼠`, quadruped, vs = 0.0070m, arched plume tail Y >= 48)
function buildPineconeRedSquirrel(id, ctx) {
  const russet = paint('fur', 0xc25428);
  const brightRed = paint('fur', 0xdc6e38);
  const creamBelly = paint('fur', 0xf2ead8);
  const pinecone = paint('scale', 0x6b4224);

  const squirrelCoat = (x, y, z) => (Math.abs(x) < 5 && y < 18 ? creamBelly(x, y, z) : russet(x, y, z));

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.007,
    hipY: 16,
    hipZ: 8,
    torsoOffsetY: 3,
    pelvisR: [9, 9, 10],
    torsoR: [8, 9, 10],
    torsoLen: 10,
    legX: 6,
    upperLen: 7,
    lowerLen: 6,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 3,
    neckDY: 5,
    neckDZ: 4,
    neckR: 5,
    headR: 6,
    headLen: 8,
    snoutR: 3,
    jawDrop: 3,
    earX: 4,
    earY: 5,
    earZ: 1,
    // Oversized S-curved bushy plume tail arching high over the back!
    tailSegs: [
      [0, 10, -4, 5, russet],
      [0, 11, 2, 6, brightRed],
      [0, 7, 6, 5, brightRed],
    ],
    coatFn: squirrelCoat,
    pawPaint: russet,
    sculptTorsoExtra(g, x, y, z, len) {
      // Sculpted fir pinecone clutched at front chest
      g.ellipsoid(x, y - 3, z + len + 4, 4, 5, 4, pinecone);
    },
    sculptHeadExtra(g, x, y, z) {
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 2, z + 4, 2, 2, 2, 0x1a1412);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 2]], creamBelly, 2);
    },
    sculptEar(g, x, y, z, s) {
      // Pointed lynx-tufted red squirrel ears
      strand(g, [[x, y, z], [x + s * 2, y + 9, z - 1]], brightRed, 2);
    },
  });
}

// 8. Long-Eared Sand Fennec Fox Pet (`长耳沙狐宠`, quadruped, vs = 0.0095m)
function buildLongearSandFennecPet(id, ctx) {
  const sandGold = paint('fur', 0xe6c894);
  const cream = paint('fur', 0xf7f0e2);
  const earPink = paint('glaze', 0xe3a694);
  const darkTip = paint('fur', 0x453326);

  const fennecCoat = (x, y, z) => (y < 18 ? cream(x, y, z) : sandGold(x, y, z));

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.0095,
    hipY: 20,
    hipZ: 12,
    pelvisR: [8, 9, 11],
    torsoR: [9, 9, 13],
    torsoLen: 14,
    legX: 5,
    upperLen: 9,
    lowerLen: 8,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 3,
    neckDY: 7,
    neckDZ: 6,
    neckR: 5,
    headR: 6,
    headLen: 10,
    snoutR: 3,
    jawDrop: 3,
    earX: 4,
    earY: 4,
    earZ: 2,
    tailSegs: [
      [0, -2, -7, 4, sandGold],
      [0, -1, -7, 4, sandGold],
      [0, 2, -6, 3, darkTip],
    ],
    coatFn: fennecCoat,
    pawPaint: cream,
    sculptHeadExtra(g, x, y, z, headLen) {
      g.ellipsoid(x, y, z + headLen + 1, 2, 2, 2, darkTip);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 2, z + 5, 2, 2, 2, 0x1c1512);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], cream, 2);
    },
    sculptEar(g, x, y, z, s) {
      // Oversized flared desert radar ears with cream-pink inner fluff!
      strand(g, [[x, y, z], [x + s * 10, y + 16, z - 1]], sandGold, 3);
      strand(g, [[x + s, y + 2, z + 2], [x + s * 8, y + 13, z + 1]], earPink, 2);
    },
  });
}

// 9. Banded Creek Raccoon (`斑纹小浣熊`, quadruped, vs = 0.0095m)
function buildBandedWashRaccoon(id, ctx) {
  const silverGrey = paint('fur', 0x84807b);
  const lightFur = paint('fur', 0xdcd8d0);
  const banditBlack = paint('fur', 0x232124);
  const ringBrown = paint('fur', 0x3d3634);

  const raccoonCoat = (x, y, z) => ((x + z) % 6 === 0 ? ringBrown(x, y, z) : silverGrey(x, y, z));

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.0095,
    hipY: 20,
    hipZ: 12,
    pelvisOffsetY: 2,
    pelvisR: [11, 11, 12],
    torsoR: [10, 10, 13],
    torsoLen: 14,
    legX: 6,
    upperLen: 9,
    lowerLen: 8,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 3,
    neckDY: 5,
    neckDZ: 6,
    neckR: 6,
    headR: 7,
    headLen: 10,
    snoutR: 3,
    jawDrop: 3,
    earX: 5,
    earY: 4,
    earZ: 2,
    // Bushy alternating dark-and-light ringed raccoon tail!
    tailSegs: [
      [0, -2, -7, 5, ringBrown],
      [0, -1, -7, 5, lightFur],
      [0, 1, -6, 4, banditBlack],
    ],
    coatFn: raccoonCoat,
    pawPaint: banditBlack,
    sculptHeadExtra(g, x, y, z, headLen) {
      // Iconic black bandit eye-mask framed by white brow & muzzle
      g.box(x - 7, y, z + 4, x + 7, y + 3, z + 8, banditBlack);
      g.box(x - 6, y + 4, z + 4, x + 6, y + 5, z + 7, lightFur);
      g.ellipsoid(x, y - 1, z + headLen, 3, 3, 3, lightFur);
      g.set(x, y, z + headLen + 3, 0x151415);
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], lightFur, 3);
    },
    sculptEar(g, x, y, z, s) {
      strand(g, [[x, y, z], [x + s * 4, y + 6, z]], silverGrey, 2);
      g.set(x + s * 4, y + 6, z + 1, lightFur(x, y, z));
    },
  });
}

// 10. Gentle Cloud-Fleece Alpaca (`温顺绒羊驼`, quadruped, vs = 0.016m)
function buildGentleFleeceAlpaca(id, ctx) {
  const creamFleece = paint('fur', 0xf4ead8);
  const apricotFleece = paint('fur', 0xdcb890);
  const tanFace = paint('plaster', 0xc9a380);
  const redScarf = paint('silk', 0xba3e30);
  const goldTassel = paint('metal', 0xdca944);
  const hoof = paint('ashlar', 0x3b312a);

  const alpacaFleece = (x, y, z) => (((Math.floor(x / 5) + Math.floor(y / 5)) % 2 === 0)
    ? creamFleece(x, y, z)
    : apricotFleece(x, y, z));

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.016,
    hipY: 36,
    hipZ: 17,
    pelvisR: [12, 13, 14],
    torsoR: [13, 13, 17],
    torsoLen: 18,
    legX: 7,
    upperLen: 16,
    lowerLen: 15,
    upperR: 4,
    lowerR: 2,
    pawR: 2,
    bend: 3,
    // Characteristic tall upright woolly alpaca column neck!
    neckDY: 26,
    neckDZ: 6,
    neckR: 6,
    headR: 7,
    headLen: 11,
    snoutR: 4,
    jawDrop: 4,
    earX: 5,
    earY: 5,
    earZ: 1,
    tailSegs: [
      [0, -3, -4, 4, creamFleece],
      [0, -4, -3, 3, apricotFleece],
      [0, -3, -2, 3, creamFleece],
    ],
    coatFn: alpacaFleece,
    pawPaint: hoof,
    sculptTorsoExtra(g, x, y, z, len) {
      // Woven red-and-gold Andean picnic blanket saddle pad
      const mz = z + Math.round(len * 0.5);
      g.box(x - 14, y + 2, mz - 8, x + 14, y + 13, mz + 8, redScarf);
      g.box(x - 14, y + 2, mz - 1, x + 14, y + 14, mz + 1, goldTassel);
    },
    sculptNeckExtra(g, x, y, z) {
      // Cozy red woven neck scarf with golden tassel at base of neck
      g.ellipsoid(x, y + 4, z + 1, 7, 4, 7, redScarf);
      g.box(x - 2, y - 3, z + 6, x + 2, y + 2, z + 8, goldTassel);
    },
    sculptHeadExtra(g, x, y, z) {
      // Fluffy cloud topknot & sweet tan muzzle
      g.ellipsoid(x, y + 5, z + 3, 7, 5, 6, creamFleece);
      g.ellipsoid(x, y - 1, z + 8, 5, 4, 5, tanFace);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 1, z + 6, 2, 2, 2, 0x1a1512);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], tanFace, 3);
    },
    sculptEar(g, x, y, z, s) {
      strand(g, [[x, y, z], [x + s * 3, y + 9, z - 1]], apricotFleece, 2);
    },
  });
}

// 11. Short-Tailed Garden Hedgehog (`短尾小刺猬`, quadruped, vs = 0.0062m, quill dome Y >= 34)
function buildShorttailGardenHedgehog(id, ctx) {
  const darkQuill = paint('scale', 0x523f33);
  const ivoryQuill = paint('thatch', 0xdccbb2);
  const creamFace = paint('fur', 0xe8dac4);
  const pinkPaw = paint('glaze', 0xc99288);
  const darkNose = paint('glaze', 0x231b17);

  const quillMantle = (x, y, z) => {
    if (y < 12) return creamFace(x, y, z);
    return ((x + y + z) % 3 === 0) ? ivoryQuill(x, y, z) : darkQuill(x, y, z);
  };

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.0062,
    hipY: 14,
    hipZ: 8,
    pelvisR: [13, 14, 12],
    torsoR: [14, 15, 13],
    torsoLen: 10,
    legX: 7,
    upperLen: 6,
    lowerLen: 5,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 2,
    neckDY: 1,
    neckDZ: 5,
    neckR: 6,
    headR: 6,
    headLen: 10,
    snoutR: 3,
    jawDrop: 3,
    earX: 5,
    earY: 3,
    earZ: 1,
    tailSegs: [
      [0, -2, -3, 3, darkQuill],
      [0, -2, -2, 2, creamFace],
      [0, -1, -2, 2, pinkPaw],
    ],
    coatFn: quillMantle,
    pawPaint: pinkPaw,
    sculptTorsoExtra(g, x, y, z, len) {
      // Bristling layered quill crests boosting silhouette & Y span >= 34
      for (let qx = -9; qx <= 9; qx += 4) {
        for (let qz = 0; qz <= len; qz += 4) {
          strand(g, [[x + qx, y + 10, z + qz], [x + qx, y + 17, z + qz - 2]], ivoryQuill, 1);
        }
      }
    },
    sculptHeadExtra(g, x, y, z, headLen) {
      g.ellipsoid(x, y, z + 5, 5, 5, 6, creamFace);
      g.ellipsoid(x, y, z + headLen + 1, 2, 2, 2, darkNose);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 4, y + 2, z + 5, 1, 2, 2, 0x161210);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], creamFace, 2);
    },
    sculptEar(g, x, y, z, s) {
      g.ellipsoid(x + s * 2, y + 1, z, 2, 3, 2, creamFace);
    },
  });
}

// 12. Amber Hearth Wall Gecko Pet (`琥珀壁虎宠`, quadruped, vs = 0.0065m, Y >= 30)
function buildAmberWallGeckoPet(id, ctx) {
  const honeyAmber = paint('glaze', 0xe8962e);
  const paleCream = paint('plaster', 0xf6deb2);
  const cocoaSpot = paint('scale', 0x7c451e);
  const burntBand = paint('glaze', 0xc96922);
  const pinkTongue = paint('glaze', 0xe57a82);

  const geckoSkin = (x, y, z) => {
    if (y < 12) return paleCream(x, y, z);
    if ((Math.floor(x / 3) + Math.floor(z / 4)) % 5 === 0) return cocoaSpot(x, y, z);
    return honeyAmber(x, y, z);
  };

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.0065,
    hipY: 13,
    hipZ: 10,
    torsoOffsetY: 3,
    pelvisR: [8, 8, 10],
    torsoR: [9, 8, 11],
    torsoLen: 12,
    legX: 7,
    upperLen: 5,
    lowerLen: 5,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 2,
    splayX: 3,
    neckDY: 5,
    neckDZ: 5,
    neckR: 5,
    headR: 7,
    headLen: 10,
    snoutR: 4,
    jawDrop: 3,
    earX: 5,
    earY: 2,
    earZ: 2,
    // Signature plump segmented fat-reserve leopard-gecko tail!
    tailSegs: [
      [0, 1, -6, 5, burntBand],
      [1, 1, -6, 5, paleCream],
      [-1, 2, -5, 3, cocoaSpot],
    ],
    coatFn: geckoSkin,
    pawPaint: paleCream,
    sculptHeadExtra(g, x, y, z) {
      // Big glossy dark gecko eyes with raised amber brow ridges -> Y span >= 30!
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 4, z + 5, 2, 3, 3, 0x1c1411);
        g.ellipsoid(x + s * 5, y + 6, z + 5, 2, 1, 3, honeyAmber);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], paleCream, 3);
      // Cute flicking pink tongue tip licking corner of mouth
      strand(g, [[x + 1, y + 1, z + headLen - 2], [x + 4, y + 3, z + headLen + 1]], pinkTongue, 1);
    },
    sculptEar(g, x, y, z, s) {
      g.ellipsoid(x + s * 2, y + 1, z, 2, 3, 2, burntBand);
    },
    sculptPawExtra(g, x, y, z, s) {
      for (const td of [-3, 0, 3]) {
        g.ellipsoid(x + td + s, y, z + 3, 2, 1, 2, paleCream);
      }
    },
  });
}

// 13. Creekside Pebble River Otter (`溪畔小水獭`, quadruped, vs = 0.0095m)
function buildCreeksideRiverOtter(id, ctx) {
  const glossyChestnut = paint('fur', 0x6b4730);
  const deepUmber = paint('fur', 0x482e1e);
  const creamThroat = paint('fur', 0xdfd0b8);
  const riverPebble = paint('glaze', 0x92a0ad);

  const otterCoat = (x, y, z) => (y < 16 && Math.abs(x) < 6 ? creamThroat(x, y, z) : glossyChestnut(x, y, z));

  return buildCompanionQuadruped(id, ctx, {
    vs: 0.0095,
    hipY: 17,
    hipZ: 14,
    pelvisOffsetY: 2,
    torsoOffsetY: 3,
    pelvisR: [9, 9, 12],
    torsoR: [9, 9, 14],
    torsoLen: 16,
    legX: 6,
    upperLen: 7,
    lowerLen: 6,
    upperR: 3,
    lowerR: 2,
    pawR: 2,
    bend: 2,
    splayX: 1,
    neckDY: 8,
    neckDZ: 7,
    neckR: 6,
    headR: 7,
    headLen: 10,
    snoutR: 4,
    jawDrop: 3,
    earX: 6,
    earY: 3,
    earZ: 2,
    // Thick muscular tapering otter rudder tail!
    tailSegs: [
      [0, -2, -8, 5, glossyChestnut],
      [0, -2, -8, 4, deepUmber],
      [0, 0, -7, 3, deepUmber],
    ],
    coatFn: otterCoat,
    pawPaint: deepUmber,
    sculptTorsoExtra(g, x, y, z, len) {
      // Treasured smooth blue-grey creek pebble held at front chest
      g.ellipsoid(x, y - 3, z + len + 4, 4, 3, 4, riverPebble);
    },
    sculptHeadExtra(g, x, y, z, headLen) {
      g.ellipsoid(x, y - 1, z + headLen, 5, 3, 3, creamThroat);
      g.ellipsoid(x, y + 1, z + headLen + 2, 2, 2, 2, 0x201714);
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 2, z + 5, 2, 2, 2, 0x141110);
      }
    },
    sculptJaw(g, x, y, z, headLen) {
      strand(g, [[x, y, z], [x, y, z + headLen - 3]], creamThroat, 3);
    },
    sculptEar(g, x, y, z, s) {
      g.ellipsoid(x + s * 2, y + 1, z, 2, 3, 2, deepUmber);
    },
  });
}

// ============================================================================
// V3.2 FOUR-FOLD WING & ORAL CAVITY RIG BUILDERS FOR W06 COMPANION AVIANS & GLIDER
// ============================================================================

const GLIDER_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'forage',
  strideHz: 2.75,
  sway: 0.045,
  lateral: 0.012,
  counter: 0.04,
  wingAsymmetry: 0.05,
  glideRatio: 0.68,
  tailLag: 0.66,
  crestLag: 0.3,
  breathHz: 0.35,
  breath: 0.006,
  curiosity: 0.24,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.42,
  wingLag: 0.5,
});
const GLIDER_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'special',
  'prowl', 'backstep', 'takeoff', 'fly_flap', 'fly_glide', 'land',
  'attack_bite', 'attack_claw_l', 'attack_claw_r', 'attack_pounce',
  'attack_tail_sweep', 'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

const PIGEON_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 2.55,
  sway: 0.045,
  lateral: 0.012,
  counter: 0.04,
  wingAsymmetry: 0.06,
  glideRatio: 0.44,
  tailLag: 0.58,
  crestLag: 0.3,
  breathHz: 0.35,
  breath: 0.006,
  curiosity: 0.16,
  windup: 0.34,
  strike: 0.17,
  recovery: 0.44,
  wingLag: 0.56,
});
const PIGEON_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'special',
  'takeoff', 'fly_flap', 'fly_glide', 'land', 'backstep', 'graze',
  'attack_bite', 'attack_wing_gust', 'attack_pounce', 'attack_tail_sweep',
  'hit_flinch', 'stagger', 'sleep', 'death',
]);

const FINCH_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 3.15,
  sway: 0.045,
  lateral: 0.012,
  counter: 0.04,
  wingAsymmetry: 0.08,
  glideRatio: 0.34,
  tailLag: 0.52,
  crestLag: 0.3,
  breathHz: 0.35,
  breath: 0.006,
  curiosity: 0.22,
  windup: 0.28,
  strike: 0.15,
  recovery: 0.38,
  wingLag: 0.48,
});
const FINCH_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'special',
  'takeoff', 'fly_flap', 'fly_glide', 'land', 'backstep', 'graze',
  'attack_bite', 'attack_wing_gust', 'attack_pounce', 'attack_tail_sweep',
  'hit_flinch', 'stagger', 'sleep', 'death',
]);

const COCKATOO_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 2.35,
  sway: 0.045,
  lateral: 0.012,
  counter: 0.04,
  wingAsymmetry: 0.07,
  glideRatio: 0.4,
  tailLag: 0.6,
  crestLag: 0.34,
  breathHz: 0.35,
  breath: 0.006,
  curiosity: 0.25,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.46,
  wingLag: 0.58,
});
const COCKATOO_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'special',
  'takeoff', 'fly_flap', 'fly_glide', 'land', 'backstep', 'roar',
  'attack_bite', 'attack_wing_gust', 'attack_pounce', 'attack_tail_sweep',
  'hit_flinch', 'stagger', 'sleep', 'death',
]);

function buildCompanionAvianFourFold(id, ctx, cfg) {
  const {
    vs,
    bodyY,
    bodyR,
    frontLen,
    neckDY,
    neckDZ,
    neckR,
    headR,
    billLen,
    billR,
    hookedBeak = false,
    legX,
    thighLen,
    wingSpanX,
    wingBackZ,
    tailDY,
    tailDZ,
    bodyPaint,
    breastPaint,
    neckPaint,
    headPaint,
    billPaint,
    legPaint,
    wingInnerPaint,
    wingOuterPaint,
    tailPaint,
    motionProfile,
    availableActions,
    sculptHeadExtra,
    sculptWingInnerExtra,
    sculptLegLowerExtra,
    sculptTailExtra,
  } = cfg;

  const palatePink = paint('glaze', 0xd9757a);
  const tonguePink = paint('glaze', hookedBeak ? 0xd46a74 : 0xe88a8e);
  const pharynxWall = 0x591f26;

  const { bone, complete } = rig(id, vs, 'avian', ctx, {
    motionProfile,
    availableActions,
  });
  bone('root', null, [0, 0, 0]);

  const [rxB, ryB, rzB] = bodyR;

  bone(
    'pelvis',
    'root',
    [0, bodyY, -4],
    [rxB * 2 + 12, ryB * 2 + 12, rzB * 2 + 12],
    [rxB + 6, ryB + 6, rzB + 6],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z, rxB, ryB, rzB, bodyPaint);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  const torsoZ = -4 + rzB - 4;
  bone(
    'torso',
    'pelvis',
    [0, bodyY + 1, torsoZ],
    [rxB * 2 + 14, ryB * 2 + 14, frontLen + rzB * 2 + 12],
    [rxB + 7, ryB + 7, 6],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z - 1, Math.max(3, rxB - 2), Math.max(3, ryB - 2), 4, breastPaint || bodyPaint);
      strand(g, [[x, y, z], [x, y + 1, z + frontLen]], breastPaint || bodyPaint, Math.max(2, Math.min(rxB, ryB) - 1));
      g.ellipsoid(x, y, z + Math.round(frontLen * 0.6), rxB, ryB, Math.round(rzB * 0.85), breastPaint || bodyPaint);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  const neckZ = torsoZ + frontLen;
  const neckY = bodyY + 3;
  bone(
    'neck_0',
    'torso',
    [0, neckY, neckZ],
    [neckR * 2 + 14, Math.abs(neckDY) + neckR * 2 + 14, Math.abs(neckDZ) + neckR * 2 + 14],
    [neckR + 7, neckR + 6, neckR + 6],
    (g, x, y, z) => {
      g.ellipsoid(x, y - 1, z - 1, neckR + 1, neckR + 1, neckR + 1, neckPaint);
      strand(g, [[x, y, z], [x, y + neckDY, z + neckDZ]], neckPaint, neckR);
      g.ellipsoid(x, y + neckDY, z + neckDZ, neckR, neckR, neckR, neckPaint);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  const headY = neckY + neckDY;
  const headZ = neckZ + neckDZ;
  bone(
    'head',
    'neck_0',
    [0, headY, headZ],
    [headR * 2 + 18, headR * 2 + 28, headR * 2 + billLen + 18],
    [headR + 9, headR + 10, headR + 5],
    (g, x, y, z) => {
      g.ellipsoid(x, y - 2, z, Math.max(2, headR - 1), Math.max(2, headR - 1), Math.max(2, headR - 1), headPaint);
      g.ellipsoid(x, y, z + 1, headR, headR, headR + 1, headPaint);
      if (hookedBeak) {
        // Curved psittacine upper maxilla with hollow palatal vault & closed pharynx wall
        g.box(x - 2, y - 1, z + headR - 1, x + 2, y + 2, z + headR + 3, billPaint);
        strand(g, [[x, y, z + headR + 3], [x, y - 4, z + headR + 5], [x, y - 6, z + headR + 4]], billPaint, 1);
        g.clearBox(x - 1, y - 1, z + headR + 1, x + 1, y, z + headR + 2);
        g.box(x - 1, y + 1, z + headR + 1, x + 1, y + 1, z + headR + 2, palatePink);
        g.box(x - 1, y - 2, z + headR - 1, x + 1, y + 1, z + headR, pharynxWall);
      } else {
        // Pointed songbird/pigeon upper culmen with recessed palatal mucosa & closed pharynx back wall
        g.box(x - 2, y - 1, z + headR - 1, x + 2, y + 1, z + headR + 2, billPaint);
        strand(g, [[x, y, z + headR + 1], [x, y - 1, z + headR + billLen]], billPaint, 1);
        g.clearBox(x - 1, y - 1, z + headR + 1, x + 1, y - 1, z + headR + Math.max(2, billLen - 2));
        g.box(x - 1, y, z + headR + 1, x + 1, y, z + headR + Math.max(2, billLen - 2), palatePink);
        g.box(x - 1, y - 2, z + headR - 1, x + 1, y, z + headR, pharynxWall);
      }
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * (headR - 1), y + 1, z + 2, 1, 2, 2, 0x161414);
        g.set(x + s * headR, y + 2, z + 3, 0xffffff);
      }
      sculptHeadExtra?.(g, x, y, z, headR, billLen);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  bone(
    'jaw',
    'head',
    [0, headY - 2, headZ + headR - 1],
    [billR * 2 + 12, 18, billLen + 14],
    [billR + 6, 10, 4],
    (g, x, y, z) => {
      if (hookedBeak) {
        // Scoop-shaped lower parrot mandible with plump muscular tongue & closed pharynx floor
        g.box(x - 2, y - 2, z, x + 2, y, z + 3, billPaint);
        g.clearBox(x - 1, y, z + 1, x + 1, y, z + 2);
        g.box(x - 1, y, z + 1, x + 1, y, z + 2, tonguePink);
        g.set(x, y, z + 3, 0x6e3a42);
        g.box(x - 1, y, z, x + 1, y + 1, z, pharynxWall);
      } else {
        g.box(x - 2, y - 1, z, x + 2, y, z + Math.max(2, billLen - 2), billPaint);
        g.set(x, y - 1, z + billLen - 1, billPaint(x, y, z));
        g.clearBox(x - 1, y, z + 1, x + 1, y, z + Math.max(2, billLen - 2));
        g.box(x, y, z + 1, x, y, z + Math.max(2, billLen - 2), tonguePink);
        g.box(x - 1, y, z, x + 1, y + 1, z, pharynxWall);
      }
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  const sdx = 2;
  const sdz = 3;
  const idx = Math.max(2, wingSpanX - 1);
  const idz = Math.max(4, Math.round(wingBackZ * 0.42));
  const wdx = 2;
  const wdz = Math.max(3, Math.round(wingBackZ * 0.32));
  const tdz = Math.max(4, Math.round(wingBackZ * 0.36));

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const wx = s * (rxB - 2);
    const wy = bodyY + 3;
    const wz = torsoZ + Math.round(frontLen * 0.55);

    bone(
      `wing_${side}_shoulder`,
      'torso',
      [wx, wy, wz],
      [20, 20, 22],
      [10, 10, 14],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 3, wingInnerPaint);
        strand(g, [[x, y, z], [x + s * sdx, y, z - sdz]], wingInnerPaint, 2);
        g.box(Math.min(x, x + s * sdx), y - 2, z - sdz, Math.max(x, x + s * sdx), y + 1, z + 1, wingInnerPaint);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const inX = wx + s * sdx;
    const inY = wy;
    const inZ = wz - sdz;
    bone(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [inX, inY, inZ],
      [idx * 2 + 16, 22, idz + 18],
      [idx + 8, 11, idz + 7],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 2, wingInnerPaint);
        strand(g, [[x, y, z], [x + s * idx, y - 1, z - idz]], wingInnerPaint, 2);
        for (let k = 0; k <= idz; k += 2) {
          strand(g, [[x, y - 1, z - k], [x + s * idx, y - 2, z - k]], wingInnerPaint, 2);
        }
        sculptWingInnerExtra?.(g, x, y, z, s, idx, idz);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const wrX = inX + s * idx;
    const wrY = inY - 1;
    const wrZ = inZ - idz;
    bone(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [wrX, wrY, wrZ],
      [wdx * 2 + 16, 20, wdz + 18],
      [wdx + 8, 10, wdz + 7],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 2, wingInnerPaint);
        strand(g, [[x, y + 1, z + 1], [x + s * (wdx + 1), y + 1, z - 2]], wingOuterPaint, 1);
        for (let k = 0; k <= wdz; k += 2) {
          strand(g, [[x, y - 1, z - k], [x + s * wdx, y - 2, z - k]], wingOuterPaint, 2);
        }
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const tpX = wrX + s * wdx;
    const tpY = wrY - 1;
    const tpZ = wrZ - wdz;
    bone(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [tpX, tpY, tpZ],
      [18, 20, tdz + 18],
      [9, 11, tdz + 6],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 2, wingOuterPaint);
        for (let f = 0; f < 3; f += 1) {
          strand(g, [[x, y - f, z], [x + s * 3, y - 1 - f, z - tdz + f * 2]], wingOuterPaint, 1);
        }
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const lx = s * legX;
    const hipLegY = bodyY - ryB + 3;
    bone(
      `leg_${side}_upper`,
      'pelvis',
      [lx, hipLegY, -2],
      [16, thighLen + 12, 16],
      [8, thighLen + 5, 8],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 2, bodyPaint);
        strand(g, [[x, y, z], [x, y - thighLen, z - 1]], bodyPaint, 2);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );

    const kneeY = hipLegY - thighLen;
    bone(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, kneeY, -3],
      [18, Math.max(10, kneeY + 8), 24],
      [9, Math.max(4, kneeY + 2), 9],
      (g, x, y, z) => {
        g.ellipsoid(x, y, z, 2, 2, 2, legPaint);
        strand(g, [[x, y, z], [x, 2, z + 2]], legPaint, 2);
        for (const td of [-2, 0, 2]) {
          strand(g, [[x, 1, z + 2], [x + td, 1, z + 8]], legPaint, 1);
        }
        strand(g, [[x, 1, z + 2], [x, 1, z - 3]], legPaint, 1);
        sculptLegLowerExtra?.(g, x, y, z, side);
        g.pruneFloatingVoxels({ policy: 'largest_component' });
      }
    );
  }

  bone(
    'tail_0',
    'pelvis',
    [0, bodyY + 1, -4 - rzB + 3],
    [24, Math.abs(tailDY) + 20, Math.abs(tailDZ) + 20],
    [12, 10, Math.abs(tailDZ) + 12],
    (g, x, y, z) => {
      g.ellipsoid(x, y, z + 1, 3, 3, 3, tailPaint);
      for (const sx of [-2, 0, 2]) {
        strand(g, [[x, y, z], [x + sx, y + tailDY, z - tailDZ]], tailPaint, 2);
      }
      sculptTailExtra?.(g, x, y, z, tailDY, tailDZ);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    }
  );

  return complete();
}

// 14. Nocturnal Glider Squirrel (`夜行小飞鼠`, 4-fold patagium wing chain wings=[4,4], draws=24 <= 24, footGap=0, oral incisors/tongue/pharynx, +D)
function buildNocturnalGliderSquirrel(id, ctx) {
  const vs = 0.0068;
  const silverAsh = paint('fur', 0x9aa0aa);
  const charcoalStripe = paint('fur', 0x454952);
  const snowBelly = paint('fur', 0xf6f4ee);
  const creamMembrane = paint('silk', 0xe8e2d4);
  const pinkNose = paint('glaze', 0xe08e8c);
  const tonguePink = paint('glaze', 0xe88a8e);
  const palatePink = paint('glaze', 0xd9787c);
  const incisorIvory = 0xf5ecd5;
  const pharynxWall = 0x591f26;

  const gliderCoat = (x, y, z) => {
    if (y < 14) return snowBelly(x, y, z);
    if (Math.abs(x) <= 2) return charcoalStripe(x, y, z);
    return silverAsh(x, y, z);
  };

  const { bone, complete } = rig(id, vs, 'avian', ctx, {
    motionProfile: GLIDER_MOTION_PROFILE,
    availableActions: GLIDER_ACTIONS.slice(5),
  });
  bone('root', null, [0, 0, 0]);

  const hipY = 16;
  const hipZ = 9;
  const tY = hipY + 3;
  const [rxP, ryP, rzP] = [8, 8, 10];
  const [rxT, ryT, rzT] = [8, 8, 11];
  const torsoLen = 12;
  const torsoOriginZ = -hipZ + rzP - 3;

  // 1. Pelvis (1)
  bone('pelvis', 'root', [0, hipY, -hipZ], [28, 28, 32], [14, 14, 16], (g, x, y, z) => {
    g.ellipsoid(x, y, z, rxP, ryP, rzP, gliderCoat);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  // 2. Torso with spherical lumbar socket overlap (2)
  bone('torso', 'pelvis', [0, hipY, torsoOriginZ], [32, 36, 46], [16, 14, 8], (g, x, y, z) => {
    g.ellipsoid(x, y, z - 1, 6, 6, 4, gliderCoat);
    strand(g, [[x, y, z], [x, y + 3, z + torsoLen]], gliderCoat, 7);
    g.ellipsoid(x, y + 3, z + Math.round(torsoLen * 0.55), rxT, ryT, rzT, gliderCoat);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  // 3. Neck (3)
  const neckOriginY = tY + 2;
  const neckOriginZ = torsoOriginZ + Math.round(torsoLen * 0.55) + rzT - 3;
  bone('neck_0', 'torso', [0, neckOriginY, neckOriginZ], [24, 26, 24], [12, 10, 8], (g, x, y, z) => {
    g.ellipsoid(x, y - 1, z - 1, 5, 5, 5, gliderCoat);
    strand(g, [[x, y, z], [x, y + 5, z + 5]], gliderCoat, 5);
    g.ellipsoid(x, y + 5, z + 5, 5, 5, 5, gliderCoat);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  // 4. Head with nocturnal eyes, upper rodent chisel incisors, palatal vault & closed pharynx wall (4)
  const headOriginY = neckOriginY + 5;
  const headOriginZ = neckOriginZ + 5;
  bone('head', 'neck_0', [0, headOriginY, headOriginZ], [34, 34, 34], [17, 14, 8], (g, x, y, z) => {
    g.ellipsoid(x, y - 2, z, 5, 5, 5, gliderCoat);
    g.ellipsoid(x, y, z + 3, 7, 7, 6, gliderCoat);
    g.box(x - 3, y - 1, z + 6, x + 3, y + 2, z + 10, gliderCoat);
    g.ellipsoid(x, y + 1, z + 11, 2, 2, 2, pinkNose);
    // Hollow upper oral vault, rose-pink palate, twin upper chisel incisors & closed pharynx wall
    g.clearBox(x - 2, y - 1, z + 7, x + 2, y - 1, z + 9);
    g.box(x - 2, y, z + 7, x + 2, y, z + 9, palatePink);
    g.box(x - 1, y - 2, z + 10, x - 1, y - 1, z + 10, incisorIvory);
    g.box(x + 1, y - 2, z + 10, x + 1, y - 1, z + 10, incisorIvory);
    g.box(x - 2, y - 2, z + 5, x + 2, y, z + 6, pharynxWall);
    for (const s of [-1, 1]) {
      g.ellipsoid(x + s * 5, y + 2, z + 5, 3, 3, 3, 0x121216);
      g.set(x + s * 7, y + 3, z + 6, 0xffffff);
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  // 5. Jaw with lower rodent incisors, pink tongue & closed pharyngeal floor (5)
  bone('jaw', 'head', [0, headOriginY - 3, headOriginZ + 4], [20, 18, 22], [10, 9, 4], (g, x, y, z) => {
    g.box(x - 2, y - 1, z, x + 2, y, z + 5, snowBelly);
    g.clearBox(x - 1, y, z + 2, x + 1, y, z + 4);
    g.box(x - 1, y, z + 2, x + 1, y, z + 4, tonguePink);
    g.set(x - 1, y + 1, z + 5, incisorIvory);
    g.set(x + 1, y + 1, z + 5, incisorIvory);
    g.box(x - 2, y, z, x + 2, y + 1, z + 1, pharynxWall);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  const frontHipZ = torsoOriginZ + Math.round(torsoLen * 0.72);
  const backHipZ = -hipZ - 2;

  // 6. Ears (2), 4 Articulated Legs with Integrated Grounded Paws (8), and 4-Fold Gliding Patagium Wings (8)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone(`ear_${side}`, 'head', [s * 5, headOriginY + 4, headOriginZ + 1], [22, 24, 20], [11, 6, 10], (g, x, y, z) => {
      strand(g, [[x, y, z], [x + s * 4, y + 7, z]], charcoalStripe, 2);
      g.set(x + s * 3, y + 5, z + 2, pinkNose(x, y, z));
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });

    for (const front of [true, false]) {
      const legKey = `leg_${front ? 'F' : 'B'}${side}`;
      const hz = front ? frontHipZ : backHipZ;
      const hx = s * 6;
      const kneeDZ = front ? -2 : 2;
      const legTopY = (front ? tY : hipY) - 2;
      const outX = s * 2;
      const upperLen = front ? 8 : 7;

      bone(
        `${legKey}_upper`,
        front ? 'torso' : 'pelvis',
        [hx, legTopY, hz],
        [22, upperLen + 16, 20],
        [11, upperLen + 7, 10],
        (g, x, y, z) => {
          g.ellipsoid(x, y, z, 3, 3, 3, gliderCoat);
          strand(g, [[x, y, z], [x + outX, y - upperLen, z + kneeDZ]], gliderCoat, 3);
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );

      const kneeX = hx + outX;
      const kneeY = legTopY - upperLen;
      const kneeZ = hz + kneeDZ;
      // Exact grounded lower limb + gripping pink paw at grid y = 0 -> world y = 0 (contacts = 4, footGap = 0!)
      bone(
        `${legKey}_lower`,
        `${legKey}_upper`,
        [kneeX, kneeY, kneeZ],
        [20, kneeY + 8, 24],
        [10, kneeY, 10],
        (g, x, y, z) => {
          g.ellipsoid(x, y, z, 2, 2, 2, gliderCoat);
          strand(g, [[x, y, z], [x, 2, z - kneeDZ]], gliderCoat, 2);
          g.box(x - 2, 0, z - kneeDZ, x + 2, 1, z - kneeDZ + 4, pinkNose);
          for (const cd of [-2, 0, 2]) {
            g.set(x + cd, 0, z - kneeDZ + 5, incisorIvory);
          }
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );
    }

    // Four-Fold Patagium Gliding Wing Chain: shoulder -> inner -> wrist -> tip (wings = [4, 4])
    const wY = tY + 1;
    const wZ = torsoOriginZ + Math.round(torsoLen * 0.45);
    const cuts = [6, 11, 17, 23, 28];
    const wingNames = ['shoulder', 'inner', 'wrist', 'tip'];
    for (let wi = 0; wi < 4; wi += 1) {
      const u0 = cuts[wi];
      const u1 = cuts[wi + 1];
      const segSpan = u1 - u0;
      const bName = `wing_${side}_${wingNames[wi]}`;
      const parentName = wi === 0 ? 'torso' : `wing_${side}_${wingNames[wi - 1]}`;
      const segY = wY + (wi === 1 ? 1 : wi === 3 ? -1 : 0);
      bone(
        bName,
        parentName,
        [s * u0, segY, wZ],
        [segSpan * 2 + 14, 18, 28],
        [segSpan + 7, 9, 14],
        (g, x, y, z) => {
          const halfC = Math.max(3, 7 - wi);
          g.ellipsoid(x, y, z, 2, 2, halfC, wi === 0 ? gliderCoat : creamMembrane);
          for (let du = 0; du <= segSpan; du += 1) {
            const c = Math.max(2, halfC - Math.floor((du * (wi >= 2 ? 2 : 1)) / Math.max(1, segSpan)));
            const camber = wi <= 1 && du > 0 ? 1 : 0;
            const mat = wi >= 2 ? snowBelly : creamMembrane;
            g.box(x + s * du, y + camber - 1, z - c, x + s * du, y + camber + 1, z + c, mat);
          }
          // Furred leading-edge styliform cartilage spar & wrist claw tuft
          strand(g, [[x, y + 1, z + halfC], [x + s * segSpan, y + 1, z + Math.max(2, halfC - 1)]], charcoalStripe, 1);
          if (wi === 2) {
            g.box(x, y + 1, z + halfC, x + s * 2, y + 2, z + halfC + 2, pinkNose);
          }
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );
    }
  }

  // 7. Flat Feather-Plumed Silver-Ash Glider Rudder Tail (`tail_0` -> total mesh bones = 24 draws <= 24!)
  bone('tail_0', 'pelvis', [0, hipY + 2, -hipZ - rzP + 2], [24, 28, 36], [12, 10, 28], (g, x, y, z) => {
    g.ellipsoid(x, y, z + 1, 4, 3, 4, silverAsh);
    for (let s = 0; s <= 20; s += 1) {
      const t = s / 20;
      const ty = y + Math.round(8 * Math.sin(t * Math.PI * 0.85));
      const tz = z - s;
      const hw = t < 0.2 ? 3 : t < 0.8 ? 5 : 3;
      const mat = t > 0.78 ? charcoalStripe : silverAsh;
      g.box(x - hw, ty - 1, tz, x + hw, ty + 1, tz, mat);
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  return complete();
}

// 15. Carrier Grey Homing Pigeon with Leg Scroll Tube (`传书灰信鸽`, 4-fold wing avian, vs = 0.0072m)
function buildCarrierGreyHomingPigeon(id, ctx) {
  const doveGrey = paint('feather', 0x8a9099);
  const paleBreast = paint('feather', 0xc5cad1);
  const blackWingBar = paint('feather', 0x363b43);
  const emeraldNeck = paint('glaze', 0x3b8c74);
  const hornBeak = paint('timber', 0x4e4844);
  const coralLeg = paint('glaze', 0xc95850);
  const bambooTube = paint('timber', 0xd6ae58);
  const redCord = paint('silk', 0xb82c2c);

  return buildCompanionAvianFourFold(id, ctx, {
    vs: 0.0072,
    bodyY: 20,
    bodyR: [9, 9, 11],
    frontLen: 10,
    neckDY: 9,
    neckDZ: 5,
    neckR: 4,
    headR: 5,
    billLen: 5,
    billR: 2,
    hookedBeak: false,
    legX: 4,
    thighLen: 6,
    wingSpanX: 5,
    wingBackZ: 13,
    tailDY: 2,
    tailDZ: 12,
    bodyPaint: doveGrey,
    breastPaint: paleBreast,
    neckPaint: emeraldNeck,
    headPaint: doveGrey,
    billPaint: hornBeak,
    legPaint: coralLeg,
    wingInnerPaint: doveGrey,
    wingOuterPaint: blackWingBar,
    tailPaint: doveGrey,
    motionProfile: PIGEON_MOTION_PROFILE,
    availableActions: PIGEON_ACTIONS.slice(5),
    sculptHeadExtra(g, x, y, z, headR) {
      g.ellipsoid(x, y + 1, z + headR, 2, 2, 2, 0xf2efe8);
    },
    sculptWingInnerExtra(g, x, y, z, s, idx, idz) {
      g.box(Math.min(x + s, x + s * idx), y - 2, z - 2, Math.max(x + s, x + s * idx), y, z - 1, blackWingBar);
      g.box(Math.min(x + s, x + s * idx), y - 2, z - idz + 1, Math.max(x + s, x + s * idx), y, z - idz + 2, blackWingBar);
    },
    sculptLegLowerExtra(g, x, y, z, side) {
      if (side === 'R') {
        g.box(x + 1, 4, z, x + 4, 10, z + 3, bambooTube);
        g.box(x, 6, z, x + 4, 8, z + 3, redCord);
      }
    },
    sculptTailExtra(g, x, y, z, tailDY, tailDZ) {
      g.box(x - 4, y + tailDY - 1, z - tailDZ, x + 4, y + tailDY + 1, z - tailDZ + 2, blackWingBar);
    },
  });
}

// 16. Jade-Plume Dawn Herald Finch (`翠羽报春鸟`, 4-fold wing avian, vs = 0.0062m)
function buildJadePlumeHeraldFinch(id, ctx) {
  const jadePlume = paint('feather', 0x389e68);
  const deepEmerald = paint('feather', 0x216341);
  const goldBreast = paint('feather', 0xf2c444);
  const creamBelly = paint('plaster', 0xf4efdc);
  const amberBeak = paint('glaze', 0xdc8228);

  const finchBreast = (x, y, z) => (y < 16 ? creamBelly(x, y, z) : goldBreast(x, y, z));

  return buildCompanionAvianFourFold(id, ctx, {
    vs: 0.0062,
    bodyY: 19,
    bodyR: [9, 9, 10],
    frontLen: 9,
    neckDY: 7,
    neckDZ: 4,
    neckR: 4,
    headR: 5,
    billLen: 5,
    billR: 2,
    hookedBeak: false,
    legX: 4,
    thighLen: 6,
    wingSpanX: 5,
    wingBackZ: 12,
    tailDY: 7,
    tailDZ: 12,
    bodyPaint: jadePlume,
    breastPaint: finchBreast,
    neckPaint: goldBreast,
    headPaint: jadePlume,
    billPaint: amberBeak,
    legPaint: amberBeak,
    wingInnerPaint: jadePlume,
    wingOuterPaint: deepEmerald,
    tailPaint: deepEmerald,
    motionProfile: FINCH_MOTION_PROFILE,
    availableActions: FINCH_ACTIONS.slice(5),
    sculptHeadExtra(g, x, y, z) {
      strand(g, [[x, y + 4, z + 1], [x, y + 10, z - 4]], goldBreast, 2);
    },
    sculptWingInnerExtra(g, x, y, z, s, idx) {
      g.box(Math.min(x + s, x + s * idx), y - 2, z - 4, Math.max(x + s, x + s * idx), y, z - 2, goldBreast);
    },
  });
}

// 17. White-Crested Sun Cockatoo (`白冠葵花鹦`, 4-fold wing avian, vs = 0.0075m)
function buildWhitecrestSunCockatoo(id, ctx) {
  const snowPlume = paint('feather', 0xf6f4ec);
  const pearlShade = paint('feather', 0xdcd7ca);
  const sunCrest = paint('glaze', 0xf4c834);
  const blushCheek = paint('glaze', 0xed9276);
  const charcoalBeak = paint('metal', 0x353439);

  return buildCompanionAvianFourFold(id, ctx, {
    vs: 0.0075,
    bodyY: 22,
    bodyR: [9, 10, 11],
    frontLen: 9,
    neckDY: 9,
    neckDZ: 4,
    neckR: 5,
    headR: 6,
    billLen: 5,
    billR: 3,
    hookedBeak: true,
    legX: 4,
    thighLen: 7,
    wingSpanX: 5,
    wingBackZ: 13,
    tailDY: -3,
    tailDZ: 11,
    bodyPaint: snowPlume,
    breastPaint: snowPlume,
    neckPaint: snowPlume,
    headPaint: snowPlume,
    billPaint: charcoalBeak,
    legPaint: charcoalBeak,
    wingInnerPaint: pearlShade,
    wingOuterPaint: snowPlume,
    tailPaint: sunCrest,
    motionProfile: COCKATOO_MOTION_PROFILE,
    availableActions: COCKATOO_ACTIONS.slice(5),
    sculptHeadExtra(g, x, y, z) {
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y - 1, z + 3, 2, 2, 2, blushCheek);
      }
      for (const [fy, fz] of [[15, 3], [16, 0], [15, -4], [12, -7]]) {
        strand(g, [[x, y + 4, z + 1], [x, y + fy, z + fz]], sunCrest, 2);
      }
    },
  });
}

// 18. Orchard Nectar Honeybee Queen & Escort Cluster (`采蜜黄蜂群`, avian fluttering rig, vs = 0.0068m)
function buildNectarHoneybeeCluster(id, ctx) {
  const honeyGold = paint('fur', 0xf4c234);
  const beeBlack = paint('fur', 0x26201c);
  const amberComb = paint('glaze', 0xe29d22);
  const crystalWing = paint('glaze', 0xdfeff5);
  const pollenOrange = paint('thatch', 0xeb8c24);

  const stripedAbdomen = (x, y, z) => ((Math.floor(z / 3) % 2 === 0) ? honeyGold(x, y, z) : beeBlack(x, y, z));

  return buildCompanionAvian(id, ctx, {
    vs: 0.0068,
    bodyY: 18,
    bodyR: [9, 8, 12],
    frontLen: 10,
    neckDY: 3,
    neckDZ: 4,
    neckR: 5,
    headR: 6,
    billLen: 4,
    billR: 2,
    legX: 5,
    thighLen: 6,
    wingSpanX: 11,
    wingBackZ: 12,
    tailDY: -1,
    tailDZ: 6,
    bodyPaint: stripedAbdomen,
    breastPaint: honeyGold,
    neckPaint: beeBlack,
    headPaint: beeBlack,
    billPaint: amberComb,
    legPaint: beeBlack,
    wingInnerPaint: crystalWing,
    wingOuterPaint: crystalWing,
    tailPaint: beeBlack,
    sculptTorsoExtra(g, x, y, z, len) {
      // Fluffy golden thorax collar & nectar droplet shimmer
      g.ellipsoid(x, y + 2, z + Math.round(len * 0.5), 10, 9, 8, honeyGold);
    },
    sculptHeadExtra(g, x, y, z) {
      // Big amber-rimmed compound eyes & twin curved honeybee antennae
      for (const s of [-1, 1]) {
        g.ellipsoid(x + s * 5, y + 1, z + 3, 2, 3, 3, amberComb);
        strand(g, [[x + s * 2, y + 5, z + 3], [x + s * 5, y + 11, z + 7], [x + s * 7, y + 10, z + 10]], beeBlack, 1);
      }
    },
    sculptWingOuterExtra(g, x, y, z, s) {
      // Companion worker-bee sculpted onto each wingtip slipstream so the swarm beats & hovers in unison!
      const bx = x + s * 6;
      const by = y + 3;
      const bz = z - 4;
      strand(g, [[x + s * 2, y, z - 2], [bx, by, bz]], crystalWing, 2);
      g.ellipsoid(bx, by, bz, 3, 3, 5, stripedAbdomen);
      g.ellipsoid(bx - s * 2, by + 2, bz, 3, 1, 2, crystalWing);
      g.ellipsoid(bx + s * 2, by + 2, bz, 3, 1, 2, crystalWing);
    },
    sculptLegLowerExtra(g, x, y, z) {
      // Golden orchard pollen-basket corbiculae on hind shanks
      g.ellipsoid(x, 6, z + 1, 3, 3, 3, pollenOrange);
    },
  });
}

export const PART2_RANCH_SPECS = Object.freeze({
  c8_rnch_homestead_sheepdog: {
    vs: 0.014,
    span: [27, 61, 87],
    build: buildHomesteadSheepdog,
  },
  c8_rnch_truffle_black_snout_piglet: {
    vs: 0.009,
    span: [25, 40, 69],
    build: buildTruffleBlackSnoutPiglet,
  },
  c8_rnch_snow_white_longtail_ferret: {
    vs: 0.0075,
    span: [23, 44, 82],
    build: buildSnowWhiteLongtailFerret,
  },
  c8_rnch_mossback_stone_tortoise: {
    vs: 0.0085,
    span: [35, 41, 73],
    build: buildMossbackStoneTortoise,
  },
  c8_rnch_azure_glow_cave_lizard: {
    vs: 0.0075,
    span: [27, 37, 82],
    build: buildAzureGlowCaveLizard,
  },
  c8_rnch_goldspot_tree_frog_pet: {
    vs: 0.0065,
    span: [35, 40, 58],
    build: buildGoldspotTreeFrogPet,
  },
  c8_rnch_pinecone_red_squirrel: {
    vs: 0.007,
    span: [21, 54, 54],
    build: buildPineconeRedSquirrel,
  },
  c8_rnch_longear_sand_fennec_pet: {
    vs: 0.0095,
    span: [35, 55, 78],
    build: buildLongearSandFennecPet,
  },
  c8_rnch_banded_wash_raccoon: {
    vs: 0.0095,
    span: [23, 43, 81],
    build: buildBandedWashRaccoon,
  },
  c8_rnch_gentle_fleece_alpaca: {
    vs: 0.016,
    span: [29, 84, 81],
    build: buildGentleFleeceAlpaca,
  },
  c8_rnch_shorttail_garden_hedgehog: {
    vs: 0.0062,
    span: [29, 35, 63],
    build: buildShorttailGardenHedgehog,
  },
  c8_rnch_amber_wall_gecko_pet: {
    vs: 0.0065,
    span: [33, 33, 70],
    build: buildAmberWallGeckoPet,
  },
  c8_rnch_creekside_river_otter: {
    vs: 0.0095,
    span: [21, 40, 87],
    build: buildCreeksideRiverOtter,
  },
  c8_rnch_nocturnal_glider_squirrel: {
    vs: 0.0068,
    span: [59, 40, 69],
    build: buildNocturnalGliderSquirrel,
    motionProfile: GLIDER_MOTION_PROFILE,
    availableActions: GLIDER_ACTIONS,
  },
  c8_rnch_carrier_grey_homing_pigeon: {
    vs: 0.0072,
    span: [39, 40, 56],
    build: buildCarrierGreyHomingPigeon,
    motionProfile: PIGEON_MOTION_PROFILE,
    availableActions: PIGEON_ACTIONS,
  },
  c8_rnch_jade_plume_herald_finch: {
    vs: 0.0062,
    span: [39, 44, 52],
    build: buildJadePlumeHeraldFinch,
    motionProfile: FINCH_MOTION_PROFILE,
    availableActions: FINCH_ACTIONS,
  },
  c8_rnch_whitecrest_sun_cockatoo: {
    vs: 0.0075,
    span: [39, 55, 54],
    build: buildWhitecrestSunCockatoo,
    motionProfile: COCKATOO_MOTION_PROFILE,
    availableActions: COCKATOO_ACTIONS,
  },
  c8_rnch_nectar_honeybee_cluster: {
    vs: 0.0068,
    span: [59, 39, 52],
    build: buildNectarHoneybeeCluster,
  },
});

export function upgradeRanchPart2Entry(entry) {
  const spec = PART2_RANCH_SPECS[entry.id];
  if (!spec) return entry;
  const overrides = spec.motionProfile
    ? { motionProfile: spec.motionProfile, availableActions: spec.availableActions }
    : {};
  return upgrade(entry, spec.build, spec.vs, spec.span, overrides);
}
