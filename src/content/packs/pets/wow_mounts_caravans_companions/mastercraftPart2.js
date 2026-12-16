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
import { axialProfile } from '../../../../core/creature_motion/AnatomyLoft.js';
import { motionDNA } from '../../../../core/creature_motion/CreatureMotionDNA.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at2_08_mnt_ironclad_supply_cart.js';
import * as _atFwMod1 from './at2_08_mnt_merchant_four_wheel_wagon.js';
import * as _atFwMod2 from './at2_08_mnt_snowfield_cargo_sled.js';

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

function createWorldRig(id, vs, archetype, ctx, extraSolve = null, rigOpts = {}) {
  const { bone, complete } = rig(id, vs, archetype, ctx, {
    solve: makePart2Solve(vs, extraSolve),
    ...rigOpts,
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
 * 14. c6_mnt_magma_saddle_drake — 熔岩鞍蜥 (24 sculpted bones = 24 DC <= 24 DC! vs = 0.025m)
 *     Adult rideable volcanic saddle drake: span ~5.425m (>= 5.2m), length ~5.05m (>= 4.8m),
 *     LOD0 <= 125,000v (0 P0 / 0 P1 / 0 P2!), continuous Hermite axialProfile loft,
 *     4-fold articulated magma wings [4,4], rider-scale geothermal saddle, dragon maw + D!
 * ========================================================================== */
const MAGMA_DRAKE_SECTIONS = axialProfile([
  [-106, 35, 1.9, 1.9],
  [-83, 34, 3.4, 3.6],
  [-59, 35, 5.3, 5.5],
  [-35, 38, 8.6, 8.8],
  [-18, 41, 13.0, 12.2],
  [0, 44, 14.4, 14.0],
  [18, 46, 16.0, 16.2],
  [33, 52, 11.8, 12.6],
  [47, 63, 8.6, 9.0],
  [60, 73, 8.0, 7.8],
  [71, 76, 9.8, 9.0],
  [82, 75, 8.2, 7.2],
  [92, 73, 5.2, 4.4],
  [95, 72, 3.0, 2.4],
]);

function buildMagmaSaddleDrake(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.025, 'avian', ctx, null, { pace: 3, lodStep: 3 });
  const block4 = (fn) => (x, y, z) => fn((x >> 2) << 2, (y >> 2) << 2, (z >> 2) << 2);

  const basaltScale = block4(paint('scale', 0x3d3634));
  const obsidianDark = block4(paint('scale', 0x221e1d));
  const emberCrack = block4(paint('glaze', 0xd94b1a));
  const magmaCore = block4(paint('glaze', 0xff9424));
  const bellyPlate = block4(paint('plaster', 0xb8764f));
  const saddleCloth = block4(paint('silk', 0x7a1c1c));
  const ironSaddle = block4(paint('metal', 0x545e6b));
  const brassRivet = block4(paint('metal', 0xe0a432));
  const ivoryFang = 0xf0e7d5;
  const pharynxWall = 0x4d141c;
  const palateEmber = 0xc93b3b;
  const tongueFlame = 0xf25c3d;

  const drakeLoftShade = (x, y, z, v) => {
    if (v < -0.56) return (z >> 3) % 3 === 0 ? 0xa36440 : 0xc28159;
    if (v > 0.76) return (z >> 3) % 2 === 0 ? 0x221e1d : 0x2e2826;
    const bx = x >> 3;
    const by = y >> 2;
    const bz = z >> 3;
    if ((bx + bz + by) % 7 === 0) return emberCrack(x, y, z);
    return basaltScale(x, y, z);
  };

  const loftSection = (wg, z0, z1, shadeFn = drakeLoftShade) => {
    for (let z = z0; z <= z1; z += 1) {
      const [cy, rx, ry] = MAGMA_DRAKE_SECTIONS(z);
      const irx = Math.floor(rx);
      for (let x = -irx; x <= irx; x += 1) {
        const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) * (x / rx)));
        const yLo = Math.ceil(cy - dy);
        const yHi = Math.floor(cy + dy);
        for (let y = yLo; y <= yHi; y += 1) {
          const col = shadeFn(x, y, z, (y - cy) / ry);
          if (col != null) wg.set(x, y, z, col);
        }
      }
    }
  };

  // Pelvis (-33..2) with dorsal glowing geothermal crystal spines
  wBone('pelvis', 'root', [0, 41, -18], [-19, 19, 22, 68, -35, 4], (wg) => {
    loftSection(wg, -33, 2);
    for (const sz of [-27, -17, -7]) {
      const [cy, , ry] = MAGMA_DRAKE_SECTIONS(sz);
      wg.tube([[0, cy + ry - 2, sz, 2.2, 2.2, 2.4], [0, cy + ry + 7, sz - 4, 1.0, 1.0, 1.1]], magmaCore);
    }
  });

  // Adult drake torso (-2..34) + rider-proportioned insulated black-iron war saddle, saddlecloth & stirrups!
  wBone('torso', 'pelvis', [0, 44, 0], [-22, 22, 24, 76, -4, 36], (wg) => {
    loftSection(wg, -2, 34);
    for (let z = 1; z <= 22; z += 1) {
      const [cy, rx, ry] = MAGMA_DRAKE_SECTIONS(z);
      for (let a = -13; a <= 13; a += 1) {
        const ang = (a / 13) * 1.14;
        const bx = Math.round(Math.sin(ang) * (rx + 0.6));
        const by = Math.round(cy + Math.cos(ang) * (ry + 0.6));
        const isBorder = z <= 2 || z >= 21 || Math.abs(a) >= 12;
        wg.box(bx, by, z, bx, by + 1, z, isBorder ? 0xd99b2e : saddleCloth);
      }
    }
    wg.tube([
      [0, 66, 1, 10.4, 4.0, 3.8],
      [0, 61, 12, 9.4, 2.6, 7.6],
      [0, 67, 22, 8.2, 4.2, 3.5],
    ], ironSaddle);
    wg.box(-9, 68, 0, 9, 71, 3, brassRivet);
    wg.box(-7, 69, 21, 7, 72, 24, brassRivet);
    for (const s of [-1, 1]) {
      for (const sz of [0, 12, 23]) {
        wg.tube([[s * 12, 54, sz, 1.9, 1.9, 1.9], [s * 15, 61, sz - 2, 1.0, 1.0, 1.0]], magmaCore);
      }
      wg.line([[s * 15, 58, 12], [s * 18, 34, 12]], ironSaddle, 1.0);
      wg.box(s * 17, 29, 9, s * 19, 34, 15, brassRivet);
    }
  });

  // Continuous S-curved armored volcanic drake neck (neck_0: z = 31..62)
  wBone('neck_0', 'torso', [0, 52, 33], [-15, 15, 35, 89, 29, 65], (wg) => {
    loftSection(wg, 31, 62);
    for (const sz of [39, 49, 58]) {
      const [cy, , ry] = MAGMA_DRAKE_SECTIONS(sz);
      wg.tube([[0, cy + ry - 1, sz, 1.8, 1.8, 1.8], [0, cy + ry + 6, sz - 3, 1.0, 1.0, 1.0]], magmaCore);
    }
    for (const s of [-1, 1]) {
      wg.line([[s * 7, 75, 61], [s * 8, 66, 23]], ironSaddle, 0.9);
    }
  });

  // Armored volcanic drake skull (z = 59..95) with obsidian horns, closed pharyngeal back-wall, palatal vault & upper fangs!
  wBone('head', 'neck_0', [0, 73, 61], [-19, 19, 66, 100, 55, 97], (wg) => {
    loftSection(wg, 59, 95, (x, y, z, v) => (z >= 67 && y < 73 ? null : drakeLoftShade(x, y, z, v)));
    wg.box(-6, 69, 65, 6, 77, 69, pharynxWall);
    wg.box(-5, 74, 70, 5, 75, 85, palateEmber);
    wg.box(-3, 73, 86, 3, 74, 91, palateEmber);
    wg.tube([[0, 76, 90, 1.9, 1.9, 1.9], [0, 82, 94, 1.0, 1.0, 1.0]], magmaCore);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 7.8, 78, 76, 1.9, 2.1, 2.5, magmaCore);
      wg.tube([[s * 6, 82, 70, 2.8, 2.8, 2.8], [s * 12, 91, 62, 1.9, 1.9, 1.9], [s * 16, 97, 56, 1.0, 1.0, 1.0]], obsidianDark);
      wg.tube([[s * 8.5, 76, 68, 2.1, 2.1, 2.1], [s * 15.5, 81, 59, 1.1, 1.4, 1.1]], emberCrack);
      wg.ellipsoid(s * 6.0, 73, 83, 1.5, 1.5, 1.5, brassRivet);
      for (const fz of [73, 79, 85, 90]) {
        const fx = s * (fz > 84 ? 4 : 6);
        wg.box(fx, 70, fz, fx, 74, fz + 1, ivoryFang);
      }
    }
  });

  // Articulated lower dragon mandible (jaw) with pharyngeal hinge overlap, lower fangs & forked magma-flame tongue!
  wBone('jaw', 'head', [0, 71, 67], [-12, 12, 62, 76, 63, 95], (wg) => {
    wg.box(-5, 68, 65, 5, 73, 69, pharynxWall);
    loftSection(wg, 67, 93, (x, y, z, v) => (y >= 72 ? null : (v < -0.55 ? emberCrack(x, y, z) : basaltScale(x, y, z))));
    wg.box(-2, 71, 69, 2, 72, 82, tongueFlame);
    wg.line([[-1, 72, 82], [-3, 72, 88]], tongueFlame, 0.8);
    wg.line([[1, 72, 82], [3, 72, 88]], tongueFlame, 0.8);
    for (const s of [-1, 1]) {
      for (const fz of [75, 81, 87]) {
        const fx = s * (fz > 84 ? 3 : 5);
        wg.box(fx, 71, fz, fx, 74, fz, ivoryFang);
      }
    }
  });

  // Four-Fold Articulated Volcanic Dragon Wings (wings = [4, 4], X span = 217 voxels * 0.025m = 5.425m >= 5.2m!)
  // Streamlined 2-band volcanic membrane + basalt leading spar packs cleanly below 120,000 LOD0 vertices!
  const cuts = [14, 39, 64, 87, 108];
  const ridge = (u) => 56 + Math.round(5 * Math.sin((u - 14) * 0.042));
  const edge = (u) => 18 + Math.round(4 * Math.sin((u - 14) * 0.045) - 0.17 * (u - 14));
  const chordAt = (u, along) =>
    Math.floor(
      Math.min(
        9 + 0.96 * (u - 14),
        4 + Math.pow(Math.max(0, 1 - (u - 14) / 94), 0.62) * (27 - 5 * Math.sin(Math.PI * along))
      )
    );
  const wingNames = ['shoulder', 'inner', 'wrist', 'tip'];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let i = 0; i < 4; i += 1) {
      const start = cuts[i];
      const end = cuts[i + 1];
      const bName = `wing_${side}_${wingNames[i]}`;
      const pName = i === 0 ? 'torso' : `wing_${side}_${wingNames[i - 1]}`;
      const xLo = s < 0 ? -end - 3 : start - 3;
      const xHi = s < 0 ? 3 - start : end + 3;
      wBone(bName, pName, [s * start, ridge(start), edge(start)], [xLo, xHi, 36, 73, -34, 28], (wg) => {
        const rJoint = 2.8 - i * 0.28;
        wg.ellipsoid(s * start, ridge(start), edge(start), rJoint, rJoint, rJoint, i === 2 ? 0xff8a24 : 0x453b38);
        for (let u = start - 1; u <= end + (i < 3 ? 1 : 0); u += 1) {
          const along = Math.max(0, Math.min(1, (u - start) / Math.max(1, end - start)));
          const chord = chordAt(u, along);
          const top = ridge(u);
          const front = edge(u);
          let prevY = top;
          for (let z = 0; z <= chord; z += 1) {
            const camber = Math.max(0, Math.sin(Math.PI * along));
            const nextY = Math.round(top - camber * ((2.0 * z) / Math.max(1, chord) + 1.1 * Math.sin((Math.PI * z) / Math.max(1, chord))));
            const hex = z < 2 ? 0x453b38 : (z > chord - 2 ? 0x26201f : (z < chord * 0.46 ? 0x75231c : 0x571a15));
            for (let jy = Math.min(prevY, nextY) - 1; jy <= Math.max(prevY, nextY); jy += 1) {
              wg.set(s * u, jy, front - z, hex);
            }
            prevY = nextY;
          }
        }
        wg.tube([[s * start, ridge(start), edge(start), 2.3 - i * 0.22, 2.3 - i * 0.22, 2.3 - i * 0.22], [s * end, ridge(end), edge(end), 1.6 - i * 0.16, 1.6 - i * 0.16, 1.6 - i * 0.16]], 0x453b38);
        if (i === 2) {
          wg.tube([[s * start, ridge(start), edge(start), 2.0, 2.0, 2.0], [s * (start + 4), ridge(start) + 5, edge(start) + 4, 1.0, 1.0, 1.0]], 0xff8a24);
        }
      });
    }
  }

  // 4 powerful rock-climbing drake limbs grounded at y = 0 (footGap = 0!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lz = front ? 18 : -18;
      const hip = [s * 12, front ? 43 : 39, lz];
      const knee = [s * 17, 22, lz + (front ? -5 : 5)];
      const ankle = [s * 16, 5, lz + (front ? 0 : -2)];
      const xLo = s < 0 ? -25 : 4;
      const xHi = s < 0 ? -4 : 25;
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', hip, [xLo, xHi, 15, 52, lz - 13, lz + 13], (wg) => {
        wg.ellipsoid(hip[0], hip[1], hip[2], 5.8, 5.8, 5.8, basaltScale);
        wg.tube([[hip[0], hip[1], hip[2], 6.0, 6.6, 6.0], [knee[0], knee[1], knee[2], 4.2, 4.2, 4.2]], basaltScale);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, knee, [xLo, xHi, 0, 28, lz - 13, lz + 16], (wg) => {
        wg.ellipsoid(knee[0], knee[1], knee[2], 4.1, 4.1, 4.1, basaltScale);
        wg.tube([[knee[0], knee[1], knee[2], 4.0, 4.0, 4.0], [ankle[0], ankle[1], ankle[2], 3.2, 3.2, 3.2]], obsidianDark);
        wg.ellipsoid(ankle[0], 3, ankle[2] + 3, 4.2, 2.5, 4.5, obsidianDark);
        for (const tx of [-3, 0, 3]) {
          const cx = Math.round(ankle[0] + tx);
          const cz = Math.round(ankle[2] + 9 - Math.abs(tx) * 0.3);
          wg.tube([[ankle[0] + tx * 0.7, 3, ankle[2] + 4, 1.5, 1.4, 1.5], [cx, 1, cz, 1.0, 1.0, 1.2]], 0xd94b1a);
          wg.box(cx, 0, cz - 1, cx, 0, cz, ivoryFang);
        }
        wg.box(ankle[0] - 2, 0, ankle[2] + 1, ankle[0] + 2, 1, ankle[2] + 4, 0x221e1d);
      });
    }
  }

  // Continuous 3-segment magma-crested drake tail ending in glowing volcanic mace spade (tail_0/1/2, z down to -107!)
  wBone('tail_0', 'pelvis', [0, 38, -33], [-12, 12, 24, 57, -58, -29], (wg) => {
    loftSection(wg, -56, -31);
    for (const sz of [-49, -39]) {
      const [cy, , ry] = MAGMA_DRAKE_SECTIONS(sz);
      wg.tube([[0, cy + ry - 1, sz, 1.8, 1.8, 1.8], [0, cy + ry + 5, sz - 3, 1.0, 1.0, 1.0]], magmaCore);
    }
  });
  wBone('tail_1', 'tail_0', [0, 35, -56], [-10, 10, 24, 50, -82, -53], (wg) => {
    loftSection(wg, -80, -54);
    const [cy, , ry] = MAGMA_DRAKE_SECTIONS(-67);
    wg.tube([[0, cy + ry - 1, -67, 1.5, 1.5, 1.5], [0, cy + ry + 5, -70, 0.9, 0.9, 0.9]], magmaCore);
  });
  wBone('tail_2', 'tail_1', [0, 34, -80], [-10, 10, 26, 45, -109, -77], (wg) => {
    loftSection(wg, -106, -78);
    wg.ellipsoid(0, 35, -102, 5.5, 2.5, 5.0, magmaCore);
    for (const s of [-1, 1]) {
      wg.tube([[s * 4, 35, -100, 1.5, 1.4, 1.5], [s * 7, 36, -104, 1.0, 1.0, 1.0]], obsidianDark);
    }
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
 * 16. c6_mnt_stormfeather_hippogriff — 雷羽角鹰 (24 sculpted bones = 24 DC <= 24 DC! vs = 0.021m)
 *     4-fold storm-eagle wings [4,4], hooked raptor beak cavity with closed pharynx & tongue,
 *     grounded eagle front talons & equine hind hooves (footGap = 0) + D!
 * ========================================================================== */
function buildStormfeatherHippogriff(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.021, 'avian', ctx, null, { pace: 3 });

  const stormIndigo = block2(paint('feather', 0x224c66));
  const stormCyan = block2(paint('feather', 0x45bfe8));
  const cloudWhite = block2(paint('feather', 0xe8f1f8));
  const roanCoat = block2(paint('fur', 0x8b9db0));
  const talonGold = paint('scale', 0xe2a828);
  const beakGold = paint('glaze', 0xebaf26);
  const hoofDark = paint('ashlar', 0x1e2530);
  const skyBlanket = paint('silk', 0x17699e);
  const saddleLeather = paint('silk', 0x5c371e);
  const brassRing = paint('metal', 0xdba634);
  const pharynxWall = paint('plaster', 0x541622);
  const palateCrimson = paint('glaze', 0xbd3a4c);
  const tongueRose = paint('glaze', 0xe35467);

  // Equine silver-roan hindquarters (pelvis)
  wBone('pelvis', 'root', [0, 48, -20], [-19, 19, 32, 66, -36, -2], (wg) => {
    wg.tube([
      [0, 49, -28, 11.2, 11.5, 9.0],
      [0, 50, -17, 12.5, 12.2, 10.5],
      [0, 49, -6, 12.2, 12.0, 7.5],
    ], roanCoat);
  });

  // Feathered storm-eagle forequarters (torso) + double-buckled skyrider saddle (unified single-material buffer)!
  wBone('torso', 'pelvis', [0, 49, -6], [-23, 23, 28, 72, -13, 31], (wg) => {
    wg.tube([
      [0, 49, -6, 12.4, 12.2, 8.0],
      [0, 50, 7, 13.8, 14.0, 11.5],
      [0, 52, 20, 13.0, 13.8, 10.0],
    ], (x, y, z) => (z < 2 ? roanCoat(x, y, z) : (y < 42 ? cloudWhite(x, y, z) : stormIndigo(x, y, z))));
    for (let z = -7; z <= 13; z += 1) {
      for (let a = -14; a <= 14; a += 1) {
        const ang = (a / 14) * 1.2;
        const bx = Math.round(Math.sin(ang) * 14.5);
        const by = Math.round(50 + Math.cos(ang) * 14.4);
        wg.set(bx, by, z, (z === -7 || z === 13 || Math.abs(a) === 14) ? brassRing : skyBlanket);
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
      wg.box(s * 14, 31, 2, s * 16, 35, 6, brassRing);
    }
    wg.ellipsoid(0, 50, 30, 2.6, 2.6, 2.0, brassRing);
  });

  // Four-Fold Soaring Storm-Feathered Eagle Wings (wings = [4, 4]):
  // wing_L/R_shoulder -> wing_L/R_inner -> wing_L/R_wrist -> wing_L/R_tip with spherical socket overlaps!
  const hCuts = [13, 30, 48, 64, 78];
  const hRidge = (u) => {
    if (u <= 48) return Math.round(56 + ((u - 13) / 35) * 14);
    return Math.round(70 - ((u - 48) / 30) * 11);
  };
  const hEdge = (u) => {
    if (u <= 48) return Math.round(10 - ((u - 13) / 35) * 7);
    return Math.round(3 - ((u - 48) / 30) * 12);
  };
  const hChord = (u) => {
    if (u <= 48) return Math.round(17 + ((u - 13) / 35) * 8);
    return Math.max(4, Math.round(25 * (1 - ((u - 48) / 30) * 0.76)));
  };
  const hWingNames = ['shoulder', 'inner', 'wrist', 'tip'];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let i = 0; i < 4; i += 1) {
      const start = hCuts[i];
      const end = hCuts[i + 1];
      const bName = `wing_${side}_${hWingNames[i]}`;
      const pName = i === 0 ? 'torso' : `wing_${side}_${hWingNames[i - 1]}`;
      const xLo = s < 0 ? -end - 3 : start - 3;
      const xHi = s < 0 ? 3 - start : end + 3;
      wBone(bName, pName, [s * start, hRidge(start), hEdge(start)], [xLo, xHi, 42, 78, -32, 18], (wg) => {
        const rJoint = 3.2 - i * 0.35;
        wg.ellipsoid(s * start, hRidge(start), hEdge(start), rJoint, rJoint, rJoint, i < 2 ? stormIndigo : stormCyan);
        wg.tube(
          [
            [s * start, hRidge(start), hEdge(start), 2.9 - i * 0.3, 2.9 - i * 0.3, 2.9 - i * 0.3],
            [s * end, hRidge(end), hEdge(end), 2.2 - i * 0.25, 2.2 - i * 0.25, 2.2 - i * 0.25],
          ],
          i < 2 ? stormIndigo : stormCyan
        );
        if (i === 2) {
          // Alula thumb-feather plume at carpal wrist
          wg.tube([[s * (start + 1), hRidge(start) + 1, hEdge(start) + 1, 1.5, 1.4, 1.5], [s * (start + 5), hRidge(start) + 4, hEdge(start) + 5, 1.0, 1.0, 1.1]], cloudWhite);
        }
        for (let u = start - 1; u <= end + (i < 3 ? 1 : 0); u += 1) {
          const wy = hRidge(u);
          const frontZ = hEdge(u);
          const slot = i === 3 && u > start + 3 && u % 3 === 0 ? 3 : 0;
          const spanZ = Math.max(3, hChord(u) - slot);
          wg.box(s * u, wy - 1, frontZ - spanZ, s * u, wy + (i < 2 ? 1 : 0), frontZ, (x, y, z) => {
            const d = frontZ - z;
            if (i < 2) {
              return d > spanZ * 0.68 ? cloudWhite(x, y, z) : (d > spanZ * 0.36 ? stormCyan(x, y, z) : stormIndigo(x, y, z));
            }
            return d > spanZ * 0.5 ? cloudWhite(x, y, z) : stormCyan(x, y, z);
          });
        }
      });
    }
  }

  // Continuous S-curved plumed eagle neck (neck_0) with leather bridle reins!
  wBone('neck_0', 'torso', [0, 56, 20], [-13, 13, 47, 86, 14, 43], (wg) => {
    wg.tube(
      [
        [0, 56, 19, 9.5, 10.2, 6.8],
        [0, 67, 29, 7.8, 8.4, 6.0],
        [0, 77, 36, 6.5, 6.8, 5.6],
      ],
      (x, y, z) => (y > 65 || (y < 61 && z > 22) ? cloudWhite(x, y, z) : stormIndigo(x, y, z))
    );
    for (const s of [-1, 1]) {
      wg.line([[s * 6, 76, 37], [s * 8, 63, 18]], saddleLeather, 0.9);
    }
  });

  // Regal white-and-cyan storm-eagle head, swept ear-tuft plumes, closed pharyngeal back-wall & hooked golden raptor beak!
  wBone('head', 'neck_0', [0, 77, 36], [-14, 14, 70, 93, 26, 57], (wg) => {
    wg.ellipsoid(0, 79, 38, 7.2, 6.8, 7.5, cloudWhite);
    for (const sx of [-3, 0, 3]) {
      wg.tube([[sx, 84, 36, 1.8, 1.8, 1.8], [sx * 1.2, 90, 29, 1.1, 1.2, 1.2]], stormCyan);
    }
    // Swept lateral storm-eagle ear-tuft plumes integrated on skull
    for (const s of [-1, 1]) {
      wg.tube([[s * 6, 82, 36, 2.0, 2.0, 2.0], [s * 11, 88, 28, 1.2, 1.5, 1.2]], stormCyan);
      wg.ellipsoid(s * 5.8, 80, 41, 1.6, 1.8, 2.0, stormCyan);
      wg.set(s * 6.4, 80, 42, 0x101822);
      wg.ellipsoid(s * 4.5, 76, 45, 1.3, 1.3, 1.3, brassRing);
    }
    // Closed dark pharyngeal throat back-wall at z = 41..43 (zero hollow void when eagle beak opens!)
    wg.box(-3, 74, 41, 3, 79, 43, pharynxWall);
    // Hooked golden eagle upper beak + crimson grooved palatal vault + sharp tomial cutting rims
    wg.box(-3, 77, 44, 3, 80, 50, beakGold);
    wg.box(-2, 77, 44, 2, 77, 50, palateCrimson);
    for (const s of [-1, 1]) {
      wg.box(s * 3, 76, 44, s * 3, 78, 50, beakGold);
    }
    wg.tube([[0, 78, 49.5, 2.4, 2.5, 2.4], [0, 72.8, 54.5, 1.1, 1.7, 1.4]], beakGold);
  });

  // Articulated lower eagle mandible with pharyngeal hinge overlap & pointed crimson-rose raptor tongue!
  wBone('jaw', 'head', [0, 74, 42], [-6, 6, 71, 77, 40, 52], (wg) => {
    wg.box(-2, 73, 41, 2, 75, 43, pharynxWall);
    wg.tube([[0, 73.6, 43, 2.8, 1.5, 2.6], [0, 73.8, 49.5, 1.5, 1.3, 2.0]], beakGold);
    wg.box(-1, 74, 43, 1, 75, 48, tongueRose);
    wg.set(0, 75, 49, tongueRose);
  });

  // Eagle taloned forelegs (FL, FR) + silver-roan equine hooved hindlegs (BL, BR) grounded at y = 0 (footGap = 0!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 8;
      const lz = front ? 18 : -22;
      const kneeZ = lz + (front ? -2 : 4);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 43, lz], [lx - 7, lx + 7, 20, 50, lz - 8, lz + 8], (wg) => {
        wg.ellipsoid(lx, 45, lz, 4.8, 5.0, 5.0, front ? stormIndigo : roanCoat);
        wg.tube([[lx, 45, lz, 4.8, 5.8, 5.2], [lx, 23, kneeZ, 3.0, 3.2, 3.2]], front ? stormIndigo : roanCoat);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 23, kneeZ], [lx - 6, lx + 6, 0, 27, lz - 8, lz + 11], (wg) => {
        wg.ellipsoid(lx, 23, kneeZ, 2.9, 2.9, 2.9, front ? talonGold : roanCoat);
        wg.tube([[lx, 23, kneeZ, 2.8, 2.8, 2.8], [lx, 6, lz + 1, 2.2, 2.2, 2.2]], front ? talonGold : roanCoat);
        if (front) {
          wg.ellipsoid(lx, 4, lz + 2, 3.0, 2.4, 3.2, talonGold);
          for (const [tx, tz] of [[-3, 7], [0, 8], [3, 7], [0, -3]]) {
            wg.tube([[lx, 3, lz + 2, 1.5, 1.4, 1.5], [lx + tx, 1, lz + tz, 1.0, 1.0, 1.3]], talonGold);
            wg.set(lx + tx, 0, lz + tz, hoofDark);
          }
        } else {
          wg.tube([[lx, 6, lz + 1, 2.5, 2.2, 2.6], [lx, 1, lz + 2, 3.0, 1.6, 3.4]], hoofDark);
          wg.box(lx - 2, 0, lz, lx + 2, 0, lz + 4, hoofDark);
        }
      });
    }
  }

  // Flowing silver-and-cyan plumed tail (tail_0/1/2)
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

const W06_P2_BASE_CLIPS = ['idle', 'walk', 'run', 'attack', 'special'];

const W06_PART2_MOTION_SPECS = Object.freeze({
  c6_mnt_magma_saddle_drake: Object.freeze({
    rigType: 'avian',
    saddleSocketY: 1.575,
    saddleSocketZ: 0.25,
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.18,
      sway: 0.048,
      lateral: 0.016,
      counter: 0.055,
      wingLag: 0.66,
      wingAsymmetry: 0.05,
      glideRatio: 0.48,
      tailLag: 0.72,
      crestLag: 0.28,
      breathHz: 0.34,
      breath: 0.01,
      curiosity: 0.14,
      idle: 'guard',
      windup: 0.58,
      strike: 0.22,
      recovery: 0.62,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'bank',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_wing_gust',
      'attack_breath',
      'attack_stomp',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
  c6_mnt_stormfeather_hippogriff: Object.freeze({
    rigType: 'avian',
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.62,
      sway: 0.042,
      lateral: 0.014,
      counter: 0.052,
      wingLag: 0.58,
      wingAsymmetry: 0.06,
      glideRatio: 0.58,
      tailLag: 0.56,
      crestLag: 0.3,
      breathHz: 0.44,
      breath: 0.008,
      curiosity: 0.24,
      idle: 'preen',
      windup: 0.42,
      strike: 0.17,
      recovery: 0.46,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'bank',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_wing_gust',
      'attack_stomp',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
});

export const MOUNTS_PART2_BUILDERS = Object.freeze({
  c6_mnt_barded_warhorse: { vs: 0.021, span: [35, 98, 115], build: buildBardedWarhorse },
  c6_mnt_magma_saddle_drake: { vs: 0.025, span: [219, 99, 203], build: buildMagmaSaddleDrake },
  c6_mnt_ironhorn_battle_ram: { vs: 0.020, span: [47, 71, 92], build: buildIronhornBattleRam },
  c6_mnt_stormfeather_hippogriff: { vs: 0.021, span: [159, 92, 106], build: buildStormfeatherHippogriff },
  c6_mnt_nightshade_panther: { vs: 0.019, span: [31, 65, 123], build: buildNightshadePanther },
  c6_mnt_verdant_gel_familiar: { vs: 0.011, span: [43, 44, 37], build: buildVerdantGelFamiliar },
  c6_mnt_amber_ooze_companion: { vs: 0.0115, span: [43, 47, 39], build: buildAmberOozeCompanion },
  c6_mnt_crystal_shell_crab: { vs: 0.012, span: [53, 40, 43], build: buildCrystalShellCrab },
  c6_mnt_merchant_four_wheel_wagon: { vs: 0.032, span: [73, 82, 123], build: buildMerchantFourWheelWagon },
  c6_mnt_ironclad_supply_cart: { vs: 0.030, span: [75, 77, 119], build: buildIroncladSupplyCart },
  c6_mnt_aether_sky_skiff: { vs: 0.030, span: [105, 87, 135], build: buildAetherSkySkiff },
  c6_mnt_snowfield_cargo_sled: { vs: 0.028, span: [63, 60, 124], build: buildSnowfieldCargoSled },
});


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c6_mnt_ironclad_supply_cart: Object.freeze({ mod: _atFwMod0, vs: 0.03, span: Object.freeze([69, 60, 136]), bounds: Object.freeze({ min: Object.freeze({ x: -1.035, y: 0, z: -2.04 }), max: Object.freeze({ x: 1.035, y: 1.8, z: 2.04 }) }), oneArg: false }),
  c6_mnt_merchant_four_wheel_wagon: Object.freeze({ mod: _atFwMod1, vs: 0.028, span: Object.freeze([74, 49, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -1.036, y: 0, z: -1.736 }), max: Object.freeze({ x: 1.036, y: 1.372, z: 1.736 }) }), oneArg: false }),
  c6_mnt_snowfield_cargo_sled: Object.freeze({ mod: _atFwMod2, vs: 0.024, span: Object.freeze([50, 54, 113]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6, y: 0, z: -1.356 }), max: Object.freeze({ x: 0.6, y: 1.296, z: 1.356 }) }), oneArg: false }),
});

export function upgradeMountCompanionPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const spec = MOUNTS_PART2_BUILDERS[entry.id];
  if (!spec) return entry;
  const motionCfg = W06_PART2_MOTION_SPECS[entry.id];
  if (!motionCfg) {
    return upgrade(entry, spec.build, spec.vs, spec.span);
  }
  const normalizedProfile = motionDNA(motionCfg.motionProfile, motionCfg.rigType);
  const fullActions = Object.freeze([...W06_P2_BASE_CLIPS, ...motionCfg.availableActions]);
  const wrappedBuild = (id, ctx = {}) =>
    spec.build(id, {
      motionProfile: normalizedProfile,
      availableActions: motionCfg.availableActions,
      ...ctx,
    });
  const extraOverrides = {
    motionProfile: normalizedProfile,
    availableActions: fullActions,
  };
  if (motionCfg.saddleSocketY && Array.isArray(entry.interactionSockets)) {
    extraOverrides.interactionSockets = Object.freeze(
      entry.interactionSockets.map((s) =>
        s.socketId === 'saddle_rider_primary'
          ? Object.freeze({
              ...s,
              localPosition: Object.freeze({ x: 0, y: motionCfg.saddleSocketY, z: motionCfg.saddleSocketZ }),
            })
          : s
      )
    );
  }
  return upgrade(entry, wrappedBuild, spec.vs, spec.span, extraOverrides);
}
