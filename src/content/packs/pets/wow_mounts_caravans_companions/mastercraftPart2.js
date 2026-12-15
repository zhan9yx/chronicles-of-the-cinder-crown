/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 09 (Carbon-07): Part 2 / 2 Pack Finale (12 Entries -> 24/24)
 * for `pack_c6_wow_mounts_caravans_companions`.
 *
 * Implements:
 * A. 8 Articulated Fantasy War-Mounts & Elemental/Mineral Familiars (`creatures_fauna_and_pets`):
 *   13. `c6_mnt_barded_warhorse` (`quadruped`, vs = 0.021m, 24 bones)
 *   14. `c6_mnt_magma_saddle_drake` (`winged_drake`, vs = 0.022m, 28 bones)
 *   15. `c6_mnt_ironhorn_battle_ram` (`quadruped`, vs = 0.020m, 24 bones)
 *   16. `c6_mnt_stormfeather_hippogriff` (`winged_drake`, vs = 0.021m, 28 bones)
 *   17. `c6_mnt_nightshade_panther` (`quadruped`, vs = 0.019m, 24 bones)
 *   18. `c6_mnt_verdant_gel_familiar` (`slime_elemental`, vs = 0.011m, 7 bones)
 *   19. `c6_mnt_amber_ooze_companion` (`slime_elemental`, vs = 0.0115m, 8 bones)
 *   20. `c6_mnt_crystal_shell_crab` (`arachnid`, vs = 0.012m, 25 bones)
 *
 * B. 4 Expedition Caravan Wagons, Airborne Sky Skiff & Snowfield Cargo Sled (`vehicles_ships_and_mechanisms`):
 *   21. `c6_mnt_merchant_four_wheel_wagon` (`wagon` rig, vs = 0.032m, 5 bones, <= 10 DC)
 *   22. `c6_mnt_ironclad_supply_cart` (`wagon` rig, vs = 0.030m, 5 bones, <= 10 DC)
 *   23. `c6_mnt_aether_sky_skiff` (grounded drydock skiff, vs = 0.030m, <= 10 DC)
 *   24. `c6_mnt_snowfield_cargo_sled` (iron-runner cargo sled, vs = 0.028m, <= 10 DC)
 */

import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';

const MAT_IRON = 'hammered_iron';
const MAT_GLASS = 'translucent_glass';
const MAT_EMBER = 'emissive_ember';

const block2 = (fn) => (x, y, z) => fn((x >> 1) << 1, (y >> 1) << 1, (z >> 1) << 1);

/* ============================================================================
 * Connectivity & World-Space Articulated Bone Authoring Helpers
 * ========================================================================== */

function pruneToLargestComponent(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const comp = new Int32Array(total);
  const queue = new Int32Array(total);
  let bestId = 0;
  let bestCount = 0;
  let curId = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || comp[i] !== 0) continue;
    curId += 1;
    let head = 0;
    let tail = 0;
    comp[i] = curId;
    queue[tail++] = i;
    while (head < tail) {
      const idx = queue[head++];
      const y = (idx / strideY) | 0;
      const rem = idx - y * strideY;
      const z = (rem / dimX) | 0;
      const x = rem - z * dimX;
      if (x > 0) {
        const n = idx - 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (x + 1 < dimX) {
        const n = idx + 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = idx - dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z + 1 < dimZ) {
        const n = idx + dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = idx - strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y + 1 < dimY) {
        const n = idx + strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = curId;
    }
  }

  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && comp[i] !== bestId) {
      cells[i] = 0;
    }
  }
}

function sweepTube(g, samples, color, mat = 1) {
  for (let i = 1; i < samples.length; i += 1) {
    const a = samples[i - 1];
    const b = samples[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
      const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
      g.ellipsoid(x, y, z, rx, ry, rz, color, mat);
    }
  }
}

function makePart2Solve(vs, extraFn = null) {
  return (n, t, clip, params) => {
    const key = n.name;
    const r = n.rotation;
    if (clip === 'graze') {
      if (key.startsWith('tail')) r.y += 0.14 * Math.sin(4.1 * t);
    } else if (clip === 'fly') {
      if (key.startsWith('tail')) r.x -= 0.14 + 0.06 * Math.sin(4 * t);
    }
    extraFn?.(n, t, clip, vs, params);
  };
}

function createWorldRig(id, vs, archetype, ctx, extraSolve = null) {
  const { bone, complete } = rig(id, vs, archetype, ctx, {
    solve: makePart2Solve(vs, extraSolve),
  });
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, pivot, wBox, sculptFn) {
    const [wx0, wx1, wy0, wy1, wz0, wz1] = wBox;
    const dims = [wx1 - wx0 + 1, wy1 - wy0 + 1, wz1 - wz0 + 1];
    const anchor = [pivot[0] - wx0, pivot[1] - wy0, pivot[2] - wz0];
    bone(name, parent, pivot, dims, anchor, (g) => {
      const wrapCol = (c) =>
        typeof c === 'function' ? (lx, ly, lz) => c(lx + wx0, ly + wy0, lz + wz0) : c;
      const wg = {
        raw: g,
        set(x, y, z, c, m = 1) {
          const ix = Math.round(x);
          const iy = Math.round(y);
          const iz = Math.round(z);
          g.set(ix - wx0, iy - wy0, iz - wz0, typeof c === 'function' ? c(ix, iy, iz) : c, m);
        },
        box(x0, y0, z0, x1, y1, z1, c, m = 1) {
          g.box(
            Math.round(x0) - wx0,
            Math.round(y0) - wy0,
            Math.round(z0) - wz0,
            Math.round(x1) - wx0,
            Math.round(y1) - wy0,
            Math.round(z1) - wz0,
            wrapCol(c),
            m
          );
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = 1) {
          g.ellipsoid(cx - wx0, cy - wy0, cz - wz0, rx, ry, rz, wrapCol(c), m);
        },
        tube(samples, c, m = 1) {
          sweepTube(
            g,
            samples.map((s) => [s[0] - wx0, s[1] - wy0, s[2] - wz0, s[3], s[4], s[5]]),
            wrapCol(c),
            m
          );
        },
        line(pts, c, r = 0, m = 1) {
          strand(
            g,
            pts.map((p) => [p[0] - wx0, p[1] - wy0, p[2] - wz0]),
            wrapCol(c),
            r,
            m
          );
        },
      };
      sculptFn(wg);
      pruneToLargestComponent(g);
    });
  }

  return { wBone, complete };
}

/* ============================================================================
 * 13. c6_mnt_barded_warhorse — 重甲战马 (quadruped, vs = 0.021m, 24 bones)
 * ========================================================================== */
function buildBardedWarhorse(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.021, 'quadruped', ctx);

  const bayCoat = paint('fur', 0x52311f);
  const bayDark = paint('fur', 0x2e1b11);
  const blackMane = paint('fur', 0x1a1715);
  const steelPlate = paint('metal', 0x9aa6b5);
  const steelDark = paint('metal', 0x4d5663);
  const crimsonCloth = paint('silk', 0x961d1d);
  const goldTrim = paint('metal', 0xdfa634);
  const warLeather = paint('silk', 0x59341d);
  const hoofIron = paint('ashlar', 0x1d2026);

  // Pelvis covered in royal crimson heraldic caparison skirting & riveted steel crupper plates!
  wBone('pelvis', 'root', [0, 52, -20], [-20, 20, 32, 70, -37, 0], (wg) => {
    wg.tube([
      [0, 53, -29, 11.8, 11.8, 9.5],
      [0, 54, -18, 13.2, 13.0, 11.0],
      [0, 53, -6, 12.5, 12.5, 8.0],
    ], bayCoat);
    // Crimson caparison skirt with gold hem & fluted steel hip plates
    for (let z = -31; z <= -6; z += 1) {
      for (let a = -15; a <= 15; a += 1) {
        const ang = (a / 15) * 1.48;
        const bx = Math.round(Math.sin(ang) * 14.2);
        const by = Math.round(52 + Math.cos(ang) * 14.5);
        const isPlate = Math.abs(a) >= 4 && Math.abs(a) <= 10 && z >= -26 && z <= -11;
        const isGold = Math.abs(a) >= 14 || z === -31;
        wg.box(bx, by, z, bx, by + 1, z, isPlate ? steelPlate : (isGold ? goldTrim : crimsonCloth));
      }
    }
  });

  // Torso with steel peytral chest-armor, crimson caparison & high-cantle iron-bound war saddle!
  wBone('torso', 'pelvis', [0, 53, -6], [-23, 23, 28, 78, -13, 35], (wg) => {
    wg.tube([
      [0, 53, -6, 12.5, 12.8, 8.0],
      [0, 53, 8, 13.6, 14.2, 12.0],
      [0, 55, 22, 12.8, 13.8, 10.5],
    ], bayCoat);
    // Crimson caparison & riveted steel flank/peytral plates
    for (let z = -8; z <= 28; z += 1) {
      for (let a = -15; a <= 15; a += 1) {
        const ang = (a / 15) * 1.42;
        const bx = Math.round(Math.sin(ang) * 14.6);
        const by = Math.round(53 + Math.cos(ang) * 14.8);
        const frontPeytral = z >= 16 && Math.abs(a) >= 3;
        const isTrim = Math.abs(a) >= 14 || z === 28;
        wg.box(bx, by, z, bx, by + 1, z, frontPeytral ? steelPlate : (isTrim ? goldTrim : crimsonCloth), frontPeytral ? MAT_IRON : 1);
      }
    }
    // Front steel breast-boss shield & high-bridge war saddle!
    wg.ellipsoid(0, 53, 32, 6.5, 6.5, 3.2, steelPlate, MAT_IRON);
    wg.ellipsoid(0, 53, 34, 2.5, 2.5, 1.8, goldTrim, MAT_IRON);
    wg.tube([
      [0, 71, -6, 9.8, 5.2, 3.8],
      [0, 66, 4, 8.6, 2.8, 6.8],
      [0, 72, 13, 7.6, 5.5, 3.5],
    ], warLeather);
    wg.box(-9, 72, -7, 9, 75, -5, steelPlate, MAT_IRON);
    wg.box(-7, 73, 12, 7, 76, 14, steelPlate, MAT_IRON);
    for (const s of [-1, 1]) {
      wg.line([[s * 13, 64, 4], [s * 16, 35, 4]], warLeather, 1.1);
      wg.box(s * 15, 30, 2, s * 17, 35, 7, steelDark, MAT_IRON);
    }
  });

  // Armored crinet steel neck-lames along upper neck_0 & neck_1!
  wBone('neck_0', 'torso', [0, 58, 22], [-14, 14, 48, 82, 15, 41], (wg) => {
    wg.tube([[0, 58, 21, 9.5, 10.8, 7.0], [0, 70, 32, 7.8, 9.4, 6.5]], bayCoat);
    for (let k = 0; k < 4; k += 1) {
      const cy = 66 + k * 3.5;
      const cz = 20 + k * 3.0;
      wg.ellipsoid(0, cy, cz, 5.8, 2.6, 3.5, k % 2 === 0 ? steelPlate : steelDark, MAT_IRON);
    }
  });

  wBone('neck_1', 'neck_0', [0, 70, 32], [-13, 13, 61, 92, 26, 50], (wg) => {
    wg.tube([[0, 70, 32, 7.4, 8.8, 6.0], [0, 80, 41, 6.0, 7.4, 5.8]], bayCoat);
    for (let k = 0; k < 3; k += 1) {
      wg.ellipsoid(0, 78 + k * 3.5, 31 + k * 3.0, 5.0, 2.4, 3.2, k % 2 === 0 ? steelPlate : goldTrim, MAT_IRON);
    }
    for (const s of [-1, 1]) {
      wg.line([[s * 6, 79, 42], [s * 8, 68, 26]], warLeather, 1.0);
    }
  });

  // Equine head wearing riveted steel chanfron face-armor & forehead rondel spike!
  wBone('head', 'neck_1', [0, 80, 41], [-14, 14, 67, 96, 34, 67], (wg) => {
    wg.tube([
      [0, 82, 41, 6.4, 7.0, 6.5],
      [0, 78, 51, 5.0, 5.4, 6.5],
      [0, 74, 60, 4.0, 4.0, 4.5],
    ], bayDark);
    // Steel chanfron plate covering forehead & nasal bridge + brass trim + central spike!
    wg.tube([
      [0, 86, 43, 5.2, 2.5, 4.8],
      [0, 82, 52, 4.0, 2.2, 5.2],
      [0, 78, 59, 3.0, 1.8, 3.5],
    ], steelPlate, MAT_IRON);
    wg.tube([[0, 85, 47, 1.8, 1.8, 1.8], [0, 89, 51, 0.9, 0.9, 0.9]], goldTrim, MAT_IRON);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.8, 82, 46, 1.5, 2.0, 2.2, 0x161412);
      wg.set(s * 6.2, 83, 47, 0xfaf5e8);
      wg.ellipsoid(s * 5.0, 74, 57, 1.5, 1.5, 1.5, goldTrim, MAT_IRON);
    }
  });

  wBone('jaw', 'head', [0, 75, 46], [-9, 9, 67, 79, 42, 63], (wg) => {
    wg.tube([[0, 75, 46, 4.0, 2.8, 4.2], [0, 71, 58, 3.0, 2.2, 3.8]], bayDark);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 87, 41], [s * 4 - 6, s * 4 + 6, 84, 99, 36, 46], (wg) => {
      wg.tube([[s * 4, 87, 41, 2.1, 2.2, 2.0], [s * 6, 96, 39, 1.2, 1.4, 1.2]], steelDark);
    });
  }

  // 4 armored warhorse legs with steel cannon-greaves & heavy iron hooves
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 8;
      const lz = front ? 20 : -24;
      const kneeZ = lz + (front ? -2 : 4);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 46, lz], [lx - 7, lx + 7, 22, 54, lz - 9, lz + 9], (wg) => {
        wg.tube([[lx, 48, lz, 5.0, 6.2, 5.4], [lx, 25, kneeZ, 3.2, 3.4, 3.4]], bayCoat);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 25, kneeZ], [lx - 5, lx + 5, 4, 29, lz - 8, lz + 8], (wg) => {
        wg.tube([[lx, 25, kneeZ, 3.0, 3.0, 3.0], [lx, 6, lz + 1, 2.3, 2.4, 2.4]], (x, y, z) => (z > lz && y >= 10 && y <= 22 ? steelDark(x, y, z) : bayDark(x, y, z)));
      });
      wBone(`hoof_${tag}`, `leg_${tag}_lower`, [lx, 6, lz + 1], [lx - 5, lx + 5, 0, 10, lz - 5, lz + 8], (wg) => {
        wg.tube([[lx, 6, lz + 1, 2.6, 2.3, 2.7], [lx, 1, lz + 2, 3.2, 1.8, 3.6]], hoofIron);
      });
    }
  }

  // Braided steel-clasped black warhorse tail (`tail_0/1/2`)
  wBone('tail_0', 'pelvis', [0, 54, -33], [-8, 8, 38, 58, -46, -29], (wg) => {
    wg.tube([[0, 54, -33, 3.4, 3.4, 3.4], [0, 44, -41, 4.0, 4.2, 4.0]], (x, y, z) => (y > 49 ? goldTrim(x, y, z) : blackMane(x, y, z)));
  });
  wBone('tail_1', 'tail_0', [0, 44, -41], [-9, 9, 24, 48, -51, -37], (wg) => {
    wg.tube([[0, 44, -41, 4.0, 4.2, 4.0], [0, 29, -46, 4.4, 4.6, 4.4]], blackMane);
  });
  wBone('tail_2', 'tail_1', [0, 29, -46], [-8, 8, 12, 33, -53, -41], (wg) => {
    wg.tube([[0, 29, -46, 4.0, 4.2, 4.0], [0, 16, -48, 2.2, 2.5, 2.2]], blackMane);
  });

  return complete();
}

/* ============================================================================
 * 14. c6_mnt_magma_saddle_drake — 熔岩鞍蜥 (winged_drake, vs = 0.022m, 28 bones)
 * ========================================================================== */
function buildMagmaSaddleDrake(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.022, 'winged_drake', ctx);

  const basaltScale = paint('scale', 0x3b3533);
  const obsidianDark = paint('scale', 0x211e1d);
  const firehideMembrane = paint('feather', 0x78221b);
  const emberCrack = paint('glaze', 0xd64818);
  const magmaCore = paint('glaze', 0xff9424);
  const ironSaddle = paint('metal', 0x525b68);
  const brassRivet = paint('metal', 0xe0a230);

  const magmaArmor = (x, y, z) => {
    if (y < 23 && Math.abs(x) < 9) return magmaCore(x, y, z);
    const fissure = (Math.floor((x + z) / 5) + Math.floor(y / 4)) % 6 === 0;
    return fissure ? emberCrack(x, y, z) : (y > 36 ? obsidianDark(x, y, z) : basaltScale(x, y, z));
  };

  wBone('pelvis', 'root', [0, 28, -20], [-20, 20, 14, 52, -36, -2], (wg) => {
    wg.tube([
      [0, 28, -29, 10.5, 9.5, 8.5],
      [0, 29, -17, 13.5, 11.8, 11.0],
      [0, 29, -5, 13.8, 12.0, 7.5],
    ], magmaArmor);
    for (const sz of [-25, -16, -8]) {
      wg.tube([[0, 38, sz, 2.4, 2.4, 2.6], [0, 48, sz - 3, 1.1, 1.1, 1.2]], magmaCore, MAT_EMBER);
    }
  });

  // Heavy geothermal drake torso + insulated black-iron saddle frame & glowing magma spines!
  wBone('torso', 'pelvis', [0, 29, -5], [-24, 24, 14, 58, -12, 30], (wg) => {
    wg.tube([
      [0, 29, -5, 14.0, 12.2, 8.0],
      [0, 30, 8, 15.8, 13.6, 12.0],
      [0, 32, 22, 13.2, 12.2, 9.5],
    ], magmaArmor);
    // Twin lateral rows of glowing thermal crystal vents + elevated black-iron saddle bridge!
    for (const s of [-1, 1]) {
      for (const sz of [-4, 5, 14]) {
        wg.tube([[s * 9, 39, sz, 2.0, 2.0, 2.0], [s * 12, 46, sz - 2, 1.0, 1.0, 1.0]], magmaCore, MAT_EMBER);
      }
      wg.box(s * 11 - 1, 38, -6, s * 11 + 1, 45, 14, ironSaddle, MAT_IRON);
      wg.line([[s * 12, 43, 4], [s * 17, 22, 4]], ironSaddle, 1.1, MAT_IRON);
    }
    wg.tube([
      [0, 48, -6, 9.2, 3.6, 3.8],
      [0, 45, 4, 8.5, 2.8, 6.8],
      [0, 49, 13, 7.5, 4.2, 3.5],
    ], ironSaddle, MAT_IRON);
    wg.box(-8, 49, -6, 8, 51, -4, brassRivet, MAT_IRON);
    wg.tube([[0, 41, 22, 2.4, 2.4, 2.4], [0, 52, 19, 1.1, 1.1, 1.1]], magmaCore, MAT_EMBER);
  });

  // Four volcanic gliding wings (`wing_L_inner`, `wing_L_outer`, `wing_R_inner`, `wing_R_outer`)!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`wing_${side}_inner`, 'torso', [s * 13, 36, 11], [Math.min(s * 13, s * 39) - 6, Math.max(s * 13, s * 39) + 6, 26, 56, -16, 19], (wg) => {
      wg.tube([[s * 13, 36, 11, 3.4, 3.4, 3.4], [s * 38, 49, 4, 2.6, 2.6, 2.6]], basaltScale);
      for (let i = 0; i <= 25; i += 1) {
        const t = i / 25;
        const wx = Math.round(s * (13 + t * 25));
        const wy = Math.round(36 + t * 13);
        const frontZ = Math.round(11 - t * 7);
        const spanZ = Math.round(16 + t * 8);
        wg.box(wx, wy - 1, frontZ - spanZ, wx, wy, frontZ, (x, y, z) => ((x + z) % 7 === 0 ? emberCrack(x, y, z) : firehideMembrane(x, y, z)));
      }
    });
    wBone(`wing_${side}_outer`, `wing_${side}_inner`, [s * 38, 49, 4], [Math.min(s * 38, s * 68) - 5, Math.max(s * 38, s * 68) + 5, 30, 56, -26, 10], (wg) => {
      wg.tube([[s * 38, 49, 4, 2.5, 2.5, 2.5], [s * 66, 38, -8, 1.4, 1.4, 1.4]], obsidianDark);
      wg.ellipsoid(s * 38, 51, 5, 2.2, 2.2, 2.2, magmaCore);
      for (let i = 0; i <= 28; i += 1) {
        const t = i / 28;
        const wx = Math.round(s * (38 + t * 28));
        const wy = Math.round(49 - t * 11);
        const frontZ = Math.round(4 - t * 12);
        const spanZ = Math.max(2, Math.round(23 * (1 - t * 0.82)));
        wg.box(wx, wy - 1, frontZ - spanZ, wx, wy, frontZ, (x, y, z) => ((x + z) % 6 === 0 ? emberCrack(x, y, z) : firehideMembrane(x, y, z)));
      }
    });
  }

  wBone('neck_0', 'torso', [0, 34, 22], [-14, 14, 23, 52, 16, 38], (wg) => {
    wg.tube([[0, 33, 21, 10.5, 10.0, 6.5], [0, 39, 32, 8.8, 8.6, 6.0]], magmaArmor);
    wg.tube([[0, 43, 27, 2.0, 2.0, 2.0], [0, 50, 24, 1.0, 1.0, 1.0]], magmaCore);
  });

  wBone('neck_1', 'neck_0', [0, 39, 32], [-13, 13, 29, 56, 27, 46], (wg) => {
    wg.tube([[0, 39, 32, 8.5, 8.2, 5.5], [0, 44, 41, 7.2, 7.0, 5.5]], magmaArmor);
    wg.tube([[0, 47, 36, 1.8, 1.8, 1.8], [0, 54, 33, 0.9, 0.9, 0.9]], magmaCore);
  });

  // Armored volcanic drake skull with glowing magma eyes, nasal horn & iron bit chains!
  wBone('head', 'neck_1', [0, 44, 41], [-15, 15, 36, 64, 34, 65], (wg) => {
    wg.tube([
      [0, 45, 41, 8.0, 7.2, 6.5],
      [0, 43, 51, 6.2, 5.4, 6.5],
      [0, 42, 60, 4.4, 3.8, 4.2],
    ], basaltScale);
    wg.tube([[0, 45, 59, 1.8, 1.8, 1.8], [0, 51, 62, 1.0, 1.0, 1.0]], magmaCore);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.2, 46, 48, 1.8, 2.0, 2.4, magmaCore, MAT_EMBER);
      // Swept obsidian brow horns
      wg.tube([[s * 5, 49, 42, 2.6, 2.6, 2.6], [s * 10, 59, 35, 1.3, 1.3, 1.3]], obsidianDark);
    }
  });

  wBone('jaw', 'head', [0, 39, 44], [-9, 9, 33, 43, 41, 62], (wg) => {
    wg.tube([[0, 39, 44, 5.6, 2.8, 5.0], [0, 38, 58, 3.6, 2.2, 4.0]], emberCrack);
  });

  // Flared basalt-and-ember ear-fin horns (`ear_L`, `ear_R`) satisfying mandatory quadruped/drake anatomy!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 45, 41], [s * 7 - 9, s * 7 + 9, 40, 55, 31, 44], (wg) => {
      wg.tube([[s * 7, 45, 41, 2.2, 2.2, 2.2], [s * 14, 51, 33, 1.3, 1.8, 1.3]], emberCrack);
    });
  }

  // 4 powerful rock-climbing drake limbs (`leg_FL/FR/BL/BR_upper/lower` + `paw_*`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const hipX = s * 13;
      const kneeX = s * 18;
      const lz = front ? 18 : -20;
      const kneeZ = lz + (front ? -2 : 4);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [hipX, 26, lz], [Math.min(hipX, kneeX) - 6, Math.max(hipX, kneeX) + 6, 12, 33, lz - 8, lz + 8], (wg) => {
        wg.tube([[hipX, 27, lz, 5.2, 5.8, 5.5], [kneeX, 15, kneeZ, 4.0, 4.0, 4.0]], magmaArmor);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [kneeX, 15, kneeZ], [kneeX - 6, kneeX + 6, 3, 20, lz - 8, lz + 8], (wg) => {
        wg.tube([[kneeX, 15, kneeZ, 3.8, 3.8, 3.8], [kneeX, 5, lz + 1, 3.2, 3.0, 3.2]], basaltScale);
      });
      wBone(`paw_${tag}`, `leg_${tag}_lower`, [kneeX, 5, lz + 1], [kneeX - 7, kneeX + 7, 0, 9, lz - 4, lz + 12], (wg) => {
        wg.ellipsoid(kneeX, 3, lz + 2, 4.2, 2.6, 4.5, obsidianDark);
        for (const tx of [-3, 0, 3]) {
          wg.tube([[kneeX + tx, 2, lz + 4, 1.4, 1.3, 1.5], [kneeX + tx, 1, lz + 9, 1.0, 1.0, 1.5]], emberCrack);
        }
      });
    }
  }

  // Heavy 3-segment magma-crested drake tail (`tail_0/1/2`)
  wBone('tail_0', 'pelvis', [0, 27, -29], [-11, 11, 17, 42, -47, -26], (wg) => {
    wg.tube([[0, 27, -29, 8.5, 8.0, 6.0], [0, 24, -44, 6.2, 6.0, 5.5]], magmaArmor);
    wg.tube([[0, 33, -37, 2.0, 2.0, 2.0], [0, 40, -40, 1.0, 1.0, 1.0]], magmaCore);
  });
  wBone('tail_1', 'tail_0', [0, 24, -44], [-9, 9, 14, 36, -61, -41], (wg) => {
    wg.tube([[0, 24, -44, 5.8, 5.6, 5.0], [0, 20, -58, 4.0, 4.0, 4.5]], magmaArmor);
    wg.tube([[0, 28, -51, 1.6, 1.6, 1.6], [0, 34, -54, 0.9, 0.9, 0.9]], magmaCore);
  });
  wBone('tail_2', 'tail_1', [0, 20, -58], [-8, 8, 12, 29, -75, -55], (wg) => {
    wg.tube([[0, 20, -58, 3.6, 3.6, 4.0], [0, 17, -71, 2.0, 2.0, 2.8]], basaltScale);
    wg.ellipsoid(0, 18, -71, 4.8, 2.4, 4.2, magmaCore); // glowing tail mace spade
  });

  return complete();
}

/* ============================================================================
 * 15. c6_mnt_ironhorn_battle_ram — 铁角战羊 (quadruped, vs = 0.020m, 24 bones)
 * ========================================================================== */
function buildIronhornBattleRam(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.020, 'quadruped', ctx);

  const fleeceLight = paint('fur', 0xe5e0d6);
  const fleeceMain = paint('fur', 0xc8c1b6);
  const fleeceDark = paint('fur', 0x696159);
  const hornStone = paint('timber', 0x7d7367);
  const ironMail = paint('metal', 0x56606e);
  const bronzeBand = paint('metal', 0xd6962a);
  const cobaltBlanket = paint('silk', 0x20408c);
  const saddleLeather = paint('silk', 0x5e391f);
  const hoofBlack = paint('ashlar', 0x1e1b18);

  const ramWool = (x, y, z) => (y < 32 ? fleeceDark(x, y, z) : ((x + y + z) % 5 === 0 ? fleeceLight(x, y, z) : fleeceMain(x, y, z)));

  wBone('pelvis', 'root', [0, 42, -18], [-20, 20, 26, 60, -34, -2], (wg) => {
    wg.tube([
      [0, 43, -26, 12.2, 12.0, 9.0],
      [0, 44, -15, 14.0, 13.5, 10.5],
      [0, 44, -5, 13.8, 13.5, 7.5],
    ], ramWool);
  });

  // Broad dwarven battle-ram barrel + cobalt & bronze saddle blanket + scale-mail shoulder armor!
  wBone('torso', 'pelvis', [0, 44, -5], [-23, 23, 24, 68, -12, 28], (wg) => {
    wg.tube([
      [0, 44, -5, 14.0, 13.8, 8.0],
      [0, 45, 7, 15.2, 15.0, 11.5],
      [0, 46, 19, 14.5, 15.2, 9.5],
    ], ramWool);
    // Cobalt war-blanket & riveted iron scale shoulder plates
    for (let z = -7; z <= 21; z += 1) {
      for (let a = -15; a <= 15; a += 1) {
        const ang = (a / 15) * 1.32;
        const bx = Math.round(Math.sin(ang) * 16.0);
        const by = Math.round(45 + Math.cos(ang) * 15.6);
        const isArmor = z >= 12 && Math.abs(a) >= 3;
        const isTrim = Math.abs(a) >= 14 || z === -7 || z === 11;
        wg.box(bx, by, z, bx, by + 1, z, isArmor ? ironMail : (isTrim ? bronzeBand : cobaltBlanket), isArmor ? MAT_IRON : 1);
      }
    }
    wg.tube([
      [0, 62, -5, 8.8, 3.6, 3.6],
      [0, 59, 4, 8.0, 2.6, 6.2],
      [0, 63, 11, 7.2, 4.0, 3.4],
    ], saddleLeather);
    wg.ellipsoid(0, 45, 27, 5.5, 5.5, 2.8, bronzeBand, MAT_IRON);
  });

  wBone('neck_0', 'torso', [0, 48, 19], [-15, 15, 34, 65, 13, 33], (wg) => {
    wg.tube([[0, 48, 18, 11.2, 12.0, 6.8], [0, 53, 27, 9.8, 10.5, 6.0]], fleeceLight);
  });

  wBone('neck_1', 'neck_0', [0, 53, 27], [-14, 14, 41, 68, 22, 39], (wg) => {
    wg.tube([[0, 53, 27, 9.4, 9.8, 5.5], [0, 56, 33, 8.0, 8.4, 5.5]], fleeceLight);
  });

  // Battering-ram skull with iron forehead boss & massive 360-degree curled bronze-banded spiral horns!
  wBone('head', 'neck_1', [0, 56, 33], [-27, 27, 42, 72, 22, 53], (wg) => {
    wg.tube([
      [0, 57, 34, 7.5, 7.5, 6.2],
      [0, 54, 42, 5.8, 5.6, 5.5],
      [0, 51, 48, 4.5, 4.2, 3.8],
    ], fleeceDark);
    // Riveted iron ramming brow-plate
    wg.box(-5, 57, 36, 5, 63, 45, ironMail, MAT_IRON);

    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.4, 57, 39, 1.5, 1.7, 2.0, 0xf2b829);
      // Full spiral curled mountain-ram horns with bronze armor bands!
      const spiral = [];
      for (let k = 0; k <= 14; k += 1) {
        const t = k / 14;
        const ang = t * Math.PI * 1.95;
        const rad = 8.5 - t * 2.5;
        const hx = s * (7 + t * 14);
        const hy = 58 + Math.cos(ang) * rad;
        const hz = 35 - Math.sin(ang) * rad;
        const hr = 4.2 - t * 2.2;
        spiral.push([hx, hy, hz, hr, hr, hr]);
      }
      wg.tube(spiral, (x, y, z) => (Math.abs(x) % 5 === 0 ? bronzeBand(x, y, z) : hornStone(x, y, z)));
      // Bronze horn-tip ferrules
      const last = spiral[spiral.length - 1];
      wg.ellipsoid(last[0], last[1], last[2], 2.4, 2.4, 2.4, bronzeBand, MAT_IRON);
    }
  });

  wBone('jaw', 'head', [0, 50, 38], [-7, 7, 45, 53, 35, 49], (wg) => {
    wg.tube([[0, 50, 38, 4.0, 2.2, 3.8], [0, 48, 46, 3.0, 1.8, 3.0]], fleeceDark);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 55, 34], [s * 7 - 6, s * 7 + 6, 49, 58, 30, 38], (wg) => {
      wg.tube([[s * 7, 55, 34, 1.8, 1.8, 1.8], [s * 11, 52, 33, 1.4, 1.8, 1.4]], fleeceMain);
    });
  }

  // Stocky sure-footed mountain ram legs & cloven iron-shod hooves
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 8;
      const lz = front ? 16 : -20;
      const kneeZ = lz + (front ? -1 : 3);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 36, lz], [lx - 7, lx + 7, 17, 42, lz - 7, lz + 7], (wg) => {
        wg.tube([[lx, 38, lz, 5.0, 5.5, 5.2], [lx, 20, kneeZ, 3.5, 3.5, 3.5]], fleeceMain);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 20, kneeZ], [lx - 5, lx + 5, 4, 24, lz - 6, lz + 7], (wg) => {
        wg.tube([[lx, 20, kneeZ, 3.2, 3.2, 3.2], [lx, 5, lz + 1, 2.6, 2.6, 2.6]], fleeceDark);
      });
      wBone(`hoof_${tag}`, `leg_${tag}_lower`, [lx, 5, lz + 1], [lx - 5, lx + 5, 0, 9, lz - 4, lz + 7], (wg) => {
        wg.tube([[lx, 5, lz + 1, 2.8, 2.2, 2.8], [lx, 1, lz + 2, 3.4, 1.6, 3.6]], hoofBlack);
      });
    }
  }

  // Woolly 3-segment mountain ram tail (`tail_0/1/2`)
  wBone('tail_0', 'pelvis', [0, 44, -29], [-6, 6, 37, 48, -37, -27], (wg) => {
    wg.tube([[0, 44, -29, 3.4, 3.4, 3.4], [0, 40, -34, 3.2, 3.2, 3.2]], fleeceMain);
  });
  wBone('tail_1', 'tail_0', [0, 40, -34], [-6, 6, 32, 43, -41, -31], (wg) => {
    wg.tube([[0, 40, -34, 3.0, 3.0, 3.0], [0, 35, -37, 2.8, 2.8, 2.8]], fleeceLight);
  });
  wBone('tail_2', 'tail_1', [0, 35, -37], [-5, 5, 28, 38, -43, -34], (wg) => {
    wg.tube([[0, 35, -37, 2.5, 2.5, 2.5], [0, 31, -39, 1.8, 1.8, 1.8]], fleeceDark);
  });

  return complete();
}

/* ============================================================================
 * 16. c6_mnt_stormfeather_hippogriff — 雷羽角鹰 (winged_drake, vs = 0.021m, 28 bones)
 * ========================================================================== */
function buildStormfeatherHippogriff(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.021, 'winged_drake', ctx);

  const stormIndigo = paint('feather', 0x224c66);
  const stormCyan = paint('feather', 0x45bfe8);
  const cloudWhite = paint('feather', 0xe8f1f8);
  const roanCoat = paint('fur', 0x8b9db0);
  const talonGold = paint('scale', 0xe2a828);
  const beakGold = paint('glaze', 0xebaf26);
  const hoofDark = paint('ashlar', 0x1e2530);
  const skyBlanket = paint('silk', 0x17699e);
  const saddleLeather = paint('silk', 0x5c371e);
  const brassRing = paint('metal', 0xdba634);

  // Equine silver-roan hindquarters (`pelvis`)
  wBone('pelvis', 'root', [0, 48, -20], [-19, 19, 32, 66, -36, -2], (wg) => {
    wg.tube([
      [0, 49, -28, 11.2, 11.5, 9.0],
      [0, 50, -17, 12.5, 12.2, 10.5],
      [0, 49, -6, 12.2, 12.0, 7.5],
    ], roanCoat);
  });

  // Feathered storm-eagle forequarters (`torso`) + double-buckled skyrider saddle!
  wBone('torso', 'pelvis', [0, 49, -6], [-23, 23, 28, 72, -13, 31], (wg) => {
    wg.tube([
      [0, 49, -6, 12.4, 12.2, 8.0],
      [0, 50, 7, 13.8, 14.0, 11.5],
      [0, 52, 20, 13.0, 13.8, 10.0],
    ], (x, y, z) => (z < 2 ? roanCoat(x, y, z) : (y < 42 ? cloudWhite(x, y, z) : stormIndigo(x, y, z))));
    // Sky-blue saddle pad & leather glider saddle
    for (let z = -7; z <= 13; z += 1) {
      for (let a = -14; a <= 14; a += 1) {
        const ang = (a / 14) * 1.2;
        const bx = Math.round(Math.sin(ang) * 14.5);
        const by = Math.round(50 + Math.cos(ang) * 14.4);
        wg.set(bx, by, z, skyBlanket);
      }
    }
    wg.tube([
      [0, 65, -5, 8.5, 3.4, 3.6],
      [0, 63, 3, 7.8, 2.5, 6.0],
      [0, 66, 11, 6.8, 3.8, 3.4],
    ], saddleLeather);
    for (const s of [-1, 1]) {
      wg.line([[s * 11, 55, 19], [0, 50, 29]], saddleLeather, 1.4);
      wg.line([[s * 13, 61, 4], [s * 15, 35, 4]], saddleLeather, 1.0);
      wg.box(s * 14, 31, 2, s * 16, 35, 6, brassRing, MAT_IRON);
    }
    wg.ellipsoid(0, 50, 30, 2.6, 2.6, 2.0, brassRing, MAT_IRON);
  });

  // Broad soaring storm-feathered eagle wings (`wing_L/R_inner` + `wing_L/R_outer`)!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`wing_${side}_inner`, 'torso', [s * 13, 56, 10], [Math.min(s * 13, s * 42) - 5, Math.max(s * 13, s * 42) + 5, 44, 76, -18, 18], (wg) => {
      wg.tube([[s * 13, 56, 10, 3.5, 3.5, 3.5], [s * 41, 70, 3, 2.8, 2.8, 2.8]], stormIndigo);
      for (let i = 0; i <= 28; i += 1) {
        const t = i / 28;
        const wx = Math.round(s * (13 + t * 28));
        const wy = Math.round(56 + t * 14);
        const frontZ = Math.round(10 - t * 7);
        const spanZ = Math.round(17 + t * 8);
        wg.box(wx, wy - 1, frontZ - spanZ, wx, wy + 1, frontZ, (x, y, z) => {
          const d = frontZ - z;
          return d > spanZ * 0.68 ? cloudWhite(x, y, z) : (d > spanZ * 0.36 ? stormCyan(x, y, z) : stormIndigo(x, y, z));
        });
      }
    });
    wBone(`wing_${side}_outer`, `wing_${side}_inner`, [s * 41, 70, 3], [Math.min(s * 41, s * 74) - 5, Math.max(s * 41, s * 74) + 5, 50, 76, -28, 9], (wg) => {
      wg.tube([[s * 41, 70, 3, 2.6, 2.6, 2.6], [s * 72, 59, -9, 1.4, 1.4, 1.4]], stormCyan);
      for (let i = 0; i <= 31; i += 1) {
        const t = i / 31;
        const wx = Math.round(s * (41 + t * 31));
        const wy = Math.round(70 - t * 11);
        const frontZ = Math.round(3 - t * 12);
        const spanZ = Math.max(3, Math.round(24 * (1 - t * 0.78)));
        wg.box(wx, wy - 1, frontZ - spanZ, wx, wy, frontZ, (x, y, z) => (frontZ - z > spanZ * 0.5 ? cloudWhite(x, y, z) : stormCyan(x, y, z)));
      }
    });
  }

  // Plumed eagle neck (`neck_0`, `neck_1`)
  wBone('neck_0', 'torso', [0, 56, 20], [-13, 13, 47, 76, 14, 36], (wg) => {
    wg.tube([[0, 56, 19, 9.5, 10.2, 6.8], [0, 67, 29, 8.0, 8.6, 6.2]], (x, y, z) => (y < 61 && z > 22 ? cloudWhite(x, y, z) : stormIndigo(x, y, z)));
  });

  wBone('neck_1', 'neck_0', [0, 67, 29], [-12, 12, 60, 86, 23, 43], (wg) => {
    wg.tube([[0, 67, 29, 7.6, 8.0, 5.8], [0, 77, 36, 6.5, 6.8, 5.6]], cloudWhite);
    for (const s of [-1, 1]) {
      wg.line([[s * 6, 76, 37], [s * 8, 64, 18]], saddleLeather, 0.9);
    }
  });

  // Regal white-and-cyan storm-eagle head with fierce hooked golden raptor beak!
  wBone('head', 'neck_1', [0, 77, 36], [-13, 13, 70, 92, 27, 56], (wg) => {
    wg.ellipsoid(0, 79, 38, 7.2, 6.8, 7.5, cloudWhite);
    // Swept storm-cyan crown feathers
    for (const sx of [-3, 0, 3]) {
      wg.tube([[sx, 84, 36, 1.8, 1.8, 1.8], [sx * 1.2, 89, 29, 1.1, 1.2, 1.2]], stormCyan);
    }
    // Fierce hooked golden eagle beak
    wg.tube([
      [0, 78, 44, 4.0, 3.6, 3.5],
      [0, 77, 51, 2.4, 2.6, 3.0],
      [0, 73, 54, 1.2, 1.6, 1.4],
    ], beakGold);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.8, 80, 41, 1.6, 1.8, 2.0, stormCyan);
      wg.set(s * 6.4, 80, 42, 0x101822);
      wg.ellipsoid(s * 4.5, 76, 46, 1.3, 1.3, 1.3, brassRing, MAT_IRON);
    }
  });

  wBone('jaw', 'head', [0, 74, 42], [-6, 6, 71, 77, 40, 51], (wg) => {
    wg.tube([[0, 74, 42, 3.0, 1.8, 3.0], [0, 74, 49, 1.6, 1.4, 2.2]], beakGold);
  });

  // Swept eagle ear-tuft plumes (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 6, 82, 36], [s * 6 - 7, s * 6 + 7, 79, 91, 27, 39], (wg) => {
      wg.tube([[s * 6, 82, 36, 2.0, 2.0, 2.0], [s * 11, 88, 29, 1.2, 1.5, 1.2]], stormCyan);
    });
  }

  // Eagle taloned forelegs (`FL`, `FR`) + silver-roan equine hooved hindlegs (`BL`, `BR`)!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 8;
      const lz = front ? 18 : -22;
      const kneeZ = lz + (front ? -2 : 4);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 43, lz], [lx - 7, lx + 7, 20, 50, lz - 8, lz + 8], (wg) => {
        wg.tube([[lx, 45, lz, 4.8, 5.8, 5.2], [lx, 23, kneeZ, 3.0, 3.2, 3.2]], front ? stormIndigo : roanCoat);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 23, kneeZ], [lx - 5, lx + 5, 4, 27, lz - 7, lz + 8], (wg) => {
        wg.tube([[lx, 23, kneeZ, 2.8, 2.8, 2.8], [lx, 6, lz + 1, 2.2, 2.2, 2.2]], front ? talonGold : roanCoat);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [lx, 6, lz + 1], [lx - 6, lx + 6, 0, 9, lz - 5, lz + 10], (wg) => {
        if (front) {
          wg.ellipsoid(lx, 4, lz + 2, 3.0, 2.4, 3.2, talonGold);
          for (const [tx, tz] of [[-3, 7], [0, 8], [3, 7], [0, -3]]) {
            wg.tube([[lx, 3, lz + 2, 1.5, 1.4, 1.5], [lx + tx, 1, lz + tz, 1.0, 1.0, 1.3]], hoofDark);
          }
        } else {
          wg.tube([[lx, 6, lz + 1, 2.5, 2.2, 2.6], [lx, 1, lz + 2, 3.0, 1.6, 3.4]], hoofDark);
        }
      });
    }
  }

  // Flowing silver-and-cyan plumed tail (`tail_0/1/2`)
  wBone('tail_0', 'pelvis', [0, 50, -31], [-8, 8, 38, 54, -43, -28], (wg) => {
    wg.tube([[0, 50, -31, 3.2, 3.2, 3.2], [0, 42, -39, 4.0, 4.0, 4.0]], stormIndigo);
  });
  wBone('tail_1', 'tail_0', [0, 42, -39], [-9, 9, 26, 46, -49, -35], (wg) => {
    wg.tube([[0, 42, -39, 4.0, 4.0, 4.0], [0, 29, -45, 4.2, 4.2, 4.2]], stormCyan);
  });
  wBone('tail_2', 'tail_1', [0, 29, -45], [-8, 8, 15, 33, -52, -40], (wg) => {
    wg.tube([[0, 29, -45, 3.8, 3.8, 3.8], [0, 18, -48, 2.2, 2.4, 2.2]], cloudWhite);
  });

  return complete();
}

/* ============================================================================
 * 17. c6_mnt_nightshade_panther — 夜影黑豹 (quadruped, vs = 0.019m, 24 bones)
 * ========================================================================== */
function buildNightshadePanther(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.019, 'quadruped', ctx);

  const obsidianFur = paint('fur', 0x1e202c);
  const duskSlate = paint('fur', 0x343850);
  const violetRosette = paint('fur', 0x55398c);
  const scoutLeather = paint('silk', 0x3f291c);
  const silverTrim = paint('metal', 0xcbd5e2);
  const amethystGem = paint('glaze', 0xa25ef0);
  const moonEye = paint('glaze', 0x5ee388);
  const clawIvory = paint('plaster', 0xebe4d6);

  const pantherPelt = (x, y, z) => {
    if (y < 29 && Math.abs(x) < 7) return duskSlate(x, y, z);
    const rosette = Math.sin(x * 0.45) * Math.cos(z * 0.35) > 0.58;
    return rosette ? violetRosette(x, y, z) : ((y + z) % 8 === 0 ? duskSlate(x, y, z) : obsidianFur(x, y, z));
  };

  wBone('pelvis', 'root', [0, 38, -22], [-17, 17, 24, 52, -38, -4], (wg) => {
    wg.tube([
      [0, 39, -30, 9.8, 10.2, 8.5],
      [0, 40, -18, 11.2, 11.5, 11.0],
      [0, 39, -7, 10.8, 11.0, 7.5],
    ], pantherPelt);
  });

  // Lithe muscular feline torso + lightweight scout leather saddle & silver-amethyst chest harness!
  wBone('torso', 'pelvis', [0, 39, -7], [-19, 19, 24, 58, -13, 30], (wg) => {
    wg.tube([
      [0, 39, -7, 10.6, 10.8, 8.0],
      [0, 39, 7, 11.8, 12.2, 12.0],
      [0, 41, 21, 11.2, 12.4, 9.5],
    ], pantherPelt);
    // Low-profile violet-trimmed scout saddle
    for (let z = -6; z <= 13; z += 1) {
      for (let a = -13; a <= 13; a += 1) {
        const ang = (a / 13) * 1.18;
        const bx = Math.round(Math.sin(ang) * 12.6);
        const by = Math.round(39 + Math.cos(ang) * 12.8);
        wg.set(bx, by, z, (Math.abs(a) >= 12 || z === -6 || z === 13) ? violetRosette : scoutLeather);
      }
    }
    wg.tube([
      [0, 53, -5, 7.6, 3.0, 3.4],
      [0, 51, 4, 7.0, 2.4, 6.0],
      [0, 54, 11, 6.2, 3.4, 3.2],
    ], scoutLeather);
    for (const s of [-1, 1]) {
      wg.line([[s * 10, 44, 19], [0, 39, 28]], silverTrim, 1.2, MAT_IRON);
      wg.line([[s * 11, 49, 4], [s * 14, 26, 4]], scoutLeather, 1.0);
      wg.box(s * 13, 22, 2, s * 15, 26, 6, silverTrim, MAT_IRON);
    }
    wg.ellipsoid(0, 39, 29, 2.6, 2.8, 2.0, amethystGem);
  });

  wBone('neck_0', 'torso', [0, 44, 21], [-12, 12, 34, 58, 15, 34], (wg) => {
    wg.tube([[0, 43, 20, 9.2, 9.8, 6.2], [0, 48, 28, 8.2, 8.6, 5.8]], pantherPelt);
  });

  wBone('neck_1', 'neck_0', [0, 48, 28], [-11, 11, 39, 60, 23, 39], (wg) => {
    wg.tube([[0, 48, 28, 7.8, 8.2, 5.2], [0, 51, 33, 7.2, 7.5, 5.0]], obsidianFur);
  });

  // Sleek broad feline skull with glowing emerald-moon eyes, silver bridle & ivory canines!
  wBone('head', 'neck_1', [0, 51, 33], [-13, 13, 43, 62, 27, 51], (wg) => {
    wg.ellipsoid(0, 53, 36, 8.4, 7.4, 7.8, obsidianFur);
    wg.tube([[0, 50, 41, 5.4, 4.2, 4.2], [0, 49, 47, 4.2, 3.4, 3.4]], duskSlate);
    wg.ellipsoid(0, 51, 43, 1.6, 1.6, 1.4, amethystGem);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 54, 41, 1.8, 1.8, 2.0, moonEye);
      wg.set(s * 5.8, 54, 42, 0x0e1410);
      wg.tube([[s * 3.0, 48, 46, 1.1, 1.1, 1.1], [s * 3.0, 44, 46, 0.8, 0.8, 0.8]], clawIvory);
      wg.line([[s * 7, 53, 35], [s * 4.5, 49, 45]], silverTrim, 0.8, MAT_IRON);
    }
  });

  wBone('jaw', 'head', [0, 47, 38], [-7, 7, 43, 49, 35, 49], (wg) => {
    wg.tube([[0, 47, 38, 4.4, 2.2, 3.8], [0, 46, 46, 3.2, 1.8, 3.0]], duskSlate);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 6, 58, 34], [s * 6 - 5, s * 6 + 5, 56, 66, 30, 38], (wg) => {
      wg.tube([[s * 6, 58, 34, 2.6, 2.4, 2.0], [s * 8, 64, 33, 1.4, 1.6, 1.3]], obsidianFur);
      wg.line([[s * 6, 59, 35], [s * 7.5, 62, 34]], violetRosette, 0.8);
    });
  }

  // Powerful padded feline prowl limbs with ivory claws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 7;
      const lz = front ? 18 : -23;
      const kneeZ = lz + (front ? -2 : 4);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 34, lz], [lx - 6, lx + 6, 15, 41, lz - 8, lz + 8], (wg) => {
        wg.tube([[lx, 36, lz, 4.8, 5.8, 5.4], [lx, 18, kneeZ, 3.4, 3.5, 3.5]], pantherPelt);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 18, kneeZ], [lx - 5, lx + 5, 3, 22, lz - 7, lz + 8], (wg) => {
        wg.tube([[lx, 18, kneeZ, 3.1, 3.1, 3.1], [lx, 5, lz + 1, 2.6, 2.6, 2.6]], obsidianFur);
      });
      wBone(`paw_${tag}`, `leg_${tag}_lower`, [lx, 5, lz + 1], [lx - 5, lx + 5, 0, 8, lz - 4, lz + 9], (wg) => {
        wg.ellipsoid(lx, 2.5, lz + 2, 3.6, 2.2, 4.4, duskSlate);
        for (const tx of [-2, 0, 2]) {
          wg.set(lx + tx, 1, lz + 6, clawIvory);
        }
      });
    }
  }

  // Long sinuous counter-balancing feline tail (`tail_0/1/2` curving up at tip!)
  wBone('tail_0', 'pelvis', [0, 39, -33], [-6, 6, 25, 43, -49, -30], (wg) => {
    wg.tube([[0, 39, -33, 3.2, 3.2, 3.2], [0, 28, -46, 2.8, 2.8, 2.8]], obsidianFur);
  });
  wBone('tail_1', 'tail_0', [0, 28, -46], [-6, 6, 17, 32, -62, -43], (wg) => {
    wg.tube([[0, 28, -46, 2.8, 2.8, 2.8], [0, 20, -59, 2.5, 2.5, 2.5]], pantherPelt);
  });
  wBone('tail_2', 'tail_1', [0, 20, -59], [-5, 5, 16, 29, -73, -56], (wg) => {
    wg.tube([[0, 20, -59, 2.4, 2.4, 2.4], [0, 25, -70, 2.0, 2.0, 2.0]], violetRosette);
  });

  return complete();
}

/* ============================================================================
 * 18. c6_mnt_verdant_gel_familiar — 青胶魔宠 (slime_elemental, vs = 0.011m, 7 bones)
 * ========================================================================== */
function buildVerdantGelFamiliar(id, ctx = {}) {
  const gelEmerald = paint('glaze', 0x2cc48d);
  const gelDeep = paint('glaze', 0x0e7d57);
  const gelMint = paint('glaze', 0x96f0ce);
  const coreCyan = paint('glaze', 0x38bdf5);
  const bubblePale = paint('plaster', 0xe2faf1);
  const beltLeather = paint('silk', 0x5c3920);
  const brassPlate = paint('metal', 0xebba34);

  const { wBone, complete } = createWorldRig(id, 0.011, 'slime_elemental', ctx, (n, t, clip, vs) => {
    const sp = clip === 'run' ? 8 : 4.5;
    if (n.name === 'head') {
      n.rotation.y += t * 1.4;
      n.position.y += vs * 1.8 * Math.sin(t * sp);
    } else if (n.name.startsWith('arm_')) {
      n.rotation.z += n.side * (0.24 * Math.sin(t * sp + n.side) + (clip === 'pulse' ? 0.28 : 0));
    } else if (n.name === 'tail_0') {
      n.rotation.x += 0.18 * Math.sin(t * sp);
    }
  });

  //Rippled gel skirt foot (`pelvis`, y = 0..14)
  wBone('pelvis', 'root', [0, 6, 0], [-20, 20, 0, 16, -20, 20], (wg) => {
    wg.ellipsoid(0, 6, 0, 17.5, 6.0, 16.5, (x, y, z) => ((x + z) % 5 === 0 ? gelDeep(x, y, z) : gelEmerald(x, y, z)), MAT_GLASS);
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      wg.ellipsoid(Math.cos(a) * 15.5, 3, Math.sin(a) * 14.5, 3.8, 2.6, 3.8, gelMint, MAT_GLASS);
    }
  });

  // Main domed emerald gel body + leather-and-brass nameplate collar belt (`torso`, y = 10..35)
  wBone('torso', 'pelvis', [0, 14, 0], [-19, 19, 8, 37, -19, 19], (wg) => {
    wg.ellipsoid(0, 21, 0, 15.5, 14.5, 14.8, (x, y, z) => {
      if (y > 30) return gelMint(x, y, z);
      if (y < 14) return gelDeep(x, y, z);
      return gelEmerald(x, y, z);
    }, MAT_GLASS);
    // Suspended mana bubbles & leaf-vein motes
    for (const [bx, by, bz] of [[-7, 26, 5], [8, 24, -6], [-6, 18, -7], [5, 29, 4]]) {
      wg.ellipsoid(bx, by, bz, 2.0, 2.0, 2.0, bubblePale);
    }
    // Cute dark-pine gel eyes on +Z front face
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 23, 13.5, 2.0, 2.4, 1.5, 0x073628);
      wg.set(s * 5.6, 24, 14.8, 0xffffff);
    }
    // Exterior leather cinch belt & engraved brass familiar badge
    for (let a = 0; a < 28; a += 1) {
      const th = (a / 28) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 15.6, 15, Math.cos(th) * 14.9, 1.3, 1.6, 1.3, beltLeather);
    }
    wg.box(-4, 13, 14, 4, 17, 16, brassPlate, MAT_IRON);
  });

  // Inner suspended octahedral mana crystal core (`head`, touching torso interior cleanly!)
  wBone('head', 'torso', [0, 21, 0], [-8, 8, 13, 29, -8, 8], (wg) => {
    for (let dy = -6; dy <= 6; dy += 1) {
      const r = 6 - Math.abs(dy);
      wg.box(-r, 21 + dy, -r, r, 21 + dy, r, Math.abs(dy) <= 1 ? bubblePale : coreCyan, MAT_EMBER);
    }
  });

  // Top sprout-like gel droplet antenna (`tail_0` reaching y = 42!)
  wBone('tail_0', 'torso', [0, 34, 0], [-6, 6, 32, 44, -6, 6], (wg) => {
    wg.tube([[0, 34, 0, 3.2, 3.0, 3.2], [0, 40, -2, 2.2, 2.2, 2.2]], gelMint, MAT_GLASS);
    wg.ellipsoid(2, 42, -2, 2.8, 1.8, 2.2, gelDeep);
  });

  // Twin friendly gel pseudopod arms (`arm_L`, `arm_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`arm_${side}`, 'torso', [s * 14, 20, 3], [s * 14 - 7, s * 14 + 7, 15, 28, -2, 11], (wg) => {
      wg.tube([[s * 14, 20, 3, 3.2, 3.2, 3.2], [s * 19, 24, 7, 2.6, 2.8, 2.6]], gelMint, MAT_GLASS);
    });
  }

  return complete();
}

/* ============================================================================
 * 19. c6_mnt_amber_ooze_companion — 琥珀软泥宠 (slime_elemental, vs = 0.0115m, 8 bones)
 * ========================================================================== */
function buildAmberOozeCompanion(id, ctx = {}) {
  const amberResin = paint('glaze', 0xeb9816);
  const honeyDark = paint('glaze', 0xa84e0c);
  const sunGold = paint('glaze', 0xfad048);
  const sparkCream = paint('plaster', 0xfef3ad);
  const fossilLeaf = paint('thatch', 0x7d2d15);
  const copperRing = paint('metal', 0xc26c33);
  const waxCrimson = paint('glaze', 0xb82620);

  const { wBone, complete } = createWorldRig(id, 0.0115, 'slime_elemental', ctx, (n, t, clip, vs) => {
    const sp = clip === 'run' ? 7.5 : 4.2;
    if (n.name === 'head') {
      n.rotation.y -= t * 1.2;
      n.position.y += vs * 1.6 * Math.cos(t * sp);
    } else if (n.name.startsWith('arm_')) {
      n.rotation.x += 0.22 * Math.sin(t * sp + n.side);
    } else if (n.name.startsWith('tail')) {
      n.rotation.z += 0.16 * Math.sin(t * sp);
    }
  });

  // Rippling warm honey-puddle base (`pelvis`, y = 0..13)
  wBone('pelvis', 'root', [0, 5, 0], [-22, 22, 0, 15, -21, 21], (wg) => {
    wg.ellipsoid(0, 5, 0, 19.5, 5.5, 18.0, (x, y, z) => ((x * 3 + z) % 6 === 0 ? honeyDark(x, y, z) : amberResin(x, y, z)), MAT_GLASS);
    for (let k = 0; k < 9; k += 1) {
      const a = (k / 9) * Math.PI * 2;
      wg.ellipsoid(Math.cos(a) * 17.5, 2.5, Math.sin(a) * 16.0, 4.0, 2.4, 4.0, sunGold, MAT_GLASS);
    }
  });

  // Pear-shaped honey-amber ooze torso + copper ring & crimson wax seal (`torso`, y = 9..37)
  wBone('torso', 'pelvis', [0, 13, 0], [-20, 20, 8, 39, -19, 19], (wg) => {
    wg.tube([
      [0, 14, 0, 16.8, 8.0, 15.8],
      [0, 24, 0, 14.5, 10.0, 13.8],
      [0, 33, -1, 10.2, 6.0, 9.8],
    ], (x, y, z) => (y > 29 ? sunGold(x, y, z) : (y < 16 ? honeyDark(x, y, z) : amberResin(x, y, z))), MAT_GLASS);

    for (const [bx, by, bz] of [[-6, 27, 5], [7, 22, -5], [-5, 19, -6], [4, 30, 3]]) {
      wg.ellipsoid(bx, by, bz, 1.8, 1.8, 1.8, sparkCream);
    }
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.0, 24, 12.8, 2.0, 2.2, 1.5, 0x3b1806);
      wg.set(s * 5.4, 25, 14.0, sparkCream);
    }
    // Hammered copper collar band & stamped red wax seal on left-front hip!
    for (let a = 0; a < 28; a += 1) {
      const th = (a / 28) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 16.5, 13, Math.cos(th) * 15.5, 1.2, 1.4, 1.2, copperRing, MAT_IRON);
    }
    wg.ellipsoid(9, 13, 13.5, 3.2, 3.2, 1.8, waxCrimson);
  });

  // Glowing ancient amber resin heart encapsulating a fossilized autumn leaf (`head`)!
  wBone('head', 'torso', [0, 22, 0], [-8, 8, 14, 30, -8, 8], (wg) => {
    wg.ellipsoid(0, 22, 0, 5.8, 6.5, 5.2, sunGold, MAT_EMBER);
    wg.tube([[-2, 19, 0, 1.8, 1.8, 1.2], [2, 25, 0, 2.2, 2.2, 1.2]], fossilLeaf);
  });

  // Curled honey-swirl topknot (`tail_0` -> `tail_1` rising to y = 46!)
  wBone('tail_0', 'torso', [0, 36, -1], [-6, 6, 34, 43, -7, 5], (wg) => {
    wg.tube([[0, 36, -1, 4.2, 3.2, 4.0], [1, 41, -3, 2.8, 2.6, 2.8]], sunGold, MAT_GLASS);
  });
  wBone('tail_1', 'tail_0', [1, 41, -3], [-4, 7, 39, 47, -8, 2], (wg) => {
    wg.tube([[1, 41, -3, 2.5, 2.4, 2.5], [3, 45, -4, 1.6, 1.8, 1.6]], sparkCream, MAT_EMBER);
  });

  // Chubby resin-droplet pseudopods (`arm_L`, `arm_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`arm_${side}`, 'torso', [s * 14, 21, 3], [s * 14 - 7, s * 14 + 7, 15, 28, -2, 12], (wg) => {
      wg.tube([[s * 14, 21, 3, 3.4, 3.2, 3.4], [s * 19, 25, 8, 2.8, 3.0, 2.8]], sunGold, MAT_GLASS);
    });
  }

  return complete();
}

/* ============================================================================
 * 20. c6_mnt_crystal_shell_crab — 晶壳小蟹 (arachnid, vs = 0.012m, 25 bones)
 * ========================================================================== */
function buildCrystalShellCrab(id, ctx = {}) {
  const slateShell = paint('scale', 0x4c5c70);
  const darkCarapace = paint('scale', 0x2c3644);
  const paleBelly = paint('plaster', 0xd9dfe8);
  const coralClaw = paint('glaze', 0xc94a1c);
  const clawTip = paint('plaster', 0xf2ece0);
  const amethystDeep = paint('glaze', 0x6e24b5);
  const amethystBright = paint('glaze', 0xb26cf2);
  const quartzWhite = paint('glaze', 0xf0ebfa);

  const { wBone, complete } = createWorldRig(id, 0.012, 'arachnid', ctx, (n, t, clip, vs) => {
    if (clip === 'scuttle' || clip === 'walk' || clip === 'run') {
      const sp = clip === 'run' ? 12 : 8;
      if (n.name === 'torso' || n.name === 'pelvis') {
        n.position.x += vs * 2.5 * Math.sin(t * sp);
      } else if (n.name.startsWith('leg_')) {
        const idx = Number(n.name[4] || 1);
        const alt = idx % 2 === 0 ? Math.PI : 0;
        n.rotation.z += n.side * 0.28 * Math.sin(t * sp + alt);
      }
    }
    if (n.name.startsWith('arm_')) {
      const atk = clip === 'attack' ? Math.pow((1 - Math.cos(5 * t)) * 0.5, 2) : 0;
      n.rotation.x += 0.36 * atk + 0.07 * Math.sin(t * 3 + n.side);
      n.rotation.z += n.side * 0.16 * atk;
    } else if (n.name.startsWith('eye_')) {
      n.rotation.z = n.side * 0.09 * Math.sin(t * 3.6);
    }
  });

  // Ventral segmented crab pleon (`pelvis`)
  wBone('pelvis', 'root', [0, 10, -7], [-14, 14, 5, 17, -17, 2], (wg) => {
    wg.ellipsoid(0, 10, -8, 10.5, 4.0, 7.0, paleBelly);
    wg.ellipsoid(0, 13, -2, 8.0, 3.5, 3.8, slateShell);
  });

  // Broad slate-armored crab carapace crowned with symbiotic purple amethyst & white quartz crystal spires!
  wBone('torso', 'pelvis', [0, 13, -2], [-22, 22, 7, 40, -15, 16], (wg) => {
    wg.ellipsoid(0, 14, 1, 18.5, 6.2, 12.5, (x, y, z) => (y < 11 ? paleBelly(x, y, z) : ((x + z) % 5 === 0 ? darkCarapace(x, y, z) : slateShell(x, y, z))));
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i += 1) {
        wg.ellipsoid(s * (15 + i * 1.2), 14, 9 - i * 3.5, 2.4, 1.6, 2.0, darkCarapace);
      }
    }
    // Cluster of 7 faceted purple-amethyst & quartz-tipped crystal prisms sprouting from dorsal carapace (reaching y = 38 -> Y span >= 38!)
    const spires = [
      [0, 38, -1, 3.8, amethystBright],
      [-7, 33, -4, 3.2, amethystDeep],
      [7, 34, -3, 3.2, amethystBright],
      [-11, 27, 2, 2.6, amethystDeep],
      [11, 28, 3, 2.6, amethystDeep],
      [-4, 30, 5, 2.5, quartzWhite],
      [5, 29, -8, 2.5, quartzWhite],
    ];
    for (const [tx, ty, tz, r0, col] of spires) {
      wg.tube([
        [tx * 0.55, 17, tz * 0.65, r0, r0, r0],
        [tx, ty, tz, 1.1, 1.2, 1.1],
      ], (x, y, z) => (y > ty - 4 ? quartzWhite(x, y, z) : col(x, y, z)), MAT_EMBER);
    }
  });

  // Erect eyestalks + twin heavy coral-orange crushing pincer chelipeds + 8 articulated mineral legs (25 bones!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`eye_${side}`, 'torso', [s * 5, 17, 11], [s * 5 - 4, s * 5 + 4, 15, 26, 8, 15], (wg) => {
      wg.tube([[s * 5, 17, 11, 1.5, 1.5, 1.5], [s * 6, 23, 12, 1.3, 1.3, 1.3]], slateShell);
      wg.ellipsoid(s * 6, 24, 12.5, 1.8, 2.0, 1.8, 0x121822);
      wg.set(s * 6 + s, 25, 13.5, 0xffffff);
    });

    const scale = s > 0 ? 1.12 : 0.96;
    wBone(`arm_${side}_upper`, 'torso', [s * 13, 13, 10], [Math.min(s * 13, s * 20) - 5, Math.max(s * 13, s * 20) + 5, 9, 23, 6, 21], (wg) => {
      wg.tube([[s * 13, 13, 10, 2.8, 2.6, 2.8], [s * 19, 18, 17, 3.0, 2.8, 3.0]], coralClaw);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 19, 18, 17], [Math.min(s * 9, s * 21) - 5, Math.max(s * 9, s * 21) + 5, 13, 29, 13, 29], (wg) => {
      wg.tube([[s * 19, 18, 17, 3.4 * scale, 3.0 * scale, 3.4 * scale], [s * 16, 21, 22, 4.4 * scale, 3.8 * scale, 4.0 * scale]], coralClaw);
      wg.tube([[s * 15, 23, 22, 2.4 * scale, 2.0 * scale, 2.4 * scale], [s * 10, 26, 26, 1.3, 1.3, 1.5]], clawTip);
      wg.tube([[s * 15, 19, 22, 2.2 * scale, 1.8 * scale, 2.2 * scale], [s * 10, 20, 26, 1.2, 1.2, 1.4]], clawTip);
    });

    // 4 pairs of 2-segment walking legs (`leg_1..4_L/R_upper/lower`)
    const legZs = [6, 1, -4, -9];
    for (let k = 0; k < 4; k += 1) {
      const idx = k + 1;
      const lz = legZs[k];
      const hipX = s * (16 - k);
      const kneeX = s * (23 - k);
      const tipX = s * (25 - k);
      const legName = `leg_${idx}_${side}`;
      wBone(`${legName}_upper`, 'torso', [hipX, 12, lz], [Math.min(hipX, kneeX) - 4, Math.max(hipX, kneeX) + 4, 9, 19, lz - 5, lz + 5], (wg) => {
        wg.tube([[hipX, 12, lz, 2.2, 2.2, 2.2], [kneeX, 15, lz - 1, 2.0, 2.0, 2.0]], slateShell);
      });
      wBone(`${legName}_lower`, `${legName}_upper`, [kneeX, 15, lz - 1], [Math.min(kneeX, tipX) - 4, Math.max(kneeX, tipX) + 4, 0, 18, lz - 6, lz + 4], (wg) => {
        wg.tube([[kneeX, 15, lz - 1, 1.9, 1.9, 1.9], [tipX, 1, lz - 2, 1.2, 1.2, 1.2]], (x, y, z) => (y < 5 ? coralClaw(x, y, z) : darkCarapace(x, y, z)));
      });
    }
  }

  return complete();
}

/* ============================================================================
 * 21. c6_mnt_merchant_four_wheel_wagon — 行商四轮车 (`wagon` rig, vs = 0.032m, 5 bones, 6 DC <= 10 DC)
 *     w >= 1.5m, y >= 1.5m, d >= 2.5m (measured ~2.30m x 2.69m x 4.03m)
 * ========================================================================== */
function buildMerchantFourWheelWagon(id, ctx = {}) {
  const { bone, complete } = rig(id, 0.032, 'wagon', ctx);

  const oakMain = paint('timber', 0x86532f);
  const oakLight = paint('timber', 0xb57f4c);
  const oakDark = paint('timber', 0x54331b);
  const ironTire = paint('metal', 0x37404c);
  const brassFit = paint('metal', 0xdca434);
  const canvasCream = block2(paint('silk', 0xeadfc8));
  const canvasTrim = paint('silk', 0x8c2e24);
  const lanternGlow = paint('glaze', 0xffc436);

  // Root wagon chassis, arched canvas hood (`drape`), cargo hold barrels/crates, driver bench & lantern (`2 DC`!)
  bone('root', null, [0, 0, 0], [74, 86, 128], [37, 0, 64], (g, cx, _y0, cz) => {
    // Heavy wrought-iron front & rear axle beams extending out to x = 4..69 to touch all 4 wheel hubs!
    for (const dz of [-38, 34]) {
      g.box(4, 14, cz + dz - 2, 69, 17, cz + dz + 2, ironTire);
      g.box(20, 17, cz + dz - 3, 53, 21, cz + dz + 3, oakDark);
    }
    // Longitudinal chassis stringers & oak plank wagon deck (y = 21..24, z = 6..118)
    g.box(19, 18, 8, 23, 22, 118, oakDark);
    g.box(50, 18, 8, 54, 22, 118, oakDark);
    g.box(11, 22, 6, 62, 25, 116, block2(oakMain));

    // Twin forward horse-draft shafts projecting ahead to z = 126
    for (const sx of [23, 49]) {
      strand(g, [[sx, 21, 112], [sx, 19, 126]], oakDark, 1.6);
    }
    g.box(20, 20, 115, 53, 22, 117, ironTire);

    // Panelled oak side wagon walls with brass strap hinges (z = 6..96, y = 25..40) + rear low tailgate
    for (const wx of [11, 60]) {
      g.box(wx, 25, 6, wx + 2, 40, 96, oakMain);
      for (let wz = 8; wz <= 94; wz += 14) {
        g.box(wx - 1, 23, wz, wx + 3, 42, wz + 2, brassFit);
      }
    }
    g.box(13, 25, 6, 60, 33, 8, oakDark);

    // Continuous arched oilcloth canvas wagon tilt (`drape`) + 7 bent-oak hoop ribs (y = 40..81, z = 6..96)
    drape(
      g,
      56,
      90,
      (i, j) => [
        cx + 25.5 * Math.cos((i * Math.PI) / 56),
        40 + 39 * Math.sin((i * Math.PI) / 56),
        6 + j,
      ],
      (x, y, z) => ((z <= 9 || z >= 93) ? canvasTrim(x, y, z) : canvasCream(x, y, z))
    );
    for (let j = 6; j <= 96; j += 15) {
      const arc = [];
      for (let i = 0; i <= 56; i += 2) {
        arc.push([cx + 26.2 * Math.cos((i * Math.PI) / 56), 40 + 40 * Math.sin((i * Math.PI) / 56), j]);
      }
      strand(g, arc, oakDark, 1.0);
    }
    // Tied-back rear canvas curtains framing the cargo interior!
    for (const s of [-1, 1]) {
      drape(
        g,
        14,
        34,
        (i, j) => [cx + s * (7 + i + j * 0.12), 68 - j + Math.sin(i * 0.35) * 2, 7 + Math.cos(i * 0.5)],
        canvasCream
      );
    }

    // Merchant cargo inside hold visible from rear: brass-bound chests & iron-hooped wine/provision casks!
    for (let k = 0; k < 3; k += 1) {
      const bz = 14 + k * 25;
      g.box(15, 26, bz, 34, 42, bz + 18, oakLight);
      g.box(15, 33, bz - 1, 34, 35, bz + 19, brassFit);
      lathe(g, 48, bz + 9, [[26, 6.8], [35, 8.6], [44, 6.8]], oakMain);
      lathe(g, 48, bz + 9, [[29, 8.2], [30, 8.4]], ironTire);
      lathe(g, 48, bz + 9, [[40, 8.2], [41, 8.4]], ironTire);
    }

    // Front elevated coachman bench (`+Z = 98..113`) + iron lantern davit & glowing brass storm lantern!
    g.box(13, 26, 98, 16, 36, 113, oakDark);
    g.box(57, 26, 98, 60, 36, 113, oakDark);
    g.box(13, 35, 98, 60, 38, 113, oakMain);
    g.box(13, 38, 97, 60, 46, 99, canvasTrim);

    strand(g, [[59, 37, 108], [59, 58, 108], [67, 58, 108], [67, 53, 108]], ironTire, 1.1);
    g.box(64, 46, 105, 70, 52, 111, lanternGlow, MAT_EMBER);
    g.box(63, 44, 104, 71, 46, 112, brassFit);
    g.box(63, 52, 104, 71, 54, 112, brassFit);
    pruneToLargestComponent(g);
  });

  // 4 independently rotating 12-spoke iron-rimmed oak wagon wheels (`1 DC` each -> Total 6 DC <= 10 DC!)
  for (const s of [-1, 1]) {
    for (const dz of [-38, 34]) {
      const rWheel = dz < 0 ? 16 : 14; // authentic slightly taller rear wheel, front steerable wheel (both touch ground y=0!)
      const axleY = rWheel;
      bone(`wheel_${s < 0 ? 'L' : 'R'}_${dz < 0 ? 'B' : 'F'}`, 'root', [s * 32, axleY, dz], [9, rWheel * 2 + 3, rWheel * 2 + 3], [4, rWheel + 1, rWheel + 1], (g, wx, wy, wz) => {
        for (let i = 0; i < 12; i += 1) {
          const a = (i * Math.PI) / 6;
          strand(g, [[wx, wy, wz], [wx, wy + (rWheel - 2) * Math.sin(a), wz + (rWheel - 2) * Math.cos(a)]], oakLight, 1.0);
        }
        for (let dy = -rWheel; dy <= rWheel; dy += 1) {
          for (let dw = -rWheel; dw <= rWheel; dw += 1) {
            const r = Math.hypot(dy, dw);
            if (r >= rWheel - 3.0 && r <= rWheel + 0.4) {
              g.box(2, wy + dy, wz + dw, 6, wy + dy, wz + dw, r > rWheel - 1.3 ? ironTire : oakMain);
            }
          }
        }
        g.ellipsoid(wx, wy, wz, 4.0, 4.0, 4.0, brassFit);
        pruneToLargestComponent(g);
      });
    }
  }

  return complete();
}

/* ============================================================================
 * 22. c6_mnt_ironclad_supply_cart — 铁篷补给车 (`wagon` rig, vs = 0.030m, 5 bones, 6 DC <= 10 DC)
 *     Armored riveted black-iron & heavy oak supply wagon (~2.22m x 2.25m x 3.69m)
 * ========================================================================== */
function buildIroncladSupplyCart(id, ctx = {}) {
  const { bone, complete } = rig(id, 0.030, 'wagon', ctx);

  const ironPlate = block2(paint('metal', 0x4a5564));
  const ironDark = paint('metal', 0x282d35);
  const steelRivet = paint('metal', 0x9aa7b8);
  const heavyOak = block2(paint('timber', 0x6e4628));
  const oakTrim = paint('timber', 0x94623b);
  const brassLock = paint('metal', 0xe0a42e);
  const convoyGlow = paint('glaze', 0xffca45);
  const crimsonStripe = paint('silk', 0x942420);

  bone('root', null, [0, 0, 0], [76, 78, 126], [38, 0, 63], (g, cx, _y0, cz) => {
    // Heavy forged-iron front & rear axles touching all 4 ironclad artillery wheels
    for (const dz of [-36, 32]) {
      g.box(4, 14, cz + dz - 2, 71, 18, cz + dz + 2, ironDark);
      g.box(18, 18, cz + dz - 3, 57, 22, cz + dz + 3, heavyOak);
    }
    // Reinforced oak & iron deck frame (y = 21..25, z = 8..114) + heavy front armored draft tongue
    g.box(11, 21, 8, 64, 25, 112, heavyOak);
    g.box(10, 22, 8, 65, 24, 10, ironDark);
    for (const sx of [32, 43]) {
      strand(g, [[sx, 21, 108], [37.5, 19, 124]], ironDark, 1.8);
    }
    g.box(24, 19, 121, 51, 21, 123, oakTrim); // draft singletree bar

    // Armored riveted ironclad vault walls (x = 12..63, z = 10..92, y = 25..56)
    g.box(12, 25, 10, 63, 56, 92, heavyOak);
    g.clearBox(16, 26, 14, 59, 55, 88);
    // Exterior riveted dark-iron armor plates & crimson regiment band!
    for (const wx of [11, 64]) {
      g.box(wx, 25, 10, wx, 55, 92, ironPlate);
      g.box(wx, 38, 12, wx, 41, 90, crimsonStripe);
      for (let rz = 13; rz <= 89; rz += 12) {
        g.box(wx - (wx === 11 ? 1 : 0), 25, rz, wx + (wx === 64 ? 1 : 0), 56, rz + 2, ironDark);
        g.set(wx - (wx === 11 ? 1 : -1), 30, rz + 1, brassLock);
        g.set(wx - (wx === 11 ? 1 : -1), 50, rz + 1, brassLock);
      }
    }

    // Double locked rear iron vault doors (`z = 9..11`) with central brass drop-bar & padlock!
    g.box(13, 26, 9, 37, 55, 10, ironPlate);
    g.box(39, 26, 9, 62, 55, 10, ironPlate);
    g.box(37, 26, 8, 38, 55, 10, ironDark);
    g.box(22, 39, 8, 53, 42, 9, steelRivet);
    g.box(36, 35, 7, 39, 40, 9, brassLock);

    // Barrel-vaulted corrugated iron roof with reinforced steel ribs & top luggage rack (y = 55..75)!
    for (let dx = -27; dx <= 27; dx += 1) {
      const ry = 55 + Math.round(Math.sqrt(Math.max(0, 27 * 27 - dx * dx)) * 0.58);
      g.box(cx + dx, 55, 9, cx + dx, ry, 93, (Math.abs(dx) % 9 === 0) ? ironDark : ironPlate);
    }
    for (let rz = 11; rz <= 91; rz += 16) {
      for (let dx = -27; dx <= 27; dx += 1) {
        const ry = 56 + Math.round(Math.sqrt(Math.max(0, 27 * 27 - dx * dx)) * 0.58);
        g.box(cx + dx, ry, rz, cx + dx, ry + 1, rz + 1, ironDark);
      }
    }
    // Roof rail & strapped spare munition/ration crates atop roof vault (reaching y = 76)
    g.box(24, 70, 24, 51, 76, 46, oakTrim);
    g.box(24, 72, 23, 51, 74, 47, ironDark);

    // Side-mounted pioneer shovel, pickaxe & spare water barrel on flanks!
    strand(g, [[9, 45, 26], [9, 45, 66]], oakTrim, 1.1);
    g.box(9, 42, 66, 10, 48, 74, steelRivet);
    lathe(g, 67, 50, [[29, 4.5], [38, 5.5], [46, 4.5]], oakTrim);
    g.box(63, 33, 48, 72, 35, 52, ironDark);

    // Front armored driver box (`+Z = 93..110`) + twin brass convoy lanterns (`MAT_EMBER`)
    g.box(14, 25, 93, 61, 36, 109, heavyOak);
    g.box(13, 25, 109, 62, 44, 111, ironPlate);
    for (const lx of [10, 65]) {
      g.box(lx - 2, 46, 94, lx + 2, 52, 98, convoyGlow, MAT_EMBER);
      g.box(lx - 3, 45, 93, lx + 3, 46, 99, brassLock);
      g.box(lx - 3, 52, 93, lx + 3, 54, 99, brassLock);
      g.box(lx - 1, 48, 92, lx + 1, 50, 95, ironDark);
    }
    pruneToLargestComponent(g);
  });

  // 4 heavy iron-rimmed 10-spoke expedition wheels (`y = 0..31`)
  for (const s of [-1, 1]) {
    for (const dz of [-36, 32]) {
      const rW = 15;
      bone(`wheel_${s < 0 ? 'L' : 'R'}_${dz < 0 ? 'B' : 'F'}`, 'root', [s * 33, rW, dz], [10, 33, 33], [5, 16, 16], (g, wx, wy, wz) => {
        for (let i = 0; i < 10; i += 1) {
          const a = (i * Math.PI) / 5;
          strand(g, [[wx, wy, wz], [wx, wy + 13 * Math.sin(a), wz + 13 * Math.cos(a)]], oakTrim, 1.2);
        }
        for (let dy = -15; dy <= 15; dy += 1) {
          for (let dw = -15; dw <= 15; dw += 1) {
            const r = Math.hypot(dy, dw);
            if (r >= 11.8 && r <= 15.4) {
              g.box(2, wy + dy, wz + dw, 7, wy + dy, wz + dw, r > 13.6 ? ironDark : steelRivet);
            }
          }
        }
        g.ellipsoid(wx, wy, wz, 4.2, 4.2, 4.2, brassLock);
        pruneToLargestComponent(g);
      });
    }
  }

  return complete();
}

/* ============================================================================
 * 23. c6_mnt_aether_sky_skiff — 浮空魔导艇 (vs = 0.030m, 3 DC <= 10 DC)
 *     Grounded drydock cradle + mana-keel airborne sky skiff (~3.18m x 2.52m x 4.08m)
 * ========================================================================== */
function buildAetherSkySkiff(id, ctx = {}) {
  const g = grid(114, 90, 142, 0.030);

  const mahoganyHull = block2(paint('timber', 0x754128));
  const teakDeck = block2(paint('timber', 0xa67046));
  const darkKeel = paint('timber', 0x472617);
  const cradleIron = paint('metal', 0x38424f);
  const brassTrim = paint('metal', 0xdfa432);
  const sailCream = block2(paint('silk', 0xe8eff6));
  const sailAzure = paint('silk', 0x22749c);
  const aetherCyan = paint('glaze', 0x1cb8d6);
  const aetherCore = paint('glaze', 0x9cf4ff);

  // 1. Heavy timber-and-iron drydock mooring cradle firmly grounded at y = 0..15
  g.box(28, 0, 24, 85, 3, 114, darkKeel, 1);
  for (const cz of [34, 70, 104]) {
    g.box(24, 3, cz - 3, 89, 7, cz + 3, cradleIron, MAT_IRON);
    for (const s of [-1, 1]) {
      strand(g, [[57 + s * 26, 6, cz], [57 + s * 16, 19, cz]], darkKeel, 2.2, 1);
    }
  }

  // 2. Sleek double-ended clinker mahogany skiff hull (z = 12..132, y = 12..40) inlaid with glowing aether keel!
  for (let z = 14; z <= 130; z += 1) {
    const u = (z - 72) / 58; // -1 (stern) .. +1 (prow)
    const taper = Math.max(0.12, 1 - Math.pow(Math.abs(u), 1.75));
    const sheer = Math.round(Math.pow(Math.abs(u), 2) * 8);
    const keelY = 12 + Math.round(Math.pow(Math.abs(u), 2.2) * 7);
    const deckY = 33 + sheer;
    const halfBeam = Math.round(3 + taper * 20);

    // Luminous cyan-aether levitation crystal spine embedded along keel (`MAT_EMBER`)
    if (z >= 24 && z <= 118) {
      const isNode = z % 14 <= 4;
      g.box(55, keelY - 2, z, 58, keelY + 1, z, isNode ? aetherCore : aetherCyan, MAT_EMBER);
      if (z % 14 === 2) {
        g.box(54, keelY - 1, z - 1, 59, keelY + 2, z + 1, brassTrim, MAT_IRON);
      }
    }

    for (let y = keelY; y <= deckY; y += 1) {
      const vt = (y - keelY) / Math.max(1, deckY - keelY);
      const w = Math.max(2, Math.round(halfBeam * Math.pow(vt, 0.55)));
      for (let dx = -w; dx <= w; dx += 1) {
        const isShell = Math.abs(dx) >= w - 2 || y <= keelY + 2;
        const isDeck = y === deckY - 3 || (z < 42 && y === deckY); // raised quarterdeck at stern z < 42!
        if (isShell) {
          const rubRail = y === deckY - 1;
          g.set(57 + dx, y, z, (rubRail ? brassTrim : mahoganyHull)(57 + dx, y, z), rubRail ? MAT_IRON : 1);
        } else if (isDeck) {
          g.set(57 + dx, y, z, teakDeck(57 + dx, y, z), 1);
        }
      }
    }
  }

  // Carved brass-tipped swan bowsprit & glowing forward aether bow lantern (+Z = 128..139, y = 39..49)
  strand(g, [[57, 39, 126], [57, 47, 138]], darkKeel, 2.0, 1);
  g.ellipsoid(57, 44, 137, 2.8, 3.2, 2.8, aetherCore, MAT_EMBER);
  g.box(55, 47, 135, 59, 49, 139, brassTrim, MAT_IRON);

  // Midship passenger benches, brass deck railings & glowing central mana-condenser column (z = 54..96)
  for (const bz of [56, 74, 92]) {
    g.box(41, 31, bz, 73, 35, bz + 5, teakDeck, 1);
  }
  for (const s of [-1, 1]) {
    for (let pz = 22; pz <= 108; pz += 14) {
      const u = (pz - 72) / 58;
      const taper = Math.max(0.15, 1 - Math.pow(Math.abs(u), 1.75));
      const rx = 57 + s * Math.round(2 + taper * 19);
      const ry = 33 + Math.round(Math.pow(Math.abs(u), 2) * 8);
      g.box(rx, ry, pz, rx + (s < 0 ? 1 : 0), ry + 6, pz + 1, brassTrim, MAT_IRON);
    }
  }

  // Central mast & sweeping overhead lateen air-sail (`drape`, reaching y = 86!)
  strand(g, [[57, 31, 68], [57, 84, 66]], darkKeel, 2.2, 1);
  g.ellipsoid(57, 40, 68, 4.8, 5.5, 4.8, aetherCyan, MAT_EMBER);
  g.box(53, 36, 64, 61, 38, 72, brassTrim, MAT_IRON);
  // Diagonal lateen yardarm & billowing sky-sail
  strand(g, [[57, 82, 86], [57, 54, 34]], teakDeck, 1.4, 1);
  drape(
    g,
    24,
    36,
    (u, v) => {
      const t = v / 36; // along yardarm from stern-low to bow-high
      const topY = 55 + t * 27;
      const z = 36 + t * 49;
      const drop = (u / 24) * (16 + Math.sin(t * Math.PI) * 8);
      const billow = Math.sin((u / 24) * Math.PI) * Math.sin(t * Math.PI) * 7.5;
      return [57 + billow, topY - drop, z];
    },
    (x, y, z) => (y < 52 ? sailAzure(x, y, z) : sailCream(x, y, z)),
    1
  );

  // Port & starboard lateral canvas-and-brass stabilizer fin wings (`X` span reaching ~106 -> 3.18m!)
  for (const s of [-1, 1]) {
    strand(g, [[57 + s * 21, 32, 84], [57 + s * 51, 38, 62]], brassTrim, 1.5, MAT_IRON);
    strand(g, [[57 + s * 20, 31, 52], [57 + s * 51, 38, 62]], brassTrim, 1.4, MAT_IRON);
    drape(
      g,
      26,
      24,
      (u, v) => {
        const tu = u / 26; // outward 0..1
        const tv = v / 24; // fore-to-aft
        const x = 57 + s * (20 + tu * 31);
        const z0 = 84 - tu * 22;
        const z1 = 52 + tu * 10;
        const z = z0 + (z1 - z0) * tv;
        const y = 31 + tu * 7 + Math.sin(tv * Math.PI) * 1.6;
        return [x, y, z];
      },
      (x, y, z) => (Math.abs(x - 57) > 45 ? sailAzure(x, y, z) : sailCream(x, y, z)),
      1
    );
  }

  // Stern raised quarterdeck brass helm wheel, binnacle & twin propulsion rotor-blades (-Z = 4..26)!
  g.box(55, 36, 30, 59, 46, 33, darkKeel, 1);
  for (let a = 0; a < 12; a += 1) {
    const th = (a / 12) * Math.PI * 2;
    strand(g, [[57, 45, 34], [57 + Math.cos(th) * 6, 45 + Math.sin(th) * 6, 34]], brassTrim, 0.8, MAT_IRON);
  }
  // Stern rudder & twin wooden air-propeller blades
  g.box(56, 18, 6, 58, 34, 15, mahoganyHull, 1);
  for (const s of [-1, 1]) {
    g.box(57 + s * 10 - 1, 28, 12, 57 + s * 10 + 1, 30, 20, brassTrim, MAT_IRON);
    strand(g, [[57 + s * 10 - 7, 23, 11], [57 + s * 10 + 7, 35, 11]], teakDeck, 1.4, 1);
    strand(g, [[57 + s * 10 - 7, 35, 11], [57 + s * 10 + 7, 23, 11]], teakDeck, 1.4, 1);
  }

  pruneToLargestComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 24. c6_mnt_snowfield_cargo_sled — 雪原货运橇 (vs = 0.028m, 3 DC <= 10 DC)
 *     Iron-runner northland cargo sled with fur-wrapped crates, tarp & lantern (~1.90m x 1.62m x 3.47m)
 * ========================================================================== */
function buildSnowfieldCargoSled(id, ctx = {}) {
  const g = grid(76, 64, 132, 0.028);

  const birchRunner = paint('timber', 0xc9a36e);
  const pineFrame = block2(paint('timber', 0x784b28));
  const pineLight = block2(paint('timber', 0xa67449));
  const runnerIron = paint('metal', 0x45505e);
  const brassStud = paint('metal', 0xebba34);
  const snowTarp = block2(paint('silk', 0xded7cb));
  const wolfFurRoll = paint('fur', 0x7c7165);
  const furCream = paint('fur', 0xd9cfc0);
  const hempLashing = paint('thatch', 0xc4601b);
  const lanternAmber = paint('glaze', 0xffc83b);

  // 1. Twin wide iron-shod birch ski runners (`x = 14..20` and `x = 55..61`, `z = 6..118`, `y = 0..5`)
  //    curling smoothly upward into scrolled gooseneck prows at +Z = 104..119!
  for (const rx of [14, 55]) {
    g.box(rx, 0, 6, rx + 6, 1, 104, runnerIron, MAT_IRON);
    g.box(rx, 2, 6, rx + 6, 4, 104, birchRunner, 1);
    // Upward gooseneck scroll prow (`z = 104..119, y = 2..30`)
    for (let s = 0; s <= 24; s += 1) {
      const t = s / 24;
      const ang = t * Math.PI * 0.88;
      const pz = Math.round(104 + Math.sin(ang) * 14);
      const py = Math.round(16 - Math.cos(ang) * 14);
      g.box(rx, py, pz, rx + 6, py + 2, pz + 2, s < 16 ? birchRunner : brassStud, s < 16 ? 1 : MAT_IRON);
    }
    // 5 vertical iron-riveted stanchion posts lifting cargo bed clear of deep snow (`y = 4..16`)
    for (const sz of [20, 40, 60, 80, 98]) {
      g.box(rx + 1, 4, sz - 2, rx + 5, 16, sz + 2, pineFrame, 1);
      g.box(rx, 9, sz - 2, rx + 6, 11, sz + 2, runnerIron, MAT_IRON);
    }
  }

  // Transverse iron-reinforced cross-bolsters uniting left & right runners + front draft singletree harness!
  for (const sz of [20, 40, 60, 80, 98]) {
    g.box(13, 14, sz - 2, 62, 17, sz + 2, pineFrame, 1);
  }
  g.box(14, 24, 114, 61, 27, 117, pineFrame, 1);
  // Forward draft traces & wooden harness singletree (`+Z = 116..129`)
  strand(g, [[20, 25, 116], [26, 22, 127]], runnerIron, 1.1, MAT_IRON);
  strand(g, [[55, 25, 116], [49, 22, 127]], runnerIron, 1.1, MAT_IRON);
  g.box(21, 21, 126, 54, 24, 129, birchRunner, 1);

  // Slatted pine sled deck (`y = 17..19, x = 12..63, z = 18..104`) & slatted side cargo rails (`y = 19..35`)
  for (let px = 13; px <= 59; px += 6) {
    g.box(px, 17, 18, px + 4, 19, 104, pineLight, 1);
  }
  for (const sx of [12, 61]) {
    for (let sz = 20; sz <= 100; sz += 16) {
      g.box(sx, 19, sz, sx + 2, 35, sz + 2, pineFrame, 1);
    }
    g.box(sx, 26, 20, sx + 2, 28, 102, birchRunner, 1);
    g.box(sx, 33, 20, sx + 2, 35, 102, pineFrame, 1);
  }

  // Rear musher's arched handlebar stanchion (`z = 18, y = 19..56`) + hanging glowing brass storm lantern!
  g.box(15, 19, 17, 18, 52, 20, pineFrame, 1);
  g.box(57, 19, 17, 60, 52, 20, pineFrame, 1);
  for (let x = 15; x <= 60; x += 1) {
    const arch = Math.round(Math.sin(((x - 15) / 45) * Math.PI) * 5);
    g.box(x, 51 + arch, 17, x, 54 + arch, 20, birchRunner, 1);
  }
  // Hanging northland brass hurricane lantern (`MAT_EMBER`) on right musher post!
  g.box(60, 51, 17, 69, 53, 20, runnerIron, MAT_IRON);
  g.box(64, 41, 16, 70, 48, 22, lanternAmber, MAT_EMBER);
  g.box(63, 39, 15, 71, 41, 23, brassStud, MAT_IRON);
  g.box(63, 48, 15, 71, 50, 23, brassStud, MAT_IRON);

  // Expedition cargo packed on sled deck: crates, fur-wrapped rolls, continuous `drape` canvas tarp & orange lashings!
  g.box(17, 20, 26, 58, 39, 56, pineLight, 1);
  g.box(20, 20, 58, 55, 43, 88, pineFrame, 1);
  // Rolled winter pelts strapped behind & ahead of main tarp
  for (let x = 19; x <= 56; x += 1) {
    g.ellipsoid(x, 25, 95, 2.0, 5.5, 5.5, (x % 7 < 3) ? furCream : wolfFurRoll, 1);
    g.ellipsoid(x, 42, 38, 2.0, 5.0, 5.0, wolfFurRoll, 1);
  }

  // Heavy weatherproof snow-tarp (`drape`) covering central supply crates (`z = 46..90, y = 24..48`)
  drape(
    g,
    30,
    30,
    (u, v) => {
      const nu = (u - 15) / 15; // -1..1 across X
      const z = 46 + (v / 30) * 44;
      const x = 37.5 + nu * 21;
      const dome = (1 - Math.pow(Math.abs(nu), 2.4)) * 18;
      const y = 27 + dome + Math.sin(v * 0.45) * 0.9;
      return [x, y, z];
    },
    snowTarp,
    1
  );

  // Criss-crossing orange-hemp tie-down ropes (`strand`) cinching the tarp solidly to both side rails!
  for (const lz of [52, 68, 84]) {
    strand(g, [[13, 27, lz - 4], [24, 46, lz], [51, 46, lz], [62, 27, lz + 4]], hempLashing, 1.1, 1);
  }
  // Pair of carved ash snowshoes strapped to left rail!
  g.ellipsoid(10, 29, 64, 1.6, 5.5, 13.0, birchRunner, 1);

  pruneToLargestComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * Part 2 Mastercraft Upgrade Table (12 Entries -> Full 24/24 Pack Finale!)
 * ========================================================================== */

export const MOUNTS_PART2_BUILDERS = Object.freeze({
  c6_mnt_barded_warhorse: { vs: 0.021, span: [35, 98, 115], build: buildBardedWarhorse },
  c6_mnt_magma_saddle_drake: { vs: 0.022, span: [135, 61, 140], build: buildMagmaSaddleDrake },
  c6_mnt_ironhorn_battle_ram: { vs: 0.020, span: [47, 71, 92], build: buildIronhornBattleRam },
  c6_mnt_stormfeather_hippogriff: { vs: 0.021, span: [147, 91, 106], build: buildStormfeatherHippogriff },
  c6_mnt_nightshade_panther: { vs: 0.019, span: [31, 65, 123], build: buildNightshadePanther },
  c6_mnt_verdant_gel_familiar: { vs: 0.011, span: [43, 44, 37], build: buildVerdantGelFamiliar },
  c6_mnt_amber_ooze_companion: { vs: 0.0115, span: [43, 47, 39], build: buildAmberOozeCompanion },
  c6_mnt_crystal_shell_crab: { vs: 0.012, span: [53, 40, 43], build: buildCrystalShellCrab },
  c6_mnt_merchant_four_wheel_wagon: { vs: 0.032, span: [73, 82, 123], build: buildMerchantFourWheelWagon },
  c6_mnt_ironclad_supply_cart: { vs: 0.030, span: [75, 77, 119], build: buildIroncladSupplyCart },
  c6_mnt_aether_sky_skiff: { vs: 0.030, span: [105, 87, 135], build: buildAetherSkySkiff },
  c6_mnt_snowfield_cargo_sled: { vs: 0.028, span: [63, 60, 124], build: buildSnowfieldCargoSled },
});

export function upgradeMountCompanionPart2Entry(entry) {
  const spec = MOUNTS_PART2_BUILDERS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
