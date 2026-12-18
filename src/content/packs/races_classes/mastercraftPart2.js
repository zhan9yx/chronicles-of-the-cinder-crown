/**
 * @file src/content/packs/races_classes/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Upgrade - Wave 09 Carbon-02
 * `pack_c2_races_classes_builds` Part 2/2 (15 playable articulated race archetypes -> Full-Pack 29/29 V3 completion):
 *   1. `c2_rc_race_wood_elf`
 *   2. `c2_rc_race_astral_high_elf`
 *   3. `c2_rc_race_underdark_drow`
 *   4. `c2_rc_race_copperanvil_shield_dwarf`
 *   5. `c2_rc_race_deepforge_gold_dwarf`
 *   6. `c2_rc_race_rivervale_lightfoot_halfling`
 *   7. `c2_rc_race_clockwork_rock_gnome`
 *   8. `c2_rc_race_diplomat_half_elf`
 *   9. `c2_rc_race_ironthorn_half_orc`
 *  10. `c2_rc_race_dawn_aasimar`
 *  11. `c2_rc_race_cinder_tiefling`
 *  12. `c2_rc_race_ancient_dragonborn`
 *  13. `c2_rc_race_frostspine_goliath`
 *  14. `c2_rc_race_astral_bladekin`
 *  15. `c2_rc_race_sporelight_myconid_kin`
 *
 * Strict hygiene:
 * - Zero top-level voxel/Three allocations, zero smooth primitives
 * - Zero Unicode emoji, zero middle-dot separators, zero proprietary setting names
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  paint,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';
import { RACE_EYE_PROFILES } from './raceSpecs.js';
import {
  buildRaceEyeSockets,
  sculptOptionBEyeFront,
  sculptOptionBEyeLateral,
} from './voxelSculptEngine.js';

export const PART2_RACE_IDS = Object.freeze([
  'c2_rc_race_wood_elf',
  'c2_rc_race_astral_high_elf',
  'c2_rc_race_underdark_drow',
  'c2_rc_race_copperanvil_shield_dwarf',
  'c2_rc_race_deepforge_gold_dwarf',
  'c2_rc_race_rivervale_lightfoot_halfling',
  'c2_rc_race_clockwork_rock_gnome',
  'c2_rc_race_diplomat_half_elf',
  'c2_rc_race_ironthorn_half_orc',
  'c2_rc_race_dawn_aasimar',
  'c2_rc_race_cinder_tiefling',
  'c2_rc_race_ancient_dragonborn',
  'c2_rc_race_frostspine_goliath',
  'c2_rc_race_astral_bladekin',
  'c2_rc_race_sporelight_myconid_kin',
]);

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';

/* ============================================================================
 * Connectivity & Coordinate Helpers
 * ========================================================================== */

function pruneToLargestComponent(g) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const visited = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let bestComp = null;

  for (let start = 0; start < cells.length; start += 1) {
    if (!cells[start] || visited[start]) continue;
    let head = 0;
    let tail = 0;
    visited[start] = 1;
    queue[tail++] = start;

    while (head < tail) {
      const cur = queue[head++];
      const y = (cur / S) | 0;
      const rem = cur - y * S;
      const z = (rem / X) | 0;
      const x = rem - z * X;
      if (x > 0) {
        const n = cur - 1;
        if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
      }
      if (x + 1 < X) {
        const n = cur + 1;
        if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = cur - X;
        if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
      }
      if (z + 1 < Z) {
        const n = cur + X;
        if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = cur - S;
        if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
      }
      if (y + 1 < Y) {
        const n = cur + S;
        if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
      }
    }

    if (!bestComp || tail > bestComp.length) {
      bestComp = queue.slice(0, tail);
    }
  }

  if (!bestComp) return;
  const keep = new Uint8Array(cells.length);
  for (let i = 0; i < bestComp.length; i += 1) {
    keep[bestComp[i]] = 1;
  }
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !keep[i]) cells[i] = 0;
  }
}

function makeGlobalBoneWriter(g, origin, anchor) {
  const ox = origin[0] - anchor[0];
  const oy = origin[1] - anchor[1];
  const oz = origin[2] - anchor[2];
  return {
    box(gx0, gy0, gz0, gx1, gy1, gz1, color, mat = 1) {
      g.box(
        Math.round(gx0) - ox,
        Math.round(gy0) - oy,
        Math.round(gz0) - oz,
        Math.round(gx1) - ox,
        Math.round(gy1) - oy,
        Math.round(gz1) - oz,
        color,
        mat
      );
    },
    clear(gx, gy, gz) {
      g.clear(Math.round(gx) - ox, Math.round(gy) - oy, Math.round(gz) - oz);
    },
    clearBox(gx0, gy0, gz0, gx1, gy1, gz1) {
      g.clearBox(
        Math.round(gx0) - ox,
        Math.round(gy0) - oy,
        Math.round(gz0) - oz,
        Math.round(gx1) - ox,
        Math.round(gy1) - oy,
        Math.round(gz1) - oz
      );
    },
    ellipsoid(gcx, gcy, gcz, rx, ry, rz, color, mat = 1) {
      g.ellipsoid(gcx - ox, gcy - oy, gcz - oz, rx, ry, rz, color, mat);
    },
    set(gx, gy, gz, color, mat = 1) {
      const lx = Math.round(gx) - ox;
      const ly = Math.round(gy) - oy;
      const lz = Math.round(gz) - oz;
      const c = typeof color === 'function' ? color(lx, ly, lz) : color;
      g.set(lx, ly, lz, c, mat);
    },
    strand(pts, color, r = 0, mat = 1) {
      strand(
        g,
        pts.map(([x, y, z]) => [x - ox, y - oy, z - oz]),
        color,
        r,
        mat
      );
    },
  };
}

/* ============================================================================
 * Articulated Biped Locomotion, Strike, Tail Sway & Battle-Cry Solver
 * ========================================================================== */

function solveRaceBipedPose(n, t, clip) {
  const { name, rotation: r, side } = n;
  const isRun = clip === 'run';
  const isWalk = clip === 'walk';
  const pace = 4 * (isRun ? 1.85 : 1);
  const beat = t * pace;

  if (isWalk || isRun) {
    const stride = isRun ? 0.68 : 0.38;
    const armPhase = name.includes('_L_') ? 0 : Math.PI;
    const armSwing = Math.sin(beat + armPhase);
    if (name === 'arm_L_upper' || name === 'arm_R_upper') {
      r.x = stride * 0.85 * armSwing;
      r.z = side * 0.08;
    } else if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x = -(isRun ? 0.55 : 0.25) + Math.min(0, armSwing * stride * 0.5);
    } else if (name === 'foot_L' || name === 'foot_R') {
      const legPhase = name.endsWith('_L') ? Math.PI : 0;
      r.x = -stride * 0.35 * Math.cos(beat + legPhase);
    } else if (name === 'torso') {
      r.y = 0.12 * stride * Math.sin(beat);
    } else if (name === 'tail_0') {
      r.y = stride * 0.45 * Math.sin(beat);
      r.x = 0.12 + 0.08 * Math.cos(beat * 2);
    } else if (name === 'tail_1') {
      r.y = stride * 0.62 * Math.sin(beat - 0.65);
      r.x = 0.16 * Math.sin(beat * 2);
    }
  } else if (clip === 'attack') {
    const strike = Math.sin(5 * t);
    if (name === 'torso') {
      r.y = -0.34 * strike;
    } else if (name === 'arm_R_upper') {
      r.x = -0.95 - 0.55 * strike;
      r.z = 0.18;
    } else if (name === 'arm_R_lower') {
      r.x = -0.45 + 0.35 * strike;
    } else if (name === 'arm_L_upper') {
      r.x = -0.35 + 0.25 * strike;
      r.z = -0.22;
    } else if (name === 'leg_L_upper') {
      r.x = -0.22 * Math.abs(strike);
    } else if (name === 'leg_R_upper') {
      r.x = 0.22 * Math.abs(strike);
    } else if (name === 'tail_0') {
      r.y = 0.35 * strike;
      r.x = -0.18 * Math.abs(strike);
    } else if (name === 'tail_1') {
      r.y = 0.48 * Math.sin(5 * t - 0.5);
    }
  } else if (clip === 'roar') {
    const surge = 0.6 + 0.4 * Math.sin(4 * t);
    if (name === 'torso') {
      r.x = -0.16 * surge;
    } else if (name === 'head') {
      r.x = -0.24 * surge;
    } else if (name === 'jaw') {
      r.x = 0.52 + 0.24 * Math.sin(5 * t);
    } else if (name === 'arm_L_upper' || name === 'arm_R_upper') {
      r.x = -0.78 - 0.22 * Math.sin(4 * t);
      r.z = side * (0.38 + 0.12 * surge);
    } else if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x = -0.52 - 0.15 * Math.cos(4 * t);
    } else if (name === 'tail_0') {
      r.x = 0.28 * surge;
      r.y = 0.22 * Math.sin(4 * t);
    } else if (name === 'tail_1') {
      r.x = 0.36 * surge;
      r.y = 0.32 * Math.cos(4 * t);
    }
  } else {
    if (name === 'arm_L_upper' || name === 'arm_R_upper') {
      r.z = side * (0.06 + 0.025 * Math.sin(2 * t));
      r.x = 0.03 * Math.cos(2 * t + side);
    } else if (name === 'arm_L_lower' || name === 'arm_R_lower') {
      r.x = -0.10 - 0.03 * Math.sin(2 * t);
    } else if (name === 'tail_0') {
      r.y = 0.14 * Math.sin(2 * t);
      r.x = 0.05 * Math.cos(2 * t);
    } else if (name === 'tail_1') {
      r.y = 0.22 * Math.sin(2 * t - 0.6);
      r.x = 0.07 * Math.sin(2 * t);
    }
  }
}

/* ============================================================================
 * Shared Material Library
 * ========================================================================== */

const M = Object.freeze({
  gold: paint('metal', 0xe2af42),
  brightGold: paint('metal', 0xf6d365),
  bronze: paint('metal', 0xb57c38),
  copper: paint('metal', 0xb86236),
  silver: paint('metal', 0xd8e2ee),
  starSteel: paint('metal', 0x93b4d1),
  steel: paint('metal', 0xaab5c4),
  darkIron: paint('metal', 0x323742),
  obsidian: paint('ashlar', 0x22202a),
  soleDark: paint('ashlar', 0x26262c),

  leather: paint('timber', 0x6e472b),
  darkLeather: paint('timber', 0x3b2618),
  russetLeather: paint('timber', 0x8a4326),
  woodBead: paint('timber', 0x85532f),
  ivoryBone: paint('endgrain', 0xebe1c8),
  linen: paint('silk', 0xeee5d3),
  whiteSilk: paint('silk', 0xf4f6fa),
  polarFur: paint('fur', 0xe8edf2),
  wolfFur: paint('fur', 0x7c7265),
  mossGreen: paint('thatch', 0x457d3b),
  leafBright: paint('thatch', 0x65a34e),

  glowGold: paint('glaze', 0xffd454),
  glowCyan: paint('glaze', 0x4de8ff),
  glowCrimson: paint('glaze', 0xf43f5e),
  glowViolet: paint('glaze', 0xc084fc),
  glowSpore: paint('glaze', 0x34f5c5),
  glowAmber: paint('glaze', 0xff9e2c),
});

/* ============================================================================
 * Parameterized Multi-Proportion Biped Rig Builder (16 to 18 Bones)
 * ========================================================================== */

function buildRaceBipedCharacter(id, ctx, cfg) {
  const {
    vs,
    prop,
    mats,
    hooks = {},
  } = cfg;

  const {
    ankleY,
    kneeY,
    hipY,
    waistY,
    shoulderY,
    neckY,
    headY,
    headRx,
    headRy,
    headRz,
    hipX,
    legR,
    pelvisRx,
    pelvisRz,
    waistRx,
    chestRx,
    chestRz,
    shX,
    elbowY,
    handY,
    armR,
    footLen,
    stepZ = 2,
  } = prop;

  const {
    skin,
    skinShade,
    hair,
    tunicMain,
    tunicSub,
    beltMat,
    trimMetal,
    trouser,
    boot,
    bracer,
    eyeHex,
    eyeGlow = false,
  } = mats;

  const { bone, complete } = rig(id, vs, 'biped', ctx, { solve: solveRaceBipedPose });

  bone('root', null, [0, 0, 0]);

  // 1. Pelvis, belt & tassets/skirts
  const pelMidY = Math.round((hipY + waistY) * 0.5);
  bone('pelvis', 'root', [0, pelMidY, 0], [44, 32, 36], [22, 14, 18], (g, ax, ay, az) => {
    const w = makeGlobalBoneWriter(g, [0, pelMidY, 0], [ax, ay, az]);
    w.ellipsoid(0, pelMidY, 0, pelvisRx + 0.8, (waistY - hipY) * 0.6 + 1.5, pelvisRz + 0.6, tunicMain);
    w.box(-pelvisRx, hipY - 2, -pelvisRz, pelvisRx, waistY, pelvisRz, tunicMain);
    // Belt & buckle
    w.box(-pelvisRx - 1, waistY - 3, -pelvisRz - 1, pelvisRx + 1, waistY, pelvisRz + 1, beltMat);
    w.box(-2, waistY - 3, pelvisRz + 1, 2, waistY, pelvisRz + 2, trimMetal, MAT_METAL);
    hooks.pelvis?.(w, prop, mats);
    pruneToLargestComponent(g);
  });

  // 2. Torso, cuirass/robe/coat & shoulder bridge
  bone('torso', 'pelvis', [0, waistY, 0], [56, 50, 46], [28, 6, 24], (g, ax, ay, az) => {
    const w = makeGlobalBoneWriter(g, [0, waistY, 0], [ax, ay, az]);
    const midTorsoY = Math.round((waistY + shoulderY) * 0.48);
    w.box(-waistRx, waistY, -chestRz + 1, waistRx, midTorsoY, chestRz - 1, tunicMain);
    w.box(-chestRx, midTorsoY, -chestRz, chestRx, shoulderY + 1, chestRz, tunicMain);
    w.ellipsoid(0, Math.round((midTorsoY + shoulderY) * 0.52), 0.5, chestRx + 0.6, (shoulderY - midTorsoY) * 0.62, chestRz + 0.8, tunicMain);
    // Solid shoulder socket bridge out to `x = +-(shX - 1)` and neck base up to `neckY`
    w.box(-(shX - 1), shoulderY - 3, -3, shX - 1, shoulderY + 1, 3, tunicSub);
    w.box(-3, shoulderY, -2, 3, neckY, 2, tunicSub);
    hooks.torso?.(w, prop, mats);
    pruneToLargestComponent(g);
  });

  // 3. Neck (`y = neckY .. headY`)
  bone('neck_0', 'torso', [0, neckY, 0], [22, 18, 22], [11, 3, 11], (g, ax, ay, az) => {
    const w = makeGlobalBoneWriter(g, [0, neckY, 0], [ax, ay, az]);
    const nr = Math.max(3, Math.round(headRx * 0.52));
    w.box(-nr, neckY, -nr, nr, headY + 1, nr - 1, skinShade);
    hooks.neck?.(w, prop, mats);
    pruneToLargestComponent(g);
  });

  // 4. Head, face, racial ears/horns/crowns/caps (`y = headY .. top`)
  bone('head', 'neck_0', [0, headY, 0], [58, 52, 54], [29, 6, 26], (g, ax, ay, az) => {
    const w = makeGlobalBoneWriter(g, [0, headY, 0], [ax, ay, az]);
    const cy = headY + Math.round(headRy);
    w.ellipsoid(0, cy, 0, headRx + 0.6, headRy + 0.6, headRz + 0.6, skin);
    w.box(-headRx + 2, headY - 1, -headRz + 2, headRx - 2, headY + 3, headRz - 2, skinShade);

    if (!hooks.replaceFace) {
      const fz = headRz;
      const eyeY = cy - 1;
      const eyeProfile = RACE_EYE_PROFILES[id];
      const outerMag = Math.min(5, Math.max(3, headRx - 2));
      // Nose bridge & Option B recessed micro-voxel eyes with brow overhang and eyelid shutters
      w.box(-1, eyeY - 2, fz, 1, eyeY + 1, fz + 1, skin);
      for (const s of [-1, 1]) {
        sculptOptionBEyeFront(w, {
          xInner: s * 2,
          xOuter: s * outerMag,
          eyeY,
          faceZ: fz,
          irisHex: eyeProfile?.irisHex ?? eyeHex,
          eyelidHex: eyeProfile?.eyelidHex ?? skinShade,
          browColor: hair || skinShade,
          pupilShape: eyeProfile?.pupilShape ?? 'Round',
          nocturnal: Boolean(eyeProfile?.nocturnal),
        });
      }
    }
    hooks.head?.(w, prop, mats, cy);
    pruneToLargestComponent(g);
  });

  // 5. Jaw, chin, tusks, draconic lower jaw, or braided dwarven beards (`parent: 'head'`)
  bone('jaw', 'head', [0, headY, 2], [38, 42, 38], [19, 26, 14], (g, ax, ay, az) => {
    const w = makeGlobalBoneWriter(g, [0, headY, 2], [ax, ay, az]);
    const jw = Math.max(3, headRx - 2);
    w.box(-jw, headY - 1, -1, jw, headY + 2, headRz - 1, skin);
    w.box(-jw + 1, headY - 2, 1, jw - 1, headY, headRz, skinShade);
    hooks.jaw?.(w, prop, mats);
    pruneToLargestComponent(g);
  });

  // 6-9. Left & Right Upper Arms + Forearms/Hands
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const armX = s * (shX + Math.round(armR));

    bone(`arm_${side}_upper`, 'torso', [s * shX, shoulderY - 1, 0], [28, 36, 28], [14, 26, 14], (g, ax, ay, az) => {
      const w = makeGlobalBoneWriter(g, [s * shX, shoulderY - 1, 0], [ax, ay, az]);
      const xIn = Math.min(s * (shX - 1), s * (shX + Math.round(armR * 2)));
      const xOut = Math.max(s * (shX - 1), s * (shX + Math.round(armR * 2)));
      // Shoulder pauldron/sleeve cap & upper arm down to elbowY
      w.ellipsoid(armX, shoulderY - 1, 0, armR + 1.4, 3.6, armR + 1.6, tunicSub);
      w.box(xIn, shoulderY - 3, -3, xOut, shoulderY + 1, 3, tunicSub);
      w.ellipsoid(armX, Math.round((elbowY + shoulderY) * 0.5), 0, armR + 0.4, (shoulderY - elbowY) * 0.55, armR + 0.6, tunicMain);
      w.box(Math.min(armX - armR, armX + armR), elbowY, -armR, Math.max(armX - armR, armX + armR), shoulderY - 1, armR, tunicMain);
      hooks.upperArm?.(w, s, armX, prop, mats);
      pruneToLargestComponent(g);
    });

    bone(`arm_${side}_lower`, `arm_${side}_upper`, [armX, elbowY, 0], [28, 38, 28], [14, 28, 14], (g, ax, ay, az) => {
      const w = makeGlobalBoneWriter(g, [armX, elbowY, 0], [ax, ay, az]);
      const x0 = Math.round(armX - armR);
      const x1 = Math.round(armX + armR);
      const wristY = handY + 5;
      // Forearm bracer/vambrace
      w.ellipsoid(armX, Math.round((wristY + elbowY) * 0.5), 0.5, armR + 0.5, (elbowY - wristY) * 0.55 + 1, armR + 0.8, bracer);
      w.box(x0, wristY, -armR, x1, elbowY + 1, armR, bracer);
      w.box(x0, wristY + 1, -armR - 1, x1, wristY + 2, armR + 1, trimMetal, MAT_METAL);
      // Sculpted hand, fingers & thumb (`y = handY .. wristY`)
      w.box(x0, handY + 1, -2, x1, wristY, 2, skin);
      for (const fz of [-2, 0, 2]) {
        w.box(x0, handY, fz, x1, handY + 1, fz, skinShade);
      }
      const thumbX = s < 0 ? x1 : x0;
      w.box(thumbX, handY + 2, 2, thumbX, handY + 4, 3, skinShade);
      hooks.lowerArm?.(w, s, armX, prop, mats);
      pruneToLargestComponent(g);
    });
  }

  // 10-15. Left & Right Thighs, Shins/Greaves & Grounded Boots/Talons (`y = 0 .. hipY`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * hipX;
    const sz = s < 0 ? stepZ : -stepZ;
    const x0 = Math.round(lx - legR);
    const x1 = Math.round(lx + legR);

    bone(`leg_${side}_upper`, 'pelvis', [lx, hipY, sz], [26, 40, 28], [13, 32, 14], (g, ax, ay, az) => {
      const w = makeGlobalBoneWriter(g, [lx, hipY, sz], [ax, ay, az]);
      w.ellipsoid(lx, Math.round((kneeY + hipY) * 0.5), sz, legR + 1.0, (hipY - kneeY) * 0.55 + 1, legR + 1.2, trouser);
      w.box(x0, kneeY, sz - legR, x1, hipY + 1, sz + legR, trouser);
      // Knee guard
      w.ellipsoid(lx, kneeY + 2, sz + legR, legR * 0.85, 2.8, 2.0, boot);
      hooks.upperLeg?.(w, s, lx, sz, prop, mats);
      pruneToLargestComponent(g);
    });

    bone(`leg_${side}_lower`, `leg_${side}_upper`, [lx, kneeY, sz], [26, 38, 28], [13, 30, 14], (g, ax, ay, az) => {
      const w = makeGlobalBoneWriter(g, [lx, kneeY, sz], [ax, ay, az]);
      const cuffY = Math.round(ankleY + (kneeY - ankleY) * 0.68);
      w.box(x0, cuffY, sz - legR, x1, kneeY + 1, sz + legR, trouser);
      w.box(x0 - 1, cuffY - 2, sz - legR - 1, x1 + 1, cuffY + 1, sz + legR + 1, boot);
      w.ellipsoid(lx, Math.round((ankleY + cuffY) * 0.5), sz, legR + 0.6, (cuffY - ankleY) * 0.58, legR + 0.8, boot);
      w.box(x0, ankleY, sz - legR, x1, cuffY, sz + legR, boot);
      hooks.lowerLeg?.(w, s, lx, sz, prop, mats);
      pruneToLargestComponent(g);
    });

    bone(`foot_${side}`, `leg_${side}_lower`, [lx, ankleY, sz], [26, 20, 36], [13, 12, 14], (g, ax, ay, az) => {
      const w = makeGlobalBoneWriter(g, [lx, ankleY, sz], [ax, ay, az]);
      w.box(x0, 2, sz - legR - 1, x1, ankleY + 1, sz + legR + 1, boot);
      w.box(x0, 2, sz + legR + 1, x1, Math.max(4, ankleY - 2), sz + footLen, boot);
      w.box(x0, 0, sz - legR - 1, x1, 1, sz + footLen, M.soleDark);
      hooks.foot?.(w, s, lx, sz, x0, x1, prop, mats);
      pruneToLargestComponent(g);
    });
  }

  // Optional 16-17. Articulated 2-Segment Tail (`tail_0`, `tail_1`) for tailed lineages
  if (hooks.tail) {
    hooks.tail(bone, prop, mats);
  }

  return complete();
}

/* ============================================================================
 * 15 Bespoke Playable Race Definitions & Cultural Sculpting Hooks
 * ========================================================================== */

// 1. Emerald Bough Wood Elf (`c2_rc_race_wood_elf`, vs = 0.014m, ~1.75m)
function buildRaceWoodElf(id, ctx) {
  const honeySkin = paint('plaster', 0xd9aa82);
  const honeyShade = paint('plaster', 0xc28f67);
  const mossChestnutHair = paint('fur', 0x3b591c);
  const forestJerkin = paint('silk', 0x2d6124);
  const sageTunic = paint('silk', 0x8ea672);
  const barkLeather = paint('timber', 0x5c3b22);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.014,
    prop: {
      ankleY: 9, kneeY: 33, hipY: 60, waistY: 70, shoulderY: 98, neckY: 100, headY: 106,
      headRx: 6, headRy: 8, headRz: 6,
      hipX: 5, legR: 3, pelvisRx: 9, pelvisRz: 5, waistRx: 8, chestRx: 10, chestRz: 5,
      shX: 12, elbowY: 81, handY: 58, armR: 3, footLen: 10, stepZ: 3,
    },
    mats: {
      skin: honeySkin, skinShade: honeyShade, hair: mossChestnutHair,
      tunicMain: forestJerkin, tunicSub: sageTunic, beltMat: barkLeather,
      trimMetal: M.bronze, trouser: paint('silk', 0x384a2a), boot: barkLeather,
      bracer: barkLeather, eyeHex: 0x16a34a,
    },
    hooks: {
      pelvis(w) {
        // Ranger leaf-cut split tunic skirts & carved wooden herb pouch
        w.box(-10, 54, -5, -4, 62, 5, sageTunic);
        w.box(4, 54, -5, 10, 62, 5, sageTunic);
        w.box(9, 59, -2, 12, 66, 4, barkLeather);
        w.ellipsoid(0, 68, 6, 2.5, 2.0, 1.4, M.leafBright);
      },
      torso(w) {
        // Crossed leather quiver strap, leaf-laced chest V-plastron & woodland moss cloak
        w.box(-4, 73, 5, 4, 95, 5, sageTunic);
        w.strand([[-9, 97, 5], [8, 72, 6]], barkLeather, 1.3);
        for (let cy = 58; cy <= 97; cy += 1) {
          const t = (97 - cy) / 39;
          const hw = Math.round(8 + t * 4);
          const zb = -6 - Math.round(t * 7);
          w.box(-hw, cy, zb, hw, cy, Math.min(-5, zb + 2), cy < 62 ? M.leafBright : forestJerkin);
        }
      },
      upperArm(w, s, armX) {
        // Leaf-carved supple leather pauldron overlapping upper bicep
        w.ellipsoid(armX + s, 97, 0, 4.8, 3.6, 4.8, barkLeather);
        w.strand([[armX - s * 2, 99, 3], [armX + s * 3, 94, 4]], M.leafBright, 1.2);
      },
      head(w, _p, _m, cy) {
        // Long horizontal pointed wood-elf ears (`x = +-13`)
        for (const s of [-1, 1]) {
          w.strand([[s * 6, cy - 1, 0], [s * 11, cy, -1], [s * 14, cy + 1, -3]], honeySkin, 1.4);
          w.strand([[s * 7, cy - 2, 0], [s * 12, cy - 1, -2]], honeyShade, 1.0);
        }
        // Chestnut-green hair braided with tender green leaves & wooden beads cascading down back & temples
        w.ellipsoid(0, cy + 4, -1, 7.2, 5.2, 7.2, mossChestnutHair);
        w.box(-7, headTop(cy, -7), -8, 7, cy + 4, -4, mossChestnutHair);
        for (const s of [-1, 1]) {
          w.strand([[s * 6, cy + 3, 2], [s * 7, cy - 5, 3], [s * 6, cy - 11, 2]], mossChestnutHair, 1.4);
          w.ellipsoid(s * 6, cy - 6, 3, 1.8, 1.8, 1.8, M.woodBead);
          w.ellipsoid(s * 5, cy + 5, 4, 2.4, 1.6, 2.0, M.leafBright);
        }
      },
    },
  });
}

function headTop(cy, offset) {
  return cy + offset;
}

// 2. Astral Observatory High Elf (`c2_rc_race_astral_high_elf`, vs = 0.0145m, ~1.84m)
function buildRaceAstralHighElf(id, ctx) {
  const porcelainSkin = paint('plaster', 0xf3dfd0);
  const porcelainShade = paint('plaster', 0xdcc2af);
  const silverGoldHair = paint('silk', 0xede6c9);
  const astralNavy = paint('silk', 0x1e2c6e);
  const ivoryRobe = paint('silk', 0xebe8df);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.0145,
    prop: {
      ankleY: 9, kneeY: 34, hipY: 62, waistY: 72, shoulderY: 100, neckY: 102, headY: 108,
      headRx: 6, headRy: 8, headRz: 6,
      hipX: 5, legR: 3, pelvisRx: 9, pelvisRz: 5, waistRx: 8, chestRx: 10, chestRz: 5,
      shX: 12, elbowY: 83, handY: 59, armR: 3, footLen: 10, stepZ: 2,
    },
    mats: {
      skin: porcelainSkin, skinShade: porcelainShade, hair: silverGoldHair,
      tunicMain: astralNavy, tunicSub: ivoryRobe, beltMat: M.gold,
      trimMetal: M.brightGold, trouser: paint('silk', 0x17204a), boot: paint('timber', 0x3b4459),
      bracer: M.brightGold, eyeHex: 0x38bdf8, eyeGlow: true,
    },
    hooks: {
      pelvis(w) {
        // Double-layered deep-blue & gold-bordered ceremonial arcanist robe skirts (`y = 40..69`)
        for (const s of [-1, 1]) {
          w.box(s < 0 ? -10 : 3, 44, -6, s < 0 ? -3 : 10, 68, 6, astralNavy);
          w.box(s < 0 ? -10 : 9, 44, -6, s < 0 ? -9 : 10, 68, 6, M.brightGold, MAT_METAL);
        }
        w.box(-3, 48, 5, 3, 68, 6, ivoryRobe);
        w.ellipsoid(0, 70, 6, 2.4, 2.8, 1.5, M.glowCyan, MAT_GLOW);
      },
      torso(w) {
        // High standing arcane collar, ivory-and-gold chest stole & flowing starlight back mantle
        w.box(-4, 72, 5, 4, 99, 6, ivoryRobe);
        w.box(-1, 74, 6, 1, 98, 6, M.brightGold, MAT_METAL);
        w.box(-7, 98, -6, 7, 104, -2, M.brightGold, MAT_METAL);
        for (let cy = 54; cy <= 99; cy += 1) {
          const t = (99 - cy) / 45;
          const hw = Math.round(9 + t * 4);
          const zb = -6 - Math.round(t * 6);
          w.box(-hw, cy, zb, hw, cy, Math.min(-5, zb + 2), cy <= 56 ? M.brightGold : astralNavy);
        }
      },
      upperArm(w, s, armX) {
        w.ellipsoid(armX + s, 99, 0, 4.6, 3.2, 4.6, ivoryRobe);
        w.box(Math.min(armX - 3, armX + 4 * s), 98, -3, Math.max(armX - 3, armX + 4 * s), 100, 3, M.brightGold, MAT_METAL);
      },
      head(w, _p, _m, cy) {
        // Long upward-swept high-elf ears (`x = +-13, sweeping up +4`)
        for (const s of [-1, 1]) {
          w.strand([[s * 6, cy - 1, 0], [s * 11, cy + 2, -1], [s * 14, cy + 5, -3]], porcelainSkin, 1.4);
        }
        // Flowing silver-gold hair & radiant starburst golden circlet (`y = cy+4..cy+11`)
        w.ellipsoid(0, cy + 4, -1, 7.2, 5.2, 7.2, silverGoldHair);
        w.box(-7, cy - 10, -8, 7, cy + 4, -4, silverGoldHair);
        w.box(-7, cy + 3, -5, 7, cy + 5, 6, M.brightGold, MAT_METAL);
        w.strand([[0, cy + 4, 6], [0, cy + 11, 6]], M.brightGold, 1.2, MAT_METAL);
        w.ellipsoid(0, cy + 6, 7, 1.6, 2.2, 1.4, M.glowCyan, MAT_GLOW);
      },
    },
  });
}

// 3. Subterranean Obsidian Dark Elf (`c2_rc_race_underdark_drow`, vs = 0.014m, ~1.72m)
function buildRaceUnderdarkDrow(id, ctx) {
  const slateVioletSkin = paint('plaster', 0x57506b);
  const slateShade = paint('plaster', 0x423c54);
  const snowHair = paint('silk', 0xf4f6fb);
  const obsidianArmor = paint('timber', 0x201d2e);
  const darkSilver = paint('metal', 0x9aa5b8);
  const webSilk = paint('silk', 0x5b2c82);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.014,
    prop: {
      ankleY: 9, kneeY: 32, hipY: 59, waistY: 69, shoulderY: 96, neckY: 98, headY: 104,
      headRx: 6, headRy: 8, headRz: 6,
      hipX: 5, legR: 3, pelvisRx: 9, pelvisRz: 5, waistRx: 7, chestRx: 10, chestRz: 5,
      shX: 12, elbowY: 80, handY: 57, armR: 3, footLen: 10, stepZ: 3,
    },
    mats: {
      skin: slateVioletSkin, skinShade: slateShade, hair: snowHair,
      tunicMain: obsidianArmor, tunicSub: webSilk, beltMat: darkSilver,
      trimMetal: darkSilver, trouser: paint('silk', 0x161522), boot: obsidianArmor,
      bracer: obsidianArmor, eyeHex: 0xf43f5e, eyeGlow: true,
    },
    hooks: {
      pelvis(w) {
        // Asymmetric assassin tassets & twin curved dagger sheaths at hips
        w.box(-10, 52, -5, -4, 66, 5, webSilk);
        w.box(4, 52, -5, 10, 66, 5, webSilk);
        w.strand([[-11, 67, -2], [-12, 56, 4]], darkSilver, 1.3, MAT_METAL);
        w.strand([[11, 67, -2], [12, 56, 4]], darkSilver, 1.3, MAT_METAL);
      },
      torso(w) {
        // Dark-silver spider-silk web lattice across obsidian breastplate & high shadow-cloak collar
        w.strand([[-8, 94, 5], [0, 82, 6], [8, 94, 5]], darkSilver, 1.0, MAT_METAL);
        w.strand([[-7, 74, 5], [0, 82, 6], [7, 74, 5]], darkSilver, 1.0, MAT_METAL);
        w.ellipsoid(0, 84, 6, 2.0, 2.4, 1.4, M.glowCrimson, MAT_GLOW);
        w.box(-7, 95, -6, 7, 102, -2, webSilk);
        for (let cy = 56; cy <= 95; cy += 1) {
          const t = (95 - cy) / 39;
          const hw = Math.round(8 + t * 4);
          const zb = -6 - Math.round(t * 6);
          w.box(-hw, cy, zb, hw, cy, Math.min(-5, zb + 2), cy % 7 === 0 ? darkSilver : webSilk);
        }
      },
      upperArm(w, s, armX) {
        // Segmented obsidian-and-silver arachnid shoulder lames
        w.ellipsoid(armX + s, 95, 0, 4.8, 3.5, 4.8, obsidianArmor);
        w.box(Math.min(armX - 2, armX + 4 * s), 94, -4, Math.max(armX - 2, armX + 4 * s), 96, 4, darkSilver, MAT_METAL);
      },
      lowerLeg(w, _s, lx, sz) {
        // Ribbed silver assassin shin-guards
        w.box(lx - 2, 12, sz + 3, lx + 2, 26, sz + 4, darkSilver, MAT_METAL);
      },
      head(w, _p, _m, cy) {
        // Swept dark-elf pointed ears with silver cuffs + flowing snow-white hair crest
        for (const s of [-1, 1]) {
          w.strand([[s * 6, cy - 1, 0], [s * 11, cy + 1, -2], [s * 14, cy + 3, -4]], slateVioletSkin, 1.4);
          w.set(s * 10, cy, -1, darkSilver, MAT_METAL);
          w.strand([[s * 6, cy + 3, 3], [s * 6, cy - 8, 3]], snowHair, 1.3);
        }
        w.ellipsoid(0, cy + 4, -1, 7.2, 5.4, 7.4, snowHair);
        w.box(-7, cy - 9, -8, 7, cy + 5, -4, snowHair);
        w.box(-3, cy + 3, 5, 2, cy + 5, 7, snowHair);
      },
    },
  });
}

// 4. Copperanvil Mountain Shield Dwarf (`c2_rc_race_copperanvil_shield_dwarf`, vs = 0.012m, ~1.40m)
function buildRaceShieldDwarf(id, ctx) {
  const ruddySkin = paint('plaster', 0xd69f78);
  const ruddyShade = paint('plaster', 0xbd835c);
  const copperBeard = paint('fur', 0x9e3814);
  const heavySteel = paint('metal', 0x647082);
  const forgeLeather = paint('timber', 0x573720);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.012,
    prop: {
      ankleY: 8, kneeY: 25, hipY: 45, waistY: 57, shoulderY: 87, neckY: 89, headY: 94,
      headRx: 7, headRy: 9, headRz: 7,
      hipX: 7, legR: 4, pelvisRx: 13, pelvisRz: 7, waistRx: 12, chestRx: 15, chestRz: 8,
      shX: 17, elbowY: 70, handY: 48, armR: 4, footLen: 11, stepZ: 2,
    },
    mats: {
      skin: ruddySkin, skinShade: ruddyShade, hair: copperBeard,
      tunicMain: heavySteel, tunicSub: forgeLeather, beltMat: forgeLeather,
      trimMetal: M.gold, trouser: paint('timber', 0x363e4a), boot: M.darkIron,
      bracer: heavySteel, eyeHex: 0x3b4d63,
    },
    hooks: {
      pelvis(w) {
        // Riveted thick leather & iron-plated forge war-kilt (`y = 35..56`) + massive brass anvil belt buckle
        w.box(-14, 36, -8, 14, 54, 8, forgeLeather);
        w.clearBox(-3, 36, 4, 3, 44, 9);
        for (const kx of [-11, -6, 6, 11]) {
          w.box(kx - 1, 38, 8, kx + 1, 52, 9, heavySteel, MAT_METAL);
        }
        w.box(-5, 52, 8, 5, 58, 10, M.gold, MAT_METAL);
      },
      torso(w) {
        // Broad barrel-chested steel breastplate with bronze trim & crossed leather forge-apron straps
        w.box(-13, 60, 7, 13, 84, 9, heavySteel, MAT_METAL);
        w.box(-14, 82, -8, 14, 87, 8, M.bronze, MAT_METAL);
      },
      upperArm(w, s, armX) {
        // Heavy tiered steel fortress pauldrons with brass rim
        w.ellipsoid(armX + s * 2, 86, 0, 6.5, 5.2, 6.8, heavySteel, MAT_METAL);
        w.box(Math.min(armX - 4, armX + 7 * s), 83, -6, Math.max(armX - 4, armX + 7 * s), 85, 6, M.gold, MAT_METAL);
      },
      head(w, _p, _m, cy) {
        // Broad dwarven nose, thick copper eyebrows, braided hair & steel brow-guard
        w.ellipsoid(0, cy - 1, 8, 2.2, 2.0, 2.2, ruddySkin);
        w.box(-7, cy + 2, 7, -2, cy + 3, 8, copperBeard);
        w.box(2, cy + 2, 7, 7, cy + 3, 8, copperBeard);
        w.ellipsoid(0, cy + 4, -1, 8.2, 6.5, 8.2, copperBeard);
        w.box(-8, cy - 8, -9, 8, cy + 5, -4, copperBeard);
        w.box(-8, cy + 4, -6, 8, cy + 7, 8, heavySteel, MAT_METAL);
        w.box(-3, cy + 5, 8, 3, cy + 9, 9, M.gold, MAT_METAL);
        for (const s of [-1, 1]) {
          w.box(s * 8, cy - 2, -1, s * 8, cy + 2, 2, ruddyShade);
        }
      },
      jaw(w) {
        // Thick copper-red triple-braided long beard clasped with brass rings (`y = 70..96, z = 6..12`)!
        w.ellipsoid(0, 92, 6, 7.2, 4.5, 5.0, copperBeard);
        for (const [bx, botY] of [[-5, 74], [0, 69], [5, 74]]) {
          w.strand([[bx, 91, 8], [bx, 81, 10], [bx, botY, 10]], copperBeard, 2.3);
          w.box(bx - 2, botY + 4, 8, bx + 2, botY + 6, 12, M.gold, MAT_METAL);
          w.box(bx - 2, botY + 11, 8, bx + 2, botY + 13, 12, M.bronze, MAT_METAL);
        }
      },
    },
  });
}

// 5. Deepforge Geothermal Gold Dwarf (`c2_rc_race_deepforge_gold_dwarf`, vs = 0.012m, ~1.38m)
function buildRaceGoldDwarf(id, ctx) {
  const bronzeSkin = paint('plaster', 0xc2875a);
  const bronzeShade = paint('plaster', 0xa66e44);
  const jetBeard = paint('fur', 0x221d1b);
  const basaltMail = paint('metal', 0x32353f);
  const furnaceCrimson = paint('silk', 0x852519);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.012,
    prop: {
      ankleY: 8, kneeY: 24, hipY: 44, waistY: 56, shoulderY: 85, neckY: 87, headY: 92,
      headRx: 7, headRy: 9, headRz: 7,
      hipX: 7, legR: 4, pelvisRx: 13, pelvisRz: 7, waistRx: 12, chestRx: 15, chestRz: 8,
      shX: 17, elbowY: 68, handY: 47, armR: 4, footLen: 11, stepZ: 2,
    },
    mats: {
      skin: bronzeSkin, skinShade: bronzeShade, hair: jetBeard,
      tunicMain: basaltMail, tunicSub: furnaceCrimson, beltMat: M.brightGold,
      trimMetal: M.brightGold, trouser: paint('silk', 0x451a0c), boot: basaltMail,
      bracer: M.brightGold, eyeHex: 0xf59e0b,
    },
    hooks: {
      pelvis(w) {
        // Ceremonial heavy chainmail & red-gold geometric rune apron (`y = 33..55`)
        w.box(-13, 35, -8, 13, 53, 8, basaltMail, MAT_METAL);
        w.box(-6, 33, 8, 6, 54, 9, furnaceCrimson);
        w.box(-5, 35, 9, 5, 37, 10, M.brightGold, MAT_METAL);
        w.box(-2, 38, 9, 2, 51, 10, M.brightGold, MAT_METAL);
      },
      torso(w) {
        // Basalt chainmail robe inlaid with geometric red-gold runes & crimson forge-master cape
        w.box(-12, 59, 7, 12, 83, 9, basaltMail, MAT_METAL);
        w.box(-10, 78, 9, 10, 81, 10, M.brightGold, MAT_METAL);
        for (let cy = 40; cy <= 84; cy += 1) {
          const t = (84 - cy) / 44;
          const hw = Math.round(12 + t * 3);
          const zb = -8 - Math.round(t * 5);
          w.box(-hw, cy, zb, hw, cy, Math.min(-7, zb + 2), cy <= 43 ? M.brightGold : furnaceCrimson);
        }
      },
      upperArm(w, s, armX) {
        w.ellipsoid(armX + s * 2, 84, 0, 6.2, 5.0, 6.5, basaltMail, MAT_METAL);
        w.box(Math.min(armX - 3, armX + 6 * s), 82, -5, Math.max(armX - 3, armX + 6 * s), 85, 5, M.brightGold, MAT_METAL);
      },
      head(w, _p, _m, cy) {
        // Dignified golden geometric brow crown circlet (`y = cy+3..cy+10`)
        w.ellipsoid(0, cy - 1, 8, 2.2, 2.0, 2.2, bronzeSkin);
        w.ellipsoid(0, cy + 4, -1, 8.2, 6.5, 8.2, jetBeard);
        w.box(-8, cy - 8, -9, 8, cy + 5, -4, jetBeard);
        w.box(-8, cy + 3, -7, 8, cy + 6, 8, M.brightGold, MAT_METAL);
        for (const cxOff of [-5, 0, 5]) {
          w.box(cxOff - 1, cy + 6, 7, cxOff + 1, cy + (cxOff === 0 ? 10 : 8), 8, M.brightGold, MAT_METAL);
        }
        w.set(0, cy + 7, 9, M.glowAmber, MAT_GLOW);
      },
      jaw(w) {
        // Squared twin-braided jet-black & gold-banded royal forge beard (`y = 68..94`)
        w.box(-7, 86, 4, 7, 93, 10, jetBeard);
        for (const s of [-1, 1]) {
          w.box(s * 4 - 2, 68, 7, s * 4 + 2, 88, 11, jetBeard);
          w.box(s * 4 - 3, 72, 7, s * 4 + 3, 75, 12, M.brightGold, MAT_METAL);
          w.box(s * 4 - 3, 80, 7, s * 4 + 3, 82, 12, M.brightGold, MAT_METAL);
        }
      },
    },
  });
}

// 6. Rivervale Lightfoot Halfling (`c2_rc_race_rivervale_lightfoot_halfling`, vs = 0.0105m, ~1.02m)
function buildRaceHalfling(id, ctx) {
  const peachSkin = paint('plaster', 0xe6b892);
  const peachShade = paint('plaster', 0xcf9d76);
  const curlyBrown = paint('fur', 0x7a4420);
  const meadowGreen = paint('silk', 0x4d7c14);
  const harvestGold = paint('silk', 0xe2a829);
  const plaidVest = (x, y, z) =>
    (Math.floor(x / 3) + Math.floor(y / 3)) % 2 === 0 ? meadowGreen(x, y, z) : harvestGold(x, y, z);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.0105,
    prop: {
      ankleY: 7, kneeY: 22, hipY: 40, waistY: 50, shoulderY: 74, neckY: 76, headY: 80,
      headRx: 7, headRy: 8, headRz: 7,
      hipX: 5, legR: 3, pelvisRx: 9, pelvisRz: 5, waistRx: 8, chestRx: 10, chestRz: 5,
      shX: 11, elbowY: 60, handY: 42, armR: 3, footLen: 10, stepZ: 2,
    },
    mats: {
      skin: peachSkin, skinShade: peachShade, hair: curlyBrown,
      tunicMain: plaidVest, tunicSub: M.linen, beltMat: M.leather,
      trimMetal: M.gold, trouser: paint('silk', 0x6e3f19), boot: M.darkLeather,
      bracer: M.linen, eyeHex: 0x3f6212,
    },
    hooks: {
      pelvis(w) {
        // Crossbody leather travel satchel resting at right hip (`x = 8..13, y = 42..53`)
        w.box(8, 42, -4, 13, 53, 5, M.russetLeather);
        w.box(10, 46, 5, 12, 49, 6, M.gold, MAT_METAL);
      },
      torso(w) {
        // Cream linen shirt collar & buttons under checkered waistcoat + diagonal leather satchel strap
        w.box(-3, 54, 5, 3, 74, 6, M.linen);
        w.strand([[-8, 74, 5], [9, 51, 6]], M.russetLeather, 1.3);
        w.strand([[-8, 74, -5], [9, 51, -5]], M.russetLeather, 1.2);
      },
      upperArm(w, _s, armX) {
        // Rolled puffy cream linen shirtsleeves
        w.ellipsoid(armX, 68, 0, 3.8, 6.0, 3.8, M.linen);
      },
      foot(w, _s, lx, sz, x0, x1) {
        // Light short travel boots with warm curly fur instep tufts (`毛绒脚背轻便短靴`)
        w.ellipsoid(lx, 4, sz + 6, 2.8, 1.8, 3.2, curlyBrown);
        w.box(x0, 2, sz + 3, x1, 4, sz + 9, M.leather);
      },
      head(w, _p, _m, cy) {
        // Small pointed halfling ears & fluffy curly chestnut hair clusters (`y = cy+3..cy+9`)
        for (const s of [-1, 1]) {
          w.strand([[s * 7, cy - 1, 0], [s * 10, cy + 1, -1]], peachSkin, 1.2);
          w.ellipsoid(s * 6, cy + 3, 1, 3.2, 3.2, 3.6, curlyBrown);
        }
        w.ellipsoid(0, cy + 5, -1, 8.2, 5.2, 8.2, curlyBrown);
        for (const [cxOff, czOff] of [[-4, 4], [3, 5], [0, 2], [-4, -4], [4, -4]]) {
          w.ellipsoid(cxOff, cy + 7, czOff, 3.2, 2.6, 3.2, curlyBrown);
        }
      },
    },
  });
}

// 7. Clockwork Workshop Rock Gnome (`c2_rc_race_clockwork_rock_gnome`, vs = 0.0105m, ~1.04m)
function buildRaceRockGnome(id, ctx) {
  const gnomeSkin = paint('plaster', 0xe0b28e);
  const gnomeShade = paint('plaster', 0xc99670);
  const silverBlueHair = paint('fur', 0x93b8d9);
  const tealTunic = paint('silk', 0x0f766e);
  const tinkerApron = paint('timber', 0x734828);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.0105,
    prop: {
      ankleY: 7, kneeY: 21, hipY: 39, waistY: 49, shoulderY: 73, neckY: 75, headY: 79,
      headRx: 7, headRy: 8, headRz: 7,
      hipX: 5, legR: 3, pelvisRx: 9, pelvisRz: 5, waistRx: 8, chestRx: 10, chestRz: 5,
      shX: 11, elbowY: 59, handY: 41, armR: 3, footLen: 10, stepZ: 2,
    },
    mats: {
      skin: gnomeSkin, skinShade: gnomeShade, hair: silverBlueHair,
      tunicMain: tealTunic, tunicSub: tinkerApron, beltMat: M.bronze,
      trimMetal: M.gold, trouser: paint('silk', 0x334155), boot: M.darkLeather,
      bracer: tinkerApron, eyeHex: 0x0284c7,
    },
    hooks: {
      pelvis(w) {
        // Multi-pocket leather tinker apron skirt stuffed with brass spanner wrench & coiled tape-measure!
        w.box(-9, 36, 4, 9, 49, 7, tinkerApron);
        w.box(-7, 39, 7, -2, 46, 8, M.darkLeather);
        w.box(2, 39, 7, 7, 46, 8, M.darkLeather);
        // Protruding steel wrench handle & brass clockwork gear tape
        w.strand([[-5, 45, 8], [-6, 52, 9]], M.silver, 1.1, MAT_METAL);
        w.ellipsoid(5, 47, 8, 2.4, 2.4, 1.4, M.gold, MAT_METAL);
      },
      torso(w) {
        // Leather bib apron over teal tunic with chest tool loops & brass gear medallion
        w.box(-7, 50, 5, 7, 70, 6, tinkerApron);
        w.box(-7, 68, -5, -5, 74, 6, tinkerApron);
        w.box(5, 68, -5, 7, 74, 6, tinkerApron);
        w.ellipsoid(0, 62, 7, 2.8, 2.8, 1.2, M.gold, MAT_METAL);
      },
      foot(w, _s, _lx, sz, x0, x1) {
        w.box(x0, 4, sz + 3, x1, 6, sz + 5, M.gold, MAT_METAL);
      },
      head(w, _p, _m, cy) {
        // Expressive gnomish nose, wide pointed gnomish ears, brass multi-lens forehead goggles & tall spiky silver-blue hair!
        w.ellipsoid(0, cy - 1, 8, 2.0, 1.8, 2.2, gnomeSkin);
        for (const s of [-1, 1]) {
          w.strand([[s * 7, cy - 1, 0], [s * 11, cy + 2, -1]], gnomeSkin, 1.5);
        }
        // Leather goggle strap & twin multi-lens brass magnifying goggles pushed onto forehead (`y = cy+2..cy+6`)
        w.box(-8, cy + 2, -7, 8, cy + 5, 7, M.darkLeather);
        for (const s of [-1, 1]) {
          w.ellipsoid(s * 3.5, cy + 4, 7.5, 2.8, 2.8, 2.0, M.gold, MAT_METAL);
          w.ellipsoid(s * 3.5, cy + 4, 9.0, 1.8, 1.8, 1.2, M.glowCyan, MAT_GLOW);
        }
        // High swept wild silver-blue hair tufts (`reaching y = cy + 12 = 99`)
        w.ellipsoid(0, cy + 6, -1, 8.0, 5.0, 8.0, silverBlueHair);
        for (const [tx, ty, tz] of [[0, 12, 1], [-5, 11, -1], [5, 11, -1], [-3, 10, -5], [3, 10, -5]]) {
          w.strand([[tx * 0.5, cy + 6, tz * 0.5], [tx, cy + ty, tz]], silverBlueHair, 2.2);
        }
      },
    },
  });
}

// 8. Free Concord Diplomat Half-Elf (`c2_rc_race_diplomat_half_elf`, vs = 0.014m, ~1.78m)
function buildRaceDiplomatHalfElf(id, ctx) {
  const envoySkin = paint('plaster', 0xe3b896);
  const envoyShade = paint('plaster', 0xcca07c);
  const auburnHair = paint('fur', 0x6b4224);
  const burgundyVelvet = paint('silk', 0x7d1e32);
  const tealSilk = paint('silk', 0x165e70);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.014,
    prop: {
      ankleY: 9, kneeY: 33, hipY: 61, waistY: 71, shoulderY: 99, neckY: 101, headY: 107,
      headRx: 6, headRy: 8, headRz: 6,
      hipX: 5, legR: 3, pelvisRx: 9, pelvisRz: 5, waistRx: 8, chestRx: 10, chestRz: 5,
      shX: 12, elbowY: 82, handY: 59, armR: 3, footLen: 10, stepZ: 2,
    },
    mats: {
      skin: envoySkin, skinShade: envoyShade, hair: auburnHair,
      tunicMain: burgundyVelvet, tunicSub: tealSilk, beltMat: M.darkLeather,
      trimMetal: M.brightGold, trouser: paint('silk', 0x1e293b), boot: paint('timber', 0x3e2212),
      bracer: burgundyVelvet, eyeHex: 0x0d9488,
    },
    hooks: {
      pelvis(w) {
        // Cutaway diplomat coat tails + ceremonial rapier sword-belt & gold-mounted scabbard frog at left hip!
        w.box(-10, 48, -6, 10, 68, -2, burgundyVelvet);
        w.strand([[-10, 69, 2], [-14, 51, -6]], M.darkLeather, 1.5);
        w.ellipsoid(-10, 70, 4, 2.5, 2.5, 2.2, M.brightGold, MAT_METAL);
      },
      torso(w) {
        // Wide upturned gold-edged velvet lapels, ivory silk cravat & double row of gold buttons
        w.box(-3, 82, 5, 3, 99, 6, M.whiteSilk);
        w.strand([[-6, 98, 5], [-3, 76, 6]], M.brightGold, 1.3, MAT_METAL);
        w.strand([[6, 98, 5], [3, 76, 6]], M.brightGold, 1.3, MAT_METAL);
        for (const by of [76, 82, 88]) {
          w.set(-4, by, 6, M.brightGold, MAT_METAL);
          w.set(4, by, 6, M.brightGold, MAT_METAL);
        }
        // Asymmetric diplomat shoulder cape draped over left shoulder
        for (let cy = 60; cy <= 98; cy += 1) {
          const t = (98 - cy) / 38;
          w.box(-11, cy, -6 - Math.round(t * 5), 4, cy, -5, cy <= 62 ? M.brightGold : tealSilk);
        }
      },
      upperArm(w, s, armX) {
        w.box(Math.min(armX - 3, armX + 4 * s), 98, -3, Math.max(armX - 3, armX + 4 * s), 100, 3, M.brightGold, MAT_METAL);
      },
      head(w, _p, _m, cy) {
        // Modestly pointed half-elf ears + warm brown hair gathered in a ribbon-tied diplomat queue
        for (const s of [-1, 1]) {
          w.strand([[s * 6, cy - 1, 0], [s * 9, cy + 1, -1]], envoySkin, 1.3);
        }
        w.ellipsoid(0, cy + 4, -1, 7.0, 5.2, 7.0, auburnHair);
        w.box(-6, cy - 4, -7, 6, cy + 4, -4, auburnHair);
        w.strand([[0, cy - 2, -6], [0, cy - 11, -8]], auburnHair, 2.0);
        w.box(-2, cy - 4, -8, 2, cy - 2, -5, burgundyVelvet);
      },
    },
  });
}

// 9. Ironthorn Frontier Half-Orc (`c2_rc_race_ironthorn_half_orc`, vs = 0.016m, ~2.05m)
function buildRaceHalfOrc(id, ctx) {
  const orcSkin = paint('plaster', 0x768f6b);
  const orcShade = paint('plaster', 0x5c7352);
  const blackMane = paint('fur', 0x1c1917);
  const ironPlate = paint('metal', 0x3b424f);
  const bloodCloth = paint('silk', 0x8f1d1d);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.016,
    prop: {
      ankleY: 9, kneeY: 32, hipY: 58, waistY: 70, shoulderY: 102, neckY: 104, headY: 109,
      headRx: 7, headRy: 8, headRz: 7,
      hipX: 7, legR: 4, pelvisRx: 12, pelvisRz: 7, waistRx: 11, chestRx: 15, chestRz: 8,
      shX: 17, elbowY: 83, handY: 59, armR: 4, footLen: 11, stepZ: 3,
    },
    mats: {
      skin: orcSkin, skinShade: orcShade, hair: blackMane,
      tunicMain: orcSkin, tunicSub: M.wolfFur, beltMat: ironPlate,
      trimMetal: M.ivoryBone, trouser: paint('timber', 0x262c36), boot: M.darkIron,
      bracer: ironPlate, eyeHex: 0xd97706,
    },
    hooks: {
      pelvis(w) {
        // Heavy iron-and-bone champion war-belt (`y = 64..71`) & crimson war-tasset loincloth
        w.box(-13, 64, -8, 13, 70, 8, ironPlate, MAT_METAL);
        w.ellipsoid(0, 67, 9, 4.2, 3.5, 1.8, M.ivoryBone);
        w.box(-5, 48, 7, 5, 65, 9, bloodCloth);
        w.box(-13, 52, -7, -8, 65, 7, M.wolfFur);
        w.box(8, 52, -7, 13, 65, 7, M.wolfFur);
      },
      torso(w) {
        // Muscular grey-green torso crossed by studded iron-and-leather harnesses & wolf-fur mantle
        w.strand([[-13, 101, 7], [12, 71, 8]], M.darkLeather, 2.2);
        w.strand([[13, 101, 7], [-12, 71, 8]], M.darkLeather, 2.2);
        w.ellipsoid(0, 86, 8, 3.8, 3.8, 1.8, ironPlate, MAT_METAL);
        w.box(-14, 97, -9, 14, 103, 5, M.wolfFur);
      },
      upperArm(w, s, armX) {
        // Wolf-pelt, beast-bone spikes & forged dark-iron asymmetric vanguard pauldrons!
        w.ellipsoid(armX + s * 2, 101, 0, 6.5, 5.2, 6.8, ironPlate, MAT_METAL);
        w.box(Math.min(armX - 4, armX + 6 * s), 98, -6, Math.max(armX - 4, armX + 6 * s), 100, 6, M.wolfFur);
        w.strand([[armX + s * 3, 104, 0], [armX + s * 8, 111, -1]], M.ivoryBone, 1.6);
        w.strand([[armX + s * 2, 103, -3], [armX + s * 6, 109, -5]], M.ivoryBone, 1.4);
      },
      head(w, _p, _m, cy) {
        // Heavy brow ridge, pointed orcish ears & high bone-ringed black war-mane topknot braid (`y = cy+4..cy+11`)
        for (const s of [-1, 1]) {
          w.strand([[s * 7, cy, 0], [s * 10, cy + 2, -1]], orcSkin, 1.4);
        }
        w.box(-5, cy + 2, 7, 5, cy + 4, 8, orcShade);
        w.ellipsoid(0, cy + 5, -2, 5.0, 5.5, 7.0, blackMane);
        w.strand([[0, cy + 9, -3], [0, cy + 3, -10], [0, cy - 7, -11]], blackMane, 2.6);
        w.box(-3, cy + 6, -6, 3, cy + 8, -2, M.ivoryBone);
      },
      jaw(w) {
        // Strong protruding lower jaw with two short stout white tusks curving up outside the lip!
        w.box(-5, 107, 1, 5, 111, 8, orcSkin);
        for (const s of [-1, 1]) {
          w.box(s * 4, 110, 8, s * 4, 114, 9, M.ivoryBone);
        }
      },
    },
  });
}

// 10. Dawn Crest Skyborn (`c2_rc_race_dawn_aasimar`, vs = 0.0145m, ~1.86m)
function buildRaceDawnAasimar(id, ctx) {
  const alabasterSkin = paint('plaster', 0xf4e6d8);
  const alabasterShade = paint('plaster', 0xdec8b4);
  const platinumHair = paint('silk', 0xfef3b0);
  const radiantWhite = paint('silk', 0xf8fafc);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.0145,
    prop: {
      ankleY: 9, kneeY: 34, hipY: 62, waistY: 72, shoulderY: 100, neckY: 102, headY: 108,
      headRx: 6, headRy: 8, headRz: 6,
      hipX: 5, legR: 3, pelvisRx: 9, pelvisRz: 5, waistRx: 8, chestRx: 11, chestRz: 6,
      shX: 13, elbowY: 83, handY: 59, armR: 3, footLen: 10, stepZ: 2,
    },
    mats: {
      skin: alabasterSkin, skinShade: alabasterShade, hair: platinumHair,
      tunicMain: radiantWhite, tunicSub: M.brightGold, beltMat: M.brightGold,
      trimMetal: M.brightGold, trouser: paint('silk', 0xdbe3ee), boot: M.gold,
      bracer: M.brightGold, eyeHex: 0xffd454, eyeGlow: true,
    },
    hooks: {
      pelvis(w) {
        // Pure white & gilded plate tassets
        for (const s of [-1, 1]) {
          w.box(s < 0 ? -10 : 4, 52, -5, s < 0 ? -4 : 10, 69, 6, radiantWhite);
          w.box(s < 0 ? -10 : 9, 52, -5, s < 0 ? -9 : 10, 69, 6, M.brightGold, MAT_METAL);
        }
        w.ellipsoid(0, 70, 6, 2.5, 2.5, 1.5, M.glowGold, MAT_GLOW);
      },
      torso(w) {
        // Sanctified white half-plate cuirass embossed with golden dawn-sun & flowing white-gold cape
        w.box(-8, 76, 5, 8, 97, 7, radiantWhite);
        w.strand([[-7, 90, 7], [0, 84, 8], [7, 90, 7]], M.brightGold, 1.3, MAT_METAL);
        w.ellipsoid(0, 89, 8, 2.5, 2.5, 1.4, M.glowGold, MAT_GLOW);
        for (let cy = 50; cy <= 99; cy += 1) {
          const t = (99 - cy) / 49;
          const hw = Math.round(9 + t * 5);
          const zb = -6 - Math.round(t * 7);
          w.box(-hw, cy, zb, hw, cy, Math.min(-5, zb + 2), cy <= 53 ? M.brightGold : radiantWhite);
        }
      },
      upperArm(w, s, armX) {
        // Wing-relief gilded shoulder pauldrons (`带羽翼浮雕金饰半甲`)
        w.ellipsoid(armX + s, 99, 0, 5.0, 3.8, 5.0, radiantWhite);
        w.strand([[armX, 99, 3], [armX + s * 5, 104, -2], [armX + s * 6, 101, -5]], M.brightGold, 1.5, MAT_METAL);
      },
      head(w, _p, _m, cy) {
        // Flowing platinum-gold hair & stepped radiant dawn halo-crown (`y = cy+4..cy+12`)
        w.ellipsoid(0, cy + 4, -1, 7.2, 5.4, 7.4, platinumHair);
        w.box(-7, cy - 10, -8, 7, cy + 5, -4, platinumHair);
        for (const s of [-1, 1]) {
          w.box(s * 6, cy - 2, -1, s * 6, cy + 2, 1, alabasterShade);
          w.strand([[s * 6, cy + 3, 2], [s * 7, cy - 7, 2]], platinumHair, 1.3);
        }
        // Golden halo diadem arching behind/above brow (6-connected solidly to crown)
        for (let a = -5; a <= 5; a += 1) {
          const hy = cy + 9 - Math.floor((a * a) / 7);
          w.box(a * 2 - 1, cy + 4, -2, a * 2 + 1, hy, -1, a === 0 ? M.glowGold : M.brightGold, a === 0 ? MAT_GLOW : MAT_METAL);
        }
      },
    },
  });
}

// 11. Cinder Crown Emberkin (`c2_rc_race_cinder_tiefling`, vs = 0.0145m, ~1.87m, 18 bones with tail!)
function buildRaceCinderTiefling(id, ctx) {
  const crimsonSkin = paint('plaster', 0xb34444);
  const crimsonShade = paint('plaster', 0x8f3232);
  const ravenHair = paint('fur', 0x1d1a26);
  const obsidianLeather = paint('timber', 0x241d2e);
  const cinderCoat = paint('silk', 0x451b5e);
  const hornObsidian = paint('ashlar', 0x282430);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.0145,
    prop: {
      ankleY: 9, kneeY: 33, hipY: 61, waistY: 71, shoulderY: 99, neckY: 101, headY: 107,
      headRx: 6, headRy: 8, headRz: 6,
      hipX: 5, legR: 3, pelvisRx: 9, pelvisRz: 5, waistRx: 8, chestRx: 10, chestRz: 5,
      shX: 12, elbowY: 82, handY: 58, armR: 3, footLen: 10, stepZ: 2,
    },
    mats: {
      skin: crimsonSkin, skinShade: crimsonShade, hair: ravenHair,
      tunicMain: obsidianLeather, tunicSub: cinderCoat, beltMat: M.gold,
      trimMetal: M.gold, trouser: paint('silk', 0x1b1e28), boot: obsidianLeather,
      bracer: obsidianLeather, eyeHex: 0xffc83d, eyeGlow: true,
    },
    hooks: {
      pelvis(w) {
        // Dark-gold edged black-leather longcoat tails
        for (const s of [-1, 1]) {
          w.box(s < 0 ? -10 : 4, 46, -6, s < 0 ? -4 : 10, 68, 5, cinderCoat);
          w.box(s < 0 ? -10 : 9, 46, -6, s < 0 ? -9 : 10, 68, 5, M.gold, MAT_METAL);
        }
      },
      torso(w) {
        // Flared high longcoat collar, dark-gold trim & glowing ember chest brooch
        w.box(-7, 97, -6, 7, 104, -1, cinderCoat);
        w.strand([[-6, 98, 5], [-2, 74, 6]], M.gold, 1.1, MAT_METAL);
        w.strand([[6, 98, 5], [2, 74, 6]], M.gold, 1.1, MAT_METAL);
        w.ellipsoid(0, 93, 6, 2.2, 2.4, 1.4, M.glowAmber, MAT_GLOW);
      },
      head(w, _p, _m, cy) {
        // Pointed ears, raven hair & swept-back spiral-ridged obsidian long horns (`y = cy+4..cy+14`)!
        w.ellipsoid(0, cy + 4, -1, 7.0, 5.2, 7.2, ravenHair);
        w.box(-6, cy - 7, -8, 6, cy + 4, -4, ravenHair);
        for (const s of [-1, 1]) {
          w.strand([[s * 6, cy - 1, 0], [s * 10, cy + 1, -2]], crimsonSkin, 1.3);
          const hornPts = [
            [s * 4, cy + 4, 5],
            [s * 8, cy + 8, 3],
            [s * 11, cy + 11, -3],
            [s * 9, cy + 14, -10],
          ];
          w.strand(hornPts, hornObsidian, 2.2);
          // Gold horn-cuff ring & transverse ridge accents
          w.ellipsoid(s * 6, cy + 6, 4, 2.5, 2.2, 2.2, M.gold, MAT_METAL);
        }
      },
      tail(bone) {
        // Articulated 2-segment prehensile tail (`tail_0`, `tail_1`) ending in spade tip!
        bone('tail_0', 'pelvis', [0, 63, -5], [22, 28, 30], [11, 20, 24], (g, ax, ay, az) => {
          const w = makeGlobalBoneWriter(g, [0, 63, -5], [ax, ay, az]);
          w.strand([[0, 63, -5], [0, 54, -14], [1, 47, -21]], crimsonSkin, 2.1);
          pruneToLargestComponent(g);
        });
        bone('tail_1', 'tail_0', [1, 47, -21], [24, 26, 30], [12, 14, 22], (g, ax, ay, az) => {
          const w = makeGlobalBoneWriter(g, [1, 47, -21], [ax, ay, az]);
          w.strand([[1, 47, -21], [3, 42, -30], [2, 46, -37]], crimsonSkin, 1.6);
          // Spade tail tip
          w.box(0, 44, -40, 4, 49, -36, crimsonShade);
          pruneToLargestComponent(g);
        });
      },
    },
  });
}

// 12. Ancient Scaled Dragonborn (`c2_rc_race_ancient_dragonborn`, vs = 0.0165m, ~2.13m, 18 bones with snout & heavy tail!)
function buildRaceAncientDragonborn(id, ctx) {
  const bronzeScale = paint('scale', 0xb57c42);
  const goldScale = paint('scale', 0xdca858);
  const navyPlate = paint('metal', 0x1f3a5f);
  const hornBone = paint('timber', 0x6e4b2a);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.0165,
    prop: {
      ankleY: 10, kneeY: 33, hipY: 60, waistY: 72, shoulderY: 104, neckY: 106, headY: 112,
      headRx: 7, headRy: 8, headRz: 8,
      hipX: 7, legR: 4, pelvisRx: 12, pelvisRz: 7, waistRx: 11, chestRx: 15, chestRz: 8,
      shX: 17, elbowY: 85, handY: 60, armR: 4, footLen: 12, stepZ: 2,
    },
    mats: {
      skin: bronzeScale, skinShade: goldScale, hair: null,
      tunicMain: navyPlate, tunicSub: M.gold, beltMat: M.gold,
      trimMetal: M.brightGold, trouser: bronzeScale, boot: navyPlate,
      bracer: M.gold, eyeHex: 0x38bdf8, eyeGlow: true,
    },
    hooks: {
      replaceFace: true,
      pelvis(w) {
        // Armored draconic scale tassets & golden tabard
        w.box(-6, 48, 7, 6, 69, 9, navyPlate, MAT_METAL);
        w.box(-5, 48, 9, 5, 51, 10, M.brightGold, MAT_METAL);
      },
      torso(w) {
        // Heavy draconic scale-and-plate cuirass with golden dragon-crest plastron & dorsal spine ridge
        w.box(-12, 76, 7, 12, 101, 9, navyPlate, MAT_METAL);
        w.strand([[-10, 99, 9], [0, 82, 10], [10, 99, 9]], M.brightGold, 1.6, MAT_METAL);
        for (let sy = 76; sy <= 102; sy += 6) {
          w.box(-1, sy, -10, 1, sy + 3, -7, goldScale);
        }
      },
      upperArm(w, s, armX) {
        w.ellipsoid(armX + s * 2, 103, 0, 6.4, 5.0, 6.6, navyPlate, MAT_METAL);
        w.box(Math.min(armX - 4, armX + 6 * s), 101, -6, Math.max(armX - 4, armX + 6 * s), 103, 6, M.brightGold, MAT_METAL);
      },
      foot(w, _s, lx, sz, x0, x1) {
        // Powerful 3-clawed draconic talon feet (`强健龙爪足`)
        w.box(x0, 2, sz + 2, x1, 7, sz + 9, bronzeScale);
        for (const cxOff of [-3, 0, 3]) {
          w.box(lx + cxOff, 0, sz + 9, lx + cxOff, 3, sz + 13, M.ivoryBone);
        }
      },
      head(w, _p, _m, cy) {
        // Commanding elongated draconic upper muzzle (`z = 4..18`), nostrils, glowing eyes & swept crown horns!
        w.ellipsoid(0, cy, 7, 5.8, 4.8, 9.5, bronzeScale);
        w.box(-4, cy - 1, 8, 4, cy + 3, 17, bronzeScale);
        w.set(-2, cy + 2, 17, M.darkIron);
        w.set(2, cy + 2, 17, M.darkIron);
        const dbEye = RACE_EYE_PROFILES.c2_rc_race_ancient_dragonborn;
        for (const s of [-1, 1]) {
          sculptOptionBEyeLateral(w, {
            sideSign: s,
            surfaceX: s * 6,
            eyeY: cy + 1,
            z0: 5,
            z1: 7,
            irisHex: dbEye.irisHex,
            eyelidHex: dbEye.eyelidHex,
            browColor: hornBone,
            pupilShape: dbEye.pupilShape,
            nocturnal: dbEye.nocturnal,
          });
          // Upper fangs along snout
          w.set(s * 3, cy - 2, 12, M.ivoryBone);
          w.set(s * 3, cy - 2, 15, M.ivoryBone);
          // Swept-back draconic crest horns & frill spines (`z = -14..2, y = cy+2..cy+10`)
          w.strand([[s * 4, cy + 5, 1], [s * 7, cy + 8, -7], [s * 8, cy + 10, -15]], hornBone, 2.2);
          w.strand([[s * 6, cy + 1, -1], [s * 9, cy + 2, -10]], goldScale, 1.6);
        }
        w.strand([[0, cy + 6, 2], [0, cy + 9, -11]], goldScale, 1.8);
      },
      jaw(w) {
        // Articulated elongated draconic lower jaw & golden throat scales (`z = 0..16`)
        w.box(-4, 110, 0, 4, 114, 15, goldScale);
        w.set(-3, 115, 14, M.ivoryBone);
        w.set(3, 115, 14, M.ivoryBone);
      },
      tail(bone) {
        // Thick muscular 2-segment scaled draconic tail (`tail_0`, `tail_1`) extending Z silhouette!
        bone('tail_0', 'pelvis', [0, 62, -7], [28, 30, 34], [14, 20, 26], (g, ax, ay, az) => {
          const w = makeGlobalBoneWriter(g, [0, 62, -7], [ax, ay, az]);
          w.strand([[0, 62, -7], [0, 52, -18], [0, 43, -28]], bronzeScale, 4.4);
          w.strand([[0, 65, -10], [0, 56, -20]], goldScale, 1.8);
          pruneToLargestComponent(g);
        });
        bone('tail_1', 'tail_0', [0, 43, -28], [26, 26, 36], [13, 16, 28], (g, ax, ay, az) => {
          const w = makeGlobalBoneWriter(g, [0, 43, -28], [ax, ay, az]);
          w.strand([[0, 43, -28], [0, 35, -40], [0, 31, -50]], bronzeScale, 2.6);
          w.strand([[0, 33, -46], [0, 35, -52]], goldScale, 1.5);
          pruneToLargestComponent(g);
        });
      },
    },
  });
}

// 13. Frostspine Peak Highland Giantkin (`c2_rc_race_frostspine_goliath`, vs = 0.0175m, ~2.28m)
function buildRaceFrostspineGoliath(id, ctx) {
  const cragSkinBase = paint('plaster', 0x9aa8ba);
  const cragTattoo = paint('silk', 0x233d6b);
  const goliathSkin = (x, y, z) =>
    Math.sin(x * 0.42 + y * 0.24) + Math.cos(z * 0.45 - y * 0.18) > 1.12
      ? cragTattoo(x, y, z)
      : cragSkinBase(x, y, z);
  const cragShade = paint('plaster', 0x7a889c);
  const rawhide = paint('timber', 0x4f3828);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.0175,
    prop: {
      ankleY: 10, kneeY: 35, hipY: 63, waistY: 75, shoulderY: 108, neckY: 110, headY: 115,
      headRx: 6, headRy: 8, headRz: 6,
      hipX: 7, legR: 4, pelvisRx: 13, pelvisRz: 7, waistRx: 11, chestRx: 16, chestRz: 8,
      shX: 18, elbowY: 88, handY: 62, armR: 4, footLen: 12, stepZ: 3,
    },
    mats: {
      skin: goliathSkin, skinShade: cragShade, hair: null,
      tunicMain: goliathSkin, tunicSub: M.polarFur, beltMat: rawhide,
      trimMetal: M.ivoryBone, trouser: paint('timber', 0x334155), boot: rawhide,
      bracer: rawhide, eyeHex: 0x7dd3fc, eyeGlow: true,
    },
    hooks: {
      pelvis(w) {
        // Polar-bear fur-trimmed rawhide mountain kilt & carved mammoth-bone belt buckle
        w.box(-13, 50, -8, 13, 66, 8, rawhide);
        w.box(-14, 49, -8, 14, 52, 8, M.polarFur);
        w.box(-4, 71, 8, 4, 76, 10, M.ivoryBone);
      },
      torso(w) {
        // Broad stone-marked chest crossed by heavy leather harness & thick white polar-bear fur mantle!
        w.strand([[-15, 106, 7], [13, 76, 8]], rawhide, 2.4);
        w.strand([[15, 106, 7], [-13, 76, 8]], rawhide, 2.4);
        w.box(-16, 102, -9, 16, 109, 5, M.polarFur);
      },
      upperArm(w, s, armX) {
        // Bare stone-tattooed massive deltoids capped with white bear-fur shoulder guards
        w.ellipsoid(armX, 96, 0, 4.8, 9.0, 4.8, goliathSkin);
        w.ellipsoid(armX + s, 107, 0, 6.2, 4.2, 6.2, M.polarFur);
      },
      lowerLeg(w, _s, lx, sz) {
        // Cross-strapped snow-mountain rawhide & fur boot bindings (`绑腿雪地战靴`)
        w.box(lx - 5, 22, sz - 5, lx + 5, 26, sz + 5, M.polarFur);
        for (const by of [13, 17, 21]) {
          w.box(lx - 4, by, sz - 4, lx + 4, by, sz + 5, M.linen);
        }
      },
      head(w, _p, _m, cy) {
        // Bald sculpted cranium displaying deep-blue cloud birthmarks + short rear braided warrior tail (`top y = 130`)
        for (const s of [-1, 1]) {
          w.box(s * 6, cy - 1, -1, s * 6, cy + 2, 1, cragShade);
          w.strand([[s * 2, cy + 4, 5], [s * 5, cy + 7, 1], [s * 3, cy + 7, -5]], cragTattoo, 1.0);
        }
        w.strand([[0, cy + 3, -6], [0, cy - 4, -8]], paint('fur', 0x263040), 1.6);
      },
    },
  });
}

// 14. Astral Crystal-Vein Bladekin (`c2_rc_race_astral_bladekin`, vs = 0.0145m, ~1.885m)
function buildRaceAstralBladekin(id, ctx) {
  const celadonBase = paint('plaster', 0x9eb89e);
  const starOrbit = paint('glaze', 0x56d8ff);
  const bladekinSkin = (x, y, z) =>
    (x + y * 2 + z) % 13 === 0 ? starOrbit(x, y, z) : celadonBase(x, y, z);
  const celadonShade = paint('plaster', 0x7e9980);
  const silverVioletHair = paint('silk', 0xb8a9d9);
  const astralSash = paint('silk', 0x1e4e78);

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.0145,
    prop: {
      ankleY: 9, kneeY: 34, hipY: 62, waistY: 72, shoulderY: 100, neckY: 102, headY: 108,
      headRx: 6, headRy: 8, headRz: 6,
      hipX: 5, legR: 3, pelvisRx: 9, pelvisRz: 5, waistRx: 7, chestRx: 10, chestRz: 5,
      shX: 12, elbowY: 83, handY: 59, armR: 3, footLen: 10, stepZ: 3,
    },
    mats: {
      skin: bladekinSkin, skinShade: celadonShade, hair: silverVioletHair,
      tunicMain: M.starSteel, tunicSub: astralSash, beltMat: M.silver,
      trimMetal: M.silver, trouser: paint('silk', 0x1c283b), boot: M.starSteel,
      bracer: M.starSteel, eyeHex: 0xfacc15, eyeGlow: true,
    },
    hooks: {
      pelvis(w) {
        // Layered leaf-petal star-steel hip lames & twin flowing cyan-indigo waist ribbons (`飘带下摆`)
        for (const s of [-1, 1]) {
          w.box(s < 0 ? -11 : 5, 53, -5, s < 0 ? -5 : 11, 69, 5, M.starSteel, MAT_METAL);
          w.strand([[s * 7, 68, 4], [s * 11, 55, 6], [s * 12, 43, 5]], astralSash, 1.5);
        }
        w.ellipsoid(0, 70, 6, 2.2, 2.6, 1.4, M.glowCyan, MAT_GLOW);
      },
      torso(w) {
        // Multi-layered streamlined star-steel petal cuirass with glowing psionic core channel
        w.strand([[-9, 98, 5], [0, 76, 6], [9, 98, 5]], M.silver, 1.4, MAT_METAL);
        w.box(-1, 80, 6, 1, 96, 6, M.glowCyan, MAT_GLOW);
      },
      upperArm(w, s, armX) {
        // Swept overlapping leaf-blade star-steel shoulder petals
        w.strand([[armX - s * 2, 100, 0], [armX + s * 6, 104, -1]], M.starSteel, 2.4, MAT_METAL);
        w.strand([[armX - s, 96, 0], [armX + s * 5, 99, -1]], M.silver, 1.8, MAT_METAL);
      },
      head(w, _p, _m, cy) {
        // Swept pointed ears, glowing brow psionic mark & tall silver-violet martial topknot crown (`top y = 130`)!
        for (const s of [-1, 1]) {
          w.strand([[s * 6, cy, 0], [s * 11, cy + 3, -2]], bladekinSkin, 1.3);
        }
        w.set(0, cy + 2, 6, M.glowCyan, MAT_GLOW);
        w.ellipsoid(0, cy + 4, -1, 6.8, 5.0, 7.0, silverVioletHair);
        w.box(-3, cy + 7, -3, 3, cy + 10, 1, M.silver, MAT_METAL);
        w.strand([[0, cy + 9, -1], [0, cy + 14, -4], [0, cy + 8, -9]], silverVioletHair, 2.4);
      },
    },
  });
}

// 15. Sporelight Fungal Symbiont (`c2_rc_race_sporelight_myconid_kin`, vs = 0.0145m, ~1.80m)
function buildRaceSporelightMyconid(id, ctx) {
  const myceliumCream = paint('plaster', 0xe6e1d3);
  const myceliumGill = paint('endgrain', 0xd1c7b2);
  const capViolet = paint('silk', 0x5b2e8a);
  const capIndigo = paint('silk', 0x2b3d7e);
  const capGlow = paint('glaze', 0x38f2d4);
  const variegatedCap = (x, y, z) => {
    const spot = Math.hypot((x % 9) - 4, (z % 9) - 4);
    if (spot < 2.1) return capGlow(x, y, z);
    return (x + z + y) % 11 < 5 ? capViolet(x, y, z) : capIndigo(x, y, z);
  };

  return buildRaceBipedCharacter(id, ctx, {
    vs: 0.0145,
    prop: {
      ankleY: 8, kneeY: 31, hipY: 57, waistY: 68, shoulderY: 95, neckY: 97, headY: 101,
      headRx: 7, headRy: 7, headRz: 7,
      hipX: 6, legR: 4, pelvisRx: 11, pelvisRz: 6, waistRx: 9, chestRx: 12, chestRz: 6,
      shX: 14, elbowY: 79, handY: 56, armR: 3, footLen: 10, stepZ: 2,
    },
    mats: {
      skin: myceliumCream, skinShade: myceliumGill, hair: null,
      tunicMain: myceliumCream, tunicSub: M.mossGreen, beltMat: M.mossGreen,
      trimMetal: capGlow, trouser: myceliumGill, boot: paint('timber', 0x3f4739),
      bracer: myceliumGill, eyeHex: 0x34f5c5, eyeGlow: true,
    },
    hooks: {
      pelvis(w) {
        // Woven peat-moss waist girdle & sprouting miniature bioluminescent mushroom cluster at hip!
        w.box(-12, 59, -7, 12, 68, 7, M.mossGreen);
        w.box(11, 65, 2, 12, 69, 3, myceliumCream);
        w.ellipsoid(12, 70, 2.5, 3.2, 1.8, 3.2, capGlow, MAT_GLOW);
      },
      torso(w) {
        // Fibrous cream mycelium ribs on chest, verdant moss shoulder mantle & glowing shelf-fungi
        for (const rx of [-5, 0, 5]) {
          w.strand([[rx, 69, 6], [rx * 1.2, 93, 6]], myceliumGill, 1.1);
        }
        w.ellipsoid(0, 93, 0, 14.0, 4.5, 7.5, M.mossGreen);
        w.ellipsoid(-8, 88, 6, 3.0, 1.5, 2.5, capViolet);
        w.ellipsoid(9, 85, 6, 2.6, 1.4, 2.2, capGlow, MAT_GLOW);
      },
      upperArm(w, s, armX) {
        // Mossy shoulder tufts & miniature glowing turquoise toadstools sprouting from shoulders!
        w.ellipsoid(armX + s, 94, 0, 5.2, 3.6, 5.2, M.mossGreen);
        w.box(armX + s * 3, 96, 0, armX + s * 4, 100, 1, myceliumCream);
        w.ellipsoid(armX + s * 3.5, 101, 0.5, 3.4, 1.8, 3.4, capGlow, MAT_GLOW);
      },
      lowerArm(w, s, armX) {
        w.ellipsoid(armX + s * 2, 68, 1, 2.4, 1.2, 2.4, capViolet);
      },
      head(w, _p, _m, cy) {
        // Wide variegated violet-indigo & bioluminescent-cyan pleated fungal canopy cap (`r = 18`, `y = cy+2..cy+16`)!
        // Underside pale cream radial gill pleats (`y = cy+2..cy+5`)
        for (let dy = 2; dy <= 5; dy += 1) {
          const r = 8 + (dy - 2) * 3.2;
          w.ellipsoid(0, cy + dy, 0, r, 1.4, r, myceliumGill);
        }
        // Ruffled undulating outer umbrella brim & domed variegated bioluminescent cap (`y = cy+5..cy+16 = 124`)
        for (let dx = -18; dx <= 18; dx += 1) {
          for (let dz = -18; dz <= 18; dz += 1) {
            const d = Math.hypot(dx, dz);
            if (d > 18.2) continue;
            const wave = Math.round(Math.sin(Math.atan2(dz, dx) * 8) * (d > 12 ? 1.4 : 0.4));
            const domeH = Math.max(1, Math.round((1 - (d / 18.5) * (d / 18.5)) * 10));
            const isRimGlow = d >= 16.2;
            w.box(
              dx,
              cy + 5 + wave,
              dz,
              dx,
              cy + 5 + domeH + wave,
              dz,
              isRimGlow ? capGlow : variegatedCap,
              isRimGlow ? MAT_GLOW : 1
            );
          }
        }
      },
    },
  });
}

/* ============================================================================
 * Part 2 Configuration Table & Entry Upgrader
 * ========================================================================== */

export const RACES_CLASSES_PART2_CONFIGS = Object.freeze({
  c2_rc_race_wood_elf: {
    vs: 0.014,
    span: [41, 124, 27],
    build: buildRaceWoodElf,
  },
  c2_rc_race_astral_high_elf: {
    vs: 0.0145,
    span: [41, 129, 25],
    build: buildRaceAstralHighElf,
  },
  c2_rc_race_underdark_drow: {
    vs: 0.014,
    span: [41, 122, 26],
    build: buildRaceUnderdarkDrow,
  },
  c2_rc_race_copperanvil_shield_dwarf: {
    vs: 0.012,
    span: [59, 114, 23],
    build: buildRaceShieldDwarf,
  },
  c2_rc_race_deepforge_gold_dwarf: {
    vs: 0.012,
    span: [59, 112, 27],
    build: buildRaceGoldDwarf,
  },
  c2_rc_race_rivervale_lightfoot_halfling: {
    vs: 0.0105,
    span: [37, 99, 22],
    build: buildRaceHalfling,
  },
  c2_rc_race_clockwork_rock_gnome: {
    vs: 0.0105,
    span: [37, 102, 22],
    build: buildRaceRockGnome,
  },
  c2_rc_race_diplomat_half_elf: {
    vs: 0.014,
    span: [39, 125, 24],
    build: buildRaceDiplomatHalfElf,
  },
  c2_rc_race_ironthorn_half_orc: {
    vs: 0.016,
    span: [61, 129, 28],
    build: buildRaceHalfOrc,
  },
  c2_rc_race_dawn_aasimar: {
    vs: 0.0145,
    span: [47, 126, 26],
    build: buildRaceDawnAasimar,
  },
  c2_rc_race_cinder_tiefling: {
    vs: 0.0145,
    span: [39, 132, 53],
    build: buildRaceCinderTiefling,
  },
  c2_rc_race_ancient_dragonborn: {
    vs: 0.0165,
    span: [59, 133, 71],
    build: buildRaceAncientDragonborn,
  },
  c2_rc_race_frostspine_goliath: {
    vs: 0.0175,
    span: [59, 132, 25],
    build: buildRaceFrostspineGoliath,
  },
  c2_rc_race_astral_bladekin: {
    vs: 0.0145,
    span: [47, 133, 25],
    build: buildRaceAstralBladekin,
  },
  c2_rc_race_sporelight_myconid_kin: {
    vs: 0.0145,
    span: [47, 124, 37],
    build: buildRaceSporelightMyconid,
  },
});

export function buildRacesClassesPart2V3(id, ctx = {}) {
  const cfg = RACES_CLASSES_PART2_CONFIGS[id];
  if (!cfg) {
    throw new Error(`Unknown Races & Classes Part 2 V3 asset id: ${id}`);
  }
  return cfg.build(id, ctx);
}

const PART2_HEAD_EYE_GEOM = Object.freeze({
  c2_rc_race_wood_elf:                   { vs: 0.014,  headY: 106, headRx: 6, headRy: 8, headRz: 6 },
  c2_rc_race_astral_high_elf:            { vs: 0.0145, headY: 108, headRx: 6, headRy: 8, headRz: 6 },
  c2_rc_race_underdark_drow:             { vs: 0.014,  headY: 104, headRx: 6, headRy: 8, headRz: 6 },
  c2_rc_race_copperanvil_shield_dwarf:   { vs: 0.012,  headY: 94,  headRx: 7, headRy: 9, headRz: 7 },
  c2_rc_race_deepforge_gold_dwarf:       { vs: 0.012,  headY: 92,  headRx: 7, headRy: 9, headRz: 7 },
  c2_rc_race_rivervale_lightfoot_halfling: { vs: 0.0105, headY: 80, headRx: 7, headRy: 8, headRz: 7 },
  c2_rc_race_clockwork_rock_gnome:       { vs: 0.0105, headY: 79,  headRx: 7, headRy: 8, headRz: 7 },
  c2_rc_race_diplomat_half_elf:          { vs: 0.014,  headY: 107, headRx: 6, headRy: 8, headRz: 6 },
  c2_rc_race_ironthorn_half_orc:         { vs: 0.016,  headY: 109, headRx: 7, headRy: 8, headRz: 7 },
  c2_rc_race_dawn_aasimar:               { vs: 0.0145, headY: 108, headRx: 6, headRy: 8, headRz: 6 },
  c2_rc_race_cinder_tiefling:            { vs: 0.0145, headY: 107, headRx: 6, headRy: 8, headRz: 6 },
  c2_rc_race_ancient_dragonborn:         { vs: 0.0165, headY: 112, headRx: 7, headRy: 8, headRz: 8, lateral: true },
  c2_rc_race_frostspine_goliath:         { vs: 0.0175, headY: 115, headRx: 6, headRy: 8, headRz: 6 },
  c2_rc_race_astral_bladekin:            { vs: 0.0145, headY: 108, headRx: 6, headRy: 8, headRz: 6 },
  c2_rc_race_sporelight_myconid_kin:     { vs: 0.0145, headY: 101, headRx: 7, headRy: 7, headRz: 7 },
});

function buildPart2EyeMetadata(id) {
  const eyeProfile = RACE_EYE_PROFILES[id];
  const g = PART2_HEAD_EYE_GEOM[id];
  if (!eyeProfile || !g) return {};
  const cy = g.headY + Math.round(g.headRy);
  if (g.lateral) {
    const eyeY = cy + 1;
    const eyeSockets = buildRaceEyeSockets({
      eyeProfile,
      voxelSize: g.vs,
      headY: g.headY,
      leftMin: [-6, eyeY - 1, 5],
      leftMax: [-4, eyeY + 2, 7],
      rightMin: [4, eyeY - 1, 5],
      rightMax: [6, eyeY + 2, 7],
      facingL: { x: -1, y: 0, z: 0 },
      facingR: { x: 1, y: 0, z: 0 },
    });
    return { eyeProfile, eyeSockets };
  }
  const eyeY = cy - 1;
  const outerMag = Math.min(5, Math.max(3, g.headRx - 2));
  const eyeSockets = buildRaceEyeSockets({
    eyeProfile,
    voxelSize: g.vs,
    headY: g.headY,
    leftMin: [-outerMag, eyeY - 1, g.headRz - 2],
    leftMax: [-2, eyeY + 2, g.headRz],
    rightMin: [2, eyeY - 1, g.headRz - 2],
    rightMax: [outerMag, eyeY + 2, g.headRz],
  });
  return { eyeProfile, eyeSockets };
}

export function upgradeRacesClassesPart2Entry(entry) {
  const cfg = RACES_CLASSES_PART2_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, buildPart2EyeMetadata(entry.id));
}
