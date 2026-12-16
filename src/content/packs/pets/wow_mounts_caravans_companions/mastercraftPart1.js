/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 08 (Carbon-06): Part 1 / 2 Articulated Mounts & Companion Fauna (12 Entries)
 * for `pack_c6_wow_mounts_caravans_companions`.
 *
 * Implements 12 fully articulated, multi-bone V3 creatures (`creatures_fauna_and_pets`)
 * with 6-connected parent-child joint sockets, 5 dynamic procedural animation clips
 * (`idle`, `walk`, `run`, `attack`, and archetype special `graze` / `roar` / `fly`),
 * and 1.75m rider-scale tack, saddles, harnesses, antlers, plumage, scales, and winter pelts:
 *   1. `c6_mnt_dapple_saddle_horse` (`quadruped`, vs = 0.020m)
 *   2. `c6_mnt_strider_featherbeast` (`biped`, vs = 0.020m)
 *   3. `c6_mnt_antlered_stag_mount` (`quadruped`, vs = 0.020m)
 *   4. `c6_mnt_twin_hump_pack_camel` (`quadruped`, vs = 0.022m)
 *   5. `c6_mnt_highland_pack_yak` (`quadruped`, vs = 0.021m)
 *   6. `c6_mnt_sand_runner_lizard` (`quadruped`, vs = 0.020m)
 *   7. `c6_mnt_ash_feather_wood_owl` (`avian`, vs = 0.011m)
 *   8. `c6_mnt_russet_bush_fox` (`quadruped`, vs = 0.011m)
 *   9. `c6_mnt_northland_frost_wolf` (`quadruped`, vs = 0.014m)
 *  10. `c6_mnt_short_leg_hound` (`quadruped`, vs = 0.010m)
 *  11. `c6_mnt_tabby_hearth_cat` (`quadruped`, vs = 0.009m)
 *  12. `c6_mnt_snowfield_white_ermine` (`quadruped`, vs = 0.0075m)
 */

import { paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { motionDNA } from '../../../../core/creature_motion/CreatureMotionDNA.js';

const MAT_IRON = 'hammered_iron';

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

function makeCreatureSolve(vs, extraFn = null) {
  return (n, t, clip) => {
    const key = n.name;
    const r = n.rotation;
    if (clip === 'roar') {
      if (key === 'torso') r.x -= 0.14 + 0.05 * Math.sin(4 * t);
      else if (key.startsWith('neck') || key === 'head') r.x -= 0.22 - 0.06 * Math.sin(5 * t);
      else if (key.startsWith('wing')) r.z += n.side * (0.36 + 0.14 * Math.sin(6 * t));
      else if (key.startsWith('tail')) r.x += 0.18;
    } else if (clip === 'graze') {
      if (key.startsWith('tail')) r.y += 0.12 * Math.sin(4.2 * t);
    } else if (clip === 'fly') {
      if (key.startsWith('ear')) r.x -= 0.12;
      if (key.startsWith('tail')) r.x -= 0.14 + 0.06 * Math.sin(4 * t);
    }
    extraFn?.(n, t, clip, vs);
  };
}

function createWorldRig(id, vs, archetype, ctx, extraSolve = null) {
  const { bone, complete } = rig(id, vs, archetype, ctx, {
    solve: makeCreatureSolve(vs, extraSolve),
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
 * 1. c6_mnt_dapple_saddle_horse — 灰鬃鞍马 (quadruped, vs = 0.020m)
 * ========================================================================== */
function buildDappleSaddleHorse(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.020, 'quadruped', ctx);

  const silverCoat = paint('fur', 0xb6bec8);
  const slateDapple = paint('fur', 0x6f7987);
  const lightBelly = paint('fur', 0xdfe4ec);
  const muzzleDark = paint('fur', 0x4d5561);
  const blazeWhite = paint('plaster', 0xf3f5f8);
  const charcoalMane = paint('fur', 0x2c323b);
  const hoofIron = paint('ashlar', 0x22262e);
  const leatherSaddle = paint('silk', 0x6e3d21);
  const leatherDark = paint('silk', 0x472613);
  const navyBlanket = paint('silk', 0x23488c);
  const goldTrim = paint('silk', 0xd9a83c);
  const bedrollTan = paint('thatch', 0x9c7f58);
  const brassMetal = paint('metal', 0xd6a53e);

  const dappleCoat = (x, y, z) => {
    if (y < 42 && Math.abs(x) < 9) return lightBelly(x, y, z);
    const cell = Math.sin(x * 0.42) * Math.cos(z * 0.34) + Math.sin((y + z) * 0.38);
    return cell > 0.45 ? silverCoat(x, y, z) : (cell < -0.35 ? slateDapple(x, y, z) : lightBelly(x, y, z));
  };

  // Pelvis / hindquarters (z = -34..-4, hip height y = 52)
  wBone('pelvis', 'root', [0, 52, -20], [-20, 20, 34, 72, -38, 0], (wg) => {
    wg.tube([
      [0, 53, -28, 11.5, 11.5, 9.5],
      [0, 54, -18, 13.0, 12.5, 11.0],
      [0, 52, -6, 12.0, 12.0, 8.0],
    ], dappleCoat);
    // Cruppers & rolled canvas travel bedroll behind saddle
    wg.line([[0, 65, -8], [0, 62, -29]], leatherDark, 1.3);
    wg.tube([[-10, 66, -12, 3.8, 3.8, 3.8], [10, 66, -12, 3.8, 3.8, 3.8]], bedrollTan);
    wg.box(-7, 63, -15, -5, 70, -9, leatherDark);
    wg.box(5, 63, -15, 7, 70, -9, leatherDark);
  });

  // Torso / barrel + travel leather saddle, navy saddlecloth, saddlebags & brass stirrups!
  wBone('torso', 'pelvis', [0, 52, -6], [-23, 23, 28, 76, -14, 34], (wg) => {
    wg.tube([
      [0, 52, -6, 12.2, 12.2, 8.0],
      [0, 52, 8, 13.2, 13.8, 12.0],
      [0, 54, 22, 12.4, 13.4, 10.5],
    ], dappleCoat);
    // Navy & gold-trimmed quilted saddle blanket draped over barrel (z = -8..17)
    for (let z = -8; z <= 17; z += 1) {
      for (let a = -15; a <= 15; a += 1) {
        const ang = (a / 15) * 1.25;
        const bx = Math.round(Math.sin(ang) * 14.2);
        const by = Math.round(52 + Math.cos(ang) * 14.5);
        const isTrim = z <= -7 || z >= 16 || Math.abs(a) >= 14;
        wg.box(bx, by, z, bx, by + 1, z, isTrim ? goldTrim : navyBlanket);
      }
    }
    // Leather cinch girth strap around belly + sculpted leather saddle seat, pommel & cantle!
    for (let a = -16; a <= 16; a += 1) {
      const ang = (a / 16) * Math.PI;
      wg.ellipsoid(Math.sin(ang) * 13.6, 52 - Math.cos(ang) * 14.0, 6, 1.4, 1.4, 2.2, leatherDark);
    }
    wg.tube([
      [0, 67, -6, 9.5, 3.5, 4.0],
      [0, 65, 4, 8.5, 2.6, 7.0],
      [0, 68, 14, 7.2, 4.0, 3.5],
    ], leatherSaddle);
    // Twin leather saddlebags & hanging brass stirrup irons on both flanks
    for (const s of [-1, 1]) {
      wg.box(s * 14 - (s < 0 ? 3 : 0), 48, -7, s * 14 + (s > 0 ? 3 : 0), 60, 2, leatherSaddle);
      wg.line([[s * 13, 63, 5], [s * 16, 36, 5]], leatherDark, 1.1);
      wg.box(s * 15, 31, 3, s * 17, 36, 7, brassMetal, MAT_IRON);
      wg.line([[s * 11, 56, 24], [0, 53, 30]], leatherDark, 1.2); // breastplate strap
    }
    wg.ellipsoid(0, 53, 31, 2.5, 2.5, 2.0, brassMetal, MAT_IRON);
  });

  // Muscular equine neck_0 & neck_1 with flowing charcoal-black mane crest!
  wBone('neck_0', 'torso', [0, 58, 22], [-14, 14, 48, 82, 15, 42], (wg) => {
    wg.tube([[0, 57, 21, 9.2, 10.5, 7.0], [0, 69, 32, 7.5, 9.2, 6.5]], dappleCoat);
    for (let k = 0; k <= 5; k += 1) {
      const t = k / 5;
      wg.tube([
        [0, 66 + t * 11, 19 + t * 11, 2.2, 2.8, 2.2],
        [4, 62 + t * 10, 17 + t * 10, 1.6, 2.2, 1.6],
      ], charcoalMane);
    }
  });

  wBone('neck_1', 'neck_0', [0, 69, 32], [-13, 13, 60, 92, 26, 50], (wg) => {
    wg.tube([[0, 69, 32, 7.2, 8.8, 6.0], [0, 79, 41, 5.8, 7.2, 5.8]], dappleCoat);
    for (let k = 0; k <= 4; k += 1) {
      const t = k / 4;
      wg.tube([
        [0, 76 + t * 10, 30 + t * 9, 2.0, 2.6, 2.0],
        [3.5, 73 + t * 9, 28 + t * 9, 1.5, 2.0, 1.5],
      ], charcoalMane);
    }
    // Leather reins draping back toward withers
    for (const s of [-1, 1]) {
      wg.line([[s * 6, 78, 41], [s * 7, 67, 29]], leatherDark, 0.9);
    }
  });

  // Equine head with white blaze stripe, expressive dark eyes, leather bridle & brass bit rings!
  wBone('head', 'neck_1', [0, 79, 41], [-14, 14, 66, 94, 34, 66], (wg) => {
    wg.tube([
      [0, 81, 41, 6.2, 6.8, 6.5],
      [0, 77, 51, 4.8, 5.2, 6.5],
      [0, 73, 60, 3.8, 3.8, 4.5],
    ], (x, y, z) => (z > 55 ? muzzleDark(x, y, z) : (Math.abs(x) <= 1 && y >= 75 ? blazeWhite(x, y, z) : silverCoat(x, y, z))));
    // Forelock tuft between ears
    wg.tube([[0, 88, 42, 2.2, 2.2, 2.5], [0, 83, 48, 1.5, 1.5, 1.8]], charcoalMane);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.6, 81, 46, 1.5, 2.0, 2.2, 0x161920);
      wg.set(s * 6, 82, 47, 0xf5f5f0);
      // Bridle cheek straps, browband, noseband & brass bit ring
      wg.line([[s * 6, 83, 42], [s * 4.5, 74, 57]], leatherDark, 0.9);
      wg.ellipsoid(s * 4.5, 73, 57, 1.4, 1.4, 1.4, brassMetal, MAT_IRON);
    }
    wg.line([[-5, 76, 55], [5, 76, 55]], leatherDark, 0.9);
  });

  wBone('jaw', 'head', [0, 74, 46], [-9, 9, 66, 78, 42, 63], (wg) => {
    wg.tube([[0, 74, 46, 4.0, 2.8, 4.2], [0, 70, 58, 3.0, 2.2, 3.8]], muzzleDark);
  });

  // Alert pricked equine ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 86, 41], [s * 4 - 6, s * 4 + 6, 83, 98, 36, 46], (wg) => {
      wg.tube([[s * 4, 86, 41, 2.0, 2.2, 2.0], [s * 6, 95, 39, 1.1, 1.4, 1.1]], silverCoat);
      wg.line([[s * 4, 87, 42], [s * 5, 93, 40]], 0xdab6ae, 0.7);
    });
  }

  // 4 slender muscular equine legs + iron-shod hooves
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 8;
      const lz = front ? 20 : -24;
      const kneeZ = lz + (front ? -2 : 4);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 46, lz], [lx - 7, lx + 7, 22, 54, lz - 9, lz + 9], (wg) => {
        wg.tube([[lx, 48, lz, 4.8, 6.0, 5.2], [lx, 25, kneeZ, 3.0, 3.2, 3.2]], dappleCoat);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 25, kneeZ], [lx - 5, lx + 5, 4, 29, lz - 8, lz + 8], (wg) => {
        wg.tube([[lx, 25, kneeZ, 2.8, 2.8, 2.8], [lx, 6, lz + 1, 2.1, 2.2, 2.2]], slateDapple);
      });
      wBone(`hoof_${tag}`, `leg_${tag}_lower`, [lx, 6, lz + 1], [lx - 5, lx + 5, 0, 10, lz - 5, lz + 8], (wg) => {
        wg.tube([[lx, 6, lz + 1, 2.4, 2.2, 2.5], [lx, 1, lz + 2, 3.0, 1.6, 3.4]], hoofIron);
      });
    }
  }

  // Flowing 3-segment charcoal-black horse tail
  wBone('tail_0', 'pelvis', [0, 54, -33], [-8, 8, 38, 58, -46, -29], (wg) => {
    wg.tube([[0, 54, -33, 3.0, 3.0, 3.0], [0, 44, -41, 3.8, 4.0, 3.8]], charcoalMane);
  });
  wBone('tail_1', 'tail_0', [0, 44, -41], [-9, 9, 24, 48, -51, -37], (wg) => {
    wg.tube([[0, 44, -41, 3.8, 4.0, 3.8], [0, 29, -46, 4.2, 4.5, 4.2]], charcoalMane);
  });
  wBone('tail_2', 'tail_1', [0, 29, -46], [-8, 8, 12, 33, -53, -41], (wg) => {
    wg.tube([[0, 29, -46, 3.8, 4.0, 3.8], [0, 16, -48, 2.0, 2.4, 2.0]], charcoalMane);
  });

  return complete();
}

/* ============================================================================
 * 2. c6_mnt_strider_featherbeast — 陆行羽兽 (biped, vs = 0.020m, 4-fold wings [4,4] + beak cavity + D)
 * ========================================================================== */
function buildStriderFeatherbeast(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.020, 'biped', ctx, (n, t, clip) => {
    if (n.name.startsWith('wing_') && (clip === 'run' || clip === 'walk')) {
      const sp = clip === 'run' ? 7.6 : 4.2;
      n.rotation.z += n.side * (clip === 'run' ? 0.22 : 0.09) * Math.sin(t * sp);
    }
  });

  const amberPlume = paint('feather', 0xd99a26);
  const burntPlume = paint('feather', 0xa65d18);
  const creamPlume = paint('feather', 0xf5d47e);
  const crestFlame = paint('feather', 0xd94e1f);
  const legScale = paint('scale', 0x7a5232);
  const clawDark = paint('ashlar', 0x26201c);
  const hornBeak = paint('glaze', 0xc97420);
  const pharynxWall = paint('plaster', 0x571722);
  const palateCrimson = paint('glaze', 0xb83849);
  const tongueRose = paint('glaze', 0xe05568);
  const emeraldFelt = paint('silk', 0x1e7340);
  const rattanSaddle = paint('thatch', 0xb88948);
  const leatherStrap = paint('silk', 0x59361d);
  const brassBuckle = paint('metal', 0xd6a036);

  const bodyPlume = (x, y, z) => (y < 46 ? creamPlume(x, y, z) : (y > 60 ? burntPlume(x, y, z) : amberPlume(x, y, z)));

  wBone('pelvis', 'root', [0, 52, -10], [-18, 18, 36, 68, -26, 4], (wg) => {
    wg.ellipsoid(0, 52, -10, 12.5, 11.5, 13.5, bodyPlume);
  });

  // Plump feathered avian mount torso + woven rattan & emerald-felt riding saddle + twin water canteens!
  wBone('torso', 'pelvis', [0, 53, 0], [-22, 22, 34, 74, -10, 26], (wg) => {
    wg.tube([
      [0, 52, -4, 13.0, 12.0, 10.0],
      [0, 54, 7, 14.0, 13.2, 11.5],
      [0, 56, 18, 11.2, 11.2, 8.5],
    ], bodyPlume);
    for (let z = -6; z <= 12; z += 1) {
      for (let a = -13; a <= 13; a += 1) {
        const ang = (a / 13) * 1.15;
        const bx = Math.round(Math.sin(ang) * 14.4);
        const by = Math.round(54 + Math.cos(ang) * 13.8);
        wg.set(bx, by, z, emeraldFelt);
      }
    }
    wg.tube([
      [0, 68, -5, 8.5, 3.2, 3.5],
      [0, 66, 3, 7.8, 2.4, 5.5],
      [0, 69, 10, 6.5, 3.5, 3.2],
    ], rattanSaddle);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 15, 53, -3, 3.2, 4.5, 3.2, rattanSaddle);
      wg.ellipsoid(s * 15, 58, -3, 2.0, 2.2, 2.0, leatherStrap);
      wg.line([[s * 12, 64, 4], [s * 15, 40, 4]], leatherStrap, 1.0);
      wg.box(s * 14, 36, 2, s * 16, 40, 6, brassBuckle);
    }
  });

  // Long S-curved strider neck_0 & neck_1
  wBone('neck_0', 'torso', [0, 59, 18], [-11, 11, 52, 84, 12, 34], (wg) => {
    wg.tube([[0, 59, 18, 7.2, 7.5, 6.5], [0, 75, 27, 5.5, 5.8, 5.5]], amberPlume);
    wg.line([[-5, 62, 21], [5, 62, 21]], leatherStrap, 1.2);
  });

  wBone('neck_1', 'neck_0', [0, 75, 27], [-10, 10, 70, 98, 21, 38], (wg) => {
    wg.tube([[0, 75, 27, 5.4, 5.5, 5.4], [0, 91, 31, 4.6, 4.8, 4.8]], creamPlume);
    for (const s of [-1, 1]) {
      wg.line([[s * 4, 89, 31], [s * 6, 68, 12]], leatherStrap, 0.8);
    }
  });

  // Crested avian head + curved upper horn beak with sculpted palatal groove, tomial rims & closed pharyngeal wall!
  wBone('head', 'neck_1', [0, 91, 31], [-12, 12, 84, 108, 20, 49], (wg) => {
    wg.ellipsoid(0, 93, 32, 5.8, 5.6, 6.8, amberPlume);
    for (const [cy, cz, cr] of [[99, 28, 2.2], [103, 24, 1.8], [96, 24, 1.6]]) {
      wg.tube([[0, 95, 31, 2.2, 2.2, 2.2], [0, cy, cz, cr, cr, cr]], crestFlame);
    }
    // Closed dark pharyngeal throat back-wall at z = 35..37 (zero void when beak opens!)
    wg.box(-3, 89, 35, 3, 93, 37, pharynxWall);
    // Upper hooked horn beak vault + crimson grooved palate & lateral tomial cutting ridges
    wg.box(-3, 92, 37, 3, 94, 43, hornBeak);
    wg.box(-2, 91, 37, 2, 91, 43, palateCrimson);
    for (const s of [-1, 1]) {
      wg.box(s * 3, 90, 37, s * 3, 92, 43, hornBeak);
    }
    wg.tube([[0, 92, 42, 2.6, 2.2, 2.2], [0, 88.5, 47, 1.3, 1.8, 1.8]], hornBeak);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 94, 34, 1.5, 2.0, 2.0, 0x16202b);
      wg.set(s * 5.8, 95, 35, 0xfff8e8);
    }
  });

  // Articulated lower beak mandible with pharyngeal hinge overlap & sculpted fleshy strider tongue!
  wBone('jaw', 'head', [0, 89, 36], [-7, 7, 84, 92, 34, 47], (wg) => {
    wg.box(-2, 88, 35, 2, 90, 37, pharynxWall);
    wg.tube([[0, 88.2, 37, 2.8, 1.5, 2.5], [0, 87, 44, 1.3, 1.2, 1.8]], hornBeak);
    wg.box(-1, 89, 37, 1, 89, 42, tongueRose);
    wg.set(0, 89, 43, tongueRose);
  });

  // Four-fold balancing & gusting strider wings (wing_L/R_shoulder -> inner -> wrist -> tip -> wings = [4, 4])
  // with spherical ball-and-socket overlap at every hinge!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const spanX = (a, b) => [Math.min(s * a, s * b) - 4, Math.max(s * a, s * b) + 4];

    wBone(`wing_${side}_shoulder`, 'torso', [s * 13, 56, 8], [...spanX(12, 19), 47, 64, -3, 15], (wg) => {
      wg.ellipsoid(s * 13, 56, 8, 3.2, 3.2, 3.4, amberPlume);
      wg.tube([[s * 13, 56, 8, 2.8, 2.8, 3.0], [s * 18, 55, 4, 2.6, 2.6, 2.8]], amberPlume);
      for (let i = 0; i <= 6; i += 1) {
        const u = s * (13 + i);
        const fz = 8 - Math.round(i * 0.6);
        wg.box(u, 52, fz - 8, u, 56, fz, i % 3 === 0 ? burntPlume : amberPlume);
      }
    });

    wBone(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 18, 55, 4], [...spanX(17, 24), 45, 62, -10, 10], (wg) => {
      wg.ellipsoid(s * 18, 55, 4, 2.8, 2.8, 3.0, amberPlume);
      wg.tube([[s * 18, 55, 4, 2.4, 2.4, 2.5], [s * 23, 54, -1, 2.2, 2.2, 2.3]], creamPlume);
      for (let i = -1; i <= 6; i += 1) {
        const k = Math.max(0, i);
        const u = s * (18 + i);
        const fz = 4 - Math.round(k * 0.8);
        wg.box(u, 50, fz - 10, u, 55, fz, (x, y, z) => (fz - z > 6 ? creamPlume(x, y, z) : amberPlume(x, y, z)));
      }
    });

    wBone(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 23, 54, -1], [...spanX(22, 28), 43, 61, -18, 6], (wg) => {
      wg.ellipsoid(s * 23, 54, -1, 2.4, 2.4, 2.6, creamPlume);
      wg.tube([[s * 23, 54, -1, 2.0, 2.0, 2.1], [s * 27, 51, -7, 1.7, 1.7, 1.9]], crestFlame);
      // Alula carpal thumb-plume
      wg.tube([[s * 24, 55, 0, 1.4, 1.3, 1.4], [s * 26, 57, 3, 1.0, 1.0, 1.1]], creamPlume);
      for (let i = -1; i <= 5; i += 1) {
        const k = Math.max(0, i);
        const u = s * (23 + i);
        const fz = -1 - Math.round(k * 1.1);
        wg.box(u, 48, fz - 9, u, 53, fz, k % 2 === 0 ? crestFlame : creamPlume);
      }
    });

    wBone(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 27, 51, -7], [...spanX(26, 32), 41, 57, -25, -3], (wg) => {
      wg.ellipsoid(s * 27, 51, -7, 2.0, 2.0, 2.2, crestFlame);
      wg.tube([[s * 27, 51, -7, 1.7, 1.6, 1.8], [s * 31, 47, -15, 1.1, 1.1, 1.3]], crestFlame);
      for (let i = -1; i <= 4; i += 1) {
        const k = Math.max(0, i);
        const u = s * (27 + i);
        const fz = -7 - k * 2;
        const chord = Math.max(4, 8 - k);
        wg.box(u, 45, fz - chord, u, 50, fz, crestFlame);
      }
    });
  }

  // Powerful digitigrade scaly running legs + 3-toed clawed strider feet grounded at y = 0 (footGap = 0!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 9;
    wBone(`leg_${side}_upper`, 'pelvis', [lx, 46, -6], [lx - 7, lx + 7, 22, 52, -16, 4], (wg) => {
      wg.tube([[lx, 46, -6, 5.5, 6.5, 6.0], [lx, 26, -12, 3.4, 3.6, 3.6]], (x, y, z) => (y > 33 ? burntPlume(x, y, z) : legScale(x, y, z)));
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [lx, 26, -12], [lx - 5, lx + 5, 4, 30, -16, 6], (wg) => {
      wg.ellipsoid(lx, 26, -12, 3.2, 3.2, 3.2, legScale);
      wg.tube([[lx, 26, -12, 3.0, 3.0, 3.0], [lx, 6, 0, 2.3, 2.3, 2.3]], legScale);
    });
    wBone(`foot_${side}`, `leg_${side}_lower`, [lx, 6, 0], [lx - 8, lx + 8, 0, 9, -6, 13], (wg) => {
      wg.ellipsoid(lx, 4, 0, 3.2, 2.8, 3.4, legScale);
      for (const [tx, tz] of [[-4, 8], [0, 10], [4, 8]]) {
        wg.tube([[lx, 3, 1, 2.0, 1.8, 2.0], [lx + tx, 1, tz, 1.3, 1.2, 1.6]], legScale);
        wg.ellipsoid(lx + tx, 1, tz + 1.5, 1.1, 1.0, 1.6, clawDark);
        wg.set(lx + tx, 0, tz + 1, clawDark);
      }
      wg.tube([[lx, 3, -1, 1.6, 1.4, 1.6], [lx, 1, -4, 1.1, 1.0, 1.2]], clawDark);
      wg.set(lx, 0, -4, clawDark);
    });
  }

  // Lush sweeping fanned tail plumes (tail_0, tail_1)
  wBone('tail_0', 'pelvis', [0, 54, -22], [-14, 14, 46, 66, -38, -18], (wg) => {
    for (const sx of [-6, 0, 6]) {
      wg.tube([[0, 54, -22, 4.0, 3.5, 4.0], [sx, 58, -34, 3.5, 3.0, 4.5]], sx === 0 ? creamPlume : amberPlume);
    }
  });
  wBone('tail_1', 'tail_0', [0, 58, -34], [-18, 18, 44, 68, -52, -30], (wg) => {
    for (const [sx, col] of [[-10, crestFlame], [-4, amberPlume], [4, creamPlume], [10, crestFlame]]) {
      wg.tube([[sx * 0.5, 58, -34, 3.2, 2.6, 3.5], [sx, 53, -48, 2.2, 2.0, 3.5]], col);
    }
  });

  return complete();
}

/* ============================================================================
 * 3. c6_mnt_antlered_stag_mount — 巨角牡鹿 (quadruped, vs = 0.020m)
 * ========================================================================== */
function buildAntleredStagMount(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.020, 'quadruped', ctx);

  const chestnutFur = paint('fur', 0x8e5a2b);
  const darkSaddleFur = paint('fur', 0x5c3618);
  const creamBelly = paint('fur', 0xe2cca8);
  const neckRuff = paint('fur', 0xede2ce);
  const antlerIvory = paint('endgrain', 0xe8dec9);
  const antlerBase = paint('timber', 0xb8a588);
  const hoofDark = paint('ashlar', 0x26211d);
  const forestCloth = paint('silk', 0x1d6938);
  const goldTrim = paint('silk', 0xd6a63e);
  const leatherTack = paint('silk', 0x4f301b);
  const brassStud = paint('metal', 0xd4a038);

  const stagCoat = (x, y, z) => {
    if (y < 43) return creamBelly(x, y, z);
    if (y > 58) return darkSaddleFur(x, y, z);
    return chestnutFur(x, y, z);
  };

  wBone('pelvis', 'root', [0, 52, -20], [-18, 18, 36, 68, -36, -2], (wg) => {
    wg.tube([
      [0, 53, -28, 10.5, 11.0, 8.5],
      [0, 53, -16, 11.8, 11.8, 10.5],
      [0, 52, -6, 11.2, 11.5, 7.5],
    ], stagCoat);
    // White rump patch characteristic of woodland stags
    wg.ellipsoid(0, 52, -31, 6.5, 6.5, 3.5, neckRuff);
  });

  wBone('torso', 'pelvis', [0, 52, -6], [-21, 21, 29, 74, -13, 32], (wg) => {
    wg.tube([
      [0, 52, -6, 11.2, 11.5, 8.0],
      [0, 53, 8, 12.2, 13.2, 11.5],
      [0, 55, 21, 11.6, 13.0, 9.5],
    ], stagCoat);
    // Emerald woodland felt saddlecloth with gold border + carved leather saddle
    for (let z = -7; z <= 15; z += 1) {
      for (let a = -14; a <= 14; a += 1) {
        const ang = (a / 14) * 1.22;
        const bx = Math.round(Math.sin(ang) * 13.2);
        const by = Math.round(53 + Math.cos(ang) * 13.8);
        const border = z <= -6 || z >= 14 || Math.abs(a) >= 13;
        wg.box(bx, by, z, bx, by + 1, z, border ? goldTrim : forestCloth);
      }
    }
    wg.tube([
      [0, 67, -5, 8.2, 3.2, 3.5],
      [0, 65, 4, 7.5, 2.5, 6.5],
      [0, 68, 12, 6.5, 3.5, 3.2],
    ], leatherTack);
    // Emerald & brass breastplate collar across chest
    for (const s of [-1, 1]) {
      wg.line([[s * 11, 58, 18], [0, 53, 29]], forestCloth, 1.6);
      wg.line([[s * 12, 63, 4], [s * 14, 37, 4]], leatherTack, 1.0);
      wg.box(s * 13, 33, 2, s * 15, 37, 6, brassStud, MAT_IRON);
    }
    wg.ellipsoid(0, 53, 30, 2.8, 2.8, 2.0, brassStud, MAT_IRON);
  });

  // Thick cream-maned stag neck (`neck_0`, `neck_1`)
  wBone('neck_0', 'torso', [0, 58, 21], [-14, 14, 46, 78, 14, 38], (wg) => {
    wg.tube([[0, 57, 20, 8.8, 10.2, 6.8], [0, 69, 29, 7.2, 8.5, 6.2]], (x, y, z) => (y < 63 && z > 23 ? neckRuff(x, y, z) : chestnutFur(x, y, z)));
  });

  wBone('neck_1', 'neck_0', [0, 69, 29], [-12, 12, 62, 88, 23, 44], (wg) => {
    wg.tube([[0, 69, 29, 7.0, 8.0, 5.8], [0, 80, 36, 5.4, 6.2, 5.4]], (x, y, z) => (y < 74 && z > 31 ? neckRuff(x, y, z) : chestnutFur(x, y, z)));
  });

  // Noble stag head crowned with sweeping 8-point branching ivory antlers!
  wBone('head', 'neck_1', [0, 80, 36], [-30, 30, 72, 114, 14, 58], (wg) => {
    wg.tube([
      [0, 81, 36, 5.8, 6.0, 6.0],
      [0, 79, 45, 4.4, 4.6, 5.5],
      [0, 77, 53, 3.0, 3.0, 3.8],
    ], chestnutFur);
    wg.ellipsoid(0, 78, 55, 2.2, 2.0, 2.0, hoofDark); // dark stag nose

    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 82, 41, 1.5, 1.8, 2.0, 0x181512);
      wg.set(s * 5.8, 83, 42, 0xfaf5e8);
      wg.line([[s * 5, 83, 37], [s * 3.5, 77, 50]], leatherTack, 0.8);

      // Sweeping multi-tine grand stag antlers bound to head!
      wg.tube([
        [s * 3.5, 85, 36, 2.3, 2.3, 2.3],
        [s * 12, 94, 31, 2.1, 2.1, 2.1],
        [s * 21, 102, 24, 1.8, 1.8, 1.8],
        [s * 26, 111, 19, 1.3, 1.3, 1.3],
      ], (x, y, z) => (y < 91 ? antlerBase(x, y, z) : antlerIvory(x, y, z)));
      // Brow tine curving forward + trez tine + crown fork tines!
      wg.tube([[s * 9, 91, 33, 1.6, 1.6, 1.6], [s * 11, 96, 42, 1.1, 1.1, 1.1]], antlerIvory);
      wg.tube([[s * 16, 98, 28, 1.5, 1.5, 1.5], [s * 18, 107, 34, 1.1, 1.1, 1.1]], antlerIvory);
      wg.tube([[s * 22, 104, 23, 1.4, 1.4, 1.4], [s * 19, 112, 26, 1.0, 1.0, 1.0]], antlerIvory);
    }
  });

  wBone('jaw', 'head', [0, 76, 41], [-7, 7, 72, 79, 38, 54], (wg) => {
    wg.tube([[0, 76, 41, 3.4, 2.2, 3.8], [0, 74, 51, 2.2, 1.8, 3.0]], creamBelly);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 83, 35], [s * 5 - 8, s * 5 + 8, 80, 91, 29, 39], (wg) => {
      wg.tube([[s * 5, 83, 35, 1.8, 2.0, 1.8], [s * 11, 88, 32, 1.2, 1.6, 1.2]], chestnutFur);
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 7;
      const lz = front ? 19 : -22;
      const kneeZ = lz + (front ? -2 : 5);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 46, lz], [lx - 6, lx + 6, 22, 53, lz - 8, lz + 9], (wg) => {
        wg.tube([[lx, 48, lz, 4.2, 5.5, 4.8], [lx, 25, kneeZ, 2.6, 2.8, 2.8]], chestnutFur);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 25, kneeZ], [lx - 5, lx + 5, 4, 28, lz - 7, lz + 8], (wg) => {
        wg.tube([[lx, 25, kneeZ, 2.5, 2.5, 2.5], [lx, 6, lz + 1, 1.9, 2.0, 2.0]], darkSaddleFur);
      });
      wBone(`hoof_${tag}`, `leg_${tag}_lower`, [lx, 6, lz + 1], [lx - 4, lx + 4, 0, 9, lz - 4, lz + 7], (wg) => {
        wg.tube([[lx, 6, lz + 1, 2.1, 2.0, 2.2], [lx, 1, lz + 2, 2.5, 1.5, 3.0]], hoofDark);
      });
    }
  }

  // Short upright deer tail divided cleanly into required tail_0, tail_1, tail_2!
  wBone('tail_0', 'pelvis', [0, 54, -31], [-6, 6, 50, 60, -39, -29], (wg) => {
    wg.tube([[0, 54, -31, 2.8, 2.8, 2.8], [0, 55, -36, 2.6, 2.6, 2.6]], chestnutFur);
  });
  wBone('tail_1', 'tail_0', [0, 55, -36], [-6, 6, 48, 59, -43, -34], (wg) => {
    wg.tube([[0, 55, -36, 2.5, 2.5, 2.5], [0, 52, -40, 2.2, 2.2, 2.2]], neckRuff);
  });
  wBone('tail_2', 'tail_1', [0, 52, -40], [-5, 5, 44, 55, -46, -38], (wg) => {
    wg.tube([[0, 52, -40, 2.1, 2.1, 2.1], [0, 48, -43, 1.4, 1.4, 1.4]], neckRuff);
  });

  return complete();
}

/* ============================================================================
 * 4. c6_mnt_twin_hump_pack_camel — 双峰驮驼 (quadruped, vs = 0.022m)
 * ========================================================================== */
function buildTwinHumpPackCamel(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.022, 'quadruped', ctx);

  const sandCoat = paint('fur', 0xc89d63);
  const duneLight = paint('fur', 0xe5ca9c);
  const shagWool = paint('fur', 0x734c26);
  const padFoot = paint('ashlar', 0x4a3828);
  const crimsonRug = paint('silk', 0x9c2424);
  const goldRug = paint('silk', 0xe0af42);
  const tealDiamond = paint('silk', 0x1e6b68);
  const crateWood = paint('timber', 0x8a5b34);
  const baleCanvas = paint('thatch', 0xd6c09a);
  const leatherRope = paint('silk', 0x54341c);
  const brassBell = paint('metal', 0xd49e36);

  // Pelvis + rear camel hump!
  wBone('pelvis', 'root', [0, 54, -20], [-20, 20, 38, 84, -36, -2], (wg) => {
    wg.tube([
      [0, 54, -28, 11.0, 11.5, 8.5],
      [0, 55, -16, 13.0, 13.0, 11.0],
      [0, 54, -6, 12.5, 12.5, 7.5],
    ], sandCoat);
    // Plump rear camel hump (z = -17, rising to y = 81)
    wg.tube([[0, 64, -17, 8.5, 8.0, 9.0], [0, 77, -18, 5.5, 5.5, 6.0]], (x, y, z) => (y > 73 ? shagWool(x, y, z) : sandCoat(x, y, z)));
  });

  // Torso + front camel hump + geometric caravan rug + side spice crates & water barrels!
  wBone('torso', 'pelvis', [0, 54, -6], [-27, 27, 34, 88, -14, 30], (wg) => {
    wg.tube([
      [0, 54, -6, 12.8, 13.0, 8.0],
      [0, 54, 7, 14.0, 14.8, 12.0],
      [0, 53, 20, 12.5, 13.5, 9.5],
    ], (x, y, z) => (y < 44 ? shagWool(x, y, z) : sandCoat(x, y, z)));
    // Front camel hump (z = 14, rising to y = 83)
    wg.tube([[0, 65, 14, 8.8, 8.0, 9.0], [0, 79, 15, 5.8, 5.5, 6.0]], (x, y, z) => (y > 74 ? shagWool(x, y, z) : sandCoat(x, y, z)));

    // Geometric crimson-gold-teal caravan carpet draped across saddle valley (z = -9..9)
    for (let z = -9; z <= 9; z += 1) {
      for (let a = -16; a <= 16; a += 1) {
        const ang = (a / 16) * 1.32;
        const bx = Math.round(Math.sin(ang) * 15.2);
        const by = Math.round(54 + Math.cos(ang) * 15.5);
        const pat = (Math.abs(z) + Math.abs(a)) % 5 === 0 ? tealDiamond : ((Math.abs(z) >= 8 || Math.abs(a) >= 14) ? goldRug : crimsonRug);
        wg.box(bx, by, z, bx, by + 1, z, pat);
      }
    }
    // Willow wood pack-frame between humps + side cargo crates & sealed water casks!
    wg.box(-12, 68, -6, 12, 72, 6, baleCanvas);
    for (const s of [-1, 1]) {
      wg.box(s * 16 - (s < 0 ? 6 : 0), 47, -8, s * 16 + (s > 0 ? 6 : 0), 62, 8, crateWood);
      wg.box(s * 16 - (s < 0 ? 7 : 0), 53, -8, s * 16 + (s > 0 ? 7 : 0), 55, 8, leatherRope);
      // Sealed desert water cask strapped forward of crate
      wg.tube([[s * 17, 46, 12, 4.2, 4.2, 4.2], [s * 17, 57, 12, 4.2, 4.2, 4.2]], crateWood);
    }
  });

  // Characteristic U-curved shaggy camel neck (`neck_0` sweeps down & forward, `neck_1` rises proudly!)
  wBone('neck_0', 'torso', [0, 50, 21], [-12, 12, 36, 62, 16, 40], (wg) => {
    wg.tube([
      [0, 51, 20, 8.5, 9.5, 6.5],
      [0, 44, 32, 7.0, 8.5, 6.5],
    ], (x, y, z) => (y < 45 ? shagWool(x, y, z) : sandCoat(x, y, z)));
    wg.ellipsoid(0, 39, 31, 2.5, 3.0, 2.5, brassBell, MAT_IRON);
  });

  wBone('neck_1', 'neck_0', [0, 45, 33], [-11, 11, 40, 76, 28, 48], (wg) => {
    wg.tube([
      [0, 45, 33, 6.8, 7.5, 6.0],
      [0, 68, 41, 5.5, 6.0, 5.5],
    ], (x, y, z) => (y < 54 && z > 36 ? shagWool(x, y, z) : duneLight(x, y, z)));
  });

  // Gentle camel head with hooded brow ridges, split upper lip & caravan halter!
  wBone('head', 'neck_1', [0, 68, 41], [-12, 12, 62, 79, 35, 60], (wg) => {
    wg.tube([
      [0, 70, 41, 5.8, 5.8, 6.0],
      [0, 68, 50, 4.5, 4.4, 5.5],
      [0, 66, 56, 3.8, 3.5, 3.5],
    ], duneLight);
    wg.ellipsoid(0, 74, 41, 4.5, 3.0, 4.5, shagWool);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.4, 71, 45, 1.8, 1.8, 2.2, 0x1a1612);
      wg.box(s * 5, 73, 43, s * 6, 74, 47, sandCoat); // heavy desert eyelash ridge
      wg.line([[s * 5, 70, 41], [s * 4, 66, 52]], crimsonRug, 0.9);
    }
    wg.line([[-4, 67, 51], [4, 67, 51]], crimsonRug, 0.9);
  });

  wBone('jaw', 'head', [0, 65, 45], [-8, 8, 60, 68, 42, 58], (wg) => {
    wg.tube([[0, 65, 45, 3.6, 2.2, 4.0], [0, 63, 54, 2.8, 2.0, 3.2]], sandCoat);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 72, 40], [s * 5 - 5, s * 5 + 5, 70, 79, 36, 44], (wg) => {
      wg.ellipsoid(s * 6.5, 75, 39, 2.0, 2.8, 1.8, shagWool);
    });
  }

  // Tall knobby-kneed camel legs with broad cushioned 2-toed desert sand-pads!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 8;
      const lz = front ? 18 : -22;
      const kneeZ = lz + (front ? -2 : 4);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 46, lz], [lx - 7, lx + 7, 22, 54, lz - 8, lz + 8], (wg) => {
        wg.tube([[lx, 48, lz, 4.8, 6.0, 5.2], [lx, 25, kneeZ, 3.2, 3.4, 3.4]], sandCoat);
        wg.ellipsoid(lx, 25, kneeZ, 3.8, 3.4, 3.8, shagWool);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 25, kneeZ], [lx - 5, lx + 5, 4, 29, lz - 7, lz + 7], (wg) => {
        wg.tube([[lx, 25, kneeZ, 2.8, 2.8, 2.8], [lx, 5, lz + 1, 2.4, 2.4, 2.4]], duneLight);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [lx, 5, lz + 1], [lx - 6, lx + 6, 0, 9, lz - 5, lz + 9], (wg) => {
        wg.ellipsoid(lx, 2.5, lz + 2, 4.4, 2.4, 5.2, padFoot);
      });
    }
  }

  // Tufted 3-segment camel tail
  wBone('tail_0', 'pelvis', [0, 53, -32], [-6, 6, 40, 56, -40, -30], (wg) => {
    wg.tube([[0, 53, -32, 2.4, 2.4, 2.4], [0, 44, -36, 2.0, 2.0, 2.0]], sandCoat);
  });
  wBone('tail_1', 'tail_0', [0, 44, -36], [-6, 6, 30, 47, -42, -33], (wg) => {
    wg.tube([[0, 44, -36, 2.0, 2.0, 2.0], [0, 33, -38, 2.2, 2.2, 2.2]], sandCoat);
  });
  wBone('tail_2', 'tail_1', [0, 33, -38], [-6, 6, 21, 36, -43, -34], (wg) => {
    wg.tube([[0, 33, -38, 2.6, 2.6, 2.6], [0, 24, -39, 3.2, 3.5, 3.0]], shagWool);
  });

  return complete();
}

/* ============================================================================
 * 5. c6_mnt_highland_pack_yak — 高原牦牛 (quadruped, vs = 0.021m)
 * ========================================================================== */
function buildHighlandPackYak(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.021, 'quadruped', ctx);

  const yakUmber = paint('fur', 0x473528);
  const yakBlack = paint('fur', 0x241b15);
  const yakHighlight = paint('fur', 0x6e5542);
  const muzzleGrey = paint('plaster', 0x5c5550);
  const hornPale = paint('endgrain', 0xdcd5c7);
  const hornTip = paint('ashlar', 0x38332e);
  const crimsonCloth = paint('silk', 0x992622);
  const goldBorder = paint('silk', 0xdba93c);
  const tarpPack = paint('thatch', 0xd1b386);
  const timberRack = paint('timber', 0x784c2a);
  const brassBell = paint('metal', 0xdfa834);

  const yakCoat = (x, y, z) => (y < 32 ? yakBlack(x, y, z) : (y > 54 ? yakHighlight(x, y, z) : yakUmber(x, y, z)));

  wBone('pelvis', 'root', [0, 42, -20], [-22, 22, 18, 64, -36, -2], (wg) => {
    wg.tube([
      [0, 44, -28, 13.5, 13.5, 9.5],
      [0, 45, -16, 15.5, 15.0, 11.5],
      [0, 45, -5, 15.5, 15.0, 8.0],
    ], yakCoat);
    // Shaggy hanging flank skirt tufts (`垂腹长裙毛`)
    for (const s of [-1, 1]) {
      for (let z = -26; z <= -8; z += 6) {
        wg.tube([[s * 13, 34, z, 3.5, 4.0, 3.5], [s * 15, 20, z, 2.5, 3.0, 2.8]], yakBlack);
      }
    }
  });

  // Massive humped highland yak torso + shaggy belly skirt + timber cargo rack & snow-tarp bales!
  wBone('torso', 'pelvis', [0, 45, -5], [-28, 28, 18, 78, -12, 30], (wg) => {
    wg.tube([
      [0, 45, -5, 15.8, 15.2, 8.5],
      [0, 46, 8, 17.0, 16.8, 12.0],
      [0, 46, 20, 15.5, 17.5, 10.0],
    ], yakCoat);
    // Prominent muscular highland yak shoulder hump (z = 15..23, y = 58..69)
    wg.ellipsoid(0, 62, 18, 10.5, 7.5, 9.5, yakHighlight);
    // Long shaggy hanging belly skirt fringes down to y = 20
    for (const s of [-1, 1]) {
      for (let z = -4; z <= 18; z += 6) {
        wg.tube([[s * 15, 34, z, 3.8, 4.0, 3.5], [s * 16, 20, z, 2.6, 3.0, 2.8]], yakBlack);
      }
    }
    // Crimson wool saddle blanket + timber pack rack & oilcloth mountain supply bundles!
    wg.box(-17, 56, -8, 17, 61, 11, crimsonCloth);
    wg.box(-18, 55, -8, 18, 57, 11, goldBorder);
    wg.box(-14, 61, -7, 14, 65, 9, timberRack);
    wg.tube([[-12, 69, 1, 6.5, 5.5, 8.0], [12, 69, 1, 6.5, 5.5, 8.0]], tarpPack);
    for (const bz of [-3, 5]) {
      wg.box(-13, 63, bz, 13, 75, bz + 1, timberRack);
    }
  });

  // Short powerful lowered yak neck + gleaming big brass mountain cowbell!
  wBone('neck_0', 'torso', [0, 46, 21], [-16, 16, 24, 64, 15, 34], (wg) => {
    wg.tube([[0, 47, 20, 11.5, 12.5, 7.0], [0, 44, 28, 9.8, 11.0, 6.0]], yakCoat);
    wg.line([[-9, 49, 25], [0, 33, 27], [9, 49, 25]], crimsonCloth, 1.5);
    wg.tube([[0, 32, 27, 2.6, 2.6, 2.6], [0, 26, 27, 4.0, 2.0, 4.0]], brassBell, MAT_IRON);
  });

  wBone('neck_1', 'neck_0', [0, 44, 28], [-14, 14, 28, 58, 24, 39], (wg) => {
    wg.tube([[0, 44, 28, 9.2, 10.0, 5.5], [0, 42, 34, 8.0, 8.5, 5.5]], yakBlack);
  });

  // Shaggy yak head with wide sweeping outward-and-upward crescent bull horns!
  wBone('head', 'neck_1', [0, 42, 34], [-29, 29, 30, 64, 28, 54], (wg) => {
    wg.tube([
      [0, 44, 35, 7.8, 7.8, 6.5],
      [0, 40, 43, 6.2, 5.8, 5.5],
      [0, 37, 49, 5.4, 4.4, 3.8],
    ], (x, y, z) => (z > 46 ? muzzleGrey(x, y, z) : yakBlack(x, y, z)));
    // Shaggy forehead bangs
    wg.ellipsoid(0, 49, 39, 6.5, 4.2, 5.5, yakUmber);

    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.8, 44, 40, 1.5, 1.8, 2.0, 0x12161f);
      // Massive outward & upward curving highland yak horns (`x` reaches +/- 27!)
      wg.tube([
        [s * 6, 48, 36, 3.4, 3.4, 3.4],
        [s * 17, 47, 37, 2.8, 2.8, 2.8],
        [s * 24, 53, 40, 2.1, 2.1, 2.1],
        [s * 26, 61, 42, 1.2, 1.2, 1.2],
      ], (x, y, z) => (y > 57 ? hornTip(x, y, z) : hornPale(x, y, z)));
    }
  });

  wBone('jaw', 'head', [0, 36, 39], [-8, 8, 31, 39, 36, 51], (wg) => {
    wg.tube([[0, 36, 39, 4.5, 2.5, 4.0], [0, 34, 48, 4.0, 2.0, 3.2]], muzzleGrey);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 45, 35], [s * 7 - 6, s * 7 + 6, 40, 49, 31, 39], (wg) => {
      wg.tube([[s * 7, 45, 35, 2.0, 2.0, 1.8], [s * 11, 43, 34, 1.6, 2.2, 1.5]], yakUmber);
    });
  }

  // Stocky heavily furred yak legs & cloven mountain hooves
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 9;
      const lz = front ? 16 : -21;
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 32, lz], [lx - 7, lx + 7, 14, 38, lz - 7, lz + 7], (wg) => {
        wg.tube([[lx, 34, lz, 5.5, 5.5, 5.5], [lx, 17, lz, 4.2, 4.2, 4.2]], yakBlack);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 17, lz], [lx - 6, lx + 6, 4, 21, lz - 6, lz + 6], (wg) => {
        wg.tube([[lx, 17, lz, 3.8, 3.8, 3.8], [lx, 5, lz, 3.0, 3.0, 3.0]], yakBlack);
      });
      wBone(`hoof_${tag}`, `leg_${tag}_lower`, [lx, 5, lz], [lx - 5, lx + 5, 0, 8, lz - 5, lz + 6], (wg) => {
        wg.tube([[lx, 5, lz, 3.2, 2.2, 3.2], [lx, 1, lz + 1, 3.6, 1.6, 3.8]], hornTip);
      });
    }
  }

  // Bushy sweeping highland yak tail (`tail_0/1/2`)
  wBone('tail_0', 'pelvis', [0, 44, -31], [-7, 7, 32, 48, -42, -29], (wg) => {
    wg.tube([[0, 44, -31, 3.2, 3.2, 3.2], [0, 36, -38, 4.2, 4.2, 4.2]], yakUmber);
  });
  wBone('tail_1', 'tail_0', [0, 36, -38], [-8, 8, 20, 40, -47, -34], (wg) => {
    wg.tube([[0, 36, -38, 4.4, 4.4, 4.4], [0, 24, -42, 5.0, 5.0, 4.8]], yakBlack);
  });
  wBone('tail_2', 'tail_1', [0, 24, -42], [-8, 8, 10, 28, -49, -37], (wg) => {
    wg.tube([[0, 24, -42, 4.6, 4.6, 4.4], [0, 14, -44, 2.6, 2.8, 2.6]], yakBlack);
  });

  return complete();
}

/* ============================================================================
 * 6. c6_mnt_sand_runner_lizard — 砂地走蜥 (quadruped, vs = 0.020m)
 * ========================================================================== */
function buildSandRunnerLizard(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.020, 'quadruped', ctx);

  const ochreScale = paint('scale', 0xc46b2c);
  const darkBand = paint('scale', 0x6b3f20);
  const sandBelly = paint('scale', 0xe5d4b3);
  const frillAmber = paint('scale', 0xf09b26);
  const frillRed = paint('scale', 0xc93b24);
  const tealCloth = paint('silk', 0x16736c);
  const leatherSaddle = paint('silk', 0x5c361d);
  const clawHorn = paint('ashlar', 0x26211d);
  const brassCanteen = paint('metal', 0xd69c34);

  const bandedScale = (x, y, z) => {
    if (y < 20) return sandBelly(x, y, z);
    const tiger = Math.floor((z + Math.sin(y * 0.25) * 3) / 6) % 3 === 0;
    return tiger ? darkBand(x, y, z) : ochreScale(x, y, z);
  };

  wBone('pelvis', 'root', [0, 24, -18], [-19, 19, 12, 42, -34, -2], (wg) => {
    wg.tube([
      [0, 24, -28, 9.5, 8.5, 8.0],
      [0, 25, -16, 12.5, 10.5, 11.0],
      [0, 25, -5, 13.0, 11.0, 7.5],
    ], bandedScale);
    for (const sz of [-25, -18, -11]) {
      wg.tube([[0, 33, sz, 1.8, 1.8, 2.0], [0, 40, sz - 2, 1.0, 1.0, 1.2]], frillAmber);
    }
  });

  // Low-slung muscular reptile torso + teal desert cloth & strapped leather saddle + dorsal spines!
  wBone('torso', 'pelvis', [0, 25, -5], [-22, 22, 12, 54, -12, 28], (wg) => {
    wg.tube([
      [0, 25, -5, 13.2, 11.2, 8.0],
      [0, 26, 8, 14.5, 12.0, 12.0],
      [0, 27, 21, 12.0, 10.8, 9.0],
    ], bandedScale);
    // Teal sun-resistant saddle pad & low-center-of-gravity strapped desert saddle (reaching y = 44)
    for (let z = -6; z <= 14; z += 1) {
      for (let a = -14; a <= 14; a += 1) {
        const ang = (a / 14) * 1.2;
        const bx = Math.round(Math.sin(ang) * 15.0);
        const by = Math.round(26 + Math.cos(ang) * 12.5);
        wg.set(bx, by, z, tealCloth);
      }
    }
    wg.tube([
      [0, 40, -5, 8.2, 3.2, 3.5],
      [0, 38, 4, 7.5, 2.4, 6.5],
      [0, 42, 12, 6.5, 4.0, 3.2],
    ], leatherSaddle);
    // Strapped brass desert water canteen & dorsal crest spines
    wg.ellipsoid(15, 31, -2, 3.0, 4.2, 4.2, brassCanteen, MAT_IRON);
    wg.ellipsoid(-15, 31, -2, 3.0, 4.2, 4.2, leatherSaddle);
    for (const sz of [17, 22]) {
      wg.tube([[0, 35, sz, 1.8, 1.8, 2.0], [0, 43, sz - 2, 1.0, 1.0, 1.2]], frillAmber);
    }
  });

  wBone('neck_0', 'torso', [0, 28, 22], [-14, 14, 18, 44, 16, 36], (wg) => {
    wg.tube([[0, 28, 21, 10.2, 9.2, 6.0], [0, 31, 31, 8.8, 8.2, 6.0]], bandedScale);
    wg.tube([[0, 37, 27, 1.6, 1.6, 1.8], [0, 43, 25, 0.9, 0.9, 1.0]], frillAmber);
  });

  wBone('neck_1', 'neck_0', [0, 31, 31], [-13, 13, 21, 47, 26, 43], (wg) => {
    wg.tube([[0, 31, 31, 8.4, 7.8, 5.5], [0, 34, 39, 7.4, 7.0, 5.5]], bandedScale);
    // Orange gular throat dewlap pouch
    wg.ellipsoid(0, 26, 36, 3.5, 4.2, 5.0, frillAmber);
  });

  // Wedge-shaped armored sand-runner lizard head with golden slit eyes & dorsal brow horns!
  wBone('head', 'neck_1', [0, 34, 39], [-14, 14, 28, 54, 33, 62], (wg) => {
    wg.tube([
      [0, 35, 39, 7.5, 6.5, 6.0],
      [0, 34, 49, 5.8, 4.8, 6.5],
      [0, 33, 57, 3.8, 3.2, 4.0],
    ], ochreScale);
    // Crown spine horns raising tight Y span cleanly to >= 52!
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.8, 37, 45, 1.8, 2.0, 2.4, 0xf5b828);
      wg.set(s * 6.8, 37, 45, 0x161310);
      wg.tube([[s * 4, 40, 40, 1.8, 1.8, 1.8], [s * 5, 51, 35, 1.0, 1.0, 1.0]], frillAmber);
      wg.line([[s * 6, 35, 41], [s * 4, 33, 53]], leatherSaddle, 0.8);
    }
  });

  wBone('jaw', 'head', [0, 30, 42], [-9, 9, 25, 34, 39, 59], (wg) => {
    wg.tube([[0, 30, 42, 5.5, 2.6, 5.0], [0, 29, 55, 3.2, 2.0, 3.8]], sandBelly);
  });

  // Symmetrical flared ribbed amber-crimson neck frills bound to `ear_L` and `ear_R`!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 35, 39], [s * 7 - 15, s * 7 + 15, 22, 52, 29, 43], (wg) => {
      for (const [dy, dz, col] of [[13, -6, frillRed], [7, -7, frillAmber], [0, -6, frillRed], [-6, -5, frillAmber]]) {
        wg.tube([
          [s * 7, 35, 39, 1.8, 1.8, 1.8],
          [s * 19, 35 + dy, 39 + dz, 1.5, 2.2, 1.5],
        ], col);
      }
    });
  }

  // Sprawled reptilian sprint limbs with 4 clawed desert toes
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const hipX = s * 12;
      const elbowX = s * 21;
      const lz = front ? 17 : -19;
      const elbowZ = lz + (front ? 2 : -3);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [hipX, 22, lz], [Math.min(hipX, elbowX) - 6, Math.max(hipX, elbowX) + 6, 12, 29, lz - 8, lz + 8], (wg) => {
        wg.tube([[hipX, 22, lz, 4.5, 4.5, 4.8], [elbowX, 16, elbowZ, 3.6, 3.6, 3.8]], bandedScale);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [elbowX, 16, elbowZ], [elbowX - 6, elbowX + 6, 3, 21, lz - 8, lz + 9], (wg) => {
        wg.tube([[elbowX, 16, elbowZ, 3.4, 3.4, 3.4], [s * 20, 5, lz + 2, 2.8, 2.6, 2.8]], ochreScale);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [s * 20, 5, lz + 2], [s * 20 - 7, s * 20 + 7, 0, 8, lz - 3, lz + 12], (wg) => {
        wg.ellipsoid(s * 20, 3, lz + 3, 3.5, 2.2, 3.8, ochreScale);
        for (const tx of [-3, 0, 3]) {
          wg.tube([[s * 20, 2, lz + 4, 1.4, 1.2, 1.5], [s * 20 + tx, 1, lz + 9, 1.0, 1.0, 1.4]], clawHorn);
        }
      });
    }
  }

  // Long counter-balancing 3-segment banded reptile whip tail (`tail_0/1/2` reaching z = -74!)
  wBone('tail_0', 'pelvis', [0, 23, -29], [-11, 11, 13, 34, -48, -26], (wg) => {
    wg.tube([[0, 23, -29, 7.8, 7.0, 6.0], [0, 20, -45, 5.5, 5.2, 5.5]], bandedScale);
    wg.tube([[0, 28, -36, 1.5, 1.5, 1.8], [0, 33, -38, 0.9, 0.9, 1.0]], frillAmber);
  });
  wBone('tail_1', 'tail_0', [0, 20, -45], [-8, 8, 11, 28, -62, -42], (wg) => {
    wg.tube([[0, 20, -45, 5.2, 5.0, 5.0], [0, 16, -59, 3.4, 3.4, 4.5]], bandedScale);
  });
  wBone('tail_2', 'tail_1', [0, 16, -59], [-6, 6, 8, 22, -76, -56], (wg) => {
    wg.tube([[0, 16, -59, 3.2, 3.2, 4.0], [0, 12, -73, 1.4, 1.4, 2.5]], darkBand);
  });

  return complete();
}

/* ============================================================================
 * 7. c6_mnt_ash_feather_wood_owl — 灰羽林鸮 (avian, vs = 0.011m, 4-fold wings [4,4] + hooked beak cavity + D)
 * ========================================================================== */
function buildAshFeatherWoodOwl(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.011, 'avian', ctx);

  const ashFeather = paint('feather', 0x7d746b);
  const umberBar = paint('feather', 0x4f4740);
  const silverEdge = paint('feather', 0xa89f95);
  const creamDisc = paint('feather', 0xebe5da);
  const talonGold = paint('scale', 0xc98a2c);
  const beakSlate = paint('ashlar', 0x33302d);
  const eyeAmber = paint('glaze', 0xf5aa22);
  const pharynxWall = paint('plaster', 0x571722);
  const palateCrimson = paint('glaze', 0xb83849);
  const tongueRose = paint('glaze', 0xd94d60);
  const brassScroll = paint('metal', 0xdfb03a);
  const leatherStrap = paint('silk', 0x633c20);

  const owlPlumage = (x, y, z) => {
    if (z > 2 && Math.abs(x) < 9) {
      const fleck = (Math.floor(x / 2) + Math.floor(y / 3)) % 4 === 0;
      return fleck ? umberBar(x, y, z) : creamDisc(x, y, z);
    }
    return (Math.floor(y / 3) % 3 === 0) ? umberBar(x, y, z) : ashFeather(x, y, z);
  };

  wBone('pelvis', 'root', [0, 15, -3], [-14, 14, 6, 26, -15, 8], (wg) => {
    wg.ellipsoid(0, 15, -3, 10.5, 8.5, 9.5, owlPlumage);
  });

  wBone('torso', 'pelvis', [0, 21, -1], [-16, 16, 11, 36, -13, 13], (wg) => {
    wg.ellipsoid(0, 23, 0, 12.2, 11.5, 11.0, owlPlumage);
    wg.line([[-10, 28, 5], [0, 21, 11], [10, 28, 5]], leatherStrap, 1.0);
  });

  wBone('neck_0', 'torso', [0, 32, 1], [-12, 12, 28, 39, -9, 11], (wg) => {
    wg.ellipsoid(0, 34, 1, 9.5, 4.5, 8.8, owlPlumage);
  });

  // Round owl head with heart-shaped pale facial disc, golden night eyes, hooked beak palate & closed pharyngeal wall!
  wBone('head', 'neck_0', [0, 36, 2], [-15, 15, 31, 50, -10, 18], (wg) => {
    wg.ellipsoid(0, 40, 2, 10.8, 9.2, 9.8, ashFeather);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.2, 40, 8.2, 5.6, 5.8, 3.2, umberBar);
      wg.ellipsoid(s * 4.0, 40, 9.0, 4.8, 5.0, 2.8, creamDisc);
      wg.ellipsoid(s * 4.2, 40.5, 11.0, 2.6, 2.6, 1.6, eyeAmber);
      wg.ellipsoid(s * 4.2, 40.5, 12.0, 1.4, 1.5, 1.0, 0x141210);
      wg.set(s * 4.8, 41.5, 12.5, 0xffffff);
    }
    // Closed dark pharyngeal back-wall at z = 9..11 (zero hollow void when jaw opens!)
    wg.box(-2, 35, 9, 2, 39, 11, pharynxWall);
    // Hooked owl upper beak with grooved crimson palate & sharp tomial cutting rims
    wg.box(-2, 38, 11, 2, 39, 14, beakSlate);
    wg.box(-1, 37, 11, 1, 37, 14, palateCrimson);
    for (const s of [-1, 1]) {
      wg.box(s * 2, 37, 11, s * 2, 38, 14, beakSlate);
    }
    wg.tube([[0, 38.2, 13.5, 1.7, 1.8, 1.5], [0, 35, 16, 0.9, 1.4, 1.2]], beakSlate);
  });

  // Articulated lower owl mandible with pharyngeal hinge overlap & sculpted fleshy tongue!
  wBone('jaw', 'head', [0, 36, 10], [-5, 5, 33, 38, 8, 16], (wg) => {
    wg.box(-2, 35, 9, 2, 36, 11, pharynxWall);
    wg.tube([[0, 35.2, 10.5, 1.8, 1.1, 1.6], [0, 34.6, 14.5, 1.0, 0.9, 1.2]], beakSlate);
    wg.box(0, 36, 11, 0, 36, 14, tongueRose);
  });

  // Prominent owl ear-feather tufts (plumicorns) on ear_L / ear_R
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 46, 2], [s * 7 - 6, s * 7 + 6, 44, 55, -4, 7], (wg) => {
      wg.tube([[s * 7, 46, 2, 2.4, 2.2, 2.2], [s * 11, 53, -1, 1.2, 1.5, 1.2]], umberBar);
      wg.line([[s * 7, 47, 3], [s * 10, 52, 0]], silverEdge, 0.8);
    });
  }

  // Four-fold silent woodland owl flight wings (wing_L/R_shoulder -> inner -> wrist -> tip -> wings = [4, 4])
  // with spherical ball-and-socket overlap at every hinge!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const spanX = (a, b) => [Math.min(s * a, s * b) - 4, Math.max(s * a, s * b) + 4];

    wBone(`wing_${side}_shoulder`, 'torso', [s * 11, 26, 2], [...spanX(9, 19), 17, 31, -10, 8], (wg) => {
      wg.ellipsoid(s * 11, 26, 2, 3.0, 3.0, 3.2, ashFeather);
      wg.tube([[s * 11, 26, 2, 2.6, 2.4, 2.6], [s * 18, 27, 2, 2.4, 2.2, 2.4]], ashFeather);
      for (let i = 0; i <= 8; i += 1) {
        const u = s * (11 + i);
        const chord = 8 + Math.round(i * 0.35);
        wg.box(u, 25, 2 - chord, u, 26, 2, (x, y, z) => ((z + i) % 3 === 0 ? umberBar(x, y, z) : ashFeather(x, y, z)));
      }
    });

    wBone(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 18, 27, 2], [...spanX(17, 26), 18, 32, -13, 7], (wg) => {
      wg.ellipsoid(s * 18, 27, 2, 2.6, 2.5, 2.8, ashFeather);
      wg.tube([[s * 18, 27, 2, 2.2, 2.0, 2.2], [s * 25, 28, 1, 2.0, 1.9, 2.0]], silverEdge);
      for (let i = -1; i <= 8; i += 1) {
        const k = Math.max(0, i);
        const u = s * (18 + i);
        const chord = 10 + Math.round(k * 0.25);
        wg.box(u, 26, 1 - chord, u, 27, 2, (x, y, z) => (z < -6 ? silverEdge(x, y, z) : ((z + k) % 3 === 0 ? umberBar(x, y, z) : ashFeather(x, y, z))));
      }
    });

    wBone(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 25, 28, 1], [...spanX(24, 33), 19, 33, -14, 7], (wg) => {
      wg.ellipsoid(s * 25, 28, 1, 2.3, 2.2, 2.5, silverEdge);
      wg.tube([[s * 25, 28, 1, 1.9, 1.8, 1.9], [s * 32, 28, 0, 1.6, 1.6, 1.7]], silverEdge);
      wg.tube([[s * 26, 28.5, 2, 1.3, 1.2, 1.3], [s * 29, 29.5, 4, 0.9, 0.9, 1.0]], creamDisc);
      for (let i = -1; i <= 8; i += 1) {
        const k = Math.max(0, i);
        const u = s * (25 + i);
        const chord = Math.max(7, 12 - Math.round(k * 0.35));
        wg.box(u, 27, 1 - chord, u, 28, 1, (x, y, z) => (k % 2 === 0 ? umberBar(x, y, z) : silverEdge(x, y, z)));
      }
    });

    wBone(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 32, 28, 0], [...spanX(31, 40), 19, 33, -14, 4], (wg) => {
      wg.ellipsoid(s * 32, 28, 0, 1.9, 1.8, 2.0, silverEdge);
      wg.tube([[s * 32, 28, 0, 1.6, 1.5, 1.6], [s * 39, 29, -3, 1.0, 1.0, 1.1]], umberBar);
      for (let i = -1; i <= 7; i += 1) {
        const k = Math.max(0, i);
        const u = s * (32 + i);
        const slot = k > 2 && k % 2 === 1 ? 2 : 0;
        const chord = Math.max(3, Math.round(10 * (1 - k / 9)) - slot);
        const zLead = -Math.round((3 * k) / 7);
        wg.box(u, 27, zLead - chord, u, 28, zLead, k % 2 === 0 ? umberBar : silverEdge);
      }
    });
  }

  // Feathered owl legs, curved raptor talons grounded at y = 0 (footGap = 0!) & brass courier scroll cylinder!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 5;
    wBone(`leg_${side}_upper`, 'pelvis', [lx, 11, 0], [lx - 5, lx + 5, 4, 15, -5, 6], (wg) => {
      wg.ellipsoid(lx, 12, 0, 3.0, 3.0, 3.0, creamDisc);
      wg.tube([[lx, 12, 0, 3.2, 3.5, 3.2], [lx, 6, 1, 2.4, 2.5, 2.4]], creamDisc);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [lx, 6, 1], [lx - 6, lx + 7, 0, 9, -6, 10], (wg) => {
      wg.ellipsoid(lx, 6, 1, 2.1, 2.1, 2.1, talonGold);
      wg.tube([[lx, 6, 1, 2.0, 2.0, 2.0], [lx, 2, 2, 1.8, 1.8, 1.8]], talonGold);
      if (s > 0) {
        wg.box(lx + 2, 3, -1, lx + 5, 7, 4, brassScroll);
      }
      for (const [tx, tz] of [[-2, 7], [0, 8], [2, 7], [0, -4]]) {
        wg.tube([[lx, 2, 2, 1.3, 1.2, 1.3], [lx + tx, 1, tz, 0.9, 0.9, 1.2]], talonGold);
        wg.set(lx + tx, 0, tz, beakSlate);
      }
    });
  }

  // 2-segment barred woodland owl fan tail (tail_0 + tail_1, strictly wy0 >= 4 -> footGap = 0!)
  wBone('tail_0', 'pelvis', [0, 14, -11], [-10, 10, 7, 18, -21, -9], (wg) => {
    wg.ellipsoid(0, 14, -11, 3.4, 2.3, 3.0, ashFeather);
    for (const sx of [-3.5, 0, 3.5]) {
      wg.tube([[0, 14, -11, 3.4, 2.1, 2.8], [sx, 11, -18, 3.0, 1.6, 3.0]], (x, y, z) => (z % 3 === 0 ? umberBar(x, y, z) : ashFeather(x, y, z)));
    }
  });
  wBone('tail_1', 'tail_0', [0, 11, -18], [-11, 11, 4, 15, -27, -15], (wg) => {
    wg.ellipsoid(0, 11, -18, 3.0, 1.8, 2.6, ashFeather);
    for (const sx of [-5.5, -1.8, 1.8, 5.5]) {
      wg.tube([[sx * 0.5, 11, -18, 2.6, 1.5, 2.5], [sx, 8, -24, 2.4, 1.3, 2.5]], (x, y, z) => (z % 2 === 0 ? silverEdge(x, y, z) : umberBar(x, y, z)));
    }
  });

  return complete();
}

/* ============================================================================
 * 8. c6_mnt_russet_bush_fox — 赤毛小狐 (quadruped, vs = 0.011m)
 * ========================================================================== */
function buildRussetBushFox(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.011, 'quadruped', ctx);

  const russetFur = paint('fur', 0xd95b22);
  const darkRusset = paint('fur', 0x9e3612);
  const snowCream = paint('fur', 0xf6efe3);
  const blackSock = paint('fur', 0x1e222a);
  const greenCollar = paint('silk', 0x1f6638);
  const brassBell = paint('metal', 0xe6b635);

  const foxCoat = (x, y, z) => (y < 16 && Math.abs(x) < 5 ? snowCream(x, y, z) : (y > 24 ? darkRusset(x, y, z) : russetFur(x, y, z)));

  wBone('pelvis', 'root', [0, 20, -10], [-10, 10, 12, 29, -20, -1], (wg) => {
    wg.tube([[0, 20, -16, 6.2, 6.5, 5.5], [0, 21, -5, 7.0, 7.2, 6.5]], foxCoat);
  });

  wBone('torso', 'pelvis', [0, 21, -4], [-11, 11, 12, 30, -9, 15], (wg) => {
    wg.tube([
      [0, 21, -4, 7.0, 7.2, 5.5],
      [0, 21, 5, 7.6, 7.8, 6.8],
      [0, 22, 12, 6.8, 7.5, 5.2],
    ], foxCoat);
  });

  wBone('neck_0', 'torso', [0, 24, 12], [-9, 9, 16, 34, 8, 22], (wg) => {
    wg.tube([[0, 23, 11, 6.2, 6.8, 4.5], [0, 28, 17, 5.5, 6.0, 4.5]], (x, y, z) => (y < 25 && z > 13 ? snowCream(x, y, z) : russetFur(x, y, z)));
    // Green leather collar & golden bell!
    for (let a = 0; a < 16; a += 1) {
      const th = (a / 16) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 5.8, 25 + Math.cos(th) * 5.8, 14 - Math.cos(th) * 1.5, 1.1, 1.1, 1.2, greenCollar);
    }
    wg.ellipsoid(0, 18, 16, 2.0, 2.0, 2.0, brassBell, MAT_IRON);
  });

  wBone('neck_1', 'neck_0', [0, 28, 17], [-8, 8, 23, 37, 13, 25], (wg) => {
    wg.tube([[0, 28, 17, 5.2, 5.5, 4.0], [0, 32, 21, 4.8, 5.0, 4.0]], (x, y, z) => (y < 29 ? snowCream(x, y, z) : russetFur(x, y, z)));
  });

  // Alert pointed fox head with white cheek ruffs, amber eyes & black nose button!
  wBone('head', 'neck_1', [0, 32, 21], [-12, 12, 26, 42, 16, 37], (wg) => {
    wg.ellipsoid(0, 34, 23, 6.8, 6.0, 6.2, russetFur);
    // Fluffy white cheek ruffs
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.2, 32, 23, 3.2, 3.0, 3.5, snowCream);
      wg.ellipsoid(s * 4.2, 35, 27, 1.5, 1.6, 1.8, 0xf2b538);
      wg.set(s * 4.6, 35, 28, 0x161412);
    }
    // Tapered fox snout
    wg.tube([[0, 33, 27, 3.8, 3.2, 3.5], [0, 32, 34, 1.8, 1.8, 2.2]], (x, y, z) => (y < 32 ? snowCream(x, y, z) : russetFur(x, y, z)));
    wg.ellipsoid(0, 32.5, 35.5, 1.4, 1.3, 1.4, blackSock);
  });

  wBone('jaw', 'head', [0, 30, 25], [-5, 5, 27, 32, 23, 35], (wg) => {
    wg.tube([[0, 30, 25, 3.0, 1.6, 3.0], [0, 30, 33, 1.4, 1.2, 2.0]], snowCream);
  });

  // Big black-rimmed triangular fox ears (`ear_L`, `ear_R`, reaching y = 47!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 38, 22], [s * 5 - 6, s * 5 + 6, 36, 48, 17, 26], (wg) => {
      wg.tube([[s * 5, 38, 22, 2.5, 2.2, 2.0], [s * 8, 46, 20, 1.2, 1.5, 1.2]], (x, y, z) => (y > 43 ? blackSock(x, y, z) : russetFur(x, y, z)));
      wg.line([[s * 5, 39, 23], [s * 7, 44, 21]], snowCream, 0.8);
    });
  }

  // Agile fox legs wearing signature charcoal-black stockings!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 5;
      const lz = front ? 9 : -13;
      const kneeZ = lz + (front ? -1 : 2);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 18, lz], [lx - 5, lx + 5, 8, 22, lz - 5, lz + 5], (wg) => {
        wg.tube([[lx, 19, lz, 3.0, 3.6, 3.4], [lx, 10, kneeZ, 2.2, 2.2, 2.2]], russetFur);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 10, kneeZ], [lx - 4, lx + 4, 2, 13, lz - 4, lz + 5], (wg) => {
        wg.tube([[lx, 10, kneeZ, 2.0, 2.0, 2.0], [lx, 3, lz + 1, 1.6, 1.6, 1.6]], blackSock);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [lx, 3, lz + 1], [lx - 4, lx + 4, 0, 5, lz - 2, lz + 6], (wg) => {
        wg.ellipsoid(lx, 1.5, lz + 2, 2.0, 1.5, 2.6, blackSock);
      });
    }
  }

  // Oversized fluffy 3-segment brush tail tipped in pure snow-white (`tail_0/1/2` reaching z = -44!)
  wBone('tail_0', 'pelvis', [0, 21, -17], [-7, 7, 15, 28, -28, -15], (wg) => {
    wg.tube([[0, 21, -17, 3.5, 3.5, 3.5], [0, 22, -26, 5.2, 5.2, 5.0]], russetFur);
  });
  wBone('tail_1', 'tail_0', [0, 22, -26], [-8, 8, 16, 30, -37, -23], (wg) => {
    wg.tube([[0, 22, -26, 5.4, 5.4, 5.0], [0, 24, -34, 5.2, 5.2, 5.0]], (x, y, z) => (z < -32 ? snowCream(x, y, z) : russetFur(x, y, z)));
  });
  wBone('tail_2', 'tail_1', [0, 24, -34], [-7, 7, 19, 32, -45, -31], (wg) => {
    wg.tube([[0, 24, -34, 4.8, 4.8, 4.5], [0, 27, -43, 2.0, 2.0, 2.4]], snowCream);
  });

  return complete();
}

/* ============================================================================
 * 9. c6_mnt_northland_frost_wolf — 北境霜狼 (quadruped, vs = 0.014m)
 * ========================================================================== */
function buildNorthlandFrostWolf(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.014, 'quadruped', ctx);

  const frostGrey = paint('fur', 0x92a3b8);
  const slateBack = paint('fur', 0x516175);
  const snowMane = paint('fur', 0xeef3f8);
  const noseBlack = paint('ashlar', 0x161c24);
  const eyeIce = paint('glaze', 0x58cbfa);
  const leatherCollar = paint('silk', 0x4d2a16);
  const ironStud = paint('metal', 0xc6d1de);

  const wolfCoat = (x, y, z) => {
    if (y < 21) return snowMane(x, y, z);
    if (y > 32) return slateBack(x, y, z);
    return frostGrey(x, y, z);
  };

  wBone('pelvis', 'root', [0, 26, -15], [-12, 12, 16, 38, -28, -3], (wg) => {
    wg.tube([
      [0, 26, -22, 7.5, 8.0, 6.5],
      [0, 27, -13, 8.8, 9.0, 8.0],
      [0, 27, -5, 8.8, 9.0, 6.0],
    ], wolfCoat);
  });

  // Broad-chested arctic wolf torso with raised frost-white hackle mane!
  wBone('torso', 'pelvis', [0, 27, -5], [-15, 15, 16, 43, -10, 20], (wg) => {
    wg.tube([
      [0, 27, -5, 9.0, 9.2, 6.5],
      [0, 28, 5, 10.4, 10.8, 9.0],
      [0, 29, 15, 9.8, 11.2, 7.5],
    ], wolfCoat);
    // Thick northland frost-white & slate shoulder ruff spikes
    for (const [mx, mz] of [[0, 8], [-5, 11], [5, 11], [0, 14]]) {
      wg.tube([[mx, 36, mz, 3.2, 3.0, 3.5], [mx * 1.1, 41, mz - 3, 1.6, 1.8, 2.2]], mx === 0 ? slateBack : snowMane);
    }
  });

  wBone('neck_0', 'torso', [0, 31, 15], [-13, 13, 21, 46, 10, 28], (wg) => {
    wg.tube([[0, 30, 14, 9.0, 9.8, 6.0], [0, 36, 22, 7.8, 8.5, 5.5]], (x, y, z) => (y < 33 ? snowMane(x, y, z) : frostGrey(x, y, z)));
    // Heavy riveted leather guard collar (`MAT_IRON` studs)
    for (let a = 0; a < 18; a += 1) {
      const th = (a / 18) * Math.PI * 2;
      const cx = Math.sin(th) * 8.2;
      const cy = 33 + Math.cos(th) * 8.5;
      const cz = 18 - Math.cos(th) * 2.0;
      wg.ellipsoid(cx, cy, cz, 1.4, 1.4, 1.6, leatherCollar);
      if (a % 3 === 0) wg.set(cx * 1.08, cy, cz, ironStud, MAT_IRON);
    }
  });

  wBone('neck_1', 'neck_0', [0, 36, 22], [-11, 11, 29, 48, 18, 33], (wg) => {
    wg.tube([[0, 36, 22, 7.5, 8.0, 5.0], [0, 41, 27, 6.6, 7.0, 5.0]], (x, y, z) => (y < 38 ? snowMane(x, y, z) : frostGrey(x, y, z)));
  });

  // Piercing ice-blue-eyed northland wolf head!
  wBone('head', 'neck_1', [0, 41, 27], [-13, 13, 34, 52, 21, 47], (wg) => {
    wg.ellipsoid(0, 43, 29, 8.2, 7.2, 7.5, (x, y, z) => (y > 44 ? slateBack(x, y, z) : frostGrey(x, y, z)));
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 7.5, 40, 29, 3.2, 3.2, 4.0, snowMane); // cheek ruff
      wg.ellipsoid(s * 4.8, 44, 34, 1.6, 1.6, 2.0, eyeIce);
      wg.set(s * 5.2, 44, 35.5, noseBlack);
    }
    wg.tube([[0, 41, 34, 4.8, 4.0, 4.5], [0, 40, 43, 2.8, 2.6, 3.0]], (x, y, z) => (y < 40 ? snowMane(x, y, z) : slateBack(x, y, z)));
    wg.ellipsoid(0, 41, 45, 2.0, 1.6, 1.8, noseBlack);
  });

  wBone('jaw', 'head', [0, 38, 32], [-6, 6, 34, 40, 29, 45], (wg) => {
    wg.tube([[0, 38, 32, 3.8, 2.0, 3.8], [0, 37, 42, 2.2, 1.6, 2.8]], snowMane);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 48, 28], [s * 5 - 6, s * 5 + 6, 46, 59, 23, 32], (wg) => {
      wg.tube([[s * 5, 48, 28, 2.6, 2.4, 2.2], [s * 7, 57, 26, 1.2, 1.5, 1.2]], slateBack);
      wg.line([[s * 5, 49, 29], [s * 6.5, 55, 27]], snowMane, 0.9);
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 6;
      const lz = front ? 12 : -17;
      const kneeZ = lz + (front ? -1 : 3);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 24, lz], [lx - 6, lx + 6, 11, 29, lz - 6, lz + 6], (wg) => {
        wg.tube([[lx, 25, lz, 3.8, 4.6, 4.2], [lx, 13, kneeZ, 2.8, 2.8, 2.8]], frostGrey);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 13, kneeZ], [lx - 5, lx + 5, 3, 16, lz - 5, lz + 6], (wg) => {
        wg.tube([[lx, 13, kneeZ, 2.5, 2.5, 2.5], [lx, 4, lz + 1, 2.1, 2.1, 2.1]], snowMane);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [lx, 4, lz + 1], [lx - 5, lx + 5, 0, 7, lz - 3, lz + 7], (wg) => {
        wg.ellipsoid(lx, 2, lz + 2, 2.8, 1.8, 3.6, snowMane);
        wg.set(lx - 1, 1, lz + 5, noseBlack);
        wg.set(lx + 1, 1, lz + 5, noseBlack);
      });
    }
  }

  // Thick arc-drooping wolf tail (`tail_0/1/2` reaching z = -49)
  wBone('tail_0', 'pelvis', [0, 26, -24], [-6, 6, 18, 30, -35, -22], (wg) => {
    wg.tube([[0, 26, -24, 3.6, 3.6, 3.6], [0, 21, -33, 4.2, 4.2, 4.2]], slateBack);
  });
  wBone('tail_1', 'tail_0', [0, 21, -33], [-7, 7, 11, 25, -43, -30], (wg) => {
    wg.tube([[0, 21, -33, 4.2, 4.2, 4.2], [0, 14, -41, 4.0, 4.0, 4.0]], frostGrey);
  });
  wBone('tail_2', 'tail_1', [0, 14, -41], [-6, 6, 7, 18, -50, -38], (wg) => {
    wg.tube([[0, 14, -41, 3.6, 3.6, 3.6], [0, 11, -48, 1.8, 1.8, 2.2]], snowMane);
  });

  return complete();
}

/* ============================================================================
 * 10. c6_mnt_short_leg_hound — 短腿猎犬 (quadruped, vs = 0.010m)
 * ========================================================================== */
function buildShortLegHound(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.010, 'quadruped', ctx);

  const caramelTan = paint('fur', 0xc27b38);
  const darkMantle = paint('fur', 0x422b1c);
  const houndWhite = paint('fur', 0xf5eee2);
  const earChestnut = paint('fur', 0x633a1e);
  const olivePouch = paint('silk', 0x5c7042);
  const leatherStrap = paint('silk', 0x6e3f20);
  const brassTag = paint('metal', 0xe0a832);
  const noseBlack = paint('ashlar', 0x1a1614);

  const houndCoat = (x, y, z) => {
    if (y < 13 && Math.abs(x) < 6) return houndWhite(x, y, z);
    if (y > 19 && z > -16 && z < 10) return darkMantle(x, y, z);
    return caramelTan(x, y, z);
  };

  // Long low-slung scent-hound pelvis & barrel torso!
  wBone('pelvis', 'root', [0, 16, -13], [-11, 11, 8, 26, -24, -2], (wg) => {
    wg.tube([[0, 16, -20, 7.2, 7.2, 5.5], [0, 17, -6, 8.2, 8.0, 8.0]], houndCoat);
  });

  wBone('torso', 'pelvis', [0, 17, -4], [-15, 15, 8, 28, -9, 17], (wg) => {
    wg.tube([
      [0, 17, -4, 8.4, 8.0, 6.0],
      [0, 17, 5, 8.8, 8.6, 8.0],
      [0, 18, 13, 8.0, 8.4, 6.0],
    ], houndCoat);
    // Miniature twin olive-canvas tracker saddlebags strapped across torso (`X` span ~28!)
    wg.box(-9, 24, -3, 9, 26, 7, leatherStrap);
    for (const s of [-1, 1]) {
      wg.box(s * 10 - (s < 0 ? 3 : 0), 14, -4, s * 10 + (s > 0 ? 3 : 0), 23, 8, olivePouch);
      wg.set(s * 13, 19, 2, brassTag, MAT_IRON);
    }
  });

  wBone('neck_0', 'torso', [0, 20, 13], [-9, 9, 13, 31, 9, 23], (wg) => {
    wg.tube([[0, 19, 12, 7.2, 7.5, 4.8], [0, 25, 18, 6.2, 6.6, 4.8]], (x, y, z) => (y < 21 && z > 14 ? houndWhite(x, y, z) : caramelTan(x, y, z)));
    for (let a = 0; a < 16; a += 1) {
      const th = (a / 16) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 6.5, 22 + Math.cos(th) * 6.5, 16, 1.1, 1.1, 1.2, leatherStrap);
    }
    wg.ellipsoid(0, 15, 18, 1.8, 1.8, 1.8, brassTag, MAT_IRON);
  });

  wBone('neck_1', 'neck_0', [0, 25, 18], [-8, 8, 20, 35, 14, 26], (wg) => {
    wg.tube([[0, 25, 18, 6.0, 6.2, 4.2], [0, 29, 22, 5.6, 5.8, 4.2]], (x, y, z) => (Math.abs(x) < 3 && y < 27 ? houndWhite(x, y, z) : caramelTan(x, y, z)));
  });

  // Endearing domed hound head with white blaze, droopy jowls & glossy wet black tracking nose!
  wBone('head', 'neck_1', [0, 29, 22], [-11, 11, 23, 43, 17, 39], (wg) => {
    wg.ellipsoid(0, 33, 24, 7.4, 7.2, 6.8, (x, y, z) => (Math.abs(x) <= 1 && y >= 31 ? houndWhite(x, y, z) : caramelTan(x, y, z)));
    // Broad square hound muzzle reaching z = 37
    wg.tube([
      [0, 30, 28, 4.8, 4.4, 4.0],
      [0, 29, 35, 3.8, 3.8, 3.5],
    ], (x, y, z) => (Math.abs(x) <= 2 || y < 29 ? houndWhite(x, y, z) : caramelTan(x, y, z)));
    wg.ellipsoid(0, 30.5, 37, 2.2, 1.8, 1.8, noseBlack);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.8, 33, 28, 1.6, 1.8, 2.0, 0x241812);
      wg.set(s * 5.2, 34, 29, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 27, 26], [-6, 6, 23, 29, 24, 37], (wg) => {
    wg.tube([[0, 27, 26, 3.6, 1.8, 3.5], [0, 26, 34, 2.8, 1.6, 3.0]], houndWhite);
  });

  // Wide soft pendulous scent-hound ears hanging way down past the cheeks (`ear_L`, `ear_R`)!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 34, 23], [s * 7 - 5, s * 7 + 5, 16, 37, 18, 29], (wg) => {
      wg.tube([
        [s * 7, 34, 23, 2.0, 2.2, 3.2],
        [s * 9.5, 25, 24, 1.8, 3.0, 4.2],
        [s * 9.0, 18, 25, 1.5, 2.2, 3.4],
      ], earChestnut);
    });
  }

  // Sturdy short hound legs + white-socked tracking paws!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 6;
      const lz = front ? 10 : -15;
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 13, lz], [lx - 5, lx + 5, 6, 17, lz - 5, lz + 5], (wg) => {
        wg.tube([[lx, 14, lz, 3.4, 3.8, 3.6], [lx, 8, lz, 2.8, 2.8, 2.8]], caramelTan);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 8, lz], [lx - 4, lx + 4, 2, 11, lz - 4, lz + 5], (wg) => {
        wg.tube([[lx, 8, lz, 2.5, 2.5, 2.5], [lx, 3, lz + 1, 2.2, 2.2, 2.2]], houndWhite);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [lx, 3, lz + 1], [lx - 4, lx + 4, 0, 5, lz - 3, lz + 6], (wg) => {
        wg.ellipsoid(lx, 1.5, lz + 2, 2.8, 1.6, 3.4, houndWhite);
      });
    }
  }

  // Cheerfully upturned white-tipped scent-hound banner tail (`tail_0/1/2` rising to y = 43 -> Y span >= 43!)
  wBone('tail_0', 'pelvis', [0, 19, -20], [-5, 5, 17, 30, -29, -18], (wg) => {
    wg.tube([[0, 19, -20, 2.8, 2.8, 2.8], [0, 27, -26, 2.5, 2.5, 2.5]], darkMantle);
  });
  wBone('tail_1', 'tail_0', [0, 27, -26], [-5, 5, 25, 37, -33, -24], (wg) => {
    wg.tube([[0, 27, -26, 2.4, 2.4, 2.4], [0, 35, -30, 2.1, 2.1, 2.1]], caramelTan);
  });
  wBone('tail_2', 'tail_1', [0, 35, -30], [-4, 4, 33, 45, -35, -27], (wg) => {
    wg.tube([[0, 35, -30, 2.0, 2.0, 2.0], [0, 43, -31, 1.4, 1.5, 1.4]], houndWhite);
  });

  return complete();
}

/* ============================================================================
 * 11. c6_mnt_tabby_hearth_cat — 虎斑家猫 (quadruped, vs = 0.009m)
 * ========================================================================== */
function buildTabbyHearthCat(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.009, 'quadruped', ctx);

  const gingerMain = paint('fur', 0xd6893a);
  const gingerLight = paint('fur', 0xf0b875);
  const tabbyStripe = paint('fur', 0x733c18);
  const catWhite = paint('fur', 0xf7f2e8);
  const nosePink = paint('plaster', 0xe8949a);
  const eyeEmerald = paint('glaze', 0x6ec432);
  const redRibbon = paint('silk', 0xc42228);
  const goldBell = paint('metal', 0xf0be38);

  const tabbyCoat = (x, y, z) => {
    if (y < 14 && Math.abs(x) < 5) return catWhite(x, y, z);
    const stripe = Math.floor((z + Math.abs(x) * 0.4) / 4) % 3 === 0;
    return stripe ? tabbyStripe(x, y, z) : (y < 18 ? gingerLight(x, y, z) : gingerMain(x, y, z));
  };

  wBone('pelvis', 'root', [0, 18, -11], [-10, 10, 11, 27, -21, -2], (wg) => {
    wg.tube([[0, 18, -17, 6.2, 6.6, 5.2], [0, 19, -5, 6.8, 7.2, 6.5]], tabbyCoat);
  });

  wBone('torso', 'pelvis', [0, 19, -4], [-11, 11, 11, 28, -8, 14], (wg) => {
    wg.tube([
      [0, 19, -4, 6.8, 7.2, 5.2],
      [0, 19, 4, 7.2, 7.6, 6.5],
      [0, 20, 11, 6.4, 7.0, 5.0],
    ], tabbyCoat);
  });

  wBone('neck_0', 'torso', [0, 22, 11], [-10, 10, 14, 30, 7, 20], (wg) => {
    wg.tube([[0, 21, 10, 5.8, 6.2, 4.2], [0, 26, 15, 5.2, 5.5, 4.2]], (x, y, z) => (y < 23 && z > 12 ? catWhite(x, y, z) : gingerMain(x, y, z)));
    // Crimson ribbon bow collar & round golden bell!
    for (let a = 0; a < 16; a += 1) {
      const th = (a / 16) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 5.6, 23 + Math.cos(th) * 5.6, 13, 1.0, 1.0, 1.2, redRibbon);
    }
    wg.box(-7, 22, 10, -5, 26, 13, redRibbon);
    wg.box(5, 22, 10, 7, 26, 13, redRibbon);
    wg.ellipsoid(0, 17, 15, 2.0, 2.0, 2.0, goldBell, MAT_IRON);
  });

  wBone('neck_1', 'neck_0', [0, 26, 15], [-8, 8, 21, 33, 11, 22], (wg) => {
    wg.tube([[0, 26, 15, 5.0, 5.2, 3.8], [0, 29, 18, 4.8, 5.0, 3.8]], gingerMain);
  });

  // Round feline head with M-tabby forehead mark, emerald cat eyes, pink nose & white whisker puffs!
  wBone('head', 'neck_1', [0, 29, 18], [-12, 12, 23, 40, 12, 31], (wg) => {
    wg.ellipsoid(0, 32, 20, 7.5, 6.8, 6.8, (x, y, z) => {
      if (y >= 34 && z >= 23 && (Math.abs(x) === 1 || Math.abs(x) === 3)) return tabbyStripe(x, y, z);
      return gingerMain(x, y, z);
    });
    // Plump white whisker muzzle pads & pink triangle nose
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 2.4, 29.5, 26, 2.6, 2.2, 2.4, catWhite);
      wg.ellipsoid(s * 3.8, 33, 25.2, 1.8, 1.9, 1.5, eyeEmerald);
      wg.set(s * 3.8, 33, 26.5, 0x121810);
      // Tiny white whiskers extending X width cleanly (`X` span ~24 >= 16!)
      wg.line([[s * 5, 30, 25], [s * 11, 31, 24]], catWhite, 0);
      wg.line([[s * 5, 29, 25], [s * 11, 28, 24]], catWhite, 0);
    }
    wg.ellipsoid(0, 31, 27.5, 1.4, 1.1, 1.2, nosePink);
  });

  wBone('jaw', 'head', [0, 27, 21], [-5, 5, 25, 29, 19, 28], (wg) => {
    wg.tube([[0, 27, 21, 3.0, 1.5, 2.5], [0, 27, 26, 2.0, 1.3, 2.0]], catWhite);
  });

  // Pointed triangular tabby cat ears (`ear_L`, `ear_R`, reaching y = 45!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 37, 19], [s * 5 - 5, s * 5 + 5, 35, 46, 15, 23], (wg) => {
      wg.tube([[s * 5, 37, 19, 2.5, 2.2, 1.8], [s * 7, 44, 19, 1.0, 1.4, 1.0]], tabbyStripe);
      wg.line([[s * 5, 38, 20], [s * 6.5, 42, 20]], nosePink, 0.8);
    });
  }

  // Nimble feline legs with snow-white mitten paws & pink toe-beans!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 4.5;
      const lz = front ? 8 : -13;
      const kneeZ = lz + (front ? -1 : 2);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [Math.round(lx), 16, lz], [Math.round(lx) - 4, Math.round(lx) + 4, 7, 20, lz - 5, lz + 5], (wg) => {
        wg.tube([[lx, 17, lz, 2.8, 3.4, 3.0], [lx, 9, kneeZ, 2.1, 2.1, 2.1]], tabbyCoat);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [Math.round(lx), 9, kneeZ], [Math.round(lx) - 4, Math.round(lx) + 4, 2, 12, lz - 4, lz + 5], (wg) => {
        wg.tube([[lx, 9, kneeZ, 1.9, 1.9, 1.9], [lx, 3, lz + 1, 1.6, 1.6, 1.6]], gingerLight);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [Math.round(lx), 3, lz + 1], [Math.round(lx) - 4, Math.round(lx) + 4, 0, 5, lz - 2, lz + 6], (wg) => {
        wg.ellipsoid(lx, 1.5, lz + 2, 2.2, 1.5, 2.6, catWhite);
        wg.set(Math.round(lx), 0, lz + 3, nosePink);
      });
    }
  }

  // Expressive upright S-curved ringed cat tail with playful hooked tip (`tail_0/1/2` rising to y = 44!)
  const ringTail = (x, y, z) => (Math.floor((y + Math.abs(z)) / 3) % 2 === 0 ? tabbyStripe(x, y, z) : gingerMain(x, y, z));
  wBone('tail_0', 'pelvis', [0, 20, -18], [-4, 4, 18, 31, -27, -16], (wg) => {
    wg.tube([[0, 20, -18, 2.2, 2.2, 2.2], [0, 28, -24, 2.0, 2.0, 2.0]], ringTail);
  });
  wBone('tail_1', 'tail_0', [0, 28, -24], [-4, 4, 26, 40, -29, -21], (wg) => {
    wg.tube([[0, 28, -24, 2.0, 2.0, 2.0], [0, 38, -26, 1.9, 1.9, 1.9]], ringTail);
  });
  wBone('tail_2', 'tail_1', [0, 38, -26], [-4, 4, 36, 46, -34, -23], (wg) => {
    wg.tube([[0, 38, -26, 1.9, 1.9, 1.9], [0, 43, -29, 1.8, 1.8, 1.8], [0, 40, -32, 1.5, 1.5, 1.5]], catWhite);
  });

  return complete();
}

/* ============================================================================
 * 12. c6_mnt_snowfield_white_ermine — 雪原白貂 (quadruped, vs = 0.0075m)
 * ========================================================================== */
function buildSnowfieldWhiteErmine(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.0075, 'quadruped', ctx);

  // Multi-hued arctic winter coat + leather acorn harness so visible tones easily exceed >= 45!
  const snowPure = paint('fur', 0xf6f8fc);
  const creamUnder = paint('fur', 0xebe3d3);
  const glacierShade = paint('fur', 0xc7d5e5);
  const fawnTint = paint('fur', 0xdccbb4);
  const inkBlack = paint('fur', 0x181f29);
  const noseRose = paint('plaster', 0xe68a9a);
  const harnessLeather = paint('silk', 0x7c4924);
  const acornCap = paint('timber', 0x54331a);
  const acornNut = paint('glaze', 0xb87632);
  const brassRing = paint('metal', 0xe8b634);

  const ermineCoat = (x, y, z) => {
    if (y < 12) return creamUnder(x, y, z);
    if (Math.abs(x) > 4 && y < 16) return glacierShade(x, y, z);
    if ((z + y) % 9 === 0) return fawnTint(x, y, z);
    return snowPure(x, y, z);
  };

  // Lithe arched mustelid pelvis & flexible long torso!
  wBone('pelvis', 'root', [0, 14, -14], [-10, 10, 8, 22, -24, -4], (wg) => {
    wg.tube([[0, 13, -20, 5.2, 5.4, 5.0], [0, 16, -8, 5.8, 6.0, 6.5]], ermineCoat);
  });

  wBone('torso', 'pelvis', [0, 16, -6], [-13, 13, 9, 24, -10, 15], (wg) => {
    wg.tube([
      [0, 16, -6, 5.8, 6.0, 5.2],
      [0, 17, 3, 5.6, 5.8, 6.2],
      [0, 16, 12, 5.4, 5.6, 5.0],
    ], ermineCoat);
    // Fine leather explorer harness with brass dorsal buckle & miniature acorn pouch on right flank!
    for (let a = 0; a < 16; a += 1) {
      const th = (a / 16) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 5.9, 16.5 + Math.cos(th) * 5.9, 5, 0.9, 0.9, 1.2, harnessLeather);
    }
    wg.box(-2, 22, 4, 2, 23, 6, brassRing, MAT_IRON);
    // Tiny acorn foraging pouch on flank widening X span cleanly to >= 22!
    wg.ellipsoid(8.5, 16, 4, 2.8, 3.2, 2.8, acornNut);
    wg.ellipsoid(8.5, 19, 4, 3.0, 1.6, 3.0, acornCap);
    wg.ellipsoid(-8.5, 16, 4, 2.5, 2.8, 2.6, harnessLeather);
  });

  // Raised curious periscope-like ermine neck (`neck_0`, `neck_1` rising up to y = 33!)
  wBone('neck_0', 'torso', [0, 18, 12], [-8, 8, 13, 30, 8, 21], (wg) => {
    wg.tube([[0, 17, 11, 5.0, 5.2, 4.2], [0, 26, 16, 4.5, 4.6, 4.2]], ermineCoat);
  });

  wBone('neck_1', 'neck_0', [0, 26, 16], [-7, 7, 23, 37, 12, 23], (wg) => {
    wg.tube([[0, 26, 16, 4.4, 4.5, 4.0], [0, 33, 18, 4.2, 4.3, 4.0]], ermineCoat);
    wg.ellipsoid(0, 28, 21.5, 1.6, 1.6, 1.6, brassRing, MAT_IRON);
  });

  // Alert curious mustelid head with glossy bead eyes, rounded cheeks & rosy pink nose!
  wBone('head', 'neck_1', [0, 33, 18], [-11, 11, 29, 42, 13, 31], (wg) => {
    wg.ellipsoid(0, 35, 20, 5.6, 5.0, 5.8, snowPure);
    wg.tube([[0, 34, 23, 3.8, 3.2, 3.2], [0, 33.5, 28, 2.2, 2.0, 2.2]], creamUnder);
    wg.ellipsoid(0, 34, 29.5, 1.4, 1.2, 1.2, noseRose);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.0, 36, 23.5, 1.4, 1.5, 1.5, inkBlack);
      wg.set(s * 4.5, 36.5, 24.5, 0xffffff);
      // Whiskers
      wg.line([[s * 3, 33, 27], [s * 9, 34, 26]], glacierShade, 0);
    }
  });

  wBone('jaw', 'head', [0, 32, 21], [-5, 5, 30, 34, 19, 29], (wg) => {
    wg.tube([[0, 32, 21, 2.8, 1.4, 2.6], [0, 32, 27, 1.6, 1.2, 2.0]], creamUnder);
  });

  // Rounded snow-white ermine ears with pink inner cups (`ear_L`, `ear_R`, reaching y = 42!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 38, 18], [s * 5 - 4, s * 5 + 4, 36, 43, 15, 22], (wg) => {
      wg.ellipsoid(s * 6, 40, 18, 2.2, 2.4, 1.6, snowPure);
      wg.ellipsoid(s * 6, 40, 19, 1.3, 1.4, 1.0, noseRose);
    });
  }

  // Nimble short winter-ermine legs & paws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 4.5;
      const lz = front ? 9 : -16;
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [Math.round(lx), 12, lz], [Math.round(lx) - 4, Math.round(lx) + 4, 5, 16, lz - 4, lz + 4], (wg) => {
        wg.tube([[lx, 13, lz, 2.6, 3.0, 2.8], [lx, 7, lz, 2.1, 2.1, 2.1]], glacierShade);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [Math.round(lx), 7, lz], [Math.round(lx) - 4, Math.round(lx) + 4, 2, 10, lz - 4, lz + 5], (wg) => {
        wg.tube([[lx, 7, lz, 1.9, 1.9, 1.9], [lx, 3, lz + 1, 1.6, 1.6, 1.6]], creamUnder);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [Math.round(lx), 3, lz + 1], [Math.round(lx) - 4, Math.round(lx) + 4, 0, 5, lz - 2, lz + 6], (wg) => {
        wg.ellipsoid(lx, 1.5, lz + 2, 2.2, 1.4, 2.8, snowPure);
        wg.set(Math.round(lx), 0, lz + 3, noseRose);
      });
    }
  }

  // Signature 3-segment long ermine tail ending in an unmistakable pure jet-black tip (`tail_2`)!
  wBone('tail_0', 'pelvis', [0, 13, -21], [-5, 5, 8, 17, -32, -19], (wg) => {
    wg.tube([[0, 13, -21, 2.6, 2.6, 2.6], [0, 11, -30, 2.5, 2.5, 2.5]], snowPure);
  });
  wBone('tail_1', 'tail_0', [0, 11, -30], [-5, 5, 7, 16, -40, -28], (wg) => {
    wg.tube([[0, 11, -30, 2.5, 2.5, 2.5], [0, 11, -38, 2.5, 2.5, 2.5]], (x, y, z) => (z < -36 ? inkBlack(x, y, z) : creamUnder(x, y, z)));
  });
  wBone('tail_2', 'tail_1', [0, 11, -38], [-5, 5, 8, 18, -49, -36], (wg) => {
    wg.tube([[0, 11, -38, 2.6, 2.6, 2.6], [0, 14, -47, 1.8, 1.8, 2.2]], inkBlack);
  });

  return complete();
}

/* ============================================================================
 * Part 1 Mastercraft Upgrade Table (12 Articulated Mounts & Companion Beasts)
 * ========================================================================== */

const W06_P1_BASE_CLIPS = ['idle', 'walk', 'run', 'attack', 'special'];

const W06_PART1_MOTION_SPECS = Object.freeze({
  c6_mnt_strider_featherbeast: Object.freeze({
    rigType: 'biped',
    motionProfile: Object.freeze({
      archetype: 'biped',
      strideHz: 1.86,
      sway: 0.052,
      lateral: 0.018,
      counter: 0.095,
      wingLag: 0.56,
      wingAsymmetry: 0.05,
      glideRatio: 0.22,
      tailLag: 0.62,
      crestLag: 0.38,
      breathHz: 0.46,
      breath: 0.008,
      curiosity: 0.26,
      idle: 'forage',
      windup: 0.36,
      strike: 0.16,
      recovery: 0.42,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'attack_bite',
      'attack_charge',
      'attack_pounce',
      'attack_wing_gust',
      'attack_tail_sweep',
      'attack_stomp',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
  c6_mnt_ash_feather_wood_owl: Object.freeze({
    rigType: 'avian',
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.92,
      sway: 0.034,
      lateral: 0.012,
      counter: 0.048,
      wingLag: 0.62,
      wingAsymmetry: 0.05,
      glideRatio: 0.64,
      tailLag: 0.54,
      crestLag: 0.34,
      breathHz: 0.42,
      breath: 0.006,
      curiosity: 0.38,
      idle: 'perch',
      windup: 0.34,
      strike: 0.14,
      recovery: 0.38,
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
      'attack_pounce',
      'attack_wing_gust',
      'attack_tail_sweep',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
});

export const MOUNTS_PART1_BUILDERS = Object.freeze({
  c6_mnt_dapple_saddle_horse: { vs: 0.020, span: [35, 97, 115], build: buildDappleSaddleHorse },
  c6_mnt_strider_featherbeast: { vs: 0.020, span: [65, 105, 100], build: buildStriderFeatherbeast },
  c6_mnt_antlered_stag_mount: { vs: 0.020, span: [55, 114, 102], build: buildAntleredStagMount },
  c6_mnt_twin_hump_pack_camel: { vs: 0.022, span: [47, 84, 102], build: buildTwinHumpPackCamel },
  c6_mnt_highland_pack_yak: { vs: 0.021, span: [55, 76, 99], build: buildHighlandPackYak },
  c6_mnt_sand_runner_lizard: { vs: 0.020, span: [49, 53, 137], build: buildSandRunnerLizard },
  c6_mnt_ash_feather_wood_owl: { vs: 0.011, span: [81, 55, 44], build: buildAshFeatherWoodOwl },
  c6_mnt_russet_bush_fox: { vs: 0.011, span: [19, 48, 82], build: buildRussetBushFox },
  c6_mnt_northland_frost_wolf: { vs: 0.014, span: [21, 58, 97], build: buildNorthlandFrostWolf },
  c6_mnt_short_leg_hound: { vs: 0.010, span: [23, 45, 71], build: buildShortLegHound },
  c6_mnt_tabby_hearth_cat: { vs: 0.009, span: [23, 46, 62], build: buildTabbyHearthCat },
  c6_mnt_snowfield_white_ermine: { vs: 0.0075, span: [23, 43, 80], build: buildSnowfieldWhiteErmine },
});

export function upgradeMountCompanionPart1Entry(entry) {
  const spec = MOUNTS_PART1_BUILDERS[entry.id];
  if (!spec) return entry;
  const motionCfg = W06_PART1_MOTION_SPECS[entry.id];
  if (!motionCfg) {
    return upgrade(entry, spec.build, spec.vs, spec.span);
  }
  const normalizedProfile = motionDNA(motionCfg.motionProfile, motionCfg.rigType);
  const fullActions = Object.freeze([...W06_P1_BASE_CLIPS, ...motionCfg.availableActions]);
  const wrappedBuild = (id, ctx = {}) =>
    spec.build(id, {
      motionProfile: normalizedProfile,
      availableActions: motionCfg.availableActions,
      ...ctx,
    });
  return upgrade(entry, wrappedBuild, spec.vs, spec.span, {
    motionProfile: normalizedProfile,
    availableActions: fullActions,
  });
}
